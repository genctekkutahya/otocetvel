import type {
  Car,
  CurbEvaluation,
  GarageClearanceResult,
  GarageFitStatus,
  RampBreakoverEvaluation,
  SideAlignment,
  ViewMode,
} from '../types/car';

export const CURB_HEIGHT_MM = 150;
export const RIGHT_WALL_GAP_MM = 150;
export const DEFAULT_GARAGE_WIDTH_CM = 240;
export const DEFAULT_GARAGE_LENGTH_CM = 500;
export const DEFAULT_HUMAN_HEIGHT_CM = 178;

/**
 * Formats millimeters into Turkish centimeters with 1 decimal place (e.g. 4532 -> "453,2 cm").
 */
export function formatCm(mm: number): string {
  const cm = Math.round(mm) / 10;
  return `${cm.toFixed(1).replace('.', ',')} cm`;
}

/**
 * Formats signed millimeter delta into Turkish centimeters (e.g. 67 -> "+6,7 cm", -15 -> "-1,5 cm", 0 -> "0,0 cm").
 */
export function formatDiffCm(deltaMm: number): string {
  const rounded = Math.round(deltaMm);
  const cm = Math.abs(rounded) / 10;
  const formatted = cm.toFixed(1).replace('.', ',');
  if (rounded > 0) return `+${formatted} cm`;
  if (rounded < 0) return `-${formatted} cm`;
  return `0,0 cm`;
}

/**
 * Formats meters with 1 decimal place in Turkish locale (e.g. 10.9 -> "10,9 m").
 */
export function formatMeters(meters: number): string {
  return `${meters.toFixed(1).replace('.', ',')} m`;
}

/**
 * Formats signed meter delta (e.g. +0,7 m).
 */
export function formatDiffMeters(deltaM: number): string {
  const rounded = Math.round(deltaM * 10) / 10;
  const formatted = Math.abs(rounded).toFixed(1).replace('.', ',');
  if (rounded > 0) return `+${formatted} m`;
  if (rounded < 0) return `-${formatted} m`;
  return `0,0 m`;
}

/**
 * Formats signed liter delta (e.g. "-79 L", "+50 L", "0 L").
 */
export function formatDiffLiters(deltaL: number): string {
  const rounded = Math.round(deltaL);
  if (rounded > 0) return `+${rounded} L`;
  if (rounded < 0) return `${rounded} L`;
  return `0 L`;
}

/**
 * Normalizes Turkish characters safely for search matching.
 */
export function normalizeTurkish(value: string): string {
  return value.toLocaleLowerCase('tr-TR').replace(/ë/g, 'e').trim();
}

/**
 * Filters cars by brand, model, full name, segment, and searchAliases.
 */
export function filterCars(cars: Car[], query: string): Car[] {
  const normalized = normalizeTurkish(query);
  if (!normalized) return cars;
  const tokens = normalized.split(/\s+/).filter(Boolean);

  return cars.filter((car) => {
    const haystack = normalizeTurkish(
      [car.brand, car.model, `${car.brand} ${car.model}`, car.segment, ...car.searchAliases].join(' ')
    );
    return tokens.every((token) => haystack.includes(token));
  });
}

/**
 * Evaluates a vehicle's ground clearance against the 150 mm Turkish curb/speedbump reference.
 */
export function evaluateCurbClearance(groundClearanceMm: number): CurbEvaluation {
  const deltaMm = groundClearanceMm - CURB_HEIGHT_MM;
  if (groundClearanceMm < CURB_HEIGHT_MM) {
    return { status: 'risk', label: 'Sürtme Riski', deltaMm };
  }
  if (groundClearanceMm <= CURB_HEIGHT_MM + 10) {
    return { status: 'borderline', label: 'Sınırda', deltaMm };
  }
  return { status: 'comfortable', label: 'Rahat', deltaMm };
}

/**
 * Evaluates geometric ramp breakover angle (karın açısı) from ground clearance and wheelbase:
 * theta = 2 * atan(2 * GC / WB) in degrees.
 */
export function evaluateRampBreakover(
  groundClearanceMm: number,
  wheelbaseMm: number
): RampBreakoverEvaluation {
  const rad = 2 * Math.atan((2 * groundClearanceMm) / Math.max(1, wheelbaseMm));
  const angleDeg = Math.round(((rad * 180) / Math.PI) * 10) / 10;
  if (angleDeg < 12.0) {
    return { angleDeg, status: 'risk', label: 'Rampa Dikkat' };
  }
  if (angleDeg <= 14.0) {
    return { angleDeg, status: 'borderline', label: 'Normal' };
  }
  return { angleDeg, status: 'comfortable', label: 'Avantajlı' };
}

/**
 * Computes millimeter-accurate garage fit and door clearance metrics for a single car.
 * - Effective width switches between width_mm (mirrors folded) and width_with_mirrors_mm (mirrors open).
 * - Driver door clearance assumes parked 15 cm (150 mm) from the right wall, computed using body width_mm:
 *   garageWidth_mm - width_mm - 150.
 */
export function calculateGarageClearance(
  car: Car,
  garageWidthCm: number,
  garageLengthCm: number,
  mirrorsFolded: boolean
): GarageClearanceResult {
  const safeWidthCm = Number.isFinite(garageWidthCm) ? Math.max(100, garageWidthCm) : DEFAULT_GARAGE_WIDTH_CM;
  const safeLengthCm = Number.isFinite(garageLengthCm) ? Math.max(250, garageLengthCm) : DEFAULT_GARAGE_LENGTH_CM;

  const garageWidthMm = Math.round(safeWidthCm * 10);
  const garageLengthMm = Math.round(safeLengthCm * 10);
  const effectiveWidthMm = mirrorsFolded
    ? car.dimensions.width_mm
    : car.dimensions.width_with_mirrors_mm;

  const frontRearMarginMm = garageLengthMm - car.dimensions.length_mm;
  const sideMarginPerSideMm = (garageWidthMm - effectiveWidthMm) / 2;
  const driverDoorClearanceMm = garageWidthMm - car.dimensions.width_mm - RIGHT_WALL_GAP_MM;

  const fitsLength = frontRearMarginMm >= 0;
  const fitsWidth = garageWidthMm >= effectiveWidthMm;

  let status: GarageFitStatus;
  let statusLabel: string;

  if (!fitsLength || !fitsWidth) {
    status = 'no_fit';
    statusLabel = '❌ Garaja Sığmıyor!';
  } else if (frontRearMarginMm < 250 || sideMarginPerSideMm < 150 || driverDoorClearanceMm < 450) {
    status = 'tight';
    statusLabel = '⚠️ Dar (Kapıya Dikkat)';
  } else {
    status = 'comfortable';
    statusLabel = '✅ Rahat Sığar';
  }

  return {
    effectiveWidthMm,
    frontRearMarginMm,
    sideMarginPerSideMm,
    driverDoorClearanceMm,
    fitsLength,
    fitsWidth,
    status,
    statusLabel,
  };
}

/**
 * Computes horizontal X position in Side Overlay view (cars face right: rear at x=0, front at x=length_mm).
 * Anchor region spans [anchorX, anchorX + maxLength].
 */
export function computeSideOverlayX(
  carLengthMm: number,
  maxLengthMm: number,
  anchorX: number,
  alignment: SideAlignment
): number {
  if (alignment === 'rear') {
    return anchorX;
  }
  if (alignment === 'front') {
    return anchorX + (maxLengthMm - carLengthMm);
  }
  return anchorX + (maxLengthMm - carLengthMm) / 2;
}

/**
 * Parses URL search parameters (and optional SEO pathname /karsilastir/<aSlug>-vs-<bSlug>) into validated comparison state.
 */
export function parseUrlState(
  search: string,
  defaultA: string,
  defaultB: string,
  pathname = ''
): {
  aSlug: string;
  bSlug: string;
  view: ViewMode;
} {
  const params = new URLSearchParams(search);
  let pathA: string | null = null;
  let pathB: string | null = null;
  if (pathname) {
    const match = pathname.match(/^\/karsilastir\/([a-z0-9-]+)-vs-([a-z0-9-]+)\/?$/i);
    if (match) {
      pathA = match[1].toLowerCase();
      pathB = match[2].toLowerCase();
    }
  }
  const aSlug = params.get('a') || pathA || defaultA;
  const bSlug = params.get('b') || pathB || defaultB;
  const rawView = params.get('view');
  const view: ViewMode =
    rawView === 'side' || rawView === 'front' || rawView === 'top' ? rawView : 'side';

  return { aSlug, bSlug, view };
}

/**
 * Builds clean query string for URL synchronization.
 */
export function buildUrlSearch(aSlug: string, bSlug: string, view: ViewMode): string {
  const params = new URLSearchParams();
  params.set('a', aSlug);
  params.set('b', bSlug);
  params.set('view', view);
  return `?${params.toString()}`;
}
