/**
 * src/models/kategoriModel.js
 * Akses data tabel kategori.
 */

const { pool } = require('../config/db');

const kategoriModel = {
  /**
   * Mengambil semua kategori, diurutkan menurut abjad nama.
   */
  async getAll() {
    const [rows] = await pool.query(
      'SELECT id, nama, warna FROM kategori ORDER BY nama ASC'
    );
    return rows;
  },

  /**
   * Mencari kategori berdasarkan ID.
   */
  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, nama, warna FROM kategori WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  }
};

module.exports = kategoriModel;

