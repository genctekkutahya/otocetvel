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
}

/** Crisp custom SVG suitcase icon (large or cabin size) */
const SuitcaseIcon: React.FC<{ variant: 'large' | 'cabin'; color: string }> = ({
  variant,
  color,
}) => {
  if (variant === 'large') {
    return (
      <svg
        className="w-6 h-8 shrink-0"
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
          fillOpacity="0.12"
          stroke={color}
          strokeWidth="1.6"
        />
        <line x1="9.5" y1="11.5" x2="9.5" y2="28" stroke={color} strokeWidth="1.15" strokeOpacity="0.55" />
        <line x1="18.5" y1="11.5" x2="18.5" y2="28" stroke={color} strokeWidth="1.15" strokeOpacity="0.55" />
        <circle cx="8" cy="33.5" r="1.5" fill={color} />
        <circle cx="20" cy="33.5" r="1.5" fill={color} />
      </svg>
    );
  }

  return (
    <svg
      className="w-5 h-6 shrink-0"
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
        fillOpacity="0.11"
        stroke={color}
        strokeWidth="1.5"
      />
      <line x1="11" y1="10" x2="11" y2="22.5" stroke={color} strokeWidth="1.1" strokeOpacity="0.55" />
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
    },
  ];

  const trunkDiff = pB.trunk_liters - pA.trunk_liters;
  const maxTrunk = Math.max(pA.trunk_liters, pB.trunk_liters, 600);

  return (
    <section aria-labelledby="diff-cards-heading" className="space-y-3">
      {/* Unboxed Editorial Section Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="diff-cards-heading"
          className="text-base sm:text-lg font-semibold tracking-tight text-[#1C1917]"
        >
          Teknik Ölçü Cetveli
        </h2>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#57534E]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: COLOR_A }}
              aria-hidden="true"
            />
            <span className="font-medium text-[#1C1917]">{carA.brand} {carA.model}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: COLOR_B }}
              aria-hidden="true"
            />
            <span className="font-medium text-[#1C1917]">{carB.brand} {carB.model}</span>
          </span>
        </div>
      </div>

      {/* Single Unified Architectural Comparison Ruler / Ledger */}
      <div className="rounded-xl bg-[#FAF8F4] border border-[#D6CFC2] overflow-hidden">
        {/* Column Header Bar */}
        <div className="hidden sm:grid sm:grid-cols-12 items-center gap-4 px-5 py-2.5 bg-[#EFECE3]/75 border-b border-[#DCD5C9] text-[11px] font-medium uppercase tracking-wider text-[#78716C]">
          <span className="col-span-3">Ölçü Kalemi</span>
          <span className="col-span-7">Oransal Karşılaştırma</span>
          <span className="col-span-2 text-right">Fark (B − A)</span>
        </div>

        {/* 7 Unified Ruler Rows */}
        <div className="divide-y divide-[#E7E1D6]">
          {metrics.map((m) => {
            const pctA = Math.max(8, Math.min(100, (m.valA / m.maxScale) * 100));
            const pctB = Math.max(8, Math.min(100, (m.valB / m.maxScale) * 100));

            const diffColor =
              m.diffNumber === 0
                ? 'text-[#78716C]'
                : m.diffNumber > 0
                  ? 'text-[#B84326]'
                  : 'text-[#1E3A8A]';

            return (
              <div
                key={m.id}
                className="px-4 sm:px-5 py-3 sm:py-3.5 grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4 hover:bg-[#F4F1EA]/55 transition-colors"
              >
                {/* Metric Name + Mobile Delta */}
                <div className="sm:col-span-3 flex items-baseline justify-between gap-2">
                  <span className="text-xs sm:text-sm font-medium text-[#1C1917]">
                    {m.label}
                  </span>
                  <span
                    className={`sm:hidden font-mono tabular-nums text-xs font-semibold whitespace-nowrap ${diffColor}`}
                  >
                    {m.diffLabel}
                  </span>
                </div>

                {/* Dual-Ink Proportional Ruler Bars */}
                <div className="sm:col-span-7 space-y-1.5">
                  {/* Car A Line */}
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: COLOR_A }}
                      aria-hidden="true"
                    />
                    <div className="flex-1 h-1.5 rounded-full bg-[#EAE4D9] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pctA}%`, backgroundColor: COLOR_A }}
                      />
                    </div>
                    <span className="w-[74px] text-right font-mono tabular-nums text-xs font-semibold text-[#1E3A8A] whitespace-nowrap shrink-0">
                      {m.formattedA}
                    </span>
                  </div>

                  {/* Car B Line */}
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: COLOR_B }}
                      aria-hidden="true"
                    />
                    <div className="flex-1 h-1.5 rounded-full bg-[#EAE4D9] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pctB}%`, backgroundColor: COLOR_B }}
                      />
                    </div>
                    <span className="w-[74px] text-right font-mono tabular-nums text-xs font-semibold text-[#B84326] whitespace-nowrap shrink-0">
                      {m.formattedB}
                    </span>
                  </div>
                </div>

                {/* Desktop Signed Delta */}
                <div className="hidden sm:block sm:col-span-2 text-right">
                  <span
                    className={`font-mono tabular-nums text-xs sm:text-sm font-semibold whitespace-nowrap ${diffColor}`}
                  >
                    {m.diffLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Integrated Trunk Volume & Suitcase Capacity Strip */}
        <div
          aria-labelledby="trunk-card-heading"
          className="border-t border-[#D6CFC2] bg-[#F4F1EA]/40"
        >
          <div className="px-4 sm:px-5 py-3 border-b border-[#E7E1D6] space-y-0.5">
            <div className="flex items-baseline justify-between gap-2">
              <h3
                id="trunk-card-heading"
                className="text-sm font-semibold text-[#1C1917]"
              >
                Bagaj Hacmi &amp; Valiz Kapasitesi
              </h3>
              <span
                className={`font-mono tabular-nums text-xs sm:text-sm font-semibold whitespace-nowrap ${
                  trunkDiff === 0
                    ? 'text-[#78716C]'
                    : trunkDiff > 0
                      ? 'text-[#B84326]'
                      : 'text-[#1E3A8A]'
                }`}
              >
                {formatDiffLiters(trunkDiff)}
              </span>
            </div>
            <p className="text-xs text-[#78716C]">
              Tatil ve günlük kullanım için tahmini büyük boy ve kabin boy valiz yerleşimi
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E7E1D6]">
            {[
              { car: carA, color: COLOR_A, pct: (pA.trunk_liters / maxTrunk) * 100 },
              { car: carB, color: COLOR_B, pct: (pB.trunk_liters / maxTrunk) * 100 },
            ].map(({ car, color, pct }) => (
              <div key={car.id} className="px-4 sm:px-5 py-3.5 space-y-2.5 bg-[#FAF8F4]">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-[#1C1917] truncate">
                      {car.brand} {car.model}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 shrink-0">
                    {car.practical.frunk_liters ? (
                      <span className="px-1.5 py-0.5 rounded bg-[#1E3A8A]/10 border border-[#1E3A8A]/25 font-mono text-[10px] font-semibold text-[#1E3A8A] whitespace-nowrap">
                        +{car.practical.frunk_liters} L Ön Bagaj
                      </span>
                    ) : null}
                    <span className="font-mono tabular-nums text-base sm:text-lg font-bold text-[#1C1917] whitespace-nowrap">
                      {car.practical.trunk_liters}{' '}
                      <span className="text-xs font-medium text-[#78716C]">L</span>
                    </span>
                  </div>
                </div>

                {/* Volume Proportional Ink Bar */}
                <div className="h-1.5 rounded-full bg-[#EAE4D9] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(10, Math.min(100, pct))}%`, backgroundColor: color }}
                  />
                </div>

                {/* Visual SVG Suitcase Lineup */}
                <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
                  <div
                    className="flex items-end gap-1.5"
                    aria-label={`${car.practical.large_suitcases} Büyük Valiz, ${car.practical.cabin_suitcases} Kabin Valizi`}
                  >
                    {Array.from({ length: car.practical.large_suitcases }).map((_, idx) => (
                      <SuitcaseIcon key={`l-${idx}`} variant="large" color={color} />
                    ))}
                    <span className="w-1.5" aria-hidden="true" />
                    {Array.from({ length: car.practical.cabin_suitcases }).map((_, idx) => (
                      <SuitcaseIcon key={`c-${idx}`} variant="cabin" color={color} />
                    ))}
                  </div>

                  <div className="text-xs text-[#57534E] font-mono tabular-nums">
                    <span>{car.practical.large_suitcases} Büyük Valiz</span>
                    <span className="text-[#A8A29E] mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{car.practical.cabin_suitcases} Kabin Valizi</span>
                  </div>
                </div>

                {car.practical.trunk_note && (
                  <p className="text-[11px] text-[#78716C] leading-snug pt-0.5">
                    {car.practical.trunk_note}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
