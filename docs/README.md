# Dokumentasi Project Noted API

Panduan instalasi dan development tersedia di [05-setup.md](./05-setup.md).

**Noted** adalah backend RESTful API untuk aplikasi pencatatan (*note-taking*) berbasis **Laravel 13** dan **Laravel Sanctum 4**. Seluruh komunikasi data dirancang dalam format JSON dengan autentikasi menggunakan *Personal Access Token* (`Bearer Token`) serta penyimpanan konten catatan berformat JSON terstruktur (mendukung *rich-text* / *block-based editor*).

---

## Daftar Dokumentasi Fitur

1. [**Autentikasi (Register, Login, Logout)**](./01-authentication.md)
   Registrasi akun baru, autentikasi kredensial untuk mendapatkan Bearer Token, serta pencabutan sesi aktif.
2. [**Manajemen & Pemulihan Password**](./02-password-management.md)
   Permintaan tautan *forgot password* ke email, *reset password* via token yang terintegrasi dengan URL frontend, serta penggantian password pengguna aktif.
3. [**Manajemen Profil Pengguna**](./03-user-profile.md)
   Pengambilan informasi pengguna yang sedang login (`/api/me`) dan pembaruan profil secara parsial maupun penuh.
4. [**Manajemen Catatan (CRUD Notes)**](./04-notes-management.md)
   Pembuatan, pembacaan daftar & detail, pembaruan, serta penghapusan catatan pribadi dengan isolasi kepemilikan data per pengguna.

---

## Ringkasan Tech Stack & Konfigurasi

| Komponen | Teknologi / Versi | Keterangan |
| :--- | :--- | :--- |
| **Bahasa Pemrograman** | PHP `^8.3` | Mendukung PHP Attributes pada Eloquent Model (`#[Fillable]`, `#[Hidden]`) |
| **Framework** | Laravel `^13.17` | Konfigurasi aplikasi ramping melalui `bootstrap/app.php` |
| **Autentikasi API** | Laravel Sanctum `^4.0` | Token-based authentication (`personal_access_tokens`) |
| **Database** | SQLite (Default) | Mendukung MySQL / PostgreSQL melalui konfigurasi `.env` |
| **Testing & Linting** | PHPUnit `^12.5`, Pint `^1.27` | Standar pengujian dan pemformatan kode Laravel |

---

## Arsitektur Sistem

Aplikasi menerapkan pemisahan tanggung jawab berlapis:

```mermaid
flowchart LR
    Client["Client / Frontend SPA"] -->|"HTTP JSON + Bearer Token"| Router["routes/api.php"]
    Router --> Middleware["Sanctum Middleware (auth:sanctum)"]
    Router --> AuthCtrl["AuthController"]
    Middleware --> AuthCtrl
    Middleware --> NoteCtrl["NoteController"]
    AuthCtrl --> UserModel["User Model"]
    NoteCtrl --> NoteRepo["NoteRepo (extends BaseRepo)"]
    NoteRepo --> NoteModel["Note Model"]
    UserModel --> DB[("Database")]
    NoteModel --> DB
```

### Struktur Kode Utama

- `routes/api.php` — Definisi seluruh endpoint publik dan terproteksi di bawah prefix `/api`.
- `bootstrap/app.php` — Memastikan seluruh exception pada path `api/*` selalu dirender sebagai respons JSON (`shouldRenderJsonWhen`).
- `app/Providers/AppServiceProvider.php` — Kustomisasi URL tautan reset password agar mengarah ke aplikasi frontend (`FRONTEND_URL`).
- `app/Http/Controllers/AuthController.php` — Logika fitur autentikasi, profil pengguna, dan manajemen password.
- `app/Http/Controllers/NoteController.php` — HTTP handler untuk operasi CRUD catatan.
- `app/Repositories/BaseRepo.php` & `app/Repositories/NoteRepo.php` — Abstraksi *Repository Pattern* untuk query data catatan dan penegakan otorisasi kepemilikan (`user_id`).
- `app/Models/User.php` & `app/Models/Note.php` — Representasi entitas database beserta *casting* atribut.

---

## Skema Database (ERD)

```mermaid
erDiagram
    USERS ||--o{ NOTES : "owns (cascadeOnDelete)"
    USERS ||--o{ PERSONAL_ACCESS_TOKENS : "authenticates via (morph)"

    USERS {
        bigint id PK
        string name
        string email UK
        timestamp email_verified_at
        string password
        string remember_token
        timestamp created_at
        timestamp updated_at
    }

    NOTES {
        bigint id PK
        bigint user_id FK
        string title "nullable"
        json content "nullable (cast to array)"
        timestamp created_at
        timestamp updated_at
    }

    PERSONAL_ACCESS_TOKENS {
        bigint id PK
        string tokenable_type
        bigint tokenable_id
        text name
        string token UK
        text abilities
        timestamp last_used_at
        timestamp expires_at
        timestamp created_at
        timestamp updated_at
    }

    PASSWORD_RESET_TOKENS {
        string email PK
        string token
        timestamp created_at
    }
```

---

## Peta Seluruh Endpoint API

Semua route di `routes/api.php` secara otomatis memiliki prefix `/api`.

| Fitur | Method | Endpoint | Auth | Handler |
| :--- | :--- | :--- | :---: | :--- |
| **Autentikasi** | `POST` | `/api/register` | Publik | `AuthController@register` |
| **Autentikasi** | `POST` | `/api/login` | Publik | `AuthController@login` |
| **Autentikasi** | `POST` | `/api/logout` | `Bearer` | `AuthController@logout` |
| **Password** | `POST` | `/api/forgot-password` | Publik | `AuthController@forgotPassword` |
| **Password** | `POST` | `/api/reset-password` | Publik | `AuthController@resetPassword` |
| **Password** | `POST\|PUT\|PATCH` | `/api/change-password` | `Bearer` | `AuthController@changePassword` |
| **Profil User** | `GET` | `/api/me` | `Bearer` | `AuthController@me` |
| **Profil User** | `PUT\|PATCH` | `/api/me` | `Bearer` | `AuthController@updateProfile` |
| **Catatan** | `GET` | `/api/notes` | `Bearer` | `NoteController@index` |
| **Catatan** | `POST` | `/api/notes` | `Bearer` | `NoteController@store` |
| **Catatan** | `GET` | `/api/notes/{note}` | `Bearer` | `NoteController@show` |
| **Catatan** | `GET` | `/api/note/{id}` | `Bearer` | `NoteController@show` *(alias)* |
| **Catatan** | `PUT\|PATCH` | `/api/notes/{note}` | `Bearer` | `NoteController@update` |
| **Catatan** | `DELETE` | `/api/notes/{note}` | `Bearer` | `NoteController@destroy` |
| **Healthcheck** | `GET` | `/up` | Publik | Laravel Built-in Health Route |

---

## Hasil Analisa Teknis & Rekomendasi Pengembangan

Berdasarkan penelusuran menyeluruh terhadap source code saat ini, berikut adalah temuan penting beserta saran pengembangannya:

### 1. Belum Ada Validasi Request pada Endpoint Catatan (`NoteController`)
- **Kondisi Saat Ini**: `NoteController::store()` dan `NoteController::update()` langsung meneruskan `$request->only('title', 'content')` ke `NoteRepo` tanpa validasi (`FormRequest` atau `$request->validate()`).
- **Risiko**: Pengiriman tipe data yang tidak sesuai (misal `title` melebihi 255 karakter atau bukan string) akan menyebabkan *SQL/Query Exception* (`500 Internal Server Error`) alih-alih `422 Unprocessable Entity`.
- **Rekomendasi**: Tambahkan validasi seperti `'title' => ['nullable', 'string', 'max:255']` dan `'content' => ['nullable', 'array']`.

### 2. Celah Penggantian Password Tanpa Verifikasi di `PUT/PATCH /api/me`
- **Kondisi Saat Ini**: `AuthController::updateProfile()` menerima field opsional `password` (dengan `password_confirmation`) tanpa mewajibkan `current_password`, padahal sudah tersedia endpoint khusus `/api/change-password` yang mewajibkan `current_password`.
- **Risiko**: Jika token Bearer bocor sesaat, pihak ketiga dapat mengambil alih akun secara permanen melalui `PATCH /api/me` tanpa mengetahui password lama.
- **Rekomendasi**: Hapus perubahan `password` dari `updateProfile()` agar terpusat di `changePassword()`, serta pertimbangkan mencabut token sesi lain saat password diganti (`$request->user()->tokens()->where('id', '!=', $currentTokenId)->delete()`).

### 3. Penggunaan `env()` Langsung di `AppServiceProvider`
- **Kondisi Saat Ini**: `AppServiceProvider::boot()` memanggil `env('FRONTEND_URL', config('app.url'))`.
- **Risiko**: Di environment *production* yang menjalankan `php artisan config:cache`, fungsi `env()` di luar direktori `config/` selalu mengembalikan `null`, sehingga URL reset password akan gagal membaca `FRONTEND_URL`.
- **Rekomendasi**: Tambahkan `'frontend_url' => env('FRONTEND_URL', env('APP_URL', 'http://localhost'))` di `config/app.php` dan panggil `config('app.frontend_url')`.

### 4. Potensi *User Enumeration* pada `POST /api/forgot-password`
- **Kondisi Saat Ini**: Jika email tidak ditemukan (`Password::INVALID_USER`), API mengembalikan pesan eksplisit `"User dengan email tersebut tidak ditemukan."`.
- **Risiko**: Pihak luar dapat memetakan alamat email mana saja yang sudah terdaftar di sistem.
- **Rekomendasi**: Kembalikan respons sukses generik (*"Jika email terdaftar, tautan reset password akan dikirimkan"*) jika privasi pengguna menjadi prioritas.

### 5. Redundansi `Hash::make()` dan Cast `'hashed'`
- **Kondisi Saat Ini**: Model `User` sudah mendefinisikan cast `'password' => 'hashed'`, sementara `AuthController` juga memanggil `Hash::make()`. Laravel mendeteksi hash Bcrypt sehingga tidak terjadi *double-hashing*, namun pemanggilan `Hash::make()` menjadi redundan.

### 6. Skalabilitas Daftar Catatan & Cakupan Pengujian
- **Paginasi & Pencarian**: `NoteRepo::getUserNotes()` mengambil seluruh catatan sekaligus (`->get()`). Untuk pengguna dengan ratusan catatan, disarankan menambahkan *pagination* (`->paginate()`) dan filter pencarian judul.
- **Relasi Model & Dead Code**: Model `User` belum memiliki method relasi `notes(): HasMany`, dan method `AuthController::update()` saat ini tidak terhubung ke route mana pun.
- **Automated Tests**: Direktori `tests/Feature` baru berisi `ExampleTest.php` bawaan dan belum menguji skenario autentikasi maupun isolasi kepemilikan catatan.
