/**
 * scripts/ganti-password.js
 * Skrip utilitas untuk memperbarui kata sandi admin secara aman dengan bcrypt.
 * Penggunaan: node scripts/ganti-password.js <password_baru>
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function main() {
  const newPassword = process.argv[2];

  if (!newPassword || newPassword.trim().length < 8) {
    console.error('[GAGAL] Masukkan password baru minimal 8 karakter!');
    console.error('Contoh: node scripts/ganti-password.js PasswordKuatKampus2026!');
    process.exit(1);
  }

  const dbHost = process.env.DB_HOST || '127.0.0.1';
  const dbPort = parseInt(process.env.DB_PORT, 10) || 3306;
  const dbUser = process.env.DB_USER || 'root';
  const dbPassword = process.env.DB_PASSWORD || '';
  const dbName = process.env.DB_NAME || 'papan_pengumuman';

  console.log(`[INFO] Menghubungkan ke basis data ${dbUser}@${dbHost}:${dbPort}/${dbName}...`);

  let conn;
  try {
    conn = await mysql.createConnection({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
      database: dbName
    });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(newPassword, salt);

    const [result] = await conn.execute(
      'UPDATE users SET password_hash = ? WHERE username = ?',
      [hash, 'admin']
    );

    if (result.affectedRows > 0) {
      console.log('[SUKSES] Password admin berhasil diperbarui!');
      console.log('[SUKSES] Password baru siap digunakan untuk login.');
    } else {
      console.warn('[PERINGATAN] User admin tidak ditemukan di database.');
    }
  } catch (err) {
    console.error('[ERROR] Gagal memperbarui password:', err.message);
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
}

main();

