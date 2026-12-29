import React from 'react';
import {
  ArrowLeftRight,
  Layers,
  CarFront,
  ParkingSquare,
  UserRound,
  AlertTriangle,
  FlipHorizontal2,
} from 'lucide-react';
import type {
  Car,
  LayoutMode,
  SideAlignment,
  TopVehicle,
  ViewMode,
} from '../types/car';
import {
  CURB_HEIGHT_MM,
  RIGHT_WALL_GAP_MM,
  computeSideOverlayX,
  evaluateCurbClearance,
  evaluateRampBreakover,
  formatCm,
  formatDiffCm,
} from '../utils/calculations';
import { CarBlueprintSvg } from './CarBlueprintSvg';

export const COLOR_A = '#1E3A8A'; // Lacivert Teknik Mürekkep
export const COLOR_B = '#B84326'; // Kiremit Kırmızısı Düzeltme Kalemi

export interface ComparisonStageProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  carA: Car;
  carB: Car;
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
  layoutMode: LayoutMode;
  onLayoutModeChange: (mode: LayoutMode) => void;
  overlayOpacity: number;
  onOverlayOpacityChange: (value: number) => void;
  topVehicle: TopVehicle;
  onToggleTopVehicle: () => void;
  sideAlignment: SideAlignment;
  onSideAlignmentChange: (alignment: SideAlignment) => void;
  showHuman: boolean;
  onToggleHuman: () => void;
  humanHeightCm: number;
  onHumanHeightChange: (cm: number) => void;
  showCurb: boolean;
  onToggleCurb: () => void;
  garageWidthCm: number;
  garageLengthCm: number;
  mirrorsFolded: boolean;
  onToggleMirrorsFolded: () => void;
}

/**
 * Renders an anatomically proportioned millimeter human silhouette standing on GROUND_Y.
 * Height = heightMm (1 SVG unit = 1 mm), feet flush on y = groundY.
 */
const HumanSilhouette: React.FC<{ x: number; groundY: number; heightMm: number }> = ({
  x,
  groundY,
  heightMm,
}) => {
  const h = heightMm;
  const topY = groundY - h;
  const headR = h * 0.062;
  const headCy = topY + headR;
  const shoulderY = topY + h * 0.165;
  const waistY = topY + h * 0.46;
  const hipY = topY + h * 0.52;
  const shoulderHalfW = h * 0.118;
  const waistHalfW = h * 0.072;
  const hipHalfW = h * 0.088;
  const footSpread = h * 0.075;

  return (
    <g>
      {/* Head */}
      <circle
        cx={x}
        cy={headCy}
        r={headR}
        fill="#57534E"
        fillOpacity={0.14}
        stroke="#57534E"
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
      {/* Torso + Arms + Legs standing flush on groundY */}
      <path
        d={`
          M ${(x - shoulderHalfW * 0.35).toFixed(1)} ${(topY + h * 0.13).toFixed(1)}
          L ${(x + shoulderHalfW * 0.35).toFixed(1)} ${(topY + h * 0.13).toFixed(1)}
          Q ${(x + shoulderHalfW).toFixed(1)} ${(shoulderY + 10).toFixed(1)} ${(x + shoulderHalfW * 1.15).toFixed(1)} ${(shoulderY + h * 0.05).toFixed(1)}
          L ${(x + shoulderHalfW * 1.18).toFixed(1)} ${(hipY + h * 0.02).toFixed(1)}
          L ${(x + shoulderHalfW * 0.85).toFixed(1)} ${(hipY + h * 0.02).toFixed(1)}
          L ${(x + waistHalfW).toFixed(1)} ${(shoulderY + h * 0.09).toFixed(1)}
          L ${(x + waistHalfW).toFixed(1)} ${waistY.toFixed(1)}
          L ${(x + hipHalfW).toFixed(1)} ${hipY.toFixed(1)}
          L ${(x + footSpread).toFixed(1)} ${groundY.toFixed(1)}
          L ${(x + footSpread * 0.28).toFixed(1)} ${groundY.toFixed(1)}
          L ${x.toFixed(1)} ${(hipY + h * 0.04).toFixed(1)}
          L ${(x - footSpread * 0.28).toFixed(1)} ${groundY.toFixed(1)}
          L ${(x - footSpread).toFixed(1)} ${groundY.toFixed(1)}
          L ${(x - hipHalfW).toFixed(1)} ${hipY.toFixed(1)}
          L ${(x - waistHalfW).toFixed(1)} ${waistY.toFixed(1)}
          L ${(x - waistHalfW).toFixed(1)} ${(shoulderY + h * 0.09).toFixed(1)}
          L ${(x - shoulderHalfW * 0.85).toFixed(1)} ${(hipY + h * 0.02).toFixed(1)}
          L ${(x - shoulderHalfW * 1.18).toFixed(1)} ${(hipY + h * 0.02).toFixed(1)}
          L ${(x - shoulderHalfW * 1.15).toFixed(1)} ${(shoulderY + h * 0.05).toFixed(1)}
          Q ${(x - shoulderHalfW).toFixed(1)} ${(shoulderY + 10).toFixed(1)} ${(x - shoulderHalfW * 0.35).toFixed(1)} ${(topY + h * 0.13).toFixed(1)}
          Z
        `}
        fill="#57534E"
        fillOpacity={0.12}
        stroke="#57534E"
        strokeWidth={1.4}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {/* Vertical height callout next to human */}
      <line
        x1={x - shoulderHalfW * 1.55}
        y1={topY}
        x2={x - shoulderHalfW * 1.55}
        y2={groundY}
        stroke="#78716C"
        strokeWidth={1.1}
        strokeDasharray="4 4"
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1={x - shoulderHalfW * 1.85}
        y1={topY}
        x2={x - shoulderHalfW * 1.25}
        y2={topY}
        stroke="#57534E"
        strokeWidth={1.3}
        vectorEffect="non-scaling-stroke"
      />
      <text
        x={x}
        y={topY - 75}
        textAnchor="middle"
        fill="#44403C"
        fontSize={125}
        fontFamily="'JetBrains Mono', monospace"
        fontWeight="600"
      >
        {Math.round(h / 10)} cm
      </text>
    </g>
  );
};

export const ComparisonStage: React.FC<ComparisonStageProps> = ({
  svgRef,
  carA,
  carB,
  view,
  onViewChange,
  layoutMode,
  onLayoutModeChange,
  overlayOpacity,
  onOverlayOpacityChange,
  topVehicle,
  onToggleTopVehicle,
  sideAlignment,
  onSideAlignmentChange,
  showHuman,
  onToggleHuman,
  humanHeightCm,
  onHumanHeightChange,
  showCurb,
  onToggleCurb,
  garageWidthCm,
  garageLengthCm,
  mirrorsFolded,
  onToggleMirrorsFolded,
}) => {
  const humanHeightMm = humanHeightCm * 10;
  const curbA = evaluateCurbClearance(carA.dimensions.ground_clearance_mm);
  const curbB = evaluateCurbClearance(carB.dimensions.ground_clearance_mm);
  const rampA = evaluateRampBreakover(
    carA.dimensions.ground_clearance_mm,
    carA.dimensions.wheelbase_mm
  );
  const rampB = evaluateRampBreakover(
    carB.dimensions.ground_clearance_mm,
    carB.dimensions.wheelbase_mm
  );

  const garageWidthMm = Math.round(Math.max(100, garageWidthCm) * 10);
  const garageLengthMm = Math.round(Math.max(250, garageLengthCm) * 10);

  // Compute exact millimeter viewBox & coordinates per view/layout
  const renderSvgContent = () => {
    const gridPatternId = `cad-grid-${view}`;

    if (view === 'side') {
      const GROUND_Y = 2350;
      const maxLen = Math.max(carA.dimensions.length_mm, carB.dimensions.length_mm);
      const maxH = Math.max(carA.dimensions.height_mm, carB.dimensions.height_mm, showHuman ? humanHeightMm : 0);
      const humanSpace = showHuman ? 820 : 0;
      const gapMm = 520;
      const padLeft = 360;
      const padRight = 1080;

      const contentW =
        layoutMode === 'overlay'
          ? humanSpace + maxLen
          : humanSpace + carA.dimensions.length_mm + gapMm + carB.dimensions.length_mm;

      const vbWidth = padLeft + contentW + padRight;
      const vbTop = Math.min(200, GROUND_Y - maxH - 420);
      const vbHeight = GROUND_Y + 340 - vbTop;

      const humanX = padLeft + 260;
      const carsAnchorX = padLeft + humanSpace;

      const carAX =
        layoutMode === 'overlay'
          ? computeSideOverlayX(carA.dimensions.length_mm, maxLen, carsAnchorX, sideAlignment)
          : carsAnchorX;

      const carBX =
        layoutMode === 'overlay'
          ? computeSideOverlayX(carB.dimensions.length_mm, maxLen, carsAnchorX, sideAlignment)
          : carsAnchorX + carA.dimensions.length_mm + gapMm;

      const carAY = GROUND_Y - carA.dimensions.height_mm;
      const carBY = GROUND_Y - carB.dimensions.height_mm;

      const bottomCar = topVehicle === 'a' ? 'b' : 'a';
      const renderSideCar = (which: 'a' | 'b', isTop: boolean) => {
        const car = which === 'a' ? carA : carB;
        const x = which === 'a' ? carAX : carBX;
        const y = which === 'a' ? carAY : carBY;
        const color = which === 'a' ? COLOR_A : COLOR_B;
        const op = layoutMode === 'overlay' && isTop ? overlayOpacity / 100 : 1;
        return (
          <CarBlueprintSvg
            key={which}
            car={car}
            view="side"
            color={color}
            opacity={op}
            transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
          />
        );
      };

      const lengthDiffMm = carB.dimensions.length_mm - carA.dimensions.length_mm;
      const heightDiffMm = carB.dimensions.height_mm - carA.dimensions.height_mm;

      const dimRightX =
        layoutMode === 'overlay'
          ? carsAnchorX + maxLen + 150
          : carBX + carB.dimensions.length_mm + 150;

      return {
        viewBox: `0 ${vbTop} ${vbWidth} ${vbHeight}`,
        aspectClass:
          layoutMode === 'side-by-side'
            ? 'max-h-[340px] sm:max-h-[400px]'
            : 'max-h-[320px] sm:max-h-[430px]',
        inner: (
          <>
            <defs>
              <pattern id={gridPatternId} width="500" height="500" patternUnits="userSpaceOnUse">
                <path
                  d="M 100 0 L 100 500 M 200 0 L 200 500 M 300 0 L 300 500 M 400 0 L 400 500 M 0 100 L 500 100 M 0 200 L 500 200 M 0 300 L 500 300 M 0 400 L 500 400"
                  fill="none"
                  stroke="#E5DEC9"
                  strokeOpacity={0.75}
                  strokeWidth={0.6}
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d="M 500 0 L 0 0 0 500"
                  fill="none"
                  stroke="#D2C8B4"
                  strokeOpacity={0.9}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              </pattern>
            </defs>

            <rect x={0} y={vbTop} width={vbWidth} height={vbHeight} fill={`url(#${gridPatternId})`} />

            {/* Fixed Ground Line (GROUND_Y) */}
            <line
              x1={60}
              y1={GROUND_Y}
              x2={vbWidth - 60}
              y2={GROUND_Y}
              stroke="#78716C"
              strokeWidth={1.6}
              vectorEffect="non-scaling-stroke"
            />
            {/* Ground millimeter ruler ticks every 500 mm */}
            {Array.from({ length: Math.floor((vbWidth - 200) / 500) + 1 }).map((_, idx) => {
              const tx = 100 + idx * 500;
              return (
                <line
                  key={idx}
                  x1={tx}
                  y1={GROUND_Y}
                  x2={tx}
                  y2={GROUND_Y + 45}
                  stroke="#A8A29E"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}

            {/* Optional 150 mm Curb / Speedbump Reference */}
            {showCurb && (
              <g>
                <line
                  x1={80}
                  y1={GROUND_Y - CURB_HEIGHT_MM}
                  x2={vbWidth - 80}
                  y2={GROUND_Y - CURB_HEIGHT_MM}
                  stroke="#BE123C"
                  strokeWidth={1.4}
                  strokeDasharray="8 6"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={`
                    M ${(carAX + carA.dimensions.length_mm * 0.42).toFixed(1)} ${GROUND_Y}
                    L ${(carAX + carA.dimensions.length_mm * 0.42 + 65).toFixed(1)} ${GROUND_Y - CURB_HEIGHT_MM}
                    L ${(carAX + carA.dimensions.length_mm * 0.42 + 435).toFixed(1)} ${GROUND_Y - CURB_HEIGHT_MM}
                    L ${(carAX + carA.dimensions.length_mm * 0.42 + 500).toFixed(1)} ${GROUND_Y}
                    Z
                  `}
                  fill="#BE123C"
                  fillOpacity={0.16}
                  stroke="#BE123C"
                  strokeWidth={1.4}
                  vectorEffect="non-scaling-stroke"
                />
                {layoutMode === 'side-by-side' && (
                  <path
                    d={`
                      M ${(carBX + carB.dimensions.length_mm * 0.42).toFixed(1)} ${GROUND_Y}
                      L ${(carBX + carB.dimensions.length_mm * 0.42 + 65).toFixed(1)} ${GROUND_Y - CURB_HEIGHT_MM}
                      L ${(carBX + carB.dimensions.length_mm * 0.42 + 435).toFixed(1)} ${GROUND_Y - CURB_HEIGHT_MM}
                      L ${(carBX + carB.dimensions.length_mm * 0.42 + 500).toFixed(1)} ${GROUND_Y}
                      Z
                    `}
                    fill="#BE123C"
                    fillOpacity={0.16}
                    stroke="#BE123C"
                    strokeWidth={1.4}
                    vectorEffect="non-scaling-stroke"
                  />
                )}
                <rect
                  x={dimRightX + 45}
                  y={GROUND_Y - CURB_HEIGHT_MM - 125}
                  width={840}
                  height={150}
                  rx={24}
                  fill="#FAF8F4"
                  fillOpacity={0.94}
                />
                <text
                  x={dimRightX + 65}
                  y={GROUND_Y - CURB_HEIGHT_MM - 18}
                  fill="#BE123C"
                  fontSize={96}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  15 cm Kaldırım
                </text>
              </g>
            )}

            {/* Optional Human Silhouette standing flush on GROUND_Y */}
            {showHuman && <HumanSilhouette x={humanX} groundY={GROUND_Y} heightMm={humanHeightMm} />}

            {/* Render Vehicles in selected Z-order */}
            {renderSideCar(bottomCar, false)}
            {renderSideCar(topVehicle, true)}

            {/* Drafting Dimension Callouts: Length & Height */}
            {layoutMode === 'overlay' ? (
              <>
                <line
                  x1={carsAnchorX}
                  y1={GROUND_Y + 130}
                  x2={carsAnchorX + maxLen}
                  y2={GROUND_Y + 130}
                  stroke="#78716C"
                  strokeWidth={1.2}
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={carsAnchorX}
                  y1={GROUND_Y + 85}
                  x2={carsAnchorX}
                  y2={GROUND_Y + 175}
                  stroke="#78716C"
                  strokeWidth={1.2}
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={carsAnchorX + maxLen}
                  y1={GROUND_Y + 85}
                  x2={carsAnchorX + maxLen}
                  y2={GROUND_Y + 175}
                  stroke="#78716C"
                  strokeWidth={1.2}
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={carsAnchorX + maxLen / 2}
                  y={GROUND_Y + 265}
                  textAnchor="middle"
                  fill="#1C1917"
                  fontSize={125}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  <tspan fill={COLOR_A}>{formatCm(carA.dimensions.length_mm)}</tspan>
                  <tspan fill="#A8A29E">  /  </tspan>
                  <tspan fill={COLOR_B}>{formatCm(carB.dimensions.length_mm)}</tspan>
                  <tspan fill="#57534E"> ({formatDiffCm(lengthDiffMm)})</tspan>
                </text>

                {/* Height callout on right */}
                <line
                  x1={dimRightX}
                  y1={GROUND_Y - Math.max(carA.dimensions.height_mm, carB.dimensions.height_mm)}
                  x2={dimRightX}
                  y2={GROUND_Y}
                  stroke="#78716C"
                  strokeWidth={1.2}
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={dimRightX - 45}
                  y1={carAY}
                  x2={dimRightX + 45}
                  y2={carAY}
                  stroke={COLOR_A}
                  strokeWidth={1.6}
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={dimRightX - 45}
                  y1={carBY}
                  x2={dimRightX + 45}
                  y2={carBY}
                  stroke={COLOR_B}
                  strokeWidth={1.6}
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={dimRightX + 60}
                  y={GROUND_Y - Math.max(carA.dimensions.height_mm, carB.dimensions.height_mm) / 2 - 40}
                  fill={COLOR_A}
                  fontSize={115}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  {formatCm(carA.dimensions.height_mm)}
                </text>
                <text
                  x={dimRightX + 60}
                  y={GROUND_Y - Math.max(carA.dimensions.height_mm, carB.dimensions.height_mm) / 2 + 100}
                  fill={COLOR_B}
                  fontSize={115}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  {formatCm(carB.dimensions.height_mm)}
                </text>
                <text
                  x={dimRightX + 60}
                  y={GROUND_Y - Math.max(carA.dimensions.height_mm, carB.dimensions.height_mm) / 2 + 235}
                  fill="#57534E"
                  fontSize={105}
                  fontFamily="'JetBrains Mono', monospace"
                >
                  {formatDiffCm(heightDiffMm)}
                </text>
              </>
            ) : (
              <>
                {/* Side-by-side labels beneath each car */}
                <text
                  x={carAX + carA.dimensions.length_mm / 2}
                  y={GROUND_Y + 210}
                  textAnchor="middle"
                  fill={COLOR_A}
                  fontSize={140}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  {carA.brand} {carA.model} · {formatCm(carA.dimensions.length_mm)}
                </text>
                <text
                  x={carBX + carB.dimensions.length_mm / 2}
                  y={GROUND_Y + 210}
                  textAnchor="middle"
                  fill={COLOR_B}
                  fontSize={140}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  {carB.brand} {carB.model} · {formatCm(carB.dimensions.length_mm)}
                </text>
              </>
            )}
          </>
        ),
      };
    }

    if (view === 'front') {
      const GROUND_Y = 2300;
      const wA = mirrorsFolded ? carA.dimensions.width_mm : carA.dimensions.width_with_mirrors_mm;
      const wB = mirrorsFolded ? carB.dimensions.width_mm : carB.dimensions.width_with_mirrors_mm;
      const maxW = Math.max(wA, wB);
      const maxH = Math.max(carA.dimensions.height_mm, carB.dimensions.height_mm, showHuman ? humanHeightMm : 0);

      const humanSpace = showHuman ? 860 : 0;
      const gapMm = 520;
      const padLeft = 420;
      const padRight = 1080;

      const contentW = layoutMode === 'overlay' ? humanSpace + maxW : humanSpace + wA + gapMm + wB;
      const vbWidth = padLeft + contentW + padRight;
      const vbTop = Math.min(180, GROUND_Y - maxH - 380);
      const vbHeight = GROUND_Y + 350 - vbTop;

      const humanX = padLeft + 260;
      const centerAX =
        layoutMode === 'overlay' ? padLeft + humanSpace + maxW / 2 : padLeft + humanSpace + wA / 2;
      const centerBX =
        layoutMode === 'overlay'
          ? padLeft + humanSpace + maxW / 2
          : padLeft + humanSpace + wA + gapMm + wB / 2;

      const carAY = GROUND_Y - carA.dimensions.height_mm;
      const carBY = GROUND_Y - carB.dimensions.height_mm;

      const bottomCar = topVehicle === 'a' ? 'b' : 'a';
      const renderFrontCar = (which: 'a' | 'b', isTop: boolean) => {
        const car = which === 'a' ? carA : carB;
        const cx = which === 'a' ? centerAX : centerBX;
        const y = which === 'a' ? carAY : carBY;
        const color = which === 'a' ? COLOR_A : COLOR_B;
        const op = layoutMode === 'overlay' && isTop ? overlayOpacity / 100 : 1;
        return (
          <CarBlueprintSvg
            key={which}
            car={car}
            view="front"
            color={color}
            opacity={op}
            mirrorsFolded={mirrorsFolded}
            transform={`translate(${cx.toFixed(1)}, ${y.toFixed(1)})`}
          />
        );
      };

      const widthDiffMm = wB - wA;
      const heightDiffMm = carB.dimensions.height_mm - carA.dimensions.height_mm;
      const dimRightX =
        layoutMode === 'overlay' ? centerAX + maxW / 2 + 150 : centerBX + wB / 2 + 150;

      return {
        viewBox: `0 ${vbTop} ${vbWidth} ${vbHeight}`,
        aspectClass: 'max-h-[340px] sm:max-h-[430px]',
        inner: (
          <>
            <defs>
              <pattern id={gridPatternId} width="500" height="500" patternUnits="userSpaceOnUse">
                <path
                  d="M 100 0 L 100 500 M 200 0 L 200 500 M 300 0 L 300 500 M 400 0 L 400 500 M 0 100 L 500 100 M 0 200 L 500 200 M 0 300 L 500 300 M 0 400 L 500 400"
                  fill="none"
                  stroke="#E5DEC9"
                  strokeOpacity={0.75}
                  strokeWidth={0.6}
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d="M 500 0 L 0 0 0 500"
                  fill="none"
                  stroke="#D2C8B4"
                  strokeOpacity={0.9}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              </pattern>
            </defs>

            <rect x={0} y={vbTop} width={vbWidth} height={vbHeight} fill={`url(#${gridPatternId})`} />

            {/* Ground line */}
            <line
              x1={60}
              y1={GROUND_Y}
              x2={vbWidth - 60}
              y2={GROUND_Y}
              stroke="#78716C"
              strokeWidth={1.6}
              vectorEffect="non-scaling-stroke"
            />

            {/* Optional 150 mm Curb Reference */}
            {showCurb && (
              <g>
                <line
                  x1={80}
                  y1={GROUND_Y - CURB_HEIGHT_MM}
                  x2={vbWidth - 80}
                  y2={GROUND_Y - CURB_HEIGHT_MM}
                  stroke="#BE123C"
                  strokeWidth={1.4}
                  strokeDasharray="8 6"
                  vectorEffect="non-scaling-stroke"
                />
                <rect
                  x={centerAX - 240}
                  y={GROUND_Y - CURB_HEIGHT_MM}
                  width={480}
                  height={CURB_HEIGHT_MM}
                  rx={20}
                  fill="#BE123C"
                  fillOpacity={0.16}
                  stroke="#BE123C"
                  strokeWidth={1.4}
                  vectorEffect="non-scaling-stroke"
                />
                {layoutMode === 'side-by-side' && (
                  <rect
                    x={centerBX - 240}
                    y={GROUND_Y - CURB_HEIGHT_MM}
                    width={480}
                    height={CURB_HEIGHT_MM}
                    rx={20}
                    fill="#BE123C"
                    fillOpacity={0.16}
                    stroke="#BE123C"
                    strokeWidth={1.4}
                    vectorEffect="non-scaling-stroke"
                  />
                )}
                <rect
                  x={dimRightX + 45}
                  y={GROUND_Y - CURB_HEIGHT_MM - 125}
                  width={840}
                  height={150}
                  rx={24}
                  fill="#FAF8F4"
                  fillOpacity={0.94}
                />
                <text
                  x={dimRightX + 65}
                  y={GROUND_Y - CURB_HEIGHT_MM - 18}
                  fill="#BE123C"
                  fontSize={92}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  15 cm Kaldırım
                </text>
              </g>
            )}

            {/* Human Silhouette */}
            {showHuman && <HumanSilhouette x={humanX} groundY={GROUND_Y} heightMm={humanHeightMm} />}

            {renderFrontCar(bottomCar, false)}
            {renderFrontCar(topVehicle, true)}

            {/* Width Callout */}
            {layoutMode === 'overlay' ? (
              <>
                <line
                  x1={centerAX - maxW / 2}
                  y1={GROUND_Y + 130}
                  x2={centerAX + maxW / 2}
                  y2={GROUND_Y + 130}
                  stroke="#78716C"
                  strokeWidth={1.2}
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={centerAX - maxW / 2}
                  y1={GROUND_Y + 85}
                  x2={centerAX - maxW / 2}
                  y2={GROUND_Y + 175}
                  stroke="#78716C"
                  strokeWidth={1.2}
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={centerAX + maxW / 2}
                  y1={GROUND_Y + 85}
                  x2={centerAX + maxW / 2}
                  y2={GROUND_Y + 175}
                  stroke="#78716C"
                  strokeWidth={1.2}
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={centerAX}
                  y={GROUND_Y + 270}
                  textAnchor="middle"
                  fill="#1C1917"
                  fontSize={112}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  <tspan fill={COLOR_A}>{formatCm(wA)}</tspan>
                  <tspan fill="#A8A29E"> / </tspan>
                  <tspan fill={COLOR_B}>{formatCm(wB)}</tspan>
                  <tspan fill="#57534E"> ({formatDiffCm(widthDiffMm)})</tspan>
                </text>

                {/* Height callout on right */}
                <line
                  x1={dimRightX}
                  y1={GROUND_Y - Math.max(carA.dimensions.height_mm, carB.dimensions.height_mm)}
                  x2={dimRightX}
                  y2={GROUND_Y}
                  stroke="#78716C"
                  strokeWidth={1.2}
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={dimRightX + 55}
                  y={GROUND_Y - Math.max(carA.dimensions.height_mm, carB.dimensions.height_mm) / 2 - 30}
                  fill={COLOR_A}
                  fontSize={105}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  {formatCm(carA.dimensions.height_mm)}
                </text>
                <text
                  x={dimRightX + 55}
                  y={GROUND_Y - Math.max(carA.dimensions.height_mm, carB.dimensions.height_mm) / 2 + 100}
                  fill={COLOR_B}
                  fontSize={105}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  {formatCm(carB.dimensions.height_mm)}
                </text>
                <text
                  x={dimRightX + 55}
                  y={GROUND_Y - Math.max(carA.dimensions.height_mm, carB.dimensions.height_mm) / 2 + 225}
                  fill="#57534E"
                  fontSize={96}
                  fontFamily="'JetBrains Mono', monospace"
                >
                  {formatDiffCm(heightDiffMm)}
                </text>
              </>
            ) : (
              <>
                <text
                  x={centerAX}
                  y={GROUND_Y + 215}
                  textAnchor="middle"
                  fill={COLOR_A}
                  fontSize={120}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  {carA.model} · {formatCm(wA)}
                </text>
                <text
                  x={centerBX}
                  y={GROUND_Y + 215}
                  textAnchor="middle"
                  fill={COLOR_B}
                  fontSize={120}
                  fontFamily="'JetBrains Mono', monospace"
                  fontWeight="600"
                >
                  {carB.model} · {formatCm(wB)}
                </text>
              </>
            )}
          </>
        ),
      };
    }

    // TOP / GARAGE VIEW (Vertical bay orientation: width = X, length = Y, car nose UP, right wall on right)
    const maxLen = Math.max(garageLengthMm, carA.dimensions.length_mm, carB.dimensions.length_mm);
    const maxBayW = Math.max(
      garageWidthMm,
      carA.dimensions.width_with_mirrors_mm,
      carB.dimensions.width_with_mirrors_mm
    );
    const padX = 560;
    const padTop = 420;
    const padBottom = 420;
    const bayGap = 480;

    const totalW =
      layoutMode === 'overlay' ? padX * 2 + maxBayW : padX * 2 + maxBayW * 2 + bayGap;
    const totalH = padTop + maxLen + padBottom;

    const bay1CenterX = padX + maxBayW / 2;
    const bay2CenterX = padX + maxBayW + bayGap + maxBayW / 2;
    const bayTopY = padTop + (maxLen - garageLengthMm) / 2;

    const renderParkingBay = (bayCenterX: number, label?: string, accent?: string) => {
      const boxX = bayCenterX - garageWidthMm / 2;
      const boxY = bayTopY;
      return (
        <g>
          {/* Garage Floor */}
          <rect
            x={boxX}
            y={boxY}
            width={garageWidthMm}
            height={garageLengthMm}
            fill="#EFECE3"
            fillOpacity={0.8}
            stroke="#78716C"
            strokeWidth={2}
            strokeDasharray="10 6"
            vectorEffect="non-scaling-stroke"
          />
          {/* Right Wall 15 cm guide zone */}
          <line
            x1={boxX + garageWidthMm - RIGHT_WALL_GAP_MM}
            y1={boxY}
            x2={boxX + garageWidthMm - RIGHT_WALL_GAP_MM}
            y2={boxY + garageLengthMm}
            stroke="#A8A29E"
            strokeWidth={1}
            strokeOpacity={0.8}
            strokeDasharray="4 6"
            vectorEffect="non-scaling-stroke"
          />
          {/* Corner bracket markers */}
          <text
            x={bayCenterX}
            y={boxY - 120}
            textAnchor="middle"
            fill={accent || '#44403C'}
            fontSize={145}
            fontFamily="'JetBrains Mono', monospace"
            fontWeight="600"
          >
            {label || `Garaj: ${Math.round(garageWidthCm)} × ${Math.round(garageLengthCm)} cm`}
          </text>
          {/* Width dimension arrow at bottom */}
          <line
            x1={boxX}
            y1={boxY + garageLengthMm + 135}
            x2={boxX + garageWidthMm}
            y2={boxY + garageLengthMm + 135}
            stroke="#78716C"
            strokeWidth={1.3}
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1={boxX}
            y1={boxY + garageLengthMm + 85}
            x2={boxX}
            y2={boxY + garageLengthMm + 185}
            stroke="#78716C"
            strokeWidth={1.3}
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1={boxX + garageWidthMm}
            y1={boxY + garageLengthMm + 85}
            x2={boxX + garageWidthMm}
            y2={boxY + garageLengthMm + 185}
            stroke="#78716C"
            strokeWidth={1.3}
            vectorEffect="non-scaling-stroke"
          />
          <text
            x={bayCenterX}
            y={boxY + garageLengthMm + 300}
            textAnchor="middle"
            fill="#57534E"
            fontSize={135}
            fontFamily="'JetBrains Mono', monospace"
            fontWeight="600"
          >
            {Math.round(garageWidthCm)} cm
          </text>
        </g>
      );
    };

    const bottomCar = topVehicle === 'a' ? 'b' : 'a';
    const renderTopCar = (which: 'a' | 'b', isTop: boolean) => {
      const car = which === 'a' ? carA : carB;
      const cx = layoutMode === 'overlay' ? bay1CenterX : which === 'a' ? bay1CenterX : bay2CenterX;
      const y = bayTopY + (garageLengthMm - car.dimensions.length_mm) / 2;
      const color = which === 'a' ? COLOR_A : COLOR_B;
      const op = layoutMode === 'overlay' && isTop ? overlayOpacity / 100 : 1;

      return (
        <CarBlueprintSvg
          key={which}
          car={car}
          view="top"
          color={color}
          opacity={op}
          mirrorsFolded={mirrorsFolded}
          transform={`translate(${cx.toFixed(1)}, ${y.toFixed(1)})`}
        />
      );
    };

    return {
      viewBox: `0 0 ${totalW} ${totalH}`,
      aspectClass: 'max-h-[390px] sm:max-h-[440px]',
      inner: (
        <>
          <defs>
            <pattern id={gridPatternId} width="500" height="500" patternUnits="userSpaceOnUse">
              <path
                d="M 100 0 L 100 500 M 200 0 L 200 500 M 300 0 L 300 500 M 400 0 L 400 500 M 0 100 L 500 100 M 0 200 L 500 200 M 0 300 L 500 300 M 0 400 L 500 400"
                fill="none"
                stroke="#E5DEC9"
                strokeOpacity={0.75}
                strokeWidth={0.6}
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M 500 0 L 0 0 0 500"
                fill="none"
                stroke="#D2C8B4"
                strokeOpacity={0.9}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            </pattern>
          </defs>

          <rect x={0} y={0} width={totalW} height={totalH} fill={`url(#${gridPatternId})`} />

          {layoutMode === 'overlay' ? (
            <>
              {renderParkingBay(bay1CenterX)}
              {renderTopCar(bottomCar, false)}
              {renderTopCar(topVehicle, true)}
            </>
          ) : (
            <>
              {renderParkingBay(bay1CenterX, `${carA.brand} ${carA.model}`, COLOR_A)}
              {renderParkingBay(bay2CenterX, `${carB.brand} ${carB.model}`, COLOR_B)}
              {renderTopCar('a', false)}
              {renderTopCar('b', false)}
            </>
          )}

          {/* Length vertical callout on right edge of outermost bay */}
          <g>
            {(() => {
              const rightBayCenter = layoutMode === 'overlay' ? bay1CenterX : bay2CenterX;
              const dimX = rightBayCenter + garageWidthMm / 2 + 160;
              return (
                <>
                  <line
                    x1={dimX}
                    y1={bayTopY}
                    x2={dimX}
                    y2={bayTopY + garageLengthMm}
                    stroke="#78716C"
                    strokeWidth={1.3}
                    vectorEffect="non-scaling-stroke"
                  />
                  <line
                    x1={dimX - 45}
                    y1={bayTopY}
                    x2={dimX + 45}
                    y2={bayTopY}
                    stroke="#78716C"
                    strokeWidth={1.3}
                    vectorEffect="non-scaling-stroke"
                  />
                  <line
                    x1={dimX - 45}
                    y1={bayTopY + garageLengthMm}
                    x2={dimX + 45}
                    y2={bayTopY + garageLengthMm}
                    stroke="#78716C"
                    strokeWidth={1.3}
                    vectorEffect="non-scaling-stroke"
                  />
                  <text
                    x={dimX + 125}
                    y={bayTopY + garageLengthMm / 2}
                    textAnchor="middle"
                    fill="#57534E"
                    fontSize={135}
                    fontFamily="'JetBrains Mono', monospace"
                    fontWeight="600"
                    transform={`rotate(90, ${dimX + 125}, ${bayTopY + garageLengthMm / 2})`}
                  >
                    {Math.round(garageLengthCm)} cm
                  </text>
                </>
              );
            })()}
          </g>
        </>
      ),
    };
  };

  const stage = renderSvgContent();

  return (
    <section aria-label="Görsel Boyut Karşılaştırma Sahnesi" className="space-y-3">
      {/* Stage Controls Row: View Tabs + Layout Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        {/* View Tabs */}
        <div
          role="tablist"
          aria-label="Görünüm Açısı"
          className="grid grid-cols-3 sm:inline-flex p-1 rounded-lg bg-[#EAE4D9] border border-[#DCD5C9]"
        >
          {(
            [
              { id: 'side', label: 'Yandan', icon: ArrowLeftRight },
              { id: 'front', label: 'Önden', icon: CarFront },
              { id: 'top', label: 'Üstten / Garaj', icon: ParkingSquare },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = view === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onViewChange(id)}
                className={`min-h-[38px] px-3 sm:px-4 py-1.5 rounded-md text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#FAF8F4] text-[#1C1917] shadow-2xs ring-1 ring-[#D6CFC2]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Layout Toggle: Üst Üste | Yan Yana */}
        <div
          role="group"
          aria-label="Yerleşim Modu"
          className="grid grid-cols-2 sm:inline-flex p-1 rounded-lg bg-[#EAE4D9] border border-[#DCD5C9]"
        >
          <button
            type="button"
            aria-pressed={layoutMode === 'overlay'}
            onClick={() => onLayoutModeChange('overlay')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              layoutMode === 'overlay'
                ? 'bg-[#FAF8F4] text-[#1E3A8A] shadow-2xs ring-1 ring-[#D6CFC2]'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Üst Üste</span>
          </button>
          <button
            type="button"
            aria-pressed={layoutMode === 'side-by-side'}
            onClick={() => onLayoutModeChange('side-by-side')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              layoutMode === 'side-by-side'
                ? 'bg-[#FAF8F4] text-[#1E3A8A] shadow-2xs ring-1 ring-[#D6CFC2]'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <FlipHorizontal2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Yan Yana</span>
          </button>
        </div>
      </div>

      {/* Master Millimeter Drafting Sheet */}
      <div className="relative rounded-xl bg-[#FAF8F4] border border-[#D6CFC2] overflow-hidden">
        {/* Top Legend Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#E5DEC9] bg-[#FAF8F4] text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1C1917]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1E3A8A] shrink-0" aria-hidden="true" />
              <span>
                {carA.brand} {carA.model}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1C1917]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B84326] shrink-0" aria-hidden="true" />
              <span>
                {carB.brand} {carB.model}
              </span>
            </span>
          </div>
          <span className="font-mono tabular-nums text-[11px] text-[#78716C]">
            Ölçek 1:1 mm · Izgara 10 cm / 50 cm
          </span>
        </div>

        {/* SVG Viewport */}
        <div className="w-full flex items-center justify-center p-2 sm:p-4 bg-[#FAF8F4]">
          <svg
            ref={svgRef}
            data-testid="comparison-svg"
            viewBox={stage.viewBox}
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label={`${carA.brand} ${carA.model} ve ${carB.brand} ${carB.model} milimetrik ${view === 'side' ? 'yandan' : view === 'front' ? 'önden' : 'üstten garaj'} karşılaştırması`}
            className={`w-full h-auto ${stage.aspectClass}`}
          >
            {stage.inner}
          </svg>
        </div>

        {/* Overlay Controls Bar (Visible in Üst Üste mode) */}
        {layoutMode === 'overlay' && (
          <div className="px-4 py-2.5 border-t border-[#E5DEC9] bg-[#F4F1EA]/70 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            {/* Opacity + Bring to Front */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2.5 flex-1 min-w-[180px] sm:flex-initial">
                <label
                  htmlFor="overlay-opacity-slider"
                  className="text-xs font-medium text-[#57534E] whitespace-nowrap"
                >
                  Opaklık
                </label>
                <input
                  id="overlay-opacity-slider"
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={overlayOpacity}
                  onChange={(e) => onOverlayOpacityChange(Number(e.target.value))}
                  className="cad-slider w-28 sm:w-36"
                />
                <span className="font-mono tabular-nums text-xs text-[#1C1917] font-medium w-9 text-right">
                  %{overlayOpacity}
                </span>
              </div>

              <button
                type="button"
                onClick={onToggleTopVehicle}
                className="min-h-[36px] px-3 py-1 rounded-md bg-[#FAF8F4] hover:bg-[#EDE8DF] border border-[#D6CFC2] text-xs font-medium text-[#1C1917] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: topVehicle === 'a' ? COLOR_A : COLOR_B }}
                  aria-hidden="true"
                />
                <span>
                  Öne Al ({topVehicle === 'a' ? carB.model : carA.model})
                </span>
              </button>
            </div>

            {/* Side Alignment Selector (Side view only) */}
            {view === 'side' && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#78716C] whitespace-nowrap hidden sm:inline">
                  Hizalama:
                </span>
                <div
                  role="group"
                  aria-label="Yatay Hizalama"
                  className="grid grid-cols-3 sm:inline-flex flex-1 sm:flex-initial p-0.5 rounded-md bg-[#EAE4D9] border border-[#DCD5C9]"
                >
                  {(
                    [
                      { id: 'front', label: 'Ön Tampon' },
                      { id: 'center', label: 'Merkez' },
                      { id: 'rear', label: 'Arka Tampon' },
                    ] as const
                  ).map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={sideAlignment === id}
                      onClick={() => onSideAlignmentChange(id)}
                      className={`min-h-[32px] px-2.5 py-1 rounded-sm text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        sideAlignment === id
                          ? 'bg-[#FAF8F4] text-[#1C1917] shadow-2xs'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Mirror Fold Toggle inside Front view */}
            {view === 'front' && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={!mirrorsFolded}
                  onClick={() => mirrorsFolded && onToggleMirrorsFolded()}
                  className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                    !mirrorsFolded
                      ? 'bg-[#1E3A8A]/10 border-[#1E3A8A]/40 text-[#1E3A8A]'
                      : 'bg-[#FAF8F4] border-[#D6CFC2] text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Aynalar Açık
                </button>
                <button
                  type="button"
                  aria-pressed={mirrorsFolded}
                  onClick={() => !mirrorsFolded && onToggleMirrorsFolded()}
                  className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                    mirrorsFolded
                      ? 'bg-[#1E3A8A]/10 border-[#1E3A8A]/40 text-[#1E3A8A]'
                      : 'bg-[#FAF8F4] border-[#D6CFC2] text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Aynalar Katlı
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Practical Life Reference Layer Toggles */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {view !== 'top' && (
            <>
              <button
                type="button"
                aria-pressed={showHuman}
                onClick={onToggleHuman}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                  showHuman
                    ? 'bg-[#1E3A8A]/10 border-[#1E3A8A]/45 text-[#1E3A8A]'
                    : 'bg-[#FAF8F4] border-[#D6CFC2] text-[#44403C] hover:border-[#A8A29E] hover:text-[#1C1917]'
                }`}
              >
                <UserRound className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>İnsan Referansı</span>
              </button>

              <button
                type="button"
                aria-pressed={showCurb}
                onClick={onToggleCurb}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                  showCurb
                    ? 'bg-[#BE123C]/10 border-[#BE123C]/45 text-[#BE123C]'
                    : 'bg-[#FAF8F4] border-[#D6CFC2] text-[#44403C] hover:border-[#A8A29E] hover:text-[#1C1917]'
                }`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>15 cm Kaldırım / Kasis</span>
              </button>
            </>
          )}

          <button
            type="button"
            aria-pressed={view === 'top'}
            onClick={() => onViewChange(view === 'top' ? 'side' : 'top')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              view === 'top'
                ? 'bg-[#B84326]/10 border-[#B84326]/45 text-[#B84326]'
                : 'bg-[#FAF8F4] border-[#D6CFC2] text-[#44403C] hover:border-[#A8A29E] hover:text-[#1C1917]'
            }`}
          >
            <ParkingSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Garaj / Park Yeri Testi</span>
          </button>
        </div>

        {/* Compact Human Height Slider */}
        {view !== 'top' && showHuman && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#DCD5C9]">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-[#1C1917]">
              <UserRound className="w-4 h-4 text-[#1E3A8A] shrink-0" aria-hidden="true" />
              <label htmlFor="human-height-slider" className="font-medium">
                İnsan Boyu Referansı
              </label>
            </div>
            <div className="flex items-center gap-3 flex-1 sm:flex-initial justify-end min-w-[200px]">
              <span className="font-mono text-xs text-[#78716C] tabular-nums">150</span>
              <input
                id="human-height-slider"
                type="range"
                min={150}
                max={205}
                step={1}
                value={humanHeightCm}
                onChange={(e) => onHumanHeightChange(Number(e.target.value))}
                className="cad-slider flex-1 sm:w-44"
              />
              <span className="font-mono text-xs text-[#78716C] tabular-nums">205</span>
              <span className="font-mono tabular-nums text-sm font-semibold text-[#1E3A8A] min-w-[60px] text-right">
                {humanHeightCm} cm
              </span>
            </div>
          </div>
        )}

        {/* Compact Curb Clearance & Ramp Breakover Comparison Strip */}
        {view !== 'top' && showCurb && (
          <div
            data-testid="curb-comparison-summary"
            className="flex flex-col gap-2 px-4 py-3 rounded-lg bg-[#FAF8F4] border border-[#BE123C]/30 text-xs sm:text-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-medium text-[#BE123C]">
                15,0 cm Kaldırım / Kasis &amp; Rampa Karın Açısı
              </span>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#1E3A8A]" aria-hidden="true" />
                  <span className="text-[#1C1917]">
                    {carA.model}: {formatCm(carA.dimensions.ground_clearance_mm)}
                  </span>
                  <span
                    className={
                      curbA.status === 'comfortable'
                        ? 'text-[#15803D] font-semibold'
                        : curbA.status === 'borderline'
                          ? 'text-[#B45309] font-semibold'
                          : 'text-[#BE123C] font-semibold'
                    }
                  >
                    ({curbA.label})
                  </span>
                  <span className="text-[11px] text-[#78716C]">
                    · Karın {rampA.angleDeg.toFixed(1).replace('.', ',')}°
                  </span>
                </span>
                <span className="text-[#D6CFC2] hidden sm:inline" aria-hidden="true">
                  |
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#B84326]" aria-hidden="true" />
                  <span className="text-[#1C1917]">
                    {carB.model}: {formatCm(carB.dimensions.ground_clearance_mm)}
                  </span>
                  <span
                    className={
                      curbB.status === 'comfortable'
                        ? 'text-[#15803D] font-semibold'
                        : curbB.status === 'borderline'
                          ? 'text-[#B45309] font-semibold'
                          : 'text-[#BE123C] font-semibold'
                    }
                  >
                    ({curbB.label})
                  </span>
                  <span className="text-[11px] text-[#78716C]">
                    · Karın {rampB.angleDeg.toFixed(1).replace('.', ',')}°
                  </span>
                </span>
              </div>
            </div>
            <p className="text-[11px] text-[#78716C]">
              Uzun aks mesafeli araçlarda (ör. 289 cm elektrikli platformlar) dik AVM otopark rampalarında karın açısı belirleyicidir.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
