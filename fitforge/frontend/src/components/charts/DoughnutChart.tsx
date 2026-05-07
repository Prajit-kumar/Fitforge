'use client';

import { Doughnut } from 'react-chartjs-2';
import { ensureChartRegistered } from './registerChart';

ensureChartRegistered();

type Props = {
  labels: string[];
  data: number[];
  colors: string[];
  centerLabel?: string;
  height?: number;
};

export function DoughnutChart({ labels, data, colors, centerLabel, height = 220 }: Props) {
  return (
    <div className="relative" style={{ height }}>
      <Doughnut
        data={{
          labels,
          datasets: [
            {
              data,
              backgroundColor: colors,
              borderColor: 'rgba(11,15,25,0.8)',
              borderWidth: 4,
              hoverOffset: 6,
            },
          ],
        }}
        options={{
          maintainAspectRatio: false,
          responsive: true,
          cutout: '70%',
          plugins: {
            legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } },
          },
        }}
      />
      {centerLabel ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <div className="text-xs text-white/50">Total</div>
            <div className="text-xl font-semibold">{centerLabel}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
