# PRD - Aplikasi RAB Konstruksi

## 1. Ringkasan
Aplikasi web minimalis untuk mengelola Rencana Anggaran Biaya (RAB) proyek konstruksi/pembangunan. Aplikasi terdiri dari client React + Vite dan server Laravel API dengan autentikasi JWT.

## 2. Tujuan
- Menyediakan CRUD RAB sederhana dengan relasi data yang jelas.
- Memisahkan frontend (`/client`) dan backend API (`/server`).
- Menjadi proyek belajar yang minimalis: 5 tabel total termasuk autentikasi.

## 3. Status Saat Ini
- [x] PHP terpasang
- [x] Composer terpasang
- [x] MariaDB terpasang (default auth root: `unix_socket`, akses root via `sudo mariadb`)
- [x] Ekstensi PHP utama aktif: `bcmath`, `gd`, `iconv`, `intl`, `mysqli`, `pdo_mysql`, `pdo_sqlite`, `sqlite3`, `zip`, dll.
- [x] Laravel terpasang di `/server` (Laravel 13, PHP ^8.3)
- [x] React + Vite + TypeScript ter-scaffold di `/client`
- [ ] Dependency frontend (`client/node_modules`) belum terpasang
- [ ] Paket JWT Laravel belum terpasang
- [ ] Konfigurasi `.env` MariaDB untuk app belum final
- [ ] API, migration, model, controller, dan halaman client belum dibuat

## 4. Tech Stack

### Client
- React 19 + TypeScript
- Vite
- React Router (untuk navigasi halaman SPA)
- Axios/fetch untuk HTTP client
- State auth sederhana: Context API / localStorage token

### Server
- PHP 8.3+
- Laravel 13
- MariaDB
- JWT auth package (mis. `php-open-source-saver/jwt-auth`, pilih yang kompatibel dengan Laravel 13)
- REST API JSON

### Struktur Direktori
```text
RAB-Interview/
├── client/                 # React + Vite frontend
│   ├── src/
│   └── ...
├── server/                 # Laravel API backend
│   ├── app/
│   ├── database/
│   ├── routes/
│   └── ...
└── prd.md
```

## 5. Kebutuhan Fungsional

### Auth (JWT)
- Register user.
- Login dan menerima access token JWT.
- Logout/invalidate token (sesuai kemampuan paket JWT).
- Refresh token (opsional tapi disarankan).
- Endpoint profil user saat ini (`me`).

### Manajemen RAB
- User dapat membuat dan mengelola proyek.
- Setiap proyek dapat memiliki banyak RAB.
- Setiap RAB memiliki kategori/seksi pekerjaan.
- Setiap kategori memiliki item anggaran.
- Subtotal item dihitung dari `volume * unit_price`.
- Total kategori/RAB/proyek dihitung di sisi aplikasi/API response (tidak wajib kolom tersimpan).

## 6. Skema Database (5 Tabel)

> Total 5 tabel domain, termasuk `users` untuk autentikasi.

### 6.1 `users`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | bigint PK | |
| name | string | Nama user |
| email | string unique | Email login |
| password | string | Hash password |
| created_at | timestamp | |
| updated_at | timestamp | |

### 6.2 `projects`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | bigint PK | |
| user_id | bigint FK -> users.id | Pemilik proyek |
| name | string | Nama proyek |
| location | string nullable | Lokasi proyek |
| client_name | string nullable | Nama klien/pemberi kerja |
| description | text nullable | Catatan proyek |
| status | string/enum | `draft`, `active`, `completed` |
| created_at | timestamp | |
| updated_at | timestamp | |

### 6.3 `rabs`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | bigint PK | |
| project_id | bigint FK -> projects.id | RAB milik proyek |
| name | string | Nama/versi RAB |
| period | string nullable | Periode/tahun/versi singkat |
| notes | text nullable | Catatan |
| status | string/enum | `draft`, `approved`, `archived` |
| created_at | timestamp | |
| updated_at | timestamp | |

### 6.4 `rab_categories`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | bigint PK | |
| rab_id | bigint FK -> rabs.id | Kategori milik RAB |
| name | string | Nama kategori/seksi pekerjaan |
| sort_order | integer default 0 | Urutan tampil |
| created_at | timestamp | |
| updated_at | timestamp | |

### 6.5 `rab_items`
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | bigint PK | |
| rab_category_id | bigint FK -> rab_categories.id | Item milik kategori |
| name | string | Uraian pekerjaan/item |
| unit | string | Satuan (m2, ls, unit, dll) |
| volume | decimal(15,2) | Volume pekerjaan |
| unit_price | decimal(15,2) | Harga satuan |
| notes | text nullable | Catatan item |
| created_at | timestamp | |
| updated_at | timestamp | |

### Relasi
- `User hasMany Project`
- `Project belongsTo User`
- `Project hasMany Rab`
- `Rab belongsTo Project`
- `Rab hasMany RabCategory`
- `RabCategory belongsTo Rab`
- `RabCategory hasMany RabItem`
- `RabItem belongsTo RabCategory`

### Aturan Kepemilikan
- Semua data RAB hanya boleh diakses oleh user pemilik project.
- Otorisasi dilakukan di server (policy/gate/query scope/filter by owner).

## 7. Rencana API (Server)

Base URL: `/api`

### Auth
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Daftar user baru |
| POST | `/auth/login` | Login, return JWT |
| POST | `/auth/logout` | Logout/invalidate token |
| POST | `/auth/refresh` | Refresh token |
| GET | `/auth/me` | Data user login |

### Projects
| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/projects` | List proyek milik user |
| POST | `/projects` | Buat proyek |
| GET | `/projects/{id}` | Detail proyek |
| PUT/PATCH | `/projects/{id}` | Update proyek |
| DELETE | `/projects/{id}` | Hapus proyek |

### RABs
| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/projects/{project}/rabs` | List RAB per proyek |
| POST | `/projects/{project}/rabs` | Buat RAB di proyek |
| GET | `/rabs/{id}` | Detail RAB + kategori + item (opsional include) |
| PUT/PATCH | `/rabs/{id}` | Update RAB |
| DELETE | `/rabs/{id}` | Hapus RAB |

### Categories
| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/rabs/{rab}/categories` | List kategori per RAB |
| POST | `/rabs/{rab}/categories` | Buat kategori |
| GET | `/categories/{id}` | Detail kategori |
| PUT/PATCH | `/categories/{id}` | Update kategori |
| DELETE | `/categories/{id}` | Hapus kategori |

### Items
| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/categories/{category}/items` | List item per kategori |
| POST | `/categories/{category}/items` | Buat item |
| GET | `/items/{id}` | Detail item |
| PUT/PATCH | `/items/{id}` | Update item |
| DELETE | `/items/{id}` | Hapus item |

### Response/Validasi
- Format JSON konsisten: `data`, `message`, `errors` (validasi).
- Gunakan HTTP status code yang tepat: 200/201/204/401/403/404/422.
- Validasi request via Form Request.
- Eager loading untuk detail RAB agar tidak N+1.

## 8. Rencana Client

### Halaman
| Route | Halaman | Keterangan |
|---|---|---|
| `/login` | Login | Form email/password |
| `/register` | Register | Form daftar user |
| `/projects` | Daftar Proyek | CRUD proyek |
| `/projects/:projectId` | Detail Proyek | Info proyek + daftar RAB |
| `/rabs/:rabId` | Detail RAB | Kategori, item, subtotal, total |
| `*` | Not Found | Fallback |

### Komponen/Modul
- `api/` - axios instance, interceptor token, handler 401.
- `auth/` - auth context, protected route, token storage.
- `pages/` - halaman utama.
- `components/` - form, table/list, modal/confirm sederhana.
- `types/` - interface TypeScript untuk User, Project, Rab, Category, Item.

### Alur Auth Client
1. Login/register sukses -> simpan token.
2. Set header `Authorization: Bearer <token>` untuk request API.
3. Protected route redirect ke `/login` jika belum login.
4. Saat 401, hapus token dan redirect ke login.

### UX Minimalis
- Tabel/list sederhana.
- Form inline atau modal sederhana.
- Tampilkan subtotal item (`volume * unit_price`) dan total RAB.
- Loading/error state sederhana.

## 9. Rencana Kerja

### Fase 1 - Setup Server
1. Konfigurasi `.env` MariaDB: `DB_CONNECTION=mysql`, host/port/db/user/password.
2. Buat database dan user MariaDB untuk aplikasi.
3. Pasang paket JWT yang kompatibel.
4. Publish config JWT, generate secret.
5. Update model `User` untuk JWT (`JWTSubject` jika paket memerlukan).
6. Buat migration 4 tabel domain: `projects`, `rabs`, `rab_categories`, `rab_items`.
7. Buat model, factory/seeder sederhana (opsional), relasi Eloquent.

### Fase 2 - API CRUD
1. Buat AuthController: register, login, me, logout, refresh.
2. Buat controller resource untuk Project, Rab, Category, Item.
3. Tambah Form Request validasi.
4. Tambah route `routes/api.php` dan middleware `auth:api`.
5. Tambah policy/ownership check.
6. Tes endpoint dengan Postman/HTTP client.

### Fase 3 - Setup Client
1. Pastikan Node/npm aktif (nvm).
2. Pasang dependency client dengan aman: `npm install --ignore-scripts` di `/client`, lalu allowlist script yang dibutuhkan (mis. `esbuild`) jika perlu.
3. Pasang `react-router-dom` dan `axios`.
4. Siapkan struktur folder `api`, `auth`, `pages`, `components`, `types`.
5. Konfigurasi env client: `VITE_API_URL=http://localhost:8000/api`.

### Fase 4 - Integrasi UI
1. Buat halaman login/register.
2. Buat protected route.
3. Buat CRUD projects.
4. Buat CRUD rabs dalam project.
5. Buat CRUD categories dan items dalam RAB.
6. Tampilkan perhitungan subtotal/total.

### Fase 5 - Verifikasi
1. Tes alur auth JWT.
2. Tes CRUD semua tabel domain.
3. Tes ownership (user A tidak bisa akses data user B).
4. Tes perhitungan total RAB.
5. Cek error handling dan validasi.

## 10. Konfigurasi Environment

### Server `.env` (target)
```env
APP_NAME="RAB App"
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=rab_interview
DB_USERNAME=rab
DB_PASSWORD=ganti_password

# JWT
JWT_SECRET=generated_by_artisan
```

### Client `.env` (target)
```env
VITE_API_URL=http://localhost:8000/api
```

## 11. Catatan Keamanan & Batasan
- Jangan commit `.env`, secret, password DB, atau JWT secret.
- CORS harus mengizinkan origin client Vite (`http://localhost:5173`).
- Simpan token secara sadar; untuk MVP bisa localStorage, tapi pahami risikonya.
- Semua query data harus dibatasi oleh `user_id` pemilik.
- Aplikasi ini minimalis untuk belajar/interview; belum mencakup role kompleks, audit log, export PDF, atau workflow approval lanjutan.

## 12. Definisi Selesai (MVP)
- User bisa register/login/logout/me dengan JWT.
- User bisa CRUD projects, rabs, categories, items.
- Relasi 5 tabel berjalan benar.
- Total RAB tampil benar.
- Client dan server berjalan lokal: Laravel API + Vite React.
