import { api } from './api';

export type Meal = {
  id: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  createdAt: string;
};

export const mealsService = {
  async list() {
    const { data } = await api.get('/meals');
    return data as { items: Meal[]; total: number };
  },
  async daily() {
    const { data } = await api.get('/meals/daily');
    return data as { totals: { calories: number; protein: number; carbs: number; fats: number }; count: number };
  },
  async create(payload: Omit<Meal, 'id' | 'createdAt'>) {
    const { data } = await api.post('/meals', payload);
    return data.item as Meal;
  },
  async remove(id: string) {
    await api.delete(`/meals/${id}`);
  },
};
