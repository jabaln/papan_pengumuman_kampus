
# PROMPT 2: Bungkus Aplikasi dengan Docker Compose (MySQL)

**Jalankan prompt ini hanya setelah aplikasi dari Prompt 1 berjalan normal di Laragon.**

Aplikasi "Papan Pengumuman Kampus" (Node.js 24 + Express 5.1.0 + MySQL) sudah ada di folder `app/`, lengkap dengan `Dockerfile`, `.dockerignore`, `db/init.sql`, dan `.env.example`. Tugasmu: menjalankannya sebagai **aplikasi multi-container dengan Docker Compose**, mengikuti pola pada modul ajar "Cloud Computing dengan Docker" (Bab 4-7). Di modul, contohnya memakai PostgreSQL; di sini diganti MySQL dengan struktur yang sama.

Jangan mengubah logika aplikasi, skema database, atau fitur. Bila perlu menyentuh kode aplikasi, batasi pada hal yang benar-benar menghalangi Docker, dan jelaskan alasannya.

---

## 1. Hasil yang harus ada

Di folder `app/` (sejajar dengan `Dockerfile`):

1. `docker-compose.yml`
2. `.env.example` yang diperbarui (variabel untuk Compose)
3. `.gitignore` memuat `.env`
4. Bagian baru pada `README.md`: "Menjalankan dengan Docker"
5. (Tahap 7) Layanan `tunnel` Cloudflare dengan profile `demo`, dan bagian README "Demo lewat Cloudflare Tunnel"

Tidak perlu membuat image kustom untuk MySQL. Pakai image resmi.

## 2. Rancangan (ikuti ini)

Dua layanan, satu volume, satu jaringan otomatis:

| Layanan | Sumber | Port | Data |
|---|---|---|---|
| `web` | Dibangun dari `Dockerfile` (`modul-web:2.0`) | host `8080` ke container `3000` | Tidak disimpan |
| `db` | `mysql:8.4` | `3306` **tidak** dipublikasikan ke host | Volume bernama `dbdata` di `/var/lib/mysql` |

Isi `docker-compose.yml`:

```yaml
services:
  db:
    image: mysql:8.4
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: papan_pengumuman
      MYSQL_USER: modul
      MYSQL_PASSWORD: ${DB_PASSWORD}
    volumes:
      - dbdata:/var/lib/mysql
      - ./db/init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    healthcheck:
      test: ["CMD-SHELL", "mysqladmin ping -h 127.0.0.1 -u root -p$$MYSQL_ROOT_PASSWORD --silent"]
      interval: 5s
      timeout: 3s
      retries: 10
      start_period: 20s

  web:
    build: .
    image: modul-web:2.0
    ports:
      - "8080:3000"
    environment:
      PORT: 3000
      DB_HOST: db
      DB_PORT: 3306
      DB_USER: modul
      DB_PASSWORD: ${DB_PASSWORD}
      DB_NAME: papan_pengumuman
      SESSION_SECRET: ${SESSION_SECRET}
      ADMIN_USERNAME: admin
      NODE_ENV: production
    depends_on:
      db:
        condition: service_healthy

volumes:
  dbdata:
```

Penjelasan keputusan (masukkan ke README):
- Compose otomatis membuat jaringan proyek, jadi `web` cukup memakai `DB_HOST: db` (nama layanan menjadi nama host). Tidak perlu `docker network create`.
- `healthcheck` + `depends_on: condition: service_healthy` membuat `web` menunggu MySQL benar-benar siap, bukan hanya container berjalan.
- Skrip di `/docker-entrypoint-initdb.d/` **hanya dijalankan saat volume masih kosong** (pertama kali). Mengubah `init.sql` setelahnya tidak berpengaruh kecuali volume dihapus (`docker compose down -v`).
- Pengguna `modul` hanya punya hak atas database `papan_pengumuman`. Aplikasi tidak memakai `root`.
- Port 3306 tidak dibuka ke host agar database tidak terjangkau dari luar.
- Nama volume akan berawalan nama proyek (nama folder), misalnya `app_dbdata`.

## 3. Berkas `.env.example`

Perbarui, jangan berisi rahasia asli:

```
# --- Untuk Docker Compose ---
DB_ROOT_PASSWORD=ganti_root_password
DB_PASSWORD=ganti_password_db
SESSION_SECRET=ganti_dengan_teks_acak_panjang

# --- Untuk menjalankan lokal di Laragon (tanpa Docker) ---
# PORT=3000
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_USER=root
# DB_PASSWORD=
# DB_NAME=papan_pengumuman
```

Tulis di README: salin menjadi `.env`, isi nilai sendiri, dan jangan di-commit.

## 4. Hal yang harus kamu periksa sebelum menjalankan

- `Dockerfile` memakai `node:24-alpine`, `COPY package*.json ./` sebelum `RUN npm install`, `EXPOSE 3000`, `CMD ["node","server.js"]`. Jangan memakai tag `latest`.
- `.dockerignore` berisi `node_modules`, `npm-debug.log`, `.git`, `.env`.
- Aplikasi benar-benar membaca semua konfigurasi dari environment variable dan mendengarkan di `0.0.0.0`.
- Retry koneksi database di aplikasi tetap ada (lapisan pengaman tambahan di luar `healthcheck`).
- Tidak ada `localhost`/`127.0.0.1` yang ditulis keras di kode untuk koneksi database.
- Kata sandi seed admin di `init.sql` (`admin123`) hanya untuk belajar. Catat di README bahwa harus diganti pada penggunaan nyata.

## 5. Verifikasi (wajib dijalankan dan dilaporkan)

Jalankan perintah berikut dari folder `app/` dan laporkan hasil tiap langkah. Bila Docker tidak tersedia di lingkungan ini, **katakan terus terang** bahwa langkah belum diuji dan berikan daftar perintah agar mahasiswa menjalankannya sendiri.

```bash
# 1. Versi (dicatat untuk laporan)
docker --version
docker compose version

# 2. Validasi berkas Compose
docker compose config

# 3. Bangun dan jalankan
docker compose up -d --build

# 4. Status: kedua layanan harus berjalan, db berstatus healthy
docker compose ps

# 5. Log (cari "Server berjalan" dan tidak ada error koneksi DB)
docker compose logs web
docker compose logs db

# 6. Cek kesehatan
curl http://localhost:8080/health
```

Buka `http://localhost:8080`, lalu periksa:

- [ ] Beranda menampilkan 5 pengumuman (2 disematkan di atas).
- [ ] Login `admin` / `admin123` berhasil dan tambah/ubah/hapus pengumuman berfungsi.

**Uji persistensi data** (syarat dari dosen: data tidak boleh hilang saat container dibuat ulang):

```bash
# Tambahkan satu pengumuman lewat halaman admin, lalu:
docker compose down          # hapus container dan jaringan, volume TETAP ada
docker compose up -d         # jalankan lagi
# Buka kembali beranda: pengumuman tambahan harus masih ada
```

**Uji ulang dari nol** (membuktikan hasil dapat diulang):

```bash
docker compose down -v       # hapus juga volume
docker compose up -d --build
# Data kembali ke data awal dari init.sql
```

**Uji ketahanan** (opsional tetapi bagus untuk laporan):

```bash
docker compose stop db
curl -i http://localhost:8080/health   # harus 503
docker compose start db
curl -i http://localhost:8080/health   # kembali 200
```

**Pemeriksaan tambahan** (untuk bahan laporan Bab 7):

```bash
docker images modul-web                # catat ukuran image
docker volume ls                       # volume app_dbdata ada
docker network ls                      # jaringan app_default ada
docker compose exec web sh -c "env | grep DB_"   # variabel lingkungan terbaca
```

## 6. Bagian README "Menjalankan dengan Docker"

Tambahkan bagian singkat berisi:
1. Prasyarat (Docker Desktop, versi Docker yang dicatat).
2. Langkah: salin `.env.example` menjadi `.env`, isi nilainya, jalankan `docker compose up -d --build`, buka `http://localhost:8080`.
3. Cara berhenti (`docker compose down`) dan cara reset total (`docker compose down -v`).
4. Penjelasan singkat tiap layanan, volume, dan jaringan (dari bagian 2 di atas).
5. Pemetaan terhadap lima syarat Pak Dimas pada Bab 7:

| Syarat | Bukti dalam proyek |
|---|---|
| 1. Satu perintah setelah Docker terpasang | `docker compose up -d --build` |
| 2. Data tidak hilang saat container dibuat ulang | Volume `dbdata`, diuji dengan `down` lalu `up` |
| 3. Tidak ada kata sandi asli di repositori | `.env` di `.gitignore`, hanya `.env.example` yang di-commit |
| 4. Versi image dicatat, tidak memakai `latest` | `node:24-alpine`, `mysql:8.4`, `modul-web:2.0` |
| 5. Pihak lain bisa mengulang hasilnya | README ini dan `docker compose config` |

6. Daftar **kelebihan dan keterbatasan** yang jujur, misalnya: kernel dipakai bersama host; session disimpan di memori sehingga login hilang saat container web restart; password seed hanya untuk belajar; belum ada pencadangan otomatis volume (sebutkan perintah `mysqldump` via `docker compose exec db` sebagai langkah menuju penggunaan nyata).

## 7. TAHAP 7: Cloudflare Tunnel (kerjakan hanya setelah semua butir Bagian 5 berhasil)

Konteks: aplikasi akan didemokan di perangkat dosen pada jaringan yang berbeda. Aplikasi berjalan di laptop saya lewat Docker dan harus bisa dibuka dari internet lewat HTTPS tanpa membuka port router. Gunakan **Cloudflare Quick Tunnel** (`trycloudflare.com`): tanpa akun dan tanpa domain, URL acak yang **berubah setiap tunnel dibuat ulang**.

Aturan kerja tahap ini:
- Untuk setiap langkah yang mengubah berkas yang sudah ada (kode aplikasi, `Dockerfile`, `docker-compose.yml`), **tampilkan dulu daftar berkas dan perubahannya, lalu tunggu persetujuan saya**.
- Aplikasi ini web server-side (EJS) dengan tautan relatif, jadi **tidak ada "base URL API" yang perlu diubah** dan jangan menambah variabel semacam `API_URL`. Cukup pastikan tidak ada URL absolut `http://localhost...` di view atau `public/js/app.js`; bila ada, laporkan.
- Jangan membuka port database ke internet dan jangan menambah `ports:` pada layanan `db`.

### 7.1 Amankan dulu (sebelum tunnel pernah dinyalakan)

Begitu tunnel menyala, halaman login admin terbuka untuk siapa pun yang tahu URL-nya. Jadi:

1. **Ganti password admin.** Seed `init.sql` memakai `admin123`. Usulkan cara yang aman dan sederhana (mis. skrip kecil `scripts/ganti-password.js` yang memakai `bcryptjs` dan koneksi `.env`, atau perintah `docker compose exec`), minta persetujuan saya, lalu jalankan. Password baru **tidak boleh** tertulis di berkas yang di-commit atau di log. Bukti yang harus ditunjukkan: login dengan password baru berhasil dan `admin123` ditolak.
2. Pastikan `DB_ROOT_PASSWORD`, `DB_PASSWORD`, dan `SESSION_SECRET` di `.env` berisi nilai acak yang kuat (minimal 16 karakter untuk password, 32 karakter untuk `SESSION_SECRET`), bukan nilai contoh dari `.env.example`. Beri saya perintah untuk membuatnya (mis. `openssl rand -base64 24`) dan jangan menampilkan nilai `.env` saya di keluaran.
3. Bila password database diganti setelah volume terlanjur terbentuk, jelaskan bahwa perubahan `MYSQL_PASSWORD` tidak berlaku pada volume lama, dan beri langkah aman (mis. `docker compose down -v` karena data masih data awal), lalu minta konfirmasi saya sebelum menghapus volume.

### 7.2 Periksa aplikasi agar benar di balik proxy HTTPS

Lalu lintas dari Cloudflare tiba di aplikasi sebagai HTTP biasa dengan header `X-Forwarded-*`. Periksa dan laporkan (jangan langsung ubah):

- `app.set("trust proxy", 1)` aktif saat `NODE_ENV=production`.
- Cookie session memakai `secure: "auto"` (atau setara) sehingga bertanda secure saat diakses lewat HTTPS tunnel, tetapi tetap berfungsi saat dibuka lewat `http://localhost:8080`. Jangan memaksa `secure: true` tanpa syarat.
- Redirect (mis. setelah login) memakai path relatif.
- Pembatas percobaan login tetap bekerja (alamat klien terbaca dari proxy, bukan selalu IP container `cloudflared`).
- CSP helmet tidak memblokir halaman saat dibuka lewat domain `trycloudflare.com`.

Bila ada yang perlu diubah, tampilkan perubahannya dan minta persetujuan saya.

### 7.3 Tambahkan layanan `tunnel` ke `docker-compose.yml`

Dua perubahan, keduanya setelah saya setuju:

**a. Healthcheck pada `web`** (agar tunnel baru menyala ketika aplikasi benar-benar siap):

```yaml
  web:
    # ...konfigurasi yang sudah ada...
    healthcheck:
      test: ["CMD-SHELL", "wget -qO- http://127.0.0.1:3000/health || exit 1"]
      interval: 10s
      timeout: 3s
      retries: 5
      start_period: 15s
```

**b. Layanan `tunnel`** dengan **profile `demo`**, supaya `docker compose up -d` biasa tetap tidak membuka aplikasi ke internet (syarat "satu perintah" tetap terpenuhi, dan internet hanya terbuka saat saya sengaja menyalakannya):

```yaml
  tunnel:
    image: cloudflare/cloudflared:<VERSI_RILIS>
    profiles: ["demo"]
    command: tunnel --no-autoupdate --url http://web:3000
    depends_on:
      web:
        condition: service_healthy
    restart: unless-stopped
```

Aturan versi image: **jangan memakai `latest`** dan jangan menebak. Cari tag rilis stabil terbaru `cloudflared` di halaman rilis resmi (GitHub `cloudflare/cloudflared` atau Docker Hub), pakai tag persisnya, dan catat versi serta tanggal pengecekan di README. Bila kamu tidak bisa memeriksanya dari lingkungan ini, **berhenti dan minta saya memberi versinya**.

Catatan: `cloudflared` tidak perlu `ports:` karena koneksinya keluar dari container ke Cloudflare. Layanan `tunnel` hanya bicara ke `web` lewat jaringan Compose.

### 7.4 Jalankan, ambil URL, dan uji

Semua perintah profile memakai `--profile demo` secara konsisten:

```bash
# Jalankan seluruh tumpukan beserta tunnel
docker compose --profile demo up -d --build

# Lihat log tunnel (URL muncul setelah beberapa detik)
docker compose --profile demo logs tunnel

# Ambil URL: Git Bash / Linux / macOS
docker compose --profile demo logs tunnel | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | grep -v '^https://api\.' | tail -1

# Ambil URL: PowerShell
docker compose --profile demo logs tunnel | Select-String -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' | ForEach-Object { $_.Matches.Value } | Where-Object { $_ -notlike 'https://api.*' } | Select-Object -Last 1
```

Lalu uji dengan `curl` dan **tampilkan hasilnya**:

```bash
curl -i https://<url-tunnel>/health      # harus 200 dan {"status":"ok"}
curl -I https://<url-tunnel>/            # harus 200
curl -I https://<url-tunnel>/admin       # harus diarahkan ke /login (302)
```

Bila langsung setelah menyala muncul error 1033 atau 404, tunggu 10-30 detik lalu ulangi sebelum menyimpulkan ada masalah.

Pastikan database tidak terbuka: jalankan `docker compose --profile demo ps` dan tunjukkan bahwa layanan `db` **tidak** punya pemetaan port ke host.

### 7.5 Uji fungsional lewat URL tunnel

Minta saya membuka URL tunnel dari **ponsel dengan data seluler** (jaringan berbeda dari laptop), lalu berikan daftar periksa singkat:

- [ ] Beranda tampil lengkap (CSS Bootstrap termuat) dan pencarian/filter bekerja.
- [ ] Login admin dengan password baru berhasil dan tetap login saat pindah halaman (session bertahan di HTTPS).
- [ ] Tambah/ubah/hapus pengumuman berfungsi (CSRF lolos lewat HTTPS).
- [ ] Toggle sematan lewat `fetch` bekerja.
- [ ] `docker compose --profile demo restart tunnel` menghasilkan **URL baru** dan URL lama tidak lagi bisa dibuka.

### 7.6 Tulis ke README: "Demo lewat Cloudflare Tunnel"

Tambahkan bagian singkat berisi:

**Checklist demo di kampus**

Sebelum berangkat:
1. Docker Desktop terpasang, `.env` terisi nilai kuat, password admin sudah diganti.
2. Jalankan `docker compose --profile demo up -d --build` di rumah, pastikan `/health` lewat URL tunnel 200, lalu uji dari ponsel dengan data seluler.
3. Siapkan laptop dengan baterai penuh dan charger.

Di kampus:
1. Nyalakan Docker Desktop, tunggu statusnya siap.
2. Jalankan `docker compose --profile demo up -d`.
3. Ambil URL tunnel yang **baru** (perintah di 7.4). Tunnel yang dibuat ulang selalu memberi URL baru, jadi URL kemarin tidak berlaku.
4. Buka URL di perangkat dosen, cek `/health` dulu, lalu tunjukkan beranda, login admin, tambah pengumuman, dan toggle sematan.
5. Setelah selesai: `docker compose --profile demo down` (data tetap aman di volume `dbdata`).

Bila tunnel tidak mau tersambung di jaringan kampus (koneksi keluar ke Cloudflare diblokir):
1. Tambahkan `--protocol http2` pada `command` layanan `tunnel` lalu jalankan ulang.
2. Bila masih gagal, pakai hotspot ponsel untuk laptop.
3. Sediakan cadangan: tangkapan layar atau rekaman layar aplikasi berjalan.

**Risiko keamanan** (tulis jujur di README dan laporan):
1. URL tunnel bersifat publik: siapa pun yang tahu URL-nya bisa membuka aplikasi, termasuk halaman login admin. Mitigasi: password admin kuat, pembatas percobaan login, tunnel dimatikan setelah demo, URL tidak dibagikan ke tempat umum.
2. HTTPS diakhiri di Cloudflare, sehingga lalu lintas melewati infrastruktur Cloudflare. Jangan memasukkan data pribadi atau data sensitif asli; gunakan data contoh.
3. Quick Tunnel hanya untuk percobaan: tanpa jaminan uptime, URL acak berubah, dan ada batasan penggunaan. Untuk penggunaan nyata, ganti ke tunnel bernama dengan akun dan domain sendiri.
4. Port database tidak dipublikasikan; `db` hanya terjangkau dari jaringan internal Compose.
5. Rahasia hanya ada di `.env` (tidak masuk image maupun repositori). Jangan menempelkan hasil `docker compose config` ke tempat umum karena dapat menampilkan nilai rahasia.
6. Session disimpan di memori: login hilang saat container `web` restart (keterbatasan yang diketahui).
7. Setelah demo, matikan tunnel dan, bila password pernah terlihat orang lain, gantilah.

Perbarui juga tabel lima syarat di Bagian 6: catat bahwa `docker compose up -d` tanpa profile tetap menjalankan hanya `web` dan `db`, dan `--profile demo` menambah `tunnel` untuk keperluan demo.

## 8. Laporan akhir

Setelah selesai, tulis ringkasan: berkas yang dibuat/diubah, hasil tiap perintah verifikasi (tandai yang tidak bisa diuji), dan masalah yang ditemukan beserta solusinya.
