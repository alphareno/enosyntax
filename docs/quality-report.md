# Laporan kualitas (stream E, gelombang 2)

Diukur 2026-12-19 pada build produksi (`next start`, tanpa DATABASE_URL), Chrome Playwright 1260, Lighthouse 13 lewat `npx`/node API (tidak masuk package.json).
Catatan mesin: CPU host 90%+ terpakai stream lain selama pengukuran, `benchmarkIndex` Lighthouse 470-830 (normal 1000+). Angka performance karena itu cenderung lebih rendah dari mesin tenang dan sangat berfluktuasi antar run.

## 4.1 Aksesibilitas

Lighthouse accessibility (mobile preset), light dan dark (`prefers-color-scheme` diemulasi lewat flag Chrome), semua 100:

| Halaman | Light | Dark |
| --- | --- | --- |
| / | 100 | 100 |
| /concepts/variables | 100 | 100 |
| /algorithms/binary-search | 100 | 100 |
| /search | 100 | 100 |

Axe (`e2e/a11y.spec.ts`): 6 halaman x light/dark, tanpa pelanggaran serious/critical. Sebelum perbaikan axe menemukan: color-contrast (home, list, detail, search), label-content-name-mismatch (tab bahasa), landmark-unique (dua `nav`), heading-order (home, algorithms).

Perbaikan U2 dan kontras (rasio dihitung, WCAG relative luminance):

| Pasangan | Rasio |
| --- | --- |
| Label bahasa lama: kuning JavaScript #F7DF1E di putih | 1.35 |
| Label bahasa baru light: zinc-700 di zinc-100 | 9.50 |
| Label bahasa baru dark: zinc-200 di zinc-800 | 11.74 |
| Badge/chip light: zinc-600 di zinc-100 (sebelumnya zinc-500, 4.39) | 7.02 |
| Teks sekunder dark: zinc-400 di zinc-900 (sebelumnya zinc-500, 3.67) | 6.75 |
| Footer dark: zinc-400 di zinc-950 | 7.59 |
| Tahun bahasa home light: zinc-600 di putih (sebelumnya zinc-400, 2.62) | 7.5+ |

Warna brand bahasa tidak lagi dipakai sebagai warna teks. Label di code block pakai teks netral dengan titik warna brand (dekoratif, `aria-hidden`), sama seperti titik di tab.

Perubahan lain: skip link "Skip to content" (fokus pertama, menuju `main#main-content`), `aria-label` pada nav (Primary, Mobile, Breadcrumb), heading berurutan (h1 lalu h2), nama tab = nama lengkap bahasa lewat teks `sr-only` (singkatan visual `aria-hidden`), `aria-controls`/`aria-labelledby` tab-panel, roving tabindex dengan panah kiri/kanan, Home, End.

## 4.2 Responsif

`e2e/responsive.spec.ts`: tanpa overflow horizontal halaman di 360, 768, 1280 px untuk home, /concepts, detail concept, /algorithms, detail algorithm, /search, dan 404 (21 tes lulus).

15 tab bahasa di mobile: satu baris yang bisa di-scroll horizontal di dalam kontainer tab (dipilih daripada dropdown karena pola tab tetap sama di semua ukuran, tidak butuh komponen baru, dan keyboard tetap native). Tab aktif ter-scroll ke terlihat (hanya kontainer, halaman tidak ikut loncat), fokus panah menggeser kontainer. Code block panjang scroll di dalam blok (`overflow-x-auto` di wrapper `pre`).

## 4.5 Bundle dan performa

Ukuran JS per route, gzip level 9, semua `script` yang dimuat sampai networkidle (sebelum dan sesudah sama: stream ini tidak mengubah bundle secara berarti, tidak ada optimasi bundle yang dilakukan):

| Route | File JS | Raw KB | Gzip KB | HTML gzip KB |
| --- | --- | --- | --- | --- |
| / | 11 | 485.1 | 146.9 | 10.1 |
| /concepts | 12 | 504.8 | 154.2 | 12.3 |
| /concepts/variables | 12 | 504.8 | 154.2 | 12.2 |
| /algorithms/binary-search | 12 | 504.8 | 154.2 | 10.4 |
| /search | 12 | 504.8 | 154.2 | 15.9 |
| 404 | 11 | 485.1 | 146.9 | 5.1 |

Lighthouse performance mobile (simulated throttling, 5-7 run per halaman, mesin sibuk):

| Halaman | Skor per run | Median |
| --- | --- | --- |
| /concepts/variables | 96, 96, 91, 93, 93 (+ 97, 94 di sapuan lain) | 93 |
| /algorithms/binary-search | 92, 93, 94, 97, 95 (+ 88, 96) | 94 |
| /search | 70, 96, 88, 84, 89 (batch 1); 71, 81, 89, 81, 84, 81, 80 (batch 2, CPU lebih sibuk) | 81-88 |

LCP 0.8-1.0 s di semua halaman. Run pertama di Chrome baru selalu terburuk (cold start, TBT 3-7 s di home dan search), jadi satu run tunggal tidak representatif.

Status target: detail >= 90 tercapai (median 93-94). /search belum konsisten >= 90 di mesin sibuk (run terbaik 96, median 81-88). Penyebab tidak dibuktikan ke satu hot spot: JS-nya sama dengan halaman detail (154 KB gzip), selisih ~5-10 poin berasal dari hidrasi 33 kartu. Perlu diukur ulang di mesin tenang atau CI sebelum optimasi (kandidat: batasi kartu awal saat query kosong).

P2 (15 snippet sebagai props client di detail): HTML detail concept 63 KB raw, 12.2 KB gzip, skor 93-97, TBT 190-490 ms. Tidak ada masalah nyata, jadi tidak dioptimasi. Semua snippet tetap di-SSR (aman untuk SEO).

CLS dengan slot iklan placeholder aktif (dev, 3 slot: sidebar, in-content, footer, tanpa DB): CLS 0 di /concepts/variables, /algorithms/binary-search, /concepts, mobile dan desktop. `AdFrame` mencadangkan `minHeight` dan `maxWidth` slot dan placeholder di-SSR. CLS prod tanpa iklan: 0 (search 0.02).

## Reproduksi

- `npm run build && npm run start -- -p 3400`, lalu `E2E_PORT=3400 npx playwright test e2e/a11y.spec.ts e2e/responsive.spec.ts`.
- Lighthouse dijalankan lewat node API dengan Chrome Playwright; dark mode lewat `--blink-settings=preferredColorScheme=1`.
