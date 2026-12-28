import { useEffect, useRef, useState } from 'react';
import { Check, Download, Share2 } from 'lucide-react';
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
import { ComparisonStage } from './components/ComparisonStage';
import { GaragePanel } from './components/GaragePanel';
import { VehiclePhotoComparison } from './components/VehiclePhotoComparison';
import { DiffSummaryCards } from './components/DiffSummaryCards';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

export default function App() {
  const initialUrl =
    typeof window !== 'undefined'
      ? parseUrlState(window.location.search, DEFAULT_CAR_A_SLUG, DEFAULT_CAR_B_SLUG)
      : { aSlug: DEFAULT_CAR_A_SLUG, bSlug: DEFAULT_CAR_B_SLUG, view: 'side' as ViewMode };

  const [carA, setCarA] = useState<Car>(() => getCarBySlug(initialUrl.aSlug, DEFAULT_CAR_A_SLUG));
  const [carB, setCarB] = useState<Car>(() => getCarBySlug(initialUrl.bSlug, DEFAULT_CAR_B_SLUG));
  const [view, setView] = useState<ViewMode>(initialUrl.view);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('overlay');
  const [overlayOpacity, setOverlayOpacity] = useState<number>(75);
  const [topVehicle, setTopVehicle] = useState<TopVehicle>('b');
  const [sideAlignment, setSideAlignment] = useState<SideAlignment>('rear');

  // Practical life reference layers
  const [showHuman, setShowHuman] = useState<boolean>(false);
  const [humanHeightCm, setHumanHeightCm] = useState<number>(DEFAULT_HUMAN_HEIGHT_CM);
  const [showCurb, setShowCurb] = useState<boolean>(false);

  // Garage test state
  const [garageWidthCm, setGarageWidthCm] = useState<number>(DEFAULT_GARAGE_WIDTH_CM);
  const [garageLengthCm, setGarageLengthCm] = useState<number>(DEFAULT_GARAGE_LENGTH_CM);
  const [mirrorsFolded, setMirrorsFolded] = useState<boolean>(false);

  // Export & Share feedback state
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const stageSvgRef = useRef<SVGSVGElement | null>(null);

  // Sync URL query params (?a=...&b=...&view=...) without reloading
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const nextSearch = buildUrlSearch(carA.slug, carB.slug, view);
    if (window.location.search !== nextSearch) {
      window.history.replaceState(null, '', `${window.location.pathname}${nextSearch}`);
    }
  }, [carA.slug, carB.slug, view]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseUrlState(window.location.search, DEFAULT_CAR_A_SLUG, DEFAULT_CAR_B_SLUG);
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
    <div className="min-h-dvh flex flex-col bg-[#0B1120] text-slate-100">
      {/* Sticky Dual Vehicle Selector */}
      <CarSelectorHeader
        cars={CARS}
        carA={carA}
        carB={carB}
        onSelectCarA={setCarA}
        onSelectCarB={setCarB}
        onSwapCars={handleSwapCars}
      />

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 sm:space-y-8">
        {/* Compact Hero Title Line (mobile brand + active pairing summary) */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-50 text-balance">
              OtoÖlçü · {carA.brand} {carA.model} ve {carB.brand} {carB.model}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              {carA.segment} ({carA.years}) · {carB.segment} ({carB.years})
            </p>
          </div>

          <div className="flex sm:hidden">
            <PWAInstallButton />
          </div>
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
          showCurb={showCurb}
          onToggleCurb={() => setShowCurb((prev) => !prev)}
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

        {/* Real Vehicle Photo Comparison */}
        <VehiclePhotoComparison carA={carA} carB={carB} />

        {/* One-Click High-Res PNG Export & Share Bar */}
        <section
          aria-label="Görsel İndir ve Paylaş"
          className="rounded-2xl bg-slate-900/55 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-slate-100">
              1200×675 Karşılaştırma Kartı Oluştur
            </p>
            <p className="text-xs text-slate-400">
              Aktif görünümü ve temel ölçü farklarını yüksek çözünürlüklü PNG olarak kaydedin veya paylaşın.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isExporting}
              onClick={handleDownloadPng}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-slate-950 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isExporting ? 'Hazırlanıyor...' : 'Karşılaştırmayı Görsel İndir (PNG)'}
              </span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={handleShare}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60 border border-slate-700 text-slate-100 font-medium text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Paylaş</span>
            </button>
          </div>
        </section>

        {feedbackMessage && (
          <div
            role="status"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs sm:text-sm text-emerald-200"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{feedbackMessage}</span>
          </div>
        )}

        {/* Metric Diff Cards & Visual Trunk Comparison */}
        <DiffSummaryCards carA={carA} carB={carB} />
      </main>

      {/* Quiet Footer */}
      <footer className="mt-8 border-t border-slate-800/80 py-5">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>OtoÖlçü — Türkiye Pazarı Görsel Araç Boyut Karşılaştırma</span>
          <span className="font-mono tabular-nums">1 SVG Birimi = 1 mm · Üretici Teknik Verileri</span>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
