/**
 * src/middleware/flash.js
 * Notifikasi kilat (flash messages) berbasis sesi yang tampil sekali saja.
 */

function flashMiddleware(req, res, next) {
  // Salin pesan flash ke res.locals agar dapat diakses oleh template EJS
  res.locals.flash = {
    success: (req.session && req.session.flashSuccess) || null,
    error: (req.session && req.session.flashError) || null
  };

  // Hapus flash dari session setelah disalin ke locals
  if (req.session) {
    delete req.session.flashSuccess;
    delete req.session.flashError;
  }

  // Fungsi pembantu untuk mengatur pesan flash berikutnya atau pada render langsung
  req.setFlash = (type, message) => {
    if (res.locals && res.locals.flash) {
      res.locals.flash[type] = message;
    }
    if (!req.session) return;
    if (type === 'success') {
      req.session.flashSuccess = message;
    } else if (type === 'error') {
      req.session.flashError = message;
    }
  };

  next();
}

module.exports = flashMiddleware;
