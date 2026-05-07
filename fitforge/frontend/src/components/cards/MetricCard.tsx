'use client';
import { ReactNode, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

type Props = {
  label: string;
  value: number;
  unit?: string;
  icon?: ReactNode;
  hint?: string;
  trend?: number; // % change
  accent?: 'emerald' | 'cyan' | 'indigo' | 'neon';
  delay?: number;
};

const ACCENT: Record<NonNullable<Props['accent']>, string> = {
  emerald: 'from-brand-emerald/30 to-brand-emerald/0',
  cyan: 'from-brand-cyan/30 to-brand-cyan/0',
  indigo: 'from-brand-indigo/30 to-brand-indigo/0',
  neon: 'from-brand-neon/30 to-brand-neon/0',
};

function useCountUp(target: number, duration = 800) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      setV(Math.round(target * (0.5 - 0.5 * Math.cos(p * Math.PI))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

export function MetricCard({
  label,
  value,
  unit,
  icon,
  hint,
  trend,
  accent = 'emerald',
  delay = 0,
}: Props) {
  const animated = useCountUp(value);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass-card relative overflow-hidden"
    >
      <div
        className={cn(
          'absolute -top-12 -right-12 h-40 w-40 rounded-full blur-2xl opacity-60 bg-gradient-radial',
          'bg-gradient-to-br',
          ACCENT[accent],
        )}
      />
      <div className="flex items-start justify-between">
        <div>
          <div className="label">{label}</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-semibold tracking-tight">{animated.toLocaleString()}</span>
            {unit ? <span className="text-white/50 text-sm">{unit}</span> : null}
          </div>
          {hint ? <div className="text-xs text-white/40 mt-1">{hint}</div> : null}
        </div>
        {icon ? (
          <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-brand-emerald">
            {icon}
          </div>
        ) : null}
      </div>
      {trend !== undefined ? (
        <div
          className={cn(
            'mt-3 inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border',
            trend >= 0
              ? 'text-brand-neon border-brand-neon/30 bg-brand-neon/5'
              : 'text-red-400 border-red-400/30 bg-red-400/5',
          )}
        >
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(1)}%
        </div>
      ) : null}
    </motion.div>
  );
}
