import { useEffect, useRef, useState } from 'react';
import { Check, Download, Image as ImageIcon, Share2 } from 'lucide-react';
import type { Car, LayoutMode, SideAlignment, TopVehicle, ViewMode } from './types/car';
import { CARS, DEFAULT_CAR_A_SLUG, DEFAULT_CAR_B_SLUG, getCarBySlug } from './data/cars';
import {
  DEFAULT_GARAGE_LENGTH_CM,
  DEFAULT_GARAGE_WIDTH_CM,
  DEFAULT_HUMAN_HEIGHT_CM,
  buildUrlSearch,
  parseUrlState,
} from './utils/calculations';
import {
  generateComparisonPngBlob,
  shareComparisonCard,
  triggerBlobDownload,
} from './utils/exportPng';
import { CarSelectorHeader } from './components/CarSelectorHeader';
import { IntroXRayHero } from './components/IntroXRayHero';
import { ComparisonStage } from './components/ComparisonStage';
import { VerdictSummaryCard } from './components/VerdictSummaryCard';
import { GaragePanel } from './components/GaragePanel';
import { VehiclePhotoComparison } from './components/VehiclePhotoComparison';
import { DiffSummaryCards } from './components/DiffSummaryCards';
import { EditorialDuelCards, type DuelScenario } from './components/EditorialDuelCards';
import { VehicleScaleExplorer } from './components/VehicleScaleExplorer';
import { VisitorStatsBar } from './components/VisitorStatsBar';
import { OfflineIndicator } from './components/PWAInstallButton';
import { MobileBottomNav, type MobileNavSection } from './components/MobileBottomNav';

const INTRO_HIDDEN_STORAGE_KEY = 'otocetvel-intro-hidden';

const POPULAR_MATCHUPS: Array<{ label: string; aSlug: string; bSlug: string }> = [
  { label: 'Togg T10X ↔ Tesla Model Y', aSlug: 'togg-t10x', bSlug: 'tesla-model-y' },
  { label: 'Egea Sedan ↔ Corolla Sedan', aSlug: 'fiat-egea-sedan', bSlug: 'toyota-corolla-sedan' },
  { label: 'Corolla ↔ Megane Sedan', aSlug: 'toyota-corolla-sedan', bSlug: 'renault-megane-sedan' },
  { label: 'Honda Civic ↔ Corolla', aSlug: 'honda-civic-sedan', bSlug: 'toyota-corolla-sedan' },
  { label: 'Tucson ↔ Sportage', aSlug: 'hyundai-tucson', bSlug: 'kia-sportage' },
  { label: 'Duster ↔ Qashqai', aSlug: 'dacia-duster', bSlug: 'nissan-qashqai' },
  { label: 'Tiggo 8 Pro ↔ BYD Seal U', aSlug: 'chery-tiggo-8-pro', bSlug: 'byd-seal-u' },
  { label: 'Berlingo ↔ Tourneo Courier', aSlug: 'citroen-berlingo', bSlug: 'ford-tourneo-courier' },
];

function getInitialIntroHidden(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.location.pathname.startsWith('/karsilastir/')) return true;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return true;
    return window.localStorage.getItem(INTRO_HIDDEN_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const initialUrl =
    typeof window !== 'undefined'
      ? parseUrlState(
          window.location.search,
          DEFAULT_CAR_A_SLUG,
          DEFAULT_CAR_B_SLUG,
          window.location.pathname
        )
      : { aSlug: DEFAULT_CAR_A_SLUG, bSlug: DEFAULT_CAR_B_SLUG, view: 'side' as ViewMode };

  const [carA, setCarA] = useState<Car>(() => getCarBySlug(initialUrl.aSlug, DEFAULT_CAR_A_SLUG));
  const [carB, setCarB] = useState<Car>(() => getCarBySlug(initialUrl.bSlug, DEFAULT_CAR_B_SLUG));
  const [view, setView] = useState<ViewMode>(initialUrl.view);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('overlay');
  const [overlayOpacity, setOverlayOpacity] = useState<number>(75);
  const [topVehicle, setTopVehicle] = useState<TopVehicle>('b');
  const [sideAlignment, setSideAlignment] = useState<SideAlignment>('rear');
  const [introHidden, setIntroHidden] = useState<boolean>(getInitialIntroHidden);

  // Practical life reference layers
  const [showHuman, setShowHuman] = useState<boolean>(false);
  const [humanHeightCm, setHumanHeightCm] = useState<number>(DEFAULT_HUMAN_HEIGHT_CM);

  // Garage test state
  const [garageWidthCm, setGarageWidthCm] = useState<number>(DEFAULT_GARAGE_WIDTH_CM);
  const [garageLengthCm, setGarageLengthCm] = useState<number>(DEFAULT_GARAGE_LENGTH_CM);
  const [mirrorsFolded, setMirrorsFolded] = useState<boolean>(false);

  // Export & Share feedback state
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [activeMobileSection, setActiveMobileSection] = useState<MobileNavSection>('stage');

  const stageSvgRef = useRef<SVGSVGElement | null>(null);
  const stageSectionRef = useRef<HTMLDivElement | null>(null);

  // Sync URL, canonical link, and dynamic document metadata for SEO
  useEffect(() => {
    if (typeof window === 'undefined') return;
    document.title = `${carA.brand} ${carA.model} vs ${carB.brand} ${carB.model} Boyut Karşılaştırma — OtoCetvel`;

    const isSeoComparisonPath = window.location.pathname.startsWith('/karsilastir/');
    if (isSeoComparisonPath) {
      const nextPath = `/karsilastir/${carA.slug}-vs-${carB.slug}`;
      const nextSearch = view !== 'side' ? `?view=${view}` : '';
      const nextUrl = `${nextPath}${nextSearch}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.replaceState(null, '', nextUrl);
      }
    } else {
      const nextSearch = buildUrlSearch(carA.slug, carB.slug, view);
      if (window.location.search !== nextSearch) {
        window.history.replaceState(null, '', `${window.location.pathname}${nextSearch}`);
      }
    }

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute(
        'href',
        isSeoComparisonPath
          ? `https://otocetvel.vercel.app/karsilastir/${carA.slug}-vs-${carB.slug}`
          : 'https://otocetvel.vercel.app/'
      );
    }

    const metaDescEl = document.querySelector('meta[name="description"]');
    if (metaDescEl) {
      const aLen = (carA.dimensions.length_mm / 10).toFixed(1).replace('.', ',');
      const bLen = (carB.dimensions.length_mm / 10).toFixed(1).replace('.', ',');
      metaDescEl.setAttribute(
        'content',
        `${carA.brand} ${carA.model} (${aLen} cm, ${carA.practical.trunk_liters} L bagaj) ile ${carB.brand} ${carB.model} (${bLen} cm, ${carB.practical.trunk_liters} L bagaj) modellerini 1:1 ölçekte, bagaj ve garaj testiyle karşılaştırın.`
      );
    }
  }, [
    carA.brand,
    carA.dimensions.length_mm,
    carA.practical.trunk_liters,
    carA.model,
    carA.slug,
    carB.brand,
    carB.dimensions.length_mm,
    carB.practical.trunk_liters,
    carB.model,
    carB.slug,
    view,
  ]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseUrlState(
        window.location.search,
        DEFAULT_CAR_A_SLUG,
        DEFAULT_CAR_B_SLUG,
        window.location.pathname
      );
      setCarA(getCarBySlug(parsed.aSlug, DEFAULT_CAR_A_SLUG));
      setCarB(getCarBySlug(parsed.bSlug, DEFAULT_CAR_B_SLUG));
      setView(parsed.view);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const showTransientFeedback = (msg: string) => {
    setFeedbackMessage(msg);
    window.setTimeout(() => {
      setFeedbackMessage((current) => (current === msg ? null : current));
    }, 3200);
  };

  const handleSwapCars = () => {
    setCarA(carB);
    setCarB(carA);
  };

  const scrollToComparisonStage = () => {
    stageSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDismissIntro = () => {
    setIntroHidden(true);
    try {
      window.localStorage.setItem(INTRO_HIDDEN_STORAGE_KEY, '1');
    } catch {
      // Ignore storage failures in private browsing
    }
  };

  const handleShowIntro = () => {
    setIntroHidden(false);
    try {
      window.localStorage.removeItem(INTRO_HIDDEN_STORAGE_KEY);
    } catch {
      // Ignore storage failures in private browsing
    }
  };

  const handleOpenGarageTest = () => {
    setView('top');
    window.requestAnimationFrame(() => {
      scrollToComparisonStage();
    });
  };

  const handleSelectPopularPair = (slugA: string, slugB: string) => {
    setCarA(getCarBySlug(slugA, DEFAULT_CAR_A_SLUG));
    setCarB(getCarBySlug(slugB, DEFAULT_CAR_B_SLUG));
    scrollToComparisonStage();
  };

  const handleLaunchDuelScenario = (scenario: DuelScenario) => {
    setCarA(getCarBySlug(scenario.slugA, DEFAULT_CAR_A_SLUG));
    setCarB(getCarBySlug(scenario.slugB, DEFAULT_CAR_B_SLUG));
    setView(scenario.view);
    if (scenario.garageWidthCm) setGarageWidthCm(scenario.garageWidthCm);
    if (scenario.garageLengthCm) setGarageLengthCm(scenario.garageLengthCm);
    window.requestAnimationFrame(() => {
      scrollToComparisonStage();
    });
  };

  const handleAssignFromAtlas = (target: 'a' | 'b', car: Car) => {
    if (target === 'a') {
      setCarA(car);
    } else {
      setCarB(car);
    }
    setActiveMobileSection('stage');
    scrollToComparisonStage();
  };

  const handleMobileNavigate = (section: MobileNavSection) => {
    setActiveMobileSection(section);
    if (section === 'stage') {
      if (view === 'top') setView('side');
      window.requestAnimationFrame(() => scrollToComparisonStage());
      return;
    }
    if (section === 'garage') {
      setView('top');
      window.requestAnimationFrame(() => scrollToComparisonStage());
      return;
    }
    const targetId = section === 'metrics' ? 'metrics-section' : 'scale-atlas-section';
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDownloadPng = async () => {
    if (!stageSvgRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const { blob, filename } = await generateComparisonPngBlob({
        svgElement: stageSvgRef.current,
        carA,
        carB,
        view,
      });
      triggerBlobDownload(blob, filename);
      showTransientFeedback(`Görsel indirildi: ${filename}`);
    } catch {
      showTransientFeedback('Görsel oluşturulurken bir hata oluştu.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (!stageSvgRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const { blob, filename } = await generateComparisonPngBlob({
        svgElement: stageSvgRef.current,
        carA,
        carB,
        view,
      });
      const result = await shareComparisonCard(blob, filename, carA, carB);
      if (result === 'copied') {
        showTransientFeedback('Karşılaştırma bağlantısı kopyalandı.');
      } else if (result === 'shared') {
        showTransientFeedback('Karşılaştırma paylaşıldı.');
      } else {
        showTransientFeedback(`Görsel indirildi: ${filename}`);
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        showTransientFeedback('Paylaşım tamamlanamadı.');
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-white text-[#0F1115] pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0">
      {/* Sticky Dual Vehicle Selector */}
      <CarSelectorHeader
        cars={CARS}
        carA={carA}
        carB={carB}
        onSelectCarA={setCarA}
        onSelectCarB={setCarB}
        onSwapCars={handleSwapCars}
      />

      {/* Main Swiss Studio Editorial Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 py-5 sm:py-8 space-y-9 sm:space-y-12">
        {/* Swiss Automotive Broadsheet Welcome Spread */}
        {!introHidden && (
          <IntroXRayHero
            onStartCompare={scrollToComparisonStage}
            onOpenGarageTest={handleOpenGarageTest}
            onDismiss={handleDismissIntro}
            onSelectMatchup={handleSelectPopularPair}
          />
        )}

        {/* Active Comparison Stage Block */}
        <div className="space-y-5">
          {/* Quick One-Tap Popular Turkish Comparisons */}
          <div
            aria-label="Popüler Karşılaştırmalar"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1"
          >
            <span className="text-[11px] font-mono font-medium text-[#717887] whitespace-nowrap shrink-0 mr-1">
              Popüler:
            </span>
            {POPULAR_MATCHUPS.map((item) => {
              const isActive =
                (carA.slug === item.aSlug && carB.slug === item.bSlug) ||
                (carA.slug === item.bSlug && carB.slug === item.aSlug);
              return (
                <button
                  key={`${item.aSlug}-${item.bSlug}`}
                  type="button"
                  onClick={() => handleSelectPopularPair(item.aSlug, item.bSlug)}
                  className={`min-h-[32px] px-2.5 py-1 rounded-[4px] text-xs font-medium border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0F1115] border-[#0F1115] text-white'
                      : 'bg-[#F8F9FB] border-[#E4E7EC] text-[#525866] hover:border-[#0057FF] hover:text-[#0057FF]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Active Pairing Heading + Re-open Intro Toggle */}
          <div
            id="comparison-stage"
            ref={stageSectionRef}
            className="scroll-mt-16 md:scroll-mt-24 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2"
          >
            <div>
              <h1 className="text-xl sm:text-[26px] font-bold tracking-[-0.025em] text-[#0F1115] text-balance">
                {carA.brand} {carA.model}{' '}
                <span className="text-[#8E96A5] font-normal">/</span>{' '}
                {carB.brand} {carB.model}
              </h1>
              <p className="text-xs sm:text-sm text-[#525866] mt-0.5 font-mono tabular-nums">
                {carA.segment} ({carA.years}) · {carB.segment} ({carB.years})
              </p>
            </div>

            {introHidden && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShowIntro}
                  className="min-h-[36px] px-3 py-1.5 rounded-[4px] bg-white hover:bg-[#F5F6F8] border border-[#E4E7EC] hover:border-[#0F1115] text-xs font-medium text-[#0F1115] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Kapak Bölümünü Göster</span>
                </button>
              </div>
            )}
          </div>

          {/* Millimeter-Accurate Visual Stage + Reference Layers */}
          <ComparisonStage
            svgRef={stageSvgRef}
            carA={carA}
            carB={carB}
            view={view}
            onViewChange={setView}
            layoutMode={layoutMode}
            onLayoutModeChange={setLayoutMode}
            overlayOpacity={overlayOpacity}
            onOverlayOpacityChange={setOverlayOpacity}
            topVehicle={topVehicle}
            onToggleTopVehicle={() => setTopVehicle((prev) => (prev === 'a' ? 'b' : 'a'))}
            sideAlignment={sideAlignment}
            onSideAlignmentChange={setSideAlignment}
            showHuman={showHuman}
            onToggleHuman={() => setShowHuman((prev) => !prev)}
            humanHeightCm={humanHeightCm}
            onHumanHeightChange={setHumanHeightCm}
            garageWidthCm={garageWidthCm}
            garageLengthCm={garageLengthCm}
            mirrorsFolded={mirrorsFolded}
            onToggleMirrorsFolded={() => setMirrorsFolded((prev) => !prev)}
          />

          {/* Garage & Door-Clearance Analyzer (Active in Üstten / Garaj View) */}
          {view === 'top' && (
            <GaragePanel
              carA={carA}
              carB={carB}
              garageWidthCm={garageWidthCm}
              garageLengthCm={garageLengthCm}
              onGarageWidthChange={setGarageWidthCm}
              onGarageLengthChange={setGarageLengthCm}
              mirrorsFolded={mirrorsFolded}
              onMirrorsFoldedChange={setMirrorsFolded}
            />
          )}

          {/* Plain-Turkish Dimension & Usage Verdict Card */}
          <VerdictSummaryCard
            carA={carA}
            carB={carB}
            garageWidthCm={garageWidthCm}
            garageLengthCm={garageLengthCm}
            mirrorsFolded={mirrorsFolded}
          />
        </div>

        {/* Unified Swiss Metric Comparison Ledger & Suitcase Estimator */}
        <DiffSummaryCards carA={carA} carB={carB} />

        {/* Real Vehicle Studio Photography Comparison */}
        <VehiclePhotoComparison carA={carA} carB={carB} />

        {/* Interactive Editorial Real-Life Duels */}
        <EditorialDuelCards onLaunchScenario={handleLaunchDuelScenario} />

        {/* Interactive All-35-Models Turkey Dimension Atlas */}
        <VehicleScaleExplorer
          cars={CARS}
          carA={carA}
          carB={carB}
          onAssignCarA={(car) => handleAssignFromAtlas('a', car)}
          onAssignCarB={(car) => handleAssignFromAtlas('b', car)}
        />

        {/* Slim Bottom Utility Ribbons: PNG Export/Share + Visitor Stats */}
        <div className="space-y-4 pt-2">
          {/* Thin PNG Export & Share Strip */}
          <section
            aria-label="Görsel İndir ve Paylaş"
            className="border-t border-[#E4E7EC] pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-[#0F1115]">
                1200×675 Teknik Pafta Çıktısı
              </p>
              <p className="text-xs text-[#525866]">
                Aktif görünümü ve temel ölçü farklarını yüksek çözünürlüklü PNG olarak indirin veya paylaşın.
              </p>
            </div>

            <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isExporting}
                onClick={handleDownloadPng}
                className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-[5px] sm:rounded-[4px] bg-[#0F1115] hover:bg-[#232730] disabled:opacity-60 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isExporting ? 'Hazırlanıyor...' : 'Karşılaştırmayı Görsel İndir (PNG)'}
                </span>
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={handleShare}
                className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-[5px] sm:rounded-[4px] bg-white hover:bg-[#F5F6F8] disabled:opacity-60 border border-[#D5DBE3] hover:border-[#0F1115] text-[#0F1115] font-medium text-xs inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Paylaş</span>
              </button>
            </div>
          </section>

          {feedbackMessage && (
            <div
              role="status"
              className="flex items-center gap-2 px-3.5 py-2 rounded-[4px] bg-[#15803D]/10 border border-[#15803D]/30 text-xs text-[#15803D]"
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{feedbackMessage}</span>
            </div>
          )}

          {/* Thin Live PostgreSQL Visitor Statistics Ribbon */}
          <VisitorStatsBar
            cars={CARS}
            carASlug={carA.slug}
            carBSlug={carB.slug}
            onSelectPair={handleSelectPopularPair}
          />
        </div>
      </main>

      {/* Quiet Swiss Studio Footer */}
      <footer className="mt-10 border-t border-[#E4E7EC] bg-[#F8F9FB] py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#525866]">
          <span>OtoCetvel — Türkiye Pazarı Görsel Araç Boyut Karşılaştırma</span>
          <span className="font-mono tabular-nums text-[#717887]">
            1 SVG Birimi = 1 mm · Üretici Teknik Verileri
          </span>
        </div>
      </footer>

      {/* Mobile Thumb-Zone Bottom Navigation Dock */}
      <MobileBottomNav
        activeSection={activeMobileSection}
        activeView={view}
        onNavigate={handleMobileNavigate}
      />

      <OfflineIndicator />
    </div>
  );
}
