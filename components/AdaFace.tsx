"use client";

import Image from "next/image";

export type AdaMode =
  | "idle"
  | "welcoming"
  | "listening"
  | "thinking"
  | "speaking"
  | "alert";

const SRC: Record<AdaMode, string> = {
  idle: "/brand/ada-badge.svg",
  welcoming: "/brand/ada-badge.svg",
  listening: "/brand/ada-listening.svg",
  thinking: "/brand/ada-thinking.svg",
  speaking: "/brand/ada-speaking.svg",
  alert: "/brand/ada-alert.svg",
};

const RING: Record<AdaMode, string> = {
  idle: "transparent",
  welcoming: "#1d5b56",
  listening: "#a3301f",
  thinking: "#1d5b56",
  speaking: "#1f5e36",
  alert: "#8a5a12",
};

/**
 * Ada, the product mascot. The illustration carries the personality; the
 * animated ring carries the live state, so the two never fight each other.
 */
export default function AdaFace({
  mode,
  size = 96,
  className = "",
}: {
  mode: AdaMode;
  size?: number;
  className?: string;
}) {
  const active = mode === "listening" || mode === "thinking" || mode === "speaking";
  return (
    <span
      className={`relative inline-grid place-items-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {active && (
        <>
          <span
            className="absolute inset-0 rounded-full animate-ping"
            style={{ background: RING[mode], opacity: 0.16, animationDuration: "2.4s" }}
          />
          <span
            className="absolute rounded-full"
            style={{
              inset: -Math.max(3, size * 0.045),
              border: `2px solid ${RING[mode]}`,
              opacity: 0.5,
            }}
          />
        </>
      )}
      <Image
        src={SRC[mode]}
        alt="Ada"
        width={size}
        height={size}
        priority={size > 64}
        className="relative rounded-full"
        style={{
          width: size,
          height: size,
          animation: active ? "adaBreathe 2.8s ease-in-out infinite" : undefined,
        }}
      />
      <style jsx global>{`
        @keyframes adaBreathe {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.035);
          }
        }
      `}</style>
    </span>
  );
}
