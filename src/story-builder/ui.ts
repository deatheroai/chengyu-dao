import { renderPinyin } from "./rubyLayout";
import { charPinyin } from "./pinyin";

/**
 * Small DOM helpers shared by story-builder.html and
 * sentence-grower.html: element lookup, pinyin over text, read-aloud
 * and voice input.
 */

export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} missing`);
  return el as T;
};

/** One 拼音 on/off choice for both pages. */
const PINYIN_KEY = "chengyu-dao:story-builder:pinyin";

export function readPinyinPref(): boolean {
  try {
    return localStorage.getItem(PINYIN_KEY) !== "off";
  } catch {
    return true;
  }
}

export function savePinyinPref(on: boolean): void {
  try {
    localStorage.setItem(PINYIN_KEY, on ? "on" : "off");
  } catch {
    /* ignore */
  }
}

/** Text with pinyin over each character. */
export function ruby(text: string, cls = ""): HTMLElement {
  const span = document.createElement("span");
  if (cls) span.className = cls;
  renderPinyin(span, text, charPinyin(text));
  return span;
}

/** A Chinese voice: Mandarin (China) first, then any Chinese one (zh-SG, zh-TW, cmn…). */
export function chineseVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const lang = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase();
  return (
    voices.find((v) => lang(v) === "zh-cn") ??
    voices.find((v) => lang(v).startsWith("zh") && !lang(v).includes("hk")) ??
    voices.find((v) => lang(v).startsWith("cmn") || lang(v).startsWith("zh"))
  );
}

/** Kept so the browser doesn't drop an utterance that's still playing (a Safari/Chrome quirk). */
let speaking: SpeechSynthesisUtterance | null = null;

/**
 * Reads `text` aloud with the device's own Chinese voice. Only cancels
 * when something is already speaking, and then waits a moment before
 * starting: Safari can drop speech started straight after cancel().
 * (On an iPhone, the silent switch also mutes this.)
 */
export function speak(text: string): void {
  if (!("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  const go = () => {
    const u = new SpeechSynthesisUtterance(text);
    const voice = chineseVoice(synth.getVoices());
    u.lang = voice?.lang ?? "zh-CN";
    if (voice) u.voice = voice;
    u.rate = 0.8;
    u.onend = u.onerror = () => {
      if (speaking === u) speaking = null;
    };
    speaking = u;
    if (synth.paused) synth.resume();
    synth.speak(u);
  };
  if (synth.speaking || synth.pending) {
    synth.cancel();
    setTimeout(go, 80);
  } else go();
}

export function speakButton(text: string): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "speak-btn";
  b.textContent = "🔊";
  b.setAttribute("aria-label", "朗读");
  b.hidden = !("speechSynthesis" in window);
  b.addEventListener("click", () => speak(text));
  return b;
}

// Voice input (Chrome / Safari); hidden where unsupported.
type Recognition = {
  lang: string;
  interimResults: boolean;
  start(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
};

/** Shows `button` and makes it add what the child says at the cursor in
 * `input` (or in whichever box `input()` returns at the time). */
export function wireMic(
  button: HTMLButtonElement,
  input: HTMLTextAreaElement | HTMLInputElement | (() => HTMLTextAreaElement | HTMLInputElement | null),
): void {
  const Ctor: (new () => Recognition) | undefined =
    (window as unknown as Record<string, new () => Recognition>).SpeechRecognition ??
    (window as unknown as Record<string, new () => Recognition>).webkitSpeechRecognition;
  if (!Ctor) return;
  button.hidden = false;
  button.addEventListener("click", () => {
    const rec = new Ctor();
    rec.lang = "zh-CN";
    rec.interimResults = false;
    button.classList.add("listening");
    rec.onresult = (e) => {
      const box = typeof input === "function" ? input() : input;
      if (!box) return;
      const said = e.results[0]?.[0]?.transcript ?? "";
      const at = box.selectionEnd ?? box.value.length;
      box.value = box.value.slice(0, at) + said + box.value.slice(at);
      box.dispatchEvent(new Event("input", { bubbles: true }));
    };
    rec.onend = () => button.classList.remove("listening");
    rec.start();
  });
}
