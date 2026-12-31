"use client";

import { useT } from "@/components/i18n/language";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const scenes = [
  {
    id: "future",
    eyebrow: "Build a life that matters.",
    title: "Build your future. Help build the future of others.",
    text: "Your ambition deserves a place to grow. Less scrolling. More building.",
  },
  {
    id: "people",
    eyebrow: "Find your people",
    title: "Someone is looking for what you bring.",
    text: "Connect with people who share your vision and bring different strengths: time, skill, contacts or money.",
  },
  {
    id: "build",
    eyebrow: "Build together",
    title: "Turn a shared idea into a real project.",
    text: "Goals, tasks and owners. Progress counts once the work is actually saved.",
  },
  {
    id: "impact",
    eyebrow: "Be part of the impact",
    title: "Watch what you build light up the world.",
    text: "Your contributions stay on one honest record. Start free, no credit card needed.",
  },
];

// One level of the world per scene, stacked so scrolling travels down through them.
const art = [
  "/images/home-world.webp",
  "/images/home-people.webp",
  "/images/home-build.webp",
  "/images/home-impact.webp",
];

// Panels are at least one screen tall and overlap so their edges melt together.
const OVERLAP = 0.18;

const people = [
  { x: 18, y: 16, label: "Time" },
  { x: 36, y: 9, label: "Skill" },
  { x: 64, y: 9, label: "Contacts" },
  { x: 82, y: 16, label: "Money" },
];

const tasks = ["Set the goal", "Split the tasks", "Ship the first step"];

const lanterns = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 4 + (i % 4) * 2,
  duration: 7 + (i % 6),
  delay: (i % 9) * 0.8,
}));

const cta =
  "inline-flex h-12 items-center justify-center rounded-xl bg-brand px-6 text-[15px] font-medium text-white shadow-[0_0_28px_var(--brand-glow)] transition-transform hover:scale-[1.04]";
const ghost =
  "inline-flex h-12 items-center justify-center rounded-xl border border-white/20 bg-black/30 px-6 text-[15px] font-medium text-white backdrop-blur transition-colors hover:bg-white/10";

function Actions() {
  const t = useT();
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
      <Link href="/register" className={cta}>
        {t("Join BELONG free")}
      </Link>
      <Link href="#how-it-works" className={ghost}>
        {t("See how it works")}
      </Link>
      <Link href="/stories" className={ghost}>
        {t("Meet example profiles")}
      </Link>
    </div>
  );
}

export function WorldJourney() {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  const viewRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setView({ w: entry.contentRect.width, h: entry.contentRect.height }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  const panel = Math.max(view.h, view.w * 0.9);
  const step = panel * (1 - OVERLAP);
  const y = useTransform(progress, (p) => -(p * (art.length - 1) * step + (panel - view.h) / 2));

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setActive(Math.round(value * (scenes.length - 1)));
  });

  if (reduced) {
    return (
      <section ref={ref} className="relative isolate overflow-hidden px-4 py-20 text-center">
        <Image src="/images/home-world.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover opacity-40" />
        <h1 className="mx-auto max-w-4xl text-display text-white md:text-5xl">{scenes[0].title}</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-fg-secondary">{scenes[0].text}</p>
        <Actions />
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[420svh]">
      <div ref={viewRef} className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden bg-[#030014]">
        <motion.div style={{ y }} className="absolute inset-x-0 top-0 will-change-transform" aria-hidden>
          {art.map((src, i) => (
            <div
              key={src}
              className="relative w-full overflow-hidden"
              style={{
                height: panel || "100svh",
                marginTop: i === 0 ? 0 : -panel * OVERLAP,
                maskImage: i === 0 ? undefined : `linear-gradient(to bottom, transparent, black ${OVERLAP * 100}%)`,
              }}
            >
              <motion.div
                className="absolute inset-0"
                initial={false}
                animate={{ scale: active === i ? 1.08 : 1 }}
                transition={{ duration: 6, ease: "easeOut" }}
              >
                <Image src={src} alt="" fill priority={i === 0} loading={i === 0 ? undefined : "eager"} sizes="(max-aspect-ratio: 2/3) 160vw, 100vw" className="object-cover" />
              </motion.div>
            </div>
          ))}
        </motion.div>
        <motion.div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(3,0,20,0.7)_0%,rgba(3,0,20,0.25)_60%,rgba(3,0,20,0.75)_100%)]"
          initial={false}
          animate={{ opacity: active === 0 ? 1 : 0 }}
          aria-hidden
        />
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-[#030014] from-5% via-[#030014]/70 via-40% to-transparent to-70%"
          initial={false}
          animate={{ opacity: active === 0 ? 0 : 1 }}
          aria-hidden
        />

        {/* Lanterns rising */}
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {lanterns.map((l, i) => (
            <motion.span
              key={i}
              className={`absolute bottom-0 rounded-full ${i % 3 === 0 ? "bg-amber-300 shadow-[0_0_14px_4px_rgba(252,191,73,0.55)]" : "bg-violet-300 shadow-[0_0_14px_4px_rgba(139,92,246,0.7)]"}`}
              style={{ left: `${l.left}%`, width: l.size, height: l.size }}
              animate={{ y: ["4vh", "-105vh"], opacity: [0, 1, 1, 0] }}
              transition={{ duration: l.duration, delay: l.delay, repeat: Infinity, ease: "linear" }}
            />
          ))}
        </div>

        {/* Scene 2: people connecting */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          initial={false}
          animate={{ opacity: active === 1 ? 1 : 0 }}
          aria-hidden
        >
          <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            {people.map((p) => (
              <motion.line
                key={p.label}
                x1={p.x}
                y1={p.y}
                x2="50"
                y2="30"
                stroke="#a78bfa"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
                initial={false}
                animate={{ opacity: active === 1 ? 0.8 : 0 }}
                transition={{ duration: 1 }}
              />
            ))}
          </svg>
          {people.map((p) => (
            <span
              key={p.label}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-300/50 bg-[#030014]/85 px-3 py-1.5 text-xs font-medium text-white shadow-[0_0_24px_var(--brand-glow)] md:text-sm"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              {t(p.label)}
            </span>
          ))}
          <span className="absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2">
            <Image src="/drop/b.webp" alt="" width={64} height={64} />
          </span>
        </motion.div>

        {/* Text */}
        {scenes.map((scene, i) => {
          const Title = i === 0 ? "h1" : "h2";
          return (
            <motion.div
              key={scene.id}
              className={`absolute inset-0 flex flex-col items-center px-5 text-center ${i === 0 ? "justify-center" : "justify-end pb-14"}`}
              initial={false}
              animate={{ opacity: active === i ? 1 : 0, y: active === i ? 0 : 36 }}
              // The outgoing text leaves before the next one arrives, so they never overlap.
              transition={active === i ? { duration: 0.4, delay: 0.25 } : { duration: 0.2 }}
              // Inactive scenes must not be clickable or focusable.
              inert={active !== i}
            >
              {i === 0 && <Image src="/drop/b.webp" alt="" width={72} height={72} className="mb-5" />}
              <p className="rounded-full bg-[#030014]/70 px-3 py-1 text-label text-violet-200 backdrop-blur">{t(scene.eyebrow)}</p>
              <Title className="mt-4 max-w-4xl text-3xl font-semibold leading-tight text-white drop-shadow-[0_4px_24px_rgba(3,0,20,0.9)] sm:text-5xl lg:text-6xl">
                {t(scene.title)}
              </Title>
              <p className="mt-5 max-w-xl text-base text-white/80 md:text-lg">{t(scene.text)}</p>
              {scene.id === "build" && (
                <ol className="mt-7 w-full max-w-xs space-y-2 text-left">
                  <li className="text-xs uppercase tracking-widest text-white/50">{t("Example project")}</li>
                  {tasks.map((task, n) => (
                    <motion.li
                      key={task}
                      className="rounded-xl border border-violet-300/30 bg-[#030014]/80 px-4 py-3 text-sm text-white"
                      initial={false}
                      animate={{ opacity: active === i ? 1 : 0, x: active === i ? 0 : -40 }}
                      transition={{ delay: 0.25 + n * 0.2 }}
                    >
                      <span className="mr-3 text-violet-300">✦</span>
                      {t(task)}
                    </motion.li>
                  ))}
                </ol>
              )}
              {(i === 0 || i === scenes.length - 1) && <Actions />}
            </motion.div>
          );
        })}

        {/* Progress */}
        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2" aria-hidden>
          {scenes.map((scene, i) => (
            <span key={scene.id} className={`h-1.5 rounded-full transition-all duration-500 ${active === i ? "w-8 bg-violet-400" : "w-1.5 bg-white/30"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
