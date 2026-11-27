/**
 * src/middleware/errorHandler.js
 * Penanganan rute tidak ditemukan (404) dan kesalahan internal server (500).
 */

function notFoundHandler(req, res, next) {
  res.status(404).render('404', {
    pageTitle: 'Halaman Tidak Ditemukan - 404',
    url: req.originalUrl
  });
}

function globalErrorHandler(err, req, res, next) {
  // Catat pesan dan stack trace lengkap hanya ke konsol/log server
  console.error('[SERVER ERROR]', err);

  const isJson = req.xhr ||
    (req.headers.accept && req.headers.accept.includes('application/json')) ||
    req.path.startsWith('/api/');

  if (isJson) {
    return res.status(500).json({
      success: false,
      error: 'Terjadi kesalahan internal pada server. Silakan hubungi pengelola sistem.'
    });
  }

  // Tampilkan pesan generik tanpa membocorkan stack trace internal
  res.status(500).render('500', {
    pageTitle: 'Kesalahan Server - 500',
    message: 'Terjadi gangguan internal pada sistem. Kami sedang memperbaikinya.'
  });
}

module.exports = {
  notFoundHandler,
  globalErrorHandler
};

