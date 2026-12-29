import { useEffect, useState, useRef } from "react";
import {
  ArrowRight,
  Check,
  CircleHelp,
  RotateCcw,
  Mic,
  Volume2,
  Square,
  PencilLine,
  Languages,
  Lightbulb,
} from "lucide-react";
import { matchWords, norm, reviewWriting } from "../lib/english";
import { localRecognition, say } from "../lib/speech";
import type { Lesson } from "../data/lessons";

interface TaskProps {
  lesson: Lesson;
  mark: (n?: number) => void;
  next: () => void;
}
export function Quiz({ lesson, mark, next }: TaskProps) {
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [review, setReview] = useState(false);
  const [translation, setTranslation] = useState(false);
  const [correct, setCorrect] = useState(0);
  const q = lesson.questions[at];
  const total = lesson.questions.length;
  if (!q)
    return (
      <section className="panel activity result" aria-live="polite">
        <img src="/lessons/owl.webp" width="128" alt="" />
        <h2>{correct === total ? "¡Misión superada!" : "¡Buen intento!"}</h2>
        <p>
          Acertaste {correct} de {total} preguntas. Se guarda tu mejor resultado.
        </p>
        <div className="buttons">
          <button
            className="secondary"
            onClick={() => {
              setCorrect(0);
              setAt(0);
            }}
          >
            <RotateCcw /> Repetir quiz
          </button>
          <button className="primary" onClick={next}>
            Ir a escribir <ArrowRight />
          </button>
        </div>
      </section>
    );
  const right = pick === q.answer;
  return (
    <section className="panel activity">
      <div className="task-label">
        <CircleHelp />
        Pregunta {at + 1} de {total}
      </div>
      {q.q.includes("____") && <p>Completa la frase con la palabra que falta.</p>}
      <h2 lang="en">{q.q}</h2>
      <button
        className="plain"
        onClick={() => setTranslation(!translation)}
        aria-expanded={translation}
      >
        <Languages size={18} />
        {translation ? "Ocultar ayuda" : "Ver ayuda en español"}
      </button>
      {translation && <p>{q.es}</p>}
      <div className="answers" role="group" aria-label="Opciones de respuesta">
        {q.options.map((o, i) => (
          <button
            key={i}
            aria-pressed={pick === i}
            disabled={review}
            onClick={() => setPick(i)}
            className={
              review
                ? i === q.answer
                  ? "good"
                  : pick === i
                    ? "oops"
                    : ""
                : pick === i
                  ? "selected"
                  : ""
            }
          >
            <span>{"ABC"[i]}</span>
            <strong lang="en">{o}</strong>
            {review && i === q.answer && <Check />}
          </button>
        ))}
      </div>
      <div className="action-row">
        <div aria-live="polite">
          {review &&
            (right ? (
              "¡Eso es! Respuesta correcta."
            ) : (
              <>
                La respuesta es <b lang="en">{q.options[q.answer]}</b>.
              </>
            ))}
        </div>
        {review ? (
          <button
            className="primary"
            onClick={() => {
              setAt(at + 1);
              setReview(false);
              setPick(null);
              setTranslation(false);
            }}
          >
            {at === total - 1 ? "Ver resultado" : "Siguiente"} <ArrowRight />
          </button>
        ) : (
          <button
            className="primary"
            disabled={pick === null}
            onClick={() => {
              setReview(true);
              if (right) {
                setCorrect(correct + 1);
                mark(correct + 1);
              }
            }}
          >
            Comprobar <Check />
          </button>
        )}
      </div>
    </section>
  );
}

export function Writing({ lesson, mark, next }: TaskProps) {
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<string[] | null>(null);
  const [hint, setHint] = useState(false);
  const first = lesson.phrases[0];
  const enough = norm(value).length >= 3;
  return (
    <section className="panel activity">
      <div className="task-label">
        <PencilLine />
        Escritura
      </div>
      <h2>
        <label htmlFor="answer">{lesson.prompt}</label>
      </h2>
      <p>Escribe una o dos oraciones sin incluir tus datos personales.</p>
      <textarea
        id="answer"
        autoComplete="off"
        spellCheck={false}
        lang="en"
        rows={4}
        maxLength={400}
        placeholder="I can see…"
        value={value}
        onChange={(e) => {
          setFeedback(null);
          setValue(e.target.value);
        }}
      />
      <div className="action-row">
        <button className="plain" onClick={() => setHint(!hint)} aria-expanded={hint}>
          <Lightbulb />
          {hint ? "Ocultar ejemplo" : "Ver un ejemplo"}
        </button>
        <small>{value.length}/400</small>
      </div>
      {hint && <p lang="en">{first}</p>}
      {feedback && (
        <div role="status" className="feedback">
          <strong>
            {feedback.length
              ? "Pistas del Profe Búho"
              : "¡Buen trabajo! Pasaste las comprobaciones básicas."}
          </strong>
          {feedback.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <small>
            Revisión local de mayúsculas, puntuación y algunas reglas. No evalúa el contenido.
          </small>
        </div>
      )}
      <div className="buttons">
        <button
          className="primary"
          disabled={!/[a-z]/i.test(value) || feedback !== null}
          onClick={() => {
            setFeedback(reviewWriting(value));
            if (enough) mark();
          }}
        >
          Revisar mi texto <Check />
        </button>
        {feedback && enough && (
          <button className="secondary" onClick={next}>
            Practicar voz <ArrowRight />
          </button>
        )}
      </div>
    </section>
  );
}

export function Voice({ lesson, mark, next }: TaskProps) {
  const [at, setAt] = useState(0);
  const [practiced, setPracticed] = useState(false);
  const [notice, setNotice] = useState("");
  const [live, setLive] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [support, setSupport] = useState<boolean | null>(null);
  const [matchByHand, setMatchByHand] = useState("");
  const current = lesson.phrases[at]!;
  const stop = useRef<null | (() => void)>(null);
  const session = useRef(0);
  useEffect(() => {
    const abort = () => {
      session.current++;
      stop.current?.();
      window.speechSynthesis?.cancel();
    };
    const onVisibility = () => {
      if (document.hidden) {
        abort();
        setBusy(false);
        setListening(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    setSupport("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      abort();
    };
  }, []);
  function assess(text: string) {
    if (!text.trim()) {
      setNotice("No escuché palabras. Puedes volver a intentarlo.");
      return;
    }
    const pct = matchWords(current, text);
    setScore(pct);
    if (pct >= 70) {
      setPracticed(true);
      mark();
    }
  }
  async function listen() {
    const id = ++session.current;
    setNotice("");
    setBusy(true);
    setLive("");
    setScore(null);
    window.speechSynthesis?.cancel();
    const Ctor = await localRecognition();
    if (session.current !== id) return;
    setBusy(false);
    if (!Ctor) {
      setSupport(false);
      return;
    }
    try {
      const rec = new Ctor();
      rec.processLocally = true;
      if (rec.processLocally !== true) {
        setSupport(false);
        return;
      }
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.continuous = false;
      let text = "";
      const timeout = window.setTimeout(() => {
        if (id === session.current) {
          finish();
          rec.abort();
          setNotice("Se acabó el tiempo. Inténtalo otra vez.");
        }
      }, 15000);
      function finish() {
        window.clearTimeout(timeout);
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        stop.current = null;
        if (id === session.current) setListening(false);
      }
      rec.onresult = (e) => {
        if (id !== session.current) return;
        text = Array.from(e.results, (r) => r[0]?.transcript ?? "")
          .join(" ")
          .trim()
          .slice(0, 500);
        setLive(text);
      };
      rec.onerror = (e) => {
        finish();
        if (id === session.current)
          setNotice(
            e.error === "not-allowed"
              ? "No hay permiso de micrófono. Prueba sin grabar."
              : "No pude escuchar la frase. Prueba de nuevo o sigue sin grabar.",
          );
      };
      rec.onend = () => {
        finish();
        if (id === session.current) assess(text);
      };
      stop.current = () => {
        finish();
        rec.abort();
      };
      setListening(true);
      rec.start();
      if (!rec.onend) return;
      stop.current = () => {
        if (id === session.current) {
          try {
            rec.stop();
          } catch {
            finish();
          }
        } else {
          finish();
          rec.abort();
        }
      };
    } catch {
      stop.current?.();
      setListening(false);
      setNotice("El micrófono no está disponible. Prueba sin grabar.");
    }
  }
  return (
    <section className="panel activity">
      <div className="task-label">
        <Mic />
        Frase {at + 1} de {lesson.phrases.length}
      </div>
      <h2 lang="en">{current}</h2>
      <p>Lee en voz alta. Escucha el ejemplo si tienes una voz en inglés instalada.</p>
      <div className="buttons">
        <button
          className="secondary"
          disabled={listening || busy}
          onClick={() => {
            setNotice("");
            say(current, () =>
              setNotice("Necesitas una voz local en inglés para escuchar el ejemplo."),
            );
          }}
        >
          <Volume2 /> Escuchar frase
        </button>
        {support && (
          <button
            className="primary"
            disabled={busy}
            onClick={() => (listening ? stop.current?.() : void listen())}
          >
            {listening ? (
              <>
                <Square />
                Detener
              </>
            ) : (
              <>
                <Mic />
                Hablar
              </>
            )}
          </button>
        )}
      </div>
      {support === false && (
        <p>Este navegador no reconoce inglés en el dispositivo. Practica sin micrófono.</p>
      )}
      <div role="status">
        {notice && <p>{notice}</p>}
        {listening && <p>Te escucho…</p>}
        {live && <p lang="en">{live}</p>}
        {score !== null && (
          <div className="feedback">
            <b>{score}% de coincidencia de palabras</b>
            <p>
              {score >= 70 ? "¡Bien hecho!" : "Prueba de nuevo en el mismo orden."} Se compara el
              texto, no tu acento.
            </p>
          </div>
        )}
      </div>
      <details>
        <summary>Practicar sin micrófono</summary>
        <label htmlFor="practice">Repite la frase en voz alta y escribe lo que recuerdas.</label>
        <input
          id="practice"
          type="text"
          maxLength={320}
          autoComplete="off"
          spellCheck={false}
          lang="en"
          value={matchByHand}
          onChange={(e) => {
            setMatchByHand(e.target.value);
            setScore(null);
          }}
        />
        <button
          className="secondary"
          disabled={!matchByHand.trim() || busy || listening}
          onClick={() => {
            setLive("");
            setNotice("");
            assess(matchByHand);
          }}
        >
          Comparar palabras
        </button>
      </details>
      <div className="buttons">
        <button
          className="plain"
          disabled={listening || busy}
          onClick={() => {
            window.speechSynthesis?.cancel();
            setAt((at + 1) % lesson.phrases.length);
            setScore(null);
            setMatchByHand("");
            setLive("");
            setNotice("");
          }}
        >
          Otra frase <ArrowRight />
        </button>
        {practiced && (
          <button className="primary" disabled={listening || busy} onClick={next}>
            Ver mi progreso <Check />
          </button>
        )}
      </div>
    </section>
  );
}
