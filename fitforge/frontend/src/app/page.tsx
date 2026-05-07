'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Activity, Apple, Dumbbell, LineChart, Zap, ShieldCheck, Flame } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-glow pointer-events-none" />

      <header className="relative z-10 px-6 lg:px-12 py-5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-emerald via-brand-cyan to-brand-indigo grid place-items-center shadow-glow">
            <Flame size={18} className="text-bg" />
          </div>
          <span className="text-base font-semibold tracking-tight">FitForge</span>
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/auth/login" className="text-white/70 hover:text-white">
            Sign in
          </Link>
          <Link href="/auth/register" className="btn-primary">
            Get started <ArrowRight size={14} />
          </Link>
        </nav>
      </header>

      <section className="relative z-10 px-6 lg:px-12 pt-12 pb-20 max-w-6xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="badge mb-5">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-neon animate-pulseSoft" />
            Real-time activity, glassy dashboards, fully tracked
          </span>
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight bg-gradient-to-b from-white via-white to-white/60 bg-clip-text text-transparent">
            Forge your fitness with FitForge
          </h1>
          <p className="mt-5 text-white/60 text-base md:text-lg max-w-2xl mx-auto">
            Track workouts, log meals, monitor weight, and stream live activity — all in
            one elegant dashboard. Built with Next.js, Express, Prisma, PostgreSQL, and
            Apache Kafka.
          </p>
          <div className="mt-7 flex items-center gap-3 justify-center">
            <Link href="/auth/register" className="btn-primary">
              Create your account <ArrowRight size={14} />
            </Link>
            <Link href="/auth/login" className="btn-ghost">
              Live demo
            </Link>
          </div>
        </motion.div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
          {[
            { icon: Dumbbell, title: 'Workouts', desc: 'Log strength, cardio, HIIT, yoga, and more with auto-calorie estimation.' },
            { icon: Apple, title: 'Meals', desc: 'Capture macros, calories and daily nutrition breakdown at a glance.' },
            { icon: LineChart, title: 'Analytics', desc: 'Weekly + monthly insights with smooth animated Chart.js charts.' },
            { icon: Activity, title: 'Live activity', desc: 'Apache Kafka streams steps, heart rate, calories and distance in real-time.' },
            { icon: Zap, title: 'Fast & modern', desc: 'Glassmorphic cards, dark theme, Framer Motion micro-interactions.' },
            { icon: ShieldCheck, title: 'Secure', desc: 'JWT-protected APIs, bcrypt hashing, Zod validation, rate limiting.' },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 * i }}
              className="glass-card"
            >
              <div className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 grid place-items-center text-brand-emerald mb-3">
                <f.icon size={16} />
              </div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="text-sm text-white/60 mt-1">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/5 py-6 px-6 lg:px-12 text-center text-xs text-white/40">
        © {new Date().getFullYear()} FitForge — built for builders.
      </footer>
    </main>
  );
}
