import { api } from './api';

export type WeightLog = {
  id: string;
  weight: number;
  bmi: number | null;
  loggedAt: string;
};

export const weightService = {
  async list() {
    const { data } = await api.get('/weight');
    return data as { items: WeightLog[]; total: number };
  },
  async create(weight: number) {
    const { data } = await api.post('/weight', { weight });
    return data.item as WeightLog;
  },
  async remove(id: string) {
    await api.delete(`/weight/${id}`);
  },
};
