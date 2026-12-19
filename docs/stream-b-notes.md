# Catatan stream B (fitur inti)

## Test

- Unit dan komponen: `npm run test:unit` (Vitest, jsdom, Testing Library). File `src/**/*.test.{ts,tsx}`.
- E2E: `npm run test:e2e` (Playwright, Chromium, port 3100). Config menjalankan `npm run build && npm run start -p 3100`. Di lokal server yang sudah jalan di 3100 dipakai ulang.
- `npm test` tetap validator data.
- Vitest dipin ke `^4`: vitest 5 meminta `@types/node` >= 22, sedangkan repo masih di `^20`.

## Search

- `src/app/search/page.tsx` jadi server component. Index ringan dibangun saat build (`src/lib/search-index.ts`): judul, slug, tipe, kategori, deskripsi, difficulty, kompleksitas, dan daftar id bahasa. Snippet kode tidak ikut ke client.
- Logika filter ada di `src/lib/search.ts` (murni, mudah dites). Query juga mencocokkan nama dan id bahasa.
- Filter bahasa dihapus karena semua item punya 15 bahasa. Gantinya select "Preferred language" yang mengatur tab default di halaman detail.

Ukuran halaman `/search` (build produksi, JS yang dimuat halaman, gzip):

| | Sebelum | Sesudah |
| :-- | --: | --: |
| JS | 268.7 KB | 185.7 KB |
| JS (raw) | 914.9 KB | 599.2 KB |
| HTML | 11.6 KB | 15.6 KB |

HTML naik karena payload index ikut tersaji. Net turun sekitar 79 KB gzip. Tugas 4.5 masih bisa memangkas lebih jauh (mis. lazy render kartu).

## Preferensi bahasa

- `src/lib/language-pref.ts`: store kecil berbasis `useSyncExternalStore`. Render server dan hydration awal selalu null (tab pertama), nilai asli masuk setelah mount, jadi tidak ada hydration mismatch.
- Urutan: `?lang=` valid, lalu `localStorage`. Nilai di luar daftar bahasa diabaikan. `?lang=` yang valid ikut disimpan.
- `localStorage` yang melempar error ditangani, pilihan tetap hidup di memori selama sesi.
- `?lang=` dibaca sekali per page load (bukan saat navigasi client-side).

## Shortcut dan copy

- `/` dipasang di `Header` (ada di layout, jadi aktif di semua halaman). Di luar `/search` pindah ke `/search`; di `/search` fokus ke input. Diabaikan saat mengetik di input, textarea, select, contenteditable, atau dengan modifier.
- Copy: `navigator.clipboard`, lalu fallback `document.execCommand("copy")`, lalu pesan di UI ("Couldn't copy...").
