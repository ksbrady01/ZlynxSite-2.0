"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, X } from "lucide-react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

const scenes = [
  [
    "grounds",
    "Our beginnings",
    "Clarence Williams founded ZLynx in 2004 after more than 30 years managing government contracts.",
  ],
  [
    "office",
    "Our purpose",
    "We hire in the communities we serve, with a special commitment to returning veterans.",
  ],
  [
    "cleaning",
    "Our people",
    "We screen staff for the skills each site needs and keep training them on safety and technique.",
  ],
  [
    "team",
    "Our work",
    "From the front desk to the grounds, we help facilities run smoothly, day and night.",
  ],
];

export default function Story({ close }: { close: () => void }) {
  const player = useRef<HTMLDialogElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [image, label, caption] = scenes[index];

  useEffect(() => {
    const dialog = player.current!;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = "";
    };
  }, []);

  useGSAP(
    () => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const t = gsap.timeline({
        paused: true,
        onComplete: () => {
          if (index === scenes.length - 1) setPlaying(false);
          else setIndex((i) => i + 1);
        },
      });
      timeline.current = t;
      t.fromTo(
        ".story-progress",
        { scaleX: 0 },
        { scaleX: 1, ease: "none", duration: 7 },
        0,
      );
      if (!reduced) {
        t.from(".story-bg", { scale: 1.09, duration: 7, ease: "none" }, 0);
        gsap.from(".caption", { opacity: 0, y: 16, duration: 0.42 });
      }
      return () => {
        timeline.current = null;
      };
    },
    { scope: player, dependencies: [index], revertOnUpdate: true },
  );

  useEffect(() => {
    const t = timeline.current;
    if (playing && t?.progress() === 1) setIndex(0);
    else t?.paused(!playing);
  }, [playing, index]);

  return (
    <dialog
      aria-label="Our story"
      ref={player}
      onCancel={close}
      onClick={(e) => {
        if (e.target === player.current) close();
      }}
    >
      <div className="story-content">
        <Image
          src={"/" + image + ".webp"}
          className="story-bg object-cover object-[70%]"
          alt=""
          fill
          unoptimized
        />
        <div className="absolute inset-0 bg-linear-to-t from-black via-black/45 to-black/15" />
        <button
          className="circle absolute top-5 right-5 bg-black/50"
          aria-label="Close story"
          onClick={close}
        >
          <X />
        </button>
        <div className="relative mt-auto">
          <div className="caption max-w-2xl" aria-live="polite">
            <p className="eyebrow">{label}</p>
            <p className="text-[clamp(1.5rem,3.1vw,2.8rem)] leading-tight tracking-tight">
              {caption}
            </p>
          </div>
          <div className="mt-10 flex items-center gap-4">
            <button
              className="circle"
              aria-label={playing ? "Pause story" : "Play story"}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <span className="text-sm tabular-nums">0{index + 1} / 04</span>
            <div className="h-0.5 grow bg-white/30">
              <div className="story-progress h-full origin-left bg-ice" />
            </div>
            <button
              className="circle"
              aria-label="Previous scene"
              onClick={() => setIndex((index + 3) % 4)}
            >
              <ArrowLeft />
            </button>
            <button
              className="circle"
              aria-label="Next scene"
              onClick={() => setIndex((index + 1) % 4)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
