import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, CarFront, Check, ChevronDown, Search, X } from 'lucide-react';
import type { Car } from '../types/car';
import { filterCars, formatCm } from '../utils/calculations';
import { COLOR_A, COLOR_B } from './ComparisonStage';
import { PWAInstallButton } from './PWAInstallButton';

export interface CarSelectorHeaderProps {
  cars: Car[];
  carA: Car;
  carB: Car;
  onSelectCarA: (car: Car) => void;
  onSelectCarB: (car: Car) => void;
  onSwapCars: () => void;
}

type SelectorTarget = 'a' | 'b' | null;

export const CarSelectorHeader: React.FC<CarSelectorHeaderProps> = ({
  cars,
  carA,
  carB,
  onSelectCarA,
  onSelectCarB,
  onSwapCars,
}) => {
  const [activeTarget, setActiveTarget] = useState<SelectorTarget>(null);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredCars = useMemo(() => filterCars(cars, query), [cars, query]);

  useEffect(() => {
    if (activeTarget) {
      setQuery('');
      const timer = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(timer);
    }
  }, [activeTarget]);

  useEffect(() => {
    if (!activeTarget) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTarget(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTarget]);

  const handleChoose = (car: Car) => {
    if (activeTarget === 'a') {
      onSelectCarA(car);
    } else if (activeTarget === 'b') {
      onSelectCarB(car);
    }
    setActiveTarget(null);
  };

  const activeCarId = activeTarget === 'a' ? carA.id : activeTarget === 'b' ? carB.id : null;

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-800/90">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand wordmark (hidden on smallest phones inside compact bar or abbreviated cleanly) */}
          <a
            href="/"
            onClick={(e) => e.preventDefault()}
            className="hidden md:flex items-center gap-2 text-base font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0"
          >
            <svg className="w-6 h-6 shrink-0" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="#0F172A" stroke="#1E293B" />
              <path d="M5 20h22" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
              <path
                d="M7 19v-3.5l3.5-3.5h8l3.5 3.5V19"
                stroke="#38BDF8"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M9 19v-5l3-4h9l3.5 4V19"
                stroke="#FB923C"
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeOpacity="0.85"
              />
            </svg>
            <span>OtoÖlçü</span>
          </a>

          {/* Dual Vehicle Selector Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-1 md:flex-initial md:min-w-[480px] lg:min-w-[560px]">
            {/* Vehicle A Button */}
            <button
              type="button"
              onClick={() => setActiveTarget('a')}
              aria-label={`Araç A seç: ${carA.brand} ${carA.model}`}
              className="flex-1 min-w-0 min-h-[44px] px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-sky-500/40 flex items-center justify-between gap-1.5 transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLOR_A }}
                  aria-hidden="true"
                />
                <span className="truncate text-xs sm:text-sm font-semibold text-slate-100">
                  {carA.brand} {carA.model}
                </span>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            </button>

            {/* Swap Button */}
            <button
              type="button"
              onClick={onSwapCars}
              aria-label="Araçları Yer Değiştir"
              title="Yer Değiştir"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* Vehicle B Button */}
            <button
              type="button"
              onClick={() => setActiveTarget('b')}
              aria-label={`Araç B seç: ${carB.brand} ${carB.model}`}
              className="flex-1 min-w-0 min-h-[44px] px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-amber-500/40 flex items-center justify-between gap-1.5 transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLOR_B }}
                  aria-hidden="true"
                />
                <span className="truncate text-xs sm:text-sm font-semibold text-slate-100">
                  {carB.brand} {carB.model}
                </span>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* Right slot: Optional PWA install trigger */}
          <div className="hidden sm:flex items-center shrink-0">
            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Turkish Vehicle Search Modal */}
      {activeTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="car-search-modal-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveTarget(null);
          }}
        >
          <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#0F172A] border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]">
            {/* Modal Header */}
            <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: activeTarget === 'a' ? COLOR_A : COLOR_B }}
                  aria-hidden="true"
                />
                <h2 id="car-search-modal-title" className="text-base font-semibold text-slate-100">
                  {activeTarget === 'a' ? 'Araç A Seçimi' : 'Araç B Seçimi'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTarget(null)}
                aria-label="Arama penceresini kapat"
                className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-4 border-b border-slate-800/80 bg-[#0B1120]/60">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Araç Ara... (ör. Fastback, Grizzly, Togg, Egea)"
                  aria-label="Araç Ara"
                  className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-sky-400 focus:outline-none text-sm text-slate-100 placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Results List */}
            <div className="overflow-y-auto divide-y divide-slate-800/70">
              {filteredCars.length === 0 ? (
                <div className="px-5 py-10 text-center space-y-1.5">
                  <p className="text-sm font-medium text-slate-300">
                    “{query}” için eşleşen araç bulunamadı.
                  </p>
                  <p className="text-xs text-slate-500">
                    Marka, model, segment veya takma ad (ör. tipo, yerli, clio) ile deneyin.
                  </p>
                </div>
              ) : (
                filteredCars.map((car) => {
                  const isSelected = car.id === activeCarId;
                  return (
                    <button
                      key={car.id}
                      type="button"
                      onClick={() => handleChoose(car)}
                      className={`w-full px-4 sm:px-5 py-3 min-h-[64px] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-sky-500/10'
                          : 'hover:bg-slate-800/60 active:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-9 rounded-lg overflow-hidden bg-slate-900 border border-slate-700/80 flex items-center justify-center shrink-0">
                          {car.assets.photo ? (
                            <img
                              src={car.assets.photo}
                              alt=""
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <CarFront className="w-4 h-4 text-slate-500" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm sm:text-base font-semibold text-slate-100 truncate">
                              {car.brand} {car.model}
                            </span>
                            {isSelected && (
                              <Check className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                            <span className="font-medium text-slate-300">{car.segment}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{car.years}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{car.practical.trunk_liters} L bagaj</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 font-mono tabular-nums">
                        <div className="text-sm font-semibold text-slate-100">
                          {formatCm(car.dimensions.length_mm)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {car.dimensions.length_mm} mm
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
