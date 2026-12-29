/**
 * Pure coordinate & scan-line calculation helpers for the OtoCetvel X-Ray intro showcase.
 * Keeps pixel-to-millimeter mapping deterministic and testable.
 */

export const XRAY_VIEWBOX_WIDTH = 960;
export const XRAY_VIEWBOX_HEIGHT = 540;

/**
 * Exact Fiat Egea Sedan car bounds inside the horizontally-flipped 960x540 studio photo
 * (rear bumper at x=89, front bumper at x=875, roof peak at y=128, tire contact at y=396).
 */
export const EGEA_PHOTO_BOUNDS = {
  x: 89,
  y: 128,
  width: 786,
  height: 268,
  groundY: 396,
  lengthMm: 4532,
  heightMm: 1497,
  wheelbaseMm: 2636,
  groundClearanceMm: 150,
} as const;

/**
 * Clamps a scan percentage into safe visible bounds [6, 94].
 */
export function clampScanPct(pct: number): number {
  if (!Number.isFinite(pct)) return 52;
  return Math.min(94, Math.max(6, pct));
}

/**
 * Converts a scan percentage (0..100 across the 960px SVG viewport) into
 * the corresponding vehicle millimeter position along the Fiat Egea's 4532 mm length.
 */
export function scanPctToVehicleMm(scanPct: number): number {
  const clampedPct = clampScanPct(scanPct);
  const scanX = (clampedPct / 100) * XRAY_VIEWBOX_WIDTH;
  const rel = (scanX - EGEA_PHOTO_BOUNDS.x) / EGEA_PHOTO_BOUNDS.width;
  const clampedRel = Math.min(1, Math.max(0, rel));
  return Math.round(clampedRel * EGEA_PHOTO_BOUNDS.lengthMm);
}

/**
 * Computes smooth eased auto-scan percentage (between 14% and 86%) for a given elapsed time in ms.
 */
export function computeAutoScanPct(elapsedMs: number, cycleMs = 5600): number {
  const phase = ((elapsedMs % cycleMs) / cycleMs) * Math.PI * 2;
  // Start near left (~16%), sweep smoothly to right (~84%), pause slightly at peaks via cosine
  const normalized = (1 - Math.cos(phase)) / 2;
  return Number((14 + normalized * 72).toFixed(2));
}
