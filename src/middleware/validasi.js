/**
 * src/middleware/validasi.js
 * Aturan validasi sisi server menggunakan express-validator.
 */

const { body, validationResult } = require('express-validator');
const kategoriModel = require('../models/kategoriModel');

const validasiPengumuman = [
  body('judul')
    .trim()
    .notEmpty().withMessage('Judul pengumuman wajib diisi.')
    .isLength({ min: 5, max: 150 }).withMessage('Judul harus terdiri dari 5 hingga 150 karakter.'),

  body('isi')
    .trim()
    .notEmpty().withMessage('Isi pengumuman wajib diisi.')
    .isLength({ min: 10 }).withMessage('Isi pengumuman minimal 10 karakter.'),

  body('kategori_id')
    .notEmpty().withMessage('Kategori wajib dipilih.')
    .isInt().withMessage('Kategori tidak valid.')
    .custom(async (val) => {
      const kategori = await kategoriModel.findById(val);
      if (!kategori) {
        throw new Error('Kategori yang dipilih tidak terdaftar di sistem.');
      }
      return true;
    }),

  body('tanggal_berakhir')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Format tanggal berakhir tidak valid (harus YYYY-MM-DD).')
    .custom((val) => {
      // Bandingkan dengan tanggal hari ini tanpa jam
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Pisahkan YYYY-MM-DD untuk menghindari offset zona waktu
      const [y, m, d] = val.split('-').map(Number);
      const inputDate = new Date(y, m - 1, d);

      if (inputDate < today) {
        throw new Error('Tanggal berakhir tidak boleh sebelum hari ini.');
      }
      return true;
    })
];

const validasiLogin = [
  body('username')
    .trim()
    .notEmpty().withMessage('Username wajib diisi.'),
  body('password')
    .notEmpty().withMessage('Kata sandi wajib diisi.')
];

module.exports = {
  validasiPengumuman,
  validasiLogin,
  validationResult
};

