import type { Car, GaragePreset } from '../types/car';

export const CARS: Car[] = [
  {
    id: 'fiat-egea-sedan',
    slug: 'fiat-egea-sedan',
    brand: 'Fiat',
    model: 'Egea Sedan',
    years: '2023-2026',
    bodyType: 'sedan',
    segment: 'C-Sedan',
    searchAliases: ['egea', 'tipo', 'fiat sedan'],
    dimensions: {
      length_mm: 4532,
      width_mm: 1792,
      width_with_mirrors_mm: 2002,
      height_mm: 1497,
      wheelbase_mm: 2636,
      ground_clearance_mm: 150,
    },
    practical: {
      trunk_liters: 520,
      turning_circle_m: 10.9,
      large_suitcases: 3,
      cabin_suitcases: 2,
    },
    assets: {
      side: '/cars/fiat-egea-sedan-side.png',
      front: null,
      top: null,
      photo: '/cars/photos/fiat-egea-sedan.jpg',
    },
  },
  {
    id: 'togg-t10x',
    slug: 'togg-t10x',
    brand: 'Togg',
    model: 'T10X',
    years: '2023-2026',
    bodyType: 'suv',
    segment: 'C-SUV',
    searchAliases: ['togg', 't10x', 'yerli', 'elektrikli suv'],
    dimensions: {
      length_mm: 4599,
      width_mm: 1886,
      width_with_mirrors_mm: 2100,
      height_mm: 1676,
      wheelbase_mm: 2890,
      ground_clearance_mm: 192,
    },
    practical: {
      trunk_liters: 441,
      turning_circle_m: 11.6,
      large_suitcases: 2,
      cabin_suitcases: 2,
    },
    assets: {
      side: '/cars/togg-t10x-side.png',
      front: '/cars/togg-t10x-front.png',
      top: '/cars/togg-t10x-top.png',
      photo: '/cars/photos/togg-t10x.jpg',
    },
  },
  {
    id: 'fiat-fastback',
    slug: 'fiat-fastback',
    brand: 'Fiat',
    model: 'Fastback',
    years: '2026',
    bodyType: 'suv',
    segment: 'C-Fastback SUV',
    searchAliases: ['fastback', 'fiat suv', 'coupe suv', 'yeni fiat', 'mhev'],
    dimensions: {
      length_mm: 4487,
      width_mm: 1781,
      width_with_mirrors_mm: 2019,
      height_mm: 1591,
      wheelbase_mm: 2670,
      ground_clearance_mm: 191,
    },
    practical: {
      trunk_liters: 608,
      turning_circle_m: 10.8,
      large_suitcases: 4,
      cabin_suitcases: 2,
    },
    assets: {
      side: '/cars/fiat-fastback-side.svg',
      front: '/cars/fiat-fastback-front.svg',
      top: null,
      photo: '/cars/photos/fiat-fastback.jpg',
    },
  },
  {
    id: 'fiat-grizzly',
    slug: 'fiat-grizzly',
    brand: 'Fiat',
    model: 'Grizzly',
    years: '2026',
    bodyType: 'suv',
    segment: 'C-SUV',
    searchAliases: ['grizzly', 'fiat suv', 'grande panda', 'yeni fiat', 'aile suv'],
    dimensions: {
      length_mm: 4392,
      width_mm: 1781,
      width_with_mirrors_mm: 2019,
      height_mm: 1589,
      wheelbase_mm: 2670,
      ground_clearance_mm: 191,
    },
    practical: {
      trunk_liters: 545,
      turning_circle_m: 10.8,
      large_suitcases: 3,
      cabin_suitcases: 2,
    },
    assets: {
      side: '/cars/fiat-grizzly-side.svg',
      front: '/cars/fiat-grizzly-front.svg',
      top: null,
      photo: '/cars/photos/fiat-grizzly.jpg',
    },
  },
  {
    id: 'renault-clio-5',
    slug: 'renault-clio-5',
    brand: 'Renault',
    model: 'Clio V',
    years: '2023-2025',
    bodyType: 'hatchback',
    segment: 'B-Hatchback',
    searchAliases: ['clio', 'clio 5', 'renault hb'],
    dimensions: {
      length_mm: 4053,
      width_mm: 1728,
      width_with_mirrors_mm: 1988,
      height_mm: 1439,
      wheelbase_mm: 2583,
      ground_clearance_mm: 142,
    },
    practical: {
      trunk_liters: 391,
      turning_circle_m: 10.4,
      large_suitcases: 1,
      cabin_suitcases: 2,
    },
    assets: {
      side: null,
      front: null,
      top: null,
      photo: null,
    },
  },
  {
    id: 'ford-tourneo-courier',
    slug: 'ford-tourneo-courier',
    brand: 'Ford',
    model: 'Tourneo Courier',
    years: '2024-2026',
    bodyType: 'mpv',
    segment: 'Hafif Ticari / MPV',
    searchAliases: ['courier', 'ford ticari', 'doblo rakibi', 'mpv'],
    dimensions: {
      length_mm: 4337,
      width_mm: 1800,
      width_with_mirrors_mm: 2076,
      height_mm: 1817,
      wheelbase_mm: 2692,
      ground_clearance_mm: 170,
    },
    practical: {
      trunk_liters: 570,
      turning_circle_m: 10.7,
      large_suitcases: 4,
      cabin_suitcases: 2,
    },
    assets: {
      side: null,
      front: null,
      top: null,
      photo: null,
    },
  },
];

export const DEFAULT_CAR_A_SLUG = 'fiat-egea-sedan';
export const DEFAULT_CAR_B_SLUG = 'togg-t10x';

export const GARAGE_PRESETS: GaragePreset[] = [
  {
    id: 'dar-apartman',
    label: 'Dar Apartman (230×480)',
    widthCm: 230,
    lengthCm: 480,
  },
  {
    id: 'standart-ispark',
    label: 'Standart İSPARK/AVM (240×500)',
    widthCm: 240,
    lengthCm: 500,
  },
  {
    id: 'genis-garaj',
    label: 'Geniş Garaj (270×550)',
    widthCm: 270,
    lengthCm: 550,
  },
];

export function getCarBySlug(slug: string | null | undefined, fallbackSlug: string): Car {
  if (slug) {
    const found = CARS.find((c) => c.slug === slug);
    if (found) return found;
  }
  return CARS.find((c) => c.slug === fallbackSlug) ?? CARS[0];
}
