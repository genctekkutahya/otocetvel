import React from 'react';
import { Compass } from 'lucide-react';
import type { Car } from '../types/car';
import {
  calculateGarageClearance,
  evaluateCurbClearance,
  formatCm,
  formatDiffLiters,
} from '../utils/calculations';
import { COLOR_A, COLOR_B } from './ComparisonStage';

export interface VerdictSummaryCardProps {
  carA: Car;
  carB: Car;
  garageWidthCm: number;
  garageLengthCm: number;
  mirrorsFolded: boolean;
}

function describeDelta(deltaMm: number, positiveWord: string, negativeWord: string): string {
  const abs = Math.abs(Math.round(deltaMm));
  if (abs < 5) return 'neredeyse aynı ölçüde';
  return `${formatCm(abs)} daha ${deltaMm > 0 ? positiveWord : negativeWord}`;
}

export const VerdictSummaryCard: React.FC<VerdictSummaryCardProps> = ({
  carA,
  carB,
  garageWidthCm,
  garageLengthCm,
  mirrorsFolded,
}) => {
  const lengthDiffMm = carB.dimensions.length_mm - carA.dimensions.length_mm;
  const mirrorWidthDiffMm =
    carB.dimensions.width_with_mirrors_mm - carA.dimensions.width_with_mirrors_mm;
  const gcDiffMm =
    carB.dimensions.ground_clearance_mm - carA.dimensions.ground_clearance_mm;
  const trunkDiffL = carB.practical.trunk_liters - carA.practical.trunk_liters;

  const garA = calculateGarageClearance(carA, garageWidthCm, garageLengthCm, mirrorsFolded);
  const garB = calculateGarageClearance(carB, garageWidthCm, garageLengthCm, mirrorsFolded);
  const curbB = evaluateCurbClearance(carB.dimensions.ground_clearance_mm);

  const lengthPhrase = describeDelta(lengthDiffMm, 'uzun', 'kısa');
  const widthPhrase = describeDelta(mirrorWidthDiffMm, 'geniş', 'dar');

  const doorDeltaMm = garB.driverDoorClearanceMm - garA.driverDoorClearanceMm;
  const doorTrend =
    Math.abs(doorDeltaMm) < 5
      ? 'değişmez'
      : doorDeltaMm < 0
        ? 'daralır'
        : 'genişler';

  const gcPhrase =
    Math.abs(gcDiffMm) < 5
      ? `yerden yükseklikte aynı seviyede (${formatCm(carB.dimensions.ground_clearance_mm)})`
      : `kasislerde ${formatCm(Math.abs(gcDiffMm))} daha ${gcDiffMm > 0 ? 'yüksekte' : 'alçakta'} (${curbB.label.toLocaleLowerCase('tr-TR')})`;

  const frunkExtra = carB.practical.frunk_liters
    ? ` (+${carB.practical.frunk_liters} L ön bagaj dahil)`
    : '';
  const trunkPhrase =
    trunkDiffL === 0
      ? `bagaj hacmi eşit (${carB.practical.trunk_liters} L${frunkExtra})`
      : `bagajda ${formatDiffLiters(trunkDiffL)} fark sunar (${carB.practical.trunk_liters} L${frunkExtra})`;

  return (
    <section
      aria-label="Kısa Uzman Özeti"
      data-testid="verdict-summary-card"
      className="rounded-xl bg-[#FAF8F4] border border-[#D6CFC2] px-4 sm:px-5 py-3.5 sm:py-4 space-y-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
          <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Hızlı Boyut &amp; Kullanım Özeti</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono text-[#78716C]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLOR_A }} aria-hidden="true" />
            <span>Referans: {carA.model}</span>
          </span>
          <span aria-hidden="true">→</span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLOR_B }} aria-hidden="true" />
            <span>Hedef: {carB.model}</span>
          </span>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-[#44403C] leading-relaxed">
        <strong className="text-[#1C1917]">
          {carB.brand} {carB.model}
        </strong>
        , {carA.brand} {carA.model} modeline göre{' '}
        <strong className="font-mono text-[#1C1917]">{lengthPhrase}</strong> ve aynalar dahil{' '}
        <strong className="font-mono text-[#1C1917]">{widthPhrase}</strong>.{' '}
        <span className="font-mono">
          {Math.round(garageWidthCm)}×{Math.round(garageLengthCm)} cm
        </span>{' '}
        garajda sürücü kapı açılma payı{' '}
        <strong className="font-mono text-[#1C1917]">
          {formatCm(garA.driverDoorClearanceMm)} → {formatCm(garB.driverDoorClearanceMm)}
        </strong>{' '}
        şeklinde {doorTrend}; {gcPhrase} ve {trunkPhrase}.
      </p>
    </section>
  );
};
