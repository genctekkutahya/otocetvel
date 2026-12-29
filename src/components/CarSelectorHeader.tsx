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
      {/* Mobile Brand Masthead (Scrolls naturally away so sticky chrome stays slim on phones) */}
      <div className="md:hidden bg-white border-b border-[#ECEFF3]">
        <div className="px-4 py-2 flex items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => e.preventDefault()}
            aria-label="OtoCetvel by İsmail AKPINAR Ana Sayfa"
            className="inline-flex flex-col items-end shrink-0"
          >
            <img
              src="/otocetvel-logo.png"
              alt="OtoCetvel"
              className="h-6 w-auto object-contain select-none"
              draggable={false}
            />
            <span className="font-signature italic font-semibold text-[11.5px] leading-none tracking-[0.03em] text-[#3F4552] mt-0.5 pr-0.5 select-none">
              <span className="font-medium text-[#717887]">by</span>{' '}İsmail AKPINAR
            </span>
          </a>
          <PWAInstallButton />
        </div>
      </div>

      {/* Sticky Header: Desktop Full Bar + Mobile Slim 1-Row Dual Car Switcher */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E4E7EC]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 md:py-2.5 flex items-center justify-between gap-2 md:gap-6">
          {/* Desktop Brand Logo (OtoCetvel + Studio Signature) */}
          <div className="hidden md:block shrink-0">
            <a
              href="/"
              onClick={(e) => e.preventDefault()}
              aria-label="OtoCetvel by İsmail AKPINAR Ana Sayfa"
              className="inline-flex flex-col items-end shrink-0 group"
            >
              <img
                src="/otocetvel-logo.png"
                alt="OtoCetvel"
                className="h-7 w-auto object-contain select-none"
                draggable={false}
              />
              <span className="font-signature italic font-semibold text-[13px] leading-none tracking-[0.03em] text-[#3F4552] mt-0.5 pr-0.5 select-none">
                <span className="font-medium text-[#717887]">by</span>{' '}İsmail AKPINAR
              </span>
            </a>
          </div>

          {/* Dual Vehicle Selector Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-1 md:flex-initial md:min-w-[480px] lg:min-w-[560px]">
            {/* Vehicle A Button */}
            <button
              type="button"
              onClick={() => setActiveTarget('a')}
              aria-label={`Araç A seç: ${carA.brand} ${carA.model}`}
              className="flex-1 min-w-0 min-h-[44px] md:min-h-[42px] px-2.5 sm:px-3 py-1.5 rounded-[5px] md:rounded-[4px] bg-[#F5F6F8] hover:bg-white active:bg-[#EAEDF2] border border-[#E4E7EC] hover:border-[#0057FF] flex items-center justify-between gap-1.5 transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2 h-6 sm:h-2 rounded-[2px] shrink-0"
                  style={{ backgroundColor: COLOR_A }}
                  aria-hidden="true"
                />
                {carA.assets.photo && (
                  <img
                    src={carA.assets.photo}
                    alt=""
                    className="hidden sm:block w-9 h-6 rounded-[2px] object-cover border border-[#E4E7EC] shrink-0"
                  />
                )}
                <span className="min-w-0">
                  <span className="sm:hidden block text-[10px] leading-none text-[#717887] font-medium truncate">
                    {carA.brand}
                  </span>
                  <span className="sm:hidden block text-xs leading-tight font-bold text-[#0F1115] truncate mt-0.5">
                    {carA.model}
                  </span>
                  <span className="hidden sm:block truncate text-sm font-semibold text-[#0F1115]">
                    {carA.brand} {carA.model}
                  </span>
                </span>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#717887] shrink-0" aria-hidden="true" />
            </button>

            {/* Swap Button */}
            <button
              type="button"
              onClick={onSwapCars}
              aria-label="Araçları Yer Değiştir"
              title="Yer Değiştir"
              className="min-h-[44px] min-w-[44px] md:min-h-[42px] md:min-w-[42px] rounded-[5px] md:rounded-[4px] bg-white hover:bg-[#0F1115] active:bg-[#F5F6F8] border border-[#E4E7EC] hover:border-[#0F1115] flex items-center justify-center text-[#525866] hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* Vehicle B Button */}
            <button
              type="button"
              onClick={() => setActiveTarget('b')}
              aria-label={`Araç B seç: ${carB.brand} ${carB.model}`}
              className="flex-1 min-w-0 min-h-[44px] md:min-h-[42px] px-2.5 sm:px-3 py-1.5 rounded-[5px] md:rounded-[4px] bg-[#F5F6F8] hover:bg-white active:bg-[#EAEDF2] border border-[#E4E7EC] hover:border-[#FF4D00] flex items-center justify-between gap-1.5 transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2 h-6 sm:h-2 rounded-[2px] shrink-0"
                  style={{ backgroundColor: COLOR_B }}
                  aria-hidden="true"
                />
                {carB.assets.photo && (
                  <img
                    src={carB.assets.photo}
                    alt=""
                    className="hidden sm:block w-9 h-6 rounded-[2px] object-cover border border-[#E4E7EC] shrink-0"
                  />
                )}
                <span className="min-w-0">
                  <span className="sm:hidden block text-[10px] leading-none text-[#717887] font-medium truncate">
                    {carB.brand}
                  </span>
                  <span className="sm:hidden block text-xs leading-tight font-bold text-[#0F1115] truncate mt-0.5">
                    {carB.model}
                  </span>
                  <span className="hidden sm:block truncate text-sm font-semibold text-[#0F1115]">
                    {carB.brand} {carB.model}
                  </span>
                </span>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#717887] shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* Right slot: Desktop PWA install trigger */}
          <div className="hidden md:flex items-center shrink-0">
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
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1115]/50 backdrop-blur-xs sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveTarget(null);
          }}
        >
          <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-[8px] bg-white border border-[#D5DBE3] shadow-2xl overflow-hidden flex flex-col max-h-[88dvh] pb-[env(safe-area-inset-bottom)]">
            {/* Mobile Drag Handle */}
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
              <span className="w-10 h-1 rounded-full bg-[#D5DBE3]" aria-hidden="true" />
            </div>

            {/* Modal Header */}
            <div className="px-4 sm:px-5 pt-2 sm:pt-4 pb-3 border-b border-[#E4E7EC] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                  style={{ backgroundColor: activeTarget === 'a' ? COLOR_A : COLOR_B }}
                  aria-hidden="true"
                />
                <h2 id="car-search-modal-title" className="text-base font-bold text-[#0F1115]">
                  {activeTarget === 'a' ? 'Araç A Seçimi' : 'Araç B Seçimi'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTarget(null)}
                aria-label="Arama penceresini kapat"
                className="min-h-[44px] min-w-[44px] rounded-[6px] flex items-center justify-center text-[#525866] hover:text-[#0F1115] hover:bg-[#F5F6F8] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Input + Body Type Filter */}
            <div className="p-3.5 sm:p-4 border-b border-[#E4E7EC] bg-[#F5F6F8] space-y-2.5">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#717887] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Araç Ara... (ör. Corolla, Tesla, Duster, Togg)"
                  aria-label="Araç Ara"
                  className="w-full min-h-[46px] pl-10 pr-4 py-2 rounded-[6px] sm:rounded-[4px] bg-white border border-[#D5DBE3] focus:border-[#0057FF] focus:outline-none text-base sm:text-sm text-[#0F1115] placeholder:text-[#8E96A5]"
                />
              </div>

              <div
                role="group"
                aria-label="Kasa Tipi Filtresi"
                className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5 sm:pb-0"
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
                      className={`min-h-[36px] sm:min-h-[30px] px-3 sm:px-2.5 py-1 rounded-[5px] sm:rounded-[4px] text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#0F1115] border-[#0F1115] text-white'
                          : 'bg-white border-[#D5DBE3] text-[#525866] hover:text-[#0F1115] hover:border-[#0F1115]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Results List */}
            <div className="overflow-y-auto divide-y divide-[#ECEFF3]">
              {filteredCars.length === 0 ? (
                <div className="px-5 py-10 text-center space-y-1.5">
                  <p className="text-sm font-medium text-[#0F1115]">
                    “{query}” için eşleşen araç bulunamadı.
                  </p>
                  <p className="text-xs text-[#717887]">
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
                          ? 'bg-[#0057FF]/[0.05]'
                          : 'hover:bg-[#F5F6F8] active:bg-[#ECEFF3]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-9 rounded-[4px] overflow-hidden bg-white border border-[#E4E7EC] flex items-center justify-center shrink-0">
                          {car.assets.photo ? (
                            <img
                              src={car.assets.photo}
                              alt=""
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <CarFront className="w-4 h-4 text-[#8E96A5]" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm sm:text-base font-semibold text-[#0F1115] truncate">
                              {car.brand} {car.model}
                            </span>
                            {isSelected && (
                              <Check className="w-4 h-4 text-[#0057FF] shrink-0" aria-hidden="true" />
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#717887]">
                            <span className="font-medium text-[#525866]">{car.segment}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{car.years}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{car.practical.trunk_liters} L bagaj</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 font-mono tabular-nums">
                        <div className="text-sm font-semibold text-[#0F1115]">
                          {formatCm(car.dimensions.length_mm)}
                        </div>
                        <div className="text-[11px] text-[#717887]">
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
