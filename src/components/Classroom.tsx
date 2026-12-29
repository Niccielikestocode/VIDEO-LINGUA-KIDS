import { useEffect, useState } from "react";
import {
  BookOpen,
  Trophy,
  Star,
  Settings,
  Plus,
  Play,
  CircleHelp,
  PencilLine,
  Mic,
  ChevronRight,
  Check,
  ArrowRight,
  Video,
  Layers3,
} from "lucide-react";
import { stories, type Lesson } from "../data/lessons";
import {
  youtubeEnabled,
  start,
  restore,
  persist,
  emptyScore,
  stars,
  mission,
  isDone,
  reward,
  removeLesson,
  type Course,
  type Step,
} from "../lib/progress";
import { Player } from "./Player";
import { Quiz, Writing, Voice } from "./Activities";
import { Family } from "./Family";

const activities = {
  watch: { label: "Ver historia", icon: Play },
  quiz: { label: "Resolver quiz", icon: CircleHelp },
  write: { label: "Escribir", icon: PencilLine },
  speak: { label: "Practicar voz", icon: Mic },
};
function LessonArt({ lesson }: { lesson: Lesson }) {
  return lesson.scene ? (
    <img className="thumb" src={"/lessons/" + lesson.scene + ".webp"} alt="" />
  ) : (
    <div className="thumb external-thumb">
      <Video />
    </div>
  );
}
function finished(course: Course, l: Lesson) {
  return mission(l).filter((s) => isDone(s, course.scores[l.id] ?? emptyScore, l)).length;
}
export function Classroom() {
  const [course, setCourse] = useState<Course>(start);
  const [loaded, setLoaded] = useState(false);
  const [warning, setWarning] = useState("");
  const [step, setStep] = useState<Step>("watch");
  const [progress, setProgress] = useState(false);
  const [dialog, setDialog] = useState<"add" | "settings" | null>(null);
  const [round, setRound] = useState(0);
  useEffect(() => {
    const initial = restore();
    setCourse(initial.course);
    const activeCustom = initial.course.custom.find((l) => l.id === initial.course.active);
    if (activeCustom) setStep(mission(activeCustom)[0]!);
    setWarning(initial.warning);
    setLoaded(true);
    window.speechSynthesis?.getVoices();
  }, []);
  useEffect(() => {
    if (!loaded || warning) return;
    if (!persist(course))
      setWarning(
        "No puedo guardar en este navegador. Puedes seguir practicando durante esta sesión.",
      );
  }, [course, loaded, warning]);
  const lessons = [...stories, ...course.custom];
  const lesson = lessons.find((l) => l.id === course.active) ?? stories[0]!;
  const score = course.scores[lesson.id] ?? emptyScore;
  const totalStars = course.legacy + Object.values(course.scores).reduce((n, s) => n + stars(s), 0);
  const tasks = mission(lesson);
  const done = finished(course, lesson);
  function open(l: Lesson, activity: Step = "watch") {
    setCourse((prev) => ({ ...prev, active: l.id }));
    setStep(mission(l).includes(activity) ? activity : mission(l)[0]!);
    setProgress(false);
    setDialog(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function save(l: Lesson) {
    setCourse((prev) => ({ ...prev, custom: [l, ...prev.custom] }));
    open(l);
  }
  function mark(n = 1) {
    setCourse((prev) => reward(prev, step, n));
  }
  function next() {
    const activity = tasks[tasks.indexOf(step) + 1];
    if (activity) setStep(activity);
    else setProgress(true);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function select(step: Step) {
    setStep(step);
    if (window.innerWidth < 900) window.scrollTo({ top: 0, behavior: "instant" });
  }
  return (
    <div className="app">
      <header>
        <div className="wrap top">
          <button
            className="brand"
            aria-label="VideoLingua Kids, inicio"
            onClick={() => open(lesson)}
          >
            <img src="/logo.svg" alt="" />
            <span>
              VideoLingua <strong>Kids</strong>
            </span>
          </button>
          <nav aria-label="Principal">
            <button aria-current={progress ? undefined : "page"} onClick={() => setProgress(false)}>
              <BookOpen />
              Aprender
            </button>
            <button aria-current={progress ? "page" : undefined} onClick={() => setProgress(true)}>
              <Trophy />
              Mi progreso
            </button>
          </nav>
          <div className="top-actions">
            <button
              className="stars"
              onClick={() => setProgress(true)}
              aria-label={totalStars + " estrellas. Ver progreso"}
            >
              <Star fill="#ffc738" />
              <span aria-live="polite">{totalStars}</span>
            </button>
            <button
              className="circle"
              aria-label="Ajustes y privacidad"
              onClick={() => setDialog("settings")}
            >
              <Settings />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {warning && (
          <p role="status" className="hint">
            {warning}
          </p>
        )}
        <div className="heading">
          <h1>{progress ? "Mi progreso" : lesson.label}</h1>
          {progress ? (
            <button className="secondary" onClick={() => setProgress(false)}>
              Volver a la lección
            </button>
          ) : (
            <button className="secondary" onClick={() => setDialog("add")}>
              <Plus />
              Añadir video
            </button>
          )}
        </div>
        {progress ? (
          <section className="progress-page">
            <div className="progress-intro">
              <img src="/lessons/owl.webp" alt="" />
              <div>
                <h2>
                  {totalStars === 1 ? "Tienes 1 estrella" : "Tienes " + totalStars + " estrellas"}
                </h2>
                <p>Gana una por cada actividad y una por cada acierto en tu mejor quiz.</p>
                {course.legacy > 0 && (
                  <p>Incluye {course.legacy} estrellas de la versión anterior.</p>
                )}
              </div>
            </div>
            {lessons.map((l) => {
              const s = course.scores[l.id] ?? emptyScore;
              const list = mission(l);
              return (
                <button
                  key={l.id}
                  className="panel progress-item"
                  onClick={() => open(l, list.find((a) => !isDone(a, s, l)) ?? "watch")}
                >
                  <LessonArt lesson={l} />
                  <span>
                    <b>{l.label}</b>
                    <small>
                      {finished(course, l)} de {list.length} actividades
                    </small>
                  </span>
                  <span className="earned">
                    <Star fill="#ffc738" />
                    {stars(s)}
                  </span>
                  <ChevronRight />
                </button>
              );
            })}
          </section>
        ) : (
          <>
            <div className="workspace">
              <div className="active-panel" key={lesson.id + "-" + round}>
                {step === "watch" && (
                  <Player
                    paused={dialog !== null}
                    lesson={lesson}
                    complete={score.watch}
                    advance={() => {
                      mark();
                      next();
                    }}
                  />
                )}
                {step === "quiz" && <Quiz lesson={lesson} mark={mark} next={next} />}
                {step === "write" && <Writing lesson={lesson} mark={mark} next={next} />}
                {step === "speak" && !dialog && <Voice lesson={lesson} mark={mark} next={next} />}
              </div>
              <aside className="mission panel">
                <div className="goal">
                  <div>
                    <h2>Tu misión</h2>
                    <p>
                      {done} de {tasks.length} actividades
                    </p>
                  </div>
                  <img src="/lessons/owl.webp" alt="Profe Búho" />
                </div>
                <progress max={tasks.length} value={done} aria-label="Progreso de la lección" />
                <div className="step-list">
                  {tasks.map((s) => {
                    const Icon = activities[s].icon;
                    const completed = isDone(s, score, lesson);
                    return (
                      <button
                        key={s}
                        className={"step " + s}
                        aria-current={s === step ? "step" : undefined}
                        onClick={() => select(s)}
                      >
                        <span className="tile">
                          <Icon />
                        </span>
                        <span>
                          {s === "watch" && lesson.videoId
                            ? youtubeEnabled
                              ? "Ver video"
                              : "Leer frases"
                            : activities[s].label}
                        </span>
                        {completed ? (
                          <Check className="completed" aria-label="Completada" />
                        ) : (
                          <ChevronRight />
                        )}
                      </button>
                    );
                  })}
                </div>
                {done === tasks.length && (
                  <button className="primary" onClick={() => setProgress(true)}>
                    ¡Misión cumplida! <Trophy />
                  </button>
                )}
              </aside>
            </div>
            <section aria-labelledby="others" className="others">
              <h2 id="others">
                <Layers3 />
                Más lecciones
              </h2>
              <div className="lesson-grid">
                {lessons
                  .filter((l) => l.id !== lesson.id)
                  .map((l) => (
                    <button className="lesson-card panel" key={l.id} onClick={() => open(l)}>
                      <LessonArt lesson={l} />
                      <span>
                        <b>{l.label}</b>
                        {finished(course, l) === mission(l).length ? (
                          <Check className="completed" />
                        ) : (
                          <ArrowRight />
                        )}
                      </span>
                    </button>
                  ))}
              </div>
            </section>
          </>
        )}
      </main>
      {dialog && (
        <Family
          add={dialog === "add"}
          close={() => setDialog(null)}
          save={save}
          lessons={course.custom}
          remove={(id) => {
            setCourse((prev) => removeLesson(prev, id));
            if (lesson.id === id) setStep("watch");
          }}
          reset={() => {
            setCourse((prev) => ({ ...prev, scores: {}, legacy: 0 }));
            setRound((r) => r + 1);
            setStep(tasks[0]!);
            setDialog(null);
          }}
        />
      )}
    </div>
  );
}
