'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Activity, Footprints, HeartPulse, Flame, MapPin } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { LineChart } from '@/components/charts/LineChart';
import { Skeleton } from '@/components/ui/Skeleton';
import { activityService, openActivitySocket, ActivitySample } from '@/services/activity';

const TYPES: { key: ActivitySample['activityType']; label: string; unit: string; color: string; icon: any }[] = [
  { key: 'steps', label: 'Steps', unit: '', color: '#10B981', icon: Footprints },
  { key: 'heart_rate', label: 'Heart rate', unit: 'bpm', color: '#F87171', icon: HeartPulse },
  { key: 'calories', label: 'Calories', unit: 'kcal', color: '#6366F1', icon: Flame },
  { key: 'distance', label: 'Distance', unit: 'km', color: '#06B6D4', icon: MapPin },
];

export default function LivePage() {
  const live = useQuery({ queryKey: ['activity', 'live'], queryFn: () => activityService.live() });
  const history = useQuery({
    queryKey: ['activity', 'history'],
    queryFn: () => activityService.history(2),
  });

  const [feed, setFeed] = useState<Array<ActivitySample & { id: string }>>([]);
  const [latest, setLatest] = useState<Record<string, number>>({});
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (live.data) {
      const seed: Record<string, number> = {};
      live.data.forEach((s) => (seed[s.activityType] = s.value));
      setLatest(seed);
    }
  }, [live.data]);

  useEffect(() => {
    const ws = openActivitySocket((msg) => {
      if (msg?.type === 'activity' && msg.payload) {
        const p = msg.payload as ActivitySample & { id: string };
        setLatest((prev) => ({ ...prev, [p.activityType]: p.value }));
        setFeed((prev) => [{ ...p }, ...prev].slice(0, 30));
      }
    });
    wsRef.current = ws;
    return () => {
      ws?.close();
    };
  }, []);

  const heartHistory = (history.data ?? []).filter((h) => h.activityType === 'heart_rate');
  const stepsHistory = (history.data ?? []).filter((h) => h.activityType === 'steps');

  return (
    <>
      <PageHeader
        title="Live activity"
        subtitle="Streamed via Apache Kafka in real-time."
        action={
          <span className="badge">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-neon animate-pulseSoft" />
            connected
          </span>
        }
      />

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {TYPES.map((t, i) => (
          <motion.div
            key={t.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.04 }}
            className="glass-card relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="label">{t.label}</div>
              <t.icon size={16} style={{ color: t.color }} />
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-3xl font-semibold tabular-nums">
                {(latest[t.key] ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
              <span className="text-white/50 text-xs">{t.unit}</span>
            </div>
            <div className="mt-3 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className="h-full rounded-full animate-pulseSoft"
                style={{ background: t.color, width: `${Math.min(100, (latest[t.key] ?? 0) / 2)}%` }}
              />
            </div>
          </motion.div>
        ))}
      </section>

      <section className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <h2 className="font-semibold mb-3">Heart rate (last 2h)</h2>
          {history.isLoading ? (
            <Skeleton className="h-[220px]" />
          ) : (
            <LineChart
              labels={heartHistory.map((h) =>
                new Date(h.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              )}
              series={[{ label: 'BPM', data: heartHistory.map((h) => Number(h.value)), color: '#F87171' }]}
              fill={false}
            />
          )}
        </Card>

        <Card>
          <h2 className="font-semibold mb-3">Live feed</h2>
          {feed.length === 0 ? (
            <div className="text-sm text-white/50 py-12 text-center">
              Waiting for events… try the simulator: <br />
              <code className="text-xs text-white/70">pnpm kafka:producer YOUR_USER_ID</code>
            </div>
          ) : (
            <ul className="space-y-2 max-h-[260px] overflow-y-auto">
              {feed.map((f) => (
                <li
                  key={f.id}
                  className="flex items-center justify-between text-sm border border-white/5 rounded-xl px-3 py-2"
                >
                  <span className="capitalize text-white/80">{f.activityType.replace('_', ' ')}</span>
                  <span className="text-white tabular-nums">
                    {Number(f.value).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-white/40 text-xs">
                    {new Date(f.recordedAt).toLocaleTimeString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      <section className="mt-6">
        <Card>
          <h2 className="font-semibold mb-3">Steps activity (last 2h)</h2>
          {history.isLoading ? (
            <Skeleton className="h-[220px]" />
          ) : (
            <LineChart
              labels={stepsHistory.map((h) =>
                new Date(h.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              )}
              series={[{ label: 'Steps', data: stepsHistory.map((h) => Number(h.value)), color: '#10B981' }]}
            />
          )}
        </Card>
      </section>

      <div className="mt-6 text-xs text-white/40 flex items-center gap-2">
        <Activity size={12} />
        Real-time stream: producer → Kafka topic → consumer → WebSocket → this page.
      </div>
    </>
  );
}
