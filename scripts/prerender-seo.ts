import fs from 'node:fs';
import path from 'node:path';
import {
  CARS,
  DEFAULT_CAR_A_SLUG,
  DEFAULT_CAR_B_SLUG,
  getCarBySlug,
} from '../src/data/cars.ts';
import {
  calculateGarageClearance,
  formatCm,
  formatDiffCm,
  formatDiffLiters,
  formatMeters,
} from '../src/utils/calculations.ts';

const SITE_ORIGIN = 'https://otocetvel.vercel.app';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/<\//g, '<\\/');
}

function replaceOrThrow(html: string, pattern: RegExp, replacement: string, label: string): string {
  if (!pattern.test(html)) {
    throw new Error(`prerender-seo: could not locate ${label} in dist/index.html`);
  }
  return html.replace(pattern, () => replacement);
}

function buildHomeBodyHtml(pairs: Array<{ aSlug: string; bSlug: string }>): string {
  const navLinks = pairs
    .map(({ aSlug, bSlug }) => {
      const a = getCarBySlug(aSlug, DEFAULT_CAR_A_SLUG);
      const b = getCarBySlug(bSlug, DEFAULT_CAR_B_SLUG);
      const label = `${a.brand} ${a.model} vs ${b.brand} ${b.model} Boyut Karşılaştırma`;
      return `<li><a href="/karsilastir/${escapeHtml(aSlug)}-vs-${escapeHtml(bSlug)}">${escapeHtml(label)}</a></li>`;
    })
    .join('\n          ');

  const rows = CARS.map((car) => {
    const trunkLabel = car.practical.frunk_liters
      ? `${car.practical.trunk_liters} L (+${car.practical.frunk_liters} L ön bagaj)`
      : `${car.practical.trunk_liters} L`;
    return `<tr>
            <td>${escapeHtml(`${car.brand} ${car.model}`)} (${escapeHtml(car.years)})</td>
            <td>${escapeHtml(car.segment)}</td>
            <td>${escapeHtml(formatCm(car.dimensions.length_mm))}</td>
            <td>${escapeHtml(formatCm(car.dimensions.width_mm))}</td>
            <td>${escapeHtml(formatCm(car.dimensions.width_with_mirrors_mm))}</td>
            <td>${escapeHtml(formatCm(car.dimensions.height_mm))}</td>
            <td>${escapeHtml(formatCm(car.dimensions.ground_clearance_mm))}</td>
            <td>${escapeHtml(trunkLabel)}</td>
            <td>${escapeHtml(formatMeters(car.practical.turning_circle_m))}</td>
          </tr>`;
  }).join('\n          ');

  return `<div class="max-w-6xl mx-auto px-4 py-8 space-y-6 text-[#0F1115]" data-seo-prerender="home">
      <header class="space-y-2 border-b border-[#E4E7EC] pb-4">
        <h1 class="text-2xl font-bold">OtoCetvel — Görsel Araç Boyut, Bagaj ve Garaj Karşılaştırma</h1>
        <p class="text-sm text-[#525866]">Türkiye pazarına özel ${CARS.length} güncel otomobil modelini 1:1 milimetrik teknik çizimlerle üst üste bindirerek uzunluk, genişlik, yükseklik, apartman garajı kapı açılma payı, dönüş çapı ve bagaj valiz kapasitesi açısından kıyaslayın.</p>
      </header>
      <nav aria-label="Popüler Araç Boyut Karşılaştırmaları" class="space-y-2">
        <h2 class="text-lg font-bold">Popüler Araç Karşılaştırmaları</h2>
        <ul class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-sm text-[#0057FF]">
          ${navLinks}
        </ul>
      </nav>
      <section aria-label="Türkiye Ölçü Atlası" class="space-y-2">
        <h2 class="text-lg font-bold">Türkiye Ölçü Atlası — ${CARS.length} Otomobil Teknik Ölçüleri</h2>
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr>
              <th>Araç</th>
              <th>Segment</th>
              <th>Uzunluk</th>
              <th>Genişlik</th>
              <th>Aynalı Genişlik</th>
              <th>Yükseklik</th>
              <th>Yerden Yükseklik</th>
              <th>Bagaj</th>
              <th>Dönüş Çapı</th>
            </tr>
          </thead>
          <tbody>
          ${rows}
          </tbody>
        </table>
      </section>
    </div>`;
}

function buildComparisonPageHtml(
  templateHtml: string,
  aSlug: string,
  bSlug: string,
  allPairs: Array<{ aSlug: string; bSlug: string }>
): string {
  const carA = getCarBySlug(aSlug, DEFAULT_CAR_A_SLUG);
  const carB = getCarBySlug(bSlug, DEFAULT_CAR_B_SLUG);
  const nameA = `${carA.brand} ${carA.model}`;
  const nameB = `${carB.brand} ${carB.model}`;
  const pageUrl = `${SITE_ORIGIN}/karsilastir/${aSlug}-vs-${bSlug}`;

  const lengthDiffMm = carB.dimensions.length_mm - carA.dimensions.length_mm;
  const widthDiffMm = carB.dimensions.width_mm - carA.dimensions.width_mm;
  const mirrorWidthDiffMm =
    carB.dimensions.width_with_mirrors_mm - carA.dimensions.width_with_mirrors_mm;
  const heightDiffMm = carB.dimensions.height_mm - carA.dimensions.height_mm;
  const wbDiffMm = carB.dimensions.wheelbase_mm - carA.dimensions.wheelbase_mm;
  const gcDiffMm = carB.dimensions.ground_clearance_mm - carA.dimensions.ground_clearance_mm;
  const trunkDiffL = carB.practical.trunk_liters - carA.practical.trunk_liters;

  const garA = calculateGarageClearance(carA, 240, 500, false);
  const garB = calculateGarageClearance(carB, 240, 500, false);

  const title = `${nameA} vs ${nameB} Boyut, Bagaj ve Garaj Karşılaştırma — OtoCetvel`;
  const description = `${nameA} (${formatCm(carA.dimensions.length_mm)}, ${carA.practical.trunk_liters} L bagaj) ile ${nameB} (${formatCm(carB.dimensions.length_mm)}, ${carB.practical.trunk_liters} L bagaj) modellerini 1:1 milimetrik ölçekte, apartman garajı ve valiz kapasitesiyle karşılaştırın.`;

  const trunkNoteA = carA.practical.frunk_liters
    ? `${carA.practical.trunk_liters} L arka + ${carA.practical.frunk_liters} L ön bagaj`
    : `${carA.practical.trunk_liters} L`;
  const trunkNoteB = carB.practical.frunk_liters
    ? `${carB.practical.trunk_liters} L arka + ${carB.practical.frunk_liters} L ön bagaj`
    : `${carB.practical.trunk_liters} L`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: title,
        url: pageUrl,
        description,
        inLanguage: 'tr-TR',
        isPartOf: {
          '@type': 'WebSite',
          name: 'OtoCetvel',
          url: `${SITE_ORIGIN}/`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'OtoCetvel Ana Sayfa',
            item: `${SITE_ORIGIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: `${nameA} vs ${nameB}`,
            item: pageUrl,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `${nameA} mi ${nameB} mi daha büyük?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${nameA} ${formatCm(carA.dimensions.length_mm)} uzunluk, ${formatCm(carA.dimensions.width_mm)} genişlik ve ${formatCm(carA.dimensions.height_mm)} yüksekliğe sahiptir. ${nameB} ise ${formatCm(carB.dimensions.length_mm)} uzunluk (${formatDiffCm(lengthDiffMm)}), ${formatCm(carB.dimensions.width_mm)} genişlik (${formatDiffCm(widthDiffMm)}) ve ${formatCm(carB.dimensions.height_mm)} yükseklik (${formatDiffCm(heightDiffMm)}) ölçülerindedir.`,
            },
          },
          {
            '@type': 'Question',
            name: `${nameA} ve ${nameB} bagaj hacmi farkı ne kadar?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${nameA} ${trunkNoteA} (${carA.practical.large_suitcases} büyük + ${carA.practical.cabin_suitcases} kabin valizi), ${nameB} ise ${trunkNoteB} (${carB.practical.large_suitcases} büyük + ${carB.practical.cabin_suitcases} kabin valizi) kapasite sunar. Arka bagaj farkı ${formatDiffLiters(trunkDiffL)} düzeyindedir.`,
            },
          },
          {
            '@type': 'Question',
            name: `${nameA} ve ${nameB} standart 240×500 cm garaja sığar mı?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `240×500 cm standart garajda aynalar açıkken ${nameA} için sürücü kapısı açılma payı ${formatCm(garA.driverDoorClearanceMm)} (${garA.statusLabel}), ${nameB} için ise ${formatCm(garB.driverDoorClearanceMm)} (${garB.statusLabel}) olarak hesaplanır.`,
            },
          },
        ],
      },
    ],
  };

  const relatedLinks = allPairs
    .filter((p) => !(p.aSlug === aSlug && p.bSlug === bSlug))
    .map((p) => {
      const ca = getCarBySlug(p.aSlug, DEFAULT_CAR_A_SLUG);
      const cb = getCarBySlug(p.bSlug, DEFAULT_CAR_B_SLUG);
      return `<li><a href="/karsilastir/${escapeHtml(p.aSlug)}-vs-${escapeHtml(p.bSlug)}">${escapeHtml(`${ca.brand} ${ca.model} vs ${cb.brand} ${cb.model}`)}</a></li>`;
    })
    .join('\n          ');

  const bodyHtml = `<div class="max-w-6xl mx-auto px-4 py-8 space-y-6 text-[#0F1115]" data-seo-prerender="comparison">
      <header class="space-y-2 border-b border-[#E4E7EC] pb-4">
        <p class="text-xs font-mono text-[#0057FF]"><a href="/">OtoCetvel Ana Sayfa</a> / Karşılaştırma</p>
        <h1 class="text-2xl font-bold">${escapeHtml(nameA)} vs ${escapeHtml(nameB)} Boyut, Bagaj ve Garaj Karşılaştırması</h1>
        <p class="text-sm text-[#525866]">${escapeHtml(description)}</p>
      </header>
      <section aria-label="Teknik Ölçü Tablosu">
        <h2 class="text-lg font-bold mb-2">Milimetrik Teknik Ölçü Karşılaştırması</h2>
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr>
              <th>Ölçü</th>
              <th>${escapeHtml(nameA)}</th>
              <th>${escapeHtml(nameB)}</th>
              <th>Fark (B - A)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Uzunluk</td><td>${escapeHtml(formatCm(carA.dimensions.length_mm))}</td><td>${escapeHtml(formatCm(carB.dimensions.length_mm))}</td><td>${escapeHtml(formatDiffCm(lengthDiffMm))}</td></tr>
            <tr><td>Genişlik (Aynasız)</td><td>${escapeHtml(formatCm(carA.dimensions.width_mm))}</td><td>${escapeHtml(formatCm(carB.dimensions.width_mm))}</td><td>${escapeHtml(formatDiffCm(widthDiffMm))}</td></tr>
            <tr><td>Genişlik (Aynalar Dahil)</td><td>${escapeHtml(formatCm(carA.dimensions.width_with_mirrors_mm))}</td><td>${escapeHtml(formatCm(carB.dimensions.width_with_mirrors_mm))}</td><td>${escapeHtml(formatDiffCm(mirrorWidthDiffMm))}</td></tr>
            <tr><td>Yükseklik</td><td>${escapeHtml(formatCm(carA.dimensions.height_mm))}</td><td>${escapeHtml(formatCm(carB.dimensions.height_mm))}</td><td>${escapeHtml(formatDiffCm(heightDiffMm))}</td></tr>
            <tr><td>Aks Mesafesi</td><td>${escapeHtml(formatCm(carA.dimensions.wheelbase_mm))}</td><td>${escapeHtml(formatCm(carB.dimensions.wheelbase_mm))}</td><td>${escapeHtml(formatDiffCm(wbDiffMm))}</td></tr>
            <tr><td>Yerden Yükseklik</td><td>${escapeHtml(formatCm(carA.dimensions.ground_clearance_mm))}</td><td>${escapeHtml(formatCm(carB.dimensions.ground_clearance_mm))}</td><td>${escapeHtml(formatDiffCm(gcDiffMm))}</td></tr>
            <tr><td>Bagaj Hacmi</td><td>${escapeHtml(trunkNoteA)}</td><td>${escapeHtml(trunkNoteB)}</td><td>${escapeHtml(formatDiffLiters(trunkDiffL))}</td></tr>
            <tr><td>Dönüş Çapı</td><td>${escapeHtml(formatMeters(carA.practical.turning_circle_m))}</td><td>${escapeHtml(formatMeters(carB.practical.turning_circle_m))}</td><td>—</td></tr>
          </tbody>
        </table>
      </section>
      <section aria-label="Standart Garaj Özeti" class="space-y-1 text-sm text-[#525866]">
        <h2 class="text-lg font-bold text-[#0F1115]">240×500 cm Standart Garaj &amp; Kapı Payı</h2>
        <p>${escapeHtml(nameA)}: sürücü kapı açılma payı ${escapeHtml(formatCm(garA.driverDoorClearanceMm))} (${escapeHtml(garA.statusLabel)}).</p>
        <p>${escapeHtml(nameB)}: sürücü kapı açılma payı ${escapeHtml(formatCm(garB.driverDoorClearanceMm))} (${escapeHtml(garB.statusLabel)}).</p>
      </section>
      <nav aria-label="Diğer Araç Karşılaştırmaları" class="space-y-2">
        <h2 class="text-lg font-bold">Diğer Popüler Karşılaştırmalar</h2>
        <ul class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-sm text-[#0057FF]">
          ${relatedLinks}
        </ul>
      </nav>
    </div>`;

  let html = templateHtml;
  html = replaceOrThrow(html, /<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`, 'title');
  html = replaceOrThrow(
    html,
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    'meta description'
  );
  html = replaceOrThrow(
    html,
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    `<link rel="canonical" href="${escapeHtml(pageUrl)}" />`,
    'canonical link'
  );
  html = replaceOrThrow(
    html,
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    'og:title'
  );
  html = replaceOrThrow(
    html,
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    'og:description'
  );
  html = replaceOrThrow(
    html,
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    `<meta property="og:url" content="${escapeHtml(pageUrl)}" />`,
    'og:url'
  );
  html = replaceOrThrow(
    html,
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    'twitter:title'
  );
  html = replaceOrThrow(
    html,
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    'twitter:description'
  );
  html = replaceOrThrow(
    html,
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`,
    'JSON-LD script'
  );
  html = replaceOrThrow(
    html,
    /<div\s+id="root"><\/div>/i,
    `<div id="root">${bodyHtml}</div>`,
    'root container'
  );
  return html;
}

function main() {
  const rootDir = process.cwd();
  const distDir = path.join(rootDir, 'dist');
  const distIndexPath = path.join(distDir, 'index.html');
  const sitemapPath = path.join(rootDir, 'public', 'sitemap.xml');

  if (!fs.existsSync(distIndexPath)) {
    throw new Error(`Missing ${distIndexPath}; run vite build first.`);
  }
  if (!fs.existsSync(sitemapPath)) {
    throw new Error(`Missing ${sitemapPath}`);
  }

  const templateHtml = fs.readFileSync(distIndexPath, 'utf8');
  if (!/<div\s+id="root"><\/div>/i.test(templateHtml)) {
    throw new Error('dist/index.html does not contain empty <div id="root"></div>');
  }

  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  const pairs = [
    ...sitemapXml.matchAll(
      /<loc>https:\/\/otocetvel\.vercel\.app\/karsilastir\/([a-z0-9-]+)-vs-([a-z0-9-]+)<\/loc>/g
    ),
  ].map((m) => ({ aSlug: m[1], bSlug: m[2] }));

  if (pairs.length === 0) {
    throw new Error('No /karsilastir/ comparison URLs found in public/sitemap.xml');
  }

  // 1. Pre-render homepage into dist/index.html
  const homeBody = buildHomeBodyHtml(pairs);
  const renderedHome = replaceOrThrow(
    templateHtml,
    /<div\s+id="root"><\/div>/i,
    `<div id="root">${homeBody}</div>`,
    'home root container'
  );
  fs.writeFileSync(distIndexPath, renderedHome, 'utf8');

  // 2. Pre-render each comparison URL into dist/karsilastir/<aSlug>-vs-<bSlug>/index.html
  for (const { aSlug, bSlug } of pairs) {
    const outDir = path.join(distDir, 'karsilastir', `${aSlug}-vs-${bSlug}`);
    fs.mkdirSync(outDir, { recursive: true });
    const html = buildComparisonPageHtml(templateHtml, aSlug, bSlug, pairs);
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }

  console.log(`prerender-seo: generated homepage + ${pairs.length} comparison SEO pages.`);
}

main();
