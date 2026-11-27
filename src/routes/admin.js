/**
 * src/routes/admin.js
 * Rute manajemen pengumuman untuk administrator (dilindungi login).
 */

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireLogin } = require('../middleware/auth');
const { validasiPengumuman } = require('../middleware/validasi');

// Lindungi seluruh rute /admin/* dengan middleware autentikasi
router.use(requireLogin);

// Tabel daftar pengumuman
router.get('/', adminController.index);

// Formulir dan aksi tambah pengumuman
router.get('/pengumuman/baru', adminController.createForm);
router.post('/pengumuman', validasiPengumuman, adminController.create);

// Formulir dan aksi ubah pengumuman
router.get('/pengumuman/:id/ubah', adminController.editForm);
router.post('/pengumuman/:id/ubah', validasiPengumuman, adminController.update);

// Aksi hapus pengumuman
router.post('/pengumuman/:id/hapus', adminController.delete);

// Aksi toggle sematan AJAX
router.post('/pengumuman/:id/sematkan', adminController.togglePin);

module.exports = router;

