import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { recommendModels } from '../src/lib/recommendation.mjs';
import { buildPrompts } from '../src/lib/prompt.mjs';

const catalog = JSON.parse(await readFile(new URL('../src/data/source-catalog.json', import.meta.url), 'utf8'));
const editorial = JSON.parse(await readFile(new URL('../content/editorial/models.id.json', import.meta.url), 'utf8'));
const models = catalog.models.map((model) => ({ ...model, editorial: editorial[model.id] }));

test('katalog berisi 132 model unik', () => {
  assert.equal(models.length, 132);
  assert.equal(new Set(models.map((model) => model.id)).size, 132);
});

test('rekomendasi dakwah tidak memilih nada investigatif sebagai pilihan utama', () => {
  const [first] = recommendModels(models, {
    topic: 'dakwah',
    topicText: 'sabar menghadapi ujian',
    goal: 'pengingat',
    audience: 'komunitas',
    tone: 'tenang',
    material: 'kutipan',
    platform: 'shorts',
    duration: 45
  });
  assert.ok(first.model.editorial.topics.includes('dakwah'));
  assert.equal(first.model.editorial.tones.includes('investigatif'), false);
});

test('rekomendasi UMKM menghasilkan tiga model berbeda', () => {
  const results = recommendModels(models, {
    topic: 'umkm',
    topicText: 'promosi jasa cetak undangan untuk pelanggan',
    goal: 'promosi',
    audience: 'pelanggan-umkm',
    tone: 'energik',
    material: 'foto',
    platform: 'shorts',
    duration: 30
  });
  assert.equal(results.length, 3);
  assert.equal(new Set(results.map((item) => item.model.id)).size, 3);
  assert.ok(results[0].score >= results[1].score);
});

test('36 model prioritas sudah editorial tingkat A', () => {
  const priority = models.filter((model) => model.editorial.priorityCandidate);
  assert.equal(priority.length, 36);
  assert.ok(priority.every((model) => model.editorial.qualityTier === 'A'));
  assert.ok(priority.every((model) => model.editorial.sceneStructure.length === 5));
  assert.ok(priority.every((model) => model.editorial.exampleTitles.length === 3));
  assert.ok(priority.every((model) => model.editorial.hooks.length === 3));
});

test('skenario utama menghasilkan rekomendasi tingkat A yang relevan', () => {
  const scenarios = [
    [{ topic: 'keuangan', topicText: 'mengapa cicilan mobil terasa berat dari gaji', goal: 'edukasi', audience: 'umum', tone: 'tenang', material: 'data', platform: 'shorts', duration: 45 }, ['wealth-compounding', 'rich-vs-broke-cashflow', 'receipt-expose-scroll']],
    [{ topic: 'sejarah', topicText: 'sejarah Kerajaan Bone dan perubahan wilayah', goal: 'cerita', audience: 'umum', tone: 'serius', material: 'peta', platform: 'youtube', duration: 90 }, ['oversimplified-history-stage', 'vox-halftone', 'stick-qa-history']],
    [{ topic: 'sains', topicText: 'apa yang terjadi di dekat lubang hitam', goal: 'edukasi', audience: 'umum', tone: 'dramatis', material: 'naskah', platform: 'youtube', duration: 60 }, ['blackhole-glsl', 'kurzgesagt-cosmos']],
    [{ topic: 'produk-aplikasi', topicText: 'peluncuran aplikasi pemesanan undangan digital', goal: 'promosi', audience: 'pelanggan-umkm', tone: 'elegan', material: 'tangkapan-layar', platform: 'shorts', duration: 30 }, ['iphone-spatial-reel', 'before-after-ux-slider', 'pricing-tier-magnet']]
  ];
  for (const [input, expected] of scenarios) {
    const results = recommendModels(models, input);
    assert.ok(expected.includes(results[0].model.id), `${results[0].model.id} tidak termasuk ${expected.join(', ')}`);
    assert.ok(results.every((item) => item.model.editorial.qualityTier === 'A'));
  }
});

test('prompt menyebut slug, topik, rasio, dan larangan mengarang sumber', () => {
  const model = models.find((item) => item.id === 'wealth-compounding');
  const prompts = buildPrompts(model, {
    topicText: 'mengapa cicilan terasa berat',
    platform: 'shorts',
    duration: 45
  });
  assert.match(prompts.quick, /wealth-compounding/);
  assert.match(prompts.quick, /9:16/);
  assert.match(prompts.complete, /Jangan mengarang angka/);
  assert.match(prompts.advanced, /ruang aman/);
});
