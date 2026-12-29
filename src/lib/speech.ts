// An unrestricted browser speech service can upload audio. Require on-device support.
interface LocalRecognizer {
  lang: string;
  processLocally: boolean;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: SpeechRecognitionResultList }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void;
  abort: () => void;
  stop: () => void;
}
type RecognitionConstructor = {
  new (): LocalRecognizer;
  available?: (options: { langs: string[]; processLocally: true }) => Promise<string>;
};
export async function localRecognition() {
  const w = window as Window & {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  const ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  try {
    if (
      navigator.mediaDevices?.getUserMedia !== undefined &&
      ctor?.available &&
      "processLocally" in ctor.prototype &&
      (await ctor.available({ langs: ["en-US"], processLocally: true })) === "available"
    )
      return ctor;
  } catch {
    /* A missing language pack should never trigger a network fallback. */
  }
  return null;
}
export function say(text: string, failed: () => void) {
  const synth = window.speechSynthesis;
  const voice = synth?.getVoices().find((v) => v.localService && /^en[-_]/i.test(v.lang));
  if (!voice) {
    failed();
    return;
  }
  const line = new SpeechSynthesisUtterance(text);
  line.voice = voice;
  line.lang = voice.lang;
  line.rate = 0.85;
  line.onerror = (e) => {
    if (e.error !== "canceled" && e.error !== "interrupted") failed();
  };
  synth.cancel();
  synth.speak(line);
}
