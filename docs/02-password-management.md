# Fitur 2: Manajemen & Pemulihan Password

[← Kembali ke Daftar Dokumentasi](./README.md)

## Ringkasan Fitur

Fitur ini menyediakan siklus pengelolaan kata sandi baik untuk pengguna yang lupa password (*unauthenticated*) maupun pengguna yang ingin mengganti password saat sudah login (*authenticated*).

Sub-fitur meliputi:
1. **Forgot Password** — Mengirim email berisi tautan reset password ke aplikasi frontend.
2. **Reset Password** — Memperbarui password menggunakan token dari email sekaligus mencabut seluruh sesi aktif pengguna.
3. **Change Password** — Mengganti password pengguna yang sedang login dengan verifikasi password lama.

### File Terkait
- **Route**: `routes/api.php`
- **Controller**: `app/Http/Controllers/AuthController.php` (`forgotPassword`, `resetPassword`, `changePassword`)
- **Service Provider**: `app/Providers/AppServiceProvider.php` (`ResetPassword::createUrlUsing`)
- **Konfigurasi**: `config/auth.php` (bagian `passwords.users`), `config/mail.php`
- **Tabel Database**: `password_reset_tokens`, `users`, `personal_access_tokens`

---

## Alur Pemulihan Password (Forgot & Reset)

```mermaid
sequenceDiagram
    actor User as Pengguna
    participant FE as Frontend App
    participant API as AuthController
    participant Broker as Laravel Password Broker
    participant Mail as Mailer

    User->>FE: Masukkan email di halaman Lupa Password
    FE->>API: POST /api/forgot-password { email }
    API->>Broker: Password::sendResetLink()
    Broker->>Mail: Kirim URL {FRONTEND_URL}/reset-password?token=...&email=...
    API-->>FE: 200 JSON { message: "Tautan reset password telah dikirim..." }

    User->>FE: Buka link dari email & isi password baru
    FE->>API: POST /api/reset-password { token, email, password, password_confirmation }
    API->>Broker: Password::reset()
    Broker->>API: Callback update password & remember_token
    API->>API: Cabut semua token Sanctum ($user->tokens()->delete())
    API->>API: Dispatch event PasswordReset
    API-->>FE: 200 JSON { message: "Password berhasil direset..." }
```

### Konfigurasi Penting
- **Format URL Reset Password**: Didefinisikan pada `AppServiceProvider::boot()`:
  ```text
  {FRONTEND_URL}/reset-password?token={token}&email={email}
  ```
  Jika variabel environment `FRONTEND_URL` belum diatur, sistem menggunakan nilai fallback `APP_URL` (`config('app.url')`).
- **Masa Berlaku & Throttling** (`config/auth.php`):
  - Token reset password berlaku selama **60 menit** (`expire => 60`).
  - Permintaan ulang dibatasi jeda minimal **60 detik** (`throttle => 60`).
- **Driver Email**: Pada `.env.example`, `MAIL_MAILER=log` digunakan secara default untuk pengembangan lokal (isi email tertulis di `storage/logs/laravel.log`).

---

## Spesifikasi Endpoint

### 1. Lupa Password (Forgot Password)
Meminta pengiriman tautan reset password ke alamat email pengguna.

- **Endpoint**: `POST /api/forgot-password`
- **Akses**: Publik

#### Parameter Body
| Field | Tipe | Wajib | Aturan Validasi | Pesan Kustom |
| :--- | :--- | :---: | :--- | :--- |
| `email` | `string` | Ya | `required`, `email` | Wajib diisi & format email harus valid |

#### Contoh Request
```json
{
  "email": "budi@example.com"
}
```

#### Respons Sukses (`200 OK`)
```json
{
  "message": "Tautan reset password telah dikirim ke email Anda."
}
```

#### Respons Gagal (`422 Unprocessable Entity`)
- Email tidak terdaftar: `"User dengan email tersebut tidak ditemukan."`
- Terlalu sering meminta dalam 60 detik: `"Mohon tunggu beberapa saat sebelum meminta tautan reset password lagi."`

---

### 2. Reset Password
Menetapkan password baru menggunakan token yang dikirimkan melalui email. Demi keamanan, keberhasilan reset password akan **menghapus seluruh token Sanctum aktif** milik pengguna tersebut agar seluruh perangkat wajib login ulang.

- **Endpoint**: `POST /api/reset-password` (Route Name: `password.reset`)
- **Akses**: Publik

#### Parameter Body
| Field | Tipe | Wajib | Aturan Validasi |
| :--- | :--- | :---: | :--- |
| `token` | `string` | Ya | `required`, `string` |
| `email` | `string` | Ya | `required`, `email` |
| `password` | `string` | Ya | `required`, `string`, `min:8`, `confirmed` |
| `password_confirmation` | `string` | Ya | Harus cocok dengan `password` |

#### Contoh Request
```json
{
  "token": "6f8a9d2c4e1b...",
  "email": "budi@example.com",
  "password": "newPassword123",
  "password_confirmation": "newPassword123"
}
```

#### Respons Sukses (`200 OK`)
```json
{
  "message": "Password berhasil direset. Silakan login kembali menggunakan password baru Anda."
}
```

#### Respons Gagal (`422 Unprocessable Entity`)
- Token salah atau kedaluwarsa (> 60 menit): `"Token reset password tidak valid atau sudah kedaluwarsa."`
- Email tidak ditemukan: `"User dengan email tersebut tidak ditemukan."`

---

### 3. Ganti Password (Change Password)
Mengganti password pengguna yang sedang terautentikasi dengan memverifikasi password saat ini terlebih dahulu.

- **Endpoint**: `POST /api/change-password` *(juga mendukung method `PUT` dan `PATCH`)*
- **Akses**: Terproteksi (`auth:sanctum`)
- **Headers**:
  - `Accept: application/json`
  - `Authorization: Bearer <token>`

#### Parameter Body
| Field | Tipe | Wajib | Aturan Validasi |
| :--- | :--- | :---: | :--- |
| `current_password` | `string` | Ya | `required`, `string`, `current_password` |
| `password` | `string` | Ya | `required`, `string`, `min:8`, `confirmed`, `different:current_password` |
| `password_confirmation` | `string` | Ya | Harus cocok dengan `password` |

#### Contoh Request
```json
{
  "current_password": "password123",
  "password": "passwordBaru456",
  "password_confirmation": "passwordBaru456"
}
```

#### Respons Sukses (`200 OK`)
```json
{
  "message": "Password berhasil diperbarui"
}
```

#### Respons Gagal (`422 Unprocessable Entity`)
- `current_password` salah: `"Password saat ini tidak sesuai."`
- `password` sama dengan `current_password`: `"Password baru harus berbeda dengan password saat ini."`

---

## Catatan Analisa Fitur
- Pada `resetPassword()`, seluruh token aktif dicabut (`$user->tokens()->delete()`), tetapi pada `changePassword()` token sesi aktif pada perangkat lain tetap dipertahankan.
- Untuk deployment production dengan config caching (`php artisan config:cache`), pembacaan `env('FRONTEND_URL')` di `AppServiceProvider` sebaiknya dipindahkan ke dalam file konfigurasi `config/app.php`.
