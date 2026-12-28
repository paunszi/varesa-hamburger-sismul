# Varesa and Paimon — "I Want A Hamburger!" (SISMUL Studio)

Website statis siap-hosting (GitHub Pages) yang menampilkan animasi meme **Pop Cat Varesa vs Kasir Paimon** beserta 4 hasil tugas praktikum **Sistem Multimedia (SISMUL)**:

- **Pencil2D:** Animasi 2D GIF Loop (disusun dari proyek 7 layer `.pclx`, 24 FPS, 214 frame).
- **Audacity:** Audio remix *Pogo — Forget* (`01:02.95–01:11.85`, 108 BPM) dengan efek Hall Reverb, EQ bass/high-shelf, fade in/out, dan limiter.
- **Kdenlive:** Video editing multi-layer MP4 (`720×720`, 24 FPS, H.264 + AAC) dengan latar foto McDonald's asli efek bokeh, PC kasir POS `M`, dan transisi beat-synced di `6.50s`.
- **GIMP:** Thumbnail YouTube `1280×720` bergaya meme.

## Cara Hosting Gratis di GitHub Pages

### Cara 1 — Upload Lewat Web GitHub (Paling Mudah, Tanpa Terminal)
1. Buka https://github.com/new dan buat repository **Public** baru (misal: `varesa-hamburger-sismul`).
2. Di halaman repository baru, klik **uploading an existing file**.
3. Tarik (drag & drop) **seluruh isi folder** `web-github-pages` ini (`index.html`, `.nojekyll`, `README.md`, folder `assets/`, dan folder `uploads/` — jangan ikutkan folder `.git`).
4. Klik **Commit changes**.
5. Buka tab **Settings → Pages** → bagian **Branch**, pilih **`main`** dan folder **`/ (root)`** → klik **Save**.
6. Tunggu ±1 menit, lalu bagikan link Anda ke teman-teman:
   `https://paunszi.github.io/varesa-hamburger-sismul/`

### Cara 2 — Push Lewat Terminal Git (Repository Sudah Di-`git init` & Commit!)
```bash
cd "C:\Users\Iksan\Desktop\Tugas-Sismul\web-github-pages"
git remote add origin https://github.com/paunszi/varesa-hamburger-sismul.git
git push -u origin main
```
Setelah itu aktifkan **Settings → Pages → Branch: `main` / `/ (root)` → Save**.

## Struktur File
```text
.
├── .nojekyll
├── index.html
├── README.md
├── assets/
│   ├── css/style.css
│   └── js/app.js
└── uploads/
    ├── kucing-varesa-hamburger.mp4
    ├── animasi-varesa-pencil2d.gif
    ├── audio-hamburger-reverb.mp3
    ├── thumbnail-varesa-gimp.png
    ├── preview_kucing_varesa.png
    └── assets/ (7 PNG cutout transparan)
```
