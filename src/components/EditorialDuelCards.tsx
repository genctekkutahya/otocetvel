import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import duelGarageImg from '../assets/images/duel_apartment_garage_1798566649472.jpg';
import duelTrunkImg from '../assets/images/duel_electric_family_1798566649570.jpg';
import type { ViewMode } from '../types/car';

export interface DuelScenario {
  id: string;
  number: string;
  category: string;
  title: string;
  summary: string;
  metricHighlight: string;
  image: string;
  imageAlt: string;
  slugA: string;
  slugB: string;
  view: ViewMode;
  garageWidthCm?: number;
  garageLengthCm?: number;
}

export interface EditorialDuelCardsProps {
  onLaunchScenario: (scenario: DuelScenario) => void;
}

const DUEL_SCENARIOS: DuelScenario[] = [
  {
    id: 'dar-apartman-garaji',
    number: '01',
    category: 'Garaj Testi',
    title: 'Dar apartman garajında Egea Sedan mı, Togg T10X mi?',
    summary:
      '230 × 490 cm kolonlu şehir otoparkında kapı açılma payı ve ayna açıklığı farkını üstten görün.',
    metricHighlight: 'T10X +9,8 cm daha geniş (aynalı)',
    image: duelGarageImg,
    imageAlt: 'Beton kolonlar arasındaki dar şehir içi apartman garajına park edilmiş modern sedan otomobil',
    slugA: 'fiat-egea-sedan',
    slugB: 'togg-t10x',
    view: 'top',
    garageWidthCm: 230,
    garageLengthCm: 490,
  },
  {
    id: 'elektrikli-aile-bagaji',
    number: '02',
    category: 'Bagaj & Uzun Yol',
    title: 'Tesla Model Y ile VW Tiguan arasında kaç valiz fark var?',
    summary:
      'Aile tatilinde büyük boy ve kabin valiz yerleşimini VDA arka bagaj (535 L + 117 L ön bagaj) ve 652 L hacim üzerinden kıyaslayın.',
    metricHighlight: '535 L + 117 L Frunk vs 652 L',
    image: duelTrunkImg,
    imageAlt: 'Arka bagaj kapağı açık modern beyaz elektrikli SUV içinde düzenli yerleştirilmiş seyahat valizleri',
    slugA: 'tesla-model-y',
    slugB: 'vw-tiguan',
    view: 'side',
  },
];

export const EditorialDuelCards: React.FC<EditorialDuelCardsProps> = ({ onLaunchScenario }) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      aria-labelledby="editorial-duels-heading"
      data-testid="editorial-duel-cards"
      className="scroll-mt-24 space-y-4 pt-2 border-t border-[#E4E7EC]"
    >
      <div className="pt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <p className="text-[11px] font-mono text-[#0057FF] font-semibold">
            Editörün Test Masası
          </p>
          <h2
            id="editorial-duels-heading"
            className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#0F1115]"
          >
            Gerçek Hayat Düelloları
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#525866] max-w-md">
          Türkiye sürücülerinin en çok merak ettiği gerçek hayat senaryoları — tek tıkla ilgili ölçü
          ve açıyı sahnede açın.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {DUEL_SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            onClick={() => onLaunchScenario(scenario)}
            className="group text-left flex flex-col border border-[#E4E7EC] hover:border-[#0F1115] rounded-[6px] overflow-hidden bg-white transition-colors cursor-pointer"
          >
            {/* Clean 16:10 Editorial Photograph */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#14161A]">
              {!failedImages[scenario.id] ? (
                <img
                  src={scenario.image}
                  alt={scenario.imageAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [scenario.id]: true }))
                  }
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 select-none"
                  draggable={false}
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="w-full h-full bg-gradient-to-br from-[#1C1F26] to-[#0F1115]"
                />
              )}
            </div>

            {/* Clean Typographic Magazine Story Body */}
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[11px] font-mono text-[#717887]">
                  <span className="font-semibold text-[#0F1115]">{scenario.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{scenario.category}</span>
                </div>

                <h3 className="text-[15px] font-bold tracking-[-0.015em] text-[#0F1115] group-hover:text-[#0057FF] leading-snug transition-colors">
                  {scenario.title}
                </h3>

                <p className="text-xs text-[#525866] leading-relaxed">{scenario.summary}</p>
              </div>

              <div className="pt-3 border-t border-[#ECEFF3] flex items-center justify-between gap-2 text-xs">
                <span className="font-mono tabular-nums text-[11px] font-semibold text-[#FF4D00]">
                  {scenario.metricHighlight}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#0F1115] group-hover:text-[#0057FF] whitespace-nowrap shrink-0">
                  <span>Sahnede Aç</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
