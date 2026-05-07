import { api, tokenStore } from './api';

export type ActivitySample = {
  id?: string;
  activityType: 'steps' | 'heart_rate' | 'calories' | 'distance';
  value: number;
  recordedAt: string;
};

export const activityService = {
  async live() {
    const { data } = await api.get('/activity/live');
    return data.samples as ActivitySample[];
  },
  async history(hours = 24, activityType?: string) {
    const { data } = await api.get('/activity/history', { params: { hours, activityType } });
    return data.items as ActivitySample[];
  },
  async push(activityType: ActivitySample['activityType'], value: number) {
    await api.post('/activity/stream', { activityType, value });
  },
};

export function openActivitySocket(onMessage: (msg: any) => void): WebSocket | null {
  if (typeof window === 'undefined') return null;
  const token = tokenStore.get();
  if (!token) return null;
  const wsBase = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:4000';
  const ws = new WebSocket(`${wsBase}/ws/activity?token=${encodeURIComponent(token)}`);
  ws.onmessage = (ev) => {
    try {
      onMessage(JSON.parse(ev.data));
    } catch {
      /* noop */
    }
  };
  return ws;
}
