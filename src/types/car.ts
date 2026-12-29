export type BodyType = 'sedan' | 'suv' | 'hatchback' | 'mpv';

export type ViewMode = 'side' | 'front' | 'top';

export type LayoutMode = 'overlay' | 'side-by-side';

export type SideAlignment = 'front' | 'center' | 'rear';

export type TopVehicle = 'a' | 'b';

export type GarageFitStatus = 'comfortable' | 'tight' | 'no_fit';

export type CurbStatus = 'risk' | 'borderline' | 'comfortable';

export interface CarDimensions {
  length_mm: number;
  width_mm: number;
  width_with_mirrors_mm: number;
  height_mm: number;
  wheelbase_mm: number;
  ground_clearance_mm: number;
}

export interface CarPractical {
  trunk_liters: number;
  turning_circle_m: number;
  large_suitcases: number;
  cabin_suitcases: number;
  frunk_liters?: number;
  trunk_note?: string;
}

export interface CarAssets {
  side: string | null;
  front: string | null;
  top: string | null;
  photo: string | null;
}

export interface Car {
  id: string;
  slug: string;
  brand: string;
  model: string;
  years: string;
  bodyType: BodyType;
  segment: string;
  searchAliases: string[];
  dimensions: CarDimensions;
  practical: CarPractical;
  assets: CarAssets;
}

export interface GaragePreset {
  id: string;
  label: string;
  widthCm: number;
  lengthCm: number;
}

export interface GarageClearanceResult {
  effectiveWidthMm: number;
  frontRearMarginMm: number;
  sideMarginPerSideMm: number;
  driverDoorClearanceMm: number;
  fitsLength: boolean;
  fitsWidth: boolean;
  status: GarageFitStatus;
  statusLabel: string;
}

export interface CurbEvaluation {
  status: CurbStatus;
  label: string;
  deltaMm: number;
}

export interface RampBreakoverEvaluation {
  angleDeg: number;
  status: CurbStatus;
  label: string;
}
