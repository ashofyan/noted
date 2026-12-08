# Noted

Noted adalah aplikasi pencatat pribadi yang sederhana, cepat, dan fokus pada pengalaman menulis. Aplikasi ini menyediakan editor catatan berbasis blok, autentikasi pengguna, serta pengelolaan catatan secara aman berdasarkan kepemilikan pengguna.

## Tentang Project

Project ini menggabungkan frontend React dan backend Laravel dalam satu aplikasi. Frontend menangani pengalaman pengguna dan editor catatan, sedangkan Laravel menyediakan REST API, autentikasi, serta penyimpanan data.

## Fitur Utama

- Autentikasi pengguna: register, login, logout, dan reset password
- CRUD catatan pribadi
- Editor.js untuk teks, heading, list, checklist, tabel, quote, code block, dan delimiter
- Pencarian dan pengelolaan daftar catatan
- Pengaturan profil dan perubahan password
- Isolasi data catatan berdasarkan pengguna
- Progressive Web App (PWA)
- Tampilan light mode yang bersih dan responsif

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Backend | Laravel 13, PHP 8.3+, Laravel Sanctum |
| Frontend | React 19, TypeScript, React Router |
| Styling | Tailwind CSS |
| Editor | Editor.js |
| Build tool | Vite 6 |
| Database | SQLite secara default |

## Tampilan

Tambahkan screenshot aplikasi pada folder `docs/images/`, kemudian tampilkan di sini, misalnya:

```markdown
![Noted Dashboard](docs/images/dashboard.png)
```

## Memulai Project

Panduan lengkap instalasi, konfigurasi environment, database, dan menjalankan aplikasi tersedia di [Panduan Instalasi](docs/05-setup.md).

Ringkasan perintah:

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan serve
```

Pada terminal lain, jalankan frontend:

```bash
npm run dev
```

Buka aplikasi di [http://localhost:8000](http://localhost:8000).

## Dokumentasi

- [Panduan Instalasi dan Development](docs/05-setup.md)
- [Dokumentasi API](docs/README.md)
- [Autentikasi](docs/01-authentication.md)
- [Manajemen Password](docs/02-password-management.md)
- [Profil Pengguna](docs/03-user-profile.md)
- [Manajemen Catatan](docs/04-notes-management.md)

## Pengujian

```bash
php artisan test
npm run build
```

## Keamanan

Jangan commit file `.env`, database lokal, dump database, credential, private key, atau certificate. File-file tersebut sudah diatur dalam [`.gitignore`](.gitignore).

Jika menemukan masalah keamanan, jangan publikasikan detailnya di issue. Silakan hubungi maintainer project secara langsung.

## Kontribusi

Kontribusi sangat terbuka. Silakan buat fork, buat branch baru, lalu ajukan pull request dengan penjelasan perubahan yang dibuat.

## Lisensi

Project ini menggunakan lisensi MIT.
