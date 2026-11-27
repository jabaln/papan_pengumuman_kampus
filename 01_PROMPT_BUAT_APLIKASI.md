# PROMPT 1: Buat Aplikasi "Papan Pengumuman Kampus"

Kamu adalah software engineer yang membantu mahasiswa membuat tugas kuliah Cloud Computing dengan Docker. Buatkan aplikasi web **Papan Pengumuman Kampus** dari nol, lengkap dan siap dijalankan. Aplikasi ini nanti akan dibungkus dengan Docker (itu tahap terpisah, jangan dikerjakan sekarang), jadi rancang agar mudah dikontainerisasi.

Kerjakan bertahap sesuai bagian "Urutan Kerja". Setelah selesai, lakukan verifikasi sendiri dan laporkan hasilnya.

---

## 1. Konteks

- Tugas kuliah, jadi **sederhana tetapi rapi, lengkap, dan benar**. Jangan menambah fitur di luar daftar.
- Kode dibaca dan dijelaskan oleh mahasiswa semester menengah: tulis jelas, fungsi kecil, komentar singkat berbahasa Indonesia.
- Seluruh teks antarmuka berbahasa Indonesia yang wajar.
- Dikembangkan lokal di **Laragon (Windows)** dengan MySQL Laragon, lalu nanti dijalankan di Docker.

## 2. Stack (wajib)

| Bagian | Pilihan |
|---|---|
| Runtime | Node.js 24 |
| Framework | Express **5.1.0** |
| View engine | EJS (server-side rendering) |
| Database | MySQL 8, driver `mysql2` (pakai `mysql2/promise` dan connection pool) |
| UI | Bootstrap 5.3 dan Bootstrap Icons via CDN, JavaScript biasa (tanpa framework frontend) |
| Paket tambahan yang boleh | `express-session`, `bcryptjs`, `dotenv`, `helmet`, `express-validator` |

Aturan paket:
- Jangan menambah paket lain tanpa alasan kuat.
- Kunci versi persis di `package.json` (tanpa `^` atau `~`) dan hasilkan `package-lock.json`.
- Pakai CommonJS (`require`), sama seperti contoh di modul ajar.
- Ingat perilaku Express 5: error dari handler async otomatis diteruskan ke error handler, dan `req.body` tidak terisi sebelum body parser dipasang.

## 3. Database (sudah ditentukan, jangan diubah)

Buat file `db/init.sql` dengan isi **persis** seperti di bawah, lalu pakai skema itu apa adanya. Jangan membuat migrasi, ORM, atau mengubah nama tabel/kolom.

```sql
CREATE DATABASE IF NOT EXISTS papan_pengumuman
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE papan_pengumuman;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  nama_lengkap  VARCHAR(100) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS kategori (
  id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama  VARCHAR(50) NOT NULL UNIQUE,
  warna VARCHAR(7)  NOT NULL DEFAULT '#6c757d'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pengumuman (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  judul            VARCHAR(150) NOT NULL,
  isi              TEXT NOT NULL,
  kategori_id      INT UNSIGNED NOT NULL,
  penulis_id       INT UNSIGNED NOT NULL,
  disematkan       TINYINT(1) NOT NULL DEFAULT 0,
  tanggal_berakhir DATE NULL,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                   ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_peng_kategori FOREIGN KEY (kategori_id)
    REFERENCES kategori(id) ON DELETE RESTRICT,
  CONSTRAINT fk_peng_penulis FOREIGN KEY (penulis_id)
    REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_peng_kategori (kategori_id),
  INDEX idx_peng_urut (disematkan, created_at)
) ENGINE=InnoDB;

-- Data awal (password admin: admin123, hanya untuk belajar)
INSERT INTO users (username, password_hash, nama_lengkap) VALUES
('admin', '$2b$10$rQrKh6oU6WFiuOrk28K03.VJlfmwoULdFgjr.ZTfo6NMhd5y4sAja', 'Admin Kampus');

INSERT INTO kategori (nama, warna) VALUES
('Akademik',   '#0d6efd'),
('Beasiswa',   '#198754'),
('Kegiatan',   '#fd7e14'),
('Fasilitas',  '#6f42c1'),
('Umum',       '#6c757d');

INSERT INTO pengumuman (judul, isi, kategori_id, penulis_id, disematkan, tanggal_berakhir) VALUES
('Jadwal Registrasi Mahasiswa Baru', 'Registrasi ulang dibuka sampai akhir bulan depan. Bawa berkas asli ke Gedung Rektorat.', 1, 1, 1, DATE_ADD(CURDATE(), INTERVAL 30 DAY)),
('Pendaftaran Beasiswa Prestasi', 'Beasiswa untuk IPK minimal 3,50. Daftar lewat portal akademik sebelum batas waktu.', 2, 1, 1, DATE_ADD(CURDATE(), INTERVAL 45 DAY)),
('Seminar Nasional Cloud Computing', 'Seminar gratis di Aula Fakultas Teknik, terbuka untuk seluruh mahasiswa.', 3, 1, 0, DATE_ADD(CURDATE(), INTERVAL 20 DAY)),
('Perbaikan Jaringan Wi-Fi Gedung B', 'Wi-Fi Gedung B tidak tersedia Sabtu pukul 08.00-12.00 karena perawatan.', 4, 1, 0, DATE_SUB(CURDATE(), INTERVAL 3 DAY)),
('Libur Nasional dan Cuti Bersama', 'Kegiatan perkuliahan ditiadakan pada tanggal merah sesuai kalender akademik.', 5, 1, 0, NULL),
('Praktikum Docker Minggu Depan', 'Bawa laptop dengan Docker Desktop sudah terpasang dan versi Docker dicatat.', 1, 1, 0, DATE_ADD(CURDATE(), INTERVAL 10 DAY));
```

Catatan data:
- Tanggal berakhir memakai `CURDATE()` agar data selalu relevan kapan pun skrip dijalankan. Pengumuman "Perbaikan Jaringan Wi-Fi Gedung B" **sengaja dibuat sudah kedaluwarsa** (3 hari lalu) untuk menguji bahwa pengumuman kedaluwarsa tidak tampil di beranda. Jangan diubah.
- Semua query memakai **prepared statement** (`?`), tanpa penggabungan string.

## 4. Fitur

### Publik (tanpa login)
1. **Beranda**: daftar pengumuman. Yang disematkan tampil paling atas, sisanya urut terbaru. Pengumuman yang `tanggal_berakhir`-nya sudah lewat (lebih kecil dari hari ini) **tidak tampil**. `NULL` berarti tidak pernah kedaluwarsa.
2. **Pencarian** pada judul dan isi, dan **filter kategori** (badge berwarna sesuai kolom `warna`). Pencarian dan filter bisa digabung.
3. **Paginasi**, 6 item per halaman, dengan parameter query `?q=&kategori=&page=`.
4. **Halaman detail** pengumuman (judul, kategori, penulis, tanggal terbit, tanggal berakhir bila ada, isi).

### Admin (perlu login)
5. **Login/logout** dengan session dan password bcrypt.
6. **Kelola pengumuman**: tabel daftar semua pengumuman (termasuk yang sudah kedaluwarsa, diberi label), tombol tambah, ubah, hapus.
7. **Hapus** memakai modal konfirmasi Bootstrap (bukan `confirm()` bawaan browser).
8. **Sematkan / lepas sematan** tanpa reload halaman: tombol memanggil endpoint JSON dengan `fetch`, lalu badge dan ikon berubah langsung.
9. **Notifikasi** sukses/gagal (flash message, satu kali tampil) setelah setiap aksi.
10. **Validasi** form di sisi klien (atribut HTML5) dan di sisi server (`express-validator`). Aturan: judul wajib, 5-150 karakter; isi wajib, minimal 10 karakter; kategori harus ada di tabel; tanggal berakhir opsional dan tidak boleh sebelum hari ini; penulis diambil dari user yang login (bukan dari input form).

### Operasional
11. `GET /health` mengembalikan `{"status":"ok"}` (HTTP 200) bila query `SELECT 1` ke database berhasil, dan `{"status":"error"}` (HTTP 503) bila gagal.

### Daftar rute

| Metode | Path | Keterangan |
|---|---|---|
| GET | `/` | Beranda (q, kategori, page) |
| GET | `/pengumuman/:id` | Detail |
| GET | `/login` | Form login |
| POST | `/login` | Proses login |
| POST | `/logout` | Logout |
| GET | `/admin` | Tabel kelola pengumuman |
| GET | `/admin/pengumuman/baru` | Form tambah |
| POST | `/admin/pengumuman` | Simpan baru |
| GET | `/admin/pengumuman/:id/ubah` | Form ubah |
| POST | `/admin/pengumuman/:id/ubah` | Simpan perubahan |
| POST | `/admin/pengumuman/:id/hapus` | Hapus |
| POST | `/admin/pengumuman/:id/sematkan` | Toggle sematan, balasan JSON |
| GET | `/health` | Cek kesehatan |

Semua rute `/admin/*` dilindungi middleware login. Rute yang tidak ada menampilkan halaman 404 khusus.

## 5. Aturan Siap-Docker (penting)

- **Semua konfigurasi dari environment variable**, tidak ada nilai rahasia atau host yang ditulis di kode:

| Variabel | Default / contoh |
|---|---|
| `PORT` | `3000` |
| `DB_HOST` | `127.0.0.1` (lokal), `db` (nanti di Docker) |
| `DB_PORT` | `3306` |
| `DB_USER` | `root` (Laragon) |
| `DB_PASSWORD` | kosong (Laragon) |
| `DB_NAME` | `papan_pengumuman` |
| `SESSION_SECRET` | wajib diisi, tanpa default aman |
| `ADMIN_USERNAME` | `admin` |
| `ADMIN_PASSWORD` | dipakai hanya bila tabel `users` kosong |
| `NODE_ENV` | `development` / `production` |

- Buat `.env.example` (isi contoh tanpa rahasia asli). `.env` dimasukkan ke `.gitignore` dan `.dockerignore`.
- `app.listen(PORT, "0.0.0.0")`, bukan hanya `127.0.0.1`.
- **Retry koneksi database**: saat start, coba koneksi sampai 10 kali dengan jeda 3 detik (database sering belum siap). Setelah gagal 10 kali, log error jelas lalu `process.exit(1)`.
- **Log hanya ke stdout/stderr** (`console.log`/`console.error`), jangan menulis berkas log.
- **Stateless**: tidak menyimpan berkas di disk lokal. Satu-satunya state ada di database. (Session memakai memori bawaan `express-session`; tulis di README bahwa ini keterbatasan: login hilang saat container restart.)
- Bila `NODE_ENV=production`, aktifkan `app.set("trust proxy", 1)` dan cookie session `secure` hanya bila memang lewat HTTPS (beri opsi lewat env agar tetap jalan di HTTP saat uji lokal).
- `package.json` punya script `"start": "node server.js"`.
- **Sertakan `Dockerfile` dan `.dockerignore`** untuk aplikasi web saja:

```dockerfile
FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

```
node_modules
npm-debug.log
.git
.env
```

- **Jangan** membuat `docker-compose.yml`. Itu dikerjakan di tahap berikutnya.
- Basis data **tidak** dimasukkan ke image.

## 6. Struktur Folder (wajib diikuti)

```
app/
├── server.js                  # entry point: hanya bootstrapping (muat env, tes DB, jalankan app)
├── package.json
├── package-lock.json
├── Dockerfile
├── .dockerignore
├── .gitignore
├── .env.example
├── README.md
├── db/
│   └── init.sql
├── public/
│   ├── css/style.css
│   └── js/app.js              # interaksi: toggle sematan, modal hapus, debounce pencarian
└── src/
    ├── app.js                 # membuat instance Express, pasang middleware dan rute
    ├── config/
    │   ├── env.js             # baca dan validasi environment variable
    │   └── db.js              # pool mysql2 + fungsi connectWithRetry()
    ├── routes/
    │   ├── publik.js
    │   ├── auth.js
    │   ├── admin.js
    │   └── health.js
    ├── controllers/
    │   ├── publikController.js
    │   ├── authController.js
    │   └── adminController.js
    ├── models/
    │   ├── pengumumanModel.js
    │   ├── kategoriModel.js
    │   └── userModel.js
    ├── middleware/
    │   ├── auth.js            # requireLogin
    │   ├── csrf.js
    │   ├── flash.js
    │   ├── validasi.js
    │   └── errorHandler.js    # 404 dan 500
    └── views/
        ├── layouts/           # (atau partials/header.ejs dan footer.ejs)
        ├── partials/          # navbar, flash, paginasi, kartu-pengumuman
        ├── beranda.ejs
        ├── detail.ejs
        ├── login.ejs
        ├── admin/index.ejs
        ├── admin/form.ejs
        ├── 404.ejs
        └── 500.ejs
```

Aturan struktur: controller tidak menulis SQL, model tidak tahu tentang `req`/`res`, dan view tidak berisi logika bisnis.

## 7. Keamanan dasar (tanpa berlebihan)

- Password disimpan dan dibandingkan dengan `bcryptjs`. Pesan gagal login generik: "Username atau kata sandi salah".
- Escape output EJS dengan `<%= %>`. Jangan pakai `<%- %>` untuk data dari pengguna.
- `helmet` aktif. Atur CSP agar CDN Bootstrap tetap bisa dimuat (cdn.jsdelivr.net).
- Cookie session: `httpOnly`, `sameSite: "lax"`, masa berlaku 2 jam. Regenerasi session saat login berhasil.
- **CSRF** sederhana buatan sendiri (tanpa paket): simpan token acak di session, sisipkan sebagai `<input type="hidden" name="_csrf">` di setiap form POST, dan kirim lewat header `X-CSRF-Token` untuk `fetch`. Tolak dengan HTTP 403 bila tidak cocok.
- Pembatasan percobaan login sederhana (misalnya 5 gagal per 10 menit per IP, disimpan di memori). Cukup beberapa baris, jangan menambah paket.
- Pesan error ke pengguna tidak membocorkan detail internal (stack trace hanya di log).

## 8. Antarmuka (hindari kesan "template AI generik")

Gaya: antarmuka resmi kampus yang bersih dan tenang.
- Palet terbatas: satu warna utama biru tua (mis. `#1f3a5f`), latar putih/abu sangat muda, teks abu gelap. Warna kategori hanya muncul di badge kecil.
- Font: `system-ui` bawaan. Jangan memuat font eksternal.
- Kartu pengumuman datar: border tipis 1px, sudut kecil, tanpa bayangan tebal. Pengumuman yang disematkan diberi penanda ikon pin dan garis kiri berwarna, bukan efek mencolok.
- **Hindari**: gradasi ungu/biru, glassmorphism, emoji sebagai ikon, animasi berlebihan, hero section besar tanpa isi, teks "Lorem ipsum", slogan marketing.
- Navbar sederhana: nama aplikasi di kiri, tautan Beranda dan Login (atau Kelola dan Keluar bila sudah login) di kanan.
- Beranda: judul kecil, kotak pencarian dan filter kategori dalam satu baris, daftar kartu, paginasi di bawah. Tampilkan pesan "Tidak ada pengumuman yang cocok" bila kosong (empty state).
- Responsif: layout tunggal kolom di ponsel, dua kolom kartu di layar lebar.
- Aksesibilitas dasar: `label` terhubung ke `input`, atribut `alt`/`aria-label` pada tombol ikon, kontras teks memadai, fokus keyboard terlihat.
- Interaktivitas yang wajib ada (JavaScript biasa di `public/js/app.js`): toggle sematan lewat `fetch`, modal konfirmasi hapus, pencarian yang dikirim otomatis setelah jeda 400 ms (debounce) atau saat Enter, penghitung karakter pada kolom judul, flash message hilang otomatis setelah 5 detik.

## 9. Pemetaan ISO/IEC 25010 (terapkan dan tunjukkan di kode)

| Karakteristik | Wujud dalam aplikasi |
|---|---|
| Kesesuaian fungsional | Seluruh fitur pada bagian 4 berjalan dan hasilnya benar (sematan di atas, kedaluwarsa tersembunyi, filter + pencarian digabung) |
| Efisiensi kinerja | Connection pool, paginasi di sisi SQL (`LIMIT/OFFSET`), indeks yang sudah ada, satu query JOIN untuk pengumuman + kategori + penulis (tanpa N+1) |
| Kompatibilitas | Tidak bergantung pada OS atau host tertentu, semua konfigurasi lewat environment variable |
| Kebergunaan | Responsif, label jelas, pesan error mudah dipahami, konfirmasi sebelum hapus, empty state |
| Keandalan | Retry koneksi DB, error handler global, halaman 404/500, endpoint `/health` |
| Keamanan | Bcrypt, prepared statement, escape output, helmet, CSRF, cookie aman, validasi input, akses admin terlindungi |
| Pemeliharaan | Pemisahan routes/controllers/models, fungsi kecil, tanpa kode duplikat, komentar singkat |
| Portabilitas | Berjalan identik di Laragon dan nanti di container (tanpa path absolut, tanpa state lokal) |

Di `README.md`, sertakan tabel ini singkat dengan tautan ke berkas terkait agar mudah dijadikan bahan laporan.

## 10. Urutan Kerja

1. **Kerangka**: buat struktur folder, `package.json` (versi terkunci), `.env.example`, `.gitignore`, `.dockerignore`, `Dockerfile`, `db/init.sql`.
2. **Konfigurasi**: `src/config/env.js`, `src/config/db.js` (pool dan retry), `server.js`, `src/app.js`, rute `/health`.
3. **Model dan middleware**: tiga model, `auth`, `csrf`, `flash`, `validasi`, `errorHandler`.
4. **Controller dan rute**: publik, auth, admin.
5. **View dan aset**: layout, partials, halaman, `style.css`, `app.js`.
6. **Dokumentasi**: `README.md`.
7. **Verifikasi** (lihat bagian 11).

## 11. Verifikasi (wajib dilakukan dan dilaporkan)

Asumsikan MySQL Laragon sudah berjalan dan `init.sql` sudah dijalankan. Jalankan aplikasi lalu periksa:

- [ ] `npm install` dan `npm start` berjalan tanpa error.
- [ ] `GET /health` mengembalikan 200 dan `{"status":"ok"}`. Saat MySQL dimatikan, mengembalikan 503.
- [ ] Beranda menampilkan 5 pengumuman (2 disematkan di atas), dan pengumuman Wi-Fi Gedung B yang sudah kedaluwarsa tidak tampil. Pengumuman kedaluwarsa tampil (berlabel) di tabel admin.
- [ ] Pencarian dan filter kategori bekerja, termasuk saat digabung. Untuk menguji paginasi (data awal hanya 5 yang aktif, sedangkan batas 6 per halaman), tambahkan minimal 3 pengumuman lewat admin lalu pastikan halaman 2 muncul dan benar.
- [ ] Login `admin` / `admin123` berhasil. Salah password menampilkan pesan generik.
- [ ] Tambah, ubah, hapus pengumuman berfungsi dengan flash message. Validasi menolak input salah.
- [ ] Toggle sematan mengubah tampilan tanpa reload dan tersimpan di database.
- [ ] Mengakses `/admin` tanpa login diarahkan ke `/login`. POST tanpa token CSRF ditolak (403).
- [ ] URL tidak dikenal menampilkan halaman 404. Error buatan menampilkan halaman 500 tanpa stack trace.
- [ ] Tidak ada `localhost`, kata sandi, atau path absolut yang tertulis keras di kode.
- [ ] `docker build -t modul-web:2.0 .` berhasil (bila Docker tersedia). Jika tidak tersedia, katakan bahwa langkah ini belum diuji.

Di akhir, tuliskan ringkasan: berkas yang dibuat, cara menjalankan, hasil tiap butir verifikasi (jujur, tandai yang tidak bisa diuji), dan keterbatasan yang diketahui.
