/**
 * src/controllers/authController.js
 * Pengendali autentikasi: form login, validasi kredensial bcrypt, pembatasan laju login, dan logout.
 */

const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const userModel = require('../models/userModel');
const { validationResult } = require('../middleware/validasi');

// Penyimpanan percobaan login di memori (IP -> { count, lastAttempt })
const loginAttempts = new Map();
const MAX_ATTEMPTS = 5;
const LOCKOUT_PERIOD_MS = 10 * 60 * 1000; // 10 menit

function getClientIp(req) {
  return (
    req.ip ||
    (req.headers['x-forwarded-for'] ? req.headers['x-forwarded-for'].split(',')[0].trim() : null) ||
    req.socket.remoteAddress ||
    'unknown'
  );
}

function checkRateLimit(ip) {
  const record = loginAttempts.get(ip);
  if (!record) return { blocked: false };

  const now = Date.now();
  if (now - record.lastAttempt > LOCKOUT_PERIOD_MS) {
    loginAttempts.delete(ip);
    return { blocked: false };
  }

  if (record.count >= MAX_ATTEMPTS) {
    const remainingMinutes = Math.ceil((LOCKOUT_PERIOD_MS - (now - record.lastAttempt)) / 60000);
    return {
      blocked: true,
      message: `Terlalu banyak percobaan login gagal. Silakan coba kembali dalam ${remainingMinutes} menit.`
    };
  }

  return { blocked: false };
}

function recordFailedAttempt(ip) {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || now - record.lastAttempt > LOCKOUT_PERIOD_MS) {
    loginAttempts.set(ip, { count: 1, lastAttempt: now });
  } else {
    record.count += 1;
    record.lastAttempt = now;
  }
}

function clearRateLimit(ip) {
  loginAttempts.delete(ip);
}

const authController = {
  /**
   * Menampilkan form login.
   */
  showLoginForm(req, res) {
    if (req.session && req.session.user) {
      return res.redirect('/admin');
    }
    res.render('login', {
      pageTitle: 'Masuk - Papan Pengumuman Kampus',
      usernameInput: ''
    });
  },

  /**
   * Memproses login pengguna.
   */
  async processLogin(req, res) {
    const ip = getClientIp(req);
    const rateCheck = checkRateLimit(ip);
    if (rateCheck.blocked) {
      req.setFlash('error', rateCheck.message);
      return res.status(429).render('login', {
        pageTitle: 'Masuk - Papan Pengumuman Kampus',
        usernameInput: req.body.username || ''
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      recordFailedAttempt(ip);
      req.setFlash('error', 'Username atau kata sandi salah.');
      return res.status(400).render('login', {
        pageTitle: 'Masuk - Papan Pengumuman Kampus',
        usernameInput: req.body.username || ''
      });
    }

    const { username, password } = req.body;
    const user = await userModel.findByUsername(username);

    if (!user) {
      recordFailedAttempt(ip);
      req.setFlash('error', 'Username atau kata sandi salah.');
      return res.status(401).render('login', {
        pageTitle: 'Masuk - Papan Pengumuman Kampus',
        usernameInput: username
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      recordFailedAttempt(ip);
      req.setFlash('error', 'Username atau kata sandi salah.');
      return res.status(401).render('login', {
        pageTitle: 'Masuk - Papan Pengumuman Kampus',
        usernameInput: username
      });
    }

    // Login sukses: hapus rekam percobaan login gagal
    clearRateLimit(ip);

    // Regenerasi sesi untuk mencegah session fixation
    req.session.regenerate((err) => {
      if (err) {
        console.error('[AUTH ERROR] Gagal meregenerasi sesi:', err);
        return res.status(500).render('500', {
          pageTitle: 'Kesalahan Sesi - 500',
          message: 'Gagal memperbarui sesi autentikasi.'
        });
      }

      req.session.user = {
        id: user.id,
        username: user.username,
        nama_lengkap: user.nama_lengkap
      };
      req.session.csrfToken = crypto.randomBytes(32).toString('hex');
      req.setFlash('success', `Selamat datang, ${user.nama_lengkap}!`);
      return res.redirect('/admin');
    });
  },

  /**
   * Menghancurkan sesi pengguna (logout).
   */
  logout(req, res) {
    req.session.destroy((err) => {
      if (err) {
        console.error('[AUTH ERROR] Gagal logout:', err);
      }
      res.clearCookie('connect.sid');
      return res.redirect('/login');
    });
  }
};

module.exports = authController;

