'use client';

import { useQuery } from '@tanstack/react-query';
import { LineChart } from '@/components/charts/LineChart';
import { BarChart } from '@/components/charts/BarChart';
import { DoughnutChart } from '@/components/charts/DoughnutChart';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { PageHeader } from '@/components/layout/PageHeader';
import { analyticsService } from '@/services/analytics';

export default function AnalyticsPage() {
  const weekly = useQuery({ queryKey: ['analytics', 'weekly'], queryFn: () => analyticsService.weekly() });
  const monthly = useQuery({ queryKey: ['analytics', 'monthly'], queryFn: () => analyticsService.monthly() });

  return (
    <>
      <PageHeader title="Analytics" subtitle="Insights to keep your progress compounding." />

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <h2 className="font-semibold mb-3">Weekly calories</h2>
          {weekly.isLoading ? (
            <Skeleton className="h-[260px]" />
          ) : (
            <LineChart
              labels={(weekly.data?.days ?? []).map((d) => d.date.slice(5))}
              series={[
                { label: 'Burned', data: weekly.data?.days.map((d) => d.caloriesBurned) ?? [], color: '#10B981' },
                { label: 'Eaten', data: weekly.data?.days.map((d) => d.caloriesEaten) ?? [], color: '#6366F1' },
              ]}
            />
          )}
        </Card>

        <Card>
          <h2 className="font-semibold mb-3">Workout minutes</h2>
          {weekly.isLoading ? (
            <Skeleton className="h-[260px]" />
          ) : (
            <BarChart
              labels={(weekly.data?.days ?? []).map((d) => d.date.slice(5))}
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
          <h2 className="font-semibold mb-3">Macros (7d)</h2>
          {weekly.isLoading ? (
            <Skeleton className="h-[260px]" />
          ) : (
            <BarChart
              labels={(weekly.data?.days ?? []).map((d) => d.date.slice(5))}
              series={[
                { label: 'Protein', data: weekly.data?.days.map((d) => d.protein) ?? [], color: '#10B981' },
                { label: 'Carbs', data: weekly.data?.days.map((d) => d.carbs) ?? [], color: '#06B6D4' },
                { label: 'Fats', data: weekly.data?.days.map((d) => d.fats) ?? [], color: '#6366F1' },
              ]}
              stacked
            />
          )}
        </Card>

        <Card>
          <h2 className="font-semibold mb-3">Workout categories (30d)</h2>
          {monthly.isLoading ? (
            <Skeleton className="h-[260px]" />
          ) : (
            <DoughnutChart
              labels={(monthly.data?.workoutByCategory ?? []).map((w) => w.category)}
              data={(monthly.data?.workoutByCategory ?? []).map((w) => w.totalMinutes)}
              colors={['#10B981', '#06B6D4', '#6366F1', '#39FF88', '#38BDF8']}
              centerLabel={`${monthly.data?.workoutByCategory.reduce((s, w) => s + w.totalMinutes, 0) ?? 0} min`}
            />
          )}
        </Card>
      </section>

      <section className="mt-6">
        <Card>
          <h2 className="font-semibold mb-3">Weight progress (7d)</h2>
          {weekly.isLoading ? (
            <Skeleton className="h-[240px]" />
          ) : (weekly.data?.weights.length ?? 0) === 0 ? (
            <div className="text-sm text-white/50 py-8 text-center">No weight entries in the last 7 days.</div>
          ) : (
            <LineChart
              labels={(weekly.data?.weights ?? []).map((w) => w.date.slice(5))}
              series={[
                { label: 'Weight (kg)', data: weekly.data?.weights.map((w) => w.weight) ?? [], color: '#39FF88' },
              ]}
            />
          )}
        </Card>
      </section>
    </>
  );
}
