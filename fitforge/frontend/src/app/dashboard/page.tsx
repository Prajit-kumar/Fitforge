'use client';

import { useQuery } from '@tanstack/react-query';
import { Activity, Apple, Dumbbell, Flame, Scale, Target } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { MetricCard } from '@/components/cards/MetricCard';
import { LineChart } from '@/components/charts/LineChart';
import { BarChart } from '@/components/charts/BarChart';
import { DoughnutChart } from '@/components/charts/DoughnutChart';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { analyticsService } from '@/services/analytics';
import { mealsService } from '@/services/meals';
import { useAuthStore } from '@/store/auth';

export default function DashboardHome() {
  const user = useAuthStore((s) => s.user);

  const weekly = useQuery({ queryKey: ['analytics', 'weekly'], queryFn: () => analyticsService.weekly() });
  const goals = useQuery({ queryKey: ['analytics', 'goals'], queryFn: () => analyticsService.goals() });
  const today = useQuery({ queryKey: ['meals', 'daily'], queryFn: () => mealsService.daily() });

  const labels = weekly.data?.days.map((d) => d.date.slice(5)) ?? [];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.fullName.split(' ')[0] ?? 'athlete'}`}
        subtitle="Your real-time fitness command center."
      />

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Calories burned (7d)"
          value={weekly.data?.totals.caloriesBurned ?? 0}
          unit="kcal"
          icon={<Flame size={16} />}
          accent="emerald"
          delay={0}
        />
        <MetricCard
          label="Workout minutes (7d)"
          value={weekly.data?.totals.workoutMinutes ?? 0}
          unit="min"
          icon={<Dumbbell size={16} />}
          accent="cyan"
          delay={0.05}
        />
        <MetricCard
          label="Today's calories"
          value={today.data?.totals.calories ?? 0}
          unit="kcal"
          icon={<Apple size={16} />}
          accent="indigo"
          delay={0.1}
        />
        <MetricCard
          label="Goal completion"
          value={goals.data?.workouts.percent ?? 0}
          unit="%"
          icon={<Target size={16} />}
          accent="neon"
          delay={0.15}
        />
      </section>

      <section className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-semibold">Calories — burned vs eaten</h2>
              <p className="text-xs text-white/50">Past 7 days</p>
            </div>
            <span className="badge"><span className="h-1.5 w-1.5 bg-brand-emerald rounded-full" /> live</span>
          </div>
          {weekly.isLoading ? (
            <Skeleton className="h-[240px]" />
          ) : (
            <LineChart
              labels={labels}
              series={[
                {
                  label: 'Burned',
                  data: weekly.data?.days.map((d) => d.caloriesBurned) ?? [],
                  color: '#10B981',
                },
                {
                  label: 'Eaten',
                  data: weekly.data?.days.map((d) => d.caloriesEaten) ?? [],
                  color: '#6366F1',
                },
              ]}
            />
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Today macros</h2>
            <Apple size={16} className="text-white/50" />
          </div>
          {today.isLoading ? (
            <Skeleton className="h-[220px]" />
          ) : (
            <DoughnutChart
              labels={['Protein', 'Carbs', 'Fats']}
              data={[
                today.data?.totals.protein ?? 0,
                today.data?.totals.carbs ?? 0,
                today.data?.totals.fats ?? 0,
              ]}
              colors={['#10B981', '#06B6D4', '#6366F1']}
              centerLabel={`${today.data?.totals.calories ?? 0} kcal`}
            />
          )}
        </Card>
      </section>

      <section className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Workout minutes</h2>
            <Activity size={16} className="text-white/50" />
          </div>
          {weekly.isLoading ? (
            <Skeleton className="h-[240px]" />
          ) : (
            <BarChart
              labels={labels}
              series={[
                {
                  label: 'Minutes',
                  data: weekly.data?.days.map((d) => d.workoutMinutes) ?? [],
                  color: '#06B6D4',
                },
              ]}
            />
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Goals this week</h2>
            <Target size={16} className="text-white/50" />
          </div>
          <div className="space-y-4">
            <ProgressRow
              label="Workouts"
              value={goals.data?.workouts.completed ?? 0}
              total={goals.data?.workouts.goal ?? 5}
              accent="bg-brand-emerald"
            />
            <ProgressRow
              label="Calories"
              value={goals.data?.calories.consumed ?? 0}
              total={goals.data?.calories.goal ?? 1}
              accent="bg-brand-cyan"
              unit="kcal"
            />
          </div>
          <div className="mt-5 flex items-center gap-2 text-sm text-white/60">
            <Scale size={14} />
            Keep going — small wins compound.
          </div>
        </Card>
      </section>
    </>
  );
}

function ProgressRow({
  label,
  value,
  total,
  accent,
  unit,
}: {
  label: string;
  value: number;
  total: number;
  accent: string;
  unit?: string;
}) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-white/70">{label}</span>
        <span className="text-white/50">
          {value.toLocaleString()} {unit ?? ''} / {total.toLocaleString()} {unit ?? ''}
        </span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-white/[0.06] overflow-hidden">
        <div className={`${accent} h-full rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
