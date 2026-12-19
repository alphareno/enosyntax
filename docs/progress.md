# Progress eksekusi production-plan

Sumber: `docs/production-plan.md`. Status: todo / doing / done / blocked. Perbarui setelah tiap task.

## Asumsi

- Situs tetap statis: tanpa akun, database, API, atau input yang disimpan (Q-scope).
- Hosting Vercel (Q-host). Deploy hanya setelah aku minta.
- Node 24 (lokal v24.18.0). Next 16.x, jadi baca `node_modules/next/dist/docs/` sebelum menulis kode. Folder itu belum ada di sini, jadi `npm ci` dulu di Task 1.1.
- Remote git: `origin` ke GitLab `youralphatrial/02-enosyntax`, `github` ke `alphareno/02-enosyntax`. Docs menyebut `AlphaIsYour/enosyntax`. Repo utama belum diputuskan (Q-repo).
- Tidak ada push. Semua commit lokal, satu task satu commit, conventional commits tanpa atribusi AI.
- `docs/` masih untracked. `production-plan.md` dan `progress.md` ikut di-commit sebagai `docs:` sebelum Task 1.1, kalau kamu setuju.
- Menambah dependency baru (Playwright, test runner, dll) kutanyakan dulu per nama.
- Q-konten: verifikasi snippet dianggap blocker rilis, sesuai urutan di rencana, sampai kamu bilang lain.

## Keputusan pemilik (2026-12-19)

- Q-repo: GitHub `alphareno/enosyntax` (nama baru, tanpa `02-`) jadi repo utama. GitLab `youralphatrial/enosyntax` jadi mirror. `AlphaIsYour` suspend, semua link ke sana diganti. Rename repo di GitHub dan GitLab dilakukan pemilik. Remote lokal diubah setelah rename.
- Q-konten: keputusan diserahkan ke aku. Verifikasi seluruh 435 snippet tetap blocker, tanpa batas ukuran. Snippet yang tidak bisa diverifikasi otomatis diberi status di data, bukan disembunyikan.
- Q-domain: belum ada. Domain disediakan pemilik setelah hasil lokal bagus. Sampai itu, `metadataBase` dibaca dari env `NEXT_PUBLIC_SITE_URL`.
- Orientasi bisnis: ada placeholder slot iklan dan dashboard admin. Ini menambah scope di luar rencana awal (Q-scope berubah dari "tanpa backend"). Pemilik menyetujui dan mendelegasikan keputusan desain ke aku.
- Eksekusi: paralel lewat subagent di git worktree terpisah, aku yang merge. Pemilik hanya ingin laporan akhir.
- Batas yang tetap berlaku: tanpa push, tanpa deploy, tanpa hapus data atau branch.

## Pertanyaan terbuka

- Tidak ada yang memblokir.

## Fase 1: Fondasi

- [x] 1.1 Upgrade `next` dan `eslint-config-next` ke >= 16.5.3, `npm audit fix` (done: audit 0 vuln, test+typecheck+lint+build lulus, next 16.5.3)
- [x] 1.2 Kunci Node 24 (`engines`, `.nvmrc`), betulkan CONTRIBUTING (done)
- [x] 1.3 Pasang lagi CI (done, belum teruji di runner GitHub karena belum push)

## Swarm (mulai 2026-12-19)

Stream A (2.1-2.3), B (3.1-3.6), C (4.3, 4.4, 4.6, 4.7), D (admin dan iklan) jalan di worktree terpisah. Gelombang 2 setelah merge: 4.1, 4.2, 4.5, review OWASP, integrasi CSP dengan iklan.

## Fase 2: Konten

- [ ] 2.1 Validator meng-import data asli (todo, butuh 1.3)
- [ ] 2.2 Script syntax check snippet per bahasa via Docker (todo, butuh 2.1)
- [ ] 2.3 Perbaiki snippet yang gagal, review manual sisanya (todo, butuh 2.2)

## Fase 3: Fitur inti

- [ ] 3.1 Setup test unit + e2e Playwright (todo, butuh 1.3)
- [ ] 3.2 Fix empty state search (todo)
- [ ] 3.3 Search bahasa, filter bahasa jadi preferensi (todo)
- [ ] 3.4 Ingat bahasa (`localStorage`) dan `?lang=` (todo)
- [ ] 3.5 Shortcut `/` (todo)
- [ ] 3.6 Tangani gagal copy (todo)

## Fase 4: Hardening

- [ ] 4.1 Label, `aria-selected`, kontras (todo)
- [ ] 4.2 Cek responsif (todo)
- [ ] 4.3 `not-found.tsx`, `error.tsx` (todo)
- [ ] 4.4 Security headers (todo)
- [ ] 4.5 Ukur bundle, optimasi search (todo)
- [ ] 4.6 Sitemap, robots, `metadataBase`, OG image, favicon (blocked: Q-domain)
- [ ] 4.7 Rapikan docs dan teks (blocked: Q-repo, Q-domain)
- [ ] Review keamanan menyeluruh: OWASP Top 10, audit dependency, konfigurasi deployment (todo, akhir fase 4)

## Fase 5: Deploy

- [ ] 5.1 Deploy preview (todo, perlu izin eksplisit)
- [ ] 5.2 Production dan domain (todo, perlu izin eksplisit)
- [ ] 5.3 Analytics dan uptime monitor (todo)
- [ ] 5.4 Catatan deploy dan rollback (todo)

## Catatan

- Rencana menyarankan 5.1 dikerjakan awal, setelah fase 1. Itu mengubah urutan fase, jadi kutanyakan saat fase 1 selesai.
