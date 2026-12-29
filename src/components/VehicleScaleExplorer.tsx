import React, { useMemo, useState } from 'react';
import type { Car } from '../types/car';
import { formatCm, formatMeters } from '../utils/calculations';
import { COLOR_A, COLOR_B } from './ComparisonStage';

export interface VehicleScaleExplorerProps {
  cars: Car[];
  carA: Car;
  carB: Car;
  onAssignCarA: (car: Car) => void;
  onAssignCarB: (car: Car) => void;
}

type ScaleMetricId =
  | 'length'
  | 'width'
  | 'height'
  | 'ground'
  | 'trunk'
  | 'turning';

interface ScaleMetricConfig {
  id: ScaleMetricId;
  label: string;
  subtitle: string;
  sortDir: 'desc' | 'asc';
  getValue: (car: Car) => number;
  formatValue: (car: Car) => string;
}

const SCALE_METRICS: ScaleMetricConfig[] = [
  {
    id: 'length',
    label: 'Uzunluk',
    subtitle: 'En uzun gövdeden en kompakt şehir otomobiline (cm)',
    sortDir: 'desc',
    getValue: (c) => c.dimensions.length_mm,
    formatValue: (c) => formatCm(c.dimensions.length_mm),
  },
  {
    id: 'width',
    label: 'Genişlik',
    subtitle: 'Aynasız gövde genişliğine göre dar otopark sıralaması (cm)',
    sortDir: 'desc',
    getValue: (c) => c.dimensions.width_mm,
    formatValue: (c) => formatCm(c.dimensions.width_mm),
  },
  {
    id: 'height',
    label: 'Yükseklik',
    subtitle: 'Tavan yüksekliği sıralaması — SUV, ticari ve sedan farkı (cm)',
    sortDir: 'desc',
    getValue: (c) => c.dimensions.height_mm,
    formatValue: (c) => formatCm(c.dimensions.height_mm),
  },
  {
    id: 'ground',
    label: 'Yerden Yükseklik',
    subtitle: 'Araç gövdesinin zeminden yüksekliğine göre sıralama (cm)',
    sortDir: 'desc',
    getValue: (c) => c.dimensions.ground_clearance_mm,
    formatValue: (c) => formatCm(c.dimensions.ground_clearance_mm),
  },
  {
    id: 'trunk',
    label: 'Bagaj Hacmi',
    subtitle: 'Resmi litre kapasitesine göre tatil ve aile bagajı sıralaması (L)',
    sortDir: 'desc',
    getValue: (c) => c.practical.trunk_liters,
    formatValue: (c) => `${c.practical.trunk_liters} L`,
  },
  {
    id: 'turning',
    label: 'En Kıvrak',
    subtitle: 'En dar dönüş çapından başlayarak şehir içi manevra sıralaması (m)',
    sortDir: 'asc',
    getValue: (c) => c.practical.turning_circle_m,
    formatValue: (c) => formatMeters(c.practical.turning_circle_m),
  },
];

export const VehicleScaleExplorer: React.FC<VehicleScaleExplorerProps> = ({
  cars,
  carA,
  carB,
  onAssignCarA,
  onAssignCarB,
}) => {
  const [activeMetricId, setActiveMetricId] = useState<ScaleMetricId>('trunk');
  const [showAll, setShowAll] = useState(false);

  const activeMetric = SCALE_METRICS.find((m) => m.id === activeMetricId) ?? SCALE_METRICS[0];

  const ranked = useMemo(() => {
    const copy = [...cars];
    copy.sort((x, y) => {
      const vx = activeMetric.getValue(x);
      const vy = activeMetric.getValue(y);
      return activeMetric.sortDir === 'desc' ? vy - vx : vx - vy;
    });
    return copy;
  }, [cars, activeMetric]);

  const maxVal = useMemo(
    () => Math.max(...ranked.map((c) => activeMetric.getValue(c)), 1),
    [ranked, activeMetric]
  );

  const visibleCars = showAll ? ranked : ranked.slice(0, 8);

  return (
    <section
      id="scale-atlas-section"
      aria-labelledby="scale-explorer-heading"
      data-testid="vehicle-scale-explorer"
      className="scroll-mt-16 md:scroll-mt-24 space-y-4 pt-2 border-t border-[#E4E7EC]"
    >
      <div className="pt-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-mono text-[#0057FF] font-semibold">
            {cars.length} Model Canlı Ölçü Sıralaması
          </p>
          <h2
            id="scale-explorer-heading"
            className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0F1115]"
          >
            Türkiye Ölçü Atlası
          </h2>
          <p className="text-xs sm:text-sm text-[#525866]">{activeMetric.subtitle}</p>
        </div>

        {/* Metric Switcher Tabs (Swipeable single-row on mobile, wrapped on desktop) */}
        <div
          role="tablist"
          aria-label="Sıralama Ölçütü"
          className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1 p-1 rounded-[6px] bg-[#F5F6F8] border border-[#E4E7EC]"
        >
          {SCALE_METRICS.map((metric) => {
            const active = metric.id === activeMetricId;
            return (
              <button
                key={metric.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveMetricId(metric.id)}
                className={`min-h-[40px] sm:min-h-[34px] px-3 py-1 rounded-[5px] sm:rounded-[4px] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#0F1115] shadow-2xs ring-1 ring-[#D5DBE3]'
                    : 'text-[#525866] hover:text-[#0F1115]'
                }`}
              >
                {metric.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Swiss Horizontal Scale Ledger */}
      <div className="border border-[#E4E7EC] rounded-[6px] bg-white overflow-hidden">
        <div className="divide-y divide-[#ECEFF3]">
          {visibleCars.map((car, index) => {
            const isA = car.id === carA.id;
            const isB = car.id === carB.id;
            const rawVal = activeMetric.getValue(car);
            const pct = Math.max(12, Math.min(100, (rawVal / maxVal) * 100));
            const barColor = isA ? COLOR_A : isB ? COLOR_B : '#0F1115';
            const barOpacity = isA || isB ? 1 : 0.2;

            return (
              <div
                key={car.id}
                className={`px-3.5 sm:px-5 py-3 sm:py-2.5 grid grid-cols-12 items-center gap-x-2 gap-y-2 sm:gap-4 transition-colors ${
                  isA
                    ? 'bg-[#0057FF]/[0.04]'
                    : isB
                      ? 'bg-[#FF4D00]/[0.04]'
                      : 'hover:bg-[#F8F9FB]'
                }`}
              >
                {/* Rank + Photo Thumbnail + Car Name */}
                <div className="col-span-8 sm:col-span-5 flex items-center gap-2.5 min-w-0">
                  <span className="font-mono tabular-nums text-[11px] font-semibold text-[#717887] w-5 shrink-0">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  {car.assets.photo && (
                    <img
                      src={car.assets.photo}
                      alt=""
                      loading="lazy"
                      className="w-11 h-7 rounded-[3px] object-cover border border-[#E4E7EC] shrink-0"
                    />
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[13px] font-semibold text-[#0F1115] truncate">
                        {car.brand} {car.model}
                      </span>
                      {isA && (
                        <span className="font-mono text-[10px] font-bold text-[#0057FF] shrink-0">
                          [A]
                        </span>
                      )}
                      {isB && (
                        <span className="font-mono text-[10px] font-bold text-[#FF4D00] shrink-0">
                          [B]
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#717887] block truncate">
                      {car.segment}
                    </span>
                  </div>
                </div>

                {/* Proportional Scale Bar + Numeric Value */}
                <div className="col-span-4 sm:col-span-5 flex items-center justify-end sm:justify-start gap-2.5">
                  <div className="hidden sm:block flex-1 h-1.5 rounded-full bg-[#ECEFF3] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: barColor,
                        opacity: barOpacity,
                      }}
                    />
                  </div>
                  <span
                    className={`font-mono tabular-nums text-[13px] font-semibold whitespace-nowrap ${
                      isA
                        ? 'text-[#0057FF]'
                        : isB
                          ? 'text-[#FF4D00]'
                          : 'text-[#0F1115]'
                    }`}
                  >
                    {activeMetric.formatValue(car)}
                  </span>
                </div>

                {/* Mobile Full-Width Proportional Scale Bar */}
                <div className="col-span-12 sm:hidden h-1.5 rounded-full bg-[#ECEFF3] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: barColor,
                      opacity: barOpacity,
                    }}
                  />
                </div>

                {/* Instant Compare Assign Buttons */}
                <div className="col-span-12 sm:col-span-2 grid grid-cols-2 sm:flex items-center justify-end gap-2 sm:gap-1.5 pt-0.5 sm:pt-0">
                  <button
                    type="button"
                    disabled={isA}
                    onClick={() => onAssignCarA(car)}
                    aria-label={`${car.brand} ${car.model} aracını Araç A olarak seç`}
                    className={`min-h-[38px] sm:min-h-[28px] px-2.5 sm:px-2 py-1 sm:py-0.5 rounded-[5px] sm:rounded-[3px] text-xs sm:text-[11px] font-mono font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      isA
                        ? 'bg-[#0057FF] border-[#0057FF] text-white cursor-default'
                        : 'bg-white border-[#E4E7EC] text-[#525866] hover:border-[#0057FF] hover:text-[#0057FF]'
                    }`}
                  >
                    A Yap
                  </button>
                  <button
                    type="button"
                    disabled={isB}
                    onClick={() => onAssignCarB(car)}
                    aria-label={`${car.brand} ${car.model} aracını Araç B olarak seç`}
                    className={`min-h-[38px] sm:min-h-[28px] px-2.5 sm:px-2 py-1 sm:py-0.5 rounded-[5px] sm:rounded-[3px] text-xs sm:text-[11px] font-mono font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      isB
                        ? 'bg-[#FF4D00] border-[#FF4D00] text-white cursor-default'
                        : 'bg-white border-[#E4E7EC] text-[#525866] hover:border-[#FF4D00] hover:text-[#FF4D00]'
                    }`}
                  >
                    B Yap
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Show All / Collapse Footer Bar */}
        <div className="px-4 py-3 sm:py-2.5 bg-[#F8F9FB] border-t border-[#E4E7EC] flex items-center justify-between gap-3">
          <span className="text-[11px] font-mono text-[#717887] tabular-nums">
            {visibleCars.length} / {ranked.length} model gösteriliyor
          </span>
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="min-h-[40px] sm:min-h-[32px] px-3.5 sm:px-3 py-1.5 sm:py-1 rounded-[5px] sm:rounded-[4px] bg-white hover:bg-[#0F1115] border border-[#D5DBE3] hover:border-[#0F1115] text-xs font-medium text-[#0F1115] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            {showAll ? 'İlk 8 Modeli Göster' : `Tüm ${ranked.length} Modeli Göster`}
          </button>
        </div>
      </div>
    </section>
  );
};
