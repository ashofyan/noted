# Fitur 3: Manajemen Profil Pengguna

[← Kembali ke Daftar Dokumentasi](./README.md)

## Ringkasan Fitur

Fitur manajemen profil memungkinkan pengguna yang sedang terautentikasi untuk mengambil informasi akunnya saat ini serta memperbarui detail profil secara penuh maupun parsial.

### File Terkait
- **Route**: `routes/api.php`
- **Controller**: `app/Http/Controllers/AuthController.php` (`me`, `updateProfile`, `update`)
- **Model**: `app/Models/User.php`
- **Tabel Database**: `users`

---

## Struktur Data Model `User`

Model `App\Models\User` memanfaatkan atribut PHP 8+ bawaan Laravel 13:
- **Fillable (`#[Fillable]`)**: `name`, `email`, `password`
- **Hidden (`#[Hidden]`)**: `password`, `remember_token` (otomatis disembunyikan dari serialisasi JSON)
- **Casts**:
  - `email_verified_at` → `datetime`
  - `password` → `hashed`

---

## Spesifikasi Endpoint

### 1. Ambil Profil Pengguna Aktif
Mengambil objek data pengguna berdasarkan Bearer Token yang dikirimkan pada header request.

- **Endpoint**: `GET /api/me`
- **Akses**: Terproteksi (`auth:sanctum`)
- **Headers**:
  - `Accept: application/json`
  - `Authorization: Bearer <token>`

#### Respons Sukses (`200 OK`)
```json
{
  "user": {
    "id": 1,
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "email_verified_at": null,
    "created_at": "2026-09-25T03:00:00.000000Z",
    "updated_at": "2026-09-25T03:00:00.000000Z"
  }
}
```

---

### 2. Perbarui Profil Pengguna
Memperbarui informasi nama, email, atau password pengguna yang sedang login. Karena validasi menggunakan aturan `sometimes`, client dapat mengirim hanya field yang ingin diubah (misalnya hanya `name`).

- **Endpoint**: `PUT /api/me` atau `PATCH /api/me`
- **Akses**: Terproteksi (`auth:sanctum`)
- **Headers**:
  - `Accept: application/json`
  - `Content-Type: application/json`
  - `Authorization: Bearer <token>`

#### Parameter Body
| Field | Tipe | Wajib | Aturan Validasi |
| :--- | :--- | :---: | :--- |
| `name` | `string` | Opsional (`sometimes`) | Jika dikirim: `required`, `string`, `max:255` |
| `email` | `string` | Opsional (`sometimes`) | Jika dikirim: `required`, `string`, `email`, `max:255`, unik di tabel `users` kecuali ID user saat ini |
| `password` | `string\|null` | Opsional (`sometimes`) | Jika dikirim & tidak kosong: `nullable`, `string`, `min:8`, `confirmed` |
| `password_confirmation` | `string` | Kondisional | Wajib cocok apabila `password` diisi |

> **Catatan Perilaku Field `password`**: Apabila `password` dikirim bernilai `null` atau string kosong, controller akan mengabaikannya (`unset($validated['password'])`) sehingga password lama tidak tertimpa.

#### Contoh Request (Update Parsial)
```json
{
  "name": "Budi Santoso Wijaya",
  "email": "budi.wijaya@example.com"
}
```

#### Respons Sukses (`200 OK`)
Controller memanggil `$user->fresh()` untuk memastikan data terbaru dari database dikembalikan:
```json
{
  "message": "Profil berhasil diperbarui",
  "user": {
    "id": 1,
    "name": "Budi Santoso Wijaya",
    "email": "budi.wijaya@example.com",
    "email_verified_at": null,
    "created_at": "2026-09-25T03:00:00.000000Z",
    "updated_at": "2026-09-25T04:15:00.000000Z"
  }
}
```

#### Respons Gagal
- `401 Unauthorized`: Token tidak disertakan atau tidak valid.
- `422 Unprocessable Entity`: Format email salah, email sudah dipakai pengguna lain, atau `name` dikirim kosong (`""`).

---

## Catatan Analisa Fitur
- **Keamanan Perubahan Password**: `updateProfile()` saat ini mengizinkan perubahan field `password` tanpa meminta `current_password`. Disarankan menonaktifkan perubahan password melalui `/api/me` dan mengarahkan perubahan password sepenuhnya ke `/api/change-password`.
- **Verifikasi Ulang Email**: Jika pengguna mengubah alamat `email`, kolom `email_verified_at` saat ini belum di-reset ke `null` (fitur `MustVerifyEmail` pada model `User` juga masih dalam status dikomentari).
- **Method Alias**: Terdapat method `AuthController::update()` yang memanggil `$this->updateProfile($request)`, namun tidak diregistrasikan pada `routes/api.php`.
