"use client";

import { useEffect, useState } from "react";

export type AvatarMode = "idle" | "welcoming" | "listening" | "thinking" | "speaking";

/**
 * "Ada" — the assistant presence. A layered SVG: orbital rings, a breathing
 * iris with depth, and a live waveform that reacts to mode. Deliberately
 * abstract rather than a cartoon face — this is a civic advisory product.
 */
export default function Avatar({
  mode,
  size = 96,
}: {
  mode: AvatarMode;
  size?: number;
}) {
  const [t, setT] = useState(0);
  const active = mode === "speaking" || mode === "listening" || mode === "thinking";

  // Drive the waveform only while active, to keep idle cheap.
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      if (now - last > 55) {
        setT((v) => v + 1);
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const accent =
    mode === "listening" ? "#a3301f" : mode === "speaking" ? "#1f5e36" : "#1d5b56";
  const accentLight =
    mode === "listening" ? "#d9775f" : mode === "speaking" ? "#4e9b7a" : "#4c9d94";

  // Waveform bars
  const bars = 11;
  const amp = (i: number) => {
    if (mode === "idle" || mode === "welcoming") return 0.18;
    const base = Math.sin((t * 0.5 + i * 0.9)) * 0.5 + 0.5;
    const envelope = Math.sin((i / (bars - 1)) * Math.PI); // taper at edges
    const gain = mode === "speaking" ? 1 : mode === "listening" ? 0.85 : 0.4;
    return 0.15 + base * envelope * gain * 0.85;
  };

  const uid = `av-${mode}`;

  return (
    <div
      className="relative shrink-0 select-none"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <defs>
          <radialGradient id={`${uid}-core`} cx="38%" cy="32%" r="78%">
            <stop offset="0%" stopColor={accentLight} />
            <stop offset="55%" stopColor={accent} />
            <stop offset="100%" stopColor="#0f2f2c" />
          </radialGradient>
          <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="55%" stopColor={accent} stopOpacity="0.22" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="45%" stopColor="#fff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${uid}-clip`}>
            <circle cx="60" cy="60" r="34" />
          </clipPath>
        </defs>

        {/* ambient glow */}
        <circle cx="60" cy="60" r="58" fill={`url(#${uid}-glow)`}>
          {active && (
            <animate
              attributeName="r"
              values="54;59;54"
              dur="3.2s"
              repeatCount="indefinite"
            />
          )}
        </circle>

        {/* orbital rings */}
        <g
          fill="none"
          stroke={accent}
          strokeOpacity="0.28"
          strokeWidth="1"
          style={{ transformOrigin: "60px 60px" }}
        >
          <ellipse cx="60" cy="60" rx="50" ry="19" transform="rotate(-22 60 60)">
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="-22 60 60"
              to="338 60 60"
              dur={active ? "9s" : "26s"}
              repeatCount="indefinite"
            />
          </ellipse>
          <ellipse cx="60" cy="60" rx="50" ry="19" transform="rotate(58 60 60)">
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="58 60 60"
              to="-302 60 60"
              dur={active ? "13s" : "34s"}
              repeatCount="indefinite"
            />
          </ellipse>
        </g>

        {/* travelling node on the orbit */}
        <circle r="2.6" fill={accentLight}>
          <animateMotion
            dur={active ? "4.5s" : "12s"}
            repeatCount="indefinite"
            path="M 60 24 A 36 36 0 1 1 59.9 24"
          />
        </circle>

        {/* core */}
        <circle cx="60" cy="60" r="34" fill={`url(#${uid}-core)`}>
          <animate
            attributeName="r"
            values={active ? "33.2;35;33.2" : "33.6;34.4;33.6"}
            dur={active ? "1.9s" : "4.6s"}
            repeatCount="indefinite"
          />
        </circle>

        {/* inner depth ring */}
        <circle
          cx="60"
          cy="60"
          r="34"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.16"
          strokeWidth="0.8"
        />

        {/* waveform inside the core */}
        <g clipPath={`url(#${uid}-clip)`}>
          {Array.from({ length: bars }).map((_, i) => {
            const h = amp(i) * 40;
            const x = 60 - ((bars - 1) * 4.4) / 2 + i * 4.4;
            return (
              <rect
                key={i}
                x={x - 1.15}
                y={60 - h / 2}
                width="2.3"
                height={h}
                rx="1.15"
                fill="#fff"
                opacity={mode === "idle" || mode === "welcoming" ? 0.42 : 0.9}
                style={{ transition: "height 90ms linear, y 90ms linear" }}
              />
            );
          })}
        </g>

        {/* glass sheen */}
        <ellipse
          cx="60"
          cy="46"
          rx="26"
          ry="17"
          fill={`url(#${uid}-sheen)`}
          clipPath={`url(#${uid}-clip)`}
        />

        {/* listening indicator */}
        {mode === "listening" && (
          <circle cx="60" cy="60" r="40" fill="none" stroke={accent} strokeWidth="1.5">
            <animate attributeName="r" values="36;48" dur="1.5s" repeatCount="indefinite" />
            <animate
              attributeName="stroke-opacity"
              values="0.5;0"
              dur="1.5s"
              repeatCount="indefinite"
            />
          </circle>
        )}
      </svg>
    </div>
  );
}
