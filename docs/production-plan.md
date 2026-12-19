# Rencana menuju production: EnoSyntax

Audit 2026-12-17, commit `9eb695d`. Verifikasi dijalankan di clone sementara (Node 24.18, npm 11.17).

| Cek | Hasil |
| :-- | :-- |
| `npm ci` | OK, ada warning `allow-scripts` untuk `sharp` dan `unrs-resolver` |
| `npm test` | Lulus (validasi data berbasis regex) |
| `typecheck`, `lint` | Tidak ada error |
| `build` | Lulus, 36 halaman statis |
| `npm audit` | 19 temuan (2 critical, 8 high). Production saja: 7 (1 critical, 4 high) |

Belum diuji: tampilan di browser dan device, Lighthouse, kebenaran snippet.

## 1. Status saat ini

**Jalan**
- Landing, katalog concept (16) dan algorithm (13), halaman detail SSG.
- 435 snippet: semua 29 item punya 15 bahasa.
- Tab bahasa, tombol copy, mental model, common mistakes, related links.
- Search client-side dengan filter tipe.
- Dark mode mengikuti setting OS.

**Setengah jadi**
- Search: placeholder menyebut bahasa, tapi nama bahasa tidak dicari.
- Filter bahasa tidak menyaring apa pun karena semua item punya semua bahasa.
- Header menampilkan shortcut `/`, tapi tidak ada key handler.
- Empty state search hilang saat filter tipe aktif dan hasil hanya ada di tipe lain (halaman kosong).
- CI: workflow dihapus di `9eb695d`, README masih memajang badge-nya.
- SEO: title dan description ada, sisanya belum.

**Belum ada**
- Halaman `not-found` dan `error` sendiri, sitemap, robots, OG image, `metadataBase`.
- Favicon dan logo sendiri (masih default, logo pakai icon Lucide).
- Security headers, monitoring, analytics, unit test, e2e test.
- URL production.

**Asumsi**
- Tetap situs statis: tanpa akun, database, API, atau input yang disimpan.
- Hosting di Vercel.
- UI berbahasa Inggris.
- "Production" berarti publik, bisa diindeks, dan isinya bisa dipercaya.

## 2. Gap analysis

B = Blocker, P = Penting, N = Nice to have.

| ID | Area | Temuan | Prio |
| :-- | :-- | :-- | :-: |
| S1 | Keamanan | `next@16.2.9` kena advisory critical (termasuk RCE di Image Optimization, cache poisoning SSG). Fix: 16.5.3. App ini tidak memakai `next/image` atau Server Actions, jadi paparan nyata kemungkinan lebih kecil, tapi tetap harus naik | B |
| S2 | Keamanan | Dependency lain rentan: `nanoid`, `source-map-js`, `postcss`, `sharp`; dev: `cross-spawn` (critical), `zod`, `js-yaml`, dll | P |
| S3 | Keamanan | Tidak ada security headers (CSP, `X-Content-Type-Options`, `Referrer-Policy`, frame protection) | P |
| S4 | Keamanan | `SECURITY.md` tidak memberi kontak atau link pelaporan yang konkret | N |
| - | Keamanan | Auth, otorisasi, validasi input server: tidak relevan (tanpa backend). Secret: tidak ditemukan pemakaian env, `.env*` sudah di-ignore | - |
| F1 | Fitur | Bug empty state search (lihat bagian 1) | P |
| F2 | Fitur | Search tidak mencari nama bahasa; filter bahasa tidak berguna | P |
| F3 | Fitur | Pilihan bahasa tidak diingat antar halaman dan tidak bisa di-share lewat URL. Ini alur inti: pengguna biasanya fokus ke 1 atau 2 bahasa | P |
| F4 | Fitur | Shortcut `/` palsu | P |
| F5 | Fitur | Syntax highlighting belum ada | N |
| F6 | Fitur | Perbandingan side-by-side belum ada (README menyebut "side-by-side", UI-nya tab) | N |
| D1 | Data | 435 snippet belum pernah diverifikasi compile atau run. Untuk situs referensi, kode salah merusak nilai utamanya | B |
| D2 | Data | Validator berbasis regex: tidak cek bahasa duplikat atau kurang, `relatedConcepts` yang rusak, atau konsistensi `category` | P |
| - | Data | Skema DB, migrasi, backup: tidak relevan. Konten ada di git | - |
| Q1 | Kualitas | Tidak ada unit atau e2e test | P |
| Q2 | Kualitas | `CodeBlock` tidak menangani kegagalan `navigator.clipboard` | P |
| Q3 | Kualitas | Tidak ada `error.tsx` atau `not-found.tsx` sendiri | P |
| P1 | Performa | Search page mengirim seluruh data (termasuk semua snippet) ke client. Ukur dulu, pisahkan metadata kalau berat | P |
| P2 | Performa | Detail page mengirim 15 snippet sebagai props client | N |
| U1 | A11y | Input, select, tombol clear, dan tombol menu tanpa label; tab bahasa tanpa `aria-selected` | P |
| U2 | A11y | Label bahasa pakai warna brand sebagai teks; kuning JavaScript di latar terang tidak terbaca | P |
| U3 | UX | Responsif belum diuji di device; 15 tab wrap jadi beberapa baris di mobile | P |
| U4 | UX | Tidak ada toggle dark mode manual | N |
| E1 | Deploy | Belum ada deployment, domain, atau URL production | B |
| E2 | Deploy | Tidak ada CI | P |
| E3 | Deploy | Versi Node tidak dikunci (`engines`, `.nvmrc`); CONTRIBUTING menyebut Node 18 padahal Next 16 butuh minimal 20.9 | P |
| E4 | Deploy | SEO: sitemap, robots, `metadataBase`, OG image, favicon | P |
| E5 | Deploy | Tidak ada analytics atau monitoring error dan uptime | P |
| O1 | Docs | "Live Demo" ke localhost, badge CI mati, link GitHub footer ke `github.com` polos | P |
| O2 | Docs | URL repo di docs (`AlphaIsYour`) tidak cocok dengan remote (`alphareno` di GitHub, `youralphatrial` di GitLab) | P |
| O3 | Docs | Teks "8+ languages" di halaman algorithms (harusnya 15); angka lain hardcoded | P |
| O4 | Docs | Belum ada catatan cara deploy dan rollback | N |

## 3. Keputusan pengembangan

Urutan:
1. **Upgrade dependency dan hidupkan CI.** Murah, menutup risiko terbesar, dan jadi pengaman untuk perubahan berikutnya.
2. **Verifikasi konten.** Pekerjaan terbesar dan tidak bergantung pada UI, jadi bisa paralel dengan fase 3.
3. **Perbaiki alur inti** (search dan preferensi bahasa).
4. **Hardening lalu deploy.**

**Out of scope:** akun, database, API, bookmark, PWA, bahasa baru, algorithm baru, side-by-side compare, syntax highlighting, toggle tema, i18n.

## 4. Rencana bertahap

Usaha: S < setengah hari, M 1 sampai 2 hari, L > 2 hari (hitungan kerja satu orang).

### Fase 1: Fondasi

| Tugas | Temuan | Size | Butuh | Selesai kalau |
| :-- | :-- | :-: | :-- | :-- |
| 1.1 Upgrade `next` dan `eslint-config-next` ke >= 16.5.3, `npm audit fix` | S1, S2 | S | - | `npm audit --omit=dev` tanpa high/critical; test, typecheck, lint, build lulus |
| 1.2 Kunci Node 24 (`engines`, `.nvmrc`), betulkan CONTRIBUTING | E3 | S | - | CI dan docs memakai versi yang sama |
| 1.3 Pasang lagi CI (test, typecheck, lint, build, audit) | E2 | S | 1.1, 1.2, Q-repo | PR dengan error type atau slug rusak gagal di CI |

Sebelum menulis kode, baca guide di `node_modules/next/dist/docs/` (sesuai `AGENTS.md`).

### Fase 2: Konten

| Tugas | Temuan | Size | Butuh | Selesai kalau |
| :-- | :-- | :-: | :-- | :-- |
| 2.1 Validator meng-import data asli, bukan regex | D2 | M | 1.3 | Gagal untuk: bahasa kurang atau duplikat, related slug rusak, category salah (dibuktikan dengan fixture rusak) |
| 2.2 Script compile/syntax check snippet per bahasa via Docker | D1 | L | 2.1 | Laporan lulus/gagal untuk 435 snippet; fragmen yang tidak bisa berdiri sendiri diberi wrapper atau dicatat |
| 2.3 Perbaiki snippet yang gagal dan review manual sisanya | D1 | M-L | 2.2 | 0 snippet gagal; pengecualian terdokumentasi |

Ukuran 2.3 bergantung hasil 2.2.

### Fase 3: Fitur inti

| Tugas | Temuan | Size | Butuh | Selesai kalau |
| :-- | :-- | :-: | :-- | :-- |
| 3.1 Setup test (unit + e2e Playwright) | Q1 | M | 1.3 | Jalan di CI |
| 3.2 Fix empty state search (test gagal dulu) | F1 | S | 3.1 | Kombinasi query dan filter tanpa hasil selalu menampilkan pesan |
| 3.3 Search bahasa; ganti filter bahasa jadi preferensi bahasa | F2 | S | 3.1 | Mengetik "rust" memberi hasil; tidak ada kontrol yang tidak berefek |
| 3.4 Ingat bahasa pilihan (`localStorage`) dan dukung `?lang=` | F3 | M | 3.3 | Pilih Go, pindah halaman, tetap Go; URL `?lang=go` membuka tab Go |
| 3.5 Shortcut `/` | F4 | S | 3.1 | `/` membuka search dengan input fokus, tidak aktif saat sedang mengetik |
| 3.6 Tangani gagal copy | Q2 | S | 3.1 | Clipboard ditolak memunculkan pesan, bukan error di console |

### Fase 4: Hardening

| Tugas | Temuan | Size | Butuh | Selesai kalau |
| :-- | :-- | :-: | :-- | :-- |
| 4.1 Label, `aria-selected`, kontras | U1, U2 | M | 3.4 | Lighthouse accessibility >= 95 di home, detail, search (light dan dark) |
| 4.2 Cek responsif | U3 | S | 4.1 | Tanpa overflow horizontal halaman di 360, 768, 1280 px |
| 4.3 `not-found.tsx`, `error.tsx` | Q3 | S | - | URL ngawur menampilkan halaman 404 bermerek dengan link balik |
| 4.4 Security headers | S3 | S-M | 1.1 | Header muncul di response; tidak ada violation CSP di console |
| 4.5 Ukur bundle, optimasi search kalau perlu | P1 | S-M | 3.3 | Lighthouse performance mobile >= 90 di search |
| 4.6 Sitemap, robots, `metadataBase`, OG image, favicon | E4 | M | Q-domain | `/sitemap.xml` berisi semua halaman; preview link tampil benar |
| 4.7 Rapikan docs dan teks | O1, O2, O3, S4 | S | Q-repo, Q-domain | Tidak ada link mati atau angka yang salah |

### Fase 5: Deploy

| Tugas | Temuan | Size | Butuh | Selesai kalau |
| :-- | :-- | :-: | :-- | :-- |
| 5.1 Deploy preview | E1 | S | Fase 1 | URL preview lolos smoke test semua route |
| 5.2 Production dan domain | E1 | S | Fase 2 sampai 4 | Domain melayani HTTPS; rollback sudah dicoba sekali |
| 5.3 Analytics dan uptime monitor | E5 | S | 5.2 | Page view tercatat; alert uptime teruji |
| 5.4 Catatan deploy dan rollback | O4 | S | 5.2 | Ada di `docs/` |

5.1 sebaiknya dikerjakan lebih awal, segera setelah fase 1.

## 5. Risiko dan pertanyaan terbuka

| Risiko | Mitigasi |
| :-- | :-- |
| Upgrade Next mengubah perilaku | CI dan preview dulu; baca release notes |
| Verifikasi snippet membengkak (15 toolchain, Swift dan Solidity paling merepotkan) | Mulai dari bahasa populer; sisanya review manual |
| CSP memblokir script inline Next | Uji di preview; mulai dengan report-only |
| Konten basi saat bahasa rilis versi baru | Catat versi target per bahasa; check snippet di CI |

**Pertanyaan**
- **Q-repo:** repo utama yang mana: GitHub `alphareno`, `AlphaIsYour`, atau GitLab? Menentukan CI dan semua link.
- **Q-host:** Vercel oke? Untuk traffic komersial (termasuk donasi), cek syarat plan Hobby.
- **Q-domain:** sudah punya domain?
- **Q-konten:** setuju verifikasi snippet jadi blocker? Kalau mau rilis cepat, alternatifnya verifikasi 5 bahasa terpopuler dulu dan beri label "unverified" untuk sisanya.
- **Q-scope:** memang tetap tanpa akun dan backend?
