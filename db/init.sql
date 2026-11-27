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

