"use client";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Mailbox,
  MapPin,
  Phone,
  Pencil,
  BriefcaseBusiness,
  UsersRound,
  CornerDownLeft,
} from "lucide-react";
import { options } from "./services";

const steps = ["Inquiry", "Service", "Name", "Email", "Details", "Review"];
const initial = { kind: "", topic: "", name: "", email: "", message: "" };
export type RequestStart = { kind: "Services" | "Employment"; topic?: string };
export function startRequest(detail: RequestStart) {
  window.dispatchEvent(new CustomEvent("zlynx-request", { detail }));
}

export default function Contact() {
  const [data, setData] = useState(initial);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [error, setError] = useState("");
  const [waiting, setWaiting] = useState(false);
  const hiring = data.kind === "Employment";
  const form = useRef<HTMLFormElement>(null);
  const interacted = useRef(false);
  const busy = useRef(false);
  const editing = useRef(false);
  const questions = [
    "What brings you here?",
    hiring ? "Which area interests you?" : "Which service do you need?",
    "What’s your name?",
    "Where can we reach you?",
    hiring ? "Tell us about your experience." : "Tell us about your facility.",
    "Everything look right?",
  ];
  const choices = options.filter((s) => !hiring || s !== "Multiple services");
  function go(next: number) {
    interacted.current = true;
    if (next < step && step !== 5) editing.current = false;
    setDirection(next > step ? 1 : -1);
    setError("");
    setStep(next);
  }

  useEffect(() => {
    function start(e: Event) {
      if (busy.current) return;
      const { kind, topic } = (e as CustomEvent<RequestStart>).detail;
      setData((d) => ({
        ...d,
        kind,
        topic: topic ?? "",
        message: d.kind === kind ? d.message : "",
      }));
      editing.current = false;
      setError("");
      setStep(topic ? 2 : 1);
      setDirection(1);
      interacted.current = false;
      requestAnimationFrame(() => {
        form.current
          ?.querySelector<HTMLElement>(".field, .option")
          ?.focus({ preventScroll: true });
        form.current?.scrollIntoView({ block: "center" });
      });
    }
    window.addEventListener("zlynx-request", start);
    return () => window.removeEventListener("zlynx-request", start);
  }, []);
  useEffect(() => {
    if (!interacted.current) return;
    const card = form.current!;
    const target = card.querySelector<HTMLElement>(
      ".field, .step-title, [role=status]",
    );
    (card.querySelector<HTMLElement>(".field") ?? target)?.focus({
      preventScroll: true,
    });
    const rect = card.getBoundingClientRect();
    if (rect.top < 74 || rect.bottom > window.innerHeight - 30)
      card.scrollIntoView({ block: "center" });
  }, [step]);
  function pick(i: number) {
    if (step === 0) {
      const kind = i === 0 ? "Services" : "Employment";
      if (data.kind !== kind)
        setData({ ...data, kind, topic: "", message: "" });
    } else if (step === 1) setData({ ...data, topic: choices[i] });
    go(editing.current && step !== 0 ? 5 : step + 1);
    editing.current = false;
  }
  function shortcut(e: KeyboardEvent<HTMLFormElement>) {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.repeat ||
      e.nativeEvent.isComposing
    )
      return;
    const i = e.key.toLowerCase().charCodeAt(0) - 97;
    if (
      step < 2 &&
      e.key.length === 1 &&
      i >= 0 &&
      i < (step === 0 ? 2 : choices.length)
    ) {
      e.preventDefault();
      pick(i);
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current || step < 2 || step > 5) return;
    if (step === 2 && !data.name.trim())
      return setError("Enter your name to continue.");
    if (step === 3 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
      return setError("Enter a valid email address.");
    if (step === 4 && !data.message.trim())
      return setError("Please share a few details.");
    if (step < 5) {
      go(editing.current ? 5 : step + 1);
      editing.current = false;
      return;
    }
    busy.current = true;
    setWaiting(true);
    setError("");
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });
      if (response.ok && (await response.json()).ok) {
        setData(initial);
        go(6);
      } else if (response.status === 400)
        setError("Check your answers before sending.");
      else throw Error();
    } catch {
      setError("We couldn’t confirm receipt. Try again or call 512.451.8828.");
    } finally {
      busy.current = false;
      setWaiting(false);
    }
  }
  const key = step === 2 ? "name" : step === 3 ? "email" : "message";
  const fieldProps = {
    className: "field",
    value: data[key],
    name: key,
    required: true,
    id: "answer",
    "aria-labelledby": "question",
    "aria-invalid": !!error,
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      setError("");
      setData({ ...data, [key]: e.target.value });
    },
  };
  return (
    <section id="contact" className="dark-section section-space">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
        <div data-reveal className="contact-heading">
          <p className="eyebrow">Contact us</p>
          <h2>
            Let’s <em>talk.</em>
          </h2>
          <p className="body-copy mt-6 max-w-sm">
            Tell us about your facility or ask about joining a local ZLynx team.
          </p>
          <address className="mt-10 grid gap-5 not-italic text-white/90">
            <a className="contact-line" href="tel:+15124518828">
              <Phone />
              512.451.8828
            </a>
            <span className="contact-line">
              <Mailbox />
              Fax &nbsp;512.467.9808
            </span>
            <a
              className="contact-line"
              href="https://maps.google.com/?q=6448+Highway+290+East+Suite+E107+Austin+TX+78723"
              target="_blank"
              rel="noreferrer"
            >
              <MapPin />
              6448 Highway 290 East, Suite E107
              <br />
              Austin, Texas 78723
            </a>
          </address>
        </div>
        <div data-reveal className="inquiry-shell">
          <form
            className="inquiry"
            noValidate
            onSubmit={submit}
            ref={form}
            onKeyDown={shortcut}
            aria-label="ZLynx inquiry"
          >
            {step === 6 ? (
              <div className="step-pane" role="status" tabIndex={-1}>
                <span className="done-check">
                  <Check />
                </span>
                <h3>Thank you. Your inquiry has been recorded.</h3>
                <button
                  type="button"
                  className="pill mt-8"
                  onClick={() => go(0)}
                >
                  New inquiry <ArrowRight />
                </button>
              </div>
            ) : (
              <>
                <div className="step-heading">
                  <span>{data.kind && step ? data.kind : "Get in touch"}</span>
                  <span>
                    Step {step + 1} of {steps.length}
                  </span>
                </div>
                <div className="step-progress" aria-label="Form progress">
                  {steps.map((label, i) => (
                    <button
                      type="button"
                      disabled={waiting || i >= step}
                      aria-label={"Go to " + label}
                      title={label}
                      key={label}
                      data-filled={i <= step}
                      onClick={() => go(i)}
                    />
                  ))}
                </div>
                <div
                  className={"step-pane " + (direction < 0 ? "prev" : "")}
                  key={step}
                >
                  <h3 className="step-title" id="question" tabIndex={-1}>
                    {questions[step]}
                  </h3>
                  {step < 2 ? (
                    <div className={"options " + (step === 1 ? "topics" : "")}>
                      {(step === 0
                        ? ["Request services", "Join our team"]
                        : choices
                      ).map((label, i) => (
                        <button
                          type="button"
                          key={label}
                          onClick={() => pick(i)}
                          className="option"
                          aria-pressed={
                            step === 0
                              ? data.kind === ["Services", "Employment"][i]
                              : data.topic === label
                          }
                        >
                          <span>{String.fromCharCode(65 + i)}</span>
                          {step === 0 &&
                            (i ? <UsersRound /> : <BriefcaseBusiness />)}
                          {label}
                          <ArrowRight />
                        </button>
                      ))}
                    </div>
                  ) : step === 4 ? (
                    <>
                      <textarea
                        {...fieldProps}
                        maxLength={2000}
                        rows={4}
                        placeholder={
                          hiring
                            ? "Your skills, experience and availability…"
                            : "Location, scope of work and schedule…"
                        }
                        onKeyDown={(e) => {
                          if (
                            e.key === "Enter" &&
                            !e.shiftKey &&
                            !e.nativeEvent.isComposing
                          ) {
                            e.preventDefault();
                            form.current?.requestSubmit();
                          }
                        }}
                      />
                      <small>Shift + Enter for a new line</small>
                    </>
                  ) : step === 5 ? (
                    <div className="review">
                      {[
                        data.kind,
                        data.topic,
                        data.name,
                        data.email,
                        data.message,
                      ].map((item, i) => (
                        <button
                          key={i}
                          type="button"
                          disabled={waiting}
                          aria-label={"Edit " + steps[i]}
                          onClick={() => {
                            editing.current = i > 0;
                            go(i);
                          }}
                        >
                          <small>{steps[i]}</small>
                          <span>{item}</span>
                          <Pencil size={15} />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      {...fieldProps}
                      type={key === "email" ? "email" : "text"}
                      maxLength={key === "email" ? 254 : 100}
                      autoComplete={key}
                      placeholder={
                        key === "email" ? "you@example.com" : "Your full name"
                      }
                    />
                  )}
                  {error && <p role="alert">{error}</p>}
                </div>
                <div className="form-controls">
                  {step > 1 ? (
                    <button type="submit" className="pill" disabled={waiting}>
                      {step === 5
                        ? waiting
                          ? "Sending…"
                          : "Send inquiry"
                        : "Continue"}{" "}
                      {step === 5 ? <ArrowRight /> : <Check />}
                    </button>
                  ) : (
                    <small>Choose an option to continue</small>
                  )}
                  {step > 1 && step < 5 && (
                    <small className="key-hint">
                      Press Enter <CornerDownLeft size={13} />
                    </small>
                  )}
                  <div className="ml-auto flex gap-2">
                    <button
                      className="circle"
                      type="button"
                      aria-label="Previous question"
                      disabled={!step || waiting}
                      onClick={() => go(step - 1)}
                    >
                      <ArrowUp />
                    </button>
                    <button
                      className="circle"
                      aria-label="Next question"
                      type={step < 2 ? "button" : "submit"}
                      disabled={
                        (step === 0 && !data.kind) ||
                        (step === 1 && !data.topic) ||
                        step >= 5
                      }
                      onClick={() => {
                        if (step < 2) {
                          go(editing.current ? 5 : step + 1);
                          editing.current = false;
                        }
                      }}
                    >
                      <ArrowDown />
                    </button>
                  </div>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
