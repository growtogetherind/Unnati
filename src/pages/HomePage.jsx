import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart2,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Crown,
  FileText,
  GraduationCap,
  MessageSquare,
  MessageSquareCode,
  Play,
  ShieldCheck,
  Star,
  Target,
  TrendingUp,
  Users,
  Video,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PageTransition } from '@/components/PageTransition';
import {
  CompassIllustration,
  InterviewChairIllustration,
  LaptopIllustration,
  ResumeIllustration,
  RocketIllustration,
  TrophyIllustration,
} from '@/components/ServiceIllustrations';
import { getPublicServices } from '@/services/adminService';
import {
  FAQS,
  PRICING_PLANS,
  SEED_CONSULTANTS,
  SERVICE_CATEGORIES,
  TESTIMONIALS,
} from '@/utils/constants';
import { formatINR } from '@/lib/utils';

const SERVICE_ILLUSTRATIONS = {
  'career-guidance': CompassIllustration,
  'mock-interview': LaptopIllustration,
  'resume-review': ResumeIllustration,
  'placement-prep': RocketIllustration,
};

export default function HomePage() {
  const [services, setServices] = useState(SERVICE_CATEGORIES);
  const [openFaq, setOpenFaq] = useState(0);
  const [demoOpen, setDemoOpen] = useState(false);

  useEffect(() => {
    getPublicServices().then((list) => {
      if (list?.length) setServices(list);
    });
  }, []);

  return (
    <PageTransition>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-white pt-6 pb-0 lg:pt-10">
        {/* Soft Lavender Ambient Glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-[460px] w-[460px] rounded-full bg-violet-200/35 blur-3xl" />
        <div className="pointer-events-none absolute top-0 -right-24 h-[480px] w-[480px] rounded-full bg-indigo-200/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/2 h-[380px] w-[480px] -translate-x-1/2 rounded-full bg-violet-200/45 blur-3xl" />

        <div className="container relative">
          {/* Wide Curved Orbit Arc behind text/portrait */}
          <svg
            className="pointer-events-none absolute inset-x-0 top-24 hidden h-[360px] w-full lg:block"
            viewBox="0 0 1200 360"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 110 40 C 10 250, 1190 250, 1090 40"
              stroke="url(#orbitGrad)"
              strokeWidth="1.4"
            />
            <defs>
              <linearGradient
                id="orbitGrad"
                x1="100"
                y1="40"
                x2="1100"
                y2="40"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#c4b5fd" stopOpacity="0.45" />
                <stop offset="0.5" stopColor="#7c3aed" stopOpacity="0.7" />
                <stop offset="1" stopColor="#c4b5fd" stopOpacity="0.45" />
              </linearGradient>
            </defs>
          </svg>

          {/* Top Centered Editorial Typography */}
          <div className="relative z-20 mx-auto max-w-3xl text-center">
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="font-serif text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl lg:text-[4.5rem] leading-[1.06]"
            >
              Plan. Learn.{' '}
              <span className="relative inline-block italic text-violet-600">
                Grow.
                <svg
                  className="absolute -top-3 -right-4 h-5 w-5 text-violet-600 sm:-top-4 sm:-right-6 sm:h-7 sm:w-7"
                  viewBox="0 0 32 32"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 22L12 10M16 20L24 12M20 26L29 22"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </motion.h1>

            <p className="mt-1.5 font-serif text-2xl italic font-semibold text-slate-900 sm:text-3xl lg:text-[2.25rem]">
              Your Career, Our Mission.
            </p>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
              Get expert career guidance, personalised learning paths, and step closer to your dream
              career.
            </p>

            <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Link to="/book" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full rounded-full bg-violet-600 px-7 text-white shadow-lg shadow-violet-600/25 hover:bg-violet-700 sm:w-auto"
                >
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 sm:w-auto"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-950 text-white shadow-sm">
                  <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                </span>
                Watch Demo
              </button>
            </div>
          </div>

          {/* 4 Orbiting Glass Cards flanking the Hero (Desktop positioned, Mobile 2x2 compact grid) */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 lg:mt-0 lg:block">
            {/* Top Left: Career Growth */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: [0, -7, 0] }}
              transition={{
                opacity: { duration: 0.4, delay: 0.1 },
                y: { repeat: Infinity, duration: 4.2, ease: 'easeInOut' },
              }}
              whileHover={{ scale: 1.04 }}
              className="z-20 rounded-2xl border border-white/95 bg-white/90 p-3 sm:p-4 shadow-xl shadow-indigo-950/5 backdrop-blur-md lg:absolute lg:left-6 lg:top-24 lg:w-52 lg:-rotate-3"
            >
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <h3 className="mt-2 text-xs sm:text-sm font-bold text-slate-900">Career Growth</h3>
              <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 leading-snug">
                Get personalised career roadmap.
              </p>
            </motion.div>

            {/* Bottom Left: Skill Development */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: [0, 7, 0] }}
              transition={{
                opacity: { duration: 0.4, delay: 0.2 },
                y: { repeat: Infinity, duration: 4.8, ease: 'easeInOut', delay: 0.4 },
              }}
              whileHover={{ scale: 1.04 }}
              className="z-20 rounded-2xl border border-white/95 bg-white/90 p-3 sm:p-4 shadow-xl shadow-indigo-950/5 backdrop-blur-md lg:absolute lg:left-40 lg:bottom-24 lg:w-52 lg:rotate-2"
            >
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                <GraduationCap className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <h3 className="mt-2 text-xs sm:text-sm font-bold text-slate-900">Skill Development</h3>
              <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 leading-snug">
                Build in-demand skills for the future.
              </p>
            </motion.div>

            {/* Top Right: Expert Mentorship */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: [0, -6, 0] }}
              transition={{
                opacity: { duration: 0.4, delay: 0.15 },
                y: { repeat: Infinity, duration: 4.5, ease: 'easeInOut', delay: 0.2 },
              }}
              whileHover={{ scale: 1.04 }}
              className="z-20 rounded-2xl border border-white/95 bg-white/90 p-3 sm:p-4 shadow-xl shadow-indigo-950/5 backdrop-blur-md lg:absolute lg:right-6 lg:top-32 lg:w-52 lg:rotate-3"
            >
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                <Briefcase className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <h3 className="mt-2 text-xs sm:text-sm font-bold text-slate-900">Expert Mentorship</h3>
              <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 leading-snug">
                Learn from industry professionals.
              </p>
            </motion.div>

            {/* Bottom Right: Better Opportunities */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: [0, 6, 0] }}
              transition={{
                opacity: { duration: 0.4, delay: 0.25 },
                y: { repeat: Infinity, duration: 5.1, ease: 'easeInOut', delay: 0.6 },
              }}
              whileHover={{ scale: 1.04 }}
              className="z-20 rounded-2xl border border-white/95 bg-white/90 p-3 sm:p-4 shadow-xl shadow-indigo-950/5 backdrop-blur-md lg:absolute lg:right-36 lg:bottom-20 lg:w-52 lg:-rotate-2"
            >
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-violet-500 text-violet-500" />
              </div>
              <h3 className="mt-2 text-xs sm:text-sm font-bold text-slate-900">Better Opportunities</h3>
              <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 leading-snug">
                Unlock global job opportunities.
              </p>
            </motion.div>
          </div>

          {/* Center Editorial Portrait Flush to Bottom */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="relative mx-auto mt-6 flex justify-center lg:mt-2"
          >
            <div className="pointer-events-none absolute bottom-0 h-64 w-64 rounded-t-full bg-gradient-to-t from-violet-200/75 via-indigo-100/50 to-transparent blur-sm sm:h-[360px] sm:w-[360px]" />
            <img
              src="/hero-portrait.png"
              alt="Aspiring career professional"
              className="relative z-10 h-64 w-auto object-contain sm:h-88 lg:h-[380px]"
            />
          </motion.div>

          {/* Bottom-Left Trust & Bottom-Right Tagline */}
          <div className="flex flex-col items-center justify-between gap-4 pb-6 pt-4 sm:flex-row lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-6 lg:z-20 lg:px-8 lg:py-0">
            <div className="pointer-events-auto flex items-center gap-3">
              <div className="flex -space-x-2">
                {SEED_CONSULTANTS.slice(0, 3).map((c) => (
                  <img
                    key={c.id}
                    src={c.photoURL}
                    alt={c.name}
                    className="h-8 w-8 rounded-full border-2 border-white object-cover"
                  />
                ))}
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-violet-100 text-[10px] font-bold text-violet-700">
                  +10K
                </span>
              </div>
              <p className="text-xs font-medium text-slate-600 leading-tight">
                Trusted by <span className="font-bold text-slate-900">10,000+</span>
                <br />
                aspiring professionals
              </p>
            </div>

            <div className="pointer-events-auto flex items-center gap-3 text-xs font-medium text-slate-500">
              <span className="hidden h-px w-8 bg-slate-300 sm:inline-block" />
              <span>
                Dream Bigger.{' '}
                <strong className="font-bold text-violet-600">Achieve More.</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trusted Career Experts */}
      <section className="border-b border-slate-200/80 bg-white py-10">
        <div className="container">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400">
            Trusted Career Experts From Leading Organizations &amp; Campuses
          </p>
          <div className="mt-6 grid grid-cols-2 items-center justify-items-center gap-6 text-slate-400 sm:grid-cols-3 lg:grid-cols-6">
            {['Atlassian', 'Razorpay', 'Flipkart', 'Deloitte', 'Amazon', 'Microsoft'].map(
              (brand) => (
                <span
                  key={brand}
                  className="text-lg font-extrabold tracking-tight text-slate-400/90 hover:text-slate-700 transition-colors"
                >
                  {brand}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      {/* 3. Our Services */}
      <section className="relative overflow-hidden bg-gradient-to-b from-violet-50/40 via-white to-violet-50/30 py-20">
        <div className="pointer-events-none absolute -left-28 top-24 h-80 w-80 rounded-full bg-violet-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-28 bottom-12 h-80 w-80 rounded-full bg-indigo-200/30 blur-3xl" />

        <div className="container relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-violet-200/80 bg-violet-50 px-4 py-1 text-xs font-semibold text-violet-700 shadow-2xs">
              Our Core Services
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Targeted preparation for{' '}
              <span className="text-violet-600">every career</span> milestone
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Whether you are a student preparing for placements, a fresher optimizing your resume,
              or a working professional switching roles.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {services.map((service, idx) => {
              const Illustration = SERVICE_ILLUSTRATIONS[service.id] || CompassIllustration;
              const highlights = Array.isArray(service.highlights) ? service.highlights : [];
              return (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  className="flex"
                >
                  <Card className="group flex w-full flex-col justify-between rounded-3xl border-slate-200/80 bg-white/95 shadow-lg shadow-indigo-950/[0.04] transition-all duration-200 hover:-translate-y-1.5 hover:shadow-xl hover:border-violet-200">
                    <CardContent className="p-6">
                      <div className="flex justify-center py-2 transition-transform duration-300 group-hover:scale-105">
                        <Illustration />
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-slate-900 leading-snug">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-500">
                        {service.shortDesc}
                      </p>
                      <ul className="mt-4 space-y-2 text-xs text-slate-600">
                        {highlights.slice(0, 3).map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                    <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
                      <span className="text-sm font-bold text-slate-900">
                        From {formatINR(service.basePrice)}
                      </span>
                      <Link
                        to={service.route || `/book?service=${service.id}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-violet-600 hover:text-violet-700"
                      >
                        Explore <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="relative overflow-hidden bg-white py-20">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-100/45 blur-3xl" />

        <div className="container relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-violet-200/80 bg-violet-50 px-4 py-1 text-xs font-semibold text-violet-700">
              How It Works
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              From booking to offer letter in{' '}
              <span className="text-violet-600">4 simple steps</span>
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                icon: Compass,
                title: 'Choose Service & Expert',
                desc: 'Filter verified mentors by domain, company background, ratings, and pricing.',
              },
              {
                step: '02',
                icon: CalendarCheck,
                title: 'Pick Date & Time Slot',
                desc: 'Select a 30, 45, or 60-minute slot with real-time double-booking protection.',
              },
              {
                step: '03',
                icon: ShieldCheck,
                title: 'Pay Securely via Razorpay',
                desc: 'Pay with UPI, cards, or net banking. Verified instantly on our backend.',
              },
              {
                step: '04',
                icon: Video,
                title: 'Join Live & Get Report',
                desc: 'Attend your 1-on-1 Meet/Zoom session and download your evaluation report.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="relative flex items-center"
              >
                <div className="relative w-full rounded-3xl border border-slate-200/80 bg-white/95 p-6 pt-8 text-center shadow-lg shadow-indigo-950/[0.04] transition-transform duration-200 hover:-translate-y-1">
                  <span className="absolute left-4 top-4 inline-flex h-6 min-w-[2rem] items-center justify-center rounded-full bg-violet-600 px-2 text-[11px] font-bold text-white shadow-xs">
                    {item.step}
                  </span>
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{item.desc}</p>
                </div>

                {idx < 3 && (
                  <div className="hidden lg:flex shrink-0 items-center justify-center -mx-2 z-10 text-violet-500">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Your Success, Our Mission Banner */}
          <div className="mt-12 rounded-3xl border border-violet-100 bg-gradient-to-r from-violet-50/90 via-white to-indigo-50/90 p-6 shadow-xl shadow-indigo-950/[0.04] sm:p-8">
            <div className="flex flex-col items-center justify-between gap-6 lg:flex-row">
              <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                <TrophyIllustration />
                <div>
                  <span className="inline-flex items-center rounded-full border border-violet-200 bg-white px-3 py-0.5 text-[11px] font-semibold text-violet-700">
                    Your Success, Our Mission
                  </span>
                  <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">
                    Start your journey towards a better career today.
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Get expert guidance, build in-demand skills and unlock new opportunities.
                  </p>
                </div>
              </div>
              <Link to="/book" className="shrink-0">
                <Button
                  size="lg"
                  className="rounded-full bg-violet-600 px-7 text-white shadow-lg shadow-violet-600/25 hover:bg-violet-700"
                >
                  Get Started <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Mock Interview Packages */}
      <section className="py-12 bg-white">
        <div className="container">
          <div className="relative overflow-hidden rounded-3xl sm:rounded-[2rem] bg-gradient-to-br from-[#120b2e] via-[#1c1046] to-[#2e1065] p-6 text-white shadow-2xl sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -top-24 -right-16 h-80 w-80 rounded-full bg-violet-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />

            <div className="relative grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-violet-200">
                  <span className="h-2 w-2 rounded-full bg-violet-400" />
                  Mock Interviews &amp; More
                </span>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl leading-tight">
                  Practice <span className="text-violet-400">real interviews</span> before the
                  actual day
                </h2>
                <p className="text-sm leading-relaxed text-slate-300">
                  Every paid mock interview includes structured questioning, live problem solving,
                  communication scoring, and a downloadable PDF-ready evaluation report.
                </p>
                <Link to="/services/mock-interview" className="inline-block pt-2">
                  <Button
                    size="lg"
                    className="rounded-full bg-violet-600 px-6 text-white shadow-lg shadow-violet-600/30 hover:bg-violet-500"
                  >
                    Explore Mock Interviews <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
                {[
                  {
                    icon: Video,
                    title: 'Technical & DSA Rounds',
                    desc: 'Live coding, system design, and core CS deep-dives tailored to your target role.',
                  },
                  {
                    icon: Users,
                    title: 'HR & Behavioral Rounds',
                    desc: 'Master STAR storytelling, leadership principles, and tricky HR questions.',
                  },
                  {
                    icon: MessageSquare,
                    title: 'Communication Assessment',
                    desc: 'Actionable feedback on structure, clarity, confidence, and executive presence.',
                  },
                  {
                    icon: BarChart2,
                    title: 'Performance Scorecard',
                    desc: 'Receive a detailed rubric report saved permanently in your Student Dashboard.',
                  },
                ].map((pkg) => (
                  <div
                    key={pkg.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-md transition-colors hover:bg-white/[0.1]"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600/90 text-white shadow-sm">
                      <pkg.icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3.5 text-sm font-bold text-white">{pkg.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{pkg.desc}</p>
                  </div>
                ))}
              </div>

              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
                className="hidden lg:col-span-2 lg:flex lg:justify-center"
              >
                <InterviewChairIllustration />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Student Testimonials */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-violet-50/35 to-white py-20">
        <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-violet-200/35 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-8 h-72 w-72 rounded-full bg-indigo-200/35 blur-3xl" />

        <div className="container relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50 px-4 py-1 text-xs font-semibold text-violet-700">
              <Star className="h-3.5 w-3.5 fill-violet-600 text-violet-600" />
              Success Stories
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Loved by students &amp; working professionals
            </h2>
            <p className="mt-2 text-sm text-slate-500">Real stories. Real success.</p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t, idx) => {
              const isCenter = idx === 1;
              const avatarSrc = SEED_CONSULTANTS[idx]?.photoURL;
              return (
                <Card
                  key={t.name}
                  className={
                    isCenter
                      ? 'relative rounded-2xl border-2 border-violet-500 bg-white shadow-xl shadow-violet-950/[0.06]'
                      : 'relative rounded-2xl border-slate-200/80 bg-white/95 shadow-lg shadow-indigo-950/[0.03]'
                  }
                >
                  {isCenter && (
                    <span className="absolute -top-3 right-5 rounded-full bg-violet-600 px-3 py-0.5 text-[11px] font-bold text-white shadow-sm">
                      Trusted
                    </span>
                  )}
                  <CardContent className="flex h-full flex-col justify-between p-6">
                    <div>
                      <span className="font-serif text-4xl font-bold leading-none text-violet-500">
                        &ldquo;
                      </span>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                    </div>

                    <div className="mt-6 pt-4">
                      <div className="flex items-center gap-3">
                        {avatarSrc && (
                          <img
                            src={avatarSrc}
                            alt={t.name}
                            className="h-10 w-10 rounded-full object-cover border border-slate-200"
                          />
                        )}
                        <div>
                          <p className="text-sm font-bold text-slate-900">{t.name}</p>
                          <p className="text-xs text-slate-500">{t.role}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-1 text-amber-400">
                        {Array.from({ length: t.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Pricing Plans */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-violet-50/40 py-20">
        <div className="container relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50 px-4 py-1 text-xs font-semibold text-violet-700">
              <Crown className="h-3.5 w-3.5 text-violet-600" />
              Transparent Pricing
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Pay only for the sessions you need
            </h2>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              No hidden subscriptions. Book individual 1-on-1 sessions with instant confirmation.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-3 lg:gap-6">
            {PRICING_PLANS.map((plan) => (
              <Card
                key={plan.id}
                className={
                  plan.featured
                    ? 'relative rounded-3xl border-2 border-violet-600 bg-white shadow-2xl shadow-violet-950/[0.08]'
                    : 'relative rounded-3xl border-slate-200/80 bg-white/95 shadow-lg shadow-indigo-950/[0.04]'
                }
              >
                {plan.featured && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-violet-600 px-4 py-1 text-xs font-bold text-white shadow-md">
                    Most Popular
                  </span>
                )}
                <CardContent className="flex h-full flex-col justify-between p-7">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                        {plan.featured ? 'Pro Plan' : plan.id === 'resume-kickstart' ? 'Basic Plan' : plan.badge}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <Clock className="h-3.5 w-3.5" /> {plan.duration}
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-slate-900">{plan.name}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                      {plan.description}
                    </p>
                    <p className="mt-5 text-4xl font-extrabold text-slate-950">
                      {formatINR(plan.price)}
                    </p>
                    <ul className="mt-6 space-y-3 text-sm text-slate-600">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link to={`/book?service=${plan.serviceId}`} className="mt-8 block">
                    <Button
                      className={
                        plan.featured
                          ? 'w-full rounded-full bg-violet-600 text-white shadow-lg shadow-violet-600/25 hover:bg-violet-700'
                          : 'w-full rounded-full border-violet-200 text-violet-700 hover:bg-violet-50'
                      }
                      size="lg"
                      variant={plan.featured ? 'default' : 'outline'}
                    >
                      {plan.cta} <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Frequently Asked Questions */}
      <section className="py-20">
        <div className="container max-w-3xl">
          <div className="text-center">
            <Badge variant="secondary">FAQs</Badge>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left font-semibold text-slate-900 hover:bg-slate-50"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Dialog open={demoOpen} onOpenChange={setDemoOpen}>
        <DialogHeader>
          <DialogTitle>UnnatiCareer Studio — Product Walkthrough</DialogTitle>
        </DialogHeader>
        <video
          src="/unnati-promo.mp4"
          controls
          autoPlay
          playsInline
          className="w-full rounded-xl border border-slate-200 bg-slate-950"
        />
      </Dialog>
    </PageTransition>
  );
}
