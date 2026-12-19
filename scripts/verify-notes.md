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
