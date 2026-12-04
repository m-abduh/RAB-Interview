# RAB Konstruksi

Aplikasi web sederhana untuk mengelola **Rencana Anggaran Biaya (RAB)** proyek konstruksi.  
Stack: **React + Vite + TypeScript** (client) dan **Laravel 13 + MariaDB + JWT** (server).

## Interviewer

- **Muhammad Abduh** — Interviewer, PT. VASTU CIPTA PERSADA

## Fitur

- Autentikasi JWT: register, login, logout, refresh, profil (`me`).
- CRUD Project.
- CRUD RAB per project, dengan periode **tanggal mulai** dan **tanggal selesai**.
- CRUD Kategori per RAB.
- CRUD Item anggaran per kategori.
- Perhitungan otomatis: `subtotal = volume * unit_price`, total kategori/RAB dihitung di API response.
- Data dibatasi per user pemilik project.
- UI: input data lewat **modal reusable**, daftar project/RAB berbentuk card, item RAB dalam tabel kategori, placeholder contoh pada input.

## Struktur Folder

```text
.
├── client/   # React + Vite frontend
├── server/   # Laravel API backend
└── README.md
```

## Database (5 Tabel)

1. `users` - akun pengguna.
2. `projects` - proyek milik user.
3. `rabs` - RAB milik project (`period_start`, `period_end`).
4. `rab_categories` - kategori/seksi pekerjaan dalam RAB.
5. `rab_items` - item anggaran dalam kategori.

Relasi: `User -> Projects -> Rabs -> RabCategories -> RabItems`.

## Prasyarat

- PHP 8.3+ dengan ekstensi umum Laravel (`bcmath`, `gd`, `intl`, `mbstring`, `pdo_mysql`, dll.)
- Composer
- MariaDB/MySQL
- Node.js + npm (disarankan via nvm)

## Setup Server (Laravel)

```bash
cd server
composer install
cp .env.example .env
php artisan key:generate
```

Atur `.env`:

```env
APP_NAME="RAB App"
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=rab_interview
DB_USERNAME=rab
DB_PASSWORD=isi_password

# setelah generate:
JWT_SECRET=...
```

Siapkan database MariaDB:

```sql
CREATE DATABASE rab_interview CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'rab'@'localhost' IDENTIFIED BY 'isi_password';
GRANT ALL PRIVILEGES ON rab_interview.* TO 'rab'@'localhost';
FLUSH PRIVILEGES;
```

Jalankan migrasi dan server:

```bash
php artisan jwt:secret
php artisan migrate
php artisan serve
```

API berjalan di `http://localhost:8000/api`.

## Setup Client (React + Vite)

```bash
cd client
npm install --ignore-scripts
npm rebuild esbuild   # jika diperlukan oleh environment
npm run dev
```

Buat `client/.env` (file ini di-ignore, jangan di-commit):

```env
VITE_API_URL=http://localhost:8000/api
```

Client berjalan di `http://localhost:5173`.

## Endpoint Utama

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/refresh`
- `GET /api/auth/me`

### CRUD
- `apiResource: /api/projects`
- `GET|POST /api/projects/{project}/rabs`
- `apiResource: /api/rabs` (show, update, destroy)
- `GET|POST /api/rabs/{rab}/categories`
- `apiResource: /api/categories` (show, update, destroy)
- `GET|POST /api/categories/{category}/items`
- `apiResource: /api/items` (show, update, destroy)

Semua endpoint CRUD dilindungi `auth:api` (JWT) dan dibatasi kepemilikan user.

## Catatan

- `.env` tidak boleh dipush ke repository.
- MVP ini menyimpan token di `localStorage` untuk kesederhanaan.
- Belum termasuk role/permission kompleks, audit log, export PDF, atau approval workflow lanjutan.
