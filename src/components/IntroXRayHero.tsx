import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowDown,
  MoveHorizontal,
  ParkingSquare,
  Pause,
  Play,
  ScanLine,
  X,
} from 'lucide-react';
import { CARS } from '../data/cars';
import {
  EGEA_PHOTO_BOUNDS,
  XRAY_VIEWBOX_HEIGHT,
  XRAY_VIEWBOX_WIDTH,
  clampScanPct,
  computeAutoScanPct,
  scanPctToVehicleMm,
} from '../utils/xrayMath';

export interface IntroXRayHeroProps {
  onStartCompare: () => void;
  onOpenGarageTest: () => void;
  onDismiss: () => void;
}

export const IntroXRayHero: React.FC<IntroXRayHeroProps> = ({
  onStartCompare,
  onOpenGarageTest,
  onDismiss,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, 'x');
  const [scanPct, setScanPct] = useState<number>(54);
  const [isAutoScanning, setIsAutoScanning] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  // Respect prefers-reduced-motion on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsAutoScanning(false);
      setScanPct(54);
    }
  }, []);

  // Smooth requestAnimationFrame laser sweep
  useEffect(() => {
    if (!isAutoScanning || isDragging) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    startTimeRef.current = null;
    const step = (timestamp: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = timestamp;
      }
      const elapsed = timestamp - startTimeRef.current;
      setScanPct(computeAutoScanPct(elapsed));
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isAutoScanning, isDragging]);

  const updateScanFromClientX = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setScanPct(clampScanPct(pct));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsAutoScanning(false);
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateScanFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateScanFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const scanX = (scanPct / 100) * XRAY_VIEWBOX_WIDTH;
  const scannedMm = scanPctToVehicleMm(scanPct);

  const b = EGEA_PHOTO_BOUNDS;
  const rearWheelX = b.x + b.width * 0.236;
  const frontWheelX = b.x + b.width * 0.778;

  const cadClipId = `xray-cad-clip-${uid}`;
  const photoClipId = `xray-photo-clip-${uid}`;
  const tintFilterId = `xray-cyan-tint-${uid}`;
  const gridPatternId = `xray-cad-grid-${uid}`;
  const laserGlowId = `xray-laser-glow-${uid}`;

  return (
    <section
      aria-labelledby="intro-xray-heading"
      data-testid="intro-xray-hero"
      className="relative border-b border-[#DCD5C9] pb-7 sm:pb-8"
    >
      {/* Subtle top-right dismiss button */}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tanıtımı Gizle"
        title="Tanıtımı Gizle"
        className="absolute top-0 right-0 z-20 min-h-[36px] min-w-[36px] rounded-lg bg-[#FAF8F4] hover:bg-[#EDE8DF] border border-[#D6CFC2] text-[#78716C] hover:text-[#1C1917] flex items-center justify-center transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5 pr-10 lg:pr-0">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#1E3A8A] tracking-wide">
              <ScanLine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>1:1 mm Teknik Çizim Masası · Türkiye Pazarı</span>
            </div>

            <h2
              id="intro-xray-heading"
              className="text-2xl sm:text-[28px] lg:text-[32px] font-bold tracking-tight text-[#1C1917] leading-[1.18] text-balance"
            >
              Garajına sığar mı? Kasiste sürter mi? Milimetrik gör.
            </h2>

            <p className="text-sm text-[#57534E] leading-relaxed">
              Gerçek araçları milimetrik teknik çizimlere dönüştürüp üst üste bindirerek uzunluk, 15 cm
              kaldırım payı, apartman garajı kapı açıklığı ve bagaj valiz kapasitesini tek bakışta
              kıyaslayın.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#78716C] font-mono tabular-nums">
              <span className="text-[#1C1917] font-medium">1 SVG = 1 mm</span>
              <span aria-hidden="true">·</span>
              <span>{CARS.length} Türkiye Modeli</span>
              <span aria-hidden="true">·</span>
              <span>15 cm Kasis &amp; Garaj Testi</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onStartCompare}
                className="min-h-[42px] px-4 py-2 rounded-lg bg-[#1E3A8A] hover:bg-[#172E6E] text-[#FAF8F4] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Karşılaştırmaya Başla</span>
                <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenGarageTest}
                className="min-h-[42px] px-3.5 py-2 rounded-lg bg-[#FAF8F4] hover:bg-[#EDE8DF] border border-[#D6CFC2] text-[#1C1917] font-medium text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <ParkingSquare className="w-4 h-4 text-[#B84326] shrink-0" aria-hidden="true" />
                <span>Garaj Testini Aç</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Interactive X-Ray Photo ↔ Drafting Paper Blueprint Column */}
        <div className="lg:col-span-7 relative rounded-xl bg-[#FAF8F4] border border-[#D6CFC2] overflow-hidden flex flex-col lg:mr-10">
          {/* Interactive SVG X-Ray Canvas */}
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative w-full aspect-[16/9] select-none touch-none cursor-ew-resize overflow-hidden"
          >
            <svg
              viewBox={`0 0 ${XRAY_VIEWBOX_WIDTH} ${XRAY_VIEWBOX_HEIGHT}`}
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label="Fiat Egea Sedan gerçek stüdyo fotoğrafından milimetrik teknik CAD çizimine X-Ray geçiş görseli"
              className="w-full h-full block"
            >
              <defs>
                {/* Warm Archival Millimeter Paper Grid */}
                <pattern id={gridPatternId} width="48" height="48" patternUnits="userSpaceOnUse">
                  <path
                    d="M 12 0 L 12 48 M 24 0 L 24 48 M 36 0 L 36 48 M 0 12 L 48 12 M 0 24 L 48 24 M 0 36 L 48 36"
                    fill="none"
                    stroke="#E5DEC9"
                    strokeOpacity={0.75}
                    strokeWidth={0.6}
                  />
                  <path
                    d="M 48 0 L 0 0 0 48"
                    fill="none"
                    stroke="#D2C8B4"
                    strokeOpacity={0.9}
                    strokeWidth={1}
                  />
                </pattern>

                {/* Deep Architectural Navy Ink Tint Filter for Blueprint PNG */}
                <filter
                  id={tintFilterId}
                  x="-5%"
                  y="-5%"
                  width="110%"
                  height="110%"
                  colorInterpolationFilters="sRGB"
                >
                  <feFlood floodColor="#1E3A8A" result="tint" />
                  <feComposite in="tint" in2="SourceAlpha" operator="in" />
                </filter>

                {/* Subtle Drafting Cursor Trail */}
                <linearGradient id={laserGlowId} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#B84326" stopOpacity="0" />
                  <stop offset="75%" stopColor="#B84326" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#B84326" stopOpacity="0.16" />
                </linearGradient>

                {/* Left Side Clip = Drafting Paper Blueprint */}
                <clipPath id={cadClipId}>
                  <rect x={0} y={0} width={scanX} height={XRAY_VIEWBOX_HEIGHT} />
                </clipPath>

                {/* Right Side Clip = Real Studio Photograph */}
                <clipPath id={photoClipId}>
                  <rect
                    x={scanX}
                    y={0}
                    width={XRAY_VIEWBOX_WIDTH - scanX}
                    height={XRAY_VIEWBOX_HEIGHT}
                  />
                </clipPath>
              </defs>

              {/* LAYER 1 (RIGHT OF CURSOR): Real Studio Photograph (horizontally flipped to face right) */}
              <g clipPath={`url(#${photoClipId})`}>
                <rect x={0} y={0} width={XRAY_VIEWBOX_WIDTH} height={XRAY_VIEWBOX_HEIGHT} fill="#FFFFFF" />
                <image
                  href="/cars/photos/fiat-egea-sedan.jpg"
                  x={0}
                  y={0}
                  width={XRAY_VIEWBOX_WIDTH}
                  height={XRAY_VIEWBOX_HEIGHT}
                  preserveAspectRatio="none"
                  transform={`translate(${XRAY_VIEWBOX_WIDTH}, 0) scale(-1, 1)`}
                />
                <line
                  x1={56}
                  y1={b.groundY + 1}
                  x2={XRAY_VIEWBOX_WIDTH - 56}
                  y2={b.groundY + 1}
                  stroke="#D6CFC2"
                  strokeWidth={1}
                />
                <rect
                  x={XRAY_VIEWBOX_WIDTH - 196}
                  y={22}
                  width={172}
                  height={28}
                  rx={6}
                  fill="#FAF8F4"
                  stroke="#D6CFC2"
                  strokeWidth={1}
                />
                <text
                  x={XRAY_VIEWBOX_WIDTH - 110}
                  y={40}
                  textAnchor="middle"
                  fill="#57534E"
                  fontSize={11.5}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  GERÇEK STÜDYO
                </text>
              </g>

              {/* LAYER 2 (LEFT OF CURSOR): Warm Cream Drafting Paper + Deep Navy Ink Blueprint */}
              <g clipPath={`url(#${cadClipId})`}>
                <rect x={0} y={0} width={XRAY_VIEWBOX_WIDTH} height={XRAY_VIEWBOX_HEIGHT} fill="#FAF8F4" />
                <rect
                  x={0}
                  y={0}
                  width={XRAY_VIEWBOX_WIDTH}
                  height={XRAY_VIEWBOX_HEIGHT}
                  fill={`url(#${gridPatternId})`}
                />

                {/* Ground datum line */}
                <line
                  x1={44}
                  y1={b.groundY}
                  x2={XRAY_VIEWBOX_WIDTH - 44}
                  y2={b.groundY}
                  stroke="#78716C"
                  strokeWidth={1.5}
                />

                {/* 15 cm Curb / Speedbump Reference Line */}
                <line
                  x1={44}
                  y1={b.groundY - 26}
                  x2={XRAY_VIEWBOX_WIDTH - 44}
                  y2={b.groundY - 26}
                  stroke="#B84326"
                  strokeWidth={1.2}
                  strokeDasharray="6 5"
                  strokeOpacity={0.85}
                />

                {/* Pixel-Aligned Deep Navy Technical Blueprint */}
                <image
                  href="/cars/fiat-egea-sedan-side.png"
                  x={b.x}
                  y={b.y}
                  width={b.width}
                  height={b.height}
                  preserveAspectRatio="none"
                  filter={`url(#${tintFilterId})`}
                />

                {/* 15 cm Curb Label cleanly between wheel arches */}
                <rect
                  x={(rearWheelX + frontWheelX) / 2 - 86}
                  y={b.groundY - 46}
                  width={172}
                  height={20}
                  rx={4}
                  fill="#FAF8F4"
                  fillOpacity={0.94}
                />
                <text
                  x={(rearWheelX + frontWheelX) / 2}
                  y={b.groundY - 32}
                  textAnchor="middle"
                  fill="#B84326"
                  fontSize={11}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  15,0 cm Kasis Referansı
                </text>

                {/* Top Drafting Sheet Tag */}
                <rect
                  x={24}
                  y={22}
                  width={186}
                  height={28}
                  rx={6}
                  fill="#FAF8F4"
                  stroke="#1E3A8A"
                  strokeOpacity={0.35}
                  strokeWidth={1}
                />
                <text
                  x={117}
                  y={40}
                  textAnchor="middle"
                  fill="#1E3A8A"
                  fontSize={11.5}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  TEKNİK ÇİZİM · 1:1 mm
                </text>

                {/* Overall Length Dimension Line (453,2 cm) */}
                <line
                  x1={b.x}
                  y1={b.groundY + 34}
                  x2={b.x + b.width}
                  y2={b.groundY + 34}
                  stroke="#1E3A8A"
                  strokeWidth={1.2}
                />
                <line
                  x1={b.x}
                  y1={b.groundY + 24}
                  x2={b.x}
                  y2={b.groundY + 44}
                  stroke="#1E3A8A"
                  strokeWidth={1.2}
                />
                <line
                  x1={b.x + b.width}
                  y1={b.groundY + 24}
                  x2={b.x + b.width}
                  y2={b.groundY + 44}
                  stroke="#1E3A8A"
                  strokeWidth={1.2}
                />
                <text
                  x={b.x + b.width / 2}
                  y={b.groundY + 56}
                  textAnchor="middle"
                  fill="#1C1917"
                  fontSize={13.5}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="700"
                >
                  Uzunluk: 453,2 cm (4532 mm)
                </text>

                {/* Wheelbase Callout (263,6 cm) */}
                <line
                  x1={rearWheelX}
                  y1={b.groundY + 12}
                  x2={frontWheelX}
                  y2={b.groundY + 12}
                  stroke="#78716C"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <circle cx={rearWheelX} cy={b.groundY + 12} r={2.8} fill="#1E3A8A" />
                <circle cx={frontWheelX} cy={b.groundY + 12} r={2.8} fill="#1E3A8A" />
                <text
                  x={(rearWheelX + frontWheelX) / 2}
                  y={b.groundY + 26}
                  textAnchor="middle"
                  fill="#57534E"
                  fontSize={11}
                  fontFamily="'JetBrains Mono', monospace"
                >
                  Aks: 263,6 cm
                </text>

                {/* Roof Height Dimension Line (149,7 cm) */}
                <line
                  x1={b.x - 28}
                  y1={b.y}
                  x2={b.x - 28}
                  y2={b.groundY}
                  stroke="#1E3A8A"
                  strokeWidth={1.2}
                />
                <line
                  x1={b.x - 36}
                  y1={b.y}
                  x2={b.x - 20}
                  y2={b.y}
                  stroke="#1E3A8A"
                  strokeWidth={1.2}
                />
                <line
                  x1={b.x - 36}
                  y1={b.groundY}
                  x2={b.x - 20}
                  y2={b.groundY}
                  stroke="#1E3A8A"
                  strokeWidth={1.2}
                />
                <text
                  x={b.x - 42}
                  y={(b.y + b.groundY) / 2}
                  textAnchor="middle"
                  fill="#1E3A8A"
                  fontSize={13}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                  transform={`rotate(-90, ${b.x - 42}, ${(b.y + b.groundY) / 2})`}
                >
                  149,7 cm
                </text>

                {/* Vehicle Specs Header Callout */}
                <text
                  x={b.x + b.width * 0.5}
                  y={b.y - 16}
                  textAnchor="middle"
                  fill="#57534E"
                  fontSize={12}
                  fontFamily="'JetBrains Mono', monospace"
                >
                  Fiat Egea Sedan · 520 L Bagaj · 15,0 cm Yerden Yükseklik
                </text>
              </g>

              {/* LAYER 3: Brick Red Architectural Drafting Cursor Line */}
              <g pointerEvents="none">
                <rect
                  x={Math.max(0, scanX - 44)}
                  y={0}
                  width={Math.min(44, scanX)}
                  height={XRAY_VIEWBOX_HEIGHT}
                  fill={`url(#${laserGlowId})`}
                />
                <line
                  x1={scanX}
                  y1={0}
                  x2={scanX}
                  y2={XRAY_VIEWBOX_HEIGHT}
                  stroke="#B84326"
                  strokeWidth={2}
                />
              </g>
            </svg>

            {/* Interactive center drag handle on drafting cursor */}
            <div
              className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#FAF8F4] border-2 border-[#B84326] text-[#B84326] shadow-sm flex items-center justify-center"
              style={{ left: `${scanPct}%` }}
              aria-hidden="true"
            >
              <MoveHorizontal className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Bottom Control Strip for Scanner */}
          <div className="px-3.5 py-2 border-t border-[#E4DDD0] bg-[#F4F1EA]/70 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#57534E]">
              <span className="font-mono tabular-nums text-[#1C1917] font-semibold">
                {scannedMm} mm
              </span>
              <span aria-hidden="true">·</span>
              <span>Çizgiyi sürükleyerek fotoğraf ve çizimi kıyaslayın</span>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="intro-xray-range" className="sr-only">
                X-Ray tarama çizgisi konumu
              </label>
              <input
                id="intro-xray-range"
                type="range"
                min={6}
                max={94}
                step={1}
                value={Math.round(scanPct)}
                onChange={(e) => {
                  setIsAutoScanning(false);
                  setScanPct(Number(e.target.value));
                }}
                className="cad-slider w-24 sm:w-28"
              />
              <button
                type="button"
                onClick={() => setIsAutoScanning((prev) => !prev)}
                aria-label={isAutoScanning ? 'Otomatik taramayı duraklat' : 'Otomatik taramayı başlat'}
                className="min-h-[32px] px-2.5 py-1 rounded-md bg-[#FAF8F4] hover:bg-[#EDE8DF] border border-[#D6CFC2] text-[#1C1917] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isAutoScanning ? (
                  <>
                    <Pause className="w-3 h-3 text-[#B84326]" aria-hidden="true" />
                    <span>Duraklat</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 text-[#1E3A8A]" aria-hidden="true" />
                    <span>Oynat</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
