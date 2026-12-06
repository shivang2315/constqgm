"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { CONSTRUCTION_IMAGES } from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useToast } from "@/components/motion/MotionPrimitives";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";
  const configMissingParam = searchParams.get("config") === "missing";
  const supabaseConfigured = isSupabaseConfigured();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both your email address and password.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local to authenticate."
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (typeof window !== "undefined") {
        if (rememberMe) {
          localStorage.setItem("constiq_remember_email", email.trim());
        } else {
          localStorage.removeItem("constiq_remember_email");
        }
      }

      toast({
        title: "Welcome back to CONSTIQ",
        description: "Authentication verified. Loading command dashboard.",
        variant: "success",
      });
      router.push(redirectTo);
      router.refresh();
    } catch {
      setErrorMsg("Unexpected authentication error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      imageSrc={CONSTRUCTION_IMAGES.towerCrane}
      imageAlt="Tower crane at active high-rise construction site"
      headline="Your Construction Business. Under Control."
      subtext="Access real-time project budgets, material inventory, workforce attendance, and client quotations from one unified command center."
    >
      <div className="rounded-3xl border border-[#263B55] bg-[#0B1E38]/90 p-7 shadow-2xl sm:p-9">
        <h2 className="text-2xl font-extrabold text-white">Sign in to CONSTIQ</h2>
        <p className="mt-1.5 text-sm text-slate-300">
          Enter your credentials to access your construction workspace.
        </p>

        {(!supabaseConfigured || configMissingParam) && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#FF9D00]/45 bg-[#FF9D00]/10 p-3.5 text-xs text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF9D00]" />
            <div>
              <p className="font-bold text-[#FFB52E]">
                Supabase Configuration Required
              </p>
              <p className="mt-1 leading-relaxed text-amber-100/90">
                Add <code className="text-white">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
                and{" "}
                <code className="text-white">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
                in <code className="text-white">.env.local</code> and run{" "}
                <code className="text-white">
                  supabase/migrations/001_initial_schema.sql
                </code>
                .
              </p>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mt-5 rounded-xl border border-red-500/45 bg-red-500/10 p-3.5 text-xs font-medium text-red-200">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold tracking-wider text-slate-300 uppercase"
            >
              Work Email
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="director@company.com"
                className="w-full rounded-xl border border-[#263B55] bg-[#06152D] py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 transition focus:border-[#FF9D00] focus:ring-2 focus:ring-[#FF9D00]/25 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold tracking-wider text-slate-300 uppercase"
            >
              Password
            </label>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#263B55] bg-[#06152D] py-3 pr-11 pl-10 text-sm text-white placeholder-slate-500 transition focus:border-[#FF9D00] focus:ring-2 focus:ring-[#FF9D00]/25 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-white"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-slate-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#263B55] bg-[#06152D] accent-[#FF9D00]"
              />
              Remember me
            </label>
            <Link
              href="/forgot-password"
              className="font-semibold text-[#FFB52E] transition hover:text-[#FF9D00]"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] py-3.5 text-sm font-extrabold text-[#06152D] shadow-[0_10px_28px_rgba(255,157,0,0.3)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Login to Workspace"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-300">
          New to CONSTIQ?{" "}
          <Link
            href="/signup"
            className="font-bold text-[#FFB52E] transition hover:text-[#FF9D00]"
          >
            Create account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#06152D]" />}>
      <LoginFormContent />
    </Suspense>
  );
}
