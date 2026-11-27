/**
 * src/config/db.js
 * Inisialisasi connection pool mysql2/promise dan fungsi retry koneksi.
 */

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const env = require('./env');

const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

/**
 * Mencoba terhubung ke database dengan mekanisme retry hingga 10 kali (jeda 3 detik).
 */
async function connectWithRetry(maxRetries = 10, delayMs = 3000) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const conn = await pool.getConnection();
      console.log(`[DB] Berhasil terhubung ke database MySQL di ${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}`);
      conn.release();
      return true;
    } catch (err) {
      console.error(`[DB] Percobaan koneksi ke-${attempt} gagal: ${err.message}`);
      if (attempt < maxRetries) {
        console.log(`[DB] Mencoba kembali dalam ${delayMs / 1000} detik...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      } else {
        console.error('[DB] Gagal terhubung ke database setelah 10 percobaan. Menghentikan aplikasi.');
        process.exit(1);
      }
    }
  }
}

/**
 * Memeriksa tabel users; bila kosong, buat akun admin default sesuai konfigurasi env.
 */
async function seedAdminIfEmpty() {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM users');
    if (rows[0].total === 0) {
      const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);
      await pool.query(
        'INSERT INTO users (username, password_hash, nama_lengkap) VALUES (?, ?, ?)',
        [env.ADMIN_USERNAME, passwordHash, 'Admin Kampus']
      );
      console.log(`[DB] Akun admin default '${env.ADMIN_USERNAME}' berhasil dibuat.`);
    }
  } catch (err) {
    console.error('[DB] Gagal memeriksa/membuat pengguna default:', err.message);
  }
}

module.exports = {
  pool,
  connectWithRetry,
  seedAdminIfEmpty
};

