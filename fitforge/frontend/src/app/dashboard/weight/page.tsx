'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { Trash2, Scale } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { LineChart } from '@/components/charts/LineChart';
import { Skeleton } from '@/components/ui/Skeleton';
import { weightService } from '@/services/weight';

type FormValues = { weight: number };

export default function WeightPage() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ['weight'], queryFn: () => weightService.list() });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>();

  const create = useMutation({
    mutationFn: (v: FormValues) => weightService.create(Number(v.weight)),
    onSuccess: () => {
      toast.success('Weight logged');
      qc.invalidateQueries({ queryKey: ['weight'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      reset();
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => weightService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['weight'] }),
  });

  const sorted = (list.data?.items ?? []).slice().reverse();

  return (
    <>
      <PageHeader title="Weight" subtitle="Small consistent moves > heroic ones." />

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Trend</h2>
            <Scale size={16} className="text-white/50" />
          </div>
          {list.isLoading ? (
            <Skeleton className="h-[260px]" />
          ) : sorted.length === 0 ? (
            <div className="py-12 text-center text-white/50 text-sm">No entries yet.</div>
          ) : (
            <LineChart
              labels={sorted.map((w) => new Date(w.loggedAt).toLocaleDateString())}
              series={[
                { label: 'Weight (kg)', data: sorted.map((w) => Number(w.weight)), color: '#10B981' },
                { label: 'BMI', data: sorted.map((w) => Number(w.bmi ?? 0)), color: '#6366F1' },
              ]}
            />
          )}
        </Card>

        <Card>
          <h2 className="font-semibold mb-3">Log weight</h2>
          <form onSubmit={handleSubmit((v) => create.mutate(v))} className="space-y-3">
            <Input
              label="Weight (kg)"
              type="number"
              step="0.1"
              placeholder="70.5"
              error={errors.weight?.message as any}
              {...register('weight', { required: 'Required', min: 20, max: 500 })}
            />
            <Button loading={isSubmitting || create.isPending} className="w-full">Log entry</Button>
          </form>
        </Card>
      </section>

      <section className="mt-6">
        <Card>
          <h2 className="font-semibold mb-3">Recent entries</h2>
          {list.isLoading ? (
            <Skeleton className="h-32" />
          ) : sorted.length === 0 ? (
            <div className="text-sm text-white/50">No entries.</div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-white/5">
              <table className="w-full text-sm">
                <thead className="text-white/40 bg-white/[0.02]">
                  <tr>
                    <th className="text-left px-4 py-2">Date</th>
                    <th className="text-right px-4 py-2">Weight</th>
                    <th className="text-right px-4 py-2">BMI</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {list.data!.items.map((w) => (
                    <tr key={w.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                      <td className="px-4 py-2 text-white/70">{new Date(w.loggedAt).toLocaleString()}</td>
                      <td className="text-right px-4 py-2">{Number(w.weight).toFixed(1)} kg</td>
                      <td className="text-right px-4 py-2">{w.bmi ? Number(w.bmi).toFixed(1) : '—'}</td>
                      <td className="text-right px-4 py-2">
                        <button
                          onClick={() => remove.mutate(w.id)}
                          className="text-white/40 hover:text-red-400"
                          aria-label="Delete entry"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </section>
    </>
  );
}
