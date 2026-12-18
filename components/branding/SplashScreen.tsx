"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";

interface SplashScreenProps {
  forceShow?: boolean;
  onComplete?: () => void;
}

export function SplashScreen({ forceShow = false, onComplete }: SplashScreenProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const handleDismiss = useCallback(() => {
    setIsVisible(false);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("sellora_splash_seen", "true");
    }
    if (onComplete) onComplete();
  }, [onComplete]);

  useEffect(() => {
    setIsMounted(true);

    // Skip splash immediately if user prefers reduced motion
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced && !forceShow) {
      sessionStorage.setItem("sellora_splash_seen", "true");
      return;
    }

    // Check if already shown in this session
    const hasSeenSplash = sessionStorage.getItem("sellora_splash_seen");
    if (forceShow || !hasSeenSplash) {
      setIsVisible(true);

      // Keep total visible + exit duration well under 2 seconds (1350ms + 300ms exit)
      const timer = setTimeout(() => {
        handleDismiss();
      }, 1350);

      return () => clearTimeout(timer);
    }
  }, [forceShow, handleDismiss]);

  // Escape key dismisses splash immediately
  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleDismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isVisible, handleDismiss]);

  // Global replay listener
  useEffect(() => {
    const handleReplay = () => {
      setIsVisible(true);
      setTimeout(() => handleDismiss(), 1350);
    };

    window.addEventListener("sellora:replay-splash", handleReplay);
    return () => window.removeEventListener("sellora:replay-splash", handleReplay);
  }, [handleDismiss]);

  if (!isMounted) return null;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {isVisible && (
          <motion.div
            key="sellora-splash"
            role="dialog"
            aria-label="SELLORA loading screen"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 1.02,
              transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
            }}
            onClick={handleDismiss}
            className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-white text-zinc-900 select-none cursor-pointer overflow-hidden"
          >
            {/* Explicit Accessible Skip Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDismiss();
              }}
              aria-label="Skip intro screen"
              className="absolute top-4 right-4 z-20 min-h-[44px] min-w-[44px] px-4 py-2 rounded-full border border-zinc-300 bg-white text-sm font-semibold text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 shadow-xs transition-colors cursor-pointer"
            >
              Skip →
            </button>

            {/* Subtle Aura */}
            <div
              aria-hidden="true"
              className="absolute w-[420px] h-[420px] sm:w-[560px] sm:h-[560px] rounded-full bg-gradient-to-tr from-amber-200/40 via-yellow-100/30 to-amber-300/20 blur-[100px] pointer-events-none"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-dot-pattern-light opacity-60 pointer-events-none" />

            {/* Main Content Container */}
            <div className="relative z-10 flex flex-col items-center max-w-sm px-6 text-center">
              {/* Geometric Logo Symbol */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-24 h-24 sm:w-28 sm:h-28 mb-5 drop-shadow-[0_12px_28px_rgba(234,179,8,0.22)]"
              >
                <svg viewBox="0 0 40 40" fill="none" className="w-full h-full overflow-visible" aria-hidden="true">
                  <motion.rect
                    x="6"
                    y="22"
                    width="12"
                    height="12"
                    rx="3"
                    fill="#09090b"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.06 }}
                  />
                  <motion.rect
                    x="6"
                    y="6"
                    width="12"
                    height="12"
                    rx="3"
                    fill="#27272a"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.12 }}
                  />
                  <motion.rect
                    x="22"
                    y="22"
                    width="12"
                    height="12"
                    rx="3"
                    fill="#eab308"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.18 }}
                  />
                  <motion.path
                    d="M18 18L32 6M32 6H24M32 6V14"
                    stroke="#ca8a04"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.45, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.circle
                    cx="32"
                    cy="6"
                    r="3.8"
                    fill="#fef08a"
                    stroke="#a16207"
                    strokeWidth="1.5"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.55, type: "spring", stiffness: 300, damping: 14 }}
                  />
                </svg>
              </motion.div>

              {/* Brand Typography */}
              <div className="flex items-center tracking-tight font-black">
                {["S", "E", "L", "L", "O", "R", "A"].map((letter, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: 0.22 + idx * 0.03,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="font-mono text-3xl sm:text-4xl font-black uppercase tracking-widest text-zinc-900"
                  >
                    {letter}
                  </motion.span>
                ))}
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.55, type: "spring", stiffness: 350, damping: 14 }}
                  aria-hidden="true"
                  className="w-2.5 h-2.5 ml-1.5 mb-2.5 rounded-full bg-amber-500 inline-block"
                />
              </div>

              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.55 }}
                className="mt-1 uppercase text-xs font-bold text-amber-800 font-mono tracking-[0.24em]"
              >
                Retail Intelligence
              </motion.div>

              {/* Fast Progress Bar */}
              <div className="mt-6 w-48 sm:w-56">
                <div className="h-1.5 bg-zinc-100 rounded-full border border-zinc-200 p-[2px] overflow-hidden">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 1.1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500"
                  />
                </div>
                <p className="mt-3 text-xs text-zinc-600 font-medium">
                  Tap anywhere or press Skip to enter →
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

// Global helper to replay splash animation anytime
export function replaySelloraSplash() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("sellora:replay-splash"));
  }
}
