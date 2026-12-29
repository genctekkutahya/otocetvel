import React from 'react';
import { Car as CarIcon, Ruler } from 'lucide-react';
import type { Car, GarageClearanceResult } from '../types/car';
import { GARAGE_PRESETS } from '../data/cars';
import { calculateGarageClearance, formatCm, formatMeters } from '../utils/calculations';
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
    return 'bg-[#15803D]/10 border-[#15803D]/30 text-[#15803D]';
  }
  if (status === 'tight') {
    return 'bg-[#B45309]/10 border-[#B45309]/30 text-[#B45309]';
  }
  return 'bg-[#DC2626]/10 border-[#DC2626]/30 text-[#DC2626]';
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

  const renderCarColumn = (car: Car, result: GarageClearanceResult, color: string) => {
    const centeredBodyClearanceMm = (Math.round(garageWidthCm * 10) - car.dimensions.width_mm) / 2;
    const childSeatStatus =
      centeredBodyClearanceMm >= 550
        ? { label: 'İki Yandan Rahat (Bebek Koltuğu Uygun)', tone: 'text-[#15803D]' }
        : centeredBodyClearanceMm >= 450
          ? { label: 'Çift Yandan Standart İniş', tone: 'text-[#0F1115]' }
          : { label: 'Tek Yana Yanaşarak Park Önerilir', tone: 'text-[#B45309]' };

    return (
      <div className="p-4 sm:p-5 space-y-3.5 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-[2px] shrink-0"
              style={{ backgroundColor: color }}
              aria-hidden="true"
            />
            <h3 className="text-sm sm:text-base font-bold text-[#0F1115] truncate">
              {car.brand} {car.model}
            </h3>
          </div>
          <span
            className={`px-2 py-0.5 rounded-[4px] border text-xs font-semibold whitespace-nowrap ${statusToneClasses(
              result.status
            )}`}
          >
            {result.statusLabel}
          </span>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#ECEFF3] border-y border-[#ECEFF3] py-2">
          <div className="py-1.5 sm:py-1 sm:pr-3">
            <dt className="text-[11px] text-[#717887]">Ön + Arka Boşluk</dt>
            <dd
              className={`mt-1 font-mono tabular-nums text-sm sm:text-base font-semibold ${
                result.frontRearMarginMm < 0
                  ? 'text-[#DC2626]'
                  : result.frontRearMarginMm < 250
                    ? 'text-[#B45309]'
                    : 'text-[#0F1115]'
              }`}
            >
              {formatCm(result.frontRearMarginMm)}
            </dd>
          </div>

          <div className="py-1.5 sm:py-1 sm:px-3">
            <dt className="text-[11px] text-[#717887]">Ortalanırsa Sağ/Sol Payı</dt>
            <dd
              className={`mt-1 font-mono tabular-nums text-sm sm:text-base font-semibold ${
                result.sideMarginPerSideMm < 0
                  ? 'text-[#DC2626]'
                  : result.sideMarginPerSideMm < 150
                    ? 'text-[#B45309]'
                    : 'text-[#0F1115]'
              }`}
            >
              {formatCm(result.sideMarginPerSideMm)}
            </dd>
          </div>

          <div className="py-1.5 sm:py-1 sm:pl-3">
            <dt className="text-[11px] text-[#717887]">Sağa Yanaşırsa Sürücü Kapı Payı</dt>
            <dd
              className={`mt-1 font-mono tabular-nums text-sm sm:text-base font-semibold ${
                result.driverDoorClearanceMm < 300
                  ? 'text-[#DC2626]'
                  : result.driverDoorClearanceMm < 450
                    ? 'text-[#B45309]'
                    : 'text-[#15803D]'
              }`}
            >
              {formatCm(result.driverDoorClearanceMm)}
            </dd>
          </div>
        </dl>

        <div className="space-y-1.5 text-[11px] text-[#717887]">
          <p className="font-mono tabular-nums">
            Hesaplanan genişlik ({mirrorsFolded ? 'Aynalar Katlı' : 'Aynalar Açık'}):{' '}
            <span className="text-[#0F1115] font-medium">{formatCm(result.effectiveWidthMm)}</span> · Gövde:{' '}
            <span className="text-[#0F1115] font-medium">{formatCm(car.dimensions.width_mm)}</span> · Dönüş Çapı:{' '}
            <span className="text-[#0F1115] font-medium">{formatMeters(car.practical.turning_circle_m)}</span>
          </p>
          <p>
            Çift taraflı iniş ({formatCm(Math.max(0, centeredBodyClearanceMm))}/yan):{' '}
            <span className={`font-semibold ${childSeatStatus.tone}`}>{childSeatStatus.label}</span>
          </p>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-labelledby="garage-panel-heading"
      className="rounded-[6px] bg-[#F5F6F8] border border-[#E4E7EC] p-4 sm:p-5 space-y-5"
    >
      {/* Panel Header + Mirror Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-0.5">
          <h2
            id="garage-panel-heading"
            className="text-base sm:text-lg font-bold text-[#0F1115] flex items-center gap-2"
          >
            <Ruler className="w-4 h-4 text-[#FF4D00] shrink-0" aria-hidden="true" />
            <span>Garaj ve Park Yeri Sığma Analizi</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#525866]">
            Sağ duvara 15 cm yanaşıldığında kalan sürücü kapısı açılma payı gövde genişliğiyle hesaplanır.
          </p>
        </div>

        {/* Mirrors Open / Folded Segmented Toggle */}
        <div
          role="group"
          aria-label="Yan Ayna Durumu"
          className="grid grid-cols-2 sm:inline-flex p-1 rounded-[6px] bg-[#EAEDF2] border border-[#D5DBE3] shrink-0"
        >
          <button
            type="button"
            aria-pressed={!mirrorsFolded}
            onClick={() => onMirrorsFoldedChange(false)}
            className={`min-h-[38px] px-3 py-1.5 rounded-[4px] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              !mirrorsFolded
                ? 'bg-white text-[#0F1115] shadow-2xs ring-1 ring-[#D5DBE3]'
                : 'text-[#525866] hover:text-[#0F1115]'
            }`}
          >
            Aynalar Açık
          </button>
          <button
            type="button"
            aria-pressed={mirrorsFolded}
            onClick={() => onMirrorsFoldedChange(true)}
            className={`min-h-[38px] px-3 py-1.5 rounded-[4px] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mirrorsFolded
                ? 'bg-white text-[#0F1115] shadow-2xs ring-1 ring-[#D5DBE3]'
                : 'text-[#525866] hover:text-[#0F1115]'
            }`}
          >
            Aynalar Katlı
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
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
              className={`min-h-[42px] sm:min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-[5px] sm:rounded-[4px] text-xs font-medium border transition-colors text-center cursor-pointer ${
                isActive
                  ? 'bg-[#0F1115] border-[#0F1115] text-white'
                  : 'bg-white border-[#D5DBE3] text-[#525866] hover:border-[#0F1115] hover:text-[#0F1115]'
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
          <label htmlFor="garage-width-input" className="block text-xs font-medium text-[#525866]">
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
            className="w-full min-h-[46px] sm:min-h-[42px] px-3.5 py-2 rounded-[5px] sm:rounded-[4px] bg-white border border-[#D5DBE3] focus:border-[#0057FF] focus:outline-none font-mono tabular-nums text-base sm:text-sm font-semibold text-[#0F1115]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="garage-length-input" className="block text-xs font-medium text-[#525866]">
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
            className="w-full min-h-[46px] sm:min-h-[42px] px-3.5 py-2 rounded-[5px] sm:rounded-[4px] bg-white border border-[#D5DBE3] focus:border-[#0057FF] focus:outline-none font-mono tabular-nums text-base sm:text-sm font-semibold text-[#0F1115]"
          />
        </div>
      </div>

      {/* Real-Time Clearance Breakdown Ledger for Both Vehicles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#E4E7EC] rounded-[6px] border border-[#E4E7EC] overflow-hidden">
        {renderCarColumn(carA, resultA, COLOR_A)}
        {renderCarColumn(carB, resultB, COLOR_B)}
      </div>

      <div className="flex items-center gap-2 text-[11px] text-[#717887]">
        <CarIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          Kapı açılma konforu için en az 45 cm önerilir; 45 cm altı dar iniş-biniş uyarısı verir.
        </span>
      </div>
    </section>
  );
};
