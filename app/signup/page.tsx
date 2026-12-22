"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/authService";
import { SelloraLogo } from "@/components/branding/SelloraLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Mail, Lock, User, ArrowRight, Store, Eye, EyeOff, ShieldCheck, Database } from "lucide-react";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";
  const { signup, loginDemo } = useAuth();
  const isSupabase = authService.isSupabaseConnected();

  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.trim().length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    const result = await signup(email, password, name);
    setIsSubmitting(false);

    if (result.success) {
      router.push("/onboarding");
    } else if (result.info) {
      setInfoMessage(result.info);
    } else {
      setError(result.error || "Failed to create account.");
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col items-center mb-4 text-center">
        <Link href="/" className="inline-flex flex-col items-center mb-2 focus:outline-hidden hover:opacity-90 transition-opacity">
          <SelloraLogo size="md" showTagline={false} />
        </Link>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-[-0.02em]">
          Create your account
        </h1>
        <p className="text-xs sm:text-sm text-[#475569] mt-0.5 max-w-xs mx-auto leading-snug">
          Step 1 of joining the SELLORA retail terminal
        </p>
        <div className="mt-2.5">
          {isSupabase ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]">
              <ShieldCheck strokeWidth={1.5} className="w-3.5 h-3.5 text-[#16A34A]" />
              Supabase Cloud Auth Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0]">
              <Database strokeWidth={1.5} className="w-3.5 h-3.5 text-[#475569]" />
              Browser Account Mode (Local to this browser)
            </span>
          )}
        </div>
      </div>

      {/* Quick Demo Access */}
      <div className="mb-4 p-3 rounded-[14px] border border-[#BFDBFE] bg-[#EFF6FF] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Store strokeWidth={1.5} className="w-4 h-4 text-[#2563EB]" />
          <span className="text-xs font-bold text-[#0F172A]">
            Want to test immediately?
          </span>
        </div>
        <button
          type="button"
          onClick={() => loginDemo()}
          className="min-h-[40px] px-2 text-xs font-bold text-[#1D4ED8] hover:text-[#2563EB] underline underline-offset-2 cursor-pointer"
        >
          Skip to Demo →
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-3.5 p-3 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-xs text-[#B91C1C] font-medium leading-relaxed">
          {error}
        </div>
      )}

      {infoMessage && (
        <div role="status" className="mb-3.5 p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1D4ED8] font-medium leading-relaxed space-y-2">
          <p>{infoMessage}</p>
          <Link
            href="/login"
            className="inline-flex items-center gap-1 font-bold text-[#1D4ED8] underline underline-offset-2"
          >
            <span>Go to Sign In</span>
            <ArrowRight strokeWidth={1.5} className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          label="Proprietor / Owner Name"
          type="text"
          autoComplete="name"
          placeholder="e.g. Chandra"
          prefixIcon={<User className="w-4 h-4" />}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="e.g. owner@yourshop.in"
          prefixIcon={<Mail className="w-4 h-4" />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          label="Create Password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Minimum 6 characters"
          prefixIcon={<Lock className="w-4 h-4" />}
          suffixIcon={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="min-w-[44px] min-h-[44px] -mr-2.5 flex items-center justify-center text-[#475569] hover:text-[#0F172A] cursor-pointer"
            >
              {showPassword ? <EyeOff strokeWidth={1.5} className="w-4 h-4" /> : <Eye strokeWidth={1.5} className="w-4 h-4" />}
            </button>
          }
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <p className="text-xs text-[#475569] leading-relaxed">
          By creating an account, you agree to the SELLORA{" "}
          <Link href="/terms" className="underline text-[#0F172A]">Terms of Service</Link> and{" "}
          <Link href="/privacy" className="underline text-[#0F172A]">Privacy Policy</Link>.
        </p>

        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full mt-2"
          isLoading={isSubmitting}
        >
          Continue to Shop Setup
          <ArrowRight strokeWidth={1.5} className="w-4 h-4" />
        </Button>
      </form>

      <p className="text-center text-xs text-[#475569] mt-4">
        Already have a store account?{" "}
        <Link
          href="/login"
          className="font-bold text-[#1D4ED8] hover:text-[#2563EB] underline underline-offset-2"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  const isSupabase = authService.isSupabaseConnected();
  return (
    <AuthLayout
      footerTagLeft="SELLORA Registration"
      footerTagRight={isSupabase ? "Supabase Cloud Auth" : "Local Browser Auth"}
    >
      <Suspense
        fallback={
          <div className="py-12 text-center text-xs text-[#475569] font-mono">
            Loading registration...
          </div>
        }
      >
        <SignupForm />
      </Suspense>
    </AuthLayout>
  );
}
