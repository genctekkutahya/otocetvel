import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CARS, DEFAULT_CAR_A_SLUG, DEFAULT_CAR_B_SLUG, getCarBySlug } from '../data/cars';
import {
  buildUrlSearch,
  calculateGarageClearance,
  computeSideOverlayX,
  evaluateCurbClearance,
  filterCars,
  formatCm,
  formatDiffCm,
  formatDiffLiters,
  formatDiffMeters,
  formatMeters,
  parseUrlState,
} from './calculations';

test('formatters output idiomatic Turkish decimal comma values', () => {
  assert.equal(formatCm(4532), '453,2 cm');
  assert.equal(formatCm(150), '15,0 cm');
  assert.equal(formatDiffCm(67), '+6,7 cm');
  assert.equal(formatDiffCm(-479), '-47,9 cm');
  assert.equal(formatDiffCm(0), '0,0 cm');
  assert.equal(formatMeters(10.9), '10,9 m');
  assert.equal(formatDiffMeters(0.7), '+0,7 m');
  assert.equal(formatDiffLiters(-79), '-79 L');
  assert.equal(formatDiffLiters(50), '+50 L');
});

test('filterCars searches brand, model, segment, and Turkish aliases', () => {
  const tipoResults = filterCars(CARS, 'tipo');
  assert.equal(tipoResults.length, 1);
  assert.equal(tipoResults[0].slug, 'fiat-egea-sedan');

  const yerliResults = filterCars(CARS, 'YERLİ');
  assert.equal(yerliResults.length, 1);
  assert.equal(yerliResults[0].slug, 'togg-t10x');

  const dobloResults = filterCars(CARS, 'doblo');
  assert.equal(dobloResults.length, 2);
  assert.ok(dobloResults.some((c) => c.slug === 'ford-tourneo-courier'));
  assert.ok(dobloResults.some((c) => c.slug === 'citroen-berlingo'));

  const berlingoResults = filterCars(CARS, 'citroen berlingo');
  assert.equal(berlingoResults.length, 1);
  assert.equal(berlingoResults[0].slug, 'citroen-berlingo');

  const fastbackResults = filterCars(CARS, 'fastback');
  assert.equal(fastbackResults.length, 1);
  assert.equal(fastbackResults[0].slug, 'fiat-fastback');

  const grizzlyResults = filterCars(CARS, 'grizzly');
  assert.equal(grizzlyResults.length, 1);
  assert.equal(grizzlyResults[0].slug, 'fiat-grizzly');

  const clio6Results = filterCars(CARS, 'clio 6');
  assert.equal(clio6Results.length, 1);
  assert.equal(clio6Results[0].slug, 'renault-clio-6');

  assert.equal(filterCars(CARS, '').length, 8);
  assert.equal(filterCars(CARS, 'olmayan-arac').length, 0);
});

test('evaluateCurbClearance classifies vehicles against 150 mm curb', () => {
  assert.equal(evaluateCurbClearance(142).status, 'risk');
  assert.equal(evaluateCurbClearance(150).status, 'borderline');
  assert.equal(evaluateCurbClearance(150).label, 'Sınırda');
  assert.equal(evaluateCurbClearance(192).status, 'comfortable');
  assert.equal(evaluateCurbClearance(192).label, 'Rahat');
});

test('calculateGarageClearance computes exact millimeter margins and statuses', () => {
  const egea = getCarBySlug('fiat-egea-sedan', DEFAULT_CAR_A_SLUG);
  const togg = getCarBySlug('togg-t10x', DEFAULT_CAR_B_SLUG);

  // Standard 240x500 garage with open mirrors
  const egeaStd = calculateGarageClearance(egea, 240, 500, false);
  assert.equal(egeaStd.effectiveWidthMm, 2002);
  assert.equal(egeaStd.frontRearMarginMm, 468);
  assert.equal(egeaStd.sideMarginPerSideMm, 199);
  // 2400 - 1792 - 150 = 458 mm
  assert.equal(egeaStd.driverDoorClearanceMm, 458);
  assert.equal(egeaStd.status, 'comfortable');

  // Togg in standard 240x500 with open mirrors: door clearance = 2400 - 1886 - 150 = 364 mm (< 450 -> tight)
  const toggStd = calculateGarageClearance(togg, 240, 500, false);
  assert.equal(toggStd.effectiveWidthMm, 2100);
  assert.equal(toggStd.frontRearMarginMm, 401);
  assert.equal(toggStd.sideMarginPerSideMm, 150);
  assert.equal(toggStd.driverDoorClearanceMm, 364);
  assert.equal(toggStd.status, 'tight');

  // Folded mirrors switches effective width to body width_mm
  const toggFolded = calculateGarageClearance(togg, 240, 500, true);
  assert.equal(toggFolded.effectiveWidthMm, 1886);
  assert.equal(toggFolded.sideMarginPerSideMm, 257);

  // Tiny garage -> no_fit
  const toggNoFit = calculateGarageClearance(togg, 205, 450, false);
  assert.equal(toggNoFit.fitsWidth, false);
  assert.equal(toggNoFit.fitsLength, false);
  assert.equal(toggNoFit.status, 'no_fit');
  assert.equal(toggNoFit.statusLabel, '❌ Garaja Sığmıyor!');
});

test('computeSideOverlayX aligns front, center, and rear bumpers accurately in mm', () => {
  // Egea (4532) vs Togg (4599), anchorX = 1000
  assert.equal(computeSideOverlayX(4532, 4599, 1000, 'rear'), 1000);
  assert.equal(computeSideOverlayX(4532, 4599, 1000, 'front'), 1067);
  assert.equal(computeSideOverlayX(4532, 4599, 1000, 'center'), 1033.5);
});

test('URL state parse and build round-trips cleanly', () => {
  const search = buildUrlSearch('renault-clio-5', 'ford-tourneo-courier', 'top');
  assert.equal(search, '?a=renault-clio-5&b=ford-tourneo-courier&view=top');

  const parsed = parseUrlState(search, DEFAULT_CAR_A_SLUG, DEFAULT_CAR_B_SLUG);
  assert.deepEqual(parsed, {
    aSlug: 'renault-clio-5',
    bSlug: 'ford-tourneo-courier',
    view: 'top',
  });

  const fallback = parseUrlState('?view=invalid', DEFAULT_CAR_A_SLUG, DEFAULT_CAR_B_SLUG);
  assert.deepEqual(fallback, {
    aSlug: DEFAULT_CAR_A_SLUG,
    bSlug: DEFAULT_CAR_B_SLUG,
    view: 'side',
  });
});

test('togg and fiat models register valid blueprint SVGs/PNGs and real photos on disk', () => {
  const togg = getCarBySlug('togg-t10x', DEFAULT_CAR_B_SLUG);
  const egea = getCarBySlug('fiat-egea-sedan', DEFAULT_CAR_A_SLUG);
  const fastback = getCarBySlug('fiat-fastback', DEFAULT_CAR_A_SLUG);
  const grizzly = getCarBySlug('fiat-grizzly', DEFAULT_CAR_A_SLUG);
  const clio = getCarBySlug('renault-clio-5', DEFAULT_CAR_A_SLUG);
  const clio6 = getCarBySlug('renault-clio-6', DEFAULT_CAR_A_SLUG);
  const berlingo = getCarBySlug('citroen-berlingo', DEFAULT_CAR_A_SLUG);

  assert.equal(egea.assets.side, '/cars/fiat-egea-sedan-side.png');
  assert.equal(togg.assets.side, '/cars/togg-t10x-side.png');
  assert.equal(togg.assets.front, '/cars/togg-t10x-front.png');
  assert.equal(togg.assets.top, '/cars/togg-t10x-top.png');
  assert.equal(fastback.assets.side, '/cars/fiat-fastback-side.svg');
  assert.equal(fastback.assets.front, '/cars/fiat-fastback-front.svg');
  assert.equal(grizzly.assets.side, '/cars/fiat-grizzly-side.svg');
  assert.equal(grizzly.assets.front, '/cars/fiat-grizzly-front.svg');
  assert.equal(clio.assets.side, '/cars/renault-clio-5-side.png');
  assert.equal(clio.assets.front, '/cars/renault-clio-5-front.png');
  assert.equal(clio6.assets.side, '/cars/renault-clio-6-side.png');
  assert.equal(clio6.assets.front, '/cars/renault-clio-6-front.png');
  assert.equal(berlingo.assets.side, '/cars/citroen-berlingo-side.png');
  assert.equal(berlingo.assets.front, '/cars/citroen-berlingo-front.png');

  const blueprintAssets = [
    egea.assets.side,
    togg.assets.side,
    togg.assets.front,
    togg.assets.top,
    fastback.assets.side,
    fastback.assets.front,
    grizzly.assets.side,
    grizzly.assets.front,
    clio.assets.side,
    clio.assets.front,
    clio6.assets.side,
    clio6.assets.front,
    berlingo.assets.side,
    berlingo.assets.front,
  ];
  for (const relAsset of blueprintAssets) {
    assert.ok(relAsset);
    const fullPath = path.join(process.cwd(), 'public', relAsset.replace(/^\//, ''));
    assert.ok(fs.existsSync(fullPath), `Missing blueprint file: ${fullPath}`);
    assert.ok(fs.statSync(fullPath).size > 500, `Blueprint file too small: ${fullPath}`);
  }

  const photoAssets = [
    togg.assets.photo,
    egea.assets.photo,
    fastback.assets.photo,
    grizzly.assets.photo,
    clio.assets.photo,
    clio6.assets.photo,
    berlingo.assets.photo,
  ];
  for (const relPhoto of photoAssets) {
    assert.ok(relPhoto);
    const fullPath = path.join(process.cwd(), 'public', relPhoto.replace(/^\//, ''));
    assert.ok(fs.existsSync(fullPath), `Missing photo file: ${fullPath}`);
    assert.ok(
      fs.statSync(fullPath).size > 15 * 1024,
      `Photo file too small: ${fullPath}`
    );
  }
});
