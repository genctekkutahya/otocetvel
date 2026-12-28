import React from 'react';
import type { Car, ViewMode } from '../types/car';

export interface CarBlueprintSvgProps {
  car: Car;
  view: ViewMode;
  color: string;
  opacity?: number;
  mirrorsFolded?: boolean;
  /** Optional SVG transform applied to the outer group */
  transform?: string;
}

/**
 * Modular, millimeter-accurate CAD blueprint renderer (1 SVG unit = 1 mm).
 *
 * Coordinate conventions:
 * - side:  x in [0, length_mm] (0 = rear bumper, length_mm = front bumper), y in [0, height_mm] (height_mm = ground)
 * - front: x centered at 0 (body in [-width_mm/2, +width_mm/2], mirrors to ±width_with_mirrors_mm/2), y in [0, height_mm]
 * - top:   x centered at 0 (car facing UP: y=0 is front bumper, y=length_mm is rear bumper)
 */
export const CarBlueprintSvg: React.FC<CarBlueprintSvgProps> = ({
  car,
  view,
  color,
  opacity = 1,
  mirrorsFolded = false,
  transform,
}) => {
  const { dimensions, bodyType, assets } = car;
  const externalAsset = assets[view];
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, 'u');
  const filterId = `blueprint-tint-${uid}`;
  const clipId = `blueprint-clip-${uid}`;

  if (externalAsset) {
    const tintFilterDef = (
      <filter
        id={filterId}
        x="-5%"
        y="-5%"
        width="110%"
        height="110%"
        colorInterpolationFilters="sRGB"
      >
        <feFlood floodColor={color} result="tint" />
        <feComposite in="tint" in2="SourceAlpha" operator="in" />
      </filter>
    );

    if (view === 'side') {
      return (
        <g transform={transform} opacity={opacity}>
          <defs>{tintFilterDef}</defs>
          <image
            href={externalAsset}
            x={0}
            y={0}
            width={dimensions.length_mm}
            height={dimensions.height_mm}
            preserveAspectRatio="none"
            filter={`url(#${filterId})`}
          />
        </g>
      );
    }

    const halfW = dimensions.width_mm / 2;
    const fullMirrorW = dimensions.width_with_mirrors_mm;

    if (view === 'front') {
      const mirrorY = dimensions.height_mm * 0.38 - 25;
      return (
        <g transform={transform} opacity={opacity}>
          <defs>
            {tintFilterDef}
            {mirrorsFolded && (
              <clipPath id={clipId}>
                <rect x={-halfW} y={0} width={dimensions.width_mm} height={dimensions.height_mm} />
              </clipPath>
            )}
          </defs>
          <g clipPath={mirrorsFolded ? `url(#${clipId})` : undefined}>
            <image
              href={externalAsset}
              x={-fullMirrorW / 2}
              y={0}
              width={fullMirrorW}
              height={dimensions.height_mm}
              preserveAspectRatio="none"
              filter={`url(#${filterId})`}
            />
          </g>
          {mirrorsFolded &&
            [-1, 1].map((dir) => (
              <rect
                key={dir}
                x={dir < 0 ? -halfW : halfW - 48}
                y={mirrorY}
                width={48}
                height={99}
                rx={16}
                fill="#0B1120"
                stroke={color}
                strokeWidth={1.5}
                strokeDasharray="4 3"
                vectorEffect="non-scaling-stroke"
              />
            ))}
        </g>
      );
    }

    const topMirrorY = dimensions.length_mm * 0.25 + 140;
    return (
      <g transform={transform} opacity={opacity}>
        <defs>
          {tintFilterDef}
          {mirrorsFolded && (
            <clipPath id={clipId}>
              <rect x={-halfW} y={0} width={dimensions.width_mm} height={dimensions.length_mm} />
            </clipPath>
          )}
        </defs>
        <g clipPath={mirrorsFolded ? `url(#${clipId})` : undefined}>
          <image
            href={externalAsset}
            x={-fullMirrorW / 2}
            y={0}
            width={fullMirrorW}
            height={dimensions.length_mm}
            preserveAspectRatio="none"
            filter={`url(#${filterId})`}
          />
        </g>
        {mirrorsFolded &&
          [-1, 1].map((dir) => (
            <rect
              key={dir}
              x={dir < 0 ? -halfW : halfW - 44}
              y={topMirrorY}
              width={44}
              height={160}
              rx={16}
              fill="#0B1120"
              stroke={color}
              strokeWidth={1.4}
              strokeDasharray="4 3"
              vectorEffect="non-scaling-stroke"
            />
          ))}
      </g>
    );
  }

  if (view === 'side') {
    return (
      <SideBlueprint
        car={car}
        color={color}
        opacity={opacity}
        transform={transform}
        bodyType={bodyType}
      />
    );
  }

  if (view === 'front') {
    return (
      <FrontBlueprint
        car={car}
        color={color}
        opacity={opacity}
        mirrorsFolded={mirrorsFolded}
        transform={transform}
      />
    );
  }

  return (
    <TopBlueprint
      car={car}
      color={color}
      opacity={opacity}
      mirrorsFolded={mirrorsFolded}
      transform={transform}
    />
  );
};

interface SideBlueprintProps {
  car: Car;
  color: string;
  opacity: number;
  transform?: string;
  bodyType: Car['bodyType'];
}

const SideBlueprint: React.FC<SideBlueprintProps> = ({
  car,
  color,
  opacity,
  transform,
  bodyType,
}) => {
  const { length_mm: L, height_mm: H, wheelbase_mm: WB, ground_clearance_mm: GC } = car.dimensions;

  // Tire geometry: tire bottoms always touch y = H (GROUND_Y)
  const rawWheelR =
    bodyType === 'suv'
      ? 362
      : bodyType === 'mpv'
        ? 325
        : bodyType === 'sedan'
          ? 318
          : 306;
  const wheelR = Math.min(rawWheelR, H * 0.255);
  const rimR = wheelR * 0.62;
  const archR = wheelR + (bodyType === 'suv' ? 58 : 42);
  const wheelCy = H - wheelR;

  // Real wheelbase placement with realistic front/rear overhang proportion
  const totalOverhang = Math.max(0, L - WB);
  const rearOverhangRatio =
    bodyType === 'sedan' ? 0.54 : bodyType === 'suv' ? 0.49 : bodyType === 'mpv' ? 0.49 : 0.46;
  const rearAxleX = totalOverhang * rearOverhangRatio;
  const frontAxleX = rearAxleX + WB;

  // Underbody line accurately positioned at ground_clearance_mm above ground
  const sillY = H - GC;

  // Build silhouette & window paths parameterized by real mm dimensions
  let bodyPath = '';
  let greenhousePath = '';
  let detailLines: React.ReactNode = null;

  // Helper for wheel arch cutouts along the sill line
  const rearArchStart = Math.max(25, rearAxleX - archR);
  const rearArchEnd = rearAxleX + archR;
  const frontArchStart = frontAxleX - archR;
  const frontArchEnd = Math.min(L - 25, frontAxleX + archR);

  const archCutoutBottom = `
    L ${frontArchEnd.toFixed(1)} ${sillY.toFixed(1)}
    A ${archR.toFixed(1)} ${archR.toFixed(1)} 0 0 0 ${frontArchStart.toFixed(1)} ${sillY.toFixed(1)}
    L ${rearArchEnd.toFixed(1)} ${sillY.toFixed(1)}
    A ${archR.toFixed(1)} ${archR.toFixed(1)} 0 0 0 ${rearArchStart.toFixed(1)} ${sillY.toFixed(1)}
  `;

  if (bodyType === 'sedan') {
    const beltY = H * 0.38;
    const hoodY = H * 0.42;
    const trunkDeckY = H * 0.34;
    const noseY = H * 0.56;
    const roofStartX = L * 0.28;
    const roofEndX = L * 0.59;
    const windshieldBaseX = L * 0.745;
    const rearGlassBaseX = L * 0.145;

    bodyPath = `
      M 18 ${(sillY - 35).toFixed(1)}
      L 8 ${(H * 0.56).toFixed(1)}
      Q 4 ${(trunkDeckY + 40).toFixed(1)} 28 ${(trunkDeckY + 8).toFixed(1)}
      L ${rearGlassBaseX.toFixed(1)} ${trunkDeckY.toFixed(1)}
      C ${(L * 0.20).toFixed(1)} ${(H * 0.12).toFixed(1)} ${(roofStartX - 60).toFixed(1)} 0 ${roofStartX.toFixed(1)} 0
      L ${roofEndX.toFixed(1)} 0
      C ${(roofEndX + 120).toFixed(1)} 4 ${(windshieldBaseX - 80).toFixed(1)} ${(hoodY - 50).toFixed(1)} ${windshieldBaseX.toFixed(1)} ${(hoodY - 12).toFixed(1)}
      L ${(L * 0.945).toFixed(1)} ${(hoodY + 45).toFixed(1)}
      Q ${(L * 0.992).toFixed(1)} ${(noseY - 40).toFixed(1)} ${L.toFixed(1)} ${noseY.toFixed(1)}
      L ${(L - 12).toFixed(1)} ${(sillY - 22).toFixed(1)}
      Q ${(L - 22).toFixed(1)} ${sillY.toFixed(1)} ${(L - 55).toFixed(1)} ${sillY.toFixed(1)}
      ${archCutoutBottom}
      L 52 ${sillY.toFixed(1)}
      Q 22 ${sillY.toFixed(1)} 18 ${(sillY - 35).toFixed(1)}
      Z
    `;

    const winTop = H * 0.065;
    const winBot = beltY - 10;
    const bPillarX = L * 0.485;
    greenhousePath = `
      M ${(rearGlassBaseX + 95).toFixed(1)} ${winBot.toFixed(1)}
      L ${(roofStartX + 35).toFixed(1)} ${winTop.toFixed(1)}
      L ${(roofEndX - 15).toFixed(1)} ${winTop.toFixed(1)}
      L ${(windshieldBaseX - 55).toFixed(1)} ${(winBot + 16).toFixed(1)}
      Z
    `;

    detailLines = (
      <>
        <line
          x1={bPillarX}
          y1={winTop}
          x2={bPillarX - 18}
          y2={winBot + 6}
          stroke={color}
          strokeWidth={1.3}
          strokeOpacity={0.75}
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1={L * 0.30}
          y1={winTop + 10}
          x2={L * 0.285}
          y2={winBot}
          stroke={color}
          strokeWidth={1}
          strokeOpacity={0.55}
          vectorEffect="non-scaling-stroke"
        />
        {/* Character beltline */}
        <path
          d={`M ${(L * 0.04).toFixed(1)} ${(beltY + 55).toFixed(1)} L ${(L * 0.94).toFixed(1)} ${(beltY + 70).toFixed(1)}`}
          stroke={color}
          strokeWidth={1}
          strokeOpacity={0.4}
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
        {/* Side mirror */}
        <rect
          x={windshieldBaseX - 105}
          y={winBot - 35}
          width={95}
          height={52}
          rx={18}
          fill="#0B1120"
          stroke={color}
          strokeWidth={1.3}
          vectorEffect="non-scaling-stroke"
        />
        {/* Headlight & Taillight */}
        <path
          d={`M ${(L * 0.90).toFixed(1)} ${(hoodY + 62).toFixed(1)} L ${(L * 0.985).toFixed(1)} ${(noseY - 45).toFixed(1)} L ${(L * 0.96).toFixed(1)} ${(noseY + 12).toFixed(1)} L ${(L * 0.89).toFixed(1)} ${(noseY - 8).toFixed(1)} Z`}
          fill={color}
          fillOpacity={0.28}
          stroke={color}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M 18 ${(trunkDeckY + 45).toFixed(1)} L ${(L * 0.07).toFixed(1)} ${(trunkDeckY + 40).toFixed(1)} L ${(L * 0.06).toFixed(1)} ${(beltY + 75).toFixed(1)} L 12 ${(beltY + 75).toFixed(1)} Z`}
          fill={color}
          fillOpacity={0.22}
          stroke={color}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      </>
    );
  } else if (bodyType === 'suv') {
    const beltY = H * 0.37;
    const hoodY = H * 0.39;
    const noseY = H * 0.56;
    const roofStartX = L * 0.175;
    const roofEndX = L * 0.57;
    const windshieldBaseX = L * 0.725;
    const rearGlassBaseX = L * 0.055;

    bodyPath = `
      M 24 ${(sillY - 40).toFixed(1)}
      L 8 ${(H * 0.52).toFixed(1)}
      L ${rearGlassBaseX.toFixed(1)} ${(H * 0.27).toFixed(1)}
      C ${(L * 0.095).toFixed(1)} ${(H * 0.11).toFixed(1)} ${(roofStartX - 55).toFixed(1)} 16 ${roofStartX.toFixed(1)} 12
      L ${roofEndX.toFixed(1)} 0
      C ${(roofEndX + 115).toFixed(1)} 6 ${(windshieldBaseX - 65).toFixed(1)} ${(hoodY - 45).toFixed(1)} ${windshieldBaseX.toFixed(1)} ${(hoodY - 12).toFixed(1)}
      L ${(L * 0.955).toFixed(1)} ${(hoodY + 18).toFixed(1)}
      Q ${L.toFixed(1)} ${(hoodY + 40).toFixed(1)} ${L.toFixed(1)} ${noseY.toFixed(1)}
      L ${(L - 16).toFixed(1)} ${(sillY - 30).toFixed(1)}
      Q ${(L - 28).toFixed(1)} ${sillY.toFixed(1)} ${(L - 65).toFixed(1)} ${sillY.toFixed(1)}
      ${archCutoutBottom}
      L 64 ${sillY.toFixed(1)}
      Q 30 ${sillY.toFixed(1)} 24 ${(sillY - 40).toFixed(1)}
      Z
    `;

    const winTop = H * 0.07;
    const winBot = beltY - 12;
    const bPillarX = L * 0.455;
    const cPillarX = L * 0.25;
    greenhousePath = `
      M ${(L * 0.13).toFixed(1)} ${(winBot - 20).toFixed(1)}
      L ${(roofStartX + 45).toFixed(1)} ${(winTop + 8).toFixed(1)}
      L ${(roofEndX - 18).toFixed(1)} ${winTop.toFixed(1)}
      L ${(windshieldBaseX - 52).toFixed(1)} ${(winBot + 10).toFixed(1)}
      Z
    `;

    detailLines = (
      <>
        {/* Roof rail */}
        <path
          d={`M ${(roofStartX + 20).toFixed(1)} 2 L ${(roofEndX - 30).toFixed(1)} -4`}
          stroke={color}
          strokeWidth={1.6}
          strokeOpacity={0.7}
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1={bPillarX}
          y1={winTop}
          x2={bPillarX - 12}
          y2={winBot + 2}
          stroke={color}
          strokeWidth={1.4}
          strokeOpacity={0.75}
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1={cPillarX}
          y1={winTop + 6}
          x2={cPillarX - 24}
          y2={winBot - 10}
          stroke={color}
          strokeWidth={1.2}
          strokeOpacity={0.65}
          vectorEffect="non-scaling-stroke"
        />
        {/* Lower SUV cladding line */}
        <line
          x1={rearArchEnd + 18}
          y1={sillY - 68}
          x2={frontArchStart - 18}
          y2={sillY - 68}
          stroke={color}
          strokeWidth={1.1}
          strokeOpacity={0.45}
          vectorEffect="non-scaling-stroke"
        />
        {/* Side mirror */}
        <rect
          x={windshieldBaseX - 96}
          y={winBot - 40}
          width={102}
          height={58}
          rx={18}
          fill="#0B1120"
          stroke={color}
          strokeWidth={1.3}
          vectorEffect="non-scaling-stroke"
        />
        {/* Sleek SUV headlight */}
        <path
          d={`M ${(L * 0.905).toFixed(1)} ${(hoodY + 35).toFixed(1)} L ${(L * 0.992).toFixed(1)} ${(hoodY + 55).toFixed(1)} L ${(L * 0.985).toFixed(1)} ${(hoodY + 115).toFixed(1)} L ${(L * 0.91).toFixed(1)} ${(hoodY + 100).toFixed(1)} Z`}
          fill={color}
          fillOpacity={0.3}
          stroke={color}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      </>
    );
  } else if (bodyType === 'hatchback') {
    const beltY = H * 0.40;
    const hoodY = H * 0.44;
    const noseY = H * 0.59;
    const roofStartX = L * 0.155;
    const roofEndX = L * 0.555;
    const windshieldBaseX = L * 0.735;

    bodyPath = `
      M 22 ${(sillY - 35).toFixed(1)}
      L 6 ${(H * 0.54).toFixed(1)}
      C 4 ${(H * 0.34).toFixed(1)} ${(L * 0.06).toFixed(1)} ${(H * 0.13).toFixed(1)} ${roofStartX.toFixed(1)} 8
      L ${roofEndX.toFixed(1)} 0
      C ${(roofEndX + 110).toFixed(1)} 6 ${(windshieldBaseX - 65).toFixed(1)} ${(hoodY - 42).toFixed(1)} ${windshieldBaseX.toFixed(1)} ${(hoodY - 8).toFixed(1)}
      L ${(L * 0.945).toFixed(1)} ${(hoodY + 58).toFixed(1)}
      Q ${L.toFixed(1)} ${(noseY - 35).toFixed(1)} ${L.toFixed(1)} ${noseY.toFixed(1)}
      L ${(L - 12).toFixed(1)} ${(sillY - 22).toFixed(1)}
      Q ${(L - 22).toFixed(1)} ${sillY.toFixed(1)} ${(L - 52).toFixed(1)} ${sillY.toFixed(1)}
      ${archCutoutBottom}
      L 50 ${sillY.toFixed(1)}
      Q 25 ${sillY.toFixed(1)} 22 ${(sillY - 35).toFixed(1)}
      Z
    `;

    const winTop = H * 0.075;
    const winBot = beltY - 8;
    const bPillarX = L * 0.43;
    greenhousePath = `
      M ${(L * 0.14).toFixed(1)} ${(winBot - 28).toFixed(1)}
      L ${(roofStartX + 55).toFixed(1)} ${(winTop + 8).toFixed(1)}
      L ${(roofEndX - 12).toFixed(1)} ${winTop.toFixed(1)}
      L ${(windshieldBaseX - 45).toFixed(1)} ${(winBot + 16).toFixed(1)}
      Z
    `;

    detailLines = (
      <>
        <line
          x1={bPillarX}
          y1={winTop}
          x2={bPillarX - 14}
          y2={winBot + 4}
          stroke={color}
          strokeWidth={1.3}
          strokeOpacity={0.75}
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x={windshieldBaseX - 90}
          y={winBot - 30}
          width={86}
          height={48}
          rx={16}
          fill="#0B1120"
          stroke={color}
          strokeWidth={1.3}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M ${(L * 0.89).toFixed(1)} ${(hoodY + 75).toFixed(1)} L ${(L * 0.985).toFixed(1)} ${(noseY - 35).toFixed(1)} L ${(L * 0.96).toFixed(1)} ${(noseY + 18).toFixed(1)} L ${(L * 0.88).toFixed(1)} ${(noseY - 4).toFixed(1)} Z`}
          fill={color}
          fillOpacity={0.28}
          stroke={color}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      </>
    );
  } else {
    // MPV / Leisure Activity Vehicle (Ford Tourneo Courier)
    const beltY = H * 0.43;
    const hoodY = H * 0.45;
    const noseY = H * 0.62;
    const roofStartX = L * 0.065;
    const roofEndX = L * 0.625;
    const windshieldBaseX = L * 0.775;

    bodyPath = `
      M 18 ${(sillY - 30).toFixed(1)}
      L 6 ${(H * 0.48).toFixed(1)}
      L 18 ${(H * 0.14).toFixed(1)}
      Q 28 10 ${roofStartX.toFixed(1)} 4
      L ${roofEndX.toFixed(1)} 0
      C ${(roofEndX + 95).toFixed(1)} 6 ${(windshieldBaseX - 55).toFixed(1)} ${(hoodY - 60).toFixed(1)} ${windshieldBaseX.toFixed(1)} ${(hoodY - 8).toFixed(1)}
      L ${(L * 0.96).toFixed(1)} ${(hoodY + 35).toFixed(1)}
      Q ${L.toFixed(1)} ${(hoodY + 60).toFixed(1)} ${L.toFixed(1)} ${noseY.toFixed(1)}
      L ${(L - 12).toFixed(1)} ${(sillY - 25).toFixed(1)}
      Q ${(L - 22).toFixed(1)} ${sillY.toFixed(1)} ${(L - 55).toFixed(1)} ${sillY.toFixed(1)}
      ${archCutoutBottom}
      L 48 ${sillY.toFixed(1)}
      Q 22 ${sillY.toFixed(1)} 18 ${(sillY - 30).toFixed(1)}
      Z
    `;

    const winTop = H * 0.085;
    const winBot = beltY - 12;
    const bPillarX = L * 0.525;
    const cPillarX = L * 0.275;
    greenhousePath = `
      M ${(L * 0.055).toFixed(1)} ${winBot.toFixed(1)}
      L ${(L * 0.075).toFixed(1)} ${winTop.toFixed(1)}
      L ${(roofEndX - 18).toFixed(1)} ${winTop.toFixed(1)}
      L ${(windshieldBaseX - 42).toFixed(1)} ${(winBot + 12).toFixed(1)}
      Z
    `;

    detailLines = (
      <>
        {/* Roof rail */}
        <line
          x1={roofStartX + 40}
          y1={-4}
          x2={roofEndX - 40}
          y2={-4}
          stroke={color}
          strokeWidth={1.6}
          strokeOpacity={0.7}
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1={bPillarX}
          y1={winTop}
          x2={bPillarX}
          y2={winBot + 6}
          stroke={color}
          strokeWidth={1.4}
          strokeOpacity={0.75}
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1={cPillarX}
          y1={winTop}
          x2={cPillarX}
          y2={winBot}
          stroke={color}
          strokeWidth={1.4}
          strokeOpacity={0.75}
          vectorEffect="non-scaling-stroke"
        />
        {/* Sliding door track */}
        <line
          x1={L * 0.07}
          y1={beltY + 52}
          x2={cPillarX + 15}
          y2={beltY + 52}
          stroke={color}
          strokeWidth={1.3}
          strokeOpacity={0.65}
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x={windshieldBaseX - 88}
          y={winBot - 44}
          width={96}
          height={64}
          rx={16}
          fill="#0B1120"
          stroke={color}
          strokeWidth={1.3}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M ${(L * 0.915).toFixed(1)} ${(hoodY + 45).toFixed(1)} L ${(L * 0.992).toFixed(1)} ${(hoodY + 75).toFixed(1)} L ${(L * 0.985).toFixed(1)} ${(noseY - 40).toFixed(1)} L ${(L * 0.915).toFixed(1)} ${(noseY - 50).toFixed(1)} Z`}
          fill={color}
          fillOpacity={0.28}
          stroke={color}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      </>
    );
  }

  return (
    <g transform={transform} opacity={opacity}>
      {/* Main body silhouette */}
      <path
        d={bodyPath}
        fill={color}
        fillOpacity={0.14}
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {/* Greenhouse / windows */}
      <path
        d={greenhousePath}
        fill="#0B1120"
        fillOpacity={0.55}
        stroke={color}
        strokeWidth={1.35}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {detailLines}

      {/* Wheelbase axle reference ticks (subtle CAD crosshairs) */}
      {[rearAxleX, frontAxleX].map((cx, idx) => (
        <g key={idx}>
          <circle
            cx={cx}
            cy={wheelCy}
            r={wheelR}
            fill="#0B1120"
            fillOpacity={0.85}
            stroke={color}
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx={cx}
            cy={wheelCy}
            r={rimR}
            fill="none"
            stroke={color}
            strokeWidth={1.2}
            strokeOpacity={0.75}
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx={cx}
            cy={wheelCy}
            r={wheelR * 0.16}
            fill={color}
            fillOpacity={0.65}
            stroke="none"
          />
          {/* 5-spoke subtle CAD hub lines */}
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={cx + Math.cos(rad) * wheelR * 0.2}
                y1={wheelCy + Math.sin(rad) * wheelR * 0.2}
                x2={cx + Math.cos(rad) * rimR}
                y2={wheelCy + Math.sin(rad) * rimR}
                stroke={color}
                strokeWidth={1}
                strokeOpacity={0.45}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </g>
      ))}
    </g>
  );
};

interface FrontBlueprintProps {
  car: Car;
  color: string;
  opacity: number;
  mirrorsFolded: boolean;
  transform?: string;
}

const FrontBlueprint: React.FC<FrontBlueprintProps> = ({
  car,
  color,
  opacity,
  mirrorsFolded,
  transform,
}) => {
  const { width_mm: W, width_with_mirrors_mm: WM, height_mm: H, ground_clearance_mm: GC } =
    car.dimensions;
  const { bodyType } = car;

  const halfW = W / 2;
  const halfWM = WM / 2;
  const sillY = H - GC;

  // Roof width proportion by body type
  const roofHalfW =
    bodyType === 'mpv'
      ? halfW * 0.84
      : bodyType === 'suv'
        ? halfW * 0.78
        : bodyType === 'sedan'
          ? halfW * 0.73
          : halfW * 0.75;

  const beltY = bodyType === 'mpv' ? H * 0.42 : bodyType === 'suv' ? H * 0.38 : H * 0.39;
  const hoodY = beltY + H * 0.08;
  const tireW = bodyType === 'suv' ? 235 : bodyType === 'mpv' ? 215 : 205;
  const tireOuterX = halfW - 35;
  const tireInnerX = tireOuterX - tireW;
  const tireTopY = Math.max(sillY - 30, H * 0.80);

  // Mirror geometry
  const mirrorSpan = Math.max(40, halfWM - halfW);
  const mirrorY = beltY - 25;
  const mirrorH = bodyType === 'mpv' ? 140 : 108;
  const foldedW = 48;

  const bodyPath = `
    M ${(-roofHalfW).toFixed(1)} 0
    L ${roofHalfW.toFixed(1)} 0
    C ${(roofHalfW + 55).toFixed(1)} 6 ${(halfW * 0.91).toFixed(1)} ${(beltY * 0.5).toFixed(1)} ${(halfW * 0.94).toFixed(1)} ${beltY.toFixed(1)}
    Q ${halfW.toFixed(1)} ${(beltY + 50).toFixed(1)} ${halfW.toFixed(1)} ${hoodY.toFixed(1)}
    L ${halfW.toFixed(1)} ${(sillY - 50).toFixed(1)}
    Q ${(halfW - 15).toFixed(1)} ${sillY.toFixed(1)} ${(halfW - 95).toFixed(1)} ${sillY.toFixed(1)}
    L ${(-halfW + 95).toFixed(1)} ${sillY.toFixed(1)}
    Q ${(-halfW + 15).toFixed(1)} ${sillY.toFixed(1)} ${(-halfW).toFixed(1)} ${(sillY - 50).toFixed(1)}
    L ${(-halfW).toFixed(1)} ${hoodY.toFixed(1)}
    Q ${(-halfW).toFixed(1)} ${(beltY + 50).toFixed(1)} ${(-halfW * 0.94).toFixed(1)} ${beltY.toFixed(1)}
    C ${(-halfW * 0.91).toFixed(1)} ${(beltY * 0.5).toFixed(1)} ${(-roofHalfW - 55).toFixed(1)} 6 ${(-roofHalfW).toFixed(1)} 0
    Z
  `;

  const windshieldTopW = roofHalfW * 0.87;
  const windshieldBotW = halfW * 0.82;
  const windshieldTopY = H * 0.065;
  const windshieldBotY = beltY + 12;

  const grilleW = halfW * (bodyType === 'suv' ? 0.52 : bodyType === 'mpv' ? 0.50 : 0.44);
  const grilleTopY = hoodY + H * 0.07;
  const grilleBotY = hoodY + H * 0.21;

  const headlightOuterX = halfW * 0.92;
  const headlightInnerX = grilleW + 35;
  const headlightTopY = hoodY + H * 0.05;
  const headlightH = bodyType === 'suv' ? H * 0.068 : H * 0.078;

  return (
    <g transform={transform} opacity={opacity}>
      {/* Left & Right Tires flush on y = H */}
      {[-1, 1].map((dir) => (
        <rect
          key={dir}
          x={dir < 0 ? -tireOuterX : tireInnerX}
          y={tireTopY}
          width={tireW}
          height={H - tireTopY}
          rx={24}
          fill="#0B1120"
          fillOpacity={0.9}
          stroke={color}
          strokeWidth={1.8}
          vectorEffect="non-scaling-stroke"
        />
      ))}

      {/* Main Front Body */}
      <path
        d={bodyPath}
        fill={color}
        fillOpacity={0.14}
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Roof rails for SUV & MPV */}
      {(bodyType === 'suv' || bodyType === 'mpv') && (
        <>
          <rect
            x={-roofHalfW + 55}
            y={-22}
            width={44}
            height={24}
            rx={8}
            fill={color}
            fillOpacity={0.35}
            stroke={color}
            strokeWidth={1.2}
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x={roofHalfW - 99}
            y={-22}
            width={44}
            height={24}
            rx={8}
            fill={color}
            fillOpacity={0.35}
            stroke={color}
            strokeWidth={1.2}
            vectorEffect="non-scaling-stroke"
          />
        </>
      )}

      {/* Windshield */}
      <path
        d={`
          M ${(-windshieldTopW).toFixed(1)} ${windshieldTopY.toFixed(1)}
          L ${windshieldTopW.toFixed(1)} ${windshieldTopY.toFixed(1)}
          L ${windshieldBotW.toFixed(1)} ${windshieldBotY.toFixed(1)}
          Q 0 ${(windshieldBotY + 26).toFixed(1)} ${(-windshieldBotW).toFixed(1)} ${windshieldBotY.toFixed(1)}
          Z
        `}
        fill="#0B1120"
        fillOpacity={0.55}
        stroke={color}
        strokeWidth={1.35}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Side Mirrors (open to ±WM/2 or folded inward to ±W/2) */}
      {[-1, 1].map((dir) => {
        if (mirrorsFolded) {
          return (
            <rect
              key={dir}
              x={dir < 0 ? -halfW : halfW - foldedW}
              y={mirrorY}
              width={foldedW}
              height={mirrorH * 0.92}
              rx={16}
              fill="#0B1120"
              stroke={color}
              strokeWidth={1.5}
              strokeDasharray="4 3"
              vectorEffect="non-scaling-stroke"
            />
          );
        }
        return (
          <path
            key={dir}
            d={
              dir < 0
                ? `M ${(-halfW + 10).toFixed(1)} ${(mirrorY + 35).toFixed(1)} L ${(-halfWM + 18).toFixed(1)} ${mirrorY.toFixed(1)} Q ${(-halfWM).toFixed(1)} ${(mirrorY + mirrorH / 2).toFixed(1)} ${(-halfWM + 22).toFixed(1)} ${(mirrorY + mirrorH).toFixed(1)} L ${(-halfW + 10).toFixed(1)} ${(mirrorY + mirrorH - 18).toFixed(1)} Z`
                : `M ${(halfW - 10).toFixed(1)} ${(mirrorY + 35).toFixed(1)} L ${(halfWM - 18).toFixed(1)} ${mirrorY.toFixed(1)} Q ${halfWM.toFixed(1)} ${(mirrorY + mirrorH / 2).toFixed(1)} ${(halfWM - 22).toFixed(1)} ${(mirrorY + mirrorH).toFixed(1)} L ${(halfW - 10).toFixed(1)} ${(mirrorY + mirrorH - 18).toFixed(1)} Z`
            }
            fill={color}
            fillOpacity={0.22}
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}

      {/* Grille */}
      <rect
        x={-grilleW}
        y={grilleTopY}
        width={grilleW * 2}
        height={grilleBotY - grilleTopY}
        rx={28}
        fill="#0B1120"
        fillOpacity={0.6}
        stroke={color}
        strokeWidth={1.3}
        vectorEffect="non-scaling-stroke"
      />

      {/* Lower bumper intake */}
      <rect
        x={-grilleW * 0.85}
        y={grilleBotY + 45}
        width={grilleW * 1.7}
        height={Math.max(45, sillY - grilleBotY - 100)}
        rx={20}
        fill="none"
        stroke={color}
        strokeWidth={1}
        strokeOpacity={0.5}
        vectorEffect="non-scaling-stroke"
      />

      {/* Left & Right Headlights */}
      {[-1, 1].map((dir) => (
        <rect
          key={dir}
          x={dir < 0 ? -headlightOuterX : headlightInnerX}
          y={headlightTopY}
          width={Math.max(80, headlightOuterX - headlightInnerX)}
          height={headlightH}
          rx={24}
          fill={color}
          fillOpacity={0.28}
          stroke={color}
          strokeWidth={1.25}
          vectorEffect="non-scaling-stroke"
        />
      ))}

      {/* Subtle mirror span guide (only when open, hidden on fold) */}
      {!mirrorsFolded && mirrorSpan > 0 && (
        <line
          x1={-halfWM}
          y1={mirrorY + mirrorH / 2}
          x2={-halfW}
          y2={mirrorY + mirrorH / 2}
          stroke={color}
          strokeWidth={0.8}
          strokeOpacity={0.35}
          vectorEffect="non-scaling-stroke"
        />
      )}
    </g>
  );
};

interface TopBlueprintProps {
  car: Car;
  color: string;
  opacity: number;
  mirrorsFolded: boolean;
  transform?: string;
}

const TopBlueprint: React.FC<TopBlueprintProps> = ({
  car,
  color,
  opacity,
  mirrorsFolded,
  transform,
}) => {
  const { length_mm: L, width_mm: W, width_with_mirrors_mm: WM } = car.dimensions;
  const { bodyType } = car;

  const halfW = W / 2;
  const halfWM = WM / 2;
  const cornerFront = bodyType === 'mpv' ? 185 : 240;
  const cornerRear = bodyType === 'mpv' ? 145 : 200;

  // Car faces UP: y = 0 is front bumper, y = L is rear bumper
  const bodyPath = `
    M ${(-halfW + cornerFront).toFixed(1)} 0
    L ${(halfW - cornerFront).toFixed(1)} 0
    Q ${halfW.toFixed(1)} 25 ${halfW.toFixed(1)} ${(cornerFront + 110).toFixed(1)}
    L ${halfW.toFixed(1)} ${(L - cornerRear - 60).toFixed(1)}
    Q ${halfW.toFixed(1)} ${(L - 12).toFixed(1)} ${(halfW - cornerRear).toFixed(1)} ${L.toFixed(1)}
    L ${(-halfW + cornerRear).toFixed(1)} ${L.toFixed(1)}
    Q ${(-halfW).toFixed(1)} ${(L - 12).toFixed(1)} ${(-halfW).toFixed(1)} ${(L - cornerRear - 60).toFixed(1)}
    L ${(-halfW).toFixed(1)} ${(cornerFront + 110).toFixed(1)}
    Q ${(-halfW).toFixed(1)} 25 ${(-halfW + cornerFront).toFixed(1)} 0
    Z
  `;

  // Windshield & rear glass positions along length
  const wsTopY = L * (bodyType === 'mpv' ? 0.21 : 0.25);
  const wsBotY = L * (bodyType === 'mpv' ? 0.37 : 0.42);
  const rearGlassTopY = L * (bodyType === 'sedan' ? 0.72 : bodyType === 'mpv' ? 0.90 : 0.82);
  const rearGlassBotY = L * (bodyType === 'sedan' ? 0.85 : bodyType === 'mpv' ? 0.96 : 0.94);

  const cabinHalfW = halfW * 0.82;
  const roofHalfW = halfW * 0.72;
  const mirrorY = wsTopY + 140;

  return (
    <g transform={transform} opacity={opacity}>
      {/* Main body plan */}
      <path
        d={bodyPath}
        fill={color}
        fillOpacity={0.16}
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Hood contour lines */}
      <line
        x1={-halfW * 0.62}
        y1={L * 0.05}
        x2={-cabinHalfW * 0.85}
        y2={wsTopY}
        stroke={color}
        strokeWidth={1}
        strokeOpacity={0.45}
        vectorEffect="non-scaling-stroke"
      />
      <line
        x1={halfW * 0.62}
        y1={L * 0.05}
        x2={cabinHalfW * 0.85}
        y2={wsTopY}
        stroke={color}
        strokeWidth={1}
        strokeOpacity={0.45}
        vectorEffect="non-scaling-stroke"
      />

      {/* Front Windshield */}
      <path
        d={`
          M ${(-cabinHalfW).toFixed(1)} ${wsTopY.toFixed(1)}
          Q 0 ${(wsTopY - 45).toFixed(1)} ${cabinHalfW.toFixed(1)} ${wsTopY.toFixed(1)}
          L ${roofHalfW.toFixed(1)} ${wsBotY.toFixed(1)}
          L ${(-roofHalfW).toFixed(1)} ${wsBotY.toFixed(1)}
          Z
        `}
        fill="#0B1120"
        fillOpacity={0.6}
        stroke={color}
        strokeWidth={1.3}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Roof panel */}
      <rect
        x={-roofHalfW}
        y={wsBotY}
        width={roofHalfW * 2}
        height={Math.max(400, rearGlassTopY - wsBotY)}
        rx={80}
        fill={color}
        fillOpacity={0.08}
        stroke={color}
        strokeWidth={1.15}
        strokeOpacity={0.75}
        vectorEffect="non-scaling-stroke"
      />

      {/* Rear glass */}
      <path
        d={`
          M ${(-roofHalfW).toFixed(1)} ${rearGlassTopY.toFixed(1)}
          L ${roofHalfW.toFixed(1)} ${rearGlassTopY.toFixed(1)}
          L ${(cabinHalfW * 0.92).toFixed(1)} ${rearGlassBotY.toFixed(1)}
          L ${(-cabinHalfW * 0.92).toFixed(1)} ${rearGlassBotY.toFixed(1)}
          Z
        `}
        fill="#0B1120"
        fillOpacity={0.55}
        stroke={color}
        strokeWidth={1.2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />

      {/* Side Mirrors (visually fold inward when mirrorsFolded is true) */}
      {[-1, 1].map((dir) => {
        if (mirrorsFolded) {
          return (
            <rect
              key={dir}
              x={dir < 0 ? -halfW : halfW - 44}
              y={mirrorY}
              width={44}
              height={160}
              rx={16}
              fill="#0B1120"
              stroke={color}
              strokeWidth={1.4}
              strokeDasharray="4 3"
              vectorEffect="non-scaling-stroke"
            />
          );
        }
        return (
          <path
            key={dir}
            d={
              dir < 0
                ? `M ${(-halfW).toFixed(1)} ${mirrorY.toFixed(1)} L ${(-halfWM + 18).toFixed(1)} ${(mirrorY + 35).toFixed(1)} Q ${(-halfWM).toFixed(1)} ${(mirrorY + 75).toFixed(1)} ${(-halfWM + 26).toFixed(1)} ${(mirrorY + 125).toFixed(1)} L ${(-halfW).toFixed(1)} ${(mirrorY + 125).toFixed(1)} Z`
                : `M ${halfW.toFixed(1)} ${mirrorY.toFixed(1)} L ${(halfWM - 18).toFixed(1)} ${(mirrorY + 35).toFixed(1)} Q ${halfWM.toFixed(1)} ${(mirrorY + 75).toFixed(1)} ${(halfWM - 26).toFixed(1)} ${(mirrorY + 125).toFixed(1)} L ${halfW.toFixed(1)} ${(mirrorY + 125).toFixed(1)} Z`
            }
            fill={color}
            fillOpacity={0.28}
            stroke={color}
            strokeWidth={1.6}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}

      {/* Direction arrow / front nose indicator (subtle CAD centerline) */}
      <line
        x1={0}
        y1={45}
        x2={0}
        y2={wsTopY - 40}
        stroke={color}
        strokeWidth={1}
        strokeOpacity={0.35}
        strokeDasharray="6 6"
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
};
