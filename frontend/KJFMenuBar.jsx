import React, { useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "framer-motion";

const KJF_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 36,
  mass: 0.8,
};

const DEFAULT_TABS = [
  { id: "home", label: "HOME", href: "#heroSection" },
  { id: "menu", label: "MENU", href: "#menu" },
  { id: "about", label: "ABOUT US", href: "#story" },
  { id: "contact", label: "CONTACT", href: "#location" },
];

const SPARK_COLORS = ["#FFF3C4", "#FBB02E", "#F59E0B", "#EA580C"];

/**
 * Self-contained KJF Editorial Charcoal Navigation Bar
 * - Matches Kathi Junction decorem palette (#161915 charcoal, #F5EFE6 cream, #E89B3C amber)
 * - Subtle atmospheric smoke drift inside the dock capsule
 * - Localized yellow ember spark particle burst on click (zero idle loop cost)
 */
export default function KJFMenuBar({
  tabs = DEFAULT_TABS,
  initialTab = "home",
  cartCount = 0,
  logoSrc = "/kjf-mascot.png",
  brandName = "KATHI JUNCTION",
  onTabChange,
  onSearchClick,
  onCartClick,
  onSignInClick,
  showDemoStage = true,
}) {
  const [activeId, setActiveId] = useState(initialTab);
  const sparkCanvasRef = useRef(null);
  const sparksRef = useRef([]);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = sparkCanvasRef.current;
    if (!canvas) return undefined;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const spawnClickSparks = (e) => {
    const canvas = sparkCanvasRef.current;
    if (!canvas) return;
    if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let cx = e?.clientX;
    let cy = e?.clientY;
    if ((!cx && !cy) || (cx === 0 && cy === 0)) {
      const rect = e?.currentTarget?.getBoundingClientRect?.();
      if (!rect) return;
      cx = rect.left + rect.width / 2;
      cy = rect.top + rect.height / 2;
    }

    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2.8 + 0.9;
      sparksRef.current.push({
        x: cx + (Math.random() - 0.5) * 14,
        y: cy + (Math.random() - 0.5) * 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.15,
        radius: Math.random() * 2.1 + 1.1,
        life: 1,
        decay: Math.random() * 0.022 + 0.026,
        streak: Math.random() < 0.45,
        color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
      });
    }

    const tick = () => {
      rafRef.current = null;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const list = sparksRef.current;
      if (!list.length) return;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = list.length - 1; i >= 0; i--) {
        const s = list[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.94;
        s.vy = s.vy * 0.94 - 0.045;
        s.life -= s.decay;
        if (s.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
        ctx.fillStyle = s.color;
        ctx.strokeStyle = s.color;
        if (s.streak) {
          ctx.lineWidth = s.radius * 0.95;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 2.6, s.y - s.vy * 2.6);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      if (list.length) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const handleSelect = (tab, e) => {
    spawnClickSparks(e);
    setActiveId(tab.id);
    if (typeof onTabChange === "function") onTabChange(tab);
  };

  const navContent = (
    <MotionConfig reducedMotion="user">
      <canvas
        ref={sparkCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      />

      <header className="relative z-40 w-full px-4 pt-4 sm:px-8 sm:pt-5">
        <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
          {/* Left: Brand Identity */}
          <a
            href="#heroSection"
            onClick={(e) => {
              e.preventDefault();
              handleSelect(tabs[0], e);
            }}
            className="flex shrink-0 items-center gap-2.5 justify-self-start text-[#F5EFE6] no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E89B3C]"
          >
            {logoSrc && (
              <img
                src={logoSrc}
                alt=""
                width={32}
                height={44}
                className="h-10 w-auto object-contain drop-shadow-[0_2px_10px_rgba(232,155,60,0.35)]"
                aria-hidden="true"
              />
            )}
            <div className="flex flex-col leading-none">
              <span className="font-sans text-base font-extrabold tracking-tight text-[#F5EFE6] sm:text-lg">
                {brandName}
              </span>
              <span className="mt-0.5 font-mono text-[9px] font-bold tracking-[0.2em] text-[#E89B3C]">
                BARASAT &bull; ROLLS THAT ROCK
              </span>
            </div>
          </a>

          {/* Center: Editorial Square Charcoal Dock with Subtle Wispy Smoke & Cream Indicator */}
          <nav
            aria-label="Primary"
            className="col-span-2 order-3 flex justify-center md:col-span-1 md:order-2"
          >
            <div className="relative inline-flex items-center overflow-hidden rounded-none border border-[#F5EFE6]/[0.14] bg-[#141A13]/90 p-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(245,239,230,0.08)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-6 -inset-y-4 bg-[radial-gradient(ellipse_46%_80%_at_24%_55%,rgba(245,239,230,0.09),transparent_70%),radial-gradient(ellipse_52%_90%_at_72%_45%,rgba(232,155,60,0.08),transparent_72%)]"
              />

              {tabs.map((tab) => {
                const isActive = tab.id === activeId;
                return (
                  <a
                    key={tab.id}
                    href={tab.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelect(tab, e);
                    }}
                    className={`relative z-10 select-none whitespace-nowrap rounded-none px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E89B3C] sm:px-5 ${
                      isActive
                        ? "text-[#161915]"
                        : "text-[#F5EFE6]/80 hover:text-[#F5EFE6]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="kjf-editorial-active-pill"
                        transition={KJF_SPRING}
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 rounded-none bg-[#F5EFE6] shadow-[0_4px_14px_rgba(0,0,0,0.32)]"
                      />
                    )}
                    {tab.label}
                  </a>
                );
              })}
            </div>
          </nav>

          {/* Right: Editorial Monospace Square Controls & Amber SIGN IN CTA */}
          <div className="order-2 flex shrink-0 items-center justify-self-end gap-2 md:order-3">
            <button
              type="button"
              onClick={(e) => {
                spawnClickSparks(e);
                onSearchClick?.();
              }}
              aria-label="Search menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-none border border-[#F5EFE6]/[0.14] bg-[#181E17]/90 text-[#F5EFE6] transition-colors hover:border-[#E89B3C]/60 hover:bg-[#232D21] focus-visible:outline-2 focus-visible:outline-[#E89B3C]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>

            <button
              type="button"
              onClick={(e) => {
                spawnClickSparks(e);
                onCartClick?.();
              }}
              aria-label={`Open basket (${cartCount} items)`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-none border border-[#F5EFE6]/[0.14] bg-[#181E17]/90 text-[#F5EFE6] transition-colors hover:border-[#E89B3C]/60 hover:bg-[#232D21] focus-visible:outline-2 focus-visible:outline-[#E89B3C]"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span className="absolute -right-1.5 -top-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-none bg-[#E89B3C] px-1 font-mono text-[10px] font-extrabold text-[#161915]">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                spawnClickSparks(e);
                onSignInClick?.();
              }}
              className="inline-flex h-10 items-center justify-center rounded-none border border-[#F5EFE6]/[0.22] bg-[#E89B3C] px-4 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#161915] shadow-[0_6px_18px_rgba(232,155,60,0.24)] transition hover:bg-[#F4A94B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFE6]"
            >
              SIGN IN
            </button>
          </div>
        </div>
      </header>
    </MotionConfig>
  );

  if (!showDemoStage) return navContent;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#161915] text-[#F5EFE6]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_40%_at_50%_0%,rgba(232,155,60,0.08),transparent_65%)]"
      />
      {navContent}
      <main className="relative z-10 mx-auto max-w-5xl px-6 pt-28 sm:pt-36">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#E89B3C]">
          KATHI JUNCTION BARASAT &bull; EDITORIAL DECOREM UI
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#F5EFE6] sm:text-6xl">
          Active Section: <span className="text-[#E89B3C]">{tabs.find((t) => t.id === activeId)?.label}</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#F5EFE6]/75 sm:text-base">
          Click any navigation pill or button to trigger localized golden ember click particles with zero scroll-blocking blur repaints.
        </p>
      </main>
    </div>
  );
}
