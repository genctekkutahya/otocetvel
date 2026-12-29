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
  evaluateRampBreakover,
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
  assert.equal(yerliResults.length, 2);
  assert.ok(yerliResults.some((c) => c.slug === 'togg-t10x'));
  assert.ok(yerliResults.some((c) => c.slug === 'togg-t10f'));

  const dobloResults = filterCars(CARS, 'doblo');
  assert.equal(dobloResults.length, 2);
  assert.ok(dobloResults.some((c) => c.slug === 'ford-tourneo-courier'));
  assert.ok(dobloResults.some((c) => c.slug === 'citroen-berlingo'));

  const berlingoResults = filterCars(CARS, 'citroen berlingo');
  assert.equal(berlingoResults.length, 1);
  assert.equal(berlingoResults[0].slug, 'citroen-berlingo');

  const fastbackResults = filterCars(CARS, 'fastback');
  assert.equal(fastbackResults.length, 3);
  assert.ok(fastbackResults.some((c) => c.slug === 'fiat-fastback'));
  assert.ok(fastbackResults.some((c) => c.slug === 'peugeot-3008'));
  assert.ok(fastbackResults.some((c) => c.slug === 'togg-t10f'));

  const grizzlyResults = filterCars(CARS, 'grizzly');
  assert.equal(grizzlyResults.length, 1);
  assert.equal(grizzlyResults[0].slug, 'fiat-grizzly');

  const clio6Results = filterCars(CARS, 'clio 6');
  assert.equal(clio6Results.length, 1);
  assert.equal(clio6Results[0].slug, 'renault-clio-6');

  assert.equal(filterCars(CARS, 'corolla').length, 2);
  assert.ok(filterCars(CARS, 'corolla').some((c) => c.slug === 'toyota-corolla-sedan'));
  assert.ok(filterCars(CARS, 'corolla').some((c) => c.slug === 'toyota-corolla-cross'));
  assert.equal(filterCars(CARS, 'ford currier')[0].slug, 'ford-tourneo-courier');
  assert.equal(filterCars(CARS, 'model y')[0].slug, 'tesla-model-y');
  assert.equal(filterCars(CARS, 'duster')[0].slug, 'dacia-duster');
  assert.equal(filterCars(CARS, 'golf')[0].slug, 'vw-golf-8');
  assert.equal(filterCars(CARS, 'byd')[0].slug, 'byd-atto-3');
  assert.equal(filterCars(CARS, 'tucson')[0].slug, 'hyundai-tucson');
  assert.equal(filterCars(CARS, 'sportage')[0].slug, 'kia-sportage');
  assert.equal(filterCars(CARS, 'civic')[0].slug, 'honda-civic-sedan');
  assert.equal(filterCars(CARS, 'octavia')[0].slug, 'skoda-octavia');
  assert.equal(filterCars(CARS, 'seal u')[0].slug, 'byd-seal-u');
  assert.equal(filterCars(CARS, 't10f')[0].slug, 'togg-t10f');
  assert.equal(filterCars(CARS, 'renault duster')[0].slug, 'dacia-duster');

  assert.equal(CARS.length, 35);
  assert.equal(filterCars(CARS, '').length, 35);
  assert.equal(filterCars(CARS, 'olmayan-arac').length, 0);

  // Sanity check all 35 catalog vehicles have unique slugs and valid millimeter geometry
  const slugs = new Set(CARS.map((c) => c.slug));
  assert.equal(slugs.size, CARS.length);
  for (const car of CARS) {
    assert.ok(car.dimensions.length_mm > car.dimensions.wheelbase_mm, `Invalid wheelbase on ${car.slug}`);
    assert.ok(
      car.dimensions.width_with_mirrors_mm >= car.dimensions.width_mm,
      `Invalid mirror width on ${car.slug}`
    );
    assert.ok(car.dimensions.height_mm > 1200 && car.dimensions.ground_clearance_mm >= 100);
  }
});

test('evaluateCurbClearance and evaluateRampBreakover classify vehicles accurately', () => {
  assert.equal(evaluateCurbClearance(142).status, 'risk');
  assert.equal(evaluateCurbClearance(150).status, 'borderline');
  assert.equal(evaluateCurbClearance(150).label, 'Sınırda');
  assert.equal(evaluateCurbClearance(192).status, 'comfortable');
  assert.equal(evaluateCurbClearance(192).label, 'Rahat');

  // Low sedan with long wheelbase -> risk (< 12 deg)
  const civicRamp = evaluateRampBreakover(134, 2735);
  assert.equal(civicRamp.status, 'risk');
  assert.ok(civicRamp.angleDeg > 10 && civicRamp.angleDeg < 12);

  // Long wheelbase EV SUV (167 mm, 2890 mm) -> borderline (12..14 deg)
  const modelYRamp = evaluateRampBreakover(167, 2890);
  assert.equal(modelYRamp.status, 'borderline');

  // High ground clearance Duster (209 mm, 2657 mm) -> comfortable (> 14 deg)
  const dusterRamp = evaluateRampBreakover(209, 2657);
  assert.equal(dusterRamp.status, 'comfortable');
  assert.ok(dusterRamp.angleDeg > 17);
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

  // SEO pathname support (/karsilastir/<aSlug>-vs-<bSlug>)
  const seoPath = parseUrlState(
    '',
    DEFAULT_CAR_A_SLUG,
    DEFAULT_CAR_B_SLUG,
    '/karsilastir/togg-t10x-vs-tesla-model-y'
  );
  assert.deepEqual(seoPath, {
    aSlug: 'togg-t10x',
    bSlug: 'tesla-model-y',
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
  const courier = getCarBySlug('ford-tourneo-courier', DEFAULT_CAR_A_SLUG);
  const corolla = getCarBySlug('toyota-corolla-sedan', DEFAULT_CAR_A_SLUG);
  const megane = getCarBySlug('renault-megane-sedan', DEFAULT_CAR_A_SLUG);
  const tesla = getCarBySlug('tesla-model-y', DEFAULT_CAR_A_SLUG);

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
  assert.equal(courier.assets.side, '/cars/ford-tourneo-courier-side.png');
  assert.equal(courier.assets.front, '/cars/ford-tourneo-courier-front.png');
  assert.equal(courier.assets.top, '/cars/ford-tourneo-courier-top.svg');
  assert.equal(corolla.assets.side, '/cars/toyota-corolla-sedan-side.png');
  assert.equal(corolla.assets.front, '/cars/toyota-corolla-sedan-front.png');
  assert.equal(corolla.assets.top, '/cars/toyota-corolla-sedan-top.png');
  assert.equal(megane.assets.side, '/cars/renault-megane-sedan-side.png');
  assert.equal(megane.assets.front, '/cars/renault-megane-sedan-front.png');
  assert.equal(megane.assets.top, '/cars/renault-megane-sedan-top.png');
  assert.equal(tesla.assets.side, '/cars/tesla-model-y-side.png');
  assert.equal(tesla.assets.front, '/cars/tesla-model-y-front.png');
  assert.equal(tesla.assets.top, '/cars/tesla-model-y-top.png');

  const newPngBlueprints = [
    courier.assets.side,
    courier.assets.front,
    corolla.assets.side,
    corolla.assets.front,
    corolla.assets.top,
    megane.assets.side,
    megane.assets.front,
    megane.assets.top,
    tesla.assets.side,
    tesla.assets.front,
    tesla.assets.top,
  ];
  for (const relPng of newPngBlueprints) {
    assert.ok(relPng);
    const fullPath = path.join(process.cwd(), 'public', relPng.replace(/^\//, ''));
    assert.ok(fs.existsSync(fullPath), `Missing new blueprint PNG: ${fullPath}`);
    assert.ok(fs.statSync(fullPath).size > 5000, `New blueprint PNG too small: ${fullPath}`);
  }

  // Verify every asset in public/sw.js CORE_ASSETS exists on disk
  const swSource = fs.readFileSync(path.join(process.cwd(), 'public', 'sw.js'), 'utf8');
  const coreAssetsMatch = swSource.match(/const CORE_ASSETS = \[([\s\S]*?)\];/);
  assert.ok(coreAssetsMatch, 'CORE_ASSETS array not found in public/sw.js');
  const assetEntries = [...coreAssetsMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.ok(assetEntries.length > 0);
  for (const entry of assetEntries) {
    if (entry === '/') continue;
    const fullPath =
      entry === '/index.html'
        ? path.join(process.cwd(), 'index.html')
        : path.join(process.cwd(), 'public', entry.replace(/^\//, ''));
    assert.ok(fs.existsSync(fullPath), `Missing CORE_ASSETS file on disk: ${fullPath}`);
  }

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

  // Verify ALL 35 models have on-disk side, front, and top blueprints with exact mm viewBox on SVGs
  for (const car of CARS) {
    assert.ok(car.assets.side, `Missing side blueprint for ${car.slug}`);
    assert.ok(car.assets.front, `Missing front blueprint for ${car.slug}`);
    assert.ok(car.assets.top, `Missing top blueprint for ${car.slug}`);
    for (const viewKey of ['side', 'front', 'top'] as const) {
      const rel = car.assets[viewKey];
      if (!rel) continue;
      const fullPath = path.join(process.cwd(), 'public', rel.replace(/^\//, ''));
      assert.ok(fs.existsSync(fullPath), `Missing ${viewKey} blueprint for ${car.slug}: ${fullPath}`);
      assert.ok(fs.statSync(fullPath).size > 500, `Too small ${viewKey} blueprint for ${car.slug}`);
      if (rel.endsWith('.svg')) {
        const svgContent = fs.readFileSync(fullPath, 'utf8');
        const expectedVb =
          viewKey === 'side'
            ? `viewBox="0 0 ${car.dimensions.length_mm} ${car.dimensions.height_mm}"`
            : viewKey === 'front'
              ? `viewBox="0 0 ${car.dimensions.width_with_mirrors_mm} ${car.dimensions.height_mm}"`
              : `viewBox="0 0 ${car.dimensions.width_with_mirrors_mm} ${car.dimensions.length_mm}"`;
        assert.ok(
          svgContent.includes(expectedVb),
          `${car.slug} ${viewKey} SVG viewBox mismatch (expected ${expectedVb})`
        );
      }
    }
  }

  // Verify ALL 35 models have a valid real photograph on disk (> 15 KB)
  for (const car of CARS) {
    assert.ok(car.assets.photo, `Missing photo asset for ${car.slug}`);
    const fullPath = path.join(process.cwd(), 'public', car.assets.photo.replace(/^\//, ''));
    assert.ok(fs.existsSync(fullPath), `Missing photo file: ${fullPath}`);
    assert.ok(
      fs.statSync(fullPath).size > 15 * 1024,
      `Photo file too small: ${fullPath}`
    );
  }
});

test('xrayMath clamps scan percentage, converts to vehicle mm, and oscillates smoothly', async () => {
  const {
    clampScanPct,
    computeAutoScanPct,
    scanPctToVehicleMm,
    EGEA_PHOTO_BOUNDS,
    XRAY_VIEWBOX_WIDTH,
  } = await import('./xrayMath.ts');

  assert.equal(clampScanPct(-10), 6);
  assert.equal(clampScanPct(105), 94);
  assert.equal(clampScanPct(50), 50);

  // At vehicle left edge, scanned mm is 0; at right edge, 4532 mm
  const leftEdgePct = (EGEA_PHOTO_BOUNDS.x / XRAY_VIEWBOX_WIDTH) * 100;
  const rightEdgePct = ((EGEA_PHOTO_BOUNDS.x + EGEA_PHOTO_BOUNDS.width) / XRAY_VIEWBOX_WIDTH) * 100;
  assert.equal(scanPctToVehicleMm(leftEdgePct), 0);
  assert.equal(scanPctToVehicleMm(rightEdgePct), 4532);

  // Auto-scan stays cleanly within [12, 88]
  for (const elapsed of [0, 800, 2100, 4200, 6300, 9000]) {
    const pct = computeAutoScanPct(elapsed);
    assert.ok(pct >= 12 && pct <= 88, `Auto scan out of range: ${pct}`);
  }
});

test('analytics pure helpers canonicalize pairs, format Istanbul dates, and hash visitor IDs', async () => {
  const {
    buildComparisonPairKey,
    getIstanbulDateKey,
    hashVisitorId,
  } = await import('../db/analytics.ts');

  const ab = buildComparisonPairKey('togg-t10x', 'fiat-egea-sedan');
  const ba = buildComparisonPairKey('fiat-egea-sedan', 'togg-t10x');
  assert.deepEqual(ab, ba);
  assert.equal(ab.pairKey, 'fiat-egea-sedan|togg-t10x');

  // 2026-05-01T21:30:00Z is 2026-05-02 00:30 in Europe/Istanbul (UTC+3)
  assert.equal(getIstanbulDateKey(new Date('2026-05-01T21:30:00.000Z')), '2026-05-02');

  const hash1 = hashVisitorId('visitor_abc12345');
  const hash2 = hashVisitorId('visitor_abc12345');
  const hash3 = hashVisitorId('visitor_xyz98765');
  assert.equal(hash1, hash2);
  assert.notEqual(hash1, hash3);
  assert.equal(hash1.length, 64);
});

test('SEO assets (Google verification, robots.txt, sitemap.xml) are properly placed and valid', () => {
  const rootVerify = path.join(process.cwd(), 'google499dd8831ab52f89.html');
  const publicVerify = path.join(process.cwd(), 'public', 'google499dd8831ab52f89.html');
  assert.equal(fs.existsSync(rootVerify), false, 'Root google verification file should be removed');
  assert.equal(fs.existsSync(publicVerify), true, 'Public google verification file must exist');
  assert.equal(
    fs.readFileSync(publicVerify, 'utf8'),
    'google-site-verification: google499dd8831ab52f89.html'
  );

  const robotsPath = path.join(process.cwd(), 'public', 'robots.txt');
  assert.equal(fs.existsSync(robotsPath), true, 'public/robots.txt must exist');
  const robots = fs.readFileSync(robotsPath, 'utf8');
  assert.ok(robots.includes('Sitemap: https://otocetvel.vercel.app/sitemap.xml'));

  const sitemapPath = path.join(process.cwd(), 'public', 'sitemap.xml');
  assert.equal(fs.existsSync(sitemapPath), true, 'public/sitemap.xml must exist');
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  assert.ok(sitemap.includes('<loc>https://otocetvel.vercel.app/</loc>'));

  const slugSet = new Set(CARS.map((c) => c.slug));
  const pairMatches = [...sitemap.matchAll(/<loc>https:\/\/otocetvel\.vercel\.app\/karsilastir\/([a-z0-9-]+)-vs-([a-z0-9-]+)<\/loc>/g)];
  assert.ok(pairMatches.length >= 20, 'Sitemap should contain at least 20 comparison URLs');
  for (const match of pairMatches) {
    assert.ok(slugSet.has(match[1]), `Invalid sitemap slug A: ${match[1]}`);
    assert.ok(slugSet.has(match[2]), `Invalid sitemap slug B: ${match[2]}`);
  }
});

