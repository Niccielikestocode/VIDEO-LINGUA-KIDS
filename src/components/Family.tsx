import { youtubeEnabled as allowYouTube } from "../lib/progress";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { X, Plus, Trash2, RotateCcw, ShieldCheck } from "lucide-react";
import type { Lesson } from "../data/lessons";
import { extractYouTubeId, makeVideo } from "../lib/english";

type Props = {
  close: () => void;
  save: (l: Lesson) => void;
  reset: () => void;
  remove: (id: string) => void;
  lessons: Lesson[];
  add: boolean;
};

export function Family({ close, save, reset, remove, lessons, add }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");
  const [lines, setLines] = useState("");
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  function submit(e: FormEvent) {
    e.preventDefault();
    const videoId = extractYouTubeId(url);
    if (!videoId) {
      setError("Usa un enlace HTTPS de YouTube o un ID de 11 caracteres.");
      return;
    }
    if (lessons.some((l) => l.videoId === videoId)) {
      setError("Este video ya está en tus lecciones.");
      return;
    }
    if (lessons.length >= 30) {
      setError("Ya tienes 30 videos. Quita uno antes de añadir otro.");
      return;
    }
    if (!consent) return;
    if (!allowYouTube && !lines.trim()) {
      setError("El video externo está desactivado. Agrega las frases para preparar la lección.");
      return;
    }
    try {
      save(makeVideo(videoId, label, lines));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Revisa las frases de práctica.");
    }
  }

  return (
    <dialog aria-labelledby="family-title" ref={dialog} onCancel={close}>
      <div className="dialog-head">
        <span className="task-label">
          <ShieldCheck />
          Para familias
        </span>
        <button className="circle" aria-label="Cerrar" onClick={close}>
          <X />
        </button>
      </div>
      <h2 id="family-title">{add ? "Añadir video" : "Ajustes y privacidad"}</h2>
      {add ? (
        <form onSubmit={submit}>
          <p>
            Revisa el video con un adulto antes de añadirlo. Guardamos el título, el ID y las frases
            en este navegador. Evita incluir datos personales.
          </p>
          {!allowYouTube && (
            <p className="hint">
              El reproductor de YouTube está desactivado en este sitio. Puedes crear ejercicios con
              el texto.
            </p>
          )}
          <label htmlFor="video-link">Enlace de YouTube</label>
          <input
            id="video-link"
            spellCheck={false}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://youtu.be/…"
            maxLength={2048}
            autoComplete="off"
            required
          />
          <label htmlFor="video-title">Título de la lección</label>
          <input
            id="video-title"
            autoComplete="off"
            spellCheck={false}
            placeholder="Mi aventura"
            maxLength={60}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <label htmlFor="video-lines">
            Frases para el quiz{allowYouTube ? " (opcional)" : ""}
          </label>
          <p>
            Pega de 2 a 30 frases distintas en inglés, con al menos tres palabras por línea. Para
            añadir una traducción usa el símbolo |. También puedes pegar subtítulos SRT.
            {allowYouTube && " Sin frases podrás ver el video, escribir y practicar voz."}
          </p>
          <textarea
            id="video-lines"
            aria-required={!allowYouTube}
            spellCheck={false}
            autoComplete="off"
            rows={4}
            maxLength={12000}
            value={lines}
            onChange={(e) => setLines(e.target.value)}
            placeholder={
              "I like apples. | Me gustan las manzanas.\nShe likes pears. | A ella le gustan las peras."
            }
          />
          <label className="permission">
            <input
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            Revisé el contenido y es adecuado para esta lección.
          </label>
          {error && (
            <p role="alert" className="hint">
              {error}
            </p>
          )}
          <button className="primary" type="submit">
            <Plus /> Crear lección
          </button>
        </form>
      ) : (
        <>
          <p>
            Guardamos tus estrellas y lecciones en este navegador. Tus textos de práctica y
            grabaciones no se guardan. La voz usa solo funciones locales compatibles.
          </p>
          {allowYouTube ? (
            <p>
              Al cargar un video externo se establece una conexión con YouTube. Revisa cada enlace
              con un adulto. Los videos pueden mostrar anuncios o enlaces externos.
            </p>
          ) : (
            <p>
              El reproductor externo está desactivado. Usamos las frases guardadas para practicar.
            </p>
          )}
          <h3>Mis videos</h3>
          {!lessons.length && <p>Aún no has añadido videos.</p>}
          {lessons.map((l) => (
            <div key={l.id} className="action-row">
              <b>{l.label}</b>
              <button
                aria-label={"Quitar " + l.label}
                className="circle"
                onClick={() => setConfirm(l.id)}
              >
                <Trash2 />
              </button>
            </div>
          ))}
          <button className="secondary" onClick={() => setConfirm("progress")}>
            <RotateCcw /> Reiniciar progreso
          </button>
          {confirm && (
            <div className="feedback">
              <p>
                {confirm === "progress"
                  ? "Se reiniciarán todas tus estrellas y actividades. Conservarás tus videos."
                  : "Se borrarán esta lección y sus estrellas de este navegador."}
              </p>
              <div className="buttons">
                <button className="secondary" onClick={() => setConfirm(null)}>
                  Cancelar
                </button>
                <button
                  className="primary"
                  onClick={() => {
                    if (confirm === "progress") reset();
                    else remove(confirm);
                    setConfirm(null);
                  }}
                >
                  Confirmar
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
