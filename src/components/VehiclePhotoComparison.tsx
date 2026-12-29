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

  const L = car.dimensions.length_mm;
  const H = car.dimensions.height_mm;
  const padX = 520;
  const padTop = 360;
  const padBot = 320;
  const vbW = L + padX * 2;
  const vbH = H + padTop + padBot;

  return (
    <div className="relative w-full h-full bg-[#F5F6F8] flex items-center justify-center">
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
          stroke="#717887"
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
      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-[4px] bg-white/95 border border-[#E4E7EC] text-[10px] font-mono text-[#525866]">
        Teknik Silüet
      </span>
    </div>
  );
};

export const VehiclePhotoComparison: React.FC<VehiclePhotoComparisonProps> = ({ carA, carB }) => {
  const [mode, setMode] = useState<PhotoMode>('side-by-side');
  const [splitPct, setSplitPct] = useState<number>(50);

  return (
    <section aria-labelledby="real-photo-comparison-heading" className="space-y-4 pt-2 border-t border-[#E4E7EC]">
      {/* Unboxed Editorial Header + Mode Switcher */}
      <div className="pt-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="space-y-0.5">
          <h2
            id="real-photo-comparison-heading"
            className="text-lg sm:text-xl font-bold tracking-[-0.02em] text-[#0F1115] flex items-center gap-2"
          >
            <Camera className="w-4 h-4 text-[#0057FF] shrink-0" aria-hidden="true" />
            <span>Gerçek Araç Görselleri</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#525866]">
            Dış tasarım ve gövde oranlarını gerçek araç fotoğraflarıyla yan yana veya kaydırmalı kıyaslayın.
          </p>
        </div>

        <div
          role="group"
          aria-label="Gerçek Görsel Karşılaştırma Modu"
          className="grid grid-cols-2 sm:inline-flex p-1 rounded-[6px] bg-[#F5F6F8] border border-[#E4E7EC] shrink-0"
        >
          <button
            type="button"
            aria-pressed={mode === 'side-by-side'}
            onClick={() => setMode('side-by-side')}
            className={`min-h-[36px] px-3 py-1.5 rounded-[4px] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'side-by-side'
                ? 'bg-white text-[#0F1115] shadow-2xs ring-1 ring-[#D5DBE3]'
                : 'text-[#525866] hover:text-[#0F1115]'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Yan Yana</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === 'split'}
            onClick={() => setMode('split')}
            className={`min-h-[36px] px-3 py-1.5 rounded-[4px] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'split'
                ? 'bg-white text-[#0F1115] shadow-2xs ring-1 ring-[#D5DBE3]'
                : 'text-[#525866] hover:text-[#0F1115]'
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
              className="rounded-[6px] bg-white border border-[#E4E7EC] overflow-hidden flex flex-col"
            >
              {/* Pure Studio Photo Frame */}
              <div className="relative aspect-video w-full overflow-hidden bg-white">
                <VehicleVisualFrame car={car} color={color} />
              </div>

              {/* Clean Typographic Caption Strip */}
              <div className="px-4 py-2.5 bg-white border-t border-[#E4E7EC] flex items-baseline justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-[2px] shrink-0"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-[#0F1115] truncate">
                    {car.brand} {car.model}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#717887] whitespace-nowrap shrink-0">
                  {car.segment} · {car.years}
                </span>
              </div>

              {/* 4-Column Hairline Spec Strip */}
              <dl className="grid grid-cols-4 divide-x divide-[#E4E7EC] border-t border-[#E4E7EC] bg-[#F8F9FB] text-center">
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-[#717887]">Uzunluk</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-[#0F1115] mt-0.5">
                    {formatCm(car.dimensions.length_mm)}
                  </dd>
                </div>
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-[#717887]">Genişlik</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-[#0F1115] mt-0.5">
                    {formatCm(car.dimensions.width_mm)}
                  </dd>
                </div>
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-[#717887]">Yükseklik</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-[#0F1115] mt-0.5">
                    {formatCm(car.dimensions.height_mm)}
                  </dd>
                </div>
                <div className="px-2 py-2">
                  <dt className="text-[10px] text-[#717887]">Bagaj</dt>
                  <dd className="font-mono tabular-nums text-xs font-semibold text-[#0F1115] mt-0.5">
                    {car.practical.trunk_liters} L
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative aspect-video max-h-[440px] w-full mx-auto rounded-[6px] overflow-hidden border border-[#E4E7EC] bg-white">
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
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#0F1115]"
              style={{ left: `${splitPct}%` }}
              aria-hidden="true"
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-[4px] bg-white border-2 border-[#0F1115] flex items-center justify-center text-[#0F1115] shadow-md">
                <ArrowLeftRight className="w-4 h-4" />
              </div>
            </div>

            {/* Corner Labels */}
            <div className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-white/92 backdrop-blur-xs border border-[#E4E7EC] text-xs font-semibold text-[#0F1115]">
              <span
                className="w-2 h-2 rounded-[2px] shrink-0"
                style={{ backgroundColor: COLOR_A }}
                aria-hidden="true"
              />
              <span>
                {carA.brand} {carA.model}
              </span>
            </div>

            <div className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-white/92 backdrop-blur-xs border border-[#E4E7EC] text-xs font-semibold text-[#0F1115]">
              <span
                className="w-2 h-2 rounded-[2px] shrink-0"
                style={{ backgroundColor: COLOR_B }}
                aria-hidden="true"
              />
              <span>
                {carB.brand} {carB.model}
              </span>
            </div>

            {/* Transparent full-surface range input */}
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
            <span className="font-semibold text-[#0057FF]">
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
            <span className="font-semibold text-[#FF4D00]">
              {carB.brand} {carB.model}
            </span>
          </div>
          <p className="text-[11px] text-[#717887] text-center">
            Not: Gerçek fotoğraflar farklı kamera mesafelerinden çekildiği için tasarım kıyaslaması içindir; birebir boyut farkı yukarıdaki 1:1 mm teknik çizimde gösterilir.
          </p>
        </div>
      )}
    </section>
  );
};
