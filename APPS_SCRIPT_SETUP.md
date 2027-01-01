# Panduan Pemasangan PWA — Anggaran Hasil 2027 (FPMSB Wilayah Terengganu)

Pakej ini menukarkan dashboard Google Apps Script **Anggaran Hasil 2027** kepada **Progressive Web App (PWA)** yang boleh dipasang terus pada telefon Android, iPhone/iPad, dan komputer.

## Struktur Fail
- `index.html` — Antaramuka utama aplikasi (bar atas, mod embed, mod buka terus, skrin luar talian, modal tetapan & panduan pemasangan)
- `styles.css` — Gaya responsif mengikut tema jingga korporat FPMSB
- `app.js` — Logik PWA (muat semula, pengurusan URL, simpanan mod, `beforeinstallprompt`, pendaftaran Service Worker)
- `manifest.json` — Maklumat aplikasi, ikon, warna tema, dan pintasan (*shortcuts*)
- `sw.js` — Service Worker untuk cache *app shell* & paparan luar talian (data Google Sheet kekal *live*, tidak dicache)
- `offline.html` — Halaman sandaran ketika tiada sambungan internet
- `icons/` — Set lengkap ikon aplikasi (`192`, `512`, `maskable-512`, `apple-touch-icon`, `favicon`)
- `Code_patch.gs` — Contoh kod `doGet(e)` untuk Google Apps Script

---

## Langkah 1 (Wajib): Benarkan Embed dalam Google Apps Script

Semasa ujian, URL `/exec` sedia ada memulangkan header:
```text
x-frame-options: SAMEORIGIN
content-security-policy: frame-ancestors 'self'
```

Untuk membolehkan dashboard dipaparkan di dalam aplikasi PWA:
1. Buka projek **Google Apps Script** bagi dashboard ini.
2. Dalam fungsi `doGet(e)` (lihat [Code_patch.gs](./Code_patch.gs)), tambah dua baris ini sebelum memulangkan `HtmlOutput`:
   ```javascript
   .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
   .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
   ```
3. Tekan **Save** (`Ctrl+S` / `Cmd+S`).
4. Klik **Deploy → Manage deployments**.
5. Klik ikon pensel (**Edit**) pada deployment aktif anda.
6. Pada **Version**, pilih **New version**.
7. Klik **Deploy**. *(URL `/exec` anda tidak akan berubah!)*

---

## Langkah 2: Hoskan PWA melalui HTTPS (Percuma)

PWA dan Service Worker **wajib** menggunakan sambungan **HTTPS**. Anda boleh pilih mana-mana platform percuma:

### Pilihan A: Netlify Drop (Paling Pantas — 30 saat)
1. Layari `https://app.netlify.com/drop`
2. Seret dan lepas keseluruhan folder `anggaran-hasil-2027-pwa` (atau ekstrak fail `.zip` terlebih dahulu).
3. Anda akan terus dapat pautan HTTPS seperti `https://nama-projek.netlify.app`.

### Pilihan B: GitHub Pages
1. Cipta repositori baharu di GitHub (contoh: `anggaran-hasil-2027-app`).
2. Muat naik semua fail dalam folder ini ke cabang `main`.
3. Pergi ke **Settings → Pages → Build and deployment → Branch: `main` / `(root)` → Save**.
4. Semua laluan dalam `manifest.json` dan `sw.js` sudah menggunakan laluan relatif (`./`), jadi ia terus berfungsi tanpa ubah apa-apa.

### Pilihan C: Cloudflare Pages
1. Log masuk ke Cloudflare Dashboard → **Workers & Pages → Create → Pages → Upload assets**.
2. Muat naik folder ini atau fail ZIP.

---

## Langkah 3: Pasang ke Telefon & Komputer

1. Buka pautan HTTPS tersebut di browser telefon / komputer.
2. Klik butang **Pasang** pada bar atas aplikasi (atau ikut menu browser):
   - **Android (Chrome/Edge):** Menu `⋮` → **Pasang apl** / **Tambah ke skrin utama**
   - **iPhone/iPad (Safari):** Ikon **Kongsi (Share)** → **Tambah ke Skrin Utama**
   - **Desktop (Chrome/Edge):** Ikon **Pasang** pada bahagian kanan bar alamat

---

## Nota Tambahan
- **Banner "This application was created by a Google Apps Script user":** Banner ini dipaparkan oleh Google sendiri pada semua halaman `script.google.com`. Jika suatu masa nanti anda mahu aplikasi **100% bebas banner Google** serta jauh lebih pantas pada telefon, kita boleh tambah endpoint `?api=data` (JSON) pada `Code.gs` dan bina antaramuka carta terus dalam PWA ini.
- **Tukar URL Deployment:** Jika suatu hari anda cipta deployment baharu dengan URL berlainan, klik ikon **Tetapan (⚙)** dalam aplikasi untuk menukar URL tanpa perlu bina semula PWA.
