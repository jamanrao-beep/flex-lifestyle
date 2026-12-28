"use client";

import { useEffect, useRef, useState } from "react";
import { STATS } from "../data/portfolio";

function parseStatValue(raw: string): {
  prefix: string;
  target: number | null;
  suffix: string;
} {
  const match = raw.match(/^([^\d]*)(\d+)(.*)$/);
  if (!match) return { prefix: "", target: null, suffix: raw };
  return {
    prefix: match[1] ?? "",
    target: Number.parseInt(match[2], 10),
    suffix: match[3] ?? "",
  };
}

export function StatsStrip() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [started, setStarted] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      const frame = window.requestAnimationFrame(() => {
        setStarted(true);
        setProgress(1);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started || progress >= 1) return;

    const duration = 950;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease out cubic
      const eased = 1 - (1 - t) ** 3;
      setProgress(eased);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [started, progress]);

  return (
    <section
      ref={sectionRef}
      id="stats"
      className="pad stats-strip"
    >
      {STATS.map((stat, idx) => {
        const parsed = parseStatValue(stat.value);
        const display =
          parsed.target === null
            ? stat.value
            : `${parsed.prefix}${Math.round(parsed.target * progress)}${parsed.suffix}`;

        return (
          <div key={stat.label} className="stat-cell rv">
            <span className="m stat-idx">0{idx + 1}</span>
            <div className="d stat-val">{display}</div>
            <div className="m stat-label">{stat.label}</div>
          </div>
        );
      })}
    </section>
  );
}
