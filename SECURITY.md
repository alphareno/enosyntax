# Security Policy

## Supported Versions

EnoSyntax is a static web application. Only the latest version on the `master` branch is actively maintained with security updates.

| Version | Supported          |
| ------- | ------------------ |
| Latest  | :white_check_mark: |
| < 0.1.0 | :x:                |

## Reporting a Vulnerability

If you discover a security vulnerability within EnoSyntax, please **do not** open a public issue.

Laporkan lewat GitHub private vulnerability reporting:

<https://github.com/alphareno/enosyntax/security/advisories/new>

Laporan itu privat sampai maintainer membukanya. Jangan kirim detail kerentanan lewat issue, discussion, atau pull request publik.

Please include:
- A description of the vulnerability and its potential impact.
- Steps to reproduce or proof-of-concept code.
- Any suggestions for mitigation or remediation.

We will acknowledge receipt of your vulnerability report within 48 hours and provide a timeline for fixes.

## Scope

Situs ini statis dan tidak menyimpan data pengguna. Laporan yang paling relevan: XSS, bypass CSP atau security header, dependency dengan CVE yang bisa dieksploitasi, dan kebocoran secret di repo.
