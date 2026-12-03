# Situs Kopi Padu Rasa (Next.js + GSAP)

Situs ini dibangun dengan **Next.js 16**, dan semua animasinya memakai **GSAP 3**. Hasil akhirnya file statis (HTML, CSS, JS) yang bisa diunggah ke hosting mana saja. Alamat situs: **https://kopipadurasa.com** (diatur di `lib/meta.js`).

Foto mentah (resolusi asli) disimpan di folder induk `D:\versi 2` (`foto produk`, `foto beranda`, `foto outlet`) sebagai bahan untuk membuat ulang file `.webp` di `public/img/`.

## Yang perlu dipasang

- **Node.js 20 atau lebih baru** (https://nodejs.org).
- Pertama kali saja, buka terminal di folder `nextjs` lalu jalankan `npm install`.

## Perintah

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Mode edit. Buka http://localhost:3000. Setiap file yang disimpan langsung terlihat di browser. |
| `npm run build` | Membuat situs siap unggah di folder `out/`. |
| `npm run preview` | Mencoba isi `out/` di komputer dan di HP lewat Wi-Fi yang sama (alamat "Di HP" muncul di terminal). |

**Mengunggah ke hosting:** jalankan `npm run build`, lalu unggah **isi** folder `out/` (bukan foldernya) ke hosting. Alamat halaman jadi bersih: `/menu/`, `/lokasi/`, `/kemitraan/`, `/karir/`. Lihat juga bagian **Hosting** di bawah.

Kalau HP tidak bisa membuka alamat `npm run preview`, Windows mungkin menanyakan izin firewall untuk Node.js. Pilih **Allow access**, termasuk jaringan **Public**. HP dan komputer juga harus di Wi-Fi yang sama.

## Struktur folder

```
app/                     halaman (satu folder per alamat)
  layout.js              kerangka semua halaman: font, header, footer, tombol chat, skrip bahasa di <head>
  globals.css            semua gaya (warna & ukuran diatur di :root paling atas)
  page.js                Beranda
  menu/ lokasi/ kemitraan/ karir/   halaman lain (judul tab & deskripsi Google ada di page.js-nya)
  not-found.js           halaman 404 (alamat yang tidak ada)
  sitemap.js, robots.js  sitemap.xml & robots.txt untuk Google
components/
  Header.js, Footer.js   header & footer bersama
  ChatFab.js             tombol chat melayang (kanan bawah) ke WhatsApp pemesanan
  ui.js                  menu ponsel, pop-up "Mau pesan lewat mana?", pop-up "Pilih toko"
  lang.js                dua bahasa (Indonesia / English)
  reveal.js              efek muncul saat di-scroll
  ProductCard.js         kartu produk (Beranda & Menu)
  home/ menu/ lokasi/ kemitraan/ karir/   isi tiap halaman
data/informasi-website.json   semua teks, harga, menu, daftar toko
lib/data.js              pembaca JSON: menu, daftar & urutan toko, lowongan, pasangan judul tab ID/EN
lib/gsap.js              GSAP + plugin yang dipakai
lib/logo.js              garis logo (dilacak dari foto Logo Profil) untuk logo yang digores
lib/meta.js              pratinjau link (og:image) & alamat situs
public/img/              semua gambar (alamatnya /img/...)
public/.htaccess, public/_headers   pengaturan keamanan & cache untuk hosting (lihat bagian Hosting)
fonts/                   Alte Haas Grotesk, Warung Kopi (bold)
scripts/                 skrip pendukung build & preview, pembuat gambar latar Big Order
```

## Mengubah harga, menu, atau daftar toko

Edit `data/informasi-website.json`, lalu simpan. Di mode `npm run dev`, perubahan langsung tampil. Untuk situs yang diunggah, jalankan `npm run build` lagi.

**Dine in:** toko yang bisa dine in diberi `"dine_in": true` di daftar `toko` (saat ini BTP, Pallangga, dan Limbung). Kartunya menampilkan label **Dine in** dan **Takeaway**. Toko tanpa tanda itu hanya menampilkan **Takeaway**.

## Mengubah header atau footer

Bentuk header mengikuti `foto beranda/section1.jpg`: pita cokelat bergaris dengan logo menyala (ikut tergulir hilang), lalu bilah putih berisi slogan **#PaduUntukSemua** dan menu (tetap menempel di atas saat di-scroll). Di HP/tablet menu diganti tombol burger.

- **Slogan & isi menu header:** `bagian_di_semua_halaman.header` di `data/informasi-website.json` (`slogan`, `navigasi`; saat ini Beranda, Kemitraan, Lokasi, Karir, Menu). Menu ponsel memakai daftar yang sama; footer tetap memakai `situs.navigasi`.
- **Tampilan:** `components/Header.js` dan bagian "Header" di `app/globals.css` (tinggi pita `--banner-h`, tinggi bilah `--bar-h`, warna `--kpr-brown`).
- Link halaman yang sedang dibuka berwarna oranye-cokelat.

Pilihan bahasa ID/EN ada di menu ponsel dan footer.

## Font

| Font | Dipakai untuk |
|---|---|
| **Warung Kopi** (`fonts/warung-kopi-bold.otf`) | khusus header (slogan, tulisan KOPI PADU RASA) dan judul besar Beranda section 1 (judul, badge paket, nomor telepon) |
| **Nunito** (Google Fonts, diunduh saat build) | menu header, menu ponsel, teks kecil Beranda section 1 |
| **Alte Haas Grotesk** | semua teks lain |

## Beranda section 1 (Big Order)

Layout: `foto beranda/section1.jpg`. Satu kartu berisi slider 3 slide (`components/home/HeroSlider.js`):

1. **Big Order dan Katering Kopi**. Gambar latarnya (mobil, booth, kota, bukit) `public/img/beranda/big-order-*.webp` dipotong dari mockup dengan `node scripts/buat-gambar-big-order.mjs`. Judul, badge Padu GO! / Padu Prime / Padu Big, ajakan, dan nomor telepon adalah teks HTML dari `Hero slider` di JSON. Nomor **0881-0367-54178** membuka WhatsApp dengan pesan pembuka (`situs.pesan_pembuka_whatsapp.big_order`).
2. Pesan Cepat (gambar poster `foto beranda/pesan-cepat.png`, 2076 × 814 px, sama dengan ukuran kartu, jadi gambar mengisi penuh kartu), 3. Seliter Padu.

Semua nomor WhatsApp di situs (pemesanan, Big Order, karir, footer, tombol chat) memakai **0881-0367-54178**, kecuali kemitraan yang tetap memakai nomor khusus **0851 7704 9460**, diatur di `situs.kontak` dan `situs.pesan_pembuka_whatsapp` di JSON. Nomor di poster Pesan Cepat tercetak di gambarnya: sumbernya `foto beranda/pesan-cepat.png`, diubah menjadi `public/img/beranda/slide-pesan-cepat-{800,1200,1600,2076}.webp` (webp kualitas 82). Kalau nomor berubah lagi, gambar poster ini juga perlu dibuat ulang.

Tata letaknya sama di semua layar (seperti mockup): teks diletakkan di atas gambar, dan seluruh isi kartu (teks, badge, nomor, slide Seliter Padu) mengecil mengikuti lebar layar, seperti gambar yang diperkecil. Ukuran di dalam kartu memakai satuan `cqi` (1cqi = 1% lebar kartu). Hanya tombol panah yang punya ukuran minimum supaya tetap bisa ditekan di HP.

## Dua bahasa

- **Teks di halaman** ditulis sebagai `<T id="Teks Indonesia" en="English text" />`.
- **Teks dari JSON** memakai field `id`/`en`.
- **Penyimpanan pilihan:** bahasa pilihan pengunjung disimpan di browser.
- **Link langsung:** `?lang=en` membuka versi English, misalnya `/menu/?lang=en`.
- **Judul tab:** diambil dari `judul_tab` (`id`/`en`) tiap halaman di JSON, dan ikut berganti sesuai bahasa pilihan, juga saat pindah halaman. Judul halaman 404 ada di `NOT_FOUND_TAB` (`lib/data.js`). Penggantinya diatur `components/lang.js`. HTML yang dibaca Google dan pratinjau link tetap memakai judul Indonesia.

## Animasi (GSAP)

| Bagian | File | Yang terjadi |
|---|---|---|
| Section 1 Beranda | `components/home/HeroSlider.js` | Beranda dibuka langsung pertama kali per sesi: tirai krem dengan logo tergores, memudar begitu font & gambar siap (paling lama ±2,2 detik). Kunjungan pertama per sesi: logo neon di header berkedip menyala, kartu naik masuk, judul turun, badge paket muncul satu per satu, ajakan & nomor naik. Slider: geser halus antar-slide (ScrollTo), ganti otomatis tiap 5 detik, berhenti saat kursor di atasnya |
| Muncul saat di-scroll | `components/reveal.js` | Elemen bertanda `data-reveal` naik & memudar masuk, bergantian; angka 30 berjalan dari 0 |
| Menu ponsel | `components/ui.js` | Panel memudar, baris menu naik satu per satu (pop-up pesan online muncul & hilang langsung, tanpa animasi) |
| Kategori menu | `components/menu/MenuPage.js` | Kategori yang sedang dibaca ditandai (ScrollTrigger), klik kategori menggulir halus |
| Foto toko | `components/lokasi/LokasiPage.js` | Foto membesar dari kartu ke tengah layar sambil membuka bagian yang terpotong, lalu kembali ke kartu saat ditutup |
| Kemitraan | `components/kemitraan/KemitraanPage.js` | Logo digores garis demi garis seperti tangan menggambar (satu garis selesai baru garis berikutnya), cincin berputar, garis alur terisi mengikuti scroll (ScrollTrigger scrub) |
| Karir | `components/karir/KarirPage.js` | Jejak terisi sepanjang jalan berkelok, tonggak menyala satu per satu |

Pengunjung yang mematikan animasi di pengaturan HP atau komputernya langsung melihat keadaan akhir, tanpa gerakan.

## Foto produk & toko

- **Foto produk:** foto mentahnya di `foto produk/` (persegi, latar putih). Ubah menjadi `public/img/produk/<nama-file>.webp` berukuran 640 × 640 px (webp kualitas 80), lalu di `data/informasi-website.json` (Menu → Daftar menu) isi `"foto": "<nama-file>"` pada produk itu. Produk dua ukuran memakai `"foto": { "Normal": "kpk", "Besar": "kpk-besar" }` (kartu menampilkan foto Normal). Produk tanpa `"foto"` memakai gambar ilustrasi; produk dengan `"tampil": false` disembunyikan, dan kategori yang semua produknya tersembunyi ikut hilang.
- **Foto toko:** foto mentahnya di `foto outlet/`. Setiap toko perlu tiga file di `public/img/toko/`:
  - `<file>-600.webp` dan `<file>-900.webp` untuk kartu: potongan persegi (600 × 600 dan 900 × 900 px).
  - `<file>-full.webp` untuk pop-up: foto utuh, sisi terpanjang paling besar 1600 px.

  Lalu di `data/informasi-website.json` (Lokasi → Daftar toko), tambahkan ke toko itu `"foto": "<file>"` dan `"posisi_foto"`, misalnya `"foto": "bougenville", "posisi_foto": 0.4`.
  - `posisi_foto` diisi letak potongan persegi di foto utuh, sama dengan yang dipakai saat membuat file 600/900, supaya animasi pop-up pas. Foto tegak dipotong atas-bawah (0 = atas, 0.5 = tengah, 1 = bawah); foto mendatar dipotong kiri-kanan (0 = kiri, 0.5 = tengah, 1 = kanan). Bila tidak diisi, dianggap 0.5.
  - Toko yang belum punya foto memakai logo (`public/img/toko/logo-600.webp` & `-900.webp`, dari `foto beranda/Logo Profil`) sebagai pengganti. Logo ini tidak bisa diklik. Matikan lewat `LOGO_FOR_NO_PHOTO` di `components/lokasi/LokasiPage.js`.
  - Sementara ini toko yang punya foto ditaruh paling atas (`PHOTO_FIRST` di `lib/data.js`). Ubah ke `false` untuk kembali ke urutan JSON.

## Logo

Semua logo berasal dari `foto beranda/Logo Profil.jpg.jpeg`:

| File | Dipakai di | Isi |
|---|---|---|
| `public/img/favicon.svg` (+ cadangan `favicon-32.png`, `favicon-64.png`) | ikon tab browser | garis logo tanpa latar: cokelat, krem saat browser bertema gelap |
| `public/img/apple-touch-icon.png` | ikon saat situs disimpan ke layar iPhone | foto, persegi |
| `public/img/logo.webp`, `public/img/toko/logo-600.webp` & `-900.webp` | ujung jalan di Karir, kartu toko tanpa foto | foto utuh |
| `lib/logo.js` | logo yang digores garis demi garis (tirai Beranda, hero Kemitraan) | garis logo yang dilacak dari foto |
| `public/img/logo-mark-light.svg` (krem) | logo menyala di pita header, footer; logo samar di Seliter Padu, kartu & ajakan Kemitraan | garis yang sama dengan `lib/logo.js`, tanpa latar |
| `public/img/logo-mark.svg` (cokelat) | logo samar di latar judul halaman | garis yang sama, tanpa latar |

## Hosting

Isi `out/` sudah membawa dua file pengaturan. Hosting hanya membaca yang sesuai jenisnya, jadi keduanya boleh ikut diunggah:

| Hosting | File yang dipakai |
|---|---|
| cPanel, Hostinger, Niagahoster (Apache) | `.htaccess`. Ini **file tersembunyi**: aktifkan "Show hidden files" di File Manager / FTP supaya ikut terunggah. |
| Netlify, Cloudflare Pages | `_headers` |

Keduanya mengatur: header keamanan (CSP, anti-clickjacking, nosniff, HSTS), cache (file `/_next/static/` disimpan browser 1 tahun karena namanya berubah tiap build; gambar 1 hari; halaman selalu dicek ulang), dan halaman 404. `.htaccess` juga menyalakan kompresi gzip dan mengalihkan `http://` serta `www.` ke `https://kopipadurasa.com` (redirect 301). Sumbernya ada di `public/.htaccess` dan `public/_headers`.

**HSTS** (`Strict-Transport-Security`, 1 tahun) membuat browser yang pernah membuka situs selalu memakai HTTPS. Akibatnya, sertifikat SSL **harus selalu aktif**: kalau SSL mati atau kedaluwarsa, pengunjung tidak bisa melewati peringatan browser sampai SSL diperbaiki. Pastikan perpanjangan otomatis SSL di panel hosting menyala.

Setiap halaman juga punya `<link rel="canonical">` (diatur di `lib/meta.js`) yang menunjuk ke alamat utamanya, misalnya `https://kopipadurasa.com/menu/`, sehingga `/menu`, `/menu/?lang=en`, dan `www.` dihitung Google sebagai satu halaman.

Hasil build juga berisi `sitemap.xml` dan `robots.txt` (dibuat dari `app/sitemap.js` dan `app/robots.js`). Setelah tayang, daftarkan `https://kopipadurasa.com/sitemap.xml` di Google Search Console.

## Sebelum tayang

- **Alamat situs:** `SITE_URL` di `lib/meta.js` berisi `https://kopipadurasa.com`. Dipakai untuk gambar pratinjau link WhatsApp/Facebook (`public/img/og-image.jpg`), `sitemap.xml`, dan `robots.txt`. Bila domain berubah, ganti di sana lalu `npm run build` lagi.
- **Toko Takalar:** link petunjuk arahnya masih pencarian Google Maps, belum link lokasi toko (di `data/informasi-website.json`).
- **Peta Google Maps** di halaman Lokasi belum dipasang (di JSON juga masih kosong).
- **Deskripsi Google** untuk Beranda, Menu, dan Lokasi masih draf. Ubah di `page.js` masing-masing.

## Catatan teknis

- **Build di Windows:** `npm run build` otomatis menjalankan `scripts/perbaiki-export.mjs`. Skrip itu membetulkan nama file data prefetch yang salah ditulis Next.js 16 di Windows (tanpa skrip ini, perpindahan halaman memunculkan error 404 di konsol). Di Linux/macOS skrip ini tidak mengubah apa pun.
- **Folder hasil:** folder `.next/` dan `out/` adalah hasil build, boleh dihapus kapan saja (matikan `npm run dev` dulu sebelum menghapus `.next/`).
- **Font:** Warung Kopi masih format OTF (±39 KB). Mengubahnya ke WOFF2 (lalu mengganti nama file di `app/layout.js`) bisa menghemat sedikit ukuran unduhan.
