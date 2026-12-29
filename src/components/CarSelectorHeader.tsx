import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, CarFront, Check, ChevronDown, Search, X } from 'lucide-react';
import type { BodyType, Car } from '../types/car';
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
  const [bodyFilter, setBodyFilter] = useState<'all' | BodyType>('all');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredCars = useMemo(() => {
    const byQuery = filterCars(cars, query);
    if (bodyFilter === 'all') return byQuery;
    return byQuery.filter((c) => c.bodyType === bodyFilter);
  }, [cars, query, bodyFilter]);

  useEffect(() => {
    if (activeTarget) {
      setQuery('');
      setBodyFilter('all');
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
      <header className="sticky top-0 z-30 bg-[#F4F1EA]/95 backdrop-blur-md border-b border-[#DCD5C9]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-2.5 flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-5">
          {/* Brand Logo (OtoCetvel) */}
          <div className="flex items-center justify-between md:block shrink-0">
            <a
              href="/"
              onClick={(e) => e.preventDefault()}
              aria-label="OtoCetvel by İsmail AKPINAR Ana Sayfa"
              className="inline-flex flex-col items-end shrink-0 group"
            >
              <img
                src="/otocetvel-logo.png"
                alt="OtoCetvel"
                className="h-6 sm:h-7 md:h-7 w-auto object-contain select-none"
                draggable={false}
              />
              <span className="font-signature italic font-semibold text-[12px] sm:text-[13px] leading-none tracking-[0.03em] text-[#44403C] mt-0.5 pr-0.5 select-none">
                <span className="font-medium text-[#78716C]">by</span>{' '}İsmail AKPINAR
              </span>
            </a>
            <div className="md:hidden">
              <PWAInstallButton />
            </div>
          </div>

          {/* Dual Vehicle Selector Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-1 md:flex-initial md:min-w-[460px] lg:min-w-[540px]">
            {/* Vehicle A Button */}
            <button
              type="button"
              onClick={() => setActiveTarget('a')}
              aria-label={`Araç A seç: ${carA.brand} ${carA.model}`}
              className="flex-1 min-w-0 min-h-[42px] px-3 py-1.5 rounded-lg bg-[#FAF8F4] hover:bg-white border border-[#D6CFC2] hover:border-[#1E3A8A]/50 flex items-center justify-between gap-1.5 transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLOR_A }}
                  aria-hidden="true"
                />
                {carA.assets.photo && (
                  <img
                    src={carA.assets.photo}
                    alt=""
                    className="hidden sm:block w-9 h-6 rounded object-cover border border-[#E4DDD0] shrink-0"
                  />
                )}
                <span className="truncate text-xs sm:text-sm font-semibold text-[#1C1917]">
                  {carA.brand} {carA.model}
                </span>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#78716C] shrink-0" aria-hidden="true" />
            </button>

            {/* Swap Button */}
            <button
              type="button"
              onClick={onSwapCars}
              aria-label="Araçları Yer Değiştir"
              title="Yer Değiştir"
              className="min-h-[42px] min-w-[42px] rounded-lg bg-[#FAF8F4] hover:bg-[#EDE8DF] border border-[#D6CFC2] flex items-center justify-center text-[#57534E] hover:text-[#1C1917] transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* Vehicle B Button */}
            <button
              type="button"
              onClick={() => setActiveTarget('b')}
              aria-label={`Araç B seç: ${carB.brand} ${carB.model}`}
              className="flex-1 min-w-0 min-h-[42px] px-3 py-1.5 rounded-lg bg-[#FAF8F4] hover:bg-white border border-[#D6CFC2] hover:border-[#B84326]/50 flex items-center justify-between gap-1.5 transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLOR_B }}
                  aria-hidden="true"
                />
                {carB.assets.photo && (
                  <img
                    src={carB.assets.photo}
                    alt=""
                    className="hidden sm:block w-9 h-6 rounded object-cover border border-[#E4DDD0] shrink-0"
                  />
                )}
                <span className="truncate text-xs sm:text-sm font-semibold text-[#1C1917]">
                  {carB.brand} {carB.model}
                </span>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#78716C] shrink-0" aria-hidden="true" />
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
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1917]/45 backdrop-blur-xs sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveTarget(null);
          }}
        >
          <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-xl bg-[#FAF8F4] border border-[#D6CFC2] shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]">
            {/* Modal Header */}
            <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#E4DDD0] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: activeTarget === 'a' ? COLOR_A : COLOR_B }}
                  aria-hidden="true"
                />
                <h2 id="car-search-modal-title" className="text-base font-semibold text-[#1C1917]">
                  {activeTarget === 'a' ? 'Araç A Seçimi' : 'Araç B Seçimi'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTarget(null)}
                aria-label="Arama penceresini kapat"
                className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-[#57534E] hover:text-[#1C1917] hover:bg-[#EDE8DF] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Input + Body Type Filter */}
            <div className="p-4 border-b border-[#E4DDD0] bg-[#F4F1EA] space-y-2.5">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Araç Ara... (ör. Corolla, Tesla, Duster, Togg, Golf)"
                  aria-label="Araç Ara"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-lg bg-[#FAF8F4] border border-[#D6CFC2] focus:border-[#1E3A8A] focus:outline-none text-sm text-[#1C1917] placeholder:text-[#A8A29E]"
                />
              </div>

              <div
                role="group"
                aria-label="Kasa Tipi Filtresi"
                className="flex flex-wrap items-center gap-1.5"
              >
                {(
                  [
                    { id: 'all', label: `Tümü (${cars.length})` },
                    { id: 'sedan', label: 'Sedan' },
                    { id: 'suv', label: 'SUV' },
                    { id: 'hatchback', label: 'Hatchback' },
                    { id: 'mpv', label: 'MPV / Ticari' },
                  ] as const
                ).map((item) => {
                  const active = bodyFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setBodyFilter(item.id)}
                      className={`min-h-[30px] px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1E3A8A] border-[#1E3A8A] text-[#FAF8F4]'
                          : 'bg-[#FAF8F4] border-[#D6CFC2] text-[#57534E] hover:text-[#1C1917] hover:border-[#A8A29E]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Results List */}
            <div className="overflow-y-auto divide-y divide-[#EAE4D9]">
              {filteredCars.length === 0 ? (
                <div className="px-5 py-10 text-center space-y-1.5">
                  <p className="text-sm font-medium text-[#44403C]">
                    “{query}” için eşleşen araç bulunamadı.
                  </p>
                  <p className="text-xs text-[#78716C]">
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
                          ? 'bg-[#1E3A8A]/[0.06]'
                          : 'hover:bg-[#F4F1EA] active:bg-[#EDE8DF]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-9 rounded-md overflow-hidden bg-white border border-[#E4DDD0] flex items-center justify-center shrink-0">
                          {car.assets.photo ? (
                            <img
                              src={car.assets.photo}
                              alt=""
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <CarFront className="w-4 h-4 text-[#A8A29E]" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm sm:text-base font-semibold text-[#1C1917] truncate">
                              {car.brand} {car.model}
                            </span>
                            {isSelected && (
                              <Check className="w-4 h-4 text-[#1E3A8A] shrink-0" aria-hidden="true" />
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#78716C]">
                            <span className="font-medium text-[#57534E]">{car.segment}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{car.years}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{car.practical.trunk_liters} L bagaj</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 font-mono tabular-nums">
                        <div className="text-sm font-semibold text-[#1C1917]">
                          {formatCm(car.dimensions.length_mm)}
                        </div>
                        <div className="text-[11px] text-[#78716C]">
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
