# Verifikasi snippet

Laporan dibuat oleh `npm run verify:snippets` (script: `scripts/verify-snippets.mjs`). Data mesin ada di `scripts/verification-report.json`.

Metode: tiap bahasa dicek dalam satu container resmi (`--network none`, memory 6g, timeout per snippet). Kode snippet tidak dijalankan, hanya compile, type check, atau syntax check. Level `compile` berarti type check penuh oleh compiler, `syntax` berarti parser saja (JS, Python, Ruby, PHP, Bash).

Fragmen yang tidak berdiri sendiri dibungkus otomatis (kolom Wrapper): `as-is` dicek apa adanya, `wrapped:*` dimasukkan ke main/class/contract dengan import standar ditambahkan. Artinya snippet verified tetap boleh tanpa boilerplate di halaman, selama isinya valid di dalam wrapper.

Snippet dengan stub (identifier ilustratif yang dideklarasikan di wrapper, lihat scripts/verify-overrides.json): 40.

Total: 435. Verified: 435. Failed: 0. Excluded: 0.

## Per bahasa

| Bahasa | Level | Image | Versi | Verified | Failed | Excluded | as-is | wrapped |
|---|---|---|---|---|---|---|---|---|
| JavaScript | syntax | node:24-slim | v24.24.0 | 29 | 0 | 0 | 29 | 0 |
| TypeScript | compile | node:24-slim | Version 5.9.3 | 29 | 0 | 0 | 29 | 0 |
| Python | syntax | python:3.13-slim | Python 3.13.18 | 29 | 0 | 0 | 29 | 0 |
| Java | compile | eclipse-temurin:21-jdk | javac 21.0.13.1 | 29 | 0 | 0 | 0 | 29 |
| Go | compile | golang:1.24 | go version go1.24.13 linux/amd64 | 29 | 0 | 0 | 0 | 29 |
| Rust | compile | rust:1-slim | rustc 1.100.1 (20ddd0171 2026-11-25) | 29 | 0 | 0 | 0 | 29 |
| Ruby | syntax | ruby:3.4-slim | ruby 3.4.13 (2026-11-19 revision 48857d6f2e) +PRISM [x86_64-linux] | 29 | 0 | 0 | 29 | 0 |
| PHP | syntax | php:8.4-cli | PHP 8.4.29 (cli) (built: Dec 17 2026 14:50:12) (NTS) | 29 | 0 | 0 | 29 | 0 |
| C | compile | gcc:14 | gcc (GCC) 14.4.0 | 29 | 0 | 0 | 0 | 29 |
| C++ | compile | gcc:14 | g++ (GCC) 14.4.0 | 29 | 0 | 0 | 0 | 29 |
| C# | compile | mcr.microsoft.com/dotnet/sdk:9.0 | 9.0.321 | 29 | 0 | 0 | 0 | 29 |
| Kotlin | compile | enosyntax-verify-kotlin:2.1.21 | info: kotlinc-jvm 2.1.21 (JRE 21.0.13.1+2-LTS) | 29 | 0 | 0 | 0 | 29 |
| Swift | compile | swift:6.0 | Swift version 6.0.3 (swift-6.0.3-RELEASE) | 29 | 0 | 0 | 29 | 0 |
| Solidity | compile | ethereum/solc:0.8.28-alpine | Version: 0.8.28+commit.7893614a.Linux.g++ | 29 | 0 | 0 | 2 | 27 |
| Bash | syntax | bash:5.2 | GNU bash, version 5.2.37(1)-release (x86_64-pc-linux-musl) | 29 | 0 | 0 | 29 | 0 |

## Pengecualian

Tidak ada.

## Batas verifikasi

- Level `syntax` (JavaScript, Python, Ruby, PHP, Bash) hanya membuktikan kode bisa di-parse. Nama yang tidak ada atau salah tipe tidak terdeteksi. Level `compile` membuktikan compiler menerima kode di dalam wrapper.
- Go: checker `scripts/lib/gocheck.go` memakai `go/types` dan mengabaikan error "declared and not used". Fragmen sering menulis `x := 1` tanpa memakainya.
- C, C++, Java: wrapper menambah `#include` atau `import` standar yang dipakai fragmen. Snippet verified tidak menjamin header atau import itu tertulis di snippet.
- C#: wrapper `wrapped:class` memindahkan method bermodifier ke class dan statement ke `Main`, karena local function tidak boleh overload.
- Kotlin: tidak ada image resmi dengan kotlinc terbaru. Image lokal dibangun dari `eclipse-temurin:21-jdk` + kotlinc 2.1.21 (`scripts/docker/kotlin.Dockerfile`), dibangun otomatis kalau belum ada.
- Snippet bertanda `stubbed` memakai identifier ilustratif (misal `getScore()`, `user`, `Gson`) yang dideklarasikan di wrapper lewat `scripts/verify-overrides.json`. Kodenya tidak diubah.
- Tidak ada snippet yang di-exclude: semua 435 lolos lewat wrapper atau stub.

## Review manual

- Perbaikan pada snippet (20), semuanya kode yang memang salah di bahasa tujuan: `primitive-data-types` (C#, Solidity), `arrays-lists` (Java, Go, C#), `maps-objects-dictionaries` (Rust, C#), `if-else` (Ruby), `foreach-iteration` (Rust), `functions` (Rust), `return-values` (PHP), `class-object-basics` (Java, Kotlin), `exceptions-error-handling` (Go, Kotlin), `file-io-basics` (Go, Kotlin, Swift), `string-formatting` (Java, Go).
- Contoh bug yang ditemukan: statement ekspresi yang tidak valid di Java dan C# (`numbers[0];`), `if` Ruby tanpa `end`, fungsi PHP `log` bentrok dengan fungsi bawaan, `err :=` dua kali di Go, import `log` hilang di Go, closure Rust tanpa tipe yang tidak bisa di-infer, `use after move` di Rust, supertype Kotlin di baris baru, dua `class User` di satu snippet Kotlin.
- 13 algoritma di JavaScript, Python, Ruby, dan PHP dijalankan sungguhan di container (`--network none`, memory 512m, timeout 10 detik). Semua jalan tanpa error dan output yang tercetak cocok dengan komentar hasil di snippet pada pengecekan mata. Bahasa lain hanya compile.
- Konsep dan algoritma lain ditinjau lewat error compiler, bukan baca satu per satu. Teks penjelasan (description, mentalModel) tidak diperiksa di task ini.
