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
      <div className="relative w-full h-full bg-white">
        <img
          src={car.assets.photo}
          alt={`${car.brand} ${car.model} gerçek görünümü`}
          loading="lazy"
          className="w-full h-full object-cover select-none"
          draggable={false}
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
    <div className="relative w-full h-full bg-[#FAF8F4] flex items-center justify-center">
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
          stroke="#78716C"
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
      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#FAF8F4]/90 border border-[#D6CFC2] text-[10px] font-medium text-[#57534E]">
        Teknik Silüet
      </span>
    </div>
  );
};

export const VehiclePhotoComparison: React.FC<VehiclePhotoComparisonProps> = ({ carA, carB }) => {
  const [mode, setMode] = useState<PhotoMode>('side-by-side');
  const [splitPct, setSplitPct] = useState<number>(50);

  return (
    <section aria-labelledby="real-photo-comparison-heading" className="space-y-3.5">
      {/* Unboxed Editorial Header + Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-0.5">
          <h2
            id="real-photo-comparison-heading"
            className="text-base sm:text-lg font-semibold tracking-tight text-[#1C1917] flex items-center gap-2"
          >
            <Camera className="w-4 h-4 text-[#1E3A8A] shrink-0" aria-hidden="true" />
            <span>Gerçek Araç Görselleri</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#57534E]">
            Dış tasarım ve gövde oranlarını gerçek araç fotoğraflarıyla yan yana veya kaydırmalı kıyaslayın.
          </p>
        </div>

        <div
          role="group"
          aria-label="Gerçek Görsel Karşılaştırma Modu"
          className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl bg-[#EAE4D9] border border-[#D6CFC2] shrink-0"
        >
          <button
            type="button"
            aria-pressed={mode === 'side-by-side'}
            onClick={() => setMode('side-by-side')}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'side-by-side'
                ? 'bg-[#FAF8F4] text-[#1C1917] shadow-xs ring-1 ring-[#D6CFC2]'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Yan Yana</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === 'split'}
            onClick={() => setMode('split')}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'split'
                ? 'bg-[#FAF8F4] text-[#1C1917] shadow-xs ring-1 ring-[#D6CFC2]'
                : 'text-[#57534E] hover:text-[#1C1917]'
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
            { car: carA, color: COLOR_A, slotLabel: 'Araç A' },
            { car: carB, color: COLOR_B, slotLabel: 'Araç B' },
          ].map(({ car, color, slotLabel }) => (
            <article
              key={slotLabel}
              className="rounded-xl bg-[#FAF8F4] border border-[#D6CFC2] overflow-hidden flex flex-col"
            >
              {/* Pure White Studio Photo Frame (no dark scrims) */}
              <div className="relative aspect-video w-full overflow-hidden bg-white">
                <VehicleVisualFrame car={car} color={color} />
              </div>

              {/* Clean Typographic Caption Strip */}
              <div className="px-3.5 py-2.5 bg-[#FAF8F4] border-t border-[#E7E1D6] flex items-baseline justify-between gap-2">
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
                <span className="text-[11px] font-mono text-[#78716C] whitespace-nowrap shrink-0">
                  {car.segment} · {car.years}
                </span>
              </div>

              {/* 4-Column Hairline Spec Strip */}
              <dl className="grid grid-cols-4 divide-x divide-[#E7E1D6] border-t border-[#E7E1D6] bg-[#F4F1EA]/55 text-center">
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-[#78716C]">Uzunluk</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-[#1C1917] mt-0.5">
                    {formatCm(car.dimensions.length_mm)}
                  </dd>
                </div>
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-[#78716C]">Genişlik</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-[#1C1917] mt-0.5">
                    {formatCm(car.dimensions.width_mm)}
                  </dd>
                </div>
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-[#78716C]">Yükseklik</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-[#1C1917] mt-0.5">
                    {formatCm(car.dimensions.height_mm)}
                  </dd>
                </div>
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-[#78716C]">Bagaj</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-[#1C1917] mt-0.5">
                    {car.practical.trunk_liters} L
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative aspect-video max-h-[440px] w-full mx-auto rounded-xl overflow-hidden border border-[#D6CFC2] bg-white">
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

            {/* Vertical Architectural Divider & Drag Handle */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#B84326]"
              style={{ left: `${splitPct}%` }}
              aria-hidden="true"
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#FAF8F4] border-2 border-[#B84326] flex items-center justify-center text-[#B84326] shadow-md">
                <ArrowLeftRight className="w-4 h-4" />
              </div>
            </div>

            {/* Archival Corner Labels */}
            <div className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF8F4]/92 backdrop-blur-xs border border-[#D6CFC2] text-xs font-semibold text-[#1C1917]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: COLOR_A }}
                aria-hidden="true"
              />
              <span>
                {carA.brand} {carA.model}
              </span>
            </div>

            <div className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF8F4]/92 backdrop-blur-xs border border-[#D6CFC2] text-xs font-semibold text-[#1C1917]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: COLOR_B }}
                aria-hidden="true"
              />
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

          <div className="flex items-center justify-between gap-3 px-1 text-xs">
            <span className="font-medium text-[#1E3A8A]">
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
            <span className="font-medium text-[#B84326]">
              {carB.brand} {carB.model}
            </span>
          </div>
          <p className="text-[11px] text-[#78716C] px-1">
            Not: Gerçek fotoğraflarda çekim açısı ve mesafe modele göre değişebilir; 1:1 ölçekli üst üste çakıştırma için yukarıdaki Teknik Çizim sahnesini kullanın.
          </p>
        </div>
      )}
    </section>
  );
};
