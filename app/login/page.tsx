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
      <div className="flex flex-col items-center mb-5 text-center">
        <Link href="/" className="inline-flex flex-col items-center mb-3 focus:outline-hidden hover:opacity-90 transition-opacity">
          <SelloraLogo size="md" showTagline={true} />
        </Link>
        <h1 className="text-2xl font-extrabold text-charcoal-950 tracking-tight">
          Welcome back
        </h1>
        <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto leading-relaxed">
          Sign in to your SELLORA retail terminal
        </p>

        <div className="mt-3">
          {isSupabase ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Supabase Cloud Auth Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
              <Database className="w-3.5 h-3.5 text-zinc-500" />
              Browser Account Mode (Saved in this browser)
            </span>
          )}
        </div>
      </div>

      {/* Dedicated Demo Account Access */}
      <div className="mb-6 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-zinc-700 tracking-tight flex items-center gap-1.5 font-mono uppercase">
            <Store className="w-3.5 h-3.5 text-brand-600" />
            Quick Demo Account
          </span>
          <button
            type="button"
            onClick={handleFillDemoCreds}
            className="text-[11px] font-semibold text-amber-900 hover:text-amber-700 underline underline-offset-2 cursor-pointer"
          >
            Fill Credentials
          </button>
        </div>
        <button
          type="button"
          onClick={() => loginDemo("shop-ravi-stores")}
          className="w-full flex items-center justify-between p-3 rounded-xl border border-zinc-200 bg-zinc-50/80 hover:bg-amber-50/60 hover:border-amber-300 transition-all text-left group cursor-pointer shadow-2xs"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-zinc-900 group-hover:text-amber-800">
                Ravi Stores
              </span>
              <span className="text-[10px] font-semibold text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                1-Click Demo
              </span>
            </div>
            <p className="text-[11px] text-zinc-600 truncate mt-0.5">
              Email: <code className="font-mono text-zinc-800 font-semibold">ravi@ravistores.in</code> • Pass: <code className="font-mono text-zinc-800 font-semibold bg-zinc-200/70 px-1 rounded">sellora123</code>
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-amber-600 shrink-0 ml-2 group-hover:translate-x-0.5 transition-all" />
        </button>
      </div>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-zinc-200" />
        </div>
        <div className="relative flex justify-center text-[10px] uppercase font-mono">
          <span className="bg-white px-2 text-zinc-400">Or sign in with password</span>
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium leading-relaxed">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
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
              className="p-1 text-zinc-500 hover:text-zinc-800 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-zinc-600 cursor-pointer">
            <input
              type="checkbox"
              defaultChecked
              className="rounded border-zinc-300 text-brand-600 focus:ring-brand-500"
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
            className="font-semibold text-amber-800 hover:text-amber-900 underline underline-offset-2 cursor-pointer"
          >
            {showReset ? "Close reset" : "Forgot password?"}
          </button>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full font-semibold mt-2"
          isLoading={isSubmitting}
        >
          Sign In to Terminal
          <ArrowRight className="w-4 h-4 ml-1.5" />
        </Button>
      </form>

      {showReset && (
        <form
          onSubmit={handleResetPassword}
          className="mt-4 p-4 rounded-xl border border-zinc-200 bg-zinc-50/80 space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-900">
            <KeyRound className="w-3.5 h-3.5 text-amber-700" />
            <span>{isSupabase ? "Send Password Reset Email" : "Reset Browser Account Password"}</span>
          </div>
          <p className="text-[11px] text-zinc-500 leading-relaxed">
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
              className={`p-2.5 rounded-lg text-xs font-medium border ${
                resetFeedback.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-red-50 border-red-200 text-red-700"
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

      <p className="text-center text-xs text-zinc-500 mt-6">
        New store owner?{" "}
        <Link
          href="/signup"
          className="font-semibold text-amber-900 hover:text-amber-700 underline underline-offset-2"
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
          <div className="py-12 text-center text-xs text-zinc-400 font-mono">
            Loading terminal login...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
