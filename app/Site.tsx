"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Play,
  Plus,
  Minus,
  CalendarClock,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { services } from "./services";
import Contact, { startRequest } from "./Contact";
import Story from "./Story";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const topics = [
  [
    CalendarClock,
    "Flexible schedules",
    "Arrange daily, weekly or monthly visits, or staff a facility around the clock.",
  ],
  [
    ShieldCheck,
    "Screening & training",
    "We screen for technical skills and provide ongoing training in safety and job performance.",
  ],
  [
    UsersRound,
    "Local hiring",
    "We recruit in the communities where we work and prioritize veterans returning to civilian life.",
  ],
] as const;

const gallery = [
  {
    ...services[3],
    image: "lead",
    alt: "A smiling facility supervisor at a glass office building",
  },
  ...services.slice(0, 3),
];
function LightTrails() {
  return (
    <svg
      className="light-trails"
      aria-hidden="true"
      viewBox="0 0 1440 520"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="sweep">
          <stop offset="0%" stopColor="#006dfa" stopOpacity="0" />
          <stop offset="35%" stopColor="#197cff" />
          <stop offset="60%" stopColor="#a5ecff" />
          <stop offset="85%" stopColor="#0083ff" />
          <stop offset="100%" stopColor="#61d8ff" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#sweep)">
        {Array.from({ length: 17 }, (_, i) => (
          <path
            key={i}
            d={`M 0 ${540 - i * 3} C 540 ${370 + i * 10} 1110 ${485 - i * 3} 1520 ${-40 + i * 17}`}
            strokeOpacity={i === 6 ? 1 : 0.16 + Math.abs(9 - i) * 0.025}
            strokeWidth={i === 6 ? 2 : 0.8}
          />
        ))}
        <path
          d="M 0 522 C 540 430 1110 467 1520 62"
          strokeWidth="11"
          className="bloom"
        />
        <path
          d="M 0 522 C 540 430 1110 467 1520 62"
          pathLength="1"
          strokeWidth="2.5"
          className="light-run"
        />
        <path
          d="M 0 498 C 540 510 1110 443 1520 198"
          pathLength="1"
          strokeWidth="1.5"
          className="light-run second"
        />
      </g>
    </svg>
  );
}
function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div>
        {[0, 1, 2, 3].map((i) => (
          <span key={i}>
            {[
              "Grounds maintenance",
              "Janitorial services",
              "Floor care",
              "Administrative staffing",
              "Aseptic cleaning",
            ].map((item) => (
              <span key={item}>
                {item}
                <i />
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
function Hero({ play }: { play: () => void }) {
  const [slide, setSlide] = useState(0);
  return (
    <section className="hero" aria-label="Facility services">
      <div className="hero-scene absolute inset-0">
        {gallery.map(({ image, alt }, i) => (
          <div
            key={image}
            aria-hidden={slide !== i}
            className={
              "scene absolute inset-0 " + (slide === i ? "active" : "")
            }
          >
            <Image
              src={"/" + image + ".webp"}
              priority={i === 0}
              unoptimized
              fill
              alt={alt}
            />
          </div>
        ))}
      </div>
      <div className="hero-shade absolute inset-0" />
      <div className="spotlight" aria-hidden />
      <LightTrails />
      <div className="wrap relative hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">
            Veteran-owned <span>•</span> Est. 2004
          </p>
          <h1>
            <span className="mask">
              <span>Facility services.</span>
            </span>{" "}
            <span className="mask">
              <span>
                <em>Inside and out.</em>
              </span>
            </span>
          </h1>
          <p className="hero-summary">
            ZLynx Enterprise provides flexible staffing and facility maintenance
            for federal, state, and local agencies.
          </p>
          <div className="hero-links flex items-center">
            <a className="pill" href="#services">
              Explore services <ArrowDown />
            </a>
            <button
              className="story-btn group flex items-center gap-3"
              onClick={play}
            >
              <span className="circle">
                <Play fill="currentColor" />
              </span>
              Our story
            </button>
          </div>
        </div>
        <div className="hero-bottom flex items-center justify-between">
          <a href="#services" className="scroll-link flex items-center gap-3">
            <span className="mouse" />
            <span>Scroll to explore</span>
          </a>
          <div className="slider flex items-center">
            <span className="sr-only" aria-live="polite">
              {gallery[slide].name}
            </span>
            <div className="counter flex items-center gap-4 tabular-nums">
              0{slide + 1}
              <div className="counter-track">
                <div style={{ transform: "scaleX(" + (slide + 1) / 4 + ")" }} />
              </div>
              <span className="text-white/65">04</span>
            </div>
            <button
              className="circle"
              aria-label="Previous service image"
              onClick={() => setSlide((slide + 3) % 4)}
            >
              <ArrowLeft />
            </button>
            <button
              className="circle"
              aria-label="Next service image"
              onClick={() => setSlide((slide + 1) % 4)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Services({ request }: { request: (topic: string) => void }) {
  const [selected, setSelected] = useState<number | null>(0);
  const [current, setCurrent] = useState(0);
  return (
    <section className="section-space" id="services">
      <div className="wrap">
        <div data-reveal>
          <p className="eyebrow">Our services</p>
          <h2>
            From the front desk <em>to the grounds.</em>
          </h2>
        </div>
        <div className="service-layout mt-12 grid md:grid-cols-2 gap-8 lg:gap-20 items-center">
          <div
            className="service-image overflow-hidden relative rounded-2xl"
            data-reveal
          >
            {services.map(({ image, alt }, i) => (
              <Image
                unoptimized
                fill
                key={image}
                alt={alt}
                src={"/" + image + ".webp"}
                aria-hidden={current !== i}
                className={
                  "object-cover object-[75%] transition duration-700 " +
                  (current === i ? "opacity-100" : "opacity-0 scale-105")
                }
              />
            ))}
          </div>
          <div data-reveal>
            {services.map(({ name, text }, i) => (
              <div className="service-row" key={name}>
                <h3>
                  <button
                    aria-expanded={selected === i}
                    aria-controls={"service" + i}
                    onClick={() => {
                      setSelected(selected === i ? null : i);
                      setCurrent(i);
                    }}
                  >
                    <span className="text-sm text-[#176dc2]">0{i + 1}</span>
                    {name}
                    {selected === i ? <Minus /> : <Plus />}
                  </button>
                </h3>
                <div
                  className="answer"
                  id={"service" + i}
                  inert={selected !== i}
                >
                  <div className="overflow-hidden">
                    <p className="body-copy">{text}</p>
                    <a
                      href="#contact"
                      className="inline-flex items-center gap-2 my-6 font-semibold hover:underline"
                      onClick={(e) => {
                        e.preventDefault();
                        request(name);
                      }}
                    >
                      Request this service <ArrowUpRight size={18} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Solutions() {
  return (
    <section
      id="solutions"
      className="section-space dark-section relative overflow-hidden"
    >
      <svg
        className="absolute -right-20 -top-18 w-[48%] opacity-25"
        viewBox="0 0 540 430"
        fill="none"
        stroke="var(--ice)"
        aria-hidden
      >
        {Array.from({ length: 13 }, (_, i) => (
          <path
            key={i}
            className="z-line"
            pathLength="1"
            transform={`translate(${-i * 9} ${i * 9})`}
            d="M160 0 H560 L160 340 H534"
          />
        ))}
      </svg>
      <div className="wrap relative">
        <div data-reveal>
          <p className="eyebrow">Contract solutions</p>
          <h2>
            Support on <em>your schedule.</em>
          </h2>
          <p className="body-copy max-w-xl mt-6">
            We staff federal, state and local contracts. Whether you need an
            extra pair of hands for a week or a dedicated team for every shift,
            we plan coverage around your facility.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-10 mt-16">
          {topics.map(([Icon, title, text]) => (
            <div
              data-reveal
              key={title}
              className="border-t border-white/25 pt-8"
            >
              <Icon size={32} strokeWidth={1.4} className="text-ice" />
              <h3 className="mt-6 mb-3">{title}</h3>
              <p className="body-copy">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function About({ play }: { play: () => void }) {
  return (
    <section id="about" className="section-space">
      <div className="wrap grid items-center lg:grid-cols-2 gap-10 lg:gap-20">
        <div data-reveal>
          <p className="eyebrow">About ZLynx</p>
          <h2>
            Veteran-owned.
            <br />
            <em>Rooted in Austin.</em>
          </h2>
          <p className="body-copy mt-6">
            Clarence Williams, a service-disabled veteran, founded ZLynx
            Enterprise in 2004. He brought more than 30 years of experience
            managing government contracts, with a focus on building and grounds
            maintenance.
          </p>
          <p className="body-copy mt-4">
            Our goal is to create meaningful employment where we work. Helping
            returning veterans find a place on our teams comes first.
          </p>
          <button className="pill mt-8" onClick={play}>
            <Play fill="currentColor" size={16} /> Watch our story
          </button>
        </div>
        <div
          className="about-photo relative overflow-hidden rounded-2xl"
          data-reveal
        >
          <Image
            alt="Three colleagues talking outside a facility"
            src="/team.webp"
            unoptimized
            fill
            className="object-cover object-[78%]"
          />
        </div>
      </div>
    </section>
  );
}

function Partners() {
  return (
    <section id="partners" className="section-space bg-[#eaf2fb]">
      <div className="wrap grid lg:grid-cols-[.9fr_1.1fr] gap-12">
        <div data-reveal>
          <p className="eyebrow">Our partners</p>
          <h2>
            Specialized <em>support.</em>
          </h2>
        </div>
        <div className="grid gap-8">
          <div data-reveal>
            <h3>APEX Limited</h3>
            <p className="body-copy mt-3">
              Emelio Gonzales, Jr. oversees housekeeping staff. His team of
              Registered Executive Housekeepers supports quality control for
              janitorial work, hospital housekeeping and grounds maintenance.
            </p>
          </div>
          <div data-reveal className="border-t border-black/20 pt-8">
            <h3>Zeitgeist Expressions</h3>
            <p className="body-copy mt-3">
              Through Patricia E. Adams, LMFT, LPC, NCC, we offer medical
              staffing, vocational rehabilitation, employee assistance programs
              and counseling for individuals and families.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const covers: Record<string, string[]> = {
  services: ["Our services", "cleaning"],
  solutions: ["Contract solutions", "floors"],
  about: ["About ZLynx", "austin"],
  partners: ["Our partners", "office"],
  contact: ["Get in touch", "office"],
};

export default function Site({ section }: { section: string }) {
  const home = section === "home";
  const root = useRef<HTMLElement>(null);
  const [story, setStory] = useState(false);

  const play = () => setStory(true);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      // Touch scrolling stays native. Each block enters once without a scroll-driven timeline.
      media.add(
        "(prefers-reduced-motion: no-preference) and ((max-width: 880px) or (pointer: coarse))",
        () => {
          const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              observer.unobserve(entry.target);
              entry.target.animate(
                [
                  { opacity: 0, transform: "translate3d(0, 12px, 0)" },
                  { opacity: 1, transform: "none" },
                ],
                { duration: 360, easing: "cubic-bezier(.2,.65,.32,1)" },
              );
            }
          });
          root.current?.querySelectorAll("[data-reveal]").forEach((el) => {
            if (el.getBoundingClientRect().top > window.innerHeight)
              observer.observe(el);
          });
          return () => observer.disconnect();
        },
      );
      media.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 881px) and (pointer: fine)",
        () => {
          const parallax = (
            trigger: string,
            target: string,
            amount: number,
          ) => {
            gsap.to(target, {
              yPercent: amount,
              ease: "none",
              scrollTrigger: {
                trigger,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            });
          };
          if (home) {
            parallax(".hero", ".hero-scene", 18);
            parallax(".hero", ".light-trails", -20);
            const hero = root.current!.querySelector<HTMLElement>(".hero")!;
            const pointer = (e: PointerEvent) => {
              if (e.pointerType !== "mouse") return;
              hero.style.setProperty("--spot-x", e.clientX + "px");
              hero.style.setProperty("--spot-y", e.clientY + "px");
            };
            hero.onpointermove = pointer;
            gsap.to(".hero-copy", {
              yPercent: -10,
              opacity: 0,
              ease: "none",
              scrollTrigger: {
                trigger: ".hero",
                start: "40% top",
                end: "85% top",
                scrub: true,
              },
            });
          } else parallax(".cover", ".cover img", 22);
          gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
            gsap.from(el, {
              y: 42,
              opacity: 0,
              duration: 0.78,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 94%", once: true },
            });
          });
          gsap.utils
            .toArray<HTMLElement>(".service-image,.about-photo")
            .forEach((el) => {
              gsap.from(el, {
                clipPath: "inset(12% 14% 12% 14% round 20%)",
                ease: "power2.out",
                duration: 1.25,
                scrollTrigger: { trigger: el, start: "top 90%", once: true },
              });
            });
          gsap.utils.toArray<HTMLElement>(".service-row").forEach((el, i) => {
            gsap.from(el, {
              x: 26,
              opacity: 0,
              duration: 0.6,
              delay: i * 0.08,
              scrollTrigger: { trigger: el, start: "top 96%", once: true },
            });
          });
          if (root.current?.querySelector(".z-line")) {
            gsap.from(".z-line", {
              strokeDasharray: 1,
              strokeDashoffset: 1,
              stagger: 0.04,
              ease: "none",
              scrollTrigger: {
                trigger: "#solutions",
                start: "top 90%",
                end: "bottom 40%",
                scrub: 0.5,
              },
            });
          }
          const hero = root.current?.querySelector<HTMLElement>(".hero");
          return () => {
            if (hero) hero.onpointermove = null;
          };
        },
      );
      return () => media.revert();
    },
    { scope: root },
  );
  return (
    <main ref={root}>
      {home ? (
        <>
          <Hero play={play} />
          <Marquee />
        </>
      ) : (
        <section
          className={
            "cover relative overflow-hidden " +
            (section === "contact" ? "compact" : "")
          }
        >
          <Image
            fill
            unoptimized
            priority
            src={"/" + covers[section][1] + ".webp"}
            alt=""
            className="object-cover object-[70%_40%]"
          />
          <div className="hero-shade absolute inset-0" />
          <div className="wrap relative">
            <p className="eyebrow">ZLynx Enterprise</p>
            <h1>{covers[section][0]}</h1>
          </div>
        </section>
      )}
      {(home || section === "services") && (
        <Services
          request={(name) => {
            startRequest({ kind: "Services", topic: name });
          }}
        />
      )}
      {(home || section === "solutions" || section === "services") && (
        <Solutions />
      )}
      {(home || section === "about") && <About play={play} />}
      {section === "about" && (
        <section className="section-space bg-[#eaf2fb]">
          <div className="wrap" data-reveal>
            <p className="eyebrow">Government contracting</p>
            <h2>
              Business <em>certifications.</em>
            </h2>
            <div className="mt-8 grid sm:grid-cols-2 gap-8">
              <div>
                <h3>Federal</h3>
                <p className="body-copy mt-3">
                  Veteran Owned
                  <br />
                  Service Disabled Veteran Owned
                  <br />
                  SBA Minority Small Business Entity
                </p>
              </div>
              <div>
                <h3>State & local</h3>
                <p className="body-copy mt-3">
                  Disadvantaged Business Enterprise, Texas
                  <br />
                  Minority Business Enterprise, Austin, Texas
                </p>
              </div>
            </div>
            <p className="body-copy mt-8">
              Contact us for current certification documents.
            </p>
          </div>
        </section>
      )}
      {(home || section === "partners") && <Partners />}
      <Contact />
      {story && <Story close={() => setStory(false)} />}
    </main>
  );
}
