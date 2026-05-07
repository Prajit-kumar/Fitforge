'use client';

import { Line } from 'react-chartjs-2';
import { ensureChartRegistered } from './registerChart';

ensureChartRegistered();

type Props = {
  labels: string[];
  series: Array<{ label: string; data: number[]; color: string }>;
  height?: number;
  fill?: boolean;
};

export function LineChart({ labels, series, height = 240, fill = true }: Props) {
  return (
    <div style={{ height }}>
      <Line
        data={{
          labels,
          datasets: series.map((s) => ({
            label: s.label,
            data: s.data,
            borderColor: s.color,
            backgroundColor: fill ? `${s.color}33` : 'transparent',
            tension: 0.35,
            fill,
            pointRadius: 0,
            pointHoverRadius: 4,
            borderWidth: 2,
          })),
        }}
        options={{
          maintainAspectRatio: false,
          responsive: true,
          plugins: {
            legend: { labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true } },
            tooltip: { mode: 'index', intersect: false },
          },
          interaction: { mode: 'nearest', axis: 'x', intersect: false },
          scales: {
            x: { grid: { display: false } },
            y: { grid: { color: 'rgba(255,255,255,0.05)' } },
          },
        }}
      />
    </div>
  );
}
