/**
 * src/routes/publik.js
 * Rute untuk pengunjung umum (tanpa login).
 */

const express = require('express');
const router = express.Router();
const publikController = require('../controllers/publikController');

router.get('/', publikController.index);
router.get('/pengumuman/:id', publikController.detail);

module.exports = router;

