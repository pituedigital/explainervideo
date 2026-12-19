const difficultyScore = { mudah: 5, sedang: 3, lanjut: 1 };
const needPenalty = { rendah: 0, sedang: 3, tinggi: 7 };
const qualityScore = { A: 5, B: 3, C: 0 };

function positionScore(list, value, scores) {
  if (!Array.isArray(list) || !value) return 0;
  const index = list.indexOf(value);
  if (index < 0) return 0;
  return scores[Math.min(index, scores.length - 1)];
}

function normalizeText(value) {
  return ` ${String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
}

export function scoreModel(model, input = {}) {
  const editorial = model.editorial;
  let score = 0;
  const reasons = [];
  const warnings = [];

  const topicScore = positionScore(editorial.topics, input.topic, [28, 24, 20, 16, 12]);
  score += topicScore;
  if (topicScore >= 24) reasons.push('Topiknya termasuk label terkuat model ini.');
  else if (topicScore > 0) reasons.push('Topiknya sesuai, meski bukan label paling utama model ini.');
  else if (input.topic) warnings.push('Topik utama belum menjadi label terkuat model ini.');

  const topicText = normalizeText(input.topicText);
  if (topicText.trim()) {
    const matched = editorial.keywordsId
      .map((keyword) => String(keyword).toLowerCase())
      .filter((keyword) => keyword.length > 2 && topicText.includes(normalizeText(keyword).trim()))
      .sort((a, b) => b.length - a.length);
    if (matched.length) {
      const keywordScore = matched.reduce((total, keyword) => total + (keyword.includes(' ') ? 4 : 2), 0);
      score += Math.min(8, keywordScore);
      reasons.push(`Kata kunci topik cocok: ${matched.slice(0, 3).join(', ')}.`);
    }
  }

  const goalScore = positionScore(editorial.goals, input.goal, [20, 17, 14, 11, 8]);
  score += goalScore;
  if (goalScore >= 17) reasons.push('Tujuan kontennya sejalan dengan kekuatan utama model ini.');

  const materialScore = positionScore(editorial.materials, input.material, [12, 10, 8, 6, 5]);
  if (materialScore) {
    score += materialScore;
    reasons.push('Bahan yang kamu punya dapat dimanfaatkan model ini.');
  } else if (input.material === 'ide') {
    const penalty = needPenalty[editorial.dataNeed] || 0;
    score += Math.max(0, 9 - penalty);
    if (penalty) warnings.push('Model ini lebih kuat bila ada data, bahan visual, atau kronologi pendukung.');
  }

  score += positionScore(editorial.audiences, input.audience, [7, 6, 5, 4]);
  const toneScore = positionScore(editorial.tones, input.tone, [7, 6, 5, 4]);
  score += toneScore;
  if (toneScore >= 6) reasons.push('Nada visualnya sesuai dengan suasana yang dipilih.');

  score += input.platform ? 3 : 2;
  if (input.duration) {
    const difference = Math.abs(Number(input.duration) - model.duration);
    score += difference <= 15 ? 2 : difference <= 40 ? 1 : 0;
  } else {
    score += 2;
  }

  score += difficultyScore[editorial.difficulty] ?? 2;
  score += Math.round((editorial.scores.indonesiaFit / 5) * 3);
  score += qualityScore[editorial.qualityTier] ?? 0;
  if (editorial.qualityTier === 'A') reasons.push('Editorial model ini sudah disunting khusus untuk pengguna Indonesia.');

  if (input.topic === 'dakwah' && editorial.tones.includes('investigatif')) {
    score -= 20;
    warnings.push('Nada investigatif kurang sesuai untuk dakwah yang tenang.');
  }
  if (['sejarah', 'sains'].includes(input.topic) && editorial.scores.productFit >= 5 && !editorial.topics.includes(input.topic)) {
    score -= 12;
  }
  if (input.material === 'ide' && editorial.dataNeed === 'tinggi') score -= 5;
  if (editorial.qualityTier === 'C') warnings.push('Editorial model ini masih tahap awal dan belum disunting mendalam.');

  return {
    model,
    score: Math.max(0, Math.min(100, Math.round(score))),
    reasons: [...new Set(reasons)].slice(0, 4),
    warnings: [...new Set([...warnings, ...editorial.notForId])].slice(0, 3)
  };
}

export function recommendModels(models, input = {}, limit = 3) {
  const ranked = models
    .map((model) => scoreModel(model, input))
    .sort((a, b) => b.score - a.score || a.model.order - b.model.order);

  const edited = ranked.filter((item) => ['A', 'B'].includes(item.model.editorial.qualityTier));
  const pool = edited.length >= limit ? edited : [...edited, ...ranked.filter((item) => !edited.includes(item))];

  if (limit <= 1) return pool.slice(0, limit);

  const selected = [pool[0]];
  const safe = pool.find((item) =>
    !selected.includes(item) &&
    item.model.editorial.difficulty === 'mudah' &&
    item.score >= Math.max(60, pool[0].score - 18)
  );
  if (safe) selected.push(safe);

  const different = pool.find((item) =>
    !selected.includes(item) &&
    item.model.collectionId !== selected[0].model.collectionId &&
    item.score >= Math.max(55, pool[0].score - 25)
  );
  if (different) selected.push(different);

  for (const item of pool) {
    if (selected.length >= limit) break;
    if (!selected.includes(item)) selected.push(item);
  }

  return selected.slice(0, limit);
}
