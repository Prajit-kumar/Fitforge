import { api } from './api';

export type WeeklyAnalytics = {
  days: Array<{
    date: string;
    caloriesBurned: number;
    caloriesEaten: number;
    workoutMinutes: number;
    protein: number;
    carbs: number;
    fats: number;
  }>;
  totals: { caloriesBurned: number; caloriesEaten: number; workoutMinutes: number };
  weights: Array<{ date: string; weight: number; bmi: number | null }>;
};

export type MonthlyAnalytics = {
  workoutByCategory: Array<{
    category: string;
    totalMinutes: number;
    totalCalories: number;
    count: number;
  }>;
  mealsByType: Array<{
    mealType: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    count: number;
  }>;
};

export type Goals = {
  workouts: { completed: number; goal: number; percent: number };
  calories: { consumed: number; goal: number; percent: number };
};

export const analyticsService = {
  async weekly(): Promise<WeeklyAnalytics> {
    const { data } = await api.get('/analytics/weekly');
    return data;
  },
  async monthly(): Promise<MonthlyAnalytics> {
    const { data } = await api.get('/analytics/monthly');
    return data;
  },
  async goals(): Promise<Goals> {
    const { data } = await api.get('/analytics/goals');
    return data;
  },
};
