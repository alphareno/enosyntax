# Deploy

Panduan deploy EnoSyntax ke Vercel. Repo utama: <https://github.com/alphareno/enosyntax>. Mirror: <https://gitlab.com/youralphatrial/enosyntax>.

## Prasyarat

- Node.js 24 (`.nvmrc`).
- `npm test`, `npm run typecheck`, `npm run lint`, dan `npm run build` lolos di lokal atau CI.

## Environment variable

| Nama | Wajib | Isi |
| :-- | :-: | :-- |
| `NEXT_PUBLIC_SITE_URL` | ya untuk production | URL publik tanpa slash akhir, misal `https://contoh.com`. Dipakai canonical, Open Graph, sitemap, robots. Tanpa ini semua link menunjuk `http://localhost:3000`. |

`NEXT_PUBLIC_*` dibaca saat build. Ubah nilainya, lalu redeploy.

Variable dari stream lain (database admin, iklan) didokumentasikan di `.env.example` dan README masing-masing saat fiturnya masuk.

## Deploy pertama ke Vercel

1. Di Vercel, `Add New > Project`, pilih repo `alphareno/enosyntax`.
2. Framework preset: Next.js. Build command dan output biarkan default.
3. Isi `NEXT_PUBLIC_SITE_URL` untuk environment Production. Untuk Preview, biarkan kosong atau isi URL preview.
4. Deploy. Setiap push ke `master` jadi deployment production, branch lain dan PR jadi preview.

CLI sebagai alternatif: `vercel` (preview) dan `vercel --prod`.

## Smoke test setelah deploy

```bash
BASE=https://contoh.com
curl -sI $BASE/ | grep -iE "content-security-policy|strict-transport|x-content-type|x-frame"
curl -s $BASE/sitemap.xml | head
curl -s $BASE/robots.txt
curl -s -o /dev/null -w "%{http_code}\n" $BASE/tidak-ada   # harus 404
SITE_TEST_URL=$BASE npm run test:site
```

## Content Security Policy

Aturan ada di satu file: `src/lib/csp.ts`. Slot iklan atau analytics yang butuh domain luar ditambahkan ke `EXTRA_SOURCES` di file itu (misal `script-src`, `frame-src`, `connect-src`), lalu redeploy. Cek console browser tidak ada violation sebelum rilis.

Catatan: situs ini statis, jadi CSP memakai `'unsafe-inline'` untuk script dan style bawaan Next. Nonce per-request butuh dynamic rendering dan membuang keuntungan static.

## Domain

1. Vercel, project, `Settings > Domains`, tambahkan domain.
2. Atur DNS sesuai instruksi Vercel: record `A` ke `76.76.21.21` untuk apex, atau `CNAME` ke `cname.vercel-dns.com` untuk subdomain. Nilai final ikuti yang tampil di dashboard.
3. Tunggu sertifikat HTTPS terbit.
4. Set `NEXT_PUBLIC_SITE_URL` ke domain final, redeploy, lalu cek `/sitemap.xml` memakai domain baru.
5. Daftarkan sitemap `https://domain/sitemap.xml` di Google Search Console.

## Rollback

Dashboard: `Deployments`, pilih deployment lama yang sehat, `Promote to Production` (atau `Instant Rollback`).

CLI:

```bash
vercel ls                      # lihat deployment
vercel rollback <deployment-url>
```

Setelah rollback, perbaiki masalah di branch, tunggu CI hijau, lalu merge lagi. Variable lingkungan tidak ikut kembali, jadi cek `NEXT_PUBLIC_SITE_URL` kalau berubah.

## Mirror GitLab

GitHub adalah sumber utama. GitLab hanya mirror, jangan commit langsung ke sana.

Sinkron manual:

```bash
git remote add gitlab https://gitlab.com/youralphatrial/enosyntax.git   # sekali saja
git push gitlab master --tags
```

Otomatis: di GitLab, `Settings > Repository > Mirroring repositories`, arah `Pull` dari GitHub, atau pasang job `git push gitlab` di CI GitHub memakai token yang disimpan sebagai secret repo. Jangan taruh token di repo.
