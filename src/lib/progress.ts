import { z } from "zod";
import { stories, type Lesson } from "../data/lessons";
import { videoIdPattern } from "./english";

export const steps = ["watch", "quiz", "write", "speak"] as const;
export type Step = (typeof steps)[number];
export const youtubeEnabled =
  import.meta.env.DEV || import.meta.env["VITE_ENABLE_YOUTUBE"] === "true";
export function mission(lesson: Lesson) {
  return steps.filter((step) => {
    if (step === "watch" && lesson.videoId && !youtubeEnabled && !lesson.subs.length) return false;
    return step !== "quiz" || lesson.questions.length > 0;
  });
}
export const storeKey = "vlk:learning:v2";
const legacySecrets = [
  "vlk_gemini_key",
  "vlk_youtube_access_token",
  "vlk_youtube_token_expires_at",
];
const short = z.string().trim().min(1).max(320);
const question = z.object({
  q: short,
  es: short,
  options: z.array(short).length(3),
  answer: z.number().int().min(0).max(2),
});
const custom = z.object({
  id: z.string().regex(/^(video-|yt-)[\w-]{1,80}$/),
  videoId: z.string().regex(videoIdPattern),
  label: z.string().trim().min(1).max(100),
  prompt: short,
  subs: z.array(z.tuple([short, z.string().max(320)])).max(60),
  questions: z.array(question).max(30),
  phrases: z.array(short).min(1).max(30),
});
const score = z.object({
  watch: z.boolean(),
  quiz: z.number().int().min(0).max(30),
  write: z.boolean(),
  speak: z.boolean(),
});
export type Score = z.infer<typeof score>;
export const emptyScore: Score = { watch: false, quiz: 0, write: false, speak: false };
export type Course = {
  active: string;
  custom: Lesson[];
  scores: Record<string, Score>;
  legacy: number;
};
export const start: Course = { active: stories[0]!.id, custom: [], scores: {}, legacy: 0 };

export function stars(s: Score) {
  return Number(s.watch) + s.quiz + Number(s.write) + Number(s.speak);
}
export function isDone(step: Step, s: Score, lesson: Lesson) {
  return step === "quiz" ? s.quiz === lesson.questions.length : s[step];
}
export function reward(course: Course, step: Step, count = 1): Course {
  const id = course.active;
  const before = course.scores[id] ?? emptyScore;
  const lesson = [...stories, ...course.custom].find((l) => l.id === id);
  if (!lesson) return course;
  const next =
    step === "quiz"
      ? { ...before, quiz: Math.max(before.quiz, Math.min(lesson.questions.length, count)) }
      : { ...before, [step]: true };
  return { ...course, scores: { ...course.scores, [id]: next } };
}
export function removeLesson(course: Course, id: string): Course {
  const scores = { ...course.scores };
  delete scores[id];
  return {
    ...course,
    custom: course.custom.filter((l) => l.id !== id),
    scores,
    active: course.active === id ? start.active : course.active,
  };
}
function object(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
export function restore(): { course: Course; warning: string } {
  let warning = "";
  try {
    for (const key of legacySecrets) localStorage.removeItem(key);
    const saved = localStorage.getItem(storeKey);
    const raw = saved ?? localStorage.getItem("vlk_custom_lessons") ?? "{}";
    if (raw.length > 1_500_000) throw new Error("size");
    const parsed = object(JSON.parse(raw));
    const items = parsed[saved ? "custom" : "lessons"];
    const active = parsed[saved ? "active" : "activeLessonId"];
    const oldStars = Number(saved ? parsed["legacy"] : localStorage.getItem("vlk_stars"));
    const course: Course = {
      ...start,
      legacy: Number.isSafeInteger(oldStars) && oldStars > 0 && oldStars <= 1e6 ? oldStars : 0,
      custom: [],
      scores: {},
    };
    if (Array.isArray(items)) {
      for (const item of items.slice(0, 30)) {
        const result = custom.safeParse(item);
        if (result.success && !course.custom.some((l) => l.id === result.data.id))
          course.custom.push(result.data);
        else
          warning =
            "No se pudieron abrir todas las lecciones. Para proteger tus datos, los cambios de esta sesión no se guardarán.";
      }
      if (items.length > 30)
        warning =
          "Solo se abrieron las primeras 30 lecciones guardadas. Los cambios de esta sesión no se guardarán.";
    }
    for (const lesson of [...stories, ...course.custom]) {
      if (lesson.id === active) course.active = lesson.id;
      const result = score.safeParse(object(parsed["scores"])[lesson.id]);
      if (result.success)
        course.scores[lesson.id] = {
          ...result.data,
          quiz: Math.min(lesson.questions.length, result.data.quiz),
        };
    }
    return { course, warning };
  } catch {
    return {
      course: start,
      warning: "No se pudo leer el progreso. Puedes practicar sin guardar en este navegador.",
    };
  }
}

export function persist(course: Course) {
  try {
    const payload = JSON.stringify(course);
    if (payload.length > 1_500_000) return false;
    localStorage.setItem(storeKey, payload);
    localStorage.removeItem("vlk_stars");
    localStorage.removeItem("vlk_custom_lessons");
    return true;
  } catch {
    return false;
  }
}
