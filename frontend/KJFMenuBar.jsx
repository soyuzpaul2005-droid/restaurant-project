import React, { useEffect, useId, useRef, useState } from "react";
import {
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

const LIQUID_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

const DEFAULT_TABS = [
  { id: "home", label: "Home", href: "#heroSection" },
  { id: "menu", label: "Menu", href: "#menu" },
  { id: "contact", label: "Contact", href: "#location" },
  { id: "about", label: "About Us", href: "#story" },
];

/**
 * Self-contained Apple iOS 26 / macOS "Liquid Glass" floating navigation bar
 * with spring physics (stiffness: 380, damping: 32, mass: 0.85), velocity-linked
 * viscous pill deformation, and inline SVG refraction shimmer.
 */
export default function KJFMenuBar({
  tabs = DEFAULT_TABS,
  initialTab = "home",
  cartCount = 1,
  logoSrc = "/kjf-mascot.png",
  brandName = "KATHI JUNCTION",
  onTabChange,
  onSearchClick,
  onCartClick,
  onSignInClick,
  showDemoStage = true,
}) {
  const [activeId, setActiveId] = useState(initialTab);
  const [sweepKey, setSweepKey] = useState(0);

  const filterId = useId().replace(/:/g, "");
  const dockRef = useRef(null);
  const tabRefs = useRef({});
  const displacementRef = useRef(null);

  // Motion values driving the viscous stretch and border shimmer during pill flight
  const targetX = useMotionValue(0);
  const targetW = useMotionValue(84);
  const pressScale = useSpring(1, { stiffness: 520, damping: 30, mass: 0.6 });
  const springX = useSpring(targetX, { stiffness: 380, damping: 32, mass: 0.85 });
  const springW = useSpring(targetW, { stiffness: 380, damping: 32, mass: 0.85 });
  const velocityX = useVelocity(springX);

  // Mid-flight viscous deformation: stretch horizontally up to 1.18 & compress Y to 0.94
  const dynamicScaleX = useTransform(velocityX, (v) => {
    const ratio = Math.min(1, Math.abs(v) / 1400);
    return 1 + ratio * 0.18;
  });
  const dynamicScaleY = useTransform(velocityX, (v) => {
    const ratio = Math.min(1, Math.abs(v) / 1400);
    return 1 - ratio * 0.06;
  });
  const pillScaleX = useTransform([dynamicScaleX, pressScale], ([dx, ps]) => dx * ps);
  const pillScaleY = useTransform([dynamicScaleY, pressScale], ([dy, ps]) => dy * ps);

  // Measure active tab bounds cleanly when activeId changes or viewport resizes
  useEffect(() => {
    const measureActiveTab = () => {
      const dockEl = dockRef.current;
      const tabEl = tabRefs.current[activeId];
      if (!dockEl || !tabEl) return;
      const dockRect = dockEl.getBoundingClientRect();
      const tabRect = tabEl.getBoundingClientRect();
      targetX.set(tabRect.left - dockRect.left);
      targetW.set(tabRect.width);
    };

    measureActiveTab();
    window.addEventListener("resize", measureActiveTab, { passive: true });
    return () => window.removeEventListener("resize", measureActiveTab);
  }, [activeId, tabs, targetX, targetW]);

  // Pulse subtle SVG displacement wave on pill velocity transitions
  useEffect(() => {
    return velocityX.on("change", (v) => {
      if (!displacementRef.current) return;
      const intensity = Math.min(7, (Math.abs(v) / 1200) * 7);
      displacementRef.current.setAttribute("scale", intensity.toFixed(2));
    });
  }, [velocityX]);

  const handleSelect = (tab) => {
    if (tab.id !== activeId) {
      setSweepKey((k) => k + 1);
      // Kick subtle spring impulse if instant visual velocity emphasis is helpful
      const fromEl = tabRefs.current[activeId];
      const toEl = tabRefs.current[tab.id];
      if (fromEl && toEl) {
        const delta = Math.abs(toEl.offsetLeft - fromEl.offsetLeft);
        if (delta > 0 && displacementRef.current) {
          animate(0, Math.min(7, delta * 0.03), {
            duration: 0.16,
            onUpdate: (val) => {
              displacementRef.current?.setAttribute("scale", val.toFixed(2));
            },
            onComplete: () => {
              animate(Number(displacementRef.current?.getAttribute("scale") || 0), 0, {
                duration: 0.3,
                onUpdate: (val) => {
                  displacementRef.current?.setAttribute("scale", val.toFixed(2));
                },
              });
            },
          });
        }
      }
      setActiveId(tab.id);
    }
    if (typeof onTabChange === "function") onTabChange(tab);
  };

  const navContent = (
    <MotionConfig reducedMotion="user">
      {/* Inline SVG filter for cross-browser Safari/Chromium reactive liquid displacement */}
      <svg
        width="0"
        height="0"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        aria-hidden="true"
      >
        <defs>
          <filter id={`liquid-glass-${filterId}`} colorInterpolationFilters="sRGB">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014 0.045"
              numOctaves="2"
              seed="7"
              result="turbulence"
            />
            <feDisplacementMap
              ref={displacementRef}
              in="SourceGraphic"
              in2="turbulence"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <header className="relative z-50 w-full px-4 pt-4 sm:px-8 sm:pt-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          {/* Left: Brand Identity */}
          <a
            href="#heroSection"
            onClick={(e) => {
              e.preventDefault();
              handleSelect(tabs[0]);
            }}
            className="flex shrink-0 items-center gap-2.5 text-white no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
          >
            {logoSrc && (
              <img
                src={logoSrc}
                alt=""
                width={32}
                height={44}
                className="h-10 w-auto object-contain drop-shadow-[0_2px_10px_rgba(248,174,54,0.35)]"
                aria-hidden="true"
              />
            )}
            <div className="flex flex-col leading-none">
              <span className="font-sans text-base font-extrabold tracking-tight text-[#F5EFE6] sm:text-lg">
                {brandName}
              </span>
              <span className="mt-0.5 font-mono text-[9px] font-bold tracking-[0.2em] text-[#F8AE36]">
                BARASAT &bull; ROLLS THAT ROCK
              </span>
            </div>
          </a>

          {/* Center: Apple "Liquid Glass" Floating Navigation Dock */}
          <nav
            aria-label="Primary"
            className="order-3 mx-auto flex w-full justify-center md:order-2 md:w-auto"
          >
            <div
              ref={dockRef}
              className="relative inline-flex items-center rounded-full border border-white/[0.14] bg-[rgba(15,15,18,0.45)] p-1.5 shadow-[0_14px_38px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.24),inset_0_-1px_0_rgba(255,255,255,0.06)] backdrop-blur-[24px] backdrop-saturate-[180%]"
              style={{ willChange: "transform" }}
            >
              {/* Reactive glass refraction rim filter (kept separate from label text for crisp legibility) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border border-white/[0.16]"
                style={{ filter: `url(#liquid-glass-${filterId})` }}
              />

              {/* Top specular glass curvature highlight */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 top-0 h-px rounded-full bg-gradient-to-r from-transparent via-white/45 to-transparent"
              />

              {/* Reactive specular light-sweep triggered on tab switches */}
              <motion.span
                key={sweepKey}
                aria-hidden="true"
                initial={{ x: "-110%", opacity: 0 }}
                animate={{ x: "210%", opacity: [0, 0.55, 0] }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />

              {/* Gliding White Liquid Glass Pill Indicator */}
              <motion.span
                aria-hidden="true"
                style={{
                  x: springX,
                  width: springW,
                  scaleX: pillScaleX,
                  scaleY: pillScaleY,
                  left: 0,
                  top: 6,
                  bottom: 6,
                }}
                transition={LIQUID_SPRING}
                className="pointer-events-none absolute rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_2px_rgba(0,0,0,0.06)] will-change-transform"
              />

              {/* Navigation Tab Buttons */}
              {tabs.map((tab) => {
                const isActive = tab.id === activeId;
                return (
                  <motion.a
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    href={tab.href}
                    aria-current={isActive ? "page" : undefined}
                    onPointerDown={() => pressScale.set(0.96)}
                    onPointerUp={() => pressScale.set(1)}
                    onPointerLeave={() => pressScale.set(1)}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelect(tab);
                    }}
                    whileTap={{ scale: 0.96 }}
                    transition={LIQUID_SPRING}
                    className={`relative z-10 select-none whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:px-5 sm:text-sm ${
                      isActive
                        ? "text-[#111111]"
                        : "text-white/95 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </motion.a>
                );
              })}
            </div>
          </nav>

          {/* Right: Utility Controls (Search, Basket Badge, Amber SIGN IN CTA) */}
          <div className="order-2 flex shrink-0 items-center gap-2 md:order-3">
            <motion.button
              type="button"
              onClick={onSearchClick}
              whileTap={{ scale: 0.94 }}
              aria-label="Search menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] bg-[rgba(15,15,18,0.5)] text-white/90 backdrop-blur-xl transition-colors hover:border-white/30 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </motion.button>

            <motion.button
              type="button"
              onClick={onCartClick}
              whileTap={{ scale: 0.94 }}
              aria-label={`Open basket (${cartCount} items)`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] bg-[rgba(15,15,18,0.5)] text-white/90 backdrop-blur-xl transition-colors hover:border-white/30 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F8AE36] px-1 font-mono text-[10px] font-extrabold text-[#111111]">
                {cartCount}
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={onSignInClick}
              whileTap={{ scale: 0.96 }}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-[#F8AE36] px-4 font-sans text-xs font-bold tracking-wider text-[#111111] shadow-[0_6px_18px_rgba(248,174,54,0.28)] transition-colors hover:bg-[#ffbe52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              SIGN IN
            </motion.button>
          </div>
        </div>
      </header>
    </MotionConfig>
  );

  if (!showDemoStage) return navContent;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#121214] text-white">
      {/* Vibrant vertical golden-amber refraction bar positioned directly behind the Liquid Glass navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[46%] top-0 h-full w-44 -translate-x-1/2 bg-gradient-to-b from-[#FBB02E] via-[#F8AE36] to-[#E89B3C] opacity-95 sm:w-52"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(248,174,54,0.16),transparent_55%)]"
      />

      {navContent}

      <main className="relative z-10 mx-auto flex max-w-5xl flex-col items-start px-6 pt-28 sm:pt-36">
        <div className="max-w-xl rounded-3xl border border-white/10 bg-[#121214]/82 p-7 shadow-2xl backdrop-blur-xl sm:p-9">
          <span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#F8AE36]">
            KATHI JUNCTION BARASAT &bull; LIQUID GLASS UI
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Active Tab: <span className="text-[#F8AE36]">{tabs.find((t) => t.id === activeId)?.label}</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
            Click across tabs to observe the white active indicator deform dynamically (scaleX &rarr; 1.18,
            scaleY &rarr; 0.94) under spring physics while refracting the amber vertical light column through
            the 24px saturated glass capsule.
          </p>
        </div>
      </main>
    </div>
  );
}
