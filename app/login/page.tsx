"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/authService";
import { supabase } from "@/lib/supabase/client";
import { SelloraLogo } from "@/components/branding/SelloraLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Mail, Lock, ArrowRight, Store, Eye, EyeOff, ShieldCheck, Database, KeyRound } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/dashboard";

  const { login, loginDemo } = useAuth();
  const isSupabase = authService.isSupabaseConnected();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forgot / Reset Password state
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetNewPass, setResetNewPass] = useState("");
  const [resetFeedback, setResetFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  // Supabase email recovery callback state
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const [recoveryNewPass, setRecoveryNewPass] = useState("");
  const [recoveryFeedback, setRecoveryFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isUpdatingRecovery, setIsUpdatingRecovery] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash;
      if (hash.includes("type=recovery")) {
        setIsRecoveryMode(true);
      }
      const urlErr =
        searchParams.get("error_description") ||
        new URLSearchParams(hash.replace(/^#/, "")).get("error_description");
      if (urlErr) {
        setError(decodeURIComponent(urlErr.replace(/\+/g, " ")));
      }
    }

    if (!isSupabase || !supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecoveryMode(true);
        setShowReset(false);
        setError(null);
      }
    });
    return () => data.subscription.unsubscribe();
  }, [isSupabase, searchParams]);

  const handleCompleteRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryFeedback(null);
    setIsUpdatingRecovery(true);
    const res = await authService.updateSupabasePassword(recoveryNewPass);
    setIsUpdatingRecovery(false);
    setRecoveryFeedback({
      type: res.success ? "success" : "error",
      text: res.message,
    });
    if (res.success) {
      setPassword(recoveryNewPass.trim());
      setTimeout(() => setIsRecoveryMode(false), 1200);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password.trim()) {
      setError("Please fill in both email and password.");
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      router.push(redirectPath);
    } else {
      setError(result.error || "Failed to authenticate.");
    }
  };

  const handleFillDemoCreds = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEmail("ravi@ravistores.in");
    setPassword("sellora123");
    setError(null);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetFeedback(null);
    setIsResetting(true);
    const res = await authService.resetPassword(resetEmail || email, resetNewPass);
    setIsResetting(false);
    setResetFeedback({
      type: res.success ? "success" : "error",
      text: res.message,
    });
    if (res.success && !isSupabase) {
      setEmail((resetEmail || email).trim().toLowerCase());
      setPassword(resetNewPass.trim());
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col items-center mb-4 text-center">
        <Link href="/" className="inline-flex flex-col items-center mb-2 focus:outline-hidden hover:opacity-90 transition-opacity">
          <SelloraLogo size="md" showTagline={false} />
        </Link>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-[-0.02em]">
          Welcome back
        </h1>
        <p className="text-xs sm:text-sm text-[#475569] mt-0.5 max-w-xs mx-auto leading-snug">
          Sign in to your SELLORA retail terminal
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

      {/* Dedicated Demo Account Access */}
      <div className="mb-4 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
            <Store strokeWidth={1.5} className="w-3.5 h-3.5 text-[#1D4ED8]" />
            Quick Demo Account
          </span>
          <button
            type="button"
            onClick={handleFillDemoCreds}
            className="min-h-[36px] px-2 text-xs font-bold text-[#1D4ED8] hover:text-[#2563EB] underline underline-offset-2 cursor-pointer"
          >
            Fill Credentials
          </button>
        </div>
        <button
          type="button"
          onClick={() => loginDemo("shop-ravi-stores")}
          className="w-full min-h-[52px] flex items-center justify-between px-3.5 py-2.5 rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#2563EB] transition-all text-left group cursor-pointer shadow-subtle"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#0F172A]">
                Ravi Stores
              </span>
              <span className="text-[11px] font-bold text-[#1D4ED8] bg-[#EFF6FF] px-2 py-0.5 rounded-full border border-[#BFDBFE]">
                1-Click Demo
              </span>
            </div>
            <p className="text-xs text-[#475569] truncate mt-0.5">
              <code className="font-mono text-[#0F172A] font-bold">ravi@ravistores.in</code> • Pass: <code className="font-mono text-[#0F172A] font-bold bg-[#E2E8F0] px-1.5 py-0.5 rounded">sellora123</code>
            </p>
          </div>
          <ArrowRight strokeWidth={1.5} className="w-4 h-4 text-[#475569] group-hover:text-[#0F172A] shrink-0 ml-2 group-hover:translate-x-0.5 transition-all" />
        </button>
      </div>

      <div className="relative my-3">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E2E8F0]" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wider">
          <span className="bg-white px-2.5 text-[#475569]">Or sign in with password</span>
        </div>
      </div>

      {isRecoveryMode && (
        <form
          onSubmit={handleCompleteRecovery}
          className="mb-4 p-4 rounded-[16px] border border-[#BFDBFE] bg-[#EFF6FF] space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#1D4ED8]">
            <KeyRound strokeWidth={1.5} className="w-4 h-4 text-[#2563EB]" />
            <span>Set Your New Supabase Password</span>
          </div>
          <Input
            label="New Password (min 6 chars)"
            type="password"
            placeholder="Enter new password"
            value={recoveryNewPass}
            onChange={(e) => setRecoveryNewPass(e.target.value)}
            required
          />
          {recoveryFeedback && (
            <div
              className={`p-2.5 rounded-xl text-xs font-medium border ${
                recoveryFeedback.type === "success"
                  ? "bg-[#DCFCE7] border-[#BBF7D0] text-[#15803D]"
                  : "bg-[#FEE2E2] border-[#FECACA] text-[#B91C1C]"
              }`}
            >
              {recoveryFeedback.text}
            </div>
          )}
          <Button type="submit" variant="primary" size="sm" className="w-full" isLoading={isUpdatingRecovery}>
            Save New Password
          </Button>
        </form>
      )}

      {error && (
        <div role="alert" className="mb-3.5 p-3 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-xs text-[#B91C1C] font-medium leading-relaxed space-y-2">
          <p>{error}</p>
          {error.includes("No account found") && email.trim() && (
            <Link
              href={`/signup?email=${encodeURIComponent(email.trim())}`}
              className="inline-flex items-center gap-1 font-bold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] hover:bg-[#DBEAFE] px-2.5 py-1.5 rounded-lg transition-colors"
            >
              Register {email.trim()} now
              <ArrowRight strokeWidth={1.5} className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          label="Store Email"
          type="email"
          autoComplete="email"
          placeholder="e.g. ravi@ravistores.in"
          prefixIcon={<Mail className="w-4 h-4" />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="••••••••"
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

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-[#475569] cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              defaultChecked
              className="w-4 h-4 rounded border-[#E2E8F0] accent-[#2563EB] text-[#2563EB] focus:ring-[#2563EB]"
            />
            Remember terminal
          </label>
          <button
            type="button"
            onClick={() => {
              setShowReset((prev) => !prev);
              setResetEmail((prev) => prev || email);
              setResetFeedback(null);
            }}
            className="min-h-[44px] px-1 font-bold text-[#1D4ED8] hover:text-[#2563EB] underline underline-offset-2 cursor-pointer"
          >
            {showReset ? "Close reset" : "Forgot password?"}
          </button>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full mt-2"
          isLoading={isSubmitting}
        >
          Sign In to Terminal
          <ArrowRight strokeWidth={1.5} className="w-4 h-4" />
        </Button>
      </form>

      {showReset && (
        <form
          onSubmit={handleResetPassword}
          className="mt-4 p-4 rounded-[16px] border border-[#E2E8F0] bg-[#F8FAFC] space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <KeyRound strokeWidth={1.5} className="w-4 h-4 text-[#2563EB]" />
            <span>{isSupabase ? "Send Password Reset Email" : "Reset Browser Account Password"}</span>
          </div>
          <p className="text-xs text-[#475569] leading-relaxed">
            {isSupabase
              ? "Enter your account email and we will send a Supabase password reset link."
              : "Accounts saved in this browser can reset their password directly below."}
          </p>
          <Input
            label="Account Email"
            type="email"
            placeholder="you@yourshop.in"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            required
          />
          {!isSupabase && (
            <Input
              label="New Password (min 6 chars)"
              type="text"
              placeholder="Enter new password"
              value={resetNewPass}
              onChange={(e) => setResetNewPass(e.target.value)}
              required
            />
          )}
          {resetFeedback && (
            <div
              className={`p-2.5 rounded-xl text-xs font-medium border ${
                resetFeedback.type === "success"
                  ? "bg-[#DCFCE7] border-[#BBF7D0] text-[#15803D]"
                  : "bg-[#FEE2E2] border-[#FECACA] text-[#B91C1C]"
              }`}
            >
              {resetFeedback.text}
            </div>
          )}
          <Button type="submit" variant="outline" size="sm" className="w-full" isLoading={isResetting}>
            {isSupabase ? "Send Reset Link" : "Update Password"}
          </Button>
        </form>
      )}

      <p className="text-center text-xs text-[#475569] mt-4">
        New store owner?{" "}
        <Link
          href="/signup"
          className="font-bold text-[#1D4ED8] hover:text-[#2563EB] underline underline-offset-2"
        >
          Register your shop
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  const isSupabase = authService.isSupabaseConnected();
  return (
    <AuthLayout
      footerTagLeft="SELLORA Terminal Auth"
      footerTagRight={isSupabase ? "Supabase Cloud Auth" : "Local Browser Auth"}
    >
      <Suspense
        fallback={
          <div className="py-12 text-center text-xs text-[#475569] font-mono">
            Loading terminal login...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
