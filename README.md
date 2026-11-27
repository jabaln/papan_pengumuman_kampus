# Papan Pengumuman Kampus

Aplikasi web papan pengumuman kampus berbasis **Node.js 24**, **Express 5.1.0**, **EJS**, dan **MySQL 8**. Aplikasi dirancang bersih, modular, stateless, dan siap dikontainerisasi dengan Docker untuk keperluan tugas praktikum *Cloud Computing*.

---

## 1. Pemetaan Karakteristik Kualitas ISO/IEC 25010

| Karakteristik | Wujud Nyata dalam Aplikasi | Tautan Berkas Terkait |
|---|---|---|
| **Kesesuaian Fungsional** *(Functional Suitability)* | Seluruh fitur berjalan sesuai spesifikasi: pengumuman disematkan berada di atas, kedaluwarsa tersembunyi di beranda, pencarian & filter kategori dapat digabung, serta paginasi 6 item per halaman. | [src/models/pengumumanModel.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/models/pengumumanModel.js)<br>[src/controllers/publikController.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/controllers/publikController.js) |
| **Efisiensi Kinerja** *(Performance Efficiency)* | Menggunakan MySQL connection pool, paginasi di tingkat basis data via `LIMIT`/`OFFSET`, memanfaatkan indeks tabel, serta single-query `JOIN` untuk mengambil relasi kategori & penulis tanpa masalah N+1 query. | [src/config/db.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/config/db.js)<br>[src/models/pengumumanModel.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/models/pengumumanModel.js) |
| **Kompatibilitas** *(Compatibility)* | Tidak terikat pada sistem operasi atau hostname tertentu; seluruh konfigurasi sistem dibaca secara dinamis dari variabel lingkungan (*Twelve-Factor App*). | [src/config/env.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/config/env.js)<br>[.env.example](file:///c:/laragon/www/papan_pengumuman_kampus/.env.example) |
| **Kebergunaan** *(Usability)* | Antarmuka bersih bergaya portal kampus resmi, responsif di ponsel dan desktop, konfirmasi hapus via modal Bootstrap, pesan empty-state yang informatif, dan debounce pencarian. | [public/css/style.css](file:///c:/laragon/www/papan_pengumuman_kampus/public/css/style.css)<br>[public/js/app.js](file:///c:/laragon/www/papan_pengumuman_kampus/public/js/app.js)<br>[src/views/beranda.ejs](file:///c:/laragon/www/papan_pengumuman_kampus/src/views/beranda.ejs) |
| **Keandalan** *(Reliability)* | Mekanisme *retry* koneksi basis data hingga 10 kali saat bootstrapping, penanganan kesalahan global (middleware 404 & 500), serta endpoint *health-check* aktif. | [src/config/db.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/config/db.js)<br>[src/routes/health.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/routes/health.js)<br>[src/middleware/errorHandler.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/middleware/errorHandler.js) |
| **Keamanan** *(Security)* | Hashing kata sandi dengan bcrypt, query prepared statement anti-SQL Injection, proteksi XSS dengan enkoding `<%= %>`, helmet CSP, proteksi CSRF kustom, cookie session aman, serta pembatasan percobaan login (rate limiting). | [src/middleware/csrf.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/middleware/csrf.js)<br>[src/controllers/authController.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/controllers/authController.js)<br>[src/middleware/validasi.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/middleware/validasi.js) |
| **Kemudahan Pemeliharaan** *(Maintainability)* | Pemisahan arsitektur MVC (Routes, Controllers, Models, Views) yang tegas, fungsi berukuran kecil dengan tanggung jawab tunggal, dan komentar berbahasa Indonesia. | [src/app.js](file:///c:/laragon/www/papan_pengumuman_kampus/src/app.js)<br>[server.js](file:///c:/laragon/www/papan_pengumuman_kampus/server.js) |
| **Portabilitas** *(Portability)* | Desain nir-keadaan (*stateless*) tanpa ketergantungan berkas lokal; dapat dijalankan langsung di Laragon lokal maupun dikemas menjadi Docker Image berbasis Alpine Linux. | [Dockerfile](file:///c:/laragon/www/papan_pengumuman_kampus/Dockerfile)<br>[.dockerignore](file:///c:/laragon/www/papan_pengumuman_kampus/.dockerignore) |

---

## 2. Struktur Direktori Proyek

```
papan_pengumuman_kampus/
├── server.js                  # Entry point bootstrapping (muat env, uji koneksi DB, start app)
├── package.json               # Dependensi dengan versi terkunci
├── package-lock.json
├── Dockerfile                 # Konfigurasi container image Node.js 24 Alpine
├── .dockerignore
├── .gitignore
├── .env.example               # Contoh variabel lingkungan
├── .env                       # Variabel lingkungan lokal
├── README.md                  # Dokumentasi proyek & laporan ISO/IEC 25010
├── db/
│   └── init.sql               # Skema tabel dan data awal
├── public/
│   ├── css/style.css          # Gaya visual resmi kampus
│   └── js/app.js              # Logika interaksi (AJAX pin, modal hapus, debounce, auto-dismiss)
└── src/
    ├── app.js                 # Inisialisasi Express 5, middleware, dan mounting rute
    ├── config/
    │   ├── env.js             # Validasi variabel lingkungan
    │   └── db.js              # MySQL connection pool & retry logic
    ├── routes/
    │   ├── publik.js          # Rute beranda dan detail
    │   ├── auth.js            # Rute login dan logout
    │   ├── admin.js           # Rute CRUD pengumuman admin
    │   └── health.js          # Endpoint /health
    ├── controllers/
    │   ├── publikController.js
    │   ├── authController.js
    │   └── adminController.js
    ├── models/
    │   ├── pengumumanModel.js
    │   ├── kategoriModel.js
    │   └── userModel.js
    ├── middleware/
    │   ├── auth.js            # Proteksi login admin
    │   ├── csrf.js            # Validasi token CSRF form & header
    │   ├── flash.js           # Notifikasi flash message berbasis sesi
    │   ├── validasi.js        # Validasi express-validator
    │   └── errorHandler.js    # Handler 404 & 500
    └── views/
        ├── partials/          # header, footer, navbar, flash, paginasi, kartu-pengumuman
        ├── beranda.ejs        # Tampilan utama publik
        ├── detail.ejs         # Tampilan detail pengumuman
        ├── login.ejs          # Formulir login admin
        ├── admin/
        │   ├── index.ejs      # Tabel manajemen pengumuman
        │   └── form.ejs       # Formulir tambah & ubah pengumuman
        ├── 404.ejs            # Halaman tidak ditemukan
        └── 500.ejs            # Halaman kesalahan server
```

---

## 3. Konfigurasi Variabel Lingkungan

Salin `.env.example` menjadi `.env` lalu sesuaikan nilainya:

| Variabel | Deskripsi | Nilai Contoh |
|---|---|---|
| `DB_ROOT_PASSWORD` | Kata sandi root MySQL di Docker | `rahasia_root_kampus_2026` |
| `DB_PASSWORD` | Kata sandi pengguna `modul` di Docker | `modul_password_kampus_2026` |
| `SESSION_SECRET` | Kunci rahasia enkripsi sesi (minimal 32 karakter acak) | `kunci_rahasia_sesi_kampus_2026_super_aman` |
| `PORT` | Port server aplikasi web | `3000` |
| `NODE_ENV` | Mode lingkungan (`development` / `production`) | `production` |
| `DB_HOST` | Host server MySQL (`127.0.0.1` lokal atau `db` Docker) | `db` |
| `DB_PORT` | Port server MySQL | `3306` |
| `DB_USER` | Pengguna basis data (`root` lokal atau `modul` Docker) | `modul` |
| `DB_NAME` | Nama database | `papan_pengumuman` |

---

## 4. Panduan Menjalankan di Lingkungan Lokal (Laragon Tanpa Docker)

### A. Persiapan Basis Data MySQL
1. Pastikan layanan MySQL di **Laragon** sudah aktif (Port `3306`).
2. Impor berkas inisialisasi basis data [db/init.sql](file:///c:/laragon/www/papan_pengumuman_kampus/db/init.sql).

### B. Menjalankan Aplikasi
1. Buka Terminal pada direktori proyek:
   ```bash
   npm install
   npm start
   ```
2. Akses di browser: `http://localhost:3000` (Login admin: `admin` / `admin123`).

---

## 5. Menjalankan dengan Docker Compose (Multi-Container)

### A. Prasyarat Sistem
* **Docker Desktop** terpasang dan dalam status aktif (*Engine running*).
* Versi Docker yang terpasang dan dicatat:
  * Docker Engine: `Docker version 29.9.3`
  * Docker Compose: `Docker Compose version v5.7.0`

### B. Penjelasan Keputusan Arsitektur Compose
* **Layanan `web`:** Dibangun dari [Dockerfile](file:///c:/laragon/www/papan_pengumuman_kampus/Dockerfile) (`node:24-alpine`) dengan nama image `modul-web:2.0`. Meneruskan port host `8080` ke container `3000`.
* **Layanan `db`:** Menggunakan image resmi `mysql:8.4` (bukan tag `latest`). Menggunakan akun khusus `modul` dengan hak akses terbatas ke basis data `papan_pengumuman`. Port `3306` **tidak dipublikasikan ke host** agar database terisolasi aman di jaringan internal.
* **Volume `dbdata`:** Dipasang di `/var/lib/mysql` agar data tidak hilang saat container dihapus/dibuat ulang. Skrip [db/init.sql](file:///c:/laragon/www/papan_pengumuman_kampus/db/init.sql) hanya dijalankan otomatis saat volume pertama kali dibuat.
* **Jaringan Otomatis:** Docker Compose otomatis membuat jaringan proyek (`papan_pengumuman_kampus_default`). Layanan `web` dapat langsung memanggil database dengan hostname `DB_HOST: db`.
* **Sinkronisasi Siap Pakai (*Healthcheck*):** Layanan `web` memiliki aturan `depends_on: db: condition: service_healthy` sehingga container aplikasi hanya akan menyala setelah database MySQL benar-benar siap menerima koneksi (lolos `mysqladmin ping`).

### C. Langkah Menjalankan Aplikasi (Satu Perintah)
1. Salin konfigurasi environment:
   ```bash
   cp .env.example .env
   ```
2. Jalankan seluruh layanan dengan satu perintah:
   ```bash
   docker compose up -d --build
   ```
3. Periksa status kontainer:
   ```bash
   docker compose ps
   ```
4. Buka aplikasi di peramban: **`http://localhost:8080`** (Login: `admin` / `admin123`).

### D. Manajemen Siklus Hidup Kontainer
* **Melihat Log Kontainer:**
  ```bash
  docker compose logs -f web
  docker compose logs -f db
  ```
* **Menghentikan Kontainer (Data Tetap Utuh di Volume):**
  ```bash
  docker compose down
  ```
* **Menjalankan Kembali (Data Lama Masih Tersimpan):**
  ```bash
  docker compose up -d
  ```
* **Mereset Total dari Nol (Menghapus Database & Volume):**
  ```bash
  docker compose down -v
  docker compose up -d --build
  ```

### E. Pemetaan Terhadap 5 Syarat Bab 7 (Pak Dimas)

| Syarat | Bukti Nyata dalam Proyek |
|---|---|
| **1. Satu perintah setelah Docker terpasang** | Cukup menjalankan `docker compose up -d --build`. Seluruh layanan database, inisialisasi tabel, dan aplikasi web otomatis terkonfigurasi dan berjalan. |
| **2. Data tidak hilang saat container dibuat ulang** | Data tersimpan pada volume persisten `dbdata`. Telah diuji dengan `docker compose down` lalu `docker compose up -d`, data pengumuman tetap tersimpan utuh. |
| **3. Tidak ada kata sandi asli di repositori** | Berkas `.env` telah didaftarkan pada [.gitignore](file:///c:/laragon/www/papan_pengumuman_kampus/.gitignore) dan [.dockerignore](file:///c:/laragon/www/papan_pengumuman_kampus/.dockerignore). Repositori hanya memuat template [.env.example](file:///c:/laragon/www/papan_pengumuman_kampus/.env.example). |
| **4. Versi image dicatat, tidak memakai `latest`** | Seluruh image menggunakan versi rilis eksplisit: `node:24-alpine`, `mysql:8.4`, `modul-web:2.0`, dan `cloudflare/cloudflared:2024.12.2`. |
| **5. Pihak lain bisa mengulang hasilnya** | Dokumentasi langkah lengkap tersedia, dan konfigurasi dapat divalidasi kapan saja menggunakan `docker compose config`. |

### F. Kelebihan dan Keterbatasan Arsitektur
* **Kelebihan:**
  * Isolasi lingkungan yang bersih tanpa perlu memasang MySQL atau Node.js di komputer host.
  * *Stateless application container* yang ringan dan cepat dibangun (*multi-stage* Alpine Linux).
  * Keamanan jaringan internal: database tidak terekspos ke port luar host.
* **Keterbatasan yang Diketahui:**
  * Kernel Linux dipakai bersama dengan host melalui WSL2/Docker Desktop.
  * Penyimpanan sesi in-memory: sesi login akan hilang jika kontainer `web` di-restart.
  * Kata sandi bawaan `admin123` pada `init.sql` hanya ditujukan untuk pembelajaran; wajib diperbarui menggunakan `node scripts/ganti-password.js` sebelum digunakan ke publik.
  * Belum ada pencadangan otomatis terjadwal. Pencadangan manual dapat dilakukan dengan perintah:
    ```bash
    docker compose exec db mysqldump -u modul -p papan_pengumuman > backup.sql
    ```

---

## 6. Demo Lewat Cloudflare Tunnel (Profil `demo`)

Fitur demo jarak jauh menggunakan **Cloudflare Quick Tunnel** (`trycloudflare.com`) memungkinkan aplikasi dibuka lewat HTTPS publik dari internet tanpa perlu membuka port router (port forwarding) dan tanpa memerlukan domain/akun berbayar.

### A. Konfigurasi Layanan Tunnel
Layanan `tunnel` pada [docker-compose.yml](file:///c:/laragon/www/papan_pengumuman_kampus/docker-compose.yml) menggunakan profil `demo` (`profiles: ["demo"]`) dengan image resmi `cloudflare/cloudflared:2024.12.2` (diperiksa tanggal 13 November 2026). Layanan ini **tidak akan menyala** pada perintah `docker compose up -d` biasa, sehingga aplikasi tetap aman secara lokal.

### B. Checklist Demo di Kampus

**Sebelum Berangkat (Di Rumah):**
1. Pastikan Docker Desktop berjalan lancar.
2. Pastikan kata sandi admin telah diganti dari `admin123` menggunakan:
   ```bash
   node scripts/ganti-password.js <password_baru_yang_kuat>
   ```
3. Uji coba menjalankan profil demo:
   ```bash
   docker compose --profile demo up -d --build
   ```
4. Ambil URL HTTPS yang dihasilkan oleh Cloudflare (lihat perintah di bawah).
5. Uji buka URL tersebut dari peramban ponsel menggunakan koneksi **paket data seluler** (bukan Wi-Fi rumah).
6. Setelah selesai pengujian di rumah: `docker compose --profile demo down`.

**Saat Tiba di Kampus:**
1. Nyalakan Docker Desktop di laptop Anda.
2. Jalankan perintah demo:
   ```bash
   docker compose --profile demo up -d
   ```
3. Dapatkan URL tunnel publik yang baru:
   * **PowerShell:**
     ```powershell
     docker compose --profile demo logs tunnel | Select-String -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' | ForEach-Object { $_.Matches.Value } | Where-Object { $_ -notlike 'https://api.*' } | Select-Object -Last 1
     ```
   * **Git Bash / Linux:**
     ```bash
     docker compose --profile demo logs tunnel | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | grep -v '^https://api\.' | tail -1
     ```
4. Buka URL tersebut di perangkat penguji / dosen. Demonstrasikan fitur:
   * Endpoint pemeriksaan kesehatan: `https://<url-tunnel>/health`
   * Beranda publik & fitur pencarian *debounced*
   * Login admin dengan kata sandi baru
   * Tambah pengumuman baru & *toggle* sematan seketika via AJAX
5. Setelah demo selesai, segera matikan akses internet:
   ```bash
   docker compose --profile demo down
   ```

### C. Mitigasi Kendala Jaringan Kampus
* Jika jaringan Wi-Fi kampus memblokir koneksi keluar Cloudflare (QUIC/UDP):
  Tambahkan opsi `--protocol http2` pada baris `command` layanan `tunnel` di `docker-compose.yml`, lalu jalankan kembali.
* Alternatif tercepat: Hubungkan koneksi laptop ke *tethering / hotspot* ponsel Anda.

### D. Analisis Risiko Keamanan & Mitigasi
1. **URL Bersifat Publik:** Siapa saja yang mengetahui tautan dapat membuka situs. *Mitigasi:* Gunakan kata sandi admin yang kuat, matikan kontainer segera setelah sesi presentasi berakhir, dan jangan membagikan tautan ke forum publik.
2. **Kerahasiaan Kredensial:** Seluruh kata sandi berada di `.env` dan tidak pernah dimasukkan ke dalam Docker image maupun repositori Git.
3. **Isolasi Database:** Layanan database `db` tidak mengekspos port ke luar kontainer; hanya kontainer `web` yang dapat berkomunikasi dengan basis data.

