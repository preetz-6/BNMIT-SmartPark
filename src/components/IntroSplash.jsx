"use client";

import { useState, useEffect } from "react";
import { LogoSplash } from "./Logo";

export default function IntroSplash({ onComplete, force = false }) {
  const [stage, setStage] = useState("entering");

  useEffect(() => {
    if (!force && typeof window !== "undefined") {
      const seen = localStorage.getItem("bsp_splash_v2_seen");
      if (seen) {
        setStage("done");
        onComplete?.();
        return;
      }
    }

    const t = setTimeout(() => {
      setStage("done");
      if (typeof window !== "undefined") {
        localStorage.setItem("bsp_splash_v2_seen", "1");
      }
      onComplete?.();
    }, 3400);

    return () => clearTimeout(t);
  }, [onComplete, force]);

  if (stage === "done") return null;

  return (
    <div className="fixed inset-0 z-[9999] overflow-hidden pointer-events-none">
      {/* Background that rises away */}
      <div className="absolute inset-0 splash-bg-rise">
        <div className="absolute inset-0 bg-grain" />

        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #0A1628 1px, transparent 1px), linear-gradient(to bottom, #0A1628 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <LogoSplash size={100} />

          <div className="mt-8 overflow-hidden">
            <h1
              className="splash-text-1 font-display text-[2.5rem] sm:text-[3.5rem] text-ink-900 tracking-tight leading-none"
              style={{ fontFamily: "var(--font-display)" }}
            >
              SmartPark
            </h1>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div className="h-px splash-line" style={{ background: "rgba(10, 22, 40, 0.3)" }} />
            <span className="splash-text-2 text-[10px] tracking-[0.3em] uppercase font-bold text-ink-900">
              For BNM Institute of Technology
            </span>
            <div className="h-px splash-line" style={{ background: "rgba(10, 22, 40, 0.3)", animationDelay: "2.1s" }} />
          </div>
        </div>

        {/* Bottom corner brand */}
        <div className="absolute bottom-8 left-8 splash-text-2">
          <div className="text-[10px] tracking-[0.25em] uppercase font-bold text-ink-900/40">
            v2.0 — Edition
          </div>
        </div>
        <div className="absolute bottom-8 right-8 splash-text-2">
          <div className="text-[10px] tracking-[0.25em] uppercase font-bold text-ink-900/40">
            2026
          </div>
        </div>
      </div>
    </div>
  );
}
