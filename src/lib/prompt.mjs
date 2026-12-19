export function buildPrompts(model, input = {}) {
  const topic = input.topicText?.trim() || input.topicLabel || 'topik yang saya pilih';
  const duration = input.duration || 45;
  const ratio = input.platform === 'youtube' ? '16:9' : input.platform === 'keduanya' ? '16:9 dan 9:16' : '9:16';
  const size = ratio === '16:9' ? '1920×1080' : ratio === '9:16' ? '1080×1920' : '1920×1080 dan 1080×1920';
  const audience = input.audienceLabel || 'masyarakat umum';
  const goal = input.goalLabel || 'mengedukasi';
  const tone = input.toneLabel || 'tenang dan meyakinkan';

  const quick = `Gunakan explainer-video dengan model ${model.id} untuk membuat video ${ratio} berdurasi sekitar ${duration} detik tentang ${topic}. Penontonnya ${audience}, tujuannya ${goal}, dan nadanya ${tone}. Gunakan narasi Bahasa Indonesia yang sederhana, takarir besar yang mudah dibaca, musik ${model.bgm}, efek suara seperlunya, lalu render MP4 ${size} dan periksa agar tidak ada teks yang tumpang tindih.`;

  const complete = `Buat video explainer Bahasa Indonesia memakai repo explainer-video dan model ${model.id} (${model.titleEn}).

Topik: ${topic}
Penonton: ${audience}
Tujuan: ${goal}
Nada: ${tone}
Durasi sasaran: ${duration} detik
Rasio: ${ratio}
Keluaran: MP4 ${size}

Struktur adegan:
1. Kail pembuka yang langsung menyebut masalah atau pertanyaan utama.
2. Konteks singkat agar penonton memahami latar.
3. Penjelasan inti dengan visual khas model ${model.id}.
4. Contoh atau perbandingan yang dekat dengan kehidupan penonton Indonesia.
5. Kesimpulan dan ajakan bertindak yang sesuai tujuan.

Aturan:
- Narasi Bahasa Indonesia sederhana dan tidak bertele-tele.
- Takarir besar, kontras, dan tidak menutupi visual utama.
- Musik latar ${model.bgm}; efek suara hanya pada perpindahan penting.
- Jangan mengarang angka, kutipan, ayat, hadis, atau sumber.
- Bila data belum tersedia, tandai bagian yang harus saya verifikasi.
- Periksa tabrakan teks, keterbacaan, volume audio, dan hasil akhir sebelum selesai.
- Laporkan nama berkas hasil dan hal yang belum terverifikasi.`;

  const advanced = `${complete}

Ketentuan lanjutan:
- Pertahankan ciri visual model, tetapi sesuaikan contoh dan bahasa untuk penonton Indonesia.
- Batasi teks layar pada frasa pendek; penjelasan panjang masuk narasi.
- Gunakan palet model sebagai dasar: ${model.palette.join(', ')}.
- Beri ruang aman untuk takarir dan antarmuka platform.
- Cantumkan sumber data dan kredit aset pada laporan akhir.
- Buat pemeriksaan bingkai pada pembuka, tengah, dan penutup.
- Bila membuat dua rasio, susun ulang tata letak untuk tiap rasio; jangan hanya memotong video.`;

  return { quick, complete, advanced };
}
