import { ReactNode } from 'react';
import Link from 'next/link';
import { Flame } from 'lucide-react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen grid lg:grid-cols-2">
      <section className="hidden lg:flex flex-col justify-between p-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-glow" />
        <div className="absolute inset-0 bg-[radial-gradient(700px_circle_at_20%_30%,rgba(16,185,129,0.18),transparent_50%)]" />
        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-emerald via-brand-cyan to-brand-indigo grid place-items-center">
              <Flame size={18} className="text-bg" />
            </div>
            <span className="font-semibold tracking-tight">FitForge</span>
          </Link>
        </div>
        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-semibold leading-tight">
            Build the body. <br /> Ship the data.
          </h2>
          <p className="mt-3 text-white/60">
            FitForge unifies workouts, meals, weight, and live activity into one
            beautiful, real-time dashboard.
          </p>
        </div>
        <div className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} FitForge
        </div>
      </section>
      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}
