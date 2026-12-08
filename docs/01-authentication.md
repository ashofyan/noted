# Fitur 1: Autentikasi (Register, Login, & Logout)

[← Kembali ke Daftar Dokumentasi](./README.md)

## Ringkasan Fitur

Fitur autentikasi menangani pendaftaran pengguna baru, verifikasi kredensial login, penerbitan token akses berbasis **Laravel Sanctum** (*Personal Access Token*), serta penghapusan sesi token saat logout.

### File Terkait
- **Route**: `routes/api.php`
- **Controller**: `app/Http/Controllers/AuthController.php` (`register`, `login`, `logout`)
- **Model**: `app/Models/User.php` (menggunakan trait `Laravel\Sanctum\HasApiTokens`)
- **Konfigurasi**: `config/sanctum.php`, `bootstrap/app.php`
- **Tabel Database**: `users`, `personal_access_tokens`

---

## Alur Kerja Autentikasi

```mermaid
sequenceDiagram
    actor User as Client / Frontend
    participant API as AuthController
    participant DB as Database (users & personal_access_tokens)

    Note over User,DB: 1. Registrasi / Login
    User->>API: POST /api/register atau POST /api/login
    API->>API: Validasi input & kredensial
    API->>DB: Simpan user (register) & buat token 'auth_token'
    DB-->>API: Plain-text Bearer Token
    API-->>User: 201/200 JSON { message, user, token }

    Note over User,DB: 2. Akses Endpoint Terproteksi
    User->>API: Request + Header Authorization: Bearer {token}
    API->>DB: Middleware auth:sanctum memvalidasi hash token
    DB-->>API: User terautentikasi

    Note over User,DB: 3. Logout
    User->>API: POST /api/logout (Bearer {token})
    API->>DB: Hapus currentAccessToken()
    API-->>User: 200 JSON { message: "Berhasil logout" }
```

### Karakteristik Token & Sesi
- **Nama Token**: Setiap token yang diterbitkan saat registrasi maupun login diberi nama `'auth_token'`.
- **Masa Berlaku (*Expiration*)**: Di `config/sanctum.php`, nilai `'expiration'` diset `null`, sehingga token berlaku tanpa batas waktu sampai dicabut melalui logout atau reset password.
- **Multi-Device Login**: Saat login, token lama **tidak** dihapus (baris `$user->tokens()->delete()` dikomentari di `AuthController::login`), sehingga satu akun dapat aktif di beberapa perangkat sekaligus. Saat logout, hanya token yang digunakan pada request tersebut (`currentAccessToken()`) yang dihapus.

---

## Spesifikasi Endpoint

### 1. Registrasi Pengguna Baru
Membuat akun pengguna baru sekaligus menerbitkan token akses sehingga pengguna langsung terautentikasi setelah mendaftar.

- **Endpoint**: `POST /api/register`
- **Akses**: Publik
- **Headers**:
  - `Accept: application/json`
  - `Content-Type: application/json`

#### Parameter Body
| Field | Tipe | Wajib | Aturan Validasi |
| :--- | :--- | :---: | :--- |
| `name` | `string` | Ya | `required`, `string`, `max:255` |
| `email` | `string` | Ya | `required`, `string`, `email`, `max:255`, `unique:users,email` |
| `password` | `string` | Ya | `required`, `string`, `min:8`, `confirmed` |
| `password_confirmation` | `string` | Ya | Harus sama persis dengan `password` |

#### Contoh Request
```json
{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

#### Respons Sukses (`201 Created`)
```json
{
  "message": "Registrasi berhasil",
  "user": {
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "updated_at": "2026-09-25T03:00:00.000000Z",
    "created_at": "2026-09-25T03:00:00.000000Z",
    "id": 1
  },
  "token": "1|laravel_sanctum_plainTextTokenString..."
}
```

#### Respons Gagal (`422 Unprocessable Entity`)
Dikembalikan apabila email sudah terdaftar, password kurang dari 8 karakter, atau konfirmasi password tidak cocok.

---

### 2. Login Pengguna
Memverifikasi kombinasi email dan password serta menerbitkan Bearer Token baru.

- **Endpoint**: `POST /api/login`
- **Akses**: Publik
- **Headers**:
  - `Accept: application/json`
  - `Content-Type: application/json`

#### Parameter Body
| Field | Tipe | Wajib | Aturan Validasi |
| :--- | :--- | :---: | :--- |
| `email` | `string` | Ya | `required`, `email` |
| `password` | `string` | Ya | `required`, `string` |

#### Contoh Request
```json
{
  "email": "budi@example.com",
  "password": "password123"
}
```

#### Respons Sukses (`200 OK`)
```json
{
  "message": "Login berhasil",
  "user": {
    "id": 1,
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "email_verified_at": null,
    "created_at": "2026-09-25T03:00:00.000000Z",
    "updated_at": "2026-09-25T03:00:00.000000Z"
  },
  "token": "2|laravel_sanctum_plainTextTokenString..."
}
```

#### Respons Gagal (`422 Unprocessable Entity`)
Jika email tidak ditemukan atau password salah, controller melempar `ValidationException` pada field `email`:
```json
{
  "message": "Kredensial yang diberikan tidak cocok dengan data kami.",
  "errors": {
    "email": [
      "Kredensial yang diberikan tidak cocok dengan data kami."
    ]
  }
}
```

---

### 3. Logout Pengguna
Mencabut (*revoke*) token Sanctum yang sedang digunakan pada sesi saat ini.

- **Endpoint**: `POST /api/logout`
- **Akses**: Terproteksi (`auth:sanctum`)
- **Headers**:
  - `Accept: application/json`
  - `Authorization: Bearer <token>`

#### Respons Sukses (`200 OK`)
```json
{
  "message": "Berhasil logout"
}
```

#### Respons Gagal (`401 Unauthorized`)
```json
{
  "message": "Unauthenticated."
}
```
