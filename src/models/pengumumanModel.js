/**
 * src/models/pengumumanModel.js
 * Akses data tabel pengumuman dengan prepared statement dan JOIN tanpa N+1.
 */

const { pool } = require('../config/db');

const pengumumanModel = {
  /**
   * Mengambil pengumuman aktif untuk publik (tidak kedaluwarsa).
   * Mendukung pencarian, filter kategori, dan paginasi LIMIT/OFFSET.
   */
  async getPublished({ q = '', kategoriId = null, limit = 6, offset = 0 } = {}) {
    let sql = `
      SELECT p.id, p.judul, p.isi, p.kategori_id, p.penulis_id, p.disematkan,
             p.tanggal_berakhir, p.created_at, p.updated_at,
             k.nama AS kategori_nama, k.warna AS kategori_warna,
             u.nama_lengkap AS penulis_nama
      FROM pengumuman p
      INNER JOIN kategori k ON p.kategori_id = k.id
      INNER JOIN users u ON p.penulis_id = u.id
      WHERE (p.tanggal_berakhir IS NULL OR p.tanggal_berakhir >= CURDATE())
    `;
    const params = [];

    if (q && q.trim() !== '') {
      sql += ' AND (p.judul LIKE ? OR p.isi LIKE ?)';
      const keyword = `%${q.trim()}%`;
      params.push(keyword, keyword);
    }

    if (kategoriId) {
      sql += ' AND p.kategori_id = ?';
      params.push(parseInt(kategoriId, 10));
    }

    sql += ' ORDER BY p.disematkan DESC, p.created_at DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  /**
   * Menghitung total pengumuman aktif untuk keperluan paginasi publik.
   */
  async countPublished({ q = '', kategoriId = null } = {}) {
    let sql = `
      SELECT COUNT(*) AS total
      FROM pengumuman p
      WHERE (p.tanggal_berakhir IS NULL OR p.tanggal_berakhir >= CURDATE())
    `;
    const params = [];

    if (q && q.trim() !== '') {
      sql += ' AND (p.judul LIKE ? OR p.isi LIKE ?)';
      const keyword = `%${q.trim()}%`;
      params.push(keyword, keyword);
    }

    if (kategoriId) {
      sql += ' AND p.kategori_id = ?';
      params.push(parseInt(kategoriId, 10));
    }

    const [rows] = await pool.query(sql, params);
    return rows[0].total;
  },

  /**
   * Mengambil detail satu pengumuman beserta kategori dan penulis.
   */
  async findById(id) {
    const sql = `
      SELECT p.id, p.judul, p.isi, p.kategori_id, p.penulis_id, p.disematkan,
             p.tanggal_berakhir, p.created_at, p.updated_at,
             k.nama AS kategori_nama, k.warna AS kategori_warna,
             u.nama_lengkap AS penulis_nama,
             CASE
               WHEN p.tanggal_berakhir IS NOT NULL AND p.tanggal_berakhir < CURDATE() THEN 1
               ELSE 0
             END AS sudah_kedaluwarsa
      FROM pengumuman p
      INNER JOIN kategori k ON p.kategori_id = k.id
      INNER JOIN users u ON p.penulis_id = u.id
      WHERE p.id = ?
      LIMIT 1
    `;
    const [rows] = await pool.query(sql, [id]);
    return rows[0] || null;
  },

  /**
   * Mengambil semua pengumuman untuk panel admin (termasuk yang kedaluwarsa).
   */
  async getAllForAdmin() {
    const sql = `
      SELECT p.id, p.judul, p.isi, p.kategori_id, p.penulis_id, p.disematkan,
             p.tanggal_berakhir, p.created_at, p.updated_at,
             k.nama AS kategori_nama, k.warna AS kategori_warna,
             u.nama_lengkap AS penulis_nama,
             CASE
               WHEN p.tanggal_berakhir IS NOT NULL AND p.tanggal_berakhir < CURDATE() THEN 1
               ELSE 0
             END AS sudah_kedaluwarsa
      FROM pengumuman p
      INNER JOIN kategori k ON p.kategori_id = k.id
      INNER JOIN users u ON p.penulis_id = u.id
      ORDER BY p.disematkan DESC, p.created_at DESC
    `;
    const [rows] = await pool.query(sql);
    return rows;
  },

  /**
   * Membuat pengumuman baru.
   */
  async create({ judul, isi, kategoriId, penulisId, disematkan = 0, tanggalBerakhir = null }) {
    const sql = `
      INSERT INTO pengumuman (judul, isi, kategori_id, penulis_id, disematkan, tanggal_berakhir)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(sql, [
      judul,
      isi,
      parseInt(kategoriId, 10),
      parseInt(penulisId, 10),
      disematkan ? 1 : 0,
      tanggalBerakhir || null
    ]);
    return result.insertId;
  },

  /**
   * Memperbarui pengumuman berdasarkan ID.
   */
  async update(id, { judul, isi, kategoriId, disematkan = 0, tanggalBerakhir = null }) {
    const sql = `
      UPDATE pengumuman
      SET judul = ?, isi = ?, kategori_id = ?, disematkan = ?, tanggal_berakhir = ?
      WHERE id = ?
    `;
    const [result] = await pool.query(sql, [
      judul,
      isi,
      parseInt(kategoriId, 10),
      disematkan ? 1 : 0,
      tanggalBerakhir || null,
      id
    ]);
    return result.affectedRows > 0;
  },

  /**
   * Menghapus pengumuman berdasarkan ID.
   */
  async delete(id) {
    const sql = 'DELETE FROM pengumuman WHERE id = ?';
    const [result] = await pool.query(sql, [id]);
    return result.affectedRows > 0;
  },

  /**
   * Toggle status disematkan (pin/unpin).
   * Mengembalikan status baru (1 atau 0).
   */
  async togglePin(id) {
    const current = await this.findById(id);
    if (!current) return null;

    const newStatus = current.disematkan ? 0 : 1;
    await pool.query('UPDATE pengumuman SET disematkan = ? WHERE id = ?', [newStatus, id]);
    return newStatus;
  }
};

module.exports = pengumumanModel;

