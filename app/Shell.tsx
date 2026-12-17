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
  Phone,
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

const lightMotion = "(max-width: 880px), (pointer: coarse)";
const mobilePages = [...links, ["/contact", "Contact"]];
const menuScenes = ["lead", "grounds", "floors", "team", "office", "austin"];

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="logo">
      <Image
        width={223}
        height={60}
        priority
        src={
          dark ? "/zlynx-enterprise-dark.svg" : "/zlynx-enterprise-light.svg"
        }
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
      if (matchMedia(lightMotion).matches) {
        // Give the first frame time to paint and the three stills time to decode.
        t.delay(0.12)
          .from(
            ".intro-photo:not(:first-child)",
            {
              opacity: 0,
              duration: 0.38,
              stagger: 0.64,
              ease: "power1.inOut",
            },
            0.52,
          )
          .from(".logo", { opacity: 0, y: 8, duration: 0.38 }, 0)
          .from(
            ".intro-word",
            { y: 12, opacity: 0, duration: 0.38, stagger: 0.31 },
            0.14,
          )
          .to(
            splash.current,
            { opacity: 0, duration: 0.38, ease: "power1.inOut" },
            2,
          );
      } else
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
  const menu = useRef<HTMLDialogElement>(null);
  const [menuScene, setMenuScene] = useState<number | null>(null);
  const readBar = useRef<HTMLSpanElement>(null);
  const lightCurtain = useRef(false);
  const [intro, setIntro] = useState<boolean | null>(
    path === "/" ? null : false,
  );
  const [scrolled, setScrolled] = useState(false);
  const curtain = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    const drawer = menu.current!;
    const desktop = matchMedia("(min-width: 881px)");
    function resize() {
      if (desktop.matches) drawer.close();
    }
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
      const progress =
        window.scrollY /
        Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (readBar.current)
        readBar.current.style.transform = `scaleX(${Math.max(0, Math.min(progress, 1))})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    desktop.addEventListener("change", resize);
    const observer = new ResizeObserver(onScroll);
    observer.observe(document.body);
    const frame = requestAnimationFrame(() => {
      let play = false;
      try {
        if (
          location.pathname === "/" &&
          !location.hash &&
          !sessionStorage.getItem("zlynxIntro") &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          sessionStorage.setItem("zlynxIntro", "yes");
          play = true;
        }
      } catch {
        // Browsers with storage disabled skip the automatic intro.
      }
      setIntro(play);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      desktop.removeEventListener("change", resize);
      observer.disconnect();
    };
  }, []);

  useGSAP(
    () => {
      if (!busy.current) return;
      window.scrollTo({ top: 0, behavior: "instant" });
      gsap.to(curtain.current, {
        ...(lightCurtain.current
          ? { opacity: 0, delay: 0.06, duration: 0.23, ease: "power1.out" }
          : {
              clipPath: "circle(0% at 50% 50%)",
              delay: 0.15,
              duration: 0.46,
              ease: "power3.inOut",
            }),
        onComplete: () => {
          busy.current = false;
          gsap.set(curtain.current, {
            clearProps: "visibility,opacity,clipPath",
          });
        },
      });
    },
    { dependencies: [path] },
  );

  function navigate(href: string, e: { preventDefault: () => void }) {
    if (path === href) {
      menu.current?.close();
      e.preventDefault();
      window.scrollTo({ top: 0 });
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      menu.current?.close();
      return;
    }
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    lightCurtain.current = matchMedia(lightMotion).matches;
    if (lightCurtain.current) {
      // Slide the drawer off over the incoming logo, keeping the old page covered.
      const drawer = menu.current;
      if (drawer?.open) {
        gsap.to(drawer, {
          xPercent: 100,
          duration: 0.21,
          ease: "power2.in",
          onComplete: () => {
            drawer.close();
            gsap.set(drawer, { clearProps: "transform" });
          },
        });
      }
      gsap
        .timeline({ onComplete: () => router.push(href, { scroll: false }) })
        .fromTo(
          curtain.current,
          { opacity: 0, visibility: "visible" },
          { opacity: 1, duration: 0.21, ease: "power1.out" },
        )
        .fromTo(
          curtain.current!.firstChild,
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 0.21 },
          0.04,
        );
      return;
    }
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
      {intro === null && (
        <div className="intro-boot" aria-hidden>
          <div className="intro-tint absolute inset-0" />
        </div>
      )}
      {intro && <Intro finish={() => setIntro(false)} />}
      <div className="curtain" aria-hidden ref={curtain}>
        <Logo />
      </div>
      <div inert={!!intro}>
        <header className={scrolled ? "scrolled" : ""}>
          <span aria-hidden className="read-bar" ref={readBar} />
          <div className="wrap flex h-full items-center justify-between">
            {pageLink("/", <Logo />, "brand-link")}
            <nav className="desktop-menu" aria-label="Main navigation">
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
                aria-label="Open menu"
                aria-haspopup="dialog"
                aria-expanded={menuScene !== null}
                aria-controls="main-menu"
                onClick={() => {
                  setMenuScene(
                    Math.max(
                      0,
                      mobilePages.findIndex(([href]) => href === path),
                    ),
                  );
                  menu.current?.showModal();
                }}
              >
                <Menu />
              </button>
            </div>
          </div>
        </header>
        <dialog
          ref={menu}
          id="main-menu"
          aria-label="Site menu"
          onClose={() => setMenuScene(null)}
          onClick={(e) => {
            if (e.target === e.currentTarget) menu.current?.close();
          }}
        >
          <div className="drawer">
            <div className="drawer-head">
              <Logo dark />
              <button
                aria-label="Close menu"
                onClick={() => menu.current?.close()}
              >
                <X />
              </button>
            </div>
            <div className="drawer-body">
              <nav aria-label="Main navigation">
                {mobilePages.map(([url, label], i) => (
                  <Link
                    key={url}
                    href={url}
                    aria-current={path === url ? "page" : undefined}
                    onPointerEnter={() => setMenuScene(i)}
                    onFocus={() => setMenuScene(i)}
                    onNavigate={(e) => navigate(url, e)}
                  >
                    {label} <ArrowUpRight aria-hidden />
                  </Link>
                ))}
              </nav>
              <div className="drawer-photo" aria-hidden>
                {menuScene !== null &&
                  menuScenes.map((name, i) => (
                    <Image
                      fill
                      unoptimized
                      key={name}
                      src={`/${name}.webp`}
                      alt=""
                      className={menuScene === i ? "selected" : ""}
                    />
                  ))}
                <span>Flexible. Focused. Unique.</span>
              </div>
            </div>
            <div className="drawer-foot">
              <a href="tel:+15124518828">
                <Phone size={19} /> Call 512.451.8828
              </a>
            </div>
          </div>
        </dialog>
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
