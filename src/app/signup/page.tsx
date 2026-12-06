"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { ACCOUNT_TYPES, CONSTRUCTION_IMAGES } from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { AccountType } from "@/types/constiq";
import { useToast } from "@/components/motion/MotionPrimitives";
import { cn } from "@/lib/utils";

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const supabaseConfigured = isSupabaseConfigured();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("Contractor");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim() || !email.trim() || !companyName.trim()) {
      setErrorMsg("Full name, email, and company name are required.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${origin}/auth/callback`,
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            company_name: companyName.trim(),
            account_type: accountType,
          },
        },
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data.session) {
        toast({
          title: "CONSTIQ Workspace Ready",
          description: "Your company account has been created.",
          variant: "success",
        });
        router.push("/dashboard");
        router.refresh();
      } else {
        setVerificationSent(true);
      }
    } catch {
      setErrorMsg("Failed to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      imageSrc={CONSTRUCTION_IMAGES.jcb}
      imageAlt="Yellow JCB backhoe loader at construction site"
      headline="Launch Your Digital Site Command."
      subtext="Create your CONSTIQ account to unify project timelines, cost estimations, material procurement, workforce payroll, and PDF quotations."
    >
      <div className="rounded-3xl border border-[#263B55] bg-[#0B1E38]/90 p-7 shadow-2xl sm:p-8">
        <h2 className="text-2xl font-extrabold text-white">
          Create CONSTIQ Account
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          Set up your construction firm workspace in seconds.
        </p>

        {!supabaseConfigured && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#FF9D00]/45 bg-[#FF9D00]/10 p-3 text-xs text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF9D00]" />
            <span>
              Configure <code className="text-white">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
              and{" "}
              <code className="text-white">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
              in <code className="text-white">.env.local</code> before creating
              accounts.
            </span>
          </div>
        )}

        {verificationSent ? (
          <div className="mt-6 rounded-2xl border border-[#FF9D00]/40 bg-[#06152D] p-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#FF9D00]" />
            <h3 className="mt-3 text-lg font-bold text-white">
              Verify Your Email Address
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              We sent a confirmation link to{" "}
              <span className="font-semibold text-white">{email}</span>. Click
              the link in your inbox to activate your CONSTIQ workspace.
            </p>
            <Link
              href="/login"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#FF9D00] px-5 py-2.5 text-xs font-bold text-[#06152D]"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {errorMsg && (
              <div className="rounded-xl border border-red-500/45 bg-red-500/10 p-3 text-xs font-medium text-red-200">
                {errorMsg}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full rounded-xl border border-[#263B55] bg-[#06152D] py-2.5 pr-3 pl-9 text-sm text-white placeholder-slate-500 focus:border-[#FF9D00] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Phone Number
                </label>
                <div className="relative mt-1.5">
                  <Phone className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 312 555 0199"
                    className="w-full rounded-xl border border-[#263B55] bg-[#06152D] py-2.5 pr-3 pl-9 text-sm text-white placeholder-slate-500 focus:border-[#FF9D00] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase">
                Work Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@mercerbuilders.com"
                  className="w-full rounded-xl border border-[#263B55] bg-[#06152D] py-2.5 pr-3 pl-9 text-sm text-white placeholder-slate-500 focus:border-[#FF9D00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase">
                Company Name
              </label>
              <div className="relative mt-1.5">
                <Building2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Mercer Civil & Infrastructure Ltd."
                  className="w-full rounded-xl border border-[#263B55] bg-[#06152D] py-2.5 pr-3 pl-9 text-sm text-white placeholder-slate-500 focus:border-[#FF9D00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase">
                Account Type
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {ACCOUNT_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setAccountType(type)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-xs font-bold transition",
                      accountType === type
                        ? "border-[#FF9D00] bg-[#FF9D00]/15 text-[#FFB52E]"
                        : "border-[#263B55] bg-[#06152D] text-slate-300 hover:border-white/25"
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full rounded-xl border border-[#263B55] bg-[#06152D] py-2.5 pr-9 pl-9 text-sm text-white placeholder-slate-500 focus:border-[#FF9D00] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-white"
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

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Confirm Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full rounded-xl border border-[#263B55] bg-[#06152D] py-2.5 pr-3 pl-9 text-sm text-white placeholder-slate-500 focus:border-[#FF9D00] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] py-3.5 text-sm font-extrabold text-[#06152D] shadow-[0_10px_28px_rgba(255,157,0,0.3)] transition hover:brightness-105 disabled:opacity-60"
            >
              {loading ? "Creating Workspace..." : "Create CONSTIQ Account"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-sm text-slate-300">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-[#FFB52E] transition hover:text-[#FF9D00]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
