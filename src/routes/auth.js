/**
 * src/routes/auth.js
 * Rute autentikasi: login dan logout.
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validasiLogin } = require('../middleware/validasi');

router.get('/login', authController.showLoginForm);
router.post('/login', validasiLogin, authController.processLogin);
router.post('/logout', authController.logout);

module.exports = router;

