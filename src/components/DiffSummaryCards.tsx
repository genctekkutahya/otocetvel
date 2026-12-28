import React from 'react';
import type { Car } from '../types/car';
import {
  formatCm,
  formatDiffCm,
  formatDiffLiters,
  formatDiffMeters,
  formatMeters,
} from '../utils/calculations';
import { COLOR_A, COLOR_B } from './ComparisonStage';

export interface DiffSummaryCardsProps {
  carA: Car;
  carB: Car;
}

interface MetricRow {
  id: string;
  label: string;
  valA: number;
  valB: number;
  formattedA: string;
  formattedB: string;
  diffLabel: string;
  diffNumber: number;
  maxScale: number;
  smallerIsBetter?: boolean;
}

/** Crisp custom SVG suitcase icon (large or cabin size) */
const SuitcaseIcon: React.FC<{ variant: 'large' | 'cabin'; color: string }> = ({
  variant,
  color,
}) => {
  if (variant === 'large') {
    return (
      <svg
        className="w-7 h-9 shrink-0"
        viewBox="0 0 28 36"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M10 7V4.5C10 3.67 10.67 3 11.5 3H16.5C17.33 3 18 3.67 18 4.5V7"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <rect
          x="3.5"
          y="7.5"
          width="21"
          height="24.5"
          rx="3.5"
          fill={color}
          fillOpacity="0.16"
          stroke={color}
          strokeWidth="1.6"
        />
        <line x1="9.5" y1="11.5" x2="9.5" y2="28" stroke={color} strokeWidth="1.2" strokeOpacity="0.65" />
        <line x1="18.5" y1="11.5" x2="18.5" y2="28" stroke={color} strokeWidth="1.2" strokeOpacity="0.65" />
        <circle cx="8" cy="33.5" r="1.5" fill={color} />
        <circle cx="20" cy="33.5" r="1.5" fill={color} />
      </svg>
    );
  }

  return (
    <svg
      className="w-5 h-7 shrink-0"
      viewBox="0 0 22 30"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 6V3.8C8 3.36 8.36 3 8.8 3H13.2C13.64 3 14 3.36 14 3.8V6"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect
        x="3"
        y="6.5"
        width="16"
        height="19.5"
        rx="3"
        fill={color}
        fillOpacity="0.14"
        stroke={color}
        strokeWidth="1.5"
      />
      <line x1="11" y1="10" x2="11" y2="22.5" stroke={color} strokeWidth="1.1" strokeOpacity="0.6" />
      <circle cx="6.8" cy="27.5" r="1.3" fill={color} />
      <circle cx="15.2" cy="27.5" r="1.3" fill={color} />
    </svg>
  );
};

export const DiffSummaryCards: React.FC<DiffSummaryCardsProps> = ({ carA, carB }) => {
  const dA = carA.dimensions;
  const dB = carB.dimensions;
  const pA = carA.practical;
  const pB = carB.practical;

  const metrics: MetricRow[] = [
    {
      id: 'length',
      label: 'Uzunluk',
      valA: dA.length_mm,
      valB: dB.length_mm,
      formattedA: formatCm(dA.length_mm),
      formattedB: formatCm(dB.length_mm),
      diffLabel: formatDiffCm(dB.length_mm - dA.length_mm),
      diffNumber: dB.length_mm - dA.length_mm,
      maxScale: Math.max(dA.length_mm, dB.length_mm, 4800),
    },
    {
      id: 'width',
      label: 'Genişlik (Aynasız)',
      valA: dA.width_mm,
      valB: dB.width_mm,
      formattedA: formatCm(dA.width_mm),
      formattedB: formatCm(dB.width_mm),
      diffLabel: formatDiffCm(dB.width_mm - dA.width_mm),
      diffNumber: dB.width_mm - dA.width_mm,
      maxScale: Math.max(dA.width_mm, dB.width_mm, 2000),
    },
    {
      id: 'width-mirrors',
      label: 'Genişlik (Aynalı)',
      valA: dA.width_with_mirrors_mm,
      valB: dB.width_with_mirrors_mm,
      formattedA: formatCm(dA.width_with_mirrors_mm),
      formattedB: formatCm(dB.width_with_mirrors_mm),
      diffLabel: formatDiffCm(dB.width_with_mirrors_mm - dA.width_with_mirrors_mm),
      diffNumber: dB.width_with_mirrors_mm - dA.width_with_mirrors_mm,
      maxScale: Math.max(dA.width_with_mirrors_mm, dB.width_with_mirrors_mm, 2200),
    },
    {
      id: 'height',
      label: 'Yükseklik',
      valA: dA.height_mm,
      valB: dB.height_mm,
      formattedA: formatCm(dA.height_mm),
      formattedB: formatCm(dB.height_mm),
      diffLabel: formatDiffCm(dB.height_mm - dA.height_mm),
      diffNumber: dB.height_mm - dA.height_mm,
      maxScale: Math.max(dA.height_mm, dB.height_mm, 1900),
    },
    {
      id: 'wheelbase',
      label: 'Aks Mesafesi',
      valA: dA.wheelbase_mm,
      valB: dB.wheelbase_mm,
      formattedA: formatCm(dA.wheelbase_mm),
      formattedB: formatCm(dB.wheelbase_mm),
      diffLabel: formatDiffCm(dB.wheelbase_mm - dA.wheelbase_mm),
      diffNumber: dB.wheelbase_mm - dA.wheelbase_mm,
      maxScale: Math.max(dA.wheelbase_mm, dB.wheelbase_mm, 3000),
    },
    {
      id: 'ground-clearance',
      label: 'Yerden Yükseklik',
      valA: dA.ground_clearance_mm,
      valB: dB.ground_clearance_mm,
      formattedA: formatCm(dA.ground_clearance_mm),
      formattedB: formatCm(dB.ground_clearance_mm),
      diffLabel: formatDiffCm(dB.ground_clearance_mm - dA.ground_clearance_mm),
      diffNumber: dB.ground_clearance_mm - dA.ground_clearance_mm,
      maxScale: Math.max(dA.ground_clearance_mm, dB.ground_clearance_mm, 220),
    },
    {
      id: 'turning-circle',
      label: 'Dönüş Çapı',
      valA: pA.turning_circle_m,
      valB: pB.turning_circle_m,
      formattedA: formatMeters(pA.turning_circle_m),
      formattedB: formatMeters(pB.turning_circle_m),
      diffLabel: formatDiffMeters(pB.turning_circle_m - pA.turning_circle_m),
      diffNumber: pB.turning_circle_m - pA.turning_circle_m,
      maxScale: Math.max(pA.turning_circle_m, pB.turning_circle_m, 12.5),
      smallerIsBetter: true,
    },
  ];

  const trunkDiff = pB.trunk_liters - pA.trunk_liters;
  const maxTrunk = Math.max(pA.trunk_liters, pB.trunk_liters, 600);

  return (
    <section aria-labelledby="diff-cards-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="diff-cards-heading" className="text-base sm:text-lg font-semibold text-slate-100">
          Teknik Ölçü Farkları
        </h2>
        <p className="text-xs text-slate-400">
          Fark değerleri <span className="text-[#FB923C] font-medium">{carB.model}</span> —{' '}
          <span className="text-[#38BDF8] font-medium">{carA.model}</span> olarak gösterilir
        </p>
      </div>

      {/* 7 Core Dimension & Turning Circle Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {metrics.map((m) => {
          const pctA = Math.max(8, Math.min(100, (m.valA / m.maxScale) * 100));
          const pctB = Math.max(8, Math.min(100, (m.valB / m.maxScale) * 100));

          const diffColor =
            m.diffNumber === 0
              ? 'text-slate-400'
              : m.diffNumber > 0
                ? 'text-[#FB923C]'
                : 'text-[#38BDF8]';

          return (
            <article
              key={m.id}
              className="rounded-2xl bg-slate-900/65 border border-slate-800/90 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-medium text-slate-300">{m.label}</h3>
                <span className={`font-mono tabular-nums text-xs font-semibold whitespace-nowrap ${diffColor}`}>
                  {m.diffLabel}
                </span>
              </div>

              <div className="space-y-2.5">
                {/* Bar A */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400 truncate">{carA.model}</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-100 whitespace-nowrap">
                      {m.formattedA}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800/90 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pctA}%`, backgroundColor: COLOR_A }}
                    />
                  </div>
                </div>

                {/* Bar B */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400 truncate">{carB.model}</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-100 whitespace-nowrap">
                      {m.formattedB}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800/90 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pctB}%`, backgroundColor: COLOR_B }}
                    />
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Dedicated Trunk Volume & Suitcase Estimator Card */}
      <article
        aria-labelledby="trunk-card-heading"
        className="rounded-2xl bg-slate-900/65 border border-slate-800/90 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 id="trunk-card-heading" className="text-base font-semibold text-slate-100">
              Bagaj Hacmi &amp; Valiz Kapasitesi
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Günlük tatil ve aile kullanımı için tahmini büyük boy ve kabin boy valiz yerleşimi
            </p>
          </div>
          <span
            className={`font-mono tabular-nums text-sm font-semibold ${
              trunkDiff === 0
                ? 'text-slate-400'
                : trunkDiff > 0
                  ? 'text-[#FB923C]'
                  : 'text-[#38BDF8]'
            }`}
          >
            {formatDiffLiters(trunkDiff)}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { car: carA, color: COLOR_A, pct: (pA.trunk_liters / maxTrunk) * 100 },
            { car: carB, color: COLOR_B, pct: (pB.trunk_liters / maxTrunk) * 100 },
          ].map(({ car, color, pct }) => (
            <div
              key={car.id}
              className="rounded-xl bg-[#0B1120] border border-slate-800 p-4 space-y-3.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-slate-100 truncate">
                    {car.brand} {car.model}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-lg font-bold text-slate-50 whitespace-nowrap">
                  {car.practical.trunk_liters}{' '}
                  <span className="text-xs font-medium text-slate-400">L</span>
                </span>
              </div>

              {/* Volume proportional bar */}
              <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(10, Math.min(100, pct))}%`, backgroundColor: color }}
                />
              </div>

              {/* Visual SVG Suitcase Grid */}
              <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
                <div className="flex items-end gap-1.5" aria-label={`${car.practical.large_suitcases} Büyük Valiz, ${car.practical.cabin_suitcases} Kabin Valizi`}>
                  {Array.from({ length: car.practical.large_suitcases }).map((_, idx) => (
                    <SuitcaseIcon key={`l-${idx}`} variant="large" color={color} />
                  ))}
                  <span className="w-1.5" aria-hidden="true" />
                  {Array.from({ length: car.practical.cabin_suitcases }).map((_, idx) => (
                    <SuitcaseIcon key={`c-${idx}`} variant="cabin" color={color} />
                  ))}
                </div>

                <div className="text-xs text-slate-300 font-mono tabular-nums">
                  <span>{car.practical.large_suitcases} Büyük Valiz</span>
                  <span className="text-slate-600 mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{car.practical.cabin_suitcases} Kabin Valizi</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
};
