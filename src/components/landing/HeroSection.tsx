"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  HardHat,
  Layers,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { CONSTRUCTION_IMAGES } from "@/lib/constants";
import { AnimatedCounter } from "@/components/motion/MotionPrimitives";

const PARTICLES = [
  { left: "8%", top: "24%", size: 4, delay: 0, dur: 6 },
  { left: "18%", top: "68%", size: 3, delay: 1.2, dur: 7.5 },
  { left: "34%", top: "18%", size: 5, delay: 0.6, dur: 8 },
  { left: "52%", top: "76%", size: 4, delay: 1.8, dur: 6.5 },
  { left: "68%", top: "28%", size: 3, delay: 0.4, dur: 7 },
  { left: "82%", top: "62%", size: 5, delay: 2.1, dur: 8.5 },
  { left: "91%", top: "35%", size: 3, delay: 1.0, dur: 6.8 },
];

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);

  return (
    <section id="home" ref={heroRef} className="relative overflow-hidden">
      {/* FULL-WIDTH CINEMATIC HERO */}
      <div className="relative flex min-h-screen items-center pt-24 pb-20">
        {/* Parallax Construction Backdrop */}
        <motion.div
          style={{ y: bgY, scale: bgScale }}
          className="absolute inset-0 -z-20 will-change-transform"
        >
          <Image
            src={CONSTRUCTION_IMAGES.hero}
            alt="Skyline construction with tower cranes at golden hour"
            fill
            priority
            className="object-cover object-center"
          />
        </motion.div>

        {/* Secondary Moving Layer: Excavator / Crane Accent Silhouette Overlay */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#06152D]/95 via-[#06152D]/82 to-[#06152D]/58" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[#06152D] via-transparent to-[#06152D]/70" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-blueprint-grid opacity-45" />

        {/* Subtle Animated Particles */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          {PARTICLES.map((p, idx) => (
            <motion.span
              key={idx}
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
              }}
              animate={{
                y: [-14, 14, -14],
                opacity: [0.25, 0.85, 0.25],
              }}
              transition={{
                duration: p.dur,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute rounded-full bg-[#FFB52E] shadow-[0_0_12px_#FF9D00]"
            />
          ))}
        </div>

        <motion.div
          style={{ opacity: contentOpacity }}
          className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8"
        >
          {/* Left Headline & CTAs */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#FF9D00]/40 bg-[#0B1E38]/85 px-4 py-1.5 text-xs font-semibold tracking-[0.18em] text-[#FFB52E] uppercase backdrop-blur-md"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#FF9D00]" />
              Enterprise Construction Technology
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-4xl leading-[1.06] font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              BUILD SMARTER.
              <br />
              BUILD STRONGER.
              <br />
              <span className="bg-gradient-to-r from-[#FF9D00] via-[#FFB52E] to-white bg-clip-text text-transparent">
                BUILD WITH CONSTIQ.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24 }}
              className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg"
            >
              One powerful ecosystem to plan projects, control construction
              costs, manage materials and monitor every stage of your
              construction business.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.35 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <a
                href="#solutions"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-7 py-4 text-sm font-bold text-[#06152D] shadow-[0_14px_34px_rgba(255,157,0,0.35)] transition hover:scale-[1.02] hover:shadow-[0_18px_42px_rgba(255,157,0,0.5)] active:scale-[0.98]"
              >
                Explore CONSTIQ
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>

              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-[#0B1E38]/75 px-7 py-4 text-sm font-semibold text-white backdrop-blur-md transition hover:border-[#FF9D00]/70 hover:bg-[#0B1E38]"
              >
                Get Started Free
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.52, duration: 0.6 }}
              className="mt-10 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-300"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#FF9D00]" />
                Row-Level Security & Cloud Sync
              </div>
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#FF9D00]" />
                Real-Time Cost & Material Control
              </div>
              <div className="flex items-center gap-2">
                <HardHat className="h-4 w-4 text-[#FF9D00]" />
                Built for Builders, Engineers & Contractors
              </div>
            </motion.div>
          </div>

          {/* Right Floating Construction Telemetry & Visual Stack */}
          <div className="relative hidden lg:col-span-5 lg:block">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.28 }}
              className="relative rounded-3xl border border-white/15 bg-[#0B1E38]/75 p-4 shadow-[0_30px_90px_rgba(0,0,0,0.65)] backdrop-blur-xl"
            >
              <div className="relative h-72 w-full overflow-hidden rounded-2xl">
                <Image
                  src={CONSTRUCTION_IMAGES.excavator}
                  alt="Yellow excavator digging on active construction site"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06152D] via-[#06152D]/25 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF9D00] px-2.5 py-0.5 text-[11px] font-bold text-[#06152D]">
                      SITE LIVE • PHASE 02
                    </span>
                    <p className="mt-1.5 text-base font-bold text-white">
                      Apex Industrial Logistics Hub
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#FFB52E]">78%</span>
                </div>
              </div>

              {/* Floating Project Statistics */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="rounded-xl border border-white/10 bg-[#06152D]/85 p-3.5"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Budget Variance</span>
                    <TrendingUp className="h-4 w-4 text-[#FF9D00]" />
                  </div>
                  <p className="mt-1.5 text-xl font-extrabold text-white">
                    -4.2% Under
                  </p>
                  <p className="text-[11px] text-[#FFB52E]">
                    $1.42M saved across sites
                  </p>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 5, 0] }}
                  transition={{
                    duration: 5.5,
                    delay: 0.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="rounded-xl border border-white/10 bg-[#06152D]/85 p-3.5"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>On-Site Crew</span>
                    <Building2 className="h-4 w-4 text-[#FF9D00]" />
                  </div>
                  <p className="mt-1.5 text-xl font-extrabold text-white">
                    148 Active
                  </p>
                  <p className="text-[11px] text-slate-300">
                    97.4% shift attendance
                  </p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Animated Scroll Indicator */}
        <motion.a
          href="#ecosystem"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5 text-xs font-semibold tracking-[0.2em] text-slate-300 uppercase transition hover:text-[#FFB52E]"
        >
          <span>Scroll</span>
          <motion.div
            animate={{ y: [0, 7, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown className="h-5 w-5 text-[#FF9D00]" />
          </motion.div>
        </motion.a>
      </div>

      {/* BELOW HERO: TRUSTED ECOSYSTEM & ANIMATED STATISTICS */}
      <div
        id="ecosystem"
        className="relative border-y border-white/10 bg-[#0B1E38]/95 py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-bold tracking-[0.22em] text-[#FF9D00] uppercase">
                Trusted Construction Management Ecosystem
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Built for high-stakes infrastructure & commercial delivery.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-semibold text-slate-300">
              {[
                "TITAN INFRASTRUCTURES",
                "APEX TOWERS",
                "METRO CIVIL CORP",
                "VANGUARD STEELWORKS",
              ].map((firm) => (
                <span
                  key={firm}
                  className="rounded-lg border border-white/10 bg-[#06152D]/80 px-3.5 py-2 tracking-wider"
                >
                  {firm}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              {
                label: "Project Value Managed",
                value: 2.8,
                prefix: "$",
                suffix: "B+",
                decimals: 1,
              },
              {
                label: "Active Construction Sites",
                value: 640,
                prefix: "",
                suffix: "+",
                decimals: 0,
              },
              {
                label: "Cost Overrun Reduction",
                value: 28,
                prefix: "",
                suffix: "%",
                decimals: 0,
              },
              {
                label: "Workforce Shifts Logged",
                value: 185,
                prefix: "",
                suffix: "K+",
                decimals: 0,
              },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                whileHover={{ y: -4 }}
                className="rounded-2xl border border-[#263B55] bg-[#06152D]/90 p-5 shadow-lg transition hover:border-[#FF9D00]/50"
              >
                <p className="text-3xl font-extrabold text-white sm:text-4xl">
                  <span className="text-[#FF9D00]">
                    <AnimatedCounter
                      value={stat.value}
                      prefix={stat.prefix}
                      suffix={stat.suffix}
                      decimals={stat.decimals}
                    />
                  </span>
                </p>
                <p className="mt-2 text-sm font-medium text-slate-300">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
