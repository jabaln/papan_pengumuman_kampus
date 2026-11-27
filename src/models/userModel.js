/**
 * src/models/userModel.js
 * Akses data tabel users dengan prepared statement.
 */

const { pool } = require('../config/db');

const userModel = {
  /**
   * Mencari pengguna berdasarkan username.
   */
  async findByUsername(username) {
    const [rows] = await pool.query(
      'SELECT id, username, password_hash, nama_lengkap, created_at FROM users WHERE username = ? LIMIT 1',
      [username]
    );
    return rows[0] || null;
  },

  /**
   * Mencari pengguna berdasarkan ID.
   */
  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, username, nama_lengkap, created_at FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Menghitung total pengguna.
   */
  async countUsers() {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM users');
    return rows[0].total;
  }
};

module.exports = userModel;

