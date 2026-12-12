"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AdaFace from "./AdaFace";
import { speak, stopSpeaking } from "@/lib/speech";
import type { Report } from "@/lib/schema";

/**
 * Plays the Claude-written briefing as an auto-advancing slideshow, narrated
 * aloud. Each slide holds until its line finishes speaking, so picture and
 * voice stay in step. Fully controllable and skippable.
 */
export default function BriefingPlayer({
  report,
  autoStart,
  onFinish,
}: {
  report: Report;
  autoStart: boolean;
  onFinish?: () => void;
}) {
  const slides = report.briefing ?? [];
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const started = useRef(false);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const stop = useCallback(() => {
    clearTimer();
    stopSpeaking();
    setPlaying(false);
  }, []);

  const playFrom = useCallback(
    (idx: number) => {
      if (idx >= slides.length) {
        setPlaying(false);
        setDone(true);
        onFinish?.();
        return;
      }
      setI(idx);
      setPlaying(true);
      const line = slides[idx].spoken;
      // Fallback timing if speech synthesis is unavailable or silent.
      const fallbackMs = Math.max(3200, Math.min(11000, line.length * 62));
      let advanced = false;
      const advance = () => {
        if (advanced) return;
        advanced = true;
        clearTimer();
        playFrom(idx + 1);
      };
      clearTimer();
      timer.current = setTimeout(advance, fallbackMs);
      speak(line, advance);
    },
    [slides, onFinish]
  );

  useEffect(() => {
    if (autoStart && !started.current && slides.length > 0) {
      started.current = true;
      playFrom(0);
    }
  }, [autoStart, slides.length, playFrom]);

  useEffect(() => () => stop(), [stop]);

  if (slides.length === 0) return null;
  const s = slides[i];

  return (
    <div className="no-print rounded-xl border border-rule bg-ink text-paper overflow-hidden rise">
      {/* progress segments */}
      <div className="flex gap-1 p-2.5 pb-0">
        {slides.map((_, n) => (
          <button
            key={n}
            onClick={() => {
              stop();
              playFrom(n);
            }}
            aria-label={`Slide ${n + 1}`}
            className="h-1 flex-1 rounded-full overflow-hidden bg-white/15"
          >
            <span
              className="block h-full bg-white/80 transition-all duration-500"
              style={{ width: n < i ? "100%" : n === i ? "100%" : "0%" }}
            />
          </button>
        ))}
      </div>

      <div className="p-6 md:p-8 flex gap-6 items-center min-h-[210px]">
        <div className="hidden sm:block">
          <AdaFace mode={playing ? "speaking" : done ? "idle" : "thinking"} size={104} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="eyebrow text-paper/55">{s.kicker}</p>
          <h2
            key={`t-${i}`}
            className="display text-2xl md:text-[2.1rem] leading-[1.12] mt-2 rise"
          >
            {s.title}
          </h2>
          {s.stat && (
            <p key={`s-${i}`} className="display text-3xl md:text-4xl mt-3 text-paper rise">
              {s.stat}
            </p>
          )}
          <p key={`p-${i}`} className="text-sm text-paper/70 mt-3 leading-relaxed max-w-xl rise">
            {s.spoken}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 px-6 md:px-8 pb-5 flex-wrap">
        <button
          onClick={() => {
            if (playing) stop();
            else playFrom(done ? 0 : i);
          }}
          className="rounded-md bg-paper text-ink text-sm font-medium px-4 py-2 hover:opacity-90"
        >
          {playing ? "Pause" : done ? "Replay briefing" : "Play briefing"}
        </button>
        <button
          onClick={() => {
            stop();
            playFrom(i + 1);
          }}
          disabled={i >= slides.length - 1}
          className="rounded-md border border-white/25 text-sm px-3.5 py-2 hover:bg-white/10 disabled:opacity-30"
        >
          Next
        </button>
        <button
          onClick={() => {
            stop();
            setDone(true);
            onFinish?.();
          }}
          className="text-sm text-paper/55 hover:text-paper px-2"
        >
          Skip to full report
        </button>
        <span className="ml-auto text-xs text-paper/45 tabular-nums">
          {i + 1} / {slides.length}
        </span>
      </div>
    </div>
  );
}
