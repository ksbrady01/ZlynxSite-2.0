"use client";
import { useState, useRef, useEffect, type FormEvent } from "react";
import Image from "next/image";
import {
  ArrowUp,
  ArrowUpRight,
  X,
  RotateCcw,
  Phone,
  Sparkles,
  ChevronDown,
  MessageCircle,
  Layers,
  FileText,
  BriefcaseBusiness,
  ChevronRight,
} from "lucide-react";
import { startRequest } from "./Contact";
import { services } from "./services";

type Answer = {
  text: string;
  topic: string;
  action: "Employment" | "Call" | "Explore" | "Services";
  intent: string;
};
type Turn = { question: string; answer?: Answer };
const fallback: Answer = {
  text: "I couldn’t reach the assistant. You can still use the inquiry form or call 512.451.8828.",
  topic: "",
  action: "Call",
  intent: "offline",
};
const icons = [Layers, FileText, BriefcaseBusiness, Phone];
function Mark() {
  return <Image src="/zlynx.svg" width={68} height={60} alt="" />;
}
export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const text = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLElement>(null);
  const current = turns.at(-1);
  const answer = current?.answer;
  const pending = !!current && !answer;
  // Keep the floating launcher away from the current question controls.
  useEffect(() => {
    const el = launcher.current!;
    function update() {
      const form = document.querySelector<HTMLElement>(
        "main:not([style*='display: none']) .inquiry",
      );
      if (!form || window.innerWidth > 1000) {
        el.classList.remove("compact-orb");
        return;
      }
      const rect = form.getBoundingClientRect();
      el.classList.toggle(
        "compact-orb",
        rect.top < window.innerHeight - 20 &&
          rect.bottom > window.innerHeight - 98,
      );
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const chips = !current
    ? ["Explore services", "Request a quote", "Join the team", "Contact ZLynx"]
    : answer?.intent === "services"
      ? services.map((s) => s.name)
      : answer?.action === "Employment"
        ? ["Do you hire veterans?", "Contact ZLynx"]
        : answer?.action === "Call"
          ? ["Explore services", "Join the team"]
          : answer?.intent === "estimate"
            ? ["What schedules do you offer?", "Contact ZLynx"]
            : ["Request a quote", "Explore services"];
  useEffect(() => {
    if (!open) return;
    if (window.innerWidth > 700) text.current?.focus({ preventScroll: true });
    else panel.current?.focus({ preventScroll: true });
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        launcher.current?.focus({ preventScroll: true });
      }
    }
    function outside(e: PointerEvent) {
      const target = e.target as Node;
      if (
        !panel.current?.contains(target) &&
        !launcher.current?.contains(target)
      )
        setOpen(false);
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  useEffect(() => {
    if (log.current)
      log.current.scrollTop = turns.length ? log.current.scrollHeight : 0;
  }, [turns, open]);
  async function ask(question: string) {
    const message = question.trim();
    if (!message || pending) return;
    setTurns((old) => [...old, { question: message }]);
    setDraft("");
    let result: Answer;
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, topic: answer?.topic }),
        signal: AbortSignal.timeout(12000),
      });
      result = response.ok ? await response.json() : fallback;
    } catch {
      result = fallback;
    }
    setTurns((old) => [
      ...old.slice(-20, -1),
      { question: message, answer: result },
    ]);
  }
  function inquiry(employment = false) {
    setOpen(false);
    const topic =
      answer?.topic === "Multiple services" && employment ? "" : answer?.topic;
    startRequest({ kind: employment ? "Employment" : "Services", topic });
  }
  function send(e: FormEvent) {
    e.preventDefault();
    void ask(draft);
  }
  return (
    <>
      <button
        type="button"
        ref={launcher}
        aria-label={open ? "Minimize ZLynx assistant" : "Chat with ZLynx"}
        aria-expanded={open}
        className={"chat-orb " + (open ? "expanded" : "")}
        onClick={() => setOpen(!open)}
      >
        <span className="orb-core">
          {open ? <ChevronDown size={28} /> : <Mark />}
        </span>
        {!open && <span className="orb-tip">Ask ZLynx</span>}
      </button>
      {open && (
        <aside
          role="dialog"
          aria-label="ZLynx assistant"
          className="chat-panel"
          ref={panel}
          tabIndex={-1}
        >
          <div className="chat-cap">
            <span className="mini-orb">
              <Mark />
            </span>
            <div className="mr-auto">
              <strong>ZLynx Assistant</strong>
              <small>
                <Sparkles size={12} /> Virtual assistant
              </small>
            </div>
            <button
              onClick={() => {
                setTurns([]);
                setDraft("");
                text.current?.focus();
              }}
              disabled={pending}
              aria-label="Reset chat"
              title="Reset chat"
            >
              <RotateCcw size={17} />
            </button>
            <button
              onClick={() => {
                setOpen(false);
                launcher.current?.focus({ preventScroll: true });
              }}
              aria-label="Close chat"
            >
              <X size={22} />
            </button>
          </div>
          <div className="chat-log" ref={log} role="log" aria-live="polite">
            {!current && (
              <div className="chat-greeting">
                <MessageCircle size={24} />
                <h3>How can I help?</h3>
                <p>
                  Ask me about facility services, staffing or working at ZLynx.
                </p>
              </div>
            )}
            {turns.map(({ question, answer: a }, i) => (
              <div key={i}>
                <p className="visitor">{question}</p>
                <div className="reply">
                  <Mark />
                  {a ? (
                    <p>{a.text}</p>
                  ) : (
                    <span className="thinking" aria-label="Finding an answer">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </div>
              </div>
            ))}
            {answer?.action === "Services" &&
              services
                .filter((item) => item.name === answer.topic)
                .map((item) => (
                  <div key={item.image} className="matched-service">
                    <Image
                      alt=""
                      width={60}
                      height={48}
                      unoptimized
                      src={"/" + item.image + ".webp"}
                    />
                    <div>
                      <small>Selected service</small>
                      {item.name}
                    </div>
                  </div>
                ))}
            {answer && answer.action !== "Explore" && (
              <div className="chat-actions">
                {answer.action === "Call" && (
                  <a href="tel:+15124518828">
                    <Phone size={14} />
                    Call ZLynx
                  </a>
                )}
                <button onClick={() => inquiry(answer.action === "Employment")}>
                  {answer.action === "Employment"
                    ? "Start job inquiry"
                    : answer.action === "Call"
                      ? "Send inquiry"
                      : "Start service request"}{" "}
                  <ArrowUpRight size={16} />
                </button>
              </div>
            )}
            {!pending && (
              <div className={current ? "chips" : "chips start-chips"}>
                {chips.map((label, i) => {
                  const Icon = icons[i];
                  return (
                    <button key={label} onClick={() => ask(label)}>
                      {!current && <Icon size={18} />}
                      {label}
                      {!current && <ChevronRight size={16} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <form onSubmit={send} className="compose">
            <input
              ref={text}
              maxLength={600}
              value={draft}
              autoComplete="off"
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask ZLynx a question…"
              aria-label="Your question"
            />
            <button
              aria-label="Send message"
              disabled={pending || !draft.trim()}
            >
              <ArrowUp size={20} />
            </button>
          </form>
          <small className="chat-note">
            Answers based on ZLynx information. Skip personal details.
          </small>
        </aside>
      )}
    </>
  );
}
