'use client';

import { Bar } from 'react-chartjs-2';
import { ensureChartRegistered } from './registerChart';

ensureChartRegistered();

type Props = {
  labels: string[];
  series: Array<{ label: string; data: number[]; color: string }>;
  height?: number;
  stacked?: boolean;
};

export function BarChart({ labels, series, height = 240, stacked = false }: Props) {
  return (
    <div style={{ height }}>
      <Bar
        data={{
          labels,
          datasets: series.map((s) => ({
            label: s.label,
            data: s.data,
            backgroundColor: s.color,
            borderRadius: 6,
            maxBarThickness: 28,
          })),
        }}
        options={{
          maintainAspectRatio: false,
          responsive: true,
          plugins: { legend: { labels: { usePointStyle: true } } },
          scales: {
            x: { stacked, grid: { display: false } },
            y: { stacked, grid: { color: 'rgba(255,255,255,0.05)' } },
          },
        }}
      />
    </div>
  );
}
