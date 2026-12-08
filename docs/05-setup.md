# Panduan Instalasi dan Development

[← Kembali ke README](../README.md)

## Persyaratan

- PHP 8.3 atau lebih baru
- Composer
- Node.js 18 atau lebih baru
- npm

Node.js 22 LTS atau lebih baru direkomendasikan. Untuk Node.js 18, script npm project sudah menggunakan konfigurasi Web Crypto yang diperlukan oleh toolchain PWA.

## Instalasi Lokal

Clone repository dan masuk ke folder project:

```bash
git clone <url-repository>
cd noted
```

Install dependency backend dan frontend:

```bash
composer install
npm install
```

Buat file environment dan application key:

```bash
cp .env.example .env
php artisan key:generate
```

## Database

Project menggunakan SQLite secara default. Buat file database lalu jalankan migration:

```bash
touch database/database.sqlite
php artisan migrate
```

Database lokal, dump, dan file turunannya diabaikan oleh `.gitignore`. Migration, factory, dan seeder tetap disimpan dalam repository.

## Environment

Konfigurasi minimal:

```env
APP_NAME=Noted
APP_URL=http://localhost:8000
DB_CONNECTION=sqlite
VITE_API_BASE_URL=/api
```

Konfigurasi mail pada `.env` menggunakan driver `log` secara default. Untuk reset password melalui email pada environment nyata, gunakan konfigurasi SMTP atau provider email yang sesuai.

## Menjalankan Aplikasi

Terminal pertama untuk backend:

```bash
php artisan serve
```

Terminal kedua untuk frontend:

```bash
npm run dev
```

Aplikasi tersedia di `http://localhost:8000`. Vite development server biasanya tersedia di `http://localhost:5173`.

## Build Production

```bash
npm run build
```

Perintah tersebut menjalankan TypeScript check dan membuat asset production pada `public/build`.

## Testing dan Quality Check

```bash
php artisan test
npm run build
```

Untuk memformat kode PHP:

```bash
vendor/bin/pint --dirty --format agent
```

## Struktur Penting

```text
app/                    # Kode backend Laravel
database/               # Migration, factory, dan seeder
resources/js/           # Source frontend React
resources/views/app.blade.php
routes/api.php          # Endpoint API
routes/web.php          # Fallback route SPA
docs/                   # Dokumentasi project
```
