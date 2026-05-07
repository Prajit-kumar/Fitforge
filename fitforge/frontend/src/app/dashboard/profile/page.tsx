'use client';

import { useEffect, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/auth';
import { authService } from '@/services/auth';

type FormValues = {
  fullName: string;
  age?: number;
  weight?: number;
  height?: number;
  gender?: 'male' | 'female' | 'other';
};

function bmiCategory(bmi: number) {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-brand-cyan' };
  if (bmi < 25) return { label: 'Normal', color: 'text-brand-neon' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-yellow-400' };
  return { label: 'Obese', color: 'text-red-400' };
}

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const qc = useQueryClient();
  const { register, handleSubmit, reset, watch, formState: { isSubmitting } } = useForm<FormValues>();

  useEffect(() => {
    if (user) {
      reset({
        fullName: user.fullName,
        age: user.age,
        weight: user.weight,
        height: user.height,
        gender: user.gender,
      });
    }
  }, [user, reset]);

  const update = useMutation({
    mutationFn: (v: FormValues) =>
      authService.updateProfile({
        fullName: v.fullName,
        age: v.age ? Number(v.age) : undefined,
        weight: v.weight ? Number(v.weight) : undefined,
        height: v.height ? Number(v.height) : undefined,
        gender: v.gender,
      }),
    onSuccess: (u) => {
      setUser(u);
      toast.success('Profile updated');
      qc.invalidateQueries({ queryKey: ['analytics'] });
    },
    onError: () => toast.error('Failed to update profile'),
  });

  const w = Number(watch('weight') ?? 0);
  const h = Number(watch('height') ?? 0);
  const bmi = useMemo(() => {
    if (!w || !h) return null;
    const m = h / 100;
    return Math.round((w / (m * m)) * 100) / 100;
  }, [w, h]);

  return (
    <>
      <PageHeader title="Profile" subtitle="Keep your stats accurate to power smarter analytics." />

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <h2 className="font-semibold mb-4">Personal details</h2>
          <form className="space-y-4" onSubmit={handleSubmit((v) => update.mutate(v))}>
            <Input label="Full name" {...register('fullName', { required: true })} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Input label="Age" type="number" {...register('age')} />
              <Input label="Weight (kg)" type="number" step="0.1" {...register('weight')} />
              <Input label="Height (cm)" type="number" step="0.1" {...register('height')} />
              <Select label="Gender" {...register('gender')}>
                <option value="">—</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </Select>
            </div>
            <Button loading={isSubmitting || update.isPending}>Save changes</Button>
          </form>
        </Card>

        <Card>
          <h2 className="font-semibold mb-4">BMI calculator</h2>
          {bmi ? (
            <>
              <div className="text-5xl font-semibold tabular-nums">{bmi.toFixed(1)}</div>
              <div className={`mt-1 ${bmiCategory(bmi).color}`}>{bmiCategory(bmi).label}</div>
              <p className="text-xs text-white/50 mt-3">
                BMI is informative, not diagnostic. Use it alongside body composition trends.
              </p>
            </>
          ) : (
            <div className="text-sm text-white/50">Enter your weight and height to compute BMI.</div>
          )}
          <div className="mt-5 border-t border-white/5 pt-4 text-sm space-y-1">
            <div className="flex justify-between"><span className="text-white/50">Email</span><span>{user?.email}</span></div>
            <div className="flex justify-between"><span className="text-white/50">Member since</span><span>{user ? new Date(user.createdAt).toLocaleDateString() : ''}</span></div>
            <div className="flex justify-between"><span className="text-white/50">Role</span><span className="capitalize">{user?.role}</span></div>
          </div>
        </Card>
      </section>

      <section className="mt-6">
        <Card>
          <h2 className="font-semibold mb-2">Fitness goals</h2>
          <p className="text-sm text-white/60 mb-4">
            Set high-level targets — these power the goal completion widget on your dashboard.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Input label="Weekly workouts" defaultValue={5} type="number" />
            <Input label="Daily calorie budget" defaultValue={2200} type="number" />
            <Input label="Target weight (kg)" defaultValue={70} type="number" step="0.1" />
          </div>
          <p className="mt-3 text-xs text-white/40">
            Saving custom goals is part of the next milestone — for now defaults apply.
          </p>
        </Card>
      </section>
    </>
  );
}
