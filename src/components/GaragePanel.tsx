import React from 'react';
import { Car as CarIcon, Ruler } from 'lucide-react';
import type { Car, GarageClearanceResult } from '../types/car';
import { GARAGE_PRESETS } from '../data/cars';
import { calculateGarageClearance, formatCm } from '../utils/calculations';
import { COLOR_A, COLOR_B } from './ComparisonStage';

export interface GaragePanelProps {
  carA: Car;
  carB: Car;
  garageWidthCm: number;
  garageLengthCm: number;
  onGarageWidthChange: (cm: number) => void;
  onGarageLengthChange: (cm: number) => void;
  mirrorsFolded: boolean;
  onMirrorsFoldedChange: (folded: boolean) => void;
}

const statusToneClasses = (status: GarageClearanceResult['status']) => {
  if (status === 'comfortable') {
    return 'bg-emerald-500/12 border-emerald-500/35 text-emerald-300';
  }
  if (status === 'tight') {
    return 'bg-amber-500/12 border-amber-500/35 text-amber-300';
  }
  return 'bg-rose-500/15 border-rose-500/45 text-rose-300';
};

export const GaragePanel: React.FC<GaragePanelProps> = ({
  carA,
  carB,
  garageWidthCm,
  garageLengthCm,
  onGarageWidthChange,
  onGarageLengthChange,
  mirrorsFolded,
  onMirrorsFoldedChange,
}) => {
  const resultA = calculateGarageClearance(carA, garageWidthCm, garageLengthCm, mirrorsFolded);
  const resultB = calculateGarageClearance(carB, garageWidthCm, garageLengthCm, mirrorsFolded);

  const handleNumericInput = (raw: string, setter: (v: number) => void, min: number, max: number) => {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    setter(Math.min(max, Math.max(min, parsed)));
  };

  const renderCarCard = (car: Car, result: GarageClearanceResult, color: string) => {
    return (
      <div className="rounded-xl bg-[#0B1120] border border-slate-800 p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: color }}
              aria-hidden="true"
            />
            <h3 className="text-sm sm:text-base font-semibold text-slate-100 truncate">
              {car.brand} {car.model}
            </h3>
          </div>
          <span
            className={`px-2.5 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap ${statusToneClasses(
              result.status
            )}`}
          >
            {result.statusLabel}
          </span>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 border-t border-slate-800/80">
          <div className="rounded-lg bg-slate-900/70 px-3 py-2.5">
            <dt className="text-[11px] text-slate-400">Ön + Arka Boşluk</dt>
            <dd
              className={`mt-1 font-mono tabular-nums text-sm sm:text-base font-semibold ${
                result.frontRearMarginMm < 0
                  ? 'text-rose-400'
                  : result.frontRearMarginMm < 250
                    ? 'text-amber-300'
                    : 'text-slate-100'
              }`}
            >
              {formatCm(result.frontRearMarginMm)}
            </dd>
          </div>

          <div className="rounded-lg bg-slate-900/70 px-3 py-2.5">
            <dt className="text-[11px] text-slate-400">Ortalanırsa Sağ/Sol Payı</dt>
            <dd
              className={`mt-1 font-mono tabular-nums text-sm sm:text-base font-semibold ${
                result.sideMarginPerSideMm < 0
                  ? 'text-rose-400'
                  : result.sideMarginPerSideMm < 150
                    ? 'text-amber-300'
                    : 'text-slate-100'
              }`}
            >
              {formatCm(result.sideMarginPerSideMm)}
            </dd>
          </div>

          <div className="rounded-lg bg-slate-900/70 px-3 py-2.5">
            <dt className="text-[11px] text-slate-400">Sağa Yanaşırsa Sürücü Kapı Payı</dt>
            <dd
              className={`mt-1 font-mono tabular-nums text-sm sm:text-base font-semibold ${
                result.driverDoorClearanceMm < 300
                  ? 'text-rose-400'
                  : result.driverDoorClearanceMm < 450
                    ? 'text-amber-300'
                    : 'text-emerald-300'
              }`}
            >
              {formatCm(result.driverDoorClearanceMm)}
            </dd>
          </div>
        </dl>

        <p className="text-[11px] text-slate-400 font-mono tabular-nums">
          Hesaplanan genişlik ({mirrorsFolded ? 'Aynalar Katlı' : 'Aynalar Açık'}):{' '}
          <span className="text-slate-200">{formatCm(result.effectiveWidthMm)}</span> · Gövde:{' '}
          <span className="text-slate-200">{formatCm(car.dimensions.width_mm)}</span>
        </p>
      </div>
    );
  };

  return (
    <section
      aria-labelledby="garage-panel-heading"
      className="rounded-2xl bg-slate-900/60 border border-slate-800 p-4 sm:p-5 space-y-5"
    >
      {/* Panel Header + Mirror Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-0.5">
          <h2 id="garage-panel-heading" className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Ruler className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span>Garaj ve Park Yeri Sığma Analizi</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Sağ duvara 15 cm yanaşıldığında kalan sürücü kapısı açılma payı gövde genişliğiyle hesaplanır.
          </p>
        </div>

        {/* Mirrors Open / Folded Segmented Toggle */}
        <div
          role="group"
          aria-label="Yan Ayna Durumu"
          className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl bg-[#0B1120] border border-slate-800 shrink-0"
        >
          <button
            type="button"
            aria-pressed={!mirrorsFolded}
            onClick={() => onMirrorsFoldedChange(false)}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              !mirrorsFolded
                ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Aynalar Açık
          </button>
          <button
            type="button"
            aria-pressed={mirrorsFolded}
            onClick={() => onMirrorsFoldedChange(true)}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mirrorsFolded
                ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Aynalar Katlı
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        {GARAGE_PRESETS.map((preset) => {
          const isActive =
            Math.round(garageWidthCm) === preset.widthCm &&
            Math.round(garageLengthCm) === preset.lengthCm;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onGarageWidthChange(preset.widthCm);
                onGarageLengthChange(preset.lengthCm);
              }}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                  : 'bg-[#0B1120] border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Custom Numeric Inputs */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor="garage-width-input"
            className="block text-xs font-medium text-slate-300"
          >
            Garaj Genişliği (cm)
          </label>
          <input
            id="garage-width-input"
            type="number"
            inputMode="numeric"
            min={150}
            max={450}
            step={5}
            value={garageWidthCm}
            onChange={(e) => handleNumericInput(e.target.value, onGarageWidthChange, 150, 450)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-700 focus:border-sky-400 focus:outline-none font-mono tabular-nums text-sm font-semibold text-slate-100"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="garage-length-input"
            className="block text-xs font-medium text-slate-300"
          >
            Garaj Uzunluğu (cm)
          </label>
          <input
            id="garage-length-input"
            type="number"
            inputMode="numeric"
            min={350}
            max={700}
            step={10}
            value={garageLengthCm}
            onChange={(e) => handleNumericInput(e.target.value, onGarageLengthChange, 350, 700)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0B1120] border border-slate-700 focus:border-sky-400 focus:outline-none font-mono tabular-nums text-sm font-semibold text-slate-100"
          />
        </div>
      </div>

      {/* Real-Time Clearance Breakdown Cards for Both Vehicles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {renderCarCard(carA, resultA, COLOR_A)}
        {renderCarCard(carB, resultB, COLOR_B)}
      </div>

      <div className="flex items-center gap-2 text-[11px] text-slate-500">
        <CarIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          Kapı açılma konforu için en az 45 cm önerilir; 45 cm altı dar iniş-biniş uyarısı verir.
        </span>
      </div>
    </section>
  );
};
