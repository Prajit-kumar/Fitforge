import { api } from './api';

export type Exercise = {
  id?: string;
  exerciseName: string;
  sets: number;
  reps: number;
  weight: number;
};

export type Workout = {
  id: string;
  workoutName: string;
  category: 'strength' | 'cardio' | 'hiit' | 'yoga' | 'custom';
  duration: number;
  caloriesBurned: number;
  notes?: string | null;
  createdAt: string;
  exercises: Exercise[];
};

export const workoutsService = {
  async list(params?: { category?: string; from?: string; to?: string }) {
    const { data } = await api.get('/workouts', { params });
    return data as { items: Workout[]; total: number; page: number; pageSize: number };
  },
  async create(payload: Omit<Workout, 'id' | 'createdAt' | 'caloriesBurned'> & { caloriesBurned?: number }) {
    const { data } = await api.post('/workouts', payload);
    return data.item as Workout;
  },
  async update(id: string, payload: Partial<Workout>) {
    const { data } = await api.patch(`/workouts/${id}`, payload);
    return data.item as Workout;
  },
  async remove(id: string) {
    await api.delete(`/workouts/${id}`);
  },
};
