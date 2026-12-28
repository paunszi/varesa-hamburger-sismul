# Varesa and Paimon — Preview Animasi Kelompok (SISMUL)

Halaman preview santai untuk tugas praktikum **Sistem Multimedia (SISMUL)** menggunakan alur 4 aplikasi: **Pencil2D**, **Audacity**, **Kdenlive**, dan **GIMP**.

Live URL: https://paunszi.github.io/varesa-hamburger-sismul/

## Isi Halaman

- **Mode Terang / Gelap** — tombol toggle tema buku sketsa hangat di topbar (tersimpan di `localStorage`).
- **Preview Video (`720×720`, 24 FPS, `8.92s`)** — lengkap dengan daftar **Loncat ke Beat (108 BPM)** dan tombol unduh MP4.
- **Rakit Karakter & Teknik Layer** — simulasi interaktif penyusunan layer **Pop Cat Varesa** dan **Kasir Paimon** (preset langkah `1 → 4`, toggle per layer, klik panggung untuk `"Pop!"` / ganti ekspresi, dan **efek suara interaktif Web Audio**).
- **Storyboard 8-Beat** — 8 panel adegan lengkap dengan waktu/frame, klik untuk zoom, dan tombol **Putar Beat**.
- **Alur Pencil2D (7 Layer)** — gambaran susunan timeline proyek `varesa-hamburger-sismul.pclx`, **tips cepat kerja di Pencil2D**, beserta referensi **GIF Pencil2D**, **Audio Reverb Audacity**, dan **Thumbnail / Storyboard GIMP**.
- **Gudang Aset & Media (`#unduhan`)** — seluruh `34` file sumber (MP4, GIF, MP3, WAV, thumbnail, storyboard, panduan TXT, karakter, latar/meja, bubble & caption) bisa diunduh satuan maupun 1-klik `paket-bahan-manual-pencil2d.zip`.
- **Profil Kelompok** — pembagian 4 peran (**Pencil2D / Animasi**, Audacity, Kdenlive, GIMP) dengan fitur **Edit Nama Kelompok** (tersimpan di `localStorage`) dan **Salin Link Kelompok** yang membawa nama kelompok & anggota lewat parameter URL (`?g=&n=&p=&a=&k=&m=`).

## Struktur File

- `index.html` — halaman utama bergaya buku sketsa hangat (cream paper `#faf7f2`).
- `assets/css/style.css` — styling ringan tanpa framework eksternal.
- `assets/js/app.js` — kontrol beat video, studio layer karakter, lightbox, dan profil kelompok (`localStorage`).
- `uploads/` — MP4, GIF, MP3, thumbnail GIMP, storyboard 8-beat, serta aset layer transparan `uploads/assets/`.
