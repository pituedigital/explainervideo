import { createHash } from 'node:crypto';
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const repo = 'Romil-Amali/explainer-video';
const forceImages = process.argv.includes('--force-images');
const requestedCommit = process.env.SOURCE_COMMIT || process.argv.find((arg) => /^[0-9a-f]{40}$/i.test(arg));

async function fetchWithRetry(url, attempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { 'user-agent': 'pituedigital-video-web-sync' } });
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${url}`);
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    }
  }
  throw lastError;
}

async function fetchJson(url) {
  return (await fetchWithRetry(url)).json();
}

async function fetchText(url) {
  return (await fetchWithRetry(url)).text();
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

const commit = requestedCommit || (await fetchJson(`https://api.github.com/repos/${repo}/commits/main`)).sha;
const rawBase = `https://raw.githubusercontent.com/${repo}/${commit}`;
const galleryText = await fetchText(`${rawBase}/docs/styles-data.js`);
const gallery = JSON.parse(galleryText.slice(galleryText.indexOf('{'), galleryText.lastIndexOf('}') + 1));

const collections = gallery.stations.map((station) => ({
  id: station.id,
  titleEn: station.titleEn,
  titleZh: station.titleZh,
  modelIds: station.styles.map((style) => style.id)
}));

const models = gallery.styles.map((style) => ({
  id: style.id,
  collectionId: style.station,
  order: style.order,
  titleEn: style.titleEn,
  titleZh: style.titleZh,
  taglineEn: style.taglineEn,
  demoTitleEn: style.demoTitleEn,
  bestForEn: style.bestForEn,
  palette: style.palette,
  bgm: style.bgm,
  duration: style.duration,
  fps: style.fps || 30,
  supports: style.supports,
  tech: style.tech,
  featured: Boolean(style.featured),
  featuredRank: style.featuredRank || null,
  benchmarkChannel: style.benchmarkChannel || null,
  darkHorses: style.darkHorses || [],
  image: `/images/models/${style.id}.webp`,
  source: {
    styleJson: `https://github.com/${repo}/blob/${commit}/styles/${style.id}/style.json`,
    styleGuide: `https://github.com/${repo}/blob/${commit}/styles/${style.id}/STYLE.md`,
    demo: `https://github.com/${repo}/blob/${commit}/styles/${style.id}/demo/index.html`,
    card: `${rawBase}/docs/cards/${style.id}.webp`
  }
}));

const guides = Object.fromEntries(gallery.styles.map((style) => [style.id, style.styleMd || '']));
const catalog = { collections, models };
const catalogJson = `${JSON.stringify(catalog, null, 2)}\n`;
const hash = createHash('sha256').update(catalogJson).digest('hex');

await mkdir(path.join(root, 'src/data'), { recursive: true });
await mkdir(path.join(root, 'content/source'), { recursive: true });
await mkdir(path.join(root, 'public/images/models'), { recursive: true });
await writeFile(path.join(root, 'src/data/source-catalog.json'), catalogJson);
await writeFile(path.join(root, 'content/source/style-guides.json'), `${JSON.stringify(guides, null, 2)}\n`);
await writeFile(
  path.join(root, 'src/data/source-lock.json'),
  `${JSON.stringify({
    repository: `https://github.com/${repo}`,
    commit,
    syncedAt: new Date().toISOString(),
    modelCount: models.length,
    collectionCount: collections.length,
    catalogSha256: hash
  }, null, 2)}\n`
);

let downloaded = 0;
let skipped = 0;
let cursor = 0;
async function worker() {
  while (cursor < models.length) {
    const model = models[cursor++];
    const destination = path.join(root, 'public/images/models', `${model.id}.webp`);
    if (!forceImages && await exists(destination)) {
      skipped += 1;
      continue;
    }
    const response = await fetchWithRetry(model.source.card);
    const input = Buffer.from(await response.arrayBuffer());
    await sharp(input)
      .resize({ width: 960, withoutEnlargement: true })
      .webp({ quality: 72, effort: 5 })
      .toFile(destination);
    downloaded += 1;
  }
}

await Promise.all(Array.from({ length: 4 }, () => worker()));
console.log(`Sumber ${commit}`);
console.log(`${models.length} model, ${collections.length} koleksi`);
console.log(`Gambar dioptimasi: ${downloaded}; dilewati karena sudah ada: ${skipped}`);
