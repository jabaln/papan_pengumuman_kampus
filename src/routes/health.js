/**
 * src/routes/health.js
 * Endpoint pemeriksaan kesiapan & kesehatan sistem (liveness/readiness probe).
 */

const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');

router.get('/', async (req, res) => {
  try {
    // Uji konektivitas aktif ke basis data MySQL
    await pool.query('SELECT 1');
    return res.status(200).json({ status: 'ok' });
  } catch (err) {
    console.error('[HEALTH CHECK FAILED]', err.message);
    return res.status(503).json({ status: 'error' });
  }
});

module.exports = router;

