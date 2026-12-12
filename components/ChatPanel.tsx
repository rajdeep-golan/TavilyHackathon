"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AdaFace from "./AdaFace";
import { speak, stopSpeaking } from "@/lib/speech";
import type { Report, Source } from "@/lib/schema";

interface Msg {
  role: "user" | "assistant";
  content: string;
  searched?: string[];
}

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

/** Minimal markdown: **bold**, bullet lines, paragraphs. */
function Rendered({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        const isList = lines.every((l) => /^\s*[-*•]\s+/.test(l)) && lines.length > 0;
        if (isList) {
          return (
            <ul key={i} className="space-y-1.5 my-2">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2">
                  <span className="text-accent shrink-0 mt-[2px]">—</span>
                  <span>{inline(l.replace(/^\s*[-*•]\s+/, ""))}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className={i === 0 ? "" : "mt-2.5"}>
            {inline(b)}
          </p>
        );
      })}
    </>
  );
}

function inline(s: string) {
  const parts = s.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**") ? (
      <strong key={i} className="font-semibold text-ink">
        {p.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{p}</span>
    )
  );
}

export default function ChatPanel({
  report,
  sources,
}: {
  report: Report;
  sources: Source[];
}) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [searching, setSearching] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [readAloud, setReadAloud] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<RecognitionLike | null>(null);
  const finalRef = useRef("");

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs, searching]);

  const suggestions = [
    "What do I do first, this week?",
    "I already have my business licence — what changes?",
    "What could still kill this deal?",
    "How long until I can open?",
  ];

  const send = useCallback(
    async (text: string) => {
      const q = text.trim();
      if (!q || busy) return;
      setErr(null);
      setInput("");
      stopSpeaking();
      const next: Msg[] = [...msgs, { role: "user", content: q }];
      setMsgs(next);
      setBusy(true);

      const found: string[] = [];
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: next.map((m) => ({ role: m.role, content: m.content })),
            report,
            sources,
          }),
        });
        if (!res.ok || !res.body) throw new Error(`Request failed (${res.status})`);

        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const ln of lines) {
            if (!ln.trim()) continue;
            const ev = JSON.parse(ln) as
              | { type: "tool"; query: string }
              | { type: "answer"; text: string }
              | { type: "error"; message: string };
            if (ev.type === "tool") {
              found.push(ev.query);
              setSearching(ev.query);
            } else if (ev.type === "answer") {
              setSearching(null);
              setMsgs((m) => [
                ...m,
                { role: "assistant", content: ev.text, searched: [...found] },
              ]);
              if (readAloud) speak(ev.text.replace(/\*\*/g, "").slice(0, 700));
            } else if (ev.type === "error") {
              setErr(ev.message);
            }
          }
        }
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Something went wrong.");
      } finally {
        setSearching(null);
        setBusy(false);
      }
    },
    [busy, msgs, report, sources, readAloud]
  );

  const toggleMic = useCallback(() => {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = getRecognition();
    if (!rec) return;
    recRef.current = rec;
    rec.lang = "en-US";
    rec.continuous = false;
    rec.interimResults = true;
    finalRef.current = "";
    rec.onresult = (e) => {
      let all = "";
      for (let i = 0; i < e.results.length; i++) all += e.results[i][0].transcript;
      finalRef.current = all;
      setInput(all);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => {
      setListening(false);
      const t = finalRef.current.trim();
      if (t) void send(t);
    };
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [listening, send]);

  return (
    <div className="no-print rounded-xl border border-rule bg-paper-raised overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-rule bg-paper">
        <AdaFace mode={busy ? "thinking" : listening ? "listening" : "idle"} size={44} />
        <div className="min-w-0">
          <p className="font-semibold text-[15px] leading-tight">Keep talking to Ada</p>
          <p className="text-xs text-ink-faint mt-0.5">
            She has your whole report — and can search official sources for anything new.
          </p>
        </div>
        <label className="ml-auto flex items-center gap-2 text-xs text-ink-soft cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={readAloud}
            onChange={(e) => {
              setReadAloud(e.target.checked);
              if (!e.target.checked) stopSpeaking();
            }}
            className="accent-accent"
          />
          <span className="hidden sm:inline">Read aloud</span>
        </label>
      </div>

      <div className="px-5 py-4 max-h-[26rem] overflow-y-auto">
        {msgs.length === 0 && (
          <div>
            <p className="text-sm text-ink-soft">
              Tell her where you&apos;ve got to, or ask anything the report left open.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => void send(s)}
                  className="text-[13px] rounded-full border border-rule bg-paper px-3 py-1.5 text-ink-soft hover:border-accent hover:text-accent transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {msgs.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <div className="max-w-[85%] rounded-xl rounded-br-sm bg-ink text-paper px-4 py-2.5 text-sm">
                  {m.content}
                </div>
              </div>
            ) : (
              <div key={i} className="flex gap-3">
                <div className="shrink-0 pt-0.5">
                  <AdaFace mode="idle" size={30} />
                </div>
                <div className="min-w-0 flex-1">
                  {m.searched && m.searched.length > 0 && (
                    <p className="text-[11px] text-ink-faint mb-1.5">
                      🔎 Searched official sources: {m.searched.join(" · ")}
                    </p>
                  )}
                  <div className="text-sm text-ink-soft leading-relaxed">
                    <Rendered text={m.content} />
                  </div>
                </div>
              </div>
            )
          )}

          {busy && (
            <div className="flex gap-3 items-center">
              <AdaFace mode="thinking" size={30} />
              <p className="text-sm text-ink-faint">
                {searching ? (
                  <>
                    Searching official sources for{" "}
                    <span className="text-accent">“{searching}”</span>…
                  </>
                ) : (
                  "Thinking…"
                )}
              </p>
            </div>
          )}

          {err && (
            <p className="text-sm text-danger border border-danger/30 bg-danger/5 rounded-lg px-3 py-2">
              {err}
            </p>
          )}
        </div>
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
        className="flex gap-2 items-end p-3 border-t border-rule bg-paper"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send(input);
            }
          }}
          rows={1}
          placeholder={listening ? "Listening…" : "Ask a question, or tell Ada your progress…"}
          className="flex-1 resize-none rounded-lg border border-rule bg-paper-raised px-3.5 py-2.5 text-sm outline-none focus:border-accent min-h-[2.75rem] max-h-32"
        />
        <button
          type="button"
          onClick={toggleMic}
          aria-label={listening ? "Stop listening" : "Speak your question"}
          className={`shrink-0 h-11 w-11 rounded-lg border grid place-items-center transition-colors ${
            listening
              ? "border-danger bg-danger/10 text-danger"
              : "border-rule bg-paper-raised text-ink-soft hover:border-accent hover:text-accent"
          }`}
        >
          {listening ? "■" : "🎙"}
        </button>
        <button
          type="submit"
          disabled={!input.trim() || busy}
          className="shrink-0 h-11 rounded-lg bg-accent px-4 text-sm font-medium text-white disabled:opacity-35"
        >
          Send
        </button>
      </form>
    </div>
  );
}
