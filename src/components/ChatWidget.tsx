"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { QUICK } from "@/lib/chatKnowledge";

type Msg = { role: "user" | "assistant"; text: string };

const GREETING =
  "Hi! I'm the AIgnite assistant (an AI). Ask me about services, how a project works, timelines or the AI Portfolio Builder.";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [msgs, busy, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send(text: string) {
    const t = text.trim().slice(0, 500);
    if (!t || busy) return;
    const next: Msg[] = [...msgs, { role: "user", text: t }];
    setMsgs(next);
    setInput("");
    setErr("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.map((m) => ({ role: m.role, content: m.text })) }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setErr(json.error || "Something went wrong. Please try again.");
      else setMsgs([...next, { role: "assistant", text: String(json.reply ?? "") }]);
    } catch {
      setErr("Network problem. Please try again.");
    }
    setBusy(false);
  }

  return (
    <>
      {!open && (
        <button type="button" className="chatfab" aria-label="Open chat" onClick={() => setOpen(true)}>
          <span aria-hidden="true">💬</span> Ask AI
        </button>
      )}
      {open && (
        <section className="chatbox" role="dialog" aria-label="AIgnite assistant">
          <header className="chath">
            <div>
              <b>AIgnite Assistant</b>
              <span className="tag">AI</span>
            </div>
            <button type="button" className="chatx" aria-label="Close chat" onClick={() => setOpen(false)}>
              ×
            </button>
          </header>

          <div className="chatlog" role="log" aria-live="polite">
            <p className="cm a">{GREETING}</p>
            {msgs.length === 0 && (
              <div className="chatq">
                {QUICK.map((q) => (
                  <button key={q} type="button" className="btn" onClick={() => send(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => (
              <p key={i} className={"cm " + (m.role === "user" ? "u" : "a")}>
                {m.text}
              </p>
            ))}
            {busy && <p className="cm a">Typing...</p>}
            {err && <p className="err" role="alert">{err}</p>}
            <div ref={endRef} />
          </div>

          <form
            className="chatf"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              ref={inputRef}
              value={input}
              maxLength={500}
              placeholder="Type your question..."
              aria-label="Your message"
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="btn p" type="submit" disabled={busy || !input.trim()}>
              Send
            </button>
          </form>
          <p className="chatn">
            AI can make mistakes. For a quote or a project, use the{" "}
            <Link href="/#contact" onClick={() => setOpen(false)}>
              contact form
            </Link>
            .
          </p>
        </section>
      )}
    </>
  );
}
