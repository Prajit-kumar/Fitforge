import { api, tokenStore } from './api';

export type User = {
  id: string;
  fullName: string;
  email: string;
  age?: number;
  weight?: number;
  height?: number;
  gender?: 'male' | 'female' | 'other';
  role: 'user' | 'admin';
  createdAt: string;
};

export const authService = {
  async login(email: string, password: string) {
    const { data } = await api.post('/auth/login', { email, password });
    tokenStore.set(data.token);
    return data.user as User;
  },
  async register(payload: {
    fullName: string;
    email: string;
    password: string;
    age?: number;
    weight?: number;
    height?: number;
  }) {
    const { data } = await api.post('/auth/register', payload);
    tokenStore.set(data.token);
    return data.user as User;
  },
  async me() {
    const { data } = await api.get('/auth/me');
    return data.user as User;
  },
  async updateProfile(patch: Partial<User>) {
    const { data } = await api.patch('/auth/profile', patch);
    return data.user as User;
  },
  logout() {
    tokenStore.clear();
  },
};
