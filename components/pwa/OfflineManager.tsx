"use client";

import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import { WifiOff } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { useToast } from "@/components/ui/Toast";

interface OfflineContextValue {
  isOnline: boolean;
  offlineReady: boolean;
  swSupported: boolean;
}

const OfflineContext = createContext<OfflineContextValue>({
  isOnline: true,
  offlineReady: false,
  swSupported: false,
});

export function OfflineManager({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [isOnline, setIsOnline] = useState(true);
  const [offlineReady, setOfflineReady] = useState(false);
  const [swSupported, setSwSupported] = useState(false);
  const wasOfflineRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const initialOnline = navigator.onLine;
    setIsOnline(initialOnline);
    wasOfflineRef.current = !initialOnline;

    const handleOnline = () => {
      setIsOnline(true);
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false;
        showToast(t.offline.backOnline, { variant: "success" });
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      wasOfflineRef.current = true;
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    if ("serviceWorker" in navigator) {
      setSwSupported(true);
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then(async () => {
          await navigator.serviceWorker.ready;
          setOfflineReady(true);
        })
        .catch(() => {
          setOfflineReady(false);
        });
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [showToast, t.offline.backOnline]);

  return (
    <OfflineContext.Provider value={{ isOnline, offlineReady, swSupported }}>
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="sticky top-0 z-50 w-full bg-[#EFF6FF] border-b border-[#2563EB] text-[#0F172A] px-4 py-2 text-xs sm:text-sm font-medium flex items-center justify-center gap-2 text-center"
        >
          <WifiOff strokeWidth={1.5} className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">{t.offline.bannerTitle}</strong>{" "}
            {t.offline.bannerBody}
          </span>
        </div>
      )}
      {children}
    </OfflineContext.Provider>
  );
}

export function useOffline() {
  return useContext(OfflineContext);
}
