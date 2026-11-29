// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { chineseVoice, speak } from "./ui";

const voice = (lang: string, name = lang) => ({ lang, name }) as SpeechSynthesisVoice;

class FakeUtterance {
  lang = "";
  rate = 1;
  voice: SpeechSynthesisVoice | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}

function fakeSynth(voices: SpeechSynthesisVoice[], speaking = false) {
  const synth = { speaking, pending: false, paused: false, getVoices: () => voices, speak: vi.fn(), cancel: vi.fn(), resume: vi.fn() };
  Object.assign(window, { speechSynthesis: synth, SpeechSynthesisUtterance: FakeUtterance });
  return synth;
}

describe("read-aloud", () => {
  afterEach(() => {
    vi.useRealTimers();
    delete (window as { speechSynthesis?: unknown }).speechSynthesis;
  });

  it("picks a Chinese voice: zh-CN first, then other Mandarin ones, never an English one", () => {
    expect(chineseVoice([voice("en-US"), voice("zh-TW"), voice("zh-CN")])?.lang).toBe("zh-CN");
    expect(chineseVoice([voice("en-US"), voice("zh-HK"), voice("zh_SG")])?.lang).toBe("zh_SG");
    expect(chineseVoice([voice("zh-HK")])?.lang).toBe("zh-HK");
    expect(chineseVoice([voice("en-GB")])).toBeUndefined();
  });

  it("speaks straight away with the Chinese voice, without cancelling when nothing is playing", () => {
    const synth = fakeSynth([voice("en-US"), voice("zh-CN", "Tingting")]);
    speak("请坐");
    expect(synth.cancel).not.toHaveBeenCalled();
    const u = synth.speak.mock.calls[0][0] as FakeUtterance;
    expect(u.text).toBe("请坐");
    expect(u.voice?.name).toBe("Tingting");
    expect(u.lang).toBe("zh-CN");
  });

  it("still asks for zh-CN when the voice list isn't ready yet", () => {
    const synth = fakeSynth([]);
    speak("晴天");
    expect((synth.speak.mock.calls[0][0] as FakeUtterance).lang).toBe("zh-CN");
  });

  it("stops what's playing, then starts a moment later", () => {
    vi.useFakeTimers();
    const synth = fakeSynth([voice("zh-CN")], true);
    speak("眼睛");
    expect(synth.cancel).toHaveBeenCalled();
    expect(synth.speak).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(synth.speak).toHaveBeenCalledTimes(1);
  });
});
