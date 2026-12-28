"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

const WELCOME_TEXT = "FLEX\u00a0LIFESTYLE";

export function WelcomeSplash() {
  const [phase, setPhase] = useState<"active" | "leaving" | "done">("active");
  const dismissedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setPhase("leaving");
    exitTimerRef.current = window.setTimeout(() => {
      document.documentElement.style.overflow = "";
      setPhase("done");
    }, 1100);
  }, []);

  useEffect(() => {
    let reducedMotion = false;
    try {
      reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
    } catch {
      reducedMotion = false;
    }

    if (reducedMotion) {
      dismissedRef.current = true;
      const frame = window.requestAnimationFrame(() => setPhase("done"));
      return () => window.cancelAnimationFrame(frame);
    }

    document.documentElement.style.overflow = "hidden";
    const autoTimer = window.setTimeout(dismiss, 2700);

    return () => {
      window.clearTimeout(autoTimer);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      document.documentElement.style.overflow = "";
    };
  }, [dismiss]);

  if (phase === "done") return null;

  return (
    <div
      id="welcome"
      className={phase === "leaving" ? "out" : undefined}
      aria-hidden="true"
      onClick={dismiss}
    >
      <div className="wk">Welcome to</div>
      <div className="wt">
        {Array.from(WELCOME_TEXT).map((char, index) => (
          <span
            key={index}
            style={{ "--i": index } as CSSProperties}
          >
            {char}
          </span>
        ))}
      </div>
      <div className="wl" />
      <div className="ws">Apps &middot; Websites &middot; Automation</div>
    </div>
  );
}
