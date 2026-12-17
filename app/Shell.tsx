"use client";
import Assistant from "./Assistant";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowUp,
  Menu,
  RotateCcw,
  X,
} from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const links = [
  ["/", "Home"],
  ["/services", "Services"],
  ["/solutions", "Solutions"],
  ["/about", "About us"],
  ["/partners", "Partners"],
];

function Logo() {
  return (
    <span className="logo">
      <Image
        width={223}
        height={60}
        priority
        src="/zlynx-enterprise-light.svg"
        alt="ZLynx Enterprise"
      />
    </span>
  );
}

function Intro({ finish }: { finish: () => void }) {
  const splash = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const html = document.documentElement;
      const overflow = html.style.overflow;
      html.style.overflow = "hidden";
      const escape = (e: KeyboardEvent) => {
        if (e.key === "Escape") finish();
      };
      window.addEventListener("keydown", escape);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(".intro-photo:not(:last-child)", { visibility: "hidden" });
        return () => {
          html.style.overflow = overflow;
          window.removeEventListener("keydown", escape);
        };
      }
      const t = gsap.timeline({ onComplete: finish });
      t.fromTo(
        splash.current,
        { clipPath: "circle(0% at 50% 50%)" },
        {
          clipPath: "circle(76% at 50% 50%)",
          duration: 0.52,
          ease: "power2.out",
        },
        0,
      )
        .from(".intro-photo:first-child", { opacity: 0, duration: 0.3 }, 0)
        .from(
          ".intro-photo",
          { scale: 1.07, duration: 2, stagger: 0.77, ease: "power1.out" },
          0,
        )
        .from(
          ".intro-photo:not(:first-child)",
          {
            clipPath: "polygon(100% 0, 140% 0, 100% 100%, 100% 100%)",
            duration: 0.5,
            stagger: 0.77,
            ease: "power3.inOut",
          },
          0.72,
        )
        .from(
          ".logo",
          { opacity: 0, scale: 0.67, duration: 0.56, ease: "back.out(1.6)" },
          0.05,
        )
        .from(
          ".intro-word",
          {
            opacity: 0,
            yPercent: 45,
            duration: 0.46,
            stagger: 0.56,
            ease: "power3.out",
          },
          0.17,
        )
        .to(".intro-center", { y: -24, opacity: 0, duration: 0.32 }, 2.75)
        .to(
          splash.current,
          {
            clipPath: "circle(0% at 50% 50%)",
            duration: 0.65,
            ease: "power3.inOut",
          },
          2.8,
        );
      return () => {
        html.style.overflow = overflow;
        window.removeEventListener("keydown", escape);
      };
    },
    { scope: splash },
  );
  return (
    <div
      className="intro"
      ref={splash}
      role="dialog"
      aria-modal="true"
      aria-label="ZLynx introduction"
    >
      <div className="absolute inset-0">
        {["lead", "cleaning", "team"].map((name) => (
          <div key={name} className="intro-photo absolute inset-0">
            <Image
              fill
              unoptimized
              priority
              alt=""
              src={"/" + name + ".webp"}
              className="object-cover object-[70%]"
            />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 intro-tint" />
      <div className="splash-rings" aria-hidden>
        <i />
        <i />
        <i />
      </div>
      <div className="intro-center relative flex flex-col items-center gap-8">
        <Logo />
        <p>
          {["Flexible.", "Focused.", "Unique."].map((word) => (
            <span key={word} className="intro-word">
              {word}
            </span>
          ))}
        </p>
      </div>
      <button
        onClick={finish}
        className="absolute bottom-9 right-[6%] flex items-center gap-3 text-sm font-medium"
      >
        Skip intro <ArrowRight size={18} />
      </button>
    </div>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [intro, setIntro] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const curtain = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
      const progress =
        window.scrollY /
        Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      document.documentElement.style.setProperty(
        "--read",
        String(Math.min(progress, 1)),
      );
    };
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu(false);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", escape);
    try {
      if (
        location.pathname === "/" &&
        !location.hash &&
        !sessionStorage.getItem("zlynxIntro") &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        sessionStorage.setItem("zlynxIntro", "yes");
        requestAnimationFrame(() => setIntro(true));
      }
    } catch {}
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", escape);
    };
  }, []);

  useGSAP(
    () => {
      if (!busy.current) return;
      window.scrollTo({ top: 0, behavior: "instant" });
      gsap.to(curtain.current, {
        clipPath: "circle(0% at 50% 50%)",
        delay: 0.15,
        duration: 0.46,
        ease: "power3.inOut",
        onComplete: () => {
          busy.current = false;
          gsap.set(curtain.current, { visibility: "hidden" });
        },
      });
    },
    { dependencies: [path] },
  );

  function navigate(href: string, e: { preventDefault: () => void }) {
    setMenu(false);
    if (path === href) {
      e.preventDefault();
      window.scrollTo({ top: 0 });
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    gsap
      .timeline({ onComplete: () => router.push(href, { scroll: false }) })
      .fromTo(
        curtain.current,
        { clipPath: "circle(0% at 50% 50%)", visibility: "visible" },
        {
          clipPath: "circle(76% at 50% 50%)",
          duration: 0.46,
          ease: "power3.inOut",
        },
      )
      .fromTo(
        curtain.current!.firstChild,
        { opacity: 0, scale: 0.65 },
        { opacity: 1, scale: 1, duration: 0.35 },
        0.18,
      );
  }
  function pageLink(href: string, content: ReactNode, className = "") {
    return (
      <Link
        key={href}
        href={href}
        className={className}
        onNavigate={(e) => navigate(href, e)}
        aria-current={path === href ? "page" : undefined}
      >
        {content}
      </Link>
    );
  }
  return (
    <>
      {intro && <Intro finish={() => setIntro(false)} />}
      <div className="curtain" aria-hidden ref={curtain}>
        <Logo />
      </div>
      <div inert={intro}>
        <header
          className={`${scrolled ? "scrolled" : ""} ${menu ? "opened" : ""}`}
        >
          <div className="wrap flex h-full items-center justify-between">
            {pageLink("/", <Logo />, "brand-link")}
            <nav id="main-menu" aria-label="Main navigation">
              {links.map(([url, label]) => pageLink(url, label, "nav-item"))}
            </nav>
            <div className="flex items-center gap-4">
              {pageLink(
                "/contact",
                <>
                  Get in touch <ArrowUpRight />
                </>,
                "pill header-contact",
              )}
              <button
                className="menu-toggle"
                aria-label={menu ? "Close menu" : "Open menu"}
                aria-expanded={menu}
                aria-controls="main-menu"
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </header>
        {children}
        <Assistant />
        <footer className="dark-section border-t border-white/15">
          <div className="wrap flex flex-wrap items-center justify-between gap-8 py-12">
            {pageLink("/", <Logo />)}
            <div className="flex gap-x-7 gap-y-3 flex-wrap text-sm">
              {links.slice(1).map(([url, label]) => pageLink(url, label))}
              {pageLink("/contact", "Contact")}
            </div>
            <button
              className="circle"
              onClick={() => window.scrollTo({ top: 0 })}
              aria-label="Back to top"
            >
              <ArrowUp />
            </button>
          </div>
          <div className="wrap flex justify-between items-center gap-6 py-6 border-t border-white/15 text-white/70 text-xs">
            <span>© {new Date().getFullYear()} ZLynx Enterprise, Inc.</span>
            <button
              onClick={() => setIntro(true)}
              className="flex gap-2 items-center whitespace-nowrap"
            >
              <RotateCcw size={14} /> Replay intro
            </button>
          </div>
        </footer>
      </div>
    </>
  );
}
