import { access, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const catalog = JSON.parse(await readFile(path.join(root, 'src/data/source-catalog.json'), 'utf8'));
const destinationDir = path.join(root, 'public/images/models');
await mkdir(destinationDir, { recursive: true });

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function fetchWithRetry(url, attempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { 'user-agent': 'pituedigital-video-web-build' } });
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${url}`);
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    }
  }
  throw lastError;
}

let downloaded = 0;
let skipped = 0;
let cursor = 0;

async function worker() {
  while (cursor < catalog.models.length) {
    const model = catalog.models[cursor++];
    const destination = path.join(destinationDir, `${model.id}.webp`);
    if (await exists(destination)) {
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
console.log(`Gambar katalog: ${downloaded} diunduh dan dioptimasi, ${skipped} sudah tersedia.`);
