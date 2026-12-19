# Admin dashboard dan slot iklan

Dashboard di `/admin` mengelola slot iklan, pengaturan situs, dan melihat audit log. Situs publik tetap statis dan tetap jalan tanpa database (iklan mati).

## Jalankan lokal

Butuh Docker dan Node 24.

```bash
npm install
npm run admin:env      # buat .env.local berisi nilai acak (tidak menimpa, tidak mencetak isi)
npm run db:up          # docker compose: Postgres 17, container enosyntax-postgres, port 5433
npm run db:migrate     # migrasi Drizzle + hak minimal untuk role runtime
npm run admin:create -- --email kamu@example.com   # prompt password (min 12 karakter), role owner
npm run dev            # lalu buka http://localhost:3000/admin
```

Catatan:
- Password dibaca dari prompt tersembunyi. Untuk skrip otomatis boleh pakai `ADMIN_PASSWORD` sementara di environment, jangan simpan di file.
- Role tambahan (`--role editor`) atau user lain bisa dibuat dari menu Users oleh owner.
- Test: `npm run test:admin` (unit selalu jalan, test DB jalan bila `TEST_DATABASE_URL` ada, `.env.local` sudah mengisinya).
- Mengganti skema: ubah `src/lib/db/schema.ts`, jalankan `npm run db:generate`, commit file di `drizzle/`. Migrasi hanya additive.

## Cara kerja iklan

- Komponen `<AdSlot id="..." />` (`src/components/ads/AdSlot.tsx`) dipasang di halaman konten, bukan di layout, jadi 404 dan halaman error tidak pernah memuat iklan.
- Slot: `header-banner`, `in-content`, `sidebar`, `footer`. Tambah slot baru di `SLOT_IDS` dan `SLOT_META` (`src/lib/ads/schema.ts`), lalu pasang `<AdSlot>` di halaman.
- Konfigurasi dibaca lewat `unstable_cache` (tag `ads`, revalidate 300 detik). Simpan di admin memanggil `updateTag("ads")`, jadi kunjungan berikutnya ke tiap halaman membangun ulang dengan konfigurasi baru. Tanpa DB atau saat DB error, hasilnya default: semua slot mati.
- Provider: `placeholder`, `house` (banner sendiri untuk donasi atau sponsor), `adsense`, dan `script` generik (host harus ada di allowlist).
- Placeholder default hanya terlihat saat `npm run dev`. Di production slot tampil bila diaktifkan admin.
- Ukuran dicadangkan (`min-height`, `max-width`) untuk mencegah layout shift. Script pihak ketiga dimuat `lazyOnload`, dan dilewati bila pengunjung memakai `prefers-reduced-data` atau Save-Data.
- Link house ad memakai `rel="sponsored noopener noreferrer"`.

### Menambah jaringan iklan

1. Tambah host script di `AD_SCRIPT_HOSTS` (atau env `AD_EXTRA_SCRIPT_HOSTS`, pisah koma) di `src/lib/ad-sources.ts`.
2. Sambungkan `adCspSources()` ke `src/lib/csp.ts` (script-src, frame-src, img-src, connect-src). Tanpa ini browser akan memblokir iklan pihak ketiga.
3. Isi konfigurasi lewat Admin > Ad slots.

## Deploy (Vercel + Postgres terkelola)

1. Buat database di Neon atau Vercel Postgres. Buat dua role: owner (migrasi) dan app (runtime, hak DML saja). Di Neon: role app dibuat dari console, lalu jalankan `npm run db:migrate` dengan `APP_DB_USER` berisi nama role itu supaya grant otomatis diterapkan.
2. Environment variable di Vercel (isi nilai di dashboard Vercel, jangan di repo):
   - `DATABASE_URL`: koneksi role app (pakai connection pooler).
   - `DATABASE_MIGRATE_URL`: koneksi role owner, hanya untuk menjalankan migrasi dari mesin lokal atau CI.
   - `AD_EXTRA_SCRIPT_HOSTS`: opsional.
3. Jalankan migrasi dari lokal: `DATABASE_MIGRATE_URL=... APP_DB_USER=... npm run db:migrate`.
4. Buat akun owner pertama: `DATABASE_MIGRATE_URL=... npm run admin:create -- --email kamu@domain`.
5. Deploy. `scripts/verification-report.json` dibaca dari filesystem; kalau tidak ikut ter-deploy, halaman Verification menampilkan kosong.

Env lengkap ada di `.env.admin.example`.

## Model ancaman singkat

Lengkap di `docs/prd-admin.md`. Ringkasnya:

| Risiko | Penanganan |
|--------|------------|
| Tebak password | scrypt, rate limit per IP dan per akun di DB, pesan error generik, waktu respons seragam |
| Curi sesi | token acak 256 bit, hanya hash di DB, cookie httpOnly + strict + `__Host-` di production, expire 12 jam absolut dan 2 jam idle |
| CSRF | cek Origin vs Host di setiap action, sameSite=strict |
| Akses tanpa hak | `requireUser(role)` di server pada setiap page dan action, proxy hanya pemeriksaan awal |
| Injeksi script iklan | tanpa HTML mentah, validasi zod, allowlist host, atribut `data-*` saja |
| Jejak dihapus | role runtime tanpa UPDATE/DELETE di `audit_logs` |
| DB mati | situs publik memakai default |

Risiko sisa:
- Rate limit per akun bisa dipakai untuk mengunci akun target selama 15 menit (hanya kegagalan yang dihitung, tidak ada lockout permanen).
- IP klien dibaca dari `x-real-ip` atau `x-forwarded-for`. Aman di Vercel. Di self-host tanpa proxy tepercaya, header ini bisa dipalsukan sehingga batas per IP bisa dihindari, batas per akun tetap berlaku.
- Tidak ada 2FA. Pertimbangkan sebelum menambah banyak user.
- Layar admin menutup layout publik dengan overlay `fixed` (root layout milik stream lain). Pecah root layout dengan route group untuk memisahkannya sepenuhnya.
- Perubahan iklan tampil di halaman publik setelah halaman itu dikunjungi lagi (cache per halaman), bukan serentak.
