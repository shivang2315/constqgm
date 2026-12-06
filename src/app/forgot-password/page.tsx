"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { CONSTRUCTION_IMAGES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const supabase = createClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase environment variables are not configured in .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo: `${origin}/auth/callback?next=/dashboard/settings` }
      );
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      imageSrc={CONSTRUCTION_IMAGES.skyscraper}
      imageAlt="Skyscraper construction skyline"
      headline="Recover Access to Your Command Center."
      subtext="We will send a secure password reset link directly to your registered CONSTIQ email."
    >
      <div className="rounded-3xl border border-[#263B55] bg-[#0B1E38]/90 p-7 shadow-2xl sm:p-9">
        <h2 className="text-2xl font-extrabold text-white">Reset Password</h2>
        <p className="mt-1.5 text-sm text-slate-300">
          Enter the email associated with your CONSTIQ account.
        </p>

        {sent ? (
          <div className="mt-6 rounded-2xl border border-[#FF9D00]/40 bg-[#06152D] p-5 text-center">
            <CheckCircle2 className="mx-auto h-9 w-9 text-[#FF9D00]" />
            <p className="mt-3 text-sm font-semibold text-white">
              Reset link dispatched to {email}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Follow the email instructions to set a new password.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {errorMsg && (
              <div className="rounded-xl border border-red-500/45 bg-red-500/10 p-3 text-xs text-red-200">
                {errorMsg}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase">
                Registered Email
              </label>
              <div className="relative mt-2">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="director@company.com"
                  className="w-full rounded-xl border border-[#263B55] bg-[#06152D] py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-[#FF9D00] focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] py-3 text-sm font-extrabold text-[#06152D]"
            >
              {loading ? "Sending Link..." : "Send Password Reset Link"}
            </button>
          </form>
        )}

        <Link
          href="/login"
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFB52E] hover:text-[#FF9D00]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Login
        </Link>
      </div>
    </AuthShell>
  );
}
