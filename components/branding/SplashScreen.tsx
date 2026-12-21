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

    // Only show splash automatically when explicitly requested (e.g. via replay button),
    // keeping initial page load instant without blocking first content/LCP.
    if (forceShow) {
      setIsVisible(true);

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
            className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#F8FAFC] text-[#0F172A] select-none cursor-pointer overflow-hidden"
          >
            {/* Explicit Accessible Skip Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDismiss();
              }}
              aria-label="Skip intro screen"
              className="absolute top-4 right-4 z-20 min-h-[44px] min-w-[44px] px-4 py-2 rounded-full border border-[#E2E8F0] bg-white text-sm font-bold text-[#0F172A] hover:bg-[#F8FAFC] shadow-subtle transition-colors cursor-pointer"
            >
              Skip →
            </button>

            {/* Subtle Aura */}
            <div
              aria-hidden="true"
              className="absolute w-[420px] h-[420px] sm:w-[560px] sm:h-[560px] rounded-full bg-gradient-to-tr from-blue-200/40 via-sky-100/30 to-blue-300/20 blur-[100px] pointer-events-none"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-dot-pattern-light opacity-60 pointer-events-none" />

            {/* Main Content Container */}
            <div className="relative z-10 flex flex-col items-center max-w-sm px-6 text-center">
              {/* Geometric Logo Symbol */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-24 h-24 sm:w-28 sm:h-28 mb-5 drop-shadow-[0_14px_30px_rgba(37,99,235,0.28)]"
              >
                <svg viewBox="0 0 40 40" fill="none" className="w-full h-full overflow-visible" aria-hidden="true">
                  <defs>
                    <linearGradient id="sellora-splash-bg" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="50%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#1D4ED8" />
                    </linearGradient>
                  </defs>
                  <motion.rect
                    x="2"
                    y="2"
                    width="36"
                    height="36"
                    rx="10"
                    fill="url(#sellora-splash-bg)"
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <rect
                    x="2.5"
                    y="2.5"
                    width="35"
                    height="35"
                    rx="9.5"
                    stroke="#FFFFFF"
                    strokeOpacity="0.18"
                    strokeWidth="1"
                  />
                  <motion.path
                    d="M14 27.8H24A3.9 3.9 0 0 0 24 20H18.5"
                    stroke="#DBEAFE"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.path
                    d="M26 12.2H16A3.9 3.9 0 0 0 16 20H21.5"
                    stroke="#FFFFFF"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
              </motion.div>

              {/* Brand Typography */}
              <div className="flex items-center tracking-[-0.03em] font-extrabold">
                {["S", "e", "l", "l", "o", "r", "a"].map((letter, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: 0.22 + idx * 0.03,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="font-sans text-3xl sm:text-4xl font-extrabold text-[#0F172A]"
                  >
                    {letter}
                  </motion.span>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.55 }}
                className="mt-1.5 uppercase text-xs font-semibold text-[#1D4ED8] tracking-[0.2em]"
              >
                Billing • Stock • Udhar
              </motion.div>

              {/* Fast Progress Bar */}
              <div className="mt-6 w-48 sm:w-56">
                <div className="h-1.5 bg-[#E2E8F0] rounded-full border border-[#E2E8F0] p-[2px] overflow-hidden">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 1.1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-[#2563EB]"
                  />
                </div>
                <p className="mt-3 text-xs text-[#475569] font-medium">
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
