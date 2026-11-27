/**
 * src/middleware/auth.js
 * Middleware proteksi rute admin (memastikan pengguna sudah login).
 */

function requireLogin(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  
  if (req.setFlash) {
    req.setFlash('error', 'Silakan login terlebih dahulu untuk mengakses halaman admin.');
  }
  return res.redirect('/login');
}

module.exports = {
  requireLogin
};

