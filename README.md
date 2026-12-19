# Pituedigital Video

Website penasihat model video explainer untuk kreator dan UMKM Indonesia.
Alamat produksi: https://video.pituedigital.web.id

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

## SEO dan monetisasi

SEO teknis yang sudah tertanam:

- judul dan deskripsi Bahasa Indonesia per halaman;
- canonical, robots, Open Graph, Twitter Card, dan gambar pratinjau;
- data terstruktur Schema.org untuk organisasi, website, halaman, FAQ, katalog, koleksi, model, dan breadcrumb;
- `sitemap.xml`, `robots.txt`, halaman Tentang, Kontak, Privasi, dan Ketentuan;
- tautan internal katalog, koleksi, model, dan penasihat.

Penghasilan iklan website memakai **Google AdSense**, bukan Google Ads. Google Ads adalah layanan untuk membeli iklan, sedangkan AdSense adalah layanan penayang untuk menampilkan iklan dan menerima penghasilan.

Akun Google yang disiapkan untuk Pituedigital Video: `pituedigital@gmail.com`.

Setelah akun AdSense dibuat dengan email tersebut dan situs `video.pituedigital.web.id` ditambahkan, isi variabel lingkungan Cloudflare Pages berikut lalu terbitkan ulang:

```text
PUBLIC_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx
PUBLIC_ADSENSE_PUBLISHER_ID=pub-xxxxxxxxxxxxxxxx
PUBLIC_GOOGLE_SITE_VERIFICATION=
PUBLIC_GA_MEASUREMENT_ID=
```

Kode AdSense, tag meta kepemilikan, dan baris `ads.txt` hanya aktif setelah ID penayang asli dimasukkan. Jangan memakai ID contoh. Situs tetap harus lolos peninjauan Google dan penghasilan bergantung pada kunjungan serta iklan yang sah; tidak ada jaminan penghasilan.

Lihat `.env.example` untuk daftar variabelnya.
