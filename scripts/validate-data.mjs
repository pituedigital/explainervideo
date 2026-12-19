import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const catalog = JSON.parse(await readFile(path.join(root, 'src/data/source-catalog.json'), 'utf8'));
const taxonomy = JSON.parse(await readFile(path.join(root, 'src/data/taxonomy.json'), 'utf8'));
const editorial = JSON.parse(await readFile(path.join(root, 'content/editorial/models.id.json'), 'utf8'));
const lock = JSON.parse(await readFile(path.join(root, 'src/data/source-lock.json'), 'utf8'));

const errors = [];
const warnings = [];
const ids = new Set();

if (catalog.models.length !== 132) errors.push(`Jumlah model ${catalog.models.length}, seharusnya 132.`);
if (catalog.collections.length !== 8) errors.push(`Jumlah koleksi ${catalog.collections.length}, seharusnya 8.`);
if (lock.modelCount !== catalog.models.length) errors.push('Jumlah model pada source-lock tidak sama dengan katalog.');

const allowed = {
  topics: new Set(Object.keys(taxonomy.topics)),
  goals: new Set(Object.keys(taxonomy.goals)),
  audiences: new Set(Object.keys(taxonomy.audiences)),
  tones: new Set(Object.keys(taxonomy.tones)),
  materials: new Set(Object.keys(taxonomy.materials)),
  visualForms: new Set(Object.keys(taxonomy.visualForms))
};

let imageBytes = 0;
for (const model of catalog.models) {
  if (ids.has(model.id)) errors.push(`Slug ganda: ${model.id}`);
  ids.add(model.id);
  if (!taxonomy.collections[model.collectionId]) errors.push(`Koleksi tidak dikenal untuk ${model.id}: ${model.collectionId}`);
  if (!model.supports.includes('16:9') || !model.supports.includes('9:16')) errors.push(`Rasio tidak lengkap: ${model.id}`);

  const item = editorial[model.id];
  if (!item) {
    errors.push(`Editorial Indonesia belum ada: ${model.id}`);
    continue;
  }
  for (const field of ['titleId', 'summaryId', 'difficulty', 'dataNeed', 'storyNeed', 'qualityTier', 'editorialStatus']) {
    if (!item[field]) errors.push(`${model.id}: ${field} kosong.`);
  }
  for (const [field, values] of Object.entries(allowed)) {
    if (!Array.isArray(item[field]) || item[field].length === 0) errors.push(`${model.id}: ${field} kosong.`);
    for (const value of item[field] || []) {
      if (!values.has(value)) errors.push(`${model.id}: ${field} tidak dikenal: ${value}`);
    }
  }
  for (const [score, value] of Object.entries(item.scores || {})) {
    if (!Number.isInteger(value) || value < 0 || value > 5) errors.push(`${model.id}: skor ${score} tidak valid.`);
  }
  if (item.qualityTier === 'A') {
    if (item.editorialStatus !== 'disunting') errors.push(`${model.id}: tingkat A harus berstatus disunting.`);
    if (item.titleId === model.titleEn) errors.push(`${model.id}: nama Indonesia tingkat A masih sama dengan nama sumber.`);
    const requiredArrays = {
      bestForId: 3,
      notForId: 2,
      keywordsId: 12,
      sceneStructure: 5,
      exampleTitles: 3,
      hooks: 3
    };
    for (const [field, minimum] of Object.entries(requiredArrays)) {
      if (!Array.isArray(item[field]) || item[field].length < minimum || item[field].some((value) => !String(value).trim())) {
        errors.push(`${model.id}: ${field} tingkat A belum lengkap.`);
      }
    }
    if (!item.promptExample?.includes(model.id)) errors.push(`${model.id}: promptExample tingkat A harus menyebut slug model.`);
  }

  try {
    const image = await stat(path.join(root, 'public', model.image));
    imageBytes += image.size;
    if (image.size > 350_000) warnings.push(`${model.id}: gambar ${(image.size / 1024).toFixed(0)} KB, di atas sasaran 350 KB.`);
  } catch {
    errors.push(`Gambar belum ada: ${model.image}`);
  }
}

for (const id of Object.keys(editorial)) {
  if (!ids.has(id)) errors.push(`Editorial untuk model yang tidak ada di katalog: ${id}`);
}

const tiers = Object.values(editorial).reduce((acc, item) => {
  acc[item.qualityTier] = (acc[item.qualityTier] || 0) + 1;
  return acc;
}, {});
const priority = Object.values(editorial).filter((item) => item.priorityCandidate).length;

console.log(`Model: ${catalog.models.length}`);
console.log(`Koleksi: ${catalog.collections.length}`);
console.log(`Mutu editorial: ${JSON.stringify(tiers)}`);
console.log(`Kandidat prioritas: ${priority}`);
console.log(`Total gambar katalog: ${(imageBytes / 1024 / 1024).toFixed(2)} MB`);
for (const warning of warnings) console.warn(`Peringatan: ${warning}`);

if (errors.length) {
  console.error(`\nValidasi gagal (${errors.length}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log('Validasi data berhasil.');
