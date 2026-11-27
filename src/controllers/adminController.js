/**
 * src/controllers/adminController.js
 * Pengendali halaman admin: daftar pengumuman, tambah, ubah, hapus, dan toggle sematan AJAX.
 */

const pengumumanModel = require('../models/pengumumanModel');
const kategoriModel = require('../models/kategoriModel');
const { validationResult } = require('../middleware/validasi');

const adminController = {
  /**
   * Menampilkan daftar semua pengumuman di panel admin.
   */
  async index(req, res) {
    const pengumumanList = await pengumumanModel.getAllForAdmin();
    res.render('admin/index', {
      pageTitle: 'Kelola Pengumuman - Admin',
      pengumumanList
    });
  },

  /**
   * Menampilkan formulir tambah pengumuman baru.
   */
  async createForm(req, res) {
    const kategoriList = await kategoriModel.getAll();
    res.render('admin/form', {
      pageTitle: 'Tambah Pengumuman Baru - Admin',
      isEdit: false,
      kategoriList,
      errors: {},
      formData: {
        judul: '',
        isi: '',
        kategori_id: '',
        tanggal_berakhir: '',
        disematkan: 0
      }
    });
  },

  /**
   * Menyimpan pengumuman baru ke database setelah validasi.
   */
  async create(req, res) {
    const errors = validationResult(req);
    const formData = {
      judul: req.body.judul || '',
      isi: req.body.isi || '',
      kategori_id: req.body.kategori_id || '',
      tanggal_berakhir: req.body.tanggal_berakhir || '',
      disematkan: req.body.disematkan ? 1 : 0
    };

    if (!errors.isEmpty()) {
      const errorMap = {};
      errors.array().forEach((err) => {
        if (!errorMap[err.path]) errorMap[err.path] = err.msg;
      });

      const kategoriList = await kategoriModel.getAll();
      req.setFlash('error', 'Terdapat kesalahan pada data yang Anda masukkan.');
      return res.status(400).render('admin/form', {
        pageTitle: 'Tambah Pengumuman Baru - Admin',
        isEdit: false,
        kategoriList,
        errors: errorMap,
        formData
      });
    }

    await pengumumanModel.create({
      judul: formData.judul,
      isi: formData.isi,
      kategoriId: formData.kategori_id,
      penulisId: req.session.user.id,
      disematkan: formData.disematkan,
      tanggalBerakhir: formData.tanggal_berakhir || null
    });

    req.setFlash('success', 'Pengumuman baru berhasil dipublikasikan.');
    return res.redirect('/admin');
  },

  /**
   * Menampilkan formulir ubah pengumuman.
   */
  async editForm(req, res) {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(404).render('404', {
        pageTitle: 'Pengumuman Tidak Ditemukan',
        url: req.originalUrl
      });
    }

    const pengumuman = await pengumumanModel.findById(id);
    if (!pengumuman) {
      return res.status(404).render('404', {
        pageTitle: 'Pengumuman Tidak Ditemukan',
        url: req.originalUrl
      });
    }

    const kategoriList = await kategoriModel.getAll();

    // Format tanggal YYYY-MM-DD bila ada
    let formattedDate = '';
    if (pengumuman.tanggal_berakhir) {
      const d = new Date(pengumuman.tanggal_berakhir);
      formattedDate = d.toISOString().split('T')[0];
    }

    res.render('admin/form', {
      pageTitle: `Ubah Pengumuman #${pengumuman.id} - Admin`,
      isEdit: true,
      pengumumanId: pengumuman.id,
      kategoriList,
      errors: {},
      formData: {
        judul: pengumuman.judul,
        isi: pengumuman.isi,
        kategori_id: pengumuman.kategori_id,
        tanggal_berakhir: formattedDate,
        disematkan: pengumuman.disematkan
      }
    });
  },

  /**
   * Menyimpan perubahan pengumuman setelah validasi.
   */
  async update(req, res) {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(404).render('404', {
        pageTitle: 'Pengumuman Tidak Ditemukan',
        url: req.originalUrl
      });
    }

    const pengumuman = await pengumumanModel.findById(id);
    if (!pengumuman) {
      return res.status(404).render('404', {
        pageTitle: 'Pengumuman Tidak Ditemukan',
        url: req.originalUrl
      });
    }

    const errors = validationResult(req);
    const formData = {
      judul: req.body.judul || '',
      isi: req.body.isi || '',
      kategori_id: req.body.kategori_id || '',
      tanggal_berakhir: req.body.tanggal_berakhir || '',
      disematkan: req.body.disematkan ? 1 : 0
    };

    if (!errors.isEmpty()) {
      const errorMap = {};
      errors.array().forEach((err) => {
        if (!errorMap[err.path]) errorMap[err.path] = err.msg;
      });

      const kategoriList = await kategoriModel.getAll();
      req.setFlash('error', 'Terdapat kesalahan pada data yang Anda masukkan.');
      return res.status(400).render('admin/form', {
        pageTitle: `Ubah Pengumuman #${id} - Admin`,
        isEdit: true,
        pengumumanId: id,
        kategoriList,
        errors: errorMap,
        formData
      });
    }

    await pengumumanModel.update(id, {
      judul: formData.judul,
      isi: formData.isi,
      kategoriId: formData.kategori_id,
      disematkan: formData.disematkan,
      tanggalBerakhir: formData.tanggal_berakhir || null
    });

    req.setFlash('success', 'Pengumuman berhasil diperbarui.');
    return res.redirect('/admin');
  },

  /**
   * Menghapus pengumuman.
   */
  async delete(req, res) {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      req.setFlash('error', 'ID pengumuman tidak valid.');
      return res.redirect('/admin');
    }

    const success = await pengumumanModel.delete(id);
    if (success) {
      req.setFlash('success', 'Pengumuman berhasil dihapus.');
    } else {
      req.setFlash('error', 'Pengumuman tidak ditemukan atau gagal dihapus.');
    }
    return res.redirect('/admin');
  },

  /**
   * Toggle sematan (pin/unpin) tanpa reload via fetch JSON.
   */
  async togglePin(req, res) {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: 'ID tidak valid' });
    }

    const newStatus = await pengumumanModel.togglePin(id);
    if (newStatus === null) {
      return res.status(404).json({ success: false, error: 'Pengumuman tidak ditemukan' });
    }

    return res.json({
      success: true,
      disematkan: newStatus,
      message: newStatus ? 'Pengumuman berhasil disematkan.' : 'Sematan pengumuman dilepas.'
    });
  }
};

module.exports = adminController;

