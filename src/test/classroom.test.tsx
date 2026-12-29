import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Classroom } from "../components/Classroom";
import { Voice } from "../components/Activities";
import { stories } from "../data/lessons";
import { storeKey } from "../lib/progress";

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

describe("Learning in the classroom", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  it("pairs translations with their scene and can finish the story", () => {
    render(<Classroom />);
    click("Español");
    click("Frase siguiente");
    expect(screen.getByText("Mira al pequeño tigre.")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "30" } });
    click("Completar lectura");
    expect(screen.getByText("Who has black stripes?")).toBeInTheDocument();
    click(/The bird/);
    click("Comprobar");
    expect(screen.getByText(/La respuesta es/)).toHaveTextContent("The tiger");
    click("Siguiente");
    expect(screen.getByText("What does the elephant have?")).toBeInTheDocument();
    click(/Bajo el mar/);
    click("Resolver quiz");
    expect(screen.queryByText("What does the elephant have?")).not.toBeInTheDocument();
    expect(screen.getByText(stories[1]!.questions[0]!.q)).toBeInTheDocument();
  });
  it("saves writing credit without saving a child's answer", () => {
    const { unmount } = render(<Classroom />);
    click("Escribir");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "she have a apple" } });
    click("Revisar mi texto");
    expect(screen.getByText(/Con he, she o it usamos/)).toBeInTheDocument();
    expect(localStorage.getItem(storeKey)).not.toContain("she have");
    unmount();
    render(<Classroom />);
    click("Mi progreso");
    expect(screen.getByText("Tienes 1 estrella")).toBeInTheDocument();
  });
  it("can finish the speaking task without a microphone", () => {
    const mark = vi.fn();
    render(<Voice lesson={stories[0]!} mark={mark} next={vi.fn()} />);
    fireEvent.click(screen.getByText("Practicar sin micrófono"));
    fireEvent.change(screen.getByLabelText(/Repite la frase/), {
      target: { value: stories[0]!.phrases[0] },
    });
    click("Comparar palabras");
    expect(screen.getByText("100% de coincidencia de palabras")).toBeInTheDocument();
    expect(mark).toHaveBeenCalledTimes(1);
    expect(localStorage.length).toBe(0);
  });
  it("requires a user action and supports denial of local voice permissions", async () => {
    const start = vi.fn();
    const available = vi.fn().mockResolvedValue("available");
    class MockSpeech {
      static available = available;
      get processLocally() {
        return true;
      }
      set processLocally(_value: boolean) {
        /* local only */
      }
      onerror?: (error: { error: string }) => void;
      start() {
        start();
        this.onerror?.({ error: "not-allowed" });
      }
    }
    vi.stubGlobal("SpeechRecognition", MockSpeech);
    vi.spyOn(window, "navigator", "get").mockReturnValue({
      mediaDevices: { getUserMedia: vi.fn() },
    } as unknown as Navigator);
    const mark = vi.fn();
    render(<Voice lesson={stories[0]!} mark={mark} next={vi.fn()} />);
    expect(available).not.toHaveBeenCalled();
    click("Hablar");
    expect(await screen.findByText(/No hay permiso de micrófono/)).toBeInTheDocument();
    expect(available).toHaveBeenCalledWith({ processLocally: true, langs: ["en-US"] });
    expect(start).toHaveBeenCalledOnce();
    expect(mark).not.toHaveBeenCalled();
  });
});
