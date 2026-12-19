# PRD: Slot iklan dan dashboard admin

## Tujuan

Pemilik ingin situs referensi syntax ini bisa menghasilkan uang (iklan, house ad untuk donasi atau sponsor) dan bisa dikelola tanpa deploy ulang. Targetnya satu dashboard admin kecil dan aman, plus komponen slot iklan yang tidak merusak UX baca kode.

## Bukan tujuan

- Halaman publik tidak boleh bergantung pada database saat request.
- Tidak ada HTML mentah dari admin. Embed pihak ketiga lewat konfigurasi terstruktur.
- Tidak ada library auth pihak ketiga.
- Manajemen konten ditunda ke fase 2 dan sekarang sudah ada. Lihat bagian "Fase 2: manajemen konten".

## Pengguna dan peran

| Peran | Hak |
|-------|-----|
| owner | Semua: slot iklan, pengaturan situs, audit log, kelola user |
| editor | Slot iklan, publish/unpublish dan catatan konten, lihat verifikasi dan audit log, ganti password sendiri |

Akun pertama dibuat lewat CLI (`npm run admin:create`). Owner bisa menambah dan menonaktifkan user dari dashboard.

## Fitur fase 1

1. Login, logout, ganti password, sesi di DB, rate limit login.
2. Ringkasan: jumlah concept, algorithm, bahasa, status tiap slot iklan.
3. Slot iklan: aktif/nonaktif, provider (placeholder, house ad, embed), ukuran, konfigurasi, jadwal opsional, preview.
4. Pengaturan situs: nama, URL, ID analytics, link donasi dan sponsor.
5. Status verifikasi snippet dari `scripts/verification-report.json` (kosong rapi kalau belum ada).
6. Audit log (append-only dari sisi role runtime).
7. Kelola user (owner).

## Slot iklan

| ID | Lokasi | Ukuran cadangan |
|----|--------|-----------------|
| `header-banner` | Atas konten halaman daftar dan beranda | 728x90 |
| `in-content` | Di antara contoh kode dan bagian related di halaman detail | 336x280 |
| `sidebar` | Bawah Sidebar navigasi (desktop saja) | 300x250 |
| `footer` | Atas footer di halaman konten | 728x90 |

Aturan:
- Default semua slot mati. Placeholder muncul hanya di `NODE_ENV=development` atau kalau admin mengaktifkannya.
- Ruang dicadangkan (`min-height` dan `aspect-ratio`) supaya tidak ada layout shift.
- Tidak ada slot di 404 dan halaman error (slot dipasang di halaman konten, bukan di layout).
- Script pihak ketiga hanya dimuat bila slot aktif, host script ada di allowlist `src/lib/ad-sources.ts`, dan pengunjung tidak meminta `prefers-reduced-data` atau `saveData`.
- Link iklan memakai `rel="sponsored noopener noreferrer"`.

## Keputusan

- **Statis tetap statis.** Konfigurasi iklan dibaca lewat `unstable_cache` dengan tag `ads`. Saat build tanpa DB hasilnya default (iklan mati). Admin menyimpan, lalu `revalidateTag("ads", "max")` memperbarui halaman saat dikunjungi berikutnya (stale-while-revalidate). Pilihan ini menjaga halaman tetap prerender dan murah di Vercel. Kekurangannya: perubahan butuh satu sampai dua kunjungan untuk tampil di semua halaman.
- **Jadwal iklan** dievaluasi di dalam fungsi cache dengan `revalidate` 300 detik, jadi ketepatan jadwal sekitar 5 menit.
- **Multi user sederhana** (owner dan editor), bukan akun tunggal, karena biaya tambahan kecil dan berguna kalau ada rekan.
- **Sesi di DB**: token acak 32 byte, yang disimpan hanya SHA-256-nya. Cookie `httpOnly`, `sameSite=strict`, `secure` di production, prefix `__Host-` di production.
- **Hash password** scrypt (`node:crypto`), N=2^15, r=8, p=1, salt 16 byte, perbandingan `timingSafeEqual`.
- **CSRF**: server action Next sudah mencocokkan Origin dengan Host. Ditambah cek Origin eksplisit di tiap mutation dan `sameSite=strict`.
- **Role DB**: migrasi dijalankan dengan role owner, runtime dengan role `enosyntax_app` (DML saja, `audit_logs` tanpa UPDATE/DELETE).
- **Fase 2 (manajemen konten)** dikerjakan setelahnya, lihat bagian di bawah.

## Arsitektur

```
Pengunjung --> halaman statis (ISR) --> AdSlot (server) --> getAdConfig() [unstable_cache, tag "ads"]
                                                              |  gagal/DB mati -> default (iklan mati)
Admin --> /admin/* --> proxy.ts (cek cookie ada, no-store, noindex)
                   --> DAL requireUser() (cek sesi di DB, role)  <-- semua page, server action
                   --> server action: validasi zod -> tulis DB (transaksi + audit) -> revalidateTag
```

Lapisan:
- `src/lib/db/` skema Drizzle dan klien lazy (null kalau `DATABASE_URL` kosong).
- `src/lib/auth/` password, token, sesi, rate limit, Origin check, `requireUser`.
- `src/lib/ads/` skema zod, default, getter bercache, aturan jadwal.
- `src/components/ads/` `AdSlot` (server) dan `AdEmbed` (client, memuat script).
- `src/app/admin/` UI dan server action.
- `drizzle/` migrasi SQL (additive).

## Skema DB

| Tabel | Kolom utama |
|-------|-------------|
| `admin_users` | id uuid, email unik, password_hash, role, disabled, created_at, last_login_at |
| `admin_sessions` | id uuid, user_id, token_hash unik, created_at, last_seen_at, expires_at, ip, user_agent |
| `login_attempts` | id, kind (`ip` / `account`), key_hash, success, created_at |
| `ad_slots` | id text (nama slot), enabled, provider, width, height, config jsonb, starts_at, ends_at, updated_at, updated_by |
| `site_settings` | key text, value jsonb, updated_at, updated_by |
| `audit_logs` | id, user_id, actor_email, action, target, meta jsonb, ip, created_at |

Index: `admin_sessions(token_hash)`, `login_attempts(kind, key_hash, created_at)`, `audit_logs(created_at)`.

## Threat check (STRIDE)

| Fitur | Ancaman | Mitigasi |
|-------|---------|----------|
| Login | Spoofing: tebak password | scrypt, rate limit per IP (20/15 menit) dan per akun (5/15 menit) di tabel DB, pesan error generik, verifikasi dummy bila akun tidak ada (timing seragam) |
| Login | Denial: lockout akun dengan sengaja | Hanya kegagalan dihitung, jendela 15 menit, tidak ada lockout permanen. Risiko sisa dicatat di docs/admin.md |
| Sesi | Spoofing/Tampering: curi atau pakai ulang token | Token acak 256 bit, hanya hash disimpan, cookie httpOnly dan strict, expire absolut 12 jam dan idle 2 jam, logout menghapus baris, ganti password mencabut sesi lain |
| Mutation | CSRF | Cek Origin vs Host di tiap action, sameSite=strict, action bawaan Next menolak Origin asing |
| Otorisasi | Elevation: akses tanpa role | `requireUser(role)` di setiap action dan page (bukan hanya UI). Proxy hanya cek optimistis |
| Form slot | Injection: script atau HTML dari admin | Validasi zod ketat: ID publisher/slot regex, URL harus https, host script wajib allowlist, atribut data-* dibatasi nama dan panjang. Tidak ada `dangerouslySetInnerHTML`. Teks house ad dirender sebagai teks |
| Link iklan | Tabnabbing, SEO | `rel="sponsored noopener noreferrer"`, hanya skema https |
| Audit | Repudiation: pelaku menghapus jejak | Role runtime tanpa UPDATE/DELETE di `audit_logs`, meta disaring dari kunci sensitif |
| Data pribadi | Information disclosure | Email admin dan IP (untuk sesi dan audit) saja. Rate limit menyimpan hash IP dan email. Tidak ada data pengunjung. Error DB tidak dikirim ke klien |
| Konfigurasi | Information disclosure | Secret hanya dari env, `.env*` di-gitignore, `.env.admin.example` tanpa nilai |
| Halaman admin | Info leak lewat cache/indeks | `Cache-Control: no-store`, `X-Robots-Tag: noindex`, `X-Frame-Options: DENY` di proxy |
| Upload | Tidak ada fitur upload di fase 1 | Tidak berlaku |
| DB mati | Denial pada situs publik | Getter publik menangkap error dan memakai default |

## Kriteria selesai

- `npm test`, `typecheck`, `lint`, `build` hijau, `test:admin` hijau.
- Build berhasil tanpa DB.
- Alur nyata di lokal: login, rate limit, logout, ubah slot, perubahan tampil di publik.
- `npm audit --omit=dev` dicatat.

## Fase 2: manajemen konten

Override di DB di atas konten git (`src/data` tetap sumber kebenaran). Tanpa baris override, item terbit, tidak featured, tanpa catatan.

### Fitur

1. Publish/unpublish concept dan algorithm. Item tak terbit hilang dari daftar, pencarian, sitemap, sidebar, link terkait, beranda, dan halamannya 404.
2. Featured di beranda: urutan (angka kecil dulu) dan batas `MAX_FEATURED` = 6. Item tak terbit tidak tampil walau featured.
3. Catatan editorial internal. Hanya terlihat di admin, tidak ikut cache publik, dan isinya tidak masuk audit log (hanya panjangnya).
4. Halaman `/admin/content`: semua item (concept + algorithm), filter teks, tipe, status, featured. Status verifikasi snippet per bahasa dibaca dari `scripts/verification-report.json` (toleran terhadap bentuk, kosong rapi bila tidak ada).
5. Dashboard overview: jumlah item tak terbit, snippet gagal verifikasi, 10 audit terakhir.

### Keputusan

- **Role**: editor dan owner boleh publish/unpublish dan catatan. Hanya owner boleh mengubah featured. Alasannya: publish/unpublish adalah koreksi konten yang bisa dibalik dan tercatat, sedangkan featured menentukan isi beranda (etalase dan trafik iklan), jadi itu keputusan bisnis.
- **Statis tetap statis**: state dibaca lewat `unstable_cache` dengan tag `content` (revalidate 300 detik), hanya berisi daftar tersembunyi dan featured. Simpan di admin memanggil `updateTag("content")`. Tanpa DB atau saat DB error, hasilnya `EMPTY_STATE` (semua terbit), jadi build tanpa DB tetap lengkap.
- **Batas featured** dijaga di repository dalam transaksi dengan `pg_advisory_xact_lock`, bukan hanya di UI.
- **Validasi item**: action menerima `type` dan `slug` hanya bila ada di data git.
- **Audit**: `content.publish`, `content.unpublish`, `content.feature`, `content.unfeature`, `content.note`.

### Skema tambahan

| Tabel | Kolom utama |
|-------|-------------|
| `content_overrides` | PK (type, slug), published (default true), featured, featured_order, note, updated_at, updated_by |

Migrasi `drizzle/0001_*.sql`, additive.

### Threat check (STRIDE) fase 2

| Fitur | Ancaman | Mitigasi |
|-------|---------|----------|
| Publish/unpublish | Elevation: pengguna tanpa sesi mengubah konten | `requireUser()` di setiap action, bukan hanya UI. Proxy hanya cek optimistis |
| Publish/unpublish | Tampering lewat CSRF | `assertSameOrigin()` di awal action, `sameSite=strict`, cek Origin bawaan Next |
| Publish/unpublish | Tampering: item palsu atau slug liar masuk DB | `type` dan `slug` divalidasi terhadap data git, nilai lain ditolak |
| Publish/unpublish | Denial: item penting disembunyikan | Bisa dibalik satu klik, tercatat di audit (siapa, kapan), efeknya hanya setelah revalidasi cache |
| Featured | Elevation: editor mengatur beranda | `requireUser("owner")` di action, kontrol disembunyikan untuk editor |
| Featured | Denial: beranda dibanjiri | Batas 6 di repository, diserialkan dengan advisory lock |
| Catatan | Information disclosure: catatan internal bocor ke publik | Catatan tidak masuk state cache publik, tidak dirender di halaman publik, tidak masuk audit meta |
| Catatan | Injection: XSS lewat catatan | Dirender sebagai teks oleh React, tanpa `dangerouslySetInnerHTML`, maksimal 2000 karakter |
| Audit | Repudiation | Setiap perubahan menulis `audit_logs` dalam transaksi yang sama dengan perubahan data |
| Halaman publik | Denial saat DB mati | `getContentState()` menangkap error dan memakai `EMPTY_STATE` |
| Laporan verifikasi | Tampering: file laporan rusak atau berukuran besar | Dibaca dengan try/catch, bentuk tak dikenal diabaikan, string dipotong |

## Layout (route group)

Root layout (`src/app/layout.tsx`) hanya memegang `<html>`, font, dan metadata global. Header, Footer, dan `<main>` ada di `src/app/(site)/layout.tsx`. Admin memakai `src/app/admin/layout.tsx` tanpa Header/Footer publik. URL tidak berubah. `not-found.tsx` di root memasang Header/Footer sendiri karena boundary-nya berada di atas layout `(site)`. `error.tsx` publik ada di `(site)`, `src/app/error.tsx` meneruskannya untuk admin.

## E2E admin

`e2e/admin/admin.spec.ts` (project Playwright `admin`) menjalankan alur nyata di browser: login salah dan rate limit, login benar dan logout, slot iklan tampil di publik, publish/unpublish, featured, dan pembatasan editor. Butuh Postgres lewat `TEST_DATABASE_URL`; tanpa itu spec dilewati. Di CI job `e2e` punya service Postgres. Lokal: `npm run test:e2e:admin` (membaca `.env.local`). Server uji memakai DB uji, bukan DB dev.
