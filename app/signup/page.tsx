"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/authService";
import { SelloraLogo } from "@/components/branding/SelloraLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Mail, Lock, User, ArrowRight, Store, Eye, EyeOff, ShieldCheck, Database } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const { signup, loginDemo } = useAuth();
  const isSupabase = authService.isSupabaseConnected();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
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
    } else {
      setError(result.error || "Failed to create account.");
    }
  };

  return (
    <AuthLayout
      footerTagLeft="SELLORA Registration"
      footerTagRight={isSupabase ? "Supabase Cloud Auth" : "Local Browser Auth"}
    >
      <div className="w-full">
        <div className="flex flex-col items-center mb-6 text-center">
          <Link href="/" className="inline-flex flex-col items-center mb-4 focus:outline-hidden hover:opacity-90 transition-opacity">
            <SelloraLogo size="md" showTagline={true} />
          </Link>
          <h1 className="text-2xl font-extrabold text-charcoal-950 tracking-tight">
            Create your account
          </h1>
          <p className="text-xs text-zinc-500 mt-1.5 max-w-xs mx-auto leading-relaxed">
            Step 1 of joining the SELLORA retail network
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

        {/* Quick Demo Access */}
        <div className="mb-6 p-3 rounded-xl border border-amber-200 bg-amber-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-amber-700" />
            <span className="text-xs font-semibold text-zinc-800">
              Want to test immediately?
            </span>
          </div>
          <button
            type="button"
            onClick={() => loginDemo()}
            className="text-xs font-bold text-amber-900 hover:text-amber-700 hover:underline cursor-pointer"
          >
            Skip to Demo →
          </button>
        </div>

        {error && (
          <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
                className="p-1 text-zinc-500 hover:text-zinc-800 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <p className="text-[11px] text-zinc-500 leading-relaxed">
            By creating an account, you agree to the SELLORA{" "}
            <Link href="/terms" className="underline">Terms of Service</Link> and{" "}
            <Link href="/privacy" className="underline">Privacy Policy</Link>.
          </p>

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full font-semibold mt-2"
            isLoading={isSubmitting}
          >
            Continue to Shop Setup
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </form>

        <p className="text-center text-xs text-zinc-500 mt-6">
          Already have a store account?{" "}
          <Link
            href="/login"
            className="font-semibold text-amber-900 hover:text-amber-700 underline underline-offset-2"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
