/**
 * src/controllers/publikController.js
 * Pengendali tampilan publik: Beranda dan Detail Pengumuman.
 */

const pengumumanModel = require('../models/pengumumanModel');
const kategoriModel = require('../models/kategoriModel');

const ITEMS_PER_PAGE = 6;

const publikController = {
  /**
   * Menampilkan beranda pengumuman dengan fitur pencarian, filter kategori, dan paginasi.
   */
  async index(req, res) {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const kategoriId = req.query.kategori ? parseInt(req.query.kategori, 10) : null;
    let page = parseInt(req.query.page, 10);
    if (isNaN(page) || page < 1) page = 1;

    const offset = (page - 1) * ITEMS_PER_PAGE;

    // Ambil data pengumuman aktif dan hitung total
    const [pengumumanList, totalCount, kategoriList] = await Promise.all([
      pengumumanModel.getPublished({ q, kategoriId, limit: ITEMS_PER_PAGE, offset }),
      pengumumanModel.countPublished({ q, kategoriId }),
      kategoriModel.getAll()
    ]);

    const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE) || 1;

    res.render('beranda', {
      pageTitle: 'Beranda - Papan Pengumuman Kampus',
      pengumumanList,
      kategoriList,
      q,
      kategoriId,
      page,
      totalPages,
      totalCount
    });
  },

  /**
   * Menampilkan halaman detail pengumuman.
   */
  async detail(req, res, next) {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(404).render('404', {
        pageTitle: 'Halaman Tidak Ditemukan - 404',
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

    res.render('detail', {
      pageTitle: `${pengumuman.judul} - Papan Pengumuman Kampus`,
      pengumuman
    });
  }
};

module.exports = publikController;

