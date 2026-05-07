'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Apple, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { MetricCard } from '@/components/cards/MetricCard';
import { mealsService, Meal } from '@/services/meals';

type FormValues = {
  mealType: Meal['mealType'];
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

export default function MealsPage() {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ['meals'], queryFn: () => mealsService.list() });
  const daily = useQuery({ queryKey: ['meals', 'daily'], queryFn: () => mealsService.daily() });

  const remove = useMutation({
    mutationFn: (id: string) => mealsService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['meals'] });
      toast.success('Meal removed');
    },
  });

  return (
    <>
      <PageHeader
        title="Meals"
        subtitle="Track every macro to fuel every win."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> Log meal
          </Button>
        }
      />

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Calories today" value={daily.data?.totals.calories ?? 0} unit="kcal" accent="emerald" />
        <MetricCard label="Protein" value={Math.round(daily.data?.totals.protein ?? 0)} unit="g" accent="cyan" />
        <MetricCard label="Carbs" value={Math.round(daily.data?.totals.carbs ?? 0)} unit="g" accent="indigo" />
        <MetricCard label="Fats" value={Math.round(daily.data?.totals.fats ?? 0)} unit="g" accent="neon" />
      </section>

      <section className="mt-6">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">All meals</h2>
            <Apple size={16} className="text-white/50" />
          </div>
          {list.isLoading ? (
            <Skeleton className="h-40" />
          ) : (list.data?.items.length ?? 0) === 0 ? (
            <div className="py-10 text-center text-white/50 text-sm">
              No meals logged. Click <span className="text-white">Log meal</span> to start.
            </div>
          ) : (
            <div className="overflow-hidden border border-white/5 rounded-xl">
              <table className="w-full text-sm">
                <thead className="text-white/40 bg-white/[0.02]">
                  <tr>
                    <th className="text-left px-4 py-2.5">Food</th>
                    <th className="text-left px-4 py-2.5">Type</th>
                    <th className="text-right px-4 py-2.5">Calories</th>
                    <th className="text-right px-4 py-2.5">Protein</th>
                    <th className="text-right px-4 py-2.5">Carbs</th>
                    <th className="text-right px-4 py-2.5">Fats</th>
                    <th className="text-right px-4 py-2.5">Logged</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {list.data!.items.map((m, i) => (
                    <motion.tr
                      key={m.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: i * 0.02 }}
                      className="border-t border-white/5 hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-2.5 text-white/80">{m.foodName}</td>
                      <td className="px-4 py-2.5"><span className="badge capitalize">{m.mealType}</span></td>
                      <td className="text-right px-4 py-2.5">{m.calories}</td>
                      <td className="text-right px-4 py-2.5">{Number(m.protein).toFixed(1)}</td>
                      <td className="text-right px-4 py-2.5">{Number(m.carbs).toFixed(1)}</td>
                      <td className="text-right px-4 py-2.5">{Number(m.fats).toFixed(1)}</td>
                      <td className="text-right px-4 py-2.5 text-white/50 text-xs">
                        {new Date(m.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          onClick={() => remove.mutate(m.id)}
                          className="text-white/40 hover:text-red-400"
                          aria-label="Delete meal"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </section>

      <CreateMealModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function CreateMealModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: { mealType: 'breakfast', protein: 0, carbs: 0, fats: 0 },
  });

  const create = useMutation({
    mutationFn: (v: FormValues) =>
      mealsService.create({
        mealType: v.mealType,
        foodName: v.foodName,
        calories: Number(v.calories),
        protein: Number(v.protein),
        carbs: Number(v.carbs),
        fats: Number(v.fats),
      }),
    onSuccess: () => {
      toast.success('Meal logged');
      qc.invalidateQueries({ queryKey: ['meals'] });
      reset();
      onClose();
    },
    onError: () => toast.error('Failed to log meal'),
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log a meal"
      footer={
        <>
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button loading={isSubmitting || create.isPending} onClick={handleSubmit((v) => create.mutate(v))}>
            Save
          </Button>
        </>
      }
    >
      <form className="space-y-3" onSubmit={handleSubmit((v) => create.mutate(v))}>
        <Input
          label="Food"
          placeholder="Greek yogurt + berries"
          error={errors.foodName?.message}
          {...register('foodName', { required: 'Required' })}
        />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Type" {...register('mealType')}>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
          </Select>
          <Input label="Calories" type="number" {...register('calories', { required: true, min: 0 })} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Input label="Protein (g)" type="number" step="0.1" {...register('protein')} />
          <Input label="Carbs (g)" type="number" step="0.1" {...register('carbs')} />
          <Input label="Fats (g)" type="number" step="0.1" {...register('fats')} />
        </div>
      </form>
    </Modal>
  );
}
