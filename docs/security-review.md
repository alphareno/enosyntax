# Review keamanan (OWASP Top 10:2021)

Tanggal 2026-12-19, master setelah merge swarm. Cakupan: situs publik, admin di `/admin`, dependency, konfigurasi header. Metode: baca kode `src/lib/auth`, `src/lib/ads`, `src/lib/content`, `src/app/admin/_actions`, `src/proxy.ts`, `src/lib/csp.ts`, grep pola berbahaya, `npm audit`, dan hasil test (admin 49/49, e2e 60/60). Belum ada pentest dinamis atau tool SAST. Review ini membaca kode, bukan menjamin tidak ada celah.

| ID | Kategori | Temuan | Status |
| :-- | :-- | :-- | :-- |
| A01 | Broken access control | Semua server action memanggil `assertSameOrigin()` dan `requireUser()` (ads 3, auth 8, content 7, settings 3, users 5 pemanggilan). `featured` dan settings dan users hanya owner. Proxy hanya cek awal. Editor ditolak di settings dan users, dibuktikan e2e. | OK |
| A02 | Cryptographic failures | Password scrypt N=2^15, token sesi 256 bit, hanya hash SHA-256 yang disimpan, cookie `__Host-` httpOnly secure SameSite=Strict di production. HSTS di production. | OK |
| A03 | Injection | Query lewat Drizzle dan tagged template terparameter. Tanpa `dangerouslySetInnerHTML`, `eval`, `innerHTML`, atau `child_process` di `src`. Konfigurasi iklan divalidasi zod (https saja, `javascript:` ditolak, host script allowlist, atribut `data-*` saja). `?lang=` divalidasi terhadap daftar bahasa. | OK |
| A04 | Insecure design | STRIDE per fitur ada di `docs/prd-admin.md`. Publik tidak bergantung DB saat request. Rate limit login per akun dan per IP di DB. | OK |
| A05 | Security misconfiguration | CSP enforce, nosniff, Referrer-Policy, X-Frame-Options DENY, `frame-ancestors 'none'`, Permissions-Policy, `X-Powered-By` mati. Sumber iklan masuk CSP hanya bila `ENABLE_AD_CSP=true`. Sisa: `script-src` dan `style-src` memakai `'unsafe-inline'` karena situs statis tanpa nonce. | Risiko sisa |
| A06 | Vulnerable components | `npm audit --omit=dev` 0 vulnerability. `npm audit` penuh: 4 moderate di dev tool (`esbuild <=0.24.2` lewat `drizzle-kit`), tidak masuk bundle production. Perbaikannya butuh `npm audit fix --force` (breaking), jadi ditunda. `next` 16.5.3. | Risiko sisa (dev only) |
| A07 | Identification and authentication failures | Pesan login generik, verifikasi dummy menyamakan waktu respons, sesi absolut 12 jam dan idle 2 jam, ganti password mencabut sesi lain. Sisa: tanpa 2FA, dan kegagalan login bisa dipakai mengunci akun target 15 menit. | Risiko sisa |
| A08 | Software and data integrity | `package-lock.json` di-commit, CI memakai `npm ci`. Script iklan pihak ketiga hanya dari allowlist. Tanpa SRI untuk script iklan (tidak praktis untuk AdSense). | Risiko sisa |
| A09 | Logging and monitoring | Audit log untuk perubahan admin (tabel tanpa UPDATE dan DELETE untuk role runtime, diuji). Percobaan login gagal tercatat di tabel rate limit. Belum ada alert atau monitoring error produksi (tugas 5.3). | Belum lengkap |
| A10 | SSRF | Server tidak mengambil URL dari input pengguna. Tidak ada fetch keluar dari konfigurasi admin. | OK |

## Risiko sisa dan keputusan

1. IP klien dibaca dari `x-real-ip` atau `x-forwarded-for`. Aman di Vercel yang menimpa header itu. Di self-host tanpa proxy tepercaya, IP bisa dipalsukan. Rate limit per akun tetap berlaku.
2. CSP memakai `'unsafe-inline'`. Menghapusnya butuh nonce lewat `proxy.ts`, yang memaksa dynamic rendering dan merusak halaman statis. Dipilih tetap statis.
3. Tanpa 2FA untuk admin. Tambahkan TOTP sebelum akun admin banyak.
4. Perubahan iklan dan konten tampil per halaman sampai 5 menit setelah disimpan (revalidate 300 detik).
5. `.env.local` berisi kredensial lokal dan di-ignore git. Production memakai env var Vercel, tanpa nilai di repo. `git ls-files` tidak menemukan file `.env`.

## Yang belum dicek

- Pentest dinamis (ZAP atau sejenisnya) dan SAST (misal ASH, Semgrep).
- Header di domain production, karena domain belum ada.
- Konfigurasi Vercel dan Postgres terkelola.
