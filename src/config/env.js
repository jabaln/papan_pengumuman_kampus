/**
 * src/config/env.js
 * Membaca dan memvalidasi konfigurasi variabel lingkungan (environment variables).
 */

require('dotenv').config();

const env = {
  PORT: parseInt(process.env.PORT, 10) || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',

  DB_HOST: process.env.DB_HOST || '127.0.0.1',
  DB_PORT: parseInt(process.env.DB_PORT, 10) || 3306,
  DB_USER: process.env.DB_USER || 'root',
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_NAME: process.env.DB_NAME || 'papan_pengumuman',

  SESSION_SECRET: process.env.SESSION_SECRET,
  COOKIE_SECURE: process.env.COOKIE_SECURE === 'true',

  ADMIN_USERNAME: process.env.ADMIN_USERNAME || 'admin',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || ''
};

// Validasi variabel wajib
if (!env.SESSION_SECRET || env.SESSION_SECRET.trim() === '') {
  console.error('[FATAL] Variabel lingkungan SESSION_SECRET wajib diisi untuk keamanan sesi!');
  process.exit(1);
}

module.exports = env;
