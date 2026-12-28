import React, { useState } from 'react';
import { ArrowLeftRight, Camera, Columns2, SlidersHorizontal } from 'lucide-react';
import type { Car } from '../types/car';
import { formatCm } from '../utils/calculations';
import { CarBlueprintSvg } from './CarBlueprintSvg';
import { COLOR_A, COLOR_B } from './ComparisonStage';

export interface VehiclePhotoComparisonProps {
  carA: Car;
  carB: Car;
}

type PhotoMode = 'side-by-side' | 'split';

const VehicleVisualFrame: React.FC<{ car: Car; color: string }> = ({ car, color }) => {
  if (car.assets.photo) {
    return (
      <div className="relative w-full h-full bg-[#070C17]">
        <img
          src={car.assets.photo}
          alt={`${car.brand} ${car.model} gerçek görünümü`}
          loading="lazy"
          className="w-full h-full object-cover select-none"
          draggable={false}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#070C17]/85 via-[#070C17]/30 to-transparent"
          aria-hidden="true"
        />
      </div>
    );
  }

  // Graceful CAD blueprint fallback for models without a real photograph
  const L = car.dimensions.length_mm;
  const H = car.dimensions.height_mm;
  const padX = 520;
  const padTop = 360;
  const padBot = 320;
  const vbW = L + padX * 2;
  const vbH = H + padTop + padBot;

  return (
    <div className="relative w-full h-full bg-[#070C17] flex items-center justify-center">
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full"
        aria-label={`${car.brand} ${car.model} teknik silüet görünümü`}
      >
        <line
          x1={140}
          y1={padTop + H}
          x2={vbW - 140}
          y2={padTop + H}
          stroke="#475569"
          strokeWidth={1.4}
          vectorEffect="non-scaling-stroke"
        />
        <CarBlueprintSvg
          car={car}
          view="side"
          color={color}
          transform={`translate(${padX}, ${padTop})`}
        />
      </svg>
      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-900/85 border border-slate-700/80 text-[10px] font-medium text-slate-300">
        Teknik Silüet
      </span>
    </div>
  );
};

export const VehiclePhotoComparison: React.FC<VehiclePhotoComparisonProps> = ({ carA, carB }) => {
  const [mode, setMode] = useState<PhotoMode>('side-by-side');
  const [splitPct, setSplitPct] = useState<number>(50);

  return (
    <section
      aria-labelledby="real-photo-comparison-heading"
      className="rounded-2xl bg-slate-900/55 border border-slate-800 p-4 sm:p-5 space-y-4"
    >
      {/* Header + Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-0.5">
          <h2
            id="real-photo-comparison-heading"
            className="text-base sm:text-lg font-semibold text-slate-100 flex items-center gap-2"
          >
            <Camera className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
            <span>Gerçek Araç Görselleri</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Dış tasarım ve gövde oranlarını gerçek araç fotoğraflarıyla yan yana veya kaydırmalı olarak kıyaslayın.
          </p>
        </div>

        <div
          role="group"
          aria-label="Gerçek Görsel Karşılaştırma Modu"
          className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl bg-[#0B1120] border border-slate-800 shrink-0"
        >
          <button
            type="button"
            aria-pressed={mode === 'side-by-side'}
            onClick={() => setMode('side-by-side')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'side-by-side'
                ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Yan Yana</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === 'split'}
            onClick={() => setMode('split')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'split'
                ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Bölünmüş Kıyas</span>
          </button>
        </div>
      </div>

      {mode === 'side-by-side' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { car: carA, color: COLOR_A, slotLabel: 'Araç A', ringClass: 'border-sky-500/30' },
            { car: carB, color: COLOR_B, slotLabel: 'Araç B', ringClass: 'border-amber-500/30' },
          ].map(({ car, color, slotLabel, ringClass }) => (
            <article
              key={slotLabel}
              className={`rounded-xl bg-[#0B1120] border ${ringClass} overflow-hidden flex flex-col`}
            >
              <div className="relative aspect-video w-full overflow-hidden">
                <VehicleVisualFrame car={car} color={color} />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#0B1120]/85 backdrop-blur-sm border border-slate-700/80">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-slate-50">
                      {car.brand} {car.model}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-[#0B1120]/80 backdrop-blur-sm border border-slate-700/70 text-[11px] font-mono text-slate-300">
                    {car.segment} · {car.years}
                  </span>
                </div>
              </div>

              <dl className="grid grid-cols-4 divide-x divide-slate-800/80 border-t border-slate-800/80 bg-slate-900/50 text-center">
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-slate-400">Uzunluk</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-slate-100 mt-0.5">
                    {formatCm(car.dimensions.length_mm)}
                  </dd>
                </div>
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-slate-400">Genişlik</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-slate-100 mt-0.5">
                    {formatCm(car.dimensions.width_mm)}
                  </dd>
                </div>
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-slate-400">Yükseklik</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-slate-100 mt-0.5">
                    {formatCm(car.dimensions.height_mm)}
                  </dd>
                </div>
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-slate-400">Bagaj</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-slate-100 mt-0.5">
                    {car.practical.trunk_liters} L
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative aspect-video max-h-[440px] w-full mx-auto rounded-xl overflow-hidden border border-slate-700/80 bg-[#070C17]">
            {/* Base layer: Vehicle B (right side) */}
            <div className="absolute inset-0">
              <VehicleVisualFrame car={carB} color={COLOR_B} />
            </div>

            {/* Clipped top layer: Vehicle A (left side) */}
            <div
              className="absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            >
              <VehicleVisualFrame car={carA} color={COLOR_A} />
            </div>

            {/* Vertical Divider & Drag Handle */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white/90 shadow-[0_0_12px_rgba(15,23,42,0.9)]"
              style={{ left: `${splitPct}%` }}
              aria-hidden="true"
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0B1120]/95 border-2 border-white/90 flex items-center justify-center text-white shadow-lg">
                <ArrowLeftRight className="w-4 h-4" />
              </div>
            </div>

            {/* Corner Labels */}
            <div className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B1120]/85 backdrop-blur-sm border border-sky-500/45 text-xs font-semibold text-slate-50">
              <span className="w-2 h-2 rounded-full bg-[#38BDF8]" aria-hidden="true" />
              <span>
                {carA.brand} {carA.model}
              </span>
            </div>

            <div className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B1120]/85 backdrop-blur-sm border border-amber-500/45 text-xs font-semibold text-slate-50">
              <span className="w-2 h-2 rounded-full bg-[#FB923C]" aria-hidden="true" />
              <span>
                {carB.brand} {carB.model}
              </span>
            </div>

            {/* Transparent full-surface range input for pointer & keyboard dragging */}
            <input
              type="range"
              min={5}
              max={95}
              step={1}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              aria-label="Görsel karşılaştırma bölme çubuğu"
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
            />
          </div>

          <div className="flex items-center justify-between gap-3 px-1 text-xs text-slate-400">
            <span className="font-medium text-sky-300">
              {carA.brand} {carA.model}
            </span>
            <input
              type="range"
              min={5}
              max={95}
              step={1}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              aria-label="Görsel bölme yüzdesi"
              className="cad-slider flex-1 max-w-xs"
            />
            <span className="font-medium text-amber-300">
              {carB.brand} {carB.model}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
