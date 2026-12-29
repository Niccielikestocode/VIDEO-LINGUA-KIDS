import { youtubeEnabled as allowYouTube } from "../lib/progress";
import { useEffect, useRef, useState } from "react";
import {
  Captions,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Video,
  Check,
} from "lucide-react";
import type { Lesson } from "../data/lessons";
import { focusWords } from "../data/focus";
import { say } from "../lib/speech";

const duration = 5;
const format = (n: number) =>
  Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");

export function Player({
  lesson,
  complete,
  advance,
  paused,
}: {
  lesson: Lesson;
  paused: boolean;
  complete: boolean;
  advance: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [time, setTime] = useState(0);
  const [en, setEn] = useState(true);
  const [es, setEs] = useState(false);
  const [voice, setVoice] = useState(false);
  const [audioNotice, setAudioNotice] = useState(false);
  const [full, setFull] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const index = Math.min(Math.floor(time / duration), lesson.subs.length - 1);
  const pair = lesson.subs[index];
  const word = lesson.scene ? focusWords[lesson.scene][index] : null;
  useEffect(() => {
    if (paused) {
      setPlaying(false);
      setVideoReady(false);
      setLoaded(false);
    }
  }, [paused]);
  const end = lesson.subs.length * duration;
  const video = Boolean(lesson.videoId);

  const reading = video && !allowYouTube;
  const ended = time >= end && !video;
  const canTranslate = lesson.subs.some(([, s]) => Boolean(s));
  const [fullscreenSupported, setFullscreenSupported] = useState(false);
  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === stage.current);
    setFullscreenSupported(Boolean(document.fullscreenEnabled));
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  useEffect(() => {
    if (!playing || video || ended) return;
    const id = window.setInterval(() => setTime((t) => Math.min(t + 0.25, end)), 250);
    return () => window.clearInterval(id);
  }, [playing, video, end, ended]);
  useEffect(() => {
    if (ended) setPlaying(false);
    if (!voice || !playing || !pair || ended) return;
    say(pair[0], () => {
      setVoice(false);
      setAudioNotice(true);
    });
    return () => window.speechSynthesis?.cancel();
  }, [voice, playing, pair, ended]);
  useEffect(() => {
    const pause = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);
  function play() {
    if (ended) setTime(0);
    if (
      !started &&
      !voice &&
      !audioNotice &&
      window.speechSynthesis?.getVoices().some((v) => v.localService && /^en[-_]/i.test(v.lang))
    )
      setVoice(true);
    setStarted(true);
    setPlaying(!playing || ended);
  }
  function seek(value: number) {
    setStarted(true);
    setTime(Math.max(0, Math.min(value, end)));
  }
  const toggleVoice = () => {
    if (
      !voice &&
      !window.speechSynthesis?.getVoices().some((v) => v.localService && /^en[-_]/i.test(v.lang))
    ) {
      setAudioNotice(true);
      return;
    }
    setAudioNotice(false);
    setVoice(!voice);
  };
  return (
    <section className="player panel" aria-label="Reproductor">
      {reading ? (
        <div className="flashcard" aria-live="polite">
          <img src="/lessons/owl.webp" alt="" width="94" />
          <span className="task-label">
            Lee en voz alta · {index + 1} de {lesson.subs.length}
          </span>
          {pair && en && <h2 lang="en">{pair[0]}</h2>}
          {pair && es && <p>{pair[1] || "Esta frase no tiene traducción guardada."}</p>}
        </div>
      ) : (
        <div className="stage" ref={stage}>
          {video ? (
            <div className="external">
              {videoReady ? (
                <iframe
                  title={lesson.label}
                  src={
                    "https://www.youtube-nocookie.com/embed/" +
                    lesson.videoId +
                    "?playsinline=1&rel=0"
                  }
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  onLoad={() => setLoaded(true)}
                />
              ) : (
                <div className="video-consent">
                  <Video size={38} />
                  <h2>{lesson.label}</h2>
                  <p>Al cargar el video te conectarás a YouTube. Hazlo con un adulto.</p>
                  <button className="primary" onClick={() => setVideoReady(true)}>
                    <Play size={19} /> Cargar video
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <img
                className="stage-art"
                src={"/lessons/" + lesson.scene + ".webp"}
                alt={lesson.label}
              />
              <button
                className={"play-overlay " + (playing ? "running" : "")}
                onClick={play}
                aria-label={
                  playing ? "Pausar historia" : ended ? "Repetir historia" : "Reproducir historia"
                }
              >
                <span>
                  {playing ? (
                    <Pause fill="currentColor" />
                  ) : ended ? (
                    <RotateCcw />
                  ) : (
                    <Play fill="currentColor" />
                  )}
                </span>
              </button>
              {started && word && !full && (
                <div
                  key={index}
                  className="word-cue"
                  style={{ left: word[2] + "%", top: word[3] + "%" }}
                >
                  <b lang="en">{word[0]}</b>
                  {es && <span>{word[1]}</span>}
                </div>
              )}
              {started && pair && (
                <div className="caption-lines" aria-live="polite">
                  {en && <strong lang="en">{pair[0]}</strong>}
                  {es && <span>{pair[1]}</span>}
                </div>
              )}
              <div className="transport">
                <button onClick={play} aria-label={playing ? "Pausa" : "Reproducir"}>
                  {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                </button>
                <span>{format(time)}</span>
                <input
                  aria-label="Posición de la historia"
                  type="range"
                  min={0}
                  max={end}
                  step={0.25}
                  value={time}
                  onChange={(e) => seek(Number(e.target.value))}
                  style={{
                    background:
                      "linear-gradient(to right, white " +
                      (time / end) * 100 +
                      "%, #ffffff64 " +
                      (time / end) * 100 +
                      "%)",
                  }}
                />
                <span>{format(end)}</span>
                <button
                  onClick={toggleVoice}
                  aria-pressed={voice}
                  aria-label={voice ? "Silenciar lectura" : "Activar lectura en inglés"}
                >
                  {voice ? <Volume2 /> : <VolumeX />}
                </button>
                {fullscreenSupported && (
                  <button
                    aria-label={full ? "Salir de pantalla completa" : "Pantalla completa"}
                    onClick={() => {
                      if (full) void document.exitFullscreen();
                      else
                        void stage.current
                          ?.requestFullscreen()
                          .catch(() => setFullscreenSupported(false));
                    }}
                  >
                    {full ? <Minimize2 /> : <Maximize2 />}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
      {audioNotice && (
        <p role="status" className="hint">
          No encontré una voz local en inglés. Puedes seguir leyendo los subtítulos.
        </p>
      )}
      {pair && (
        <div className="language-bar">
          <span>
            <Captions />
            {video ? "Frases" : "Subtítulos"}
          </span>
          <button
            disabled={!canTranslate}
            aria-pressed={en}
            onClick={() => {
              if (!es && en && canTranslate) setEs(true);
              if (canTranslate || !en) setEn(!en);
            }}
          >
            {en && <Check />} Inglés
          </button>
          {canTranslate && (
            <button
              aria-pressed={es}
              onClick={() => {
                if (!en && es) setEn(true);
                setEs(!es);
              }}
            >
              {es && <Check />} Español
            </button>
          )}
          <div className="controls">
            <button
              aria-label="Frase anterior"
              disabled={index <= 0}
              onClick={() => seek((index - 1) * duration)}
            >
              <ChevronLeft />
            </button>
            <span>
              {index + 1} / {lesson.subs.length}
            </span>
            <button
              aria-label="Frase siguiente"
              disabled={index >= lesson.subs.length - 1}
              onClick={() => seek((index + 1) * duration)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
      {video && !reading && pair && (
        <div className="video-line">
          {en && <strong lang="en">{pair[0]}</strong>}
          {es && <p>{pair[1] || "Esta frase no tiene traducción guardada."}</p>}
        </div>
      )}
      {video && loaded && (
        <p className="hint">
          ¿El video no se reproduce? Puede tener restricciones. Las actividades siguen disponibles.
        </p>
      )}
      {(ended || (video && loaded) || (reading && index === lesson.subs.length - 1)) && (
        <div className="end-row">
          <button className="primary" onClick={advance}>
            {complete
              ? "Continuar"
              : video
                ? allowYouTube
                  ? "Ya terminé de ver"
                  : "Ir a practicar"
                : "Completar lectura"}
            <ChevronRight />
          </button>
        </div>
      )}
    </section>
  );
}
