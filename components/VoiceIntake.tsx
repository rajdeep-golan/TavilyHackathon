"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AdaFace, { type AdaMode } from "./AdaFace";
import { speak, stopSpeaking, warmVoices } from "@/lib/speech";

interface RecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult:
    | ((e: {
        results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
      }) => void)
    | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

function getRecognition(): RecognitionLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => RecognitionLike;
    webkitSpeechRecognition?: new () => RecognitionLike;
  };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return C ? new C() : null;
}

const WELCOME =
  "Hi — I'm Ada. Tell me what you want to open and where in Seattle, and I'll show you every permit, agency and cost standing between you and opening day. Before you sign anything.";

export default function VoiceIntake({
  concept,
  address,
  running,
  speaking,
  onParsed,
  onConceptOnly,
}: {
  concept: string;
  address: string;
  running: boolean;
  speaking: boolean;
  onParsed: (v: { concept: string; address: string }) => void;
  onConceptOnly: (v: string) => void;
}) {
  const [listening, setListening] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [supported, setSupported] = useState(true);
  const [heard, setHeard] = useState("");
  const [greeted, setGreeted] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [typed, setTyped] = useState("");
  const recRef = useRef<RecognitionLike | null>(null);
  const finalRef = useRef("");
  const silenceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const capRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [settling, setSettling] = useState(false);

  useEffect(() => {
    warmVoices();
    setSupported(getRecognition() !== null);
  }, []);

  // Type the welcome line out on first paint — visible even if audio is blocked.
  useEffect(() => {
    if (!showWelcome) return;
    let n = 0;
    const id = setInterval(() => {
      n += 2;
      setTyped(WELCOME.slice(0, n));
      if (n >= WELCOME.length) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [showWelcome]);

  // Dismiss the greeting once they've entered anything.
  useEffect(() => {
    if (concept || address) setShowWelcome(false);
  }, [concept, address]);

  const clearTimers = useCallback(() => {
    if (silenceRef.current) clearTimeout(silenceRef.current);
    if (capRef.current) clearTimeout(capRef.current);
    silenceRef.current = null;
    capRef.current = null;
    setSettling(false);
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const greet = useCallback(() => {
    setGreeted(true);
    speak(WELCOME);
  }, []);

  const parse = useCallback(
    async (transcript: string) => {
      if (!transcript.trim()) return;
      setParsing(true);
      try {
        const res = await fetch("/api/parse-speech", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript }),
        });
        const j = (await res.json()) as { concept?: string; address?: string };
        if (j.concept || j.address) {
          onParsed({ concept: j.concept ?? "", address: j.address ?? "" });
        } else {
          onConceptOnly(transcript);
        }
      } catch {
        onConceptOnly(transcript);
      } finally {
        setParsing(false);
      }
    },
    [onParsed, onConceptOnly]
  );

  const toggle = useCallback(() => {
    if (running) return;
    stopSpeaking();
    setShowWelcome(false);

    if (listening) {
      clearTimers();
      recRef.current?.stop();
      return;
    }
    const rec = getRecognition();
    if (!rec) {
      setSupported(false);
      return;
    }
    recRef.current = rec;
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    finalRef.current = "";
    setHeard("");

    // Auto-stop once they stop talking, so nobody has to click to finish.
    const SILENCE_MS = 1600;
    const MAX_MS = 45000;

    const armSilence = () => {
      if (silenceRef.current) clearTimeout(silenceRef.current);
      setSettling(false);
      silenceRef.current = setTimeout(() => {
        setSettling(true);
        try {
          rec.stop();
        } catch {
          /* already stopping */
        }
      }, SILENCE_MS);
    };

    rec.onresult = (e) => {
      let interim = "";
      let final = "";
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        const txt = r[0].transcript;
        if (r.isFinal) final += txt;
        else interim += txt;
      }
      finalRef.current = final;
      setHeard((final + interim).trim());
      armSilence(); // every new word pushes the deadline back
    };
    rec.onerror = () => {
      clearTimers();
      setListening(false);
    };
    rec.onend = () => {
      clearTimers();
      setListening(false);
      const t = (finalRef.current || heard).trim();
      if (t) void parse(t);
    };

    armSilence();
    capRef.current = setTimeout(() => {
      try {
        rec.stop();
      } catch {
        /* already stopped */
      }
    }, MAX_MS);

    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [listening, running, heard, parse, clearTimers]);

  const mode: AdaMode = listening
    ? "listening"
    : speaking
      ? "speaking"
      : running || parsing
        ? "thinking"
        : showWelcome
          ? "welcoming"
          : "idle";

  const status = settling
    ? "Got it — filling in your details…"
    : listening
      ? "Listening — just stop talking when you are done"
    : parsing
      ? "Sorting that into business and address…"
      : running
        ? "Working through six agencies…"
        : speaking
          ? "Reading your briefing"
          : showWelcome
            ? "Ada"
            : supported
              ? "Tap Ada to speak, or type below"
              : "Voice input needs Chrome or Edge — typing works everywhere";

  return (
    <div className="no-print rounded-xl border border-rule bg-paper-raised p-5 md:p-6">
      <div className="flex gap-5 items-center">
        <button
          type="button"
          onClick={toggle}
          disabled={running || !supported}
          aria-label={listening ? "Stop listening" : "Speak to Ada"}
          className="shrink-0 rounded-full transition-transform hover:scale-[1.04] active:scale-100 disabled:opacity-50 disabled:hover:scale-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/25"
        >
          <AdaFace mode={mode} size={96} />
        </button>

        <div className="min-w-0 flex-1">
          <p className="eyebrow text-accent">{status}</p>
          <p className="text-[15px] leading-relaxed mt-1.5 min-h-[3.5rem]">
            {heard ? (
              <span className="text-ink">{heard}</span>
            ) : showWelcome ? (
              <span className="text-ink-soft">
                {typed}
                <span className="inline-block w-[2px] h-[1.05em] align-text-bottom bg-accent ml-0.5 dot" />
              </span>
            ) : (
              <span className="text-ink-faint">
                Try: “A fourteen hundred square foot coffee shop with a small kitchen at
                4517 California Avenue Southwest.” Say the business and the address in
                one go — Ada splits them for you.
              </span>
            )}
          </p>

          <div className="flex gap-3 mt-2 flex-wrap">
            {supported && !listening && !running && (
              <button
                type="button"
                onClick={toggle}
                className="text-xs font-medium text-accent hover:underline"
              >
                🎙 Speak instead of typing
              </button>
            )}
            {listening && (
              <button
                type="button"
                onClick={toggle}
                className="text-xs font-medium text-danger hover:underline"
              >
                ■ Done — use this now
              </button>
            )}
            {showWelcome && !greeted && (
              <button
                type="button"
                onClick={greet}
                className="text-xs font-medium text-ink-faint hover:text-accent"
              >
                🔊 Hear the welcome
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
