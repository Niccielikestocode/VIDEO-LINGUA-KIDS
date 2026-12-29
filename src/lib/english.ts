import type { Lesson, Question, Line } from "../data/lessons";

export const videoIdPattern = /^[a-zA-Z0-9_-]{11}$/;
export function extractYouTubeId(value: string): string | null {
  const raw = value.trim();
  if (videoIdPattern.test(raw)) return raw;
  if (raw.length > 2048 || /[\s\\]/.test(raw)) return null;
  try {
    const url = new URL(raw.includes("://") ? raw : "https://" + raw);
    if (url.protocol !== "https:" || url.password || url.username || url.port) return null;
    const host = url.hostname,
      path = url.pathname.replace(/\/$/, "");
    const normal = [
      "youtube.com",
      "www.youtube.com",
      "m.youtube.com",
      "music.youtube.com",
    ].includes(host);
    let id: string | null = null;
    if (host === "youtu.be") id = path.slice(1);
    if (normal && path === "/watch" && url.searchParams.getAll("v").length === 1)
      id = url.searchParams.get("v");
    if (normal && /^\/(shorts|embed|live)\//.test(path)) id = path.split("/").slice(2).join("/");
    if (
      ["youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host) &&
      path.startsWith("/embed/")
    )
      id = path.slice(7);
    return id && videoIdPattern.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function norm(text: string) {
  return (
    text
      .replaceAll("’", "'")
      .toLowerCase()
      .match(/[a-z]+(?:'[a-z]+)?|\d+/g) ?? []
  );
}

// Word edit distance counts omissions, added words and order. This is not a phonetic score.
export function matchWords(reference: string, heard: string) {
  const a = norm(reference.slice(0, 320)),
    b = norm(heard.slice(0, 500));
  if (!a.length || !b.length) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (const [i, word] of a.entries()) {
    const row = [i + 1];
    for (const [j, other] of b.entries())
      row.push(Math.min(row[j]! + 1, prev[j + 1]! + 1, prev[j]! + Number(word !== other)));
    prev = row;
  }
  return Math.round(100 * (1 - prev[b.length]! / Math.max(a.length, b.length)));
}

export function reviewWriting(input: string) {
  const text = input.trim();
  const tips: string[] = [];
  if (norm(text).length < 3)
    tips.push("Prueba una oración con al menos tres palabras, como “I like cats”.");
  if (/^[a-z]/.test(text)) tips.push("Empieza la oración con una letra mayúscula.");
  if (/\bi\b/.test(text) && !/^i\b/.test(text))
    tips.push("El pronombre “I” siempre va en mayúscula.");
  if (/\b(he|she|it)\s+have\b/i.test(text))
    tips.push("Con he, she o it usamos “has”. Ejemplo: “It has big ears.”");
  if (/\b(he|she|it)\s+(like|eat|want|play|swim)\b/i.test(text))
    tips.push("Con he, she o it, añade una s al verbo. Por ejemplo, “She likes fruit.”");
  if (/\b(they|we|you)\s+is\b/i.test(text)) tips.push("Con they, we o you usa “are”.");
  if (/\ba\s+(apple|elephant|orange|egg|animal|owl)\b/i.test(text))
    tips.push("Usa “an” antes de un sonido de vocal, por ejemplo “an elephant”.");
  if (!/[.!?]$/.test(text))
    tips.push("Cierra la oración con un punto, un signo de pregunta o uno de exclamación.");
  return tips;
}

export function readLines(raw: string): Line[] {
  const lines: Line[] = [];
  const seen = new Set<string>();
  for (const line of raw.slice(0, 12000).split(/\r?\n/)) {
    if (line.includes("-->") || /^\s*(\d+|WEBVTT.*|NOTE.*)?\s*$/.test(line)) continue;
    const [en, es = ""] = line
      .replace(/<[^>]*>/g, "")
      .split("|")
      .map((part) => part.trim().replace(/\s+/g, " "));
    if (en && en.length <= 160 && norm(en).length >= 3 && !seen.has(en.toLowerCase())) {
      lines.push([en, es.slice(0, 180)]);
      seen.add(en.toLowerCase());
      if (lines.length === 30) break;
    }
  }
  return lines;
}

function cloze(lines: Line[]): Question[] {
  const words = lines.map(([s]) =>
    [...s.matchAll(/\b[a-zA-Z]{3,}\b/g)].filter(
      (m) =>
        ![
          "and",
          "the",
          "for",
          "are",
          "you",
          "can",
          "has",
          "she",
          "his",
          "her",
          "our",
          "was",
          "that",
          "with",
          "they",
          "this",
          "have",
          "from",
          "your",
        ].includes(m[0].toLowerCase()),
    ),
  );
  const pool = [...new Set(words.flat().map((m) => m[0].toLowerCase()))];
  const qs: Question[] = [];
  if (pool.length < 3) return qs;
  for (const [i, matches] of words.entries()) {
    const match = matches.at(-1);
    if (!match) continue;
    const word = match[0].toLowerCase(),
      options = pool.filter((w) => w !== word).slice(0, 2);
    const answer = (qs.length + 1) % 3;
    options.splice(answer, 0, word);
    const s = lines[i]![0];
    qs.push({
      q: s.slice(0, match.index) + "____" + s.slice(match.index + word.length),
      es: lines[i]![1] || "Recuerda la palabra exacta de la frase de práctica.",
      options,
      answer,
    });
    if (qs.length === 3) break;
  }
  return qs;
}

export function makeVideo(videoId: string, title: string, transcript: string): Lesson {
  if (!videoIdPattern.test(videoId)) throw new Error("Revisa el enlace de YouTube.");
  const subs = readLines(transcript),
    questions = cloze(subs);
  if (transcript.trim() && questions.length < 2)
    throw new Error(
      "Usa al menos dos frases distintas en inglés, una por línea, con tres o más palabras por frase y vocabulario variado.",
    );
  return {
    id: "yt-" + videoId,
    label: title.trim().slice(0, 60) || "Mi video",
    videoId,
    subs,
    questions,
    phrases: subs.length
      ? subs.map(([en]) => en).slice(0, 6)
      : ["I watched a video.", "I learned a new word.", "My favorite part was the ending."],
    prompt: "Cuenta en inglés algo que viste en el video.",
  };
}
