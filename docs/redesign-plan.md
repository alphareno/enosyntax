# Rencana redesign EnoSyntax

Status: selesai diterapkan 2026-12-25. Acuan: exercism.org, diukur 2026-12-25 pada viewport 1440px.

## Tujuan

Lebih intuitif, informatif, dan ramah pemula. Struktur, ritme, dan kerapian mengikuti acuan. Identitas (logo, maskot, ilustrasi, bentuk khas) milik EnoSyntax sendiri.

## Token

| Hal | Acuan (terukur) | EnoSyntax sekarang | Target |
| :-- | :-- | :-- | :-- |
| Font teks | Poppins | Geist | Poppins (`next/font`) |
| Font kode | Source Code Pro | Geist Mono | Source Code Pro |
| Judul | `#130B43` | `#18181B` | `#130B43` |
| Teks isi / sekunder | `#3F3A5A` / `#5C5589` | zinc | sama dengan acuan |
| Latar halaman | `#FBFCFE` | putih | `#FBFCFE` |
| Latar info | `#E1EBFF` | biru muda | `#E1EBFF` |
| Warna utama | `#604FCD` | gradient violet ke indigo | `#7C3AED` solid, warna merek tetap |
| H2 besar / section | 39/48.75 w700, 31/43.4 w700 | 30px | 39 dan 31 |
| Judul kartu | 20/28 w600 | 16px | 20/28 w600 |
| Teks artikel | 18/28.8 | 14px sampai 18px | 18/28.8 |
| Tombol | tinggi 48, radius 5, bayangan `0 4px 6px rgba(79,114,205,.4)` | radius 12 | sama dengan acuan |
| Kartu | putih, radius 8, tanpa border, bayangan biru lembut | border abu, radius 12 | sama dengan acuan |
| Lebar konten | 1376px, margin 32 | 1232px | 1376px, margin 32 (16 di mobile) |

## Pembeda dari acuan

| Acuan | EnoSyntax |
| :-- | :-- |
| Bingkai heksagon | Tile kotak membulat dengan label kecil |
| Garis zigzag | Goresan bergelombang (`Squiggle`), tidak bergerak |
| Tokoh manusia, wajah di kurung kurawal | Maskot Eno, si kotak berlabel |

## Per halaman

- **Header:** logo dan menu di kiri, search di kanan.
- **Home:** hero dua kolom (teks kiri, ilustrasi kanan), grid 15 logo bahasa, jalur "Start here", kartu kategori dengan ikon, section compare dan mental model, penutup navy menyatu dengan footer.
- **Concepts dan Algorithms:** judul tengah, filter kata, kartu dua kolom dengan ikon, tingkat kesulitan, dan jumlah bahasa. Filter tingkat tidak dibuat karena semua topik masih beginner.
- **Detail konsep dan algoritma:** pita breadcrumb biru, tile di samping judul, kartu putih berisi artikel, kolom kanan untuk navigasi dan topik terkait. Urutan: penjelasan, mental model, kode, kesalahan umum. Kode diberi warna sintaks.
- **Search, 404, error:** ilustrasi dan gaya baru.
- **Admin:** tidak disentuh.

## Batasan

- Mode gelap tetap ada dengan token baru.
- URL lama, `?lang=`, slot iklan, dan pengaturan konten dari admin tetap berfungsi.
- Logo bahasa memakai file resmi atau berlisensi terbuka, bukan hasil AI.

## Tahap

1. Token, font, header, footer.
2. Home.
3. Daftar dan detail konsep serta algoritma.
4. Search, 404, error, gambar preview.
5. Pasang aset webp. Selama belum ada, pakai placeholder berukuran sama supaya layout tidak bergeser.

## Ukuran keberhasilan

- Token di atas dicek otomatis lewat computed style di browser.
- Screenshot 390, 768, dan 1440px diperiksa, tanpa scroll horizontal.
- Test, typecheck, lint, build, dan e2e (termasuk a11y) lolos.
- Lighthouse accessibility tetap 100, performance home minimal 90.

## Keputusan

Logo bahasa membuka halaman khusus `/languages/[id]` (15 halaman). Tautan di dalamnya membawa `?lang=`.

## Revisi 2026-12-25 (masukan pemilik)

- **Tema:** bawaan terang, tidak mengikuti OS. Tombol di header menyimpan pilihan di `localStorage` (`enosyntax:theme`). Kodenya di `src/lib/theme.ts`, varian `dark:` mengikuti `data-theme` di `<html>`.
- **Warna gelap:** latar netral (`#12131a`, kartu `#1c1e27`). Ungu hanya aksen. Footer navy di kedua tema. Nilai terbaru ada di `globals.css`.
- **Mobile (di bawah 640px):** padding sisi 12px, artikel tanpa kartu pembungkus, hero 27px, judul halaman 23px, judul bagian 20px, isi 15px, kode 13px.
- **Interaksi:** tombol turun saat ditekan, ikon dan panah bergerak saat hover, tema berganti dengan lingkaran dari tombol. Semua mati bila `prefers-reduced-motion`.

## Status loading (2026-12-25)

- **Publik:** `NavigationFeedback` menampilkan bar atas (jeda 120ms) dan skeleton halaman tujuan (jeda 350ms), dipicu `onRouterTransitionStart` di `src/instrumentation-client.ts`. Sengaja tanpa `loading.tsx`: di halaman statis itu membuat isi HTML tersembunyi sampai JavaScript jalan.
- **Admin:** `(panel)/loading.tsx`, dan semua tombol aksi memakai `SubmitButton` yang punya status proses.
- **Kilau skeleton** memakai satu elemen dengan `transform`. Versi animasi `background-position` per kotak membuat navigasi sekitar dua kali lebih lambat saat CPU sibuk.
