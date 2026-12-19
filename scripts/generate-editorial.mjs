import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const catalog = JSON.parse(await readFile(path.join(root, 'src/data/source-catalog.json'), 'utf8'));
const taxonomy = JSON.parse(await readFile(path.join(root, 'src/data/taxonomy.json'), 'utf8'));
const outputPath = path.join(root, 'content/editorial/models.id.json');

let existing = {};
try {
  existing = JSON.parse(await readFile(outputPath, 'utf8'));
} catch {}

const priorityIds = new Set([
  'before-after-ux-slider', 'pricing-tier-magnet', 'iphone-spatial-reel', 'product-hunt-teaser',
  'quote-highlighter-reel', 'quiz-countdown-hook', 'receipt-expose-scroll', 'day30-challenge-tracker',
  'infographics-flat-motion', 'ai-automation-pipeline', 'old-vs-new-workflow', 'prompt-to-profit-loop',
  'side-hustle-scoreboard', 'api-cost-showdown', 'tool-stack-blueprint', 'vox-halftone',
  'ponzi-pyramid-collapse', 'lemmino-noir-dossier', 'wealth-compounding', 'rich-vs-broke-cashflow',
  'inflation-basket-shrink', 'billion-dark-cinema', 'oversimplified-history-stage', 'kurzgesagt-cosmos',
  'clean-vector-explainer', 'wealth-scale-skyscraper', 'dopamine-brain-spike', 'blackhole-glsl',
  'machine-cutaway-3d', 'domino-chain-3d', 'pareto-80-20-lever', 'mindset-minimal-ink',
  'stick-qa-history', 'teded-editorial-cutout', 'sports-telestrator', 'casually-minimal-doodle'
]);

const stationDefaults = {
  '01-product-launch': {
    topics: ['produk-aplikasi', 'umkm', 'teknologi-ai'],
    goals: ['promosi', 'penjualan', 'kepercayaan'],
    audiences: ['pelanggan-umkm', 'profesional', 'penggemar-teknologi'],
    tones: ['elegan', 'energik'],
    materials: ['tangkapan-layar', 'foto', 'data'],
    visualForms: ['antarmuka', 'diagram'],
    difficulty: 'sedang', dataNeed: 'sedang', storyNeed: 'rendah',
    scores: { productFit: 5, educationFit: 3, retentionFit: 4, emotionFit: 3, trustFit: 4, indonesiaFit: 4 }
  },
  '02-viral-shorts': {
    topics: ['motivasi', 'pendidikan', 'keuangan', 'umkm'],
    goals: ['retensi', 'edukasi', 'pengingat'],
    audiences: ['umum', 'pemula', 'pelajar'],
    tones: ['energik', 'santai'],
    materials: ['ide', 'naskah', 'data', 'kutipan'],
    visualForms: ['tipografi', 'grafik', 'tokoh'],
    difficulty: 'mudah', dataNeed: 'rendah', storyNeed: 'rendah',
    scores: { productFit: 3, educationFit: 4, retentionFit: 5, emotionFit: 4, trustFit: 3, indonesiaFit: 5 }
  },
  '03-ai-tech': {
    topics: ['teknologi-ai', 'produk-aplikasi', 'pendidikan'],
    goals: ['edukasi', 'data', 'perbandingan', 'kepercayaan'],
    audiences: ['penggemar-teknologi', 'profesional', 'pemula'],
    tones: ['serius', 'energik'],
    materials: ['data', 'tangkapan-layar', 'naskah'],
    visualForms: ['diagram', 'grafik', 'antarmuka', 'potongan-3d'],
    difficulty: 'sedang', dataNeed: 'sedang', storyNeed: 'rendah',
    scores: { productFit: 4, educationFit: 5, retentionFit: 4, emotionFit: 2, trustFit: 4, indonesiaFit: 4 }
  },
  '04-documentary': {
    topics: ['kriminal-misteri', 'sejarah', 'keuangan'],
    goals: ['cerita', 'kepercayaan', 'retensi'],
    audiences: ['umum', 'profesional'],
    tones: ['investigatif', 'dramatis', 'serius'],
    materials: ['kronologi', 'peta', 'foto', 'data'],
    visualForms: ['dokumen', 'linimasa', 'peta'],
    difficulty: 'lanjut', dataNeed: 'tinggi', storyNeed: 'tinggi',
    scores: { productFit: 1, educationFit: 4, retentionFit: 5, emotionFit: 5, trustFit: 4, indonesiaFit: 3 }
  },
  '05-finance-maps': {
    topics: ['keuangan', 'sejarah', 'properti-kota', 'umkm'],
    goals: ['data', 'edukasi', 'perbandingan', 'cerita'],
    audiences: ['umum', 'profesional', 'pelanggan-umkm'],
    tones: ['serius', 'tenang'],
    materials: ['data', 'peta', 'kronologi', 'perbandingan'],
    visualForms: ['peta', 'grafik', 'linimasa', 'perbandingan-skala'],
    difficulty: 'sedang', dataNeed: 'tinggi', storyNeed: 'sedang',
    scores: { productFit: 3, educationFit: 5, retentionFit: 4, emotionFit: 3, trustFit: 5, indonesiaFit: 4 }
  },
  '06-science-3d': {
    topics: ['sains', 'kesehatan', 'pendidikan', 'otomotif'],
    goals: ['edukasi', 'data', 'retensi'],
    audiences: ['umum', 'pelajar', 'pemula'],
    tones: ['tenang', 'serius', 'dramatis'],
    materials: ['naskah', 'data', 'foto'],
    visualForms: ['potongan-3d', 'diagram', 'perbandingan-skala'],
    difficulty: 'sedang', dataNeed: 'sedang', storyNeed: 'rendah',
    scores: { productFit: 2, educationFit: 5, retentionFit: 4, emotionFit: 3, trustFit: 5, indonesiaFit: 4 }
  },
  '07-courses-books': {
    topics: ['motivasi', 'dakwah', 'pendidikan', 'sejarah'],
    goals: ['pengingat', 'edukasi', 'cerita'],
    audiences: ['umum', 'komunitas', 'pelajar'],
    tones: ['tenang', 'santai'],
    materials: ['ide', 'naskah', 'kutipan'],
    visualForms: ['tokoh', 'tipografi', 'diagram'],
    difficulty: 'mudah', dataNeed: 'rendah', storyNeed: 'sedang',
    scores: { productFit: 2, educationFit: 5, retentionFit: 4, emotionFit: 5, trustFit: 4, indonesiaFit: 5 }
  },
  '08-creative-brand': {
    topics: ['produk-aplikasi', 'motivasi', 'olahraga', 'sains'],
    goals: ['promosi', 'retensi', 'cerita', 'kepercayaan'],
    audiences: ['umum', 'profesional'],
    tones: ['elegan', 'dramatis', 'energik'],
    materials: ['foto', 'naskah', 'data'],
    visualForms: ['tipografi', 'tokoh', 'diagram'],
    difficulty: 'sedang', dataNeed: 'rendah', storyNeed: 'sedang',
    scores: { productFit: 4, educationFit: 3, retentionFit: 5, emotionFit: 4, trustFit: 3, indonesiaFit: 3 }
  }
};

const keywordRules = [
  [/dakwah|quote|mindset|schooloflife|billion-dark/, { topics: ['dakwah', 'motivasi'], goals: ['pengingat', 'edukasi'], tones: ['tenang'] }],
  [/wealth|finance|money|receipt|pricing|revenue|mrr|cashflow|inflation|macro|ponzi|api-cost|side-hustle/, { topics: ['keuangan', 'umkm'], goals: ['data', 'edukasi', 'perbandingan'], materials: ['data', 'perbandingan'] }],
  [/map|globe|geopolit|territory|border|nation|empire|history|ancient|battle|siege|naval|flotilla|frontline|polity|atlas/, { topics: ['sejarah', 'properti-kota'], goals: ['cerita', 'data', 'edukasi'], materials: ['peta', 'kronologi'], visualForms: ['peta', 'linimasa'] }],
  [/crime|mystery|heist|ponzi|magnates|lemmino|fern|blackbox|macmave/, { topics: ['kriminal-misteri'], goals: ['cerita', 'retensi'], tones: ['investigatif', 'dramatis'], materials: ['kronologi', 'foto'], visualForms: ['dokumen', 'linimasa'] }],
  [/medical|anatomy|bio|cellular|pharma|dopamine|organ|clinical|amerra/, { topics: ['kesehatan', 'sains'], goals: ['edukasi'], materials: ['naskah', 'data'], visualForms: ['potongan-3d', 'diagram'] }],
  [/blackhole|cosmos|astrum|nasa|science-scale|kurzgesagt|quantum/, { topics: ['sains'], goals: ['edukasi', 'retensi'], visualForms: ['potongan-3d', 'perbandingan-skala'] }],
  [/iphone|macbook|saas|product|pricing|founder|before-after|command-k|github|cli|code|agent|llm|system-arch|algorithm|api|cloud|tool-stack/, { topics: ['teknologi-ai', 'produk-aplikasi'], goals: ['promosi', 'edukasi', 'kepercayaan'], materials: ['tangkapan-layar', 'data'], visualForms: ['antarmuka', 'diagram'] }],
  [/quiz|classroom|algorithm|physics|domain-knowledge|stick-qa|illustrated-civilization/, { topics: ['pendidikan'], goals: ['edukasi', 'retensi'], audiences: ['pelajar', 'pemula'] }],
  [/sports|motorsport|crash|vehicle|aviation|nautical|ship/, { topics: ['olahraga', 'otomotif'], goals: ['edukasi', 'retensi'], visualForms: ['diagram', 'potongan-3d'] }],
  [/architecture|heritage|athens|metro|civic|structural|industrial|machine|engineering|lesics|hoog/, { topics: ['properti-kota', 'sains'], goals: ['edukasi', 'data'], visualForms: ['potongan-3d', 'diagram'] }]
];

function mergeUnique(...lists) {
  return [...new Set(lists.flat().filter(Boolean))];
}

function labels(map, ids) {
  return ids.map((id) => map[id]?.label || map[id] || id);
}

const editorial = {};
for (const model of catalog.models) {
  const previous = existing[model.id];
  if (previous?.editorialStatus === 'disunting' || ['A', 'B'].includes(previous?.qualityTier)) {
    editorial[model.id] = previous;
    continue;
  }

  const base = structuredClone(stationDefaults[model.collectionId]);
  const haystack = `${model.id} ${model.titleEn} ${model.bestForEn.join(' ')}`.toLowerCase();
  for (const [pattern, patch] of keywordRules) {
    if (!pattern.test(haystack)) continue;
    for (const field of ['topics', 'goals', 'audiences', 'tones', 'materials', 'visualForms']) {
      if (patch[field]) base[field] = mergeUnique(patch[field], base[field]);
    }
  }

  base.topics = base.topics.slice(0, 5);
  base.goals = base.goals.slice(0, 5);
  base.audiences = base.audiences.slice(0, 4);
  base.tones = base.tones.slice(0, 4);
  base.materials = base.materials.slice(0, 5);
  base.visualForms = base.visualForms.slice(0, 4);

  const collection = taxonomy.collections[model.collectionId];
  const topicLabels = labels(taxonomy.topics, base.topics.slice(0, 3));
  const goalLabels = labels(taxonomy.goals, base.goals.slice(0, 3));
  const keywordsId = mergeUnique(
    base.topics.flatMap((topic) => taxonomy.topics[topic]?.keywords || []),
    model.id.split('-'),
    [collection.label.toLowerCase()]
  ).slice(0, 24);

  editorial[model.id] = {
    titleId: model.titleEn,
    summaryId: `Model ${collection.label.toLowerCase()} untuk topik ${topicLabels.join(', ').toLowerCase()}, terutama bila tujuannya ${goalLabels.join(', ').toLowerCase()}.`,
    bestForId: [
      `Topik ${topicLabels[0].toLowerCase()}`,
      `Tujuan ${goalLabels[0].toLowerCase()}`,
      `Bentuk visual ${labels(taxonomy.visualForms, base.visualForms.slice(0, 2)).join(' dan ').toLowerCase()}`
    ],
    notForId: [
      base.dataNeed === 'tinggi'
        ? 'Kurang cocok bila belum ada data, sumber, atau kronologi yang dapat diverifikasi.'
        : 'Kurang cocok bila topik membutuhkan penjelasan sangat panjang tanpa pemecahan adegan.',
      'Kurang cocok bila nada visualnya bertentangan dengan karakter topik dan penonton.'
    ],
    topics: base.topics,
    goals: base.goals,
    audiences: base.audiences,
    tones: base.tones,
    materials: base.materials,
    visualForms: base.visualForms,
    difficulty: base.difficulty,
    dataNeed: base.dataNeed,
    storyNeed: base.storyNeed,
    scores: base.scores,
    keywordsId,
    priorityCandidate: priorityIds.has(model.id),
    qualityTier: 'C',
    editorialStatus: 'awal-otomatis'
  };
}

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(editorial, null, 2)}\n`);
console.log(`Lapisan editorial awal dibuat untuk ${Object.keys(editorial).length} model.`);
console.log(`Kandidat prioritas: ${Object.values(editorial).filter((item) => item.priorityCandidate).length}`);
