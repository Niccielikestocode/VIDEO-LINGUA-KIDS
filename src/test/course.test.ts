import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { stories } from "../data/lessons";
import { extractYouTubeId, makeVideo, matchWords, reviewWriting, readLines } from "../lib/english";
import {
  start,
  stars,
  reward,
  restore,
  storeKey,
  persist,
  mission,
  removeLesson,
} from "../lib/progress";
import { localRecognition } from "../lib/speech";
import { securityHeaders } from "../lib/headers";

const id = "owPYJLG-5ZQ";
const transcript = "The ocean is blue. | El océano es azul.\nThe whale can swim.\nI love fish.";
const lesson = makeVideo(id, "Whales", transcript);

describe("YouTube and imported captions", () => {
  it.each([
    id,
    "https://www.youtube.com/watch?list=123&v=" + id,
    "youtu.be/" + id + "?si=abc",
    "https://m.youtube.com/shorts/" + id,
    "https://www.youtube-nocookie.com/embed/" + id,
  ])("accepts %s", (url) => expect(extractYouTubeId(url)).toBe(id));
  it.each([
    "https://notyoutube.com/watch?v=" + id,
    "https://youtube.com.example.org/watch?v=" + id,
    "https://example.org/?q=youtu.be/" + id,
    "https://youtube.com@other.test/watch?v=" + id,
    "https://youtu.be/" + id + "x",
    "http://youtu.be/" + id,
    "https://youtube.com/watch?v=" + id + "&v=" + id,
    "javascript:alert(1)",
    "not a video",
    "https://youtube.com:8080/embed/" + id,
  ])("rejects %s", (url) => expect(extractYouTubeId(url)).toBeNull());
  it("keeps SRT text and strips timestamps, markup and duplicates", () => {
    expect(
      readLines(
        "WEBVTT\n\n1\n00:00:00,000 --> 00:00:03,000\n<b>I like apples.</b>\nI like apples.",
      ),
    ).toEqual([["I like apples.", ""]]);
    expect(lesson.subs[0]?.[1]).toBe("El océano es azul.");
  });
  it("builds answerable cloze questions and never borrows another lesson", () => {
    expect(lesson.questions).toHaveLength(3);
    for (const item of lesson.questions) {
      expect(new Set(item.options).size).toBe(3);
      const original = item.q.replace("____", item.options[item.answer]!);
      expect(transcript).toContain(original);
    }
    expect(mission(makeVideo(id, "", ""))).toEqual(["watch", "write", "speak"]);
    expect(() => makeVideo(id, "", "Just one line.")).toThrow();
  });
  it("bounds imported material", () => {
    expect(
      readLines(Array.from({ length: 1000 }, (_, i) => "The cat sleeps " + i).join("\n")),
    ).toHaveLength(30);
    expect(() => makeVideo("not an id", "", "")).toThrow();
  });
});

describe("feedback and stars", () => {
  it("scores ordered words without rewarding missing repetitions", () => {
    expect(matchWords("It's a bird.", "it’s a bird")).toBe(100);
    expect(matchWords("one two three", "three two one")).toBeLessThan(70);
    expect(matchWords("go go go", "go")).toBe(33);
    expect(matchWords("hi", "")).toBe(0);
  });
  it("offers focused hints", () => {
    expect(reviewWriting("she have a apple")).toHaveLength(4);
    expect(reviewWriting("She has an apple.")).toEqual([]);
    expect(reviewWriting("They is nice.").join()).toContain("are");
  });
  it("caps repeated scores and keeps lessons separate", () => {
    let state = reward(reward(start, "watch"), "watch");
    state = reward(reward(state, "quiz", 2), "quiz", 1);
    expect(stars(state.scores["jungle"]!)).toBe(3);
    state = reward(state, "quiz", 30);
    expect(state.scores["jungle"]?.quiz).toBe(3);
    state = reward({ ...state, active: "ocean" }, "write");
    expect(stars(state.scores["ocean"]!)).toBe(1);
  });
  it("keeps each story self contained", () => {
    for (const story of stories) {
      expect(story.questions.length).toBe(3);
      expect(story.subs.every(([a, b]) => a && b)).toBe(true);
      expect(story.phrases.every((p) => story.subs.some(([s]) => s === p))).toBe(true);
    }
  });
});
describe("privacy and persistence", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  it("purges legacy secrets, preserves earned stars and migrates lessons", () => {
    const old = { ...lesson, id: "video-123-ref" };
    localStorage.setItem("vlk_gemini_key", "demo");
    localStorage.setItem("vlk_youtube_access_token", "demo");
    localStorage.setItem("vlk_youtube_token_expires_at", "100");
    localStorage.setItem("vlk_stars", "12");
    localStorage.setItem(
      "vlk_custom_lessons",
      JSON.stringify({ activeLessonId: old.id, lessons: [old] }),
    );
    const { course } = restore();
    expect(course.legacy).toBe(12);
    expect(course.active).toBe(old.id);
    expect(persist(course)).toBe(true);
    expect(localStorage.length).toBe(1);
    expect(restore().course).toEqual(course);
    expect(removeLesson(course, old.id).active).toBe(start.active);
  });
  it("does not hydrate invalid IDs, unknown fields or unbounded answers", () => {
    const bad = { ...lesson, videoId: "https://example.org/" };
    localStorage.setItem(
      storeKey,
      JSON.stringify({
        custom: [bad, { ...lesson, id: "video-safe", secret: "remove" }],
        active: bad.id,
        scores: { jungle: { quiz: 999 } },
        legacy: -1,
      }),
    );
    const { course, warning } = restore();
    expect(course.active).toBe(start.active);
    expect(course.custom).toHaveLength(1);
    expect(course.custom[0]).not.toHaveProperty("secret");
    expect(course.scores).toEqual({});
    expect(warning).toBeTruthy();
  });
  it("continues with damaged or disabled storage", () => {
    localStorage.setItem(storeKey, "{");
    expect(restore().warning).toBeTruthy();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw Error("quota");
    });
    expect(persist(start)).toBe(false);
  });
  it("does not silently use cloud speech services", async () => {
    vi.stubGlobal(
      "SpeechRecognition",
      class {
        start() {
          throw Error("network");
        }
      },
    );
    expect(await localRecognition()).toBeNull();
  });
  it("restricts embedded frames and scripts", () => {
    const policy = securityHeaders("sample", false)["Content-Security-Policy"];
    expect(policy).toContain("frame-src 'none'");
    expect(policy).toContain("script-src 'self' 'nonce-sample'");
    expect(securityHeaders("sample", true)["Content-Security-Policy"]).toContain(
      "frame-src https://www.youtube-nocookie.com",
    );
  });
});
