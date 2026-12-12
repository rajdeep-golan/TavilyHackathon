"use client";

/** Browser speech helpers. No API key, no network dependency. */

let warmed = false;

function bestVoice(): SpeechSynthesisVoice | undefined {
  const vs = window.speechSynthesis.getVoices();
  if (vs.length === 0) return undefined;
  // Prefer natural-sounding en-US voices, in rough order of quality.
  const prefer = [
    /Google US English/i,
    /Samantha/i,
    /Ava \(Premium\)|Ava/i,
    /Serena/i,
    /Jenny|Aria|Michelle/i,
  ];
  for (const re of prefer) {
    const v = vs.find((x) => re.test(x.name) && /^en/i.test(x.lang));
    if (v) return v;
  }
  return vs.find((v) => /^en-US/i.test(v.lang)) ?? vs.find((v) => /^en/i.test(v.lang));
}

/** Browsers load voices async; call once early so the first line isn't robotic. */
export function warmVoices() {
  if (warmed || typeof window === "undefined" || !window.speechSynthesis) return;
  warmed = true;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

export function speak(text: string, onEnd?: () => void) {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = bestVoice();
  if (v) u.voice = v;
  u.rate = 0.98;
  u.pitch = 1.02;
  u.volume = 1;
  let ended = false;
  const finish = () => {
    if (ended) return;
    ended = true;
    onEnd?.();
  };
  u.onend = finish;
  u.onerror = finish;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function speechSupported(): boolean {
  return typeof window !== "undefined" && !!window.speechSynthesis;
}
