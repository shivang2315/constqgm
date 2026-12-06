"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calculator,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  FileSpreadsheet,
  HardHat,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import { CONSTRUCTION_IMAGES } from "@/lib/constants";
import {
  calculateConstructionEstimate,
  DEFAULT_ASSUMPTIONS_BY_QUALITY,
  RECOMMENDED_COST_PER_SQFT,
  type EstimatorInputs,
} from "@/lib/estimator";
import { formatCurrency, cn } from "@/lib/utils";
import { ConstiqLogo } from "@/components/brand/ConstiqLogo";
import { RevealSection } from "@/components/motion/MotionPrimitives";

const SHOWCASE_PROJECTS = [
  {
    name: "Meridian Skyline Tower",
    location: "Chicago, IL",
    progress: 78,
    budget: "$48.5M",
    status: "In Progress",
    eta: "Nov 2027",
    image: CONSTRUCTION_IMAGES.skyscraper,
  },
  {
    name: "Nuremberg Central Depot",
    location: "Munich Corridor",
    progress: 64,
    budget: "$19.2M",
    status: "In Progress",
    eta: "Aug 2027",
    image: CONSTRUCTION_IMAGES.towerCrane,
  },
  {
    name: "Westgate Civil Interchange",
    location: "Austin, TX",
    progress: 92,
    budget: "$12.8M",
    status: "Near Handover",
    eta: "Feb 2027",
    image: CONSTRUCTION_IMAGES.jcb,
  },
  {
    name: "Chenab Steel Span Viaduct",
    location: "Highland Sector",
    progress: 51,
    budget: "$64.0M",
    status: "Structural Phase",
    eta: "Apr 2028",
    image: CONSTRUCTION_IMAGES.aerial,
  },
];

const MATERIAL_SHOWCASE = [
  {
    name: "Cement",
    grade: "OPC 53 / PPC Structural",
    stock: "4,850 Bags",
    status: "Healthy Stock",
    image: CONSTRUCTION_IMAGES.cement,
  },
  {
    name: "Sand",
    grade: "Washed M-Sand & River",
    stock: "18,400 cu.ft",
    status: "In Transit",
    image: CONSTRUCTION_IMAGES.sand,
  },
  {
    name: "Steel",
    grade: "Fe-550D TMT Rebar",
    stock: "142 Metric Tons",
    status: "Healthy Stock",
    image: CONSTRUCTION_IMAGES.steel,
  },
  {
    name: "Bricks",
    grade: "Kiln Clay & Fly-Ash",
    stock: "95,000 Units",
    status: "Reorder Alert",
    image: CONSTRUCTION_IMAGES.bricks,
  },
  {
    name: "Aggregates",
    grade: "20mm Crushed Basalt",
    stock: "12,200 cu.ft",
    status: "Healthy Stock",
    image: CONSTRUCTION_IMAGES.concrete,
  },
  {
    name: "Electrical Equipment",
    grade: "HV Panels & Conduits",
    stock: "310 Assemblies",
    status: "Verified QA",
    image: CONSTRUCTION_IMAGES.electrical,
  },
];

const ANALYTICS_SPEND = [
  { month: "Jul", planned: 420, actual: 395 },
  { month: "Aug", planned: 510, actual: 488 },
  { month: "Sep", planned: 640, actual: 615 },
  { month: "Oct", planned: 730, actual: 690 },
  { month: "Nov", planned: 810, actual: 785 },
  { month: "Dec", planned: 920, actual: 868 },
];

const ANALYTICS_PROGRESS = [
  { phase: "Excavation", completion: 100 },
  { phase: "Foundation", completion: 94 },
  { phase: "Steel Frame", completion: 78 },
  { phase: "MEP Rough-in", completion: 56 },
  { phase: "Facade", completion: 42 },
];

const TIMELINE_STEPS = [
  {
    step: "01",
    title: "Initialize Your Portfolio & Sites",
    desc: "Configure your company workspace, set project budgets, client details, locations, and upload site visuals in under two minutes.",
    metric: "Multi-site RLS isolation",
  },
  {
    step: "02",
    title: "Run Cost & Material Estimations",
    desc: "Model built-up square footage, floor counts, material quality tiers, and customize unit rates with exportable PDF breakdowns.",
    metric: "Instant quantity telemetry",
  },
  {
    step: "03",
    title: "Track Inventory, Crew & Expenses",
    desc: "Monitor cement, steel, sand, bricks, daily workforce attendance, and project-wise expenses against live budget thresholds.",
    metric: "Zero blind cost overruns",
  },
  {
    step: "04",
    title: "Issue Branded Client Quotations",
    desc: "Generate itemized CONSTIQ client quotations with taxes, discounts, and labour allocations ready for PDF sign-off.",
    metric: "Boardroom-grade PDF output",
  },
];

const FAQS = [
  {
    q: "How does CONSTIQ keep my company and project data secure?",
    a: "CONSTIQ uses Supabase authentication and PostgreSQL Row Level Security (RLS). Every project, material ledger, expense, estimate, and quotation is strictly scoped to your authenticated account.",
  },
  {
    q: "Are the Construction Cost Estimator outputs engineering-certified?",
    a: "No. All material quantities (cement bags, sand volume, steel tonnage, brick count) and cost projections are clearly marked as indicative planning estimates. Always consult a licensed structural engineer before final procurement.",
  },
  {
    q: "Can I export professional PDF quotations and cost estimates?",
    a: "Yes. Both the Construction Cost Estimator and Quotation Generator produce branded CONSTIQ PDF documents with line-item tables, tax/discount summaries, and company headers.",
  },
  {
    q: "Does CONSTIQ work smoothly on construction site tablets and mobile phones?",
    a: "Yes. Every dashboard view, chart, modal, and navigation drawer is built responsive-first for desktop command centers, site tablets, and mobile field engineers.",
  },
];

export function LandingSections() {
  // Interactive Cost Estimator Preview State
  const [area, setArea] = useState(3200);
  const [floors, setFloors] = useState(3);
  const [quality, setQuality] =
    useState<EstimatorInputs["materialQuality"]>("Premium");
  const [type, setType] =
    useState<EstimatorInputs["constructionType"]>("Commercial");

  const previewResult = useMemo(() => {
    const rate = RECOMMENDED_COST_PER_SQFT[type][quality];
    return calculateConstructionEstimate({
      projectName: "Landing Preview",
      location: "Metropolitan Zone",
      plotArea: Math.round(area * 1.25),
      constructionArea: area,
      floors,
      constructionType: type,
      materialQuality: quality,
      costPerSqft: rate,
      assumptions: DEFAULT_ASSUMPTIONS_BY_QUALITY[quality],
    });
  }, [area, floors, quality, type]);

  const [activeStep, setActiveStep] = useState(0);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="relative">
      {/* A. PROJECT MANAGEMENT */}
      <section id="solutions" className="relative py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold tracking-[0.22em] text-[#FF9D00] uppercase">
                01 / Project Management
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Command Every Construction Site in Real Time
              </h2>
              <p className="mt-3 max-w-2xl text-slate-300">
                Track structural milestones, live budget consumption, client
                schedules, and field photos across every active development.
              </p>
            </div>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-[#FF9D00]/45 bg-[#0B1E38] px-5 py-3 text-sm font-semibold text-[#FFB52E] transition hover:bg-[#FF9D00] hover:text-[#06152D]"
            >
              Launch Project Hub
              <ArrowRight className="h-4 w-4" />
            </Link>
          </RevealSection>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {SHOWCASE_PROJECTS.map((proj, i) => (
              <motion.div
                key={proj.name}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: i * 0.08 }}
                whileHover={{ y: -8 }}
                className="group overflow-hidden rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 shadow-xl transition-colors hover:border-[#FF9D00]/60"
              >
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={proj.image}
                    alt={proj.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E38] via-[#06152D]/35 to-transparent" />
                  <span className="absolute top-3 right-3 rounded-full border border-[#FF9D00]/40 bg-[#06152D]/85 px-3 py-1 text-[11px] font-bold text-[#FFB52E] backdrop-blur-md">
                    {proj.status}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-white transition group-hover:text-[#FFB52E]">
                    {proj.name}
                  </h3>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-[#FF9D00]" />
                    {proj.location}
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Completion</span>
                      <span className="font-bold text-[#FFB52E]">
                        {proj.progress}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#06152D]">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${proj.progress}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.2 + i * 0.1 }}
                        className="h-full rounded-full bg-gradient-to-r from-[#FF9D00] to-[#FFB52E]"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                    <div>
                      <span className="block text-slate-400">Budget</span>
                      <span className="font-bold text-white">{proj.budget}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-slate-400">Est. Handover</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-200">
                        <Calendar className="h-3.5 w-3.5 text-[#FF9D00]" />
                        {proj.eta}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* B. COST ESTIMATION PREVIEW */}
      <section className="relative border-y border-white/10 bg-[#0B1E38]/65 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <RevealSection className="lg:col-span-5">
              <span className="text-xs font-bold tracking-[0.22em] text-[#FF9D00] uppercase">
                02 / Cost Estimation
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
                Interactive Construction Cost & Material Calculator
              </h2>
              <p className="mt-4 text-slate-300">
                Simulate structural budgets before breaking ground. Adjust
                built-up area, floor count, building class, and finish quality
                to see immediate cost allocation.
              </p>

              <div className="mt-8 space-y-5 rounded-2xl border border-[#263B55] bg-[#06152D]/90 p-6">
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-300">
                      Area per Floor
                    </span>
                    <span className="font-bold text-[#FFB52E]">
                      {area.toLocaleString()} sq.ft
                    </span>
                  </div>
                  <input
                    type="range"
                    min={800}
                    max={15000}
                    step={100}
                    value={area}
                    onChange={(e) => setArea(Number(e.target.value))}
                    className="mt-2 h-2 w-full cursor-pointer accent-[#FF9D00]"
                    aria-label="Area per floor in square feet"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-300">
                      Number of Floors
                    </span>
                    <span className="font-bold text-[#FFB52E]">
                      {floors} Floors
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={25}
                    value={floors}
                    onChange={(e) => setFloors(Number(e.target.value))}
                    className="mt-2 h-2 w-full cursor-pointer accent-[#FF9D00]"
                    aria-label="Number of floors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-400">
                      Building Type
                    </label>
                    <select
                      value={type}
                      onChange={(e) =>
                        setType(
                          e.target.value as EstimatorInputs["constructionType"]
                        )
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#0B1E38] px-3 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
                    >
                      <option value="Residential">Residential</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Industrial">Industrial</option>
                      <option value="Mixed-Use">Mixed-Use</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-400">
                      Material Grade
                    </label>
                    <select
                      value={quality}
                      onChange={(e) =>
                        setQuality(
                          e.target.value as EstimatorInputs["materialQuality"]
                        )
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#0B1E38] px-3 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
                    >
                      <option value="Standard">Standard</option>
                      <option value="Premium">Premium</option>
                      <option value="Luxury">Luxury</option>
                    </select>
                  </div>
                </div>
              </div>
            </RevealSection>

            <RevealSection delay={0.12} className="lg:col-span-7">
              <div className="rounded-3xl border border-[#263B55] bg-[#06152D]/95 p-6 shadow-2xl sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      Total Estimated Construction Cost
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-[#FF9D00] sm:text-4xl">
                      {formatCurrency(previewResult.totalEstimatedCost)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#0B1E38] px-4 py-2.5 text-right">
                    <span className="block text-[11px] text-slate-400">
                      Total Built-up Area
                    </span>
                    <span className="text-base font-bold text-white">
                      {previewResult.totalBuiltUpArea.toLocaleString()} sq.ft
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid items-center gap-6 md:grid-cols-2">
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={previewResult.breakdown}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={56}
                          outerRadius={84}
                          paddingAngle={4}
                        >
                          {previewResult.breakdown.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(v) => formatCurrency(Number(v ?? 0))}
                          contentStyle={{
                            backgroundColor: "#0B1E38",
                            borderColor: "#263B55",
                            borderRadius: "12px",
                            color: "#fff",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {
                        label: "Cement (Indicative)",
                        val: `${previewResult.cementBags.toLocaleString()} bags`,
                      },
                      {
                        label: "Sand (Indicative)",
                        val: `${previewResult.sandCft.toLocaleString()} cu.ft`,
                      },
                      {
                        label: "Steel (Indicative)",
                        val: `${previewResult.steelKg.toLocaleString()} kg`,
                      },
                      {
                        label: "Bricks (Indicative)",
                        val: `${previewResult.bricksCount.toLocaleString()} pcs`,
                      },
                    ].map((m) => (
                      <div
                        key={m.label}
                        className="rounded-xl border border-white/10 bg-[#0B1E38]/80 p-3"
                      >
                        <span className="block text-[11px] text-slate-400">
                          {m.label}
                        </span>
                        <span className="mt-1 block text-sm font-bold text-white">
                          {m.val}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-[#FF9D00]/25 bg-[#FF9D00]/10 p-4 sm:flex-row sm:items-center">
                  <p className="text-xs text-amber-100">
                    Indicative planning estimate only — not an
                    engineering-certified structural specification.
                  </p>
                  <Link
                    href="/signup"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#FF9D00] px-4 py-2 text-xs font-bold text-[#06152D] transition hover:bg-[#FFB52E]"
                  >
                    Open Full Estimator
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* C. MATERIAL MANAGEMENT */}
      <section className="relative py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center">
            <span className="text-xs font-bold tracking-[0.22em] text-[#FF9D00] uppercase">
              03 / Material Management
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              Precision Supply & Inventory Control
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-300">
              Monitor site stock levels, supplier deliveries, unit pricing, and
              automated low-stock thresholds across every material class.
            </p>
          </RevealSection>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MATERIAL_SHOWCASE.map((mat, idx) => (
              <motion.div
                key={mat.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                className="group relative overflow-hidden rounded-2xl border border-[#263B55] bg-[#0B1E38]"
              >
                <div className="relative h-52 overflow-hidden">
                  <Image
                    src={mat.image}
                    alt={mat.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06152D] via-[#06152D]/45 to-transparent" />
                  <span
                    className={cn(
                      "absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-bold backdrop-blur-md",
                      mat.status === "Reorder Alert"
                        ? "bg-[#FF9D00] text-[#06152D]"
                        : "border border-white/20 bg-[#06152D]/85 text-white"
                    )}
                  >
                    {mat.status}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-lg font-bold text-white">{mat.name}</h3>
                    <span className="text-sm font-bold text-[#FFB52E]">
                      {mat.stock}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{mat.grade}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* D. WORKFORCE MANAGEMENT */}
      <section className="relative border-y border-white/10 bg-[#0B1E38]/70 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <RevealSection className="lg:col-span-6">
            <div className="relative grid grid-cols-2 gap-4">
              <div className="relative h-72 overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
                <Image
                  src={CONSTRUCTION_IMAGES.workers}
                  alt="Construction engineer wearing safety helmet on site"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06152D]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <p className="text-xs font-bold text-[#FFB52E]">
                    SITE SAFETY & CREW
                  </p>
                  <p className="text-sm font-semibold text-white">
                    Verified Shift Logs
                  </p>
                </div>
              </div>
              <div className="relative mt-8 h-72 overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
                <Image
                  src={CONSTRUCTION_IMAGES.concrete}
                  alt="Concrete foundation preparation and rebar reinforcement"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06152D]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <p className="text-xs font-bold text-[#FFB52E]">
                    DAILY PAYROLL
                  </p>
                  <p className="text-sm font-semibold text-white">
                    Automated Wage Ledger
                  </p>
                </div>
              </div>
            </div>
          </RevealSection>

          <RevealSection delay={0.12} className="lg:col-span-6">
            <span className="text-xs font-bold tracking-[0.22em] text-[#FF9D00] uppercase">
              04 / Workforce Management
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              Orchestrate Field Engineers, Operators & Trades
            </h2>
            <p className="mt-4 text-slate-300">
              Assign specialized crews across active sites, log shift attendance
              in seconds, and calculate daily labour expenses with zero
              spreadsheet friction.
            </p>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: HardHat,
                  title: "Role & Trade Profiles",
                  desc: "Site engineers, crane operators, masons, welders & supervisors.",
                },
                {
                  icon: Clock,
                  title: "Live Attendance Logs",
                  desc: "Present, half-day, and leave tracking linked to payroll.",
                },
                {
                  icon: Users,
                  title: "Project Crew Allocation",
                  desc: "Reassign crews dynamically as phases ramp up.",
                },
                {
                  icon: Calculator,
                  title: "Labour Cost Analytics",
                  desc: "Automatic daily wage rollups per project budget.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#263B55] bg-[#06152D]/85 p-4"
                >
                  <item.icon className="h-5 w-5 text-[#FF9D00]" />
                  <h3 className="mt-2.5 text-sm font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </RevealSection>
        </div>
      </section>

      {/* E. ANALYTICS */}
      <section id="features" className="relative py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold tracking-[0.22em] text-[#FF9D00] uppercase">
                05 / Executive Analytics
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
                Budget Variance & Structural Velocity at a Glance
              </h2>
            </div>
            <p className="max-w-md text-sm text-slate-300">
              Real-time Recharts telemetry transforms site expenses and phase
              completion into decisive executive insights.
            </p>
          </RevealSection>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <RevealSection className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">
                    Planned vs. Actual Monthly Spend ($K)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Portfolio-wide capital discipline
                  </p>
                </div>
                <span className="rounded-lg bg-[#FF9D00]/15 px-3 py-1 text-xs font-bold text-[#FFB52E]">
                  -5.6% Below Cap
                </span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ANALYTICS_SPEND}>
                    <defs>
                      <linearGradient id="landOrange" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF9D00" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#FF9D00" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                    <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} />
                    <YAxis stroke="#94A3B8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#06152D",
                        borderColor: "#263B55",
                        borderRadius: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="planned"
                      stroke="#64748B"
                      fillOpacity={0.15}
                      fill="#64748B"
                      name="Planned ($K)"
                    />
                    <Area
                      type="monotone"
                      dataKey="actual"
                      stroke="#FF9D00"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#landOrange)"
                      name="Actual ($K)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </RevealSection>

            <RevealSection
              delay={0.12}
              className="rounded-2xl border border-[#263B55] bg-[#0B1E38]/90 p-6 lg:col-span-5"
            >
              <div className="mb-4">
                <h3 className="text-base font-bold text-white">
                  Milestone Velocity (%)
                </h3>
                <p className="text-xs text-slate-400">
                  Phase completion across active builds
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ANALYTICS_PROGRESS} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#263B55" />
                    <XAxis type="number" domain={[0, 100]} stroke="#94A3B8" fontSize={12} />
                    <YAxis
                      type="category"
                      dataKey="phase"
                      width={90}
                      stroke="#CBD5E1"
                      fontSize={12}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#06152D",
                        borderColor: "#263B55",
                        borderRadius: "12px",
                      }}
                    />
                    <Bar
                      dataKey="completion"
                      fill="#FF9D00"
                      radius={[0, 6, 6, 0]}
                      name="Completion %"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* F. WHY CONSTIQ */}
      <section className="relative border-t border-white/10 bg-[#0B1E38]/55 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center">
            <span className="text-xs font-bold tracking-[0.22em] text-[#FF9D00] uppercase">
              06 / Why CONSTIQ
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              Engineered for Serious Construction Operators
            </h2>
          </RevealSection>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Building2,
                title: "Unified Site Command",
                desc: "Every blueprint milestone, site photo, client record, and activity log synchronized in one command center.",
              },
              {
                icon: Calculator,
                title: "Transparent Cost Modeling",
                desc: "Customizable square-foot estimators and budget-vs-actual variance charts eliminate surprise overruns.",
              },
              {
                icon: Package,
                title: "Zero Stockout Procurement",
                desc: "Live inventory quantities, supplier contacts, and automated low-stock alerts keep concrete pours on schedule.",
              },
              {
                icon: FileSpreadsheet,
                title: "Boardroom PDF Quotations",
                desc: "Create itemized customer quotes with taxes, discounts, and CONSTIQ PDF exports in seconds.",
              },
              {
                icon: BarChart3,
                title: "Interactive Financial Telemetry",
                desc: "Slice expenses by project, vendor, category, and month with animated analytics.",
              },
              {
                icon: ShieldCheck,
                title: "Isolated Multi-Tenant Security",
                desc: "Powered by Supabase Auth and PostgreSQL Row Level Security so your company bids stay private.",
              },
            ].map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ y: -6 }}
                className="group rounded-2xl border border-[#263B55] bg-[#06152D]/90 p-6 transition hover:border-[#FF9D00]/60"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF9D00]/15 text-[#FF9D00] transition group-hover:scale-110 group-hover:bg-[#FF9D00] group-hover:text-[#06152D]">
                  <card.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {card.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* G. HOW IT WORKS — INTERACTIVE TIMELINE */}
      <section id="resources" className="relative py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center">
            <span className="text-xs font-bold tracking-[0.22em] text-[#FF9D00] uppercase">
              07 / How It Works
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              From Blueprint to Handover in Four Steps
            </h2>
          </RevealSection>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              {TIMELINE_STEPS.map((item, idx) => {
                const isActive = activeStep === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={cn(
                      "w-full rounded-2xl border p-5 text-left transition-all",
                      isActive
                        ? "border-[#FF9D00] bg-[#0B1E38] shadow-[0_12px_32px_rgba(255,157,0,0.16)]"
                        : "border-[#263B55] bg-[#06152D]/70 hover:border-white/25"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-lg text-xs font-extrabold",
                            isActive
                              ? "bg-[#FF9D00] text-[#06152D]"
                              : "bg-[#263B55] text-slate-200"
                          )}
                        >
                          {item.step}
                        </span>
                        <h3 className="text-base font-bold text-white">
                          {item.title}
                        </h3>
                      </div>
                      <span className="text-[11px] font-semibold text-[#FFB52E]">
                        {item.metric}
                      </span>
                    </div>
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 pl-12 text-sm text-slate-300"
                        >
                          {item.desc}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-[#263B55] bg-[#0B1E38] p-4 lg:col-span-6">
              <div className="relative h-80 w-full overflow-hidden rounded-2xl sm:h-96">
                <Image
                  src={
                    [
                      CONSTRUCTION_IMAGES.architecture,
                      CONSTRUCTION_IMAGES.towerCrane,
                      CONSTRUCTION_IMAGES.excavator,
                      CONSTRUCTION_IMAGES.skyscraper,
                    ][activeStep]
                  }
                  alt={TIMELINE_STEPS[activeStep].title}
                  fill
                  className="object-cover transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06152D] via-[#06152D]/40 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF9D00] px-3 py-1 text-xs font-bold text-[#06152D]">
                    <Wrench className="h-3.5 w-3.5" />
                    STEP {TIMELINE_STEPS[activeStep].step}
                  </span>
                  <h3 className="mt-2 text-2xl font-bold text-white">
                    {TIMELINE_STEPS[activeStep].title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-200">
                    {TIMELINE_STEPS[activeStep].desc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* H. PRICING */}
      <section className="relative border-y border-white/10 bg-[#0B1E38]/65 py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center">
            <span className="text-xs font-bold tracking-[0.22em] text-[#FF9D00] uppercase">
              08 / Pricing
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              Built to Scale From Solo Contractors to Mega-Firms
            </h2>

            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#263B55] bg-[#06152D] p-1.5">
              <button
                type="button"
                onClick={() => setAnnualBilling(false)}
                className={cn(
                  "rounded-lg px-4 py-2 text-xs font-bold transition",
                  !annualBilling
                    ? "bg-[#FF9D00] text-[#06152D]"
                    : "text-slate-300 hover:text-white"
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnualBilling(true)}
                className={cn(
                  "rounded-lg px-4 py-2 text-xs font-bold transition",
                  annualBilling
                    ? "bg-[#FF9D00] text-[#06152D]"
                    : "text-slate-300 hover:text-white"
                )}
              >
                Annual (Save 20%)
              </button>
            </div>
          </RevealSection>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {/* Free Plan */}
            <motion.div
              whileHover={{ y: -6 }}
              className="flex flex-col justify-between rounded-3xl border border-[#263B55] bg-[#06152D]/90 p-8"
            >
              <div>
                <h3 className="text-xl font-bold text-white">
                  CONSTIQ Starter (Free)
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Ideal for independent contractors & boutique builders.
                </p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-white">$0</span>
                  <span className="text-sm text-slate-400">/ forever</span>
                </div>
                <ul className="mt-7 space-y-3 text-sm text-slate-200">
                  {[
                    "Up to 3 active construction projects",
                    "Construction Cost Estimator & PDF exports",
                    "Material inventory & low-stock alerts",
                    "Workforce directory & daily wage ledger",
                    "Supabase encrypted cloud storage",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-[#FF9D00]" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/signup"
                className="mt-8 block rounded-xl border border-white/20 py-3.5 text-center text-sm font-bold text-white transition hover:border-[#FF9D00] hover:bg-white/5"
              >
                Get Started Free
              </Link>
            </motion.div>

            {/* Premium Plan */}
            <motion.div
              whileHover={{ y: -6 }}
              className="relative flex flex-col justify-between rounded-3xl border-2 border-[#FF9D00] bg-gradient-to-b from-[#0B1E38] to-[#06152D] p-8 shadow-[0_24px_60px_rgba(255,157,0,0.18)]"
            >
              <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-3.5 py-1 text-xs font-extrabold text-[#06152D]">
                <Sparkles className="h-3.5 w-3.5" />
                MOST POPULAR
              </span>
              <div>
                <h3 className="text-xl font-bold text-white">
                  CONSTIQ Enterprise Premium
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Full command for multi-site builders, engineers & developers.
                </p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-[#FFB52E]">
                    {annualBilling ? "$79" : "$99"}
                  </span>
                  <span className="text-sm text-slate-300">
                    / month {annualBilling ? "(billed annually)" : ""}
                  </span>
                </div>
                <ul className="mt-7 space-y-3 text-sm text-slate-100">
                  {[
                    "Unlimited projects, phases & site photo galleries",
                    "Custom Cost Estimator assumptions & rate tables",
                    "Unlimited branded CONSTIQ PDF quotations",
                    "Budget-vs-Actual expense analytics & reports",
                    "Multi-project workforce attendance & payroll",
                    "Priority onboarding & dedicated support",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 shrink-0 text-[#FF9D00]" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/signup"
                className="mt-8 block rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] py-3.5 text-center text-sm font-extrabold text-[#06152D] shadow-lg transition hover:brightness-105"
              >
                Start Premium Workspace
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* I. FAQ */}
      <section className="relative py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <RevealSection className="text-center">
            <span className="text-xs font-bold tracking-[0.22em] text-[#FF9D00] uppercase">
              09 / Frequently Asked Questions
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              Clear Answers Before You Break Ground
            </h2>
          </RevealSection>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-[#263B55] bg-[#0B1E38]/85"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="text-base font-bold text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-5 w-5 shrink-0 text-[#FF9D00] transition-transform duration-300",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-white/10 px-6 py-4 text-sm leading-relaxed text-slate-300">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* J. FOOTER */}
      <footer
        id="about"
        className="border-t border-white/10 bg-[#040E1F] pt-16 pb-10"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <ConstiqLogo size="md" showTagline />
              <p className="mt-4 text-sm leading-relaxed text-slate-400">
                International construction management technology empowering
                contractors, builders, and civil engineers to build beyond
                limits.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold tracking-[0.2em] text-[#FF9D00] uppercase">
                Platform
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li>
                  <a href="#solutions" className="hover:text-[#FFB52E]">
                    Project Management
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-[#FFB52E]">
                    Cost Estimator & Analytics
                  </a>
                </li>
                <li>
                  <a href="#resources" className="hover:text-[#FFB52E]">
                    How CONSTIQ Works
                  </a>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-[#FFB52E]">
                    Command Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold tracking-[0.2em] text-[#FF9D00] uppercase">
                Account
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link href="/login" className="hover:text-[#FFB52E]">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/signup" className="hover:text-[#FFB52E]">
                    Create Free Account
                  </Link>
                </li>
                <li>
                  <Link href="/forgot-password" className="hover:text-[#FFB52E]">
                    Password Recovery
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold tracking-[0.2em] text-[#FF9D00] uppercase">
                Contact & Social
              </h4>
              <ul className="mt-4 space-y-3 text-sm text-slate-300">
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#FF9D00]" />
                  enterprise@constiq.io
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#FF9D00]" />
                  +1 (312) 555-0194
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#FF9D00]" />
                  Chicago • London • Singapore
                </li>
              </ul>
              <div className="mt-4 flex gap-3">
                {["LinkedIn", "X", "YouTube"].map((social) => (
                  <a
                    key={social}
                    href="#home"
                    className="rounded-lg border border-white/10 bg-[#0B1E38] px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-[#FF9D00] hover:text-[#FFB52E]"
                  >
                    {social}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
            <p>© {new Date().getFullYear()} CONSTIQ Technologies. All rights reserved.</p>
            <p className="font-semibold tracking-wider text-slate-400">
              BUILD BEYOND LIMITS
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
