import React, { useState } from 'react';
import { ArrowDown, ArrowUpRight, ParkingSquare, X } from 'lucide-react';
import editorialHeroImg from '../assets/images/editorial_automotive_hero_1798566472677.jpg';
import { CARS } from '../data/cars';

export interface IntroXRayHeroProps {
  onStartCompare: () => void;
  onOpenGarageTest: () => void;
  onDismiss: () => void;
  onSelectMatchup?: (slugA: string, slugB: string) => void;
}

interface EditorialMatchup {
  index: string;
  label: string;
  note: string;
  slugA: string;
  slugB: string;
}

const EDITORIAL_MATCHUPS: EditorialMatchup[] = [
  {
    index: '01',
    label: 'Egea Sedan — Togg T10X',
    note: '+17,9 cm yükseklik',
    slugA: 'fiat-egea-sedan',
    slugB: 'togg-t10x',
  },
  {
    index: '02',
    label: 'Corolla — Megane Sedan',
    note: 'C-Sedan kafa kafaya',
    slugA: 'toyota-corolla-sedan',
    slugB: 'renault-megane-sedan',
  },
  {
    index: '03',
    label: 'Tesla Model Y — VW Tiguan',
    note: '535+117 L vs 652 L',
    slugA: 'tesla-model-y',
    slugB: 'vw-tiguan',
  },
  {
    index: '04',
    label: 'Renault Clio 6 — Hyundai i20',
    note: 'Şehir içi park kıyaslaması',
    slugA: 'renault-clio-6',
    slugB: 'hyundai-i20',
  },
];

export const IntroXRayHero: React.FC<IntroXRayHeroProps> = ({
  onStartCompare,
  onOpenGarageTest,
  onDismiss,
  onSelectMatchup,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      aria-labelledby="editorial-hero-heading"
      data-testid="editorial-welcome-hero"
      className="relative border-b border-[#E4E7EC] pb-8 sm:pb-10"
    >
      {/* Top Editorial Publication Line */}
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E4E7EC]">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[#525866] tabular-nums">
          <span className="font-semibold text-[#0F1115]">Türkiye Otomobil Ölçü Atlası</span>
          <span aria-hidden="true" className="text-[#CBD2DC]">
            /
          </span>
          <span>{CARS.length} Güncel Model</span>
          <span aria-hidden="true" className="text-[#CBD2DC]">
            /
          </span>
          <span>1:1 mm Gerçek Ölçek</span>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Kapak bölümünü gizle"
          title="Kapak bölümünü gizle"
          className="min-h-[34px] px-2.5 py-1 rounded-[4px] border border-[#E4E7EC] hover:border-[#0F1115] text-xs font-medium text-[#525866] hover:text-[#0F1115] inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
        >
          <span className="hidden sm:inline">Kapağı Gizle</span>
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Swiss Broadsheet Asymmetric 5 / 7 Spread */}
      <div className="pt-5 sm:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 lg:gap-x-9 lg:gap-y-6 items-stretch">
        {/* Left Top: Editorial Headline & Primary CTAs */}
        <div className="order-1 lg:col-span-5 lg:col-start-1 lg:row-start-1 space-y-3.5 sm:space-y-4">
          <h2
            id="editorial-hero-heading"
            className="text-[30px] sm:text-[40px] lg:text-[42px] font-bold tracking-[-0.03em] text-[#0F1115] leading-[1.05] text-balance"
          >
            Katalog verisi yetmez. İki aracı birebir ölçekte görün.
          </h2>

          <p className="text-sm sm:text-[15px] text-[#525866] leading-relaxed">
            Dar apartman garajı, dönüş çapı ve tatil valiz hesabını tahminle değil;
            milimetre hassasiyetindeki gerçek teknik çizimlerle kıyaslayın.
          </p>

          <div className="pt-1 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onStartCompare}
              className="min-h-[46px] sm:min-h-[44px] px-3.5 sm:px-5 py-2.5 rounded-[5px] sm:rounded-[4px] bg-[#0F1115] hover:bg-[#232730] text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Karşılaştır</span>
              <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenGarageTest}
              className="min-h-[46px] sm:min-h-[44px] px-3.5 sm:px-4 py-2.5 rounded-[5px] sm:rounded-[4px] bg-white hover:bg-[#F5F6F8] border border-[#D5DBE3] hover:border-[#0F1115] text-[#0F1115] font-medium text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ParkingSquare className="w-4 h-4 text-[#FF4D00] shrink-0" aria-hidden="true" />
              <span>Garaj Testi</span>
            </button>
          </div>
        </div>

        {/* Right Full-Height Unobstructed Automotive Editorial Photograph (2nd on mobile, right 7 cols spanning both rows on lg) */}
        <figure className="order-2 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2 flex flex-col border border-[#E4E7EC] rounded-[6px] overflow-hidden bg-[#F5F6F8]">
          <div className="relative flex-1 aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[420px] overflow-hidden bg-[#14161A]">
            {!imageFailed ? (
              <img
                src={editorialHeroImg}
                alt="Minimalist mimari beton galeride altın saat ışığında yan yana sergilenen modern sedan ve elektrikli SUV modelleri"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="w-full h-full lg:absolute lg:inset-0 object-cover object-[64%_center] lg:object-center select-none"
                draggable={false}
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-full h-full min-h-[240px] bg-gradient-to-br from-[#1C1F26] via-[#272D38] to-[#0F1115]"
              />
            )}
          </div>

          <figcaption className="px-3.5 sm:px-4 py-2.5 bg-white border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#525866] tabular-nums">
            <span className="text-[#0F1115] font-medium">
              Stüdyo Paftası · Yandan, Önden &amp; Üstten Garaj Çizimleri
            </span>
            <span className="text-[#717887]">OtoCetvel · 2026</span>
          </figcaption>
        </figure>

        {/* Left Bottom: Numbered Editorial Matchup Index (3rd on mobile, bottom of left 5 cols on lg) */}
        <div className="order-3 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-end pt-4 border-t border-[#E4E7EC]">
          <p className="text-[11px] font-mono text-[#717887] mb-2">Hızlı Kıyaslama Dizini</p>
          <div className="divide-y divide-[#ECEFF3]">
            {EDITORIAL_MATCHUPS.map((item) => (
              <button
                key={item.index}
                type="button"
                onClick={() => {
                  if (onSelectMatchup) {
                    onSelectMatchup(item.slugA, item.slugB);
                  } else {
                    onStartCompare();
                  }
                }}
                className="group w-full py-2 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span className="font-mono text-[11px] text-[#0057FF] font-semibold tabular-nums shrink-0">
                    {item.index}
                  </span>
                  <span className="text-xs sm:text-[13px] font-medium text-[#0F1115] group-hover:text-[#0057FF] transition-colors truncate">
                    {item.label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="hidden sm:inline font-mono text-[11px] text-[#717887] tabular-nums">
                    {item.note}
                  </span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-[#717887] group-hover:text-[#0057FF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
