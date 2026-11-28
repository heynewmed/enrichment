# Enrichment Program 2027 · New Media · BINUS School of Design

Website informasi Enrichment New Media (Periode 1 & 2, TA 2027). Statis: HTML + CSS + JS, tanpa build.

## Struktur
```
index.html            halaman utama (semua konten)
assets/css/style.css  gaya & animasi
assets/js/main.js     splash, countdown, menu, animasi scroll, checklist
assets/img/           logo SVG (hitam / putih / hijau)
assets/fonts/         Barlow & Barlow Condensed (self-hosted, tanpa Google Fonts)
favicon.svg / favicon-32.png / favicon.ico / apple-touch-icon.png
robots.txt            blokir crawler AI & bot Meta/medsos
.nojekyll             agar GitHub Pages menyajikan file apa adanya
```

## Mengubah deadline countdown
Buka `assets/js/main.js`, baris paling atas:
```js
var DEADLINE = new Date('2027-01-01T23:59:59+07:00');
```

## Publish ke GitHub Pages
1. Buat repository baru, upload seluruh isi folder ini (bukan folder induknya) ke root repo.
2. Settings → Pages → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save.
3. Tunggu 1–2 menit, website tayang di `https://<username>.github.io/<nama-repo>/`.

## Supaya tidak muncul di mesin pencari
- Semua halaman memakai `<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex">` + versi khusus Googlebot/Bingbot.
- Tidak ada meta description, Open Graph, atau Twitter Card → tidak ada cuplikan saat link dibagikan.
- `robots.txt` memblokir crawler AI dan bot Meta/medsos. Google & Bing tetap diizinkan merayapi agar mereka *membaca* tag noindex (kalau diblokir, URL justru bisa terindeks tanpa isi).
- Untuk proyek di `username.github.io/nama-repo`, robots.txt di dalam repo tidak dibaca crawler (hanya robots.txt di root domain). Perlindungan utama tetap tag meta noindex.
- **Penting:** repository publik di github.com bisa diindeks Google sebagai kode. Jadikan repo **private** (GitHub Pages dari repo private butuh akun GitHub Pro/Team/Enterprise atau akun Education), atau jangan menautkan link repo/website di halaman publik mana pun.
- Jangan daftarkan situs ke Google Search Console / sitemap.

## Fitur interaktif (uji coba)
`assets/js/play.js` + `assets/css/play.css`: pasir pixel di landing page, jam pasir di countdown, mata yang bisa diklik (easter egg di klik ke-7), dan kuis "Track kamu yang mana?".
Untuk mematikan semuanya, hapus dua baris ini di `index.html`:
```html
<link rel="stylesheet" href="assets/css/play.css">
<script src="assets/js/play.js"></script>
```
