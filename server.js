/**
 * server.js
 * Titik masuk utama aplikasi (entry point) untuk bootstrapping:
 * Memuat konfigurasi lingkungan, memastikan koneksi database, dan menjalankan server.
 */

const env = require('./src/config/env');
const { connectWithRetry, seedAdminIfEmpty } = require('./src/config/db');
const app = require('./src/app');

async function startServer() {
  console.log('[BOOT] Memulai inisialisasi Papan Pengumuman Kampus...');

  // Pastikan koneksi database berhasil (retry hingga 10 kali)
  await connectWithRetry();

  // Buat pengguna default jika tabel users masih kosong
  await seedAdminIfEmpty();

  // Jalankan server pada seluruh interface (0.0.0.0) agar siap dikontainerisasi
  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`[BOOT] Server aktif dan mendengarkan di http://0.0.0.0:${env.PORT}`);
    console.log(`[BOOT] Mode lingkungan: ${env.NODE_ENV}`);
  });
}

// Tangani penutupan sinyal (graceful shutdown)
process.on('SIGINT', () => {
  console.log('\n[SHUTDOWN] Menerima sinyal SIGINT. Menutup aplikasi...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n[SHUTDOWN] Menerima sinyal SIGTERM. Menutup aplikasi...');
  process.exit(0);
});

startServer().catch((err) => {
  console.error('[FATAL] Gagal memulai server:', err);
  process.exit(1);
});

