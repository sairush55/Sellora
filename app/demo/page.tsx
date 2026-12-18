"use client";

import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { SelloraLogo } from "@/components/branding/SelloraLogo";

export default function DemoEntryPage() {
  const { loginDemo } = useAuth();

  useEffect(() => {
    loginDemo("shop-ravi-stores", true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-zinc-50">
      <SelloraLogo size="md" showTagline={false} />
      <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500 font-mono">
        <div className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
        Opening demo store...
      </div>
    </div>
  );
}
