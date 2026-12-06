"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { ConstiqLogo } from "@/components/brand/ConstiqLogo";

interface AuthShellProps {
  imageSrc: string;
  imageAlt: string;
  headline: string;
  subtext: string;
  children: React.ReactNode;
}

export function AuthShell({
  imageSrc,
  imageAlt,
  headline,
  subtext,
  children,
}: AuthShellProps) {
  return (
    <div className="grid min-h-screen bg-[#06152D] lg:grid-cols-12">
      {/* LEFT CINEMATIC PANEL */}
      <div className="relative hidden overflow-hidden lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <motion.div
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            className="object-cover"
          />
        </motion.div>

        {/* Dark navy overlay & moving gradient glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#06152D]/94 via-[#0B1E38]/82 to-[#06152D]/88" />
        <div className="absolute inset-0 bg-blueprint-grid opacity-40" />
        <motion.div
          animate={{ opacity: [0.2, 0.38, 0.2], y: [-12, 12, -12] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-[#FF9D00]/20 blur-[120px]"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/">
            <ConstiqLogo size="md" showTagline />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#06152D]/65 px-3.5 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-[#FF9D00]/60 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative z-10 max-w-xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FF9D00]/40 bg-[#0B1E38]/80 px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] text-[#FFB52E] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            CONSTIQ Command Ecosystem
          </span>
          <h1 className="mt-5 text-4xl leading-tight font-extrabold tracking-tight text-white xl:text-5xl">
            {headline}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            {subtext}
          </p>
        </motion.div>

        <div className="relative z-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
          {[
            { label: "Security", val: "Supabase RLS" },
            { label: "Cost Control", val: "Real-Time" },
            { label: "Exports", val: "Branded PDFs" },
          ].map((b) => (
            <div key={b.label}>
              <p className="text-xs text-slate-400">{b.label}</p>
              <p className="mt-0.5 text-sm font-bold text-[#FFB52E]">{b.val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT FORM PANEL */}
      <div className="relative flex flex-col justify-center px-5 py-10 sm:px-10 lg:col-span-6 lg:px-14">
        <div className="mb-8 flex items-center justify-between lg:hidden">
          <Link href="/">
            <ConstiqLogo size="sm" showTagline />
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold text-slate-300 hover:text-[#FFB52E]"
          >
            Home
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="mx-auto w-full max-w-md"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
