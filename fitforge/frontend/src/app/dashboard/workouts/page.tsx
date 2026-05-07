'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Dumbbell, Plus, Trash2, Clock, Flame } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { workoutsService, Workout } from '@/services/workouts';
import { useForm, useFieldArray } from 'react-hook-form';

type FormValues = {
  workoutName: string;
  category: Workout['category'];
  duration: number;
  caloriesBurned?: number;
  notes?: string;
  exercises: { exerciseName: string; sets: number; reps: number; weight: number }[];
};

export default function WorkoutsPage() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<string>('');
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ['workouts', filter],
    queryFn: () => workoutsService.list(filter ? { category: filter } : undefined),
  });

  const remove = useMutation({
    mutationFn: (id: string) => workoutsService.remove(id),
    onSuccess: () => {
      toast.success('Workout removed');
      qc.invalidateQueries({ queryKey: ['workouts'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
    },
  });

  return (
    <>
      <PageHeader
        title="Workouts"
        subtitle="Build strength one rep at a time."
        action={
          <div className="flex items-center gap-2">
            <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="!py-2">
              <option value="">All categories</option>
              <option value="strength">Strength</option>
              <option value="cardio">Cardio</option>
              <option value="hiit">HIIT</option>
              <option value="yoga">Yoga</option>
              <option value="custom">Custom</option>
            </Select>
            <Button onClick={() => setOpen(true)}>
              <Plus size={16} /> New workout
            </Button>
          </div>
        }
      />

      {list.isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : (list.data?.items.length ?? 0) === 0 ? (
        <EmptyState onCreate={() => setOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.data!.items.map((w, i) => (
            <motion.div
              key={w.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
            >
              <Card className="h-full">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs text-white/50 uppercase tracking-wide">{w.category}</div>
                    <h3 className="font-semibold mt-1">{w.workoutName}</h3>
                  </div>
                  <button
                    onClick={() => remove.mutate(w.id)}
                    className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10"
                    aria-label="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="mt-3 flex items-center gap-3 text-sm">
                  <span className="badge"><Clock size={12} /> {w.duration} min</span>
                  <span className="badge"><Flame size={12} /> {w.caloriesBurned} kcal</span>
                </div>
                {w.exercises.length ? (
                  <div className="mt-4 border border-white/5 rounded-xl overflow-hidden">
                    <table className="w-full text-xs">
                      <thead className="text-white/40 bg-white/[0.02]">
                        <tr>
                          <th className="text-left px-3 py-2">Exercise</th>
                          <th className="text-right px-3 py-2">Sets</th>
                          <th className="text-right px-3 py-2">Reps</th>
                          <th className="text-right px-3 py-2">Wt</th>
                        </tr>
                      </thead>
                      <tbody>
                        {w.exercises.slice(0, 4).map((e, idx) => (
                          <tr key={idx} className="border-t border-white/5">
                            <td className="px-3 py-2 text-white/80">{e.exerciseName}</td>
                            <td className="text-right px-3 py-2 text-white/60">{e.sets}</td>
                            <td className="text-right px-3 py-2 text-white/60">{e.reps}</td>
                            <td className="text-right px-3 py-2 text-white/60">{Number(e.weight).toFixed(1)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
                <div className="mt-3 text-[11px] text-white/40">
                  {new Date(w.createdAt).toLocaleString()}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <CreateWorkoutModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <Card className="text-center py-14">
      <div className="mx-auto h-12 w-12 rounded-2xl bg-white/5 border border-white/10 grid place-items-center text-brand-emerald">
        <Dumbbell size={20} />
      </div>
      <h3 className="mt-3 font-semibold">No workouts yet</h3>
      <p className="text-sm text-white/50 max-w-sm mx-auto mt-1">
        Log your first session to start building streaks and weekly insights.
      </p>
      <div className="mt-4">
        <Button onClick={onCreate}><Plus size={14} /> Add workout</Button>
      </div>
    </Card>
  );
}

function CreateWorkoutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      workoutName: '',
      category: 'strength',
      duration: 45,
      exercises: [{ exerciseName: '', sets: 3, reps: 10, weight: 0 }],
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'exercises' });

  const create = useMutation({
    mutationFn: (values: FormValues) =>
      workoutsService.create({
        workoutName: values.workoutName,
        category: values.category,
        duration: Number(values.duration),
        caloriesBurned: values.caloriesBurned ? Number(values.caloriesBurned) : undefined,
        notes: values.notes,
        exercises: values.exercises.map((e) => ({
          exerciseName: e.exerciseName,
          sets: Number(e.sets),
          reps: Number(e.reps),
          weight: Number(e.weight),
        })),
      } as any),
    onSuccess: () => {
      toast.success('Workout logged');
      qc.invalidateQueries({ queryKey: ['workouts'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      reset();
      onClose();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Failed to log workout'),
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log a workout"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
          <Button onClick={handleSubmit((v) => create.mutate(v))} loading={isSubmitting || create.isPending}>
            Save
          </Button>
        </>
      }
    >
      <form className="space-y-3" onSubmit={handleSubmit((v) => create.mutate(v))}>
        <Input label="Name" placeholder="Push day" {...register('workoutName', { required: true })} />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Category" {...register('category')}>
            <option value="strength">Strength</option>
            <option value="cardio">Cardio</option>
            <option value="hiit">HIIT</option>
            <option value="yoga">Yoga</option>
            <option value="custom">Custom</option>
          </Select>
          <Input label="Duration (min)" type="number" {...register('duration', { required: true, min: 1 })} />
        </div>
        <Input label="Calories (optional - auto if blank)" type="number" {...register('caloriesBurned')} />
        <div>
          <div className="flex items-center justify-between">
            <span className="label">Exercises</span>
            <button
              type="button"
              onClick={() => append({ exerciseName: '', sets: 3, reps: 10, weight: 0 })}
              className="text-xs text-brand-emerald hover:underline"
            >
              + Add
            </button>
          </div>
          <div className="mt-2 space-y-2 max-h-56 overflow-y-auto pr-1">
            {fields.map((f, idx) => (
              <div key={f.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  className="input col-span-5"
                  placeholder="Bench press"
                  {...register(`exercises.${idx}.exerciseName`, { required: true })}
                />
                <input className="input col-span-2" type="number" placeholder="Sets" {...register(`exercises.${idx}.sets`)} />
                <input className="input col-span-2" type="number" placeholder="Reps" {...register(`exercises.${idx}.reps`)} />
                <input className="input col-span-2" type="number" step="0.5" placeholder="Wt" {...register(`exercises.${idx}.weight`)} />
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="text-white/40 hover:text-red-400 col-span-1 p-2"
                  aria-label="Remove"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}
