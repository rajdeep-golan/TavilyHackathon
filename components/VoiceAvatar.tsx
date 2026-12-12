"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Mode = "idle" | "listening" | "thinking" | "speaking";

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

function getRecognition(): SpeechRecognitionLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export function speak(text: string, onEnd?: () => void) {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.02;
  u.pitch = 1;
  const pick = () => {
    const vs = window.speechSynthesis.getVoices();
    const pref =
      vs.find((v) => /Samantha|Serena|Google US English|Jenny/i.test(v.name)) ??
      vs.find((v) => v.lang?.startsWith("en"));
    if (pref) u.voice = pref;
  };
  pick();
  u.onend = () => onEnd?.();
  u.onerror = () => onEnd?.();
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
}

export default function VoiceAvatar({
  mode,
  caption,
  onTranscript,
  disabled,
}: {
  mode: Mode;
  caption: string;
  onTranscript: (text: string) => void;
  disabled?: boolean;
}) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [heard, setHeard] = useState("");
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setSupported(getRecognition() !== null);
  }, []);

  const toggle = useCallback(() => {
    if (disabled) return;
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = getRecognition();
    if (!rec) {
      setSupported(false);
      return;
    }
    recRef.current = rec;
    rec.lang = "en-US";
    rec.continuous = false;
    rec.interimResults = true;
    setHeard("");
    rec.onresult = (e) => {
      let txt = "";
      for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript;
      setHeard(txt);
      onTranscript(txt);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [disabled, listening, onTranscript]);

  const active = listening || mode === "speaking" || mode === "thinking";
  const ring =
    mode === "speaking"
      ? "ring-gain/40"
      : listening
        ? "ring-danger/40"
        : mode === "thinking"
          ? "ring-accent/40"
          : "ring-rule";

  return (
    <div className="no-print flex items-center gap-4 rounded-xl border border-rule bg-paper-raised p-4">
      {/* Avatar orb */}
      <button
        type="button"
        onClick={toggle}
        disabled={disabled || !supported}
        aria-label={listening ? "Stop listening" : "Speak your business idea"}
        className={`relative shrink-0 w-14 h-14 rounded-full grid place-items-center ring-4 ${ring} transition-all disabled:opacity-40 ${
          active ? "scale-105" : "hover:scale-105"
        }`}
        style={{
          background:
            mode === "speaking"
              ? "radial-gradient(circle at 35% 30%, #4e9b7a, #1f5e36)"
              : listening
                ? "radial-gradient(circle at 35% 30%, #d0705c, #a3301f)"
                : "radial-gradient(circle at 35% 30%, #3f8a83, #1d5b56)",
        }}
      >
        {/* pulsing rings while active */}
        {active && (
          <>
            <span className="absolute inset-0 rounded-full animate-ping opacity-30 bg-current" />
            <span className="absolute -inset-1 rounded-full border border-current opacity-20" />
          </>
        )}
        {/* equaliser bars */}
        <span className="flex items-end gap-[3px] h-5" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="w-[3px] rounded-full bg-white/90"
              style={{
                height: active ? undefined : "6px",
                animation: active
                  ? `eq 0.7s ease-in-out ${i * 0.12}s infinite alternate`
                  : undefined,
              }}
            />
          ))}
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">
          {listening
            ? "Listening…"
            : mode === "thinking"
              ? "Working on it…"
              : mode === "speaking"
                ? "Reading your verdict"
                : supported
                  ? "Tap to describe your business out loud"
                  : "Voice input isn't available in this browser"}
        </p>
        <p className="text-xs text-ink-faint mt-0.5 line-clamp-2">
          {heard || caption}
        </p>
      </div>

      {mode === "speaking" && (
        <button
          type="button"
          onClick={stopSpeaking}
          className="text-xs font-medium text-ink-faint hover:text-ink shrink-0"
        >
          Stop
        </button>
      )}

      <style>{`@keyframes eq { from { height: 5px } to { height: 19px } }`}</style>
    </div>
  );
}
