# Pituedigital Video

Website penasihat model video explainer untuk kreator dan UMKM Indonesia.
Alamat produksi yang direncanakan: `video.pituedigital.web.id`.

## Menjalankan

```bash
npm install
npm run sync:source
npm run generate:editorial
npm run validate
npm test
npm run dev
```

## Data

- `src/data/source-catalog.json` adalah data ternormalisasi dari repo sumber.
- `content/editorial/models.id.json` adalah lapisan editorial Indonesia yang tidak boleh ditimpa sinkronisasi sumber.
- `src/data/source-lock.json` mencatat commit sumber yang dipakai.
- Gambar katalog hasil optimasi berada di `public/images/models/`.

Repo sumber model adalah fork berlisensi MIT dari proyek Explainer Video.
Atribusi dan lisensi harus dipertahankan pada website produksi.
