/**
 * src/middleware/csrf.js
 * Proteksi CSRF sederhana tanpa paket eksternal.
 * Menyimpan token di session, memeriksa req.body._csrf atau header X-CSRF-Token pada metode mutasi.
 */

const crypto = require('crypto');

function csrfProtection(req, res, next) {
  // Pastikan sesi tersedia
  if (!req.session) {
    return next(new Error('Session belum diinisialisasi untuk middleware CSRF.'));
  }

  // Buat token bila belum ada
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }

  // Sediakan token untuk semua template EJS
  res.locals.csrfToken = req.session.csrfToken;

  // Lewatkan metode aman (idempotent / read-only)
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  // Ambil token dari body form atau header X-CSRF-Token
  const incomingToken = (req.body && req.body._csrf) || req.headers['x-csrf-token'];

  if (!incomingToken || incomingToken !== req.session.csrfToken) {
    const isJson = req.xhr ||
      (req.headers.accept && req.headers.accept.includes('application/json')) ||
      Boolean(req.headers['x-csrf-token']);

    if (isJson) {
      return res.status(403).json({
        success: false,
        error: 'Token CSRF tidak valid atau sesi telah berakhir.'
      });
    }

    return res.status(403).send(
      '<h1>403 Dilarang (Forbidden)</h1><p>Token CSRF tidak valid atau sesi Anda telah kedaluwarsa. Silakan muat ulang halaman dan coba lagi.</p><p><a href="/">Kembali ke Beranda</a></p>'
    );
  }

  next();
}

module.exports = csrfProtection;

