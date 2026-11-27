/**
 * public/js/app.js
 * Interaktivitas antarmuka: toggle sematan AJAX, modal hapus, debounce pencarian,
 * penghitung karakter judul, dan penutupan otomatis flash message.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Penutupan otomatis notifikasi flash setelah 5 detik
  const flashAlerts = document.querySelectorAll('.alert-auto-dismiss');
  flashAlerts.forEach((alertEl) => {
    setTimeout(() => {
      if (typeof bootstrap !== 'undefined' && bootstrap.Alert) {
        const bsAlert = bootstrap.Alert.getOrCreateInstance(alertEl);
        if (bsAlert) bsAlert.close();
      } else {
        alertEl.style.transition = 'opacity 0.5s ease';
        alertEl.style.opacity = '0';
        setTimeout(() => alertEl.remove(), 500);
      }
    }, 5000);
  });

  // 2. Penghitung karakter pada input judul pengumuman
  const inputJudul = document.getElementById('judul');
  const counterJudul = document.getElementById('judul-counter');
  if (inputJudul && counterJudul) {
    const updateCounter = () => {
      const len = inputJudul.value.length;
      counterJudul.textContent = `${len}/150 karakter`;
      if (len > 150) {
        counterJudul.classList.add('text-danger');
      } else {
        counterJudul.classList.remove('text-danger');
      }
    };
    inputJudul.addEventListener('input', updateCounter);
    updateCounter(); // Inisialisasi awal saat form dibuka
  }

  // 3. Pencarian otomatis dengan debounce 400 ms atau tombol Enter
  const searchInput = document.getElementById('input-search');
  const searchForm = document.getElementById('form-search-filter');
  if (searchInput && searchForm) {
    let debounceTimer = null;
    let initialValue = searchInput.value;

    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (searchInput.value !== initialValue) {
          searchForm.submit();
        }
      }, 400);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        clearTimeout(debounceTimer);
        searchForm.submit();
      }
    });

    // Perubahan pada select kategori langsung mengirimkan form
    const selectKategori = document.getElementById('select-kategori');
    if (selectKategori) {
      selectKategori.addEventListener('change', () => {
        searchForm.submit();
      });
    }
  }

  // 4. Modal Konfirmasi Hapus Pengumuman
  const deleteModalEl = document.getElementById('modalKonfirmasiHapus');
  if (deleteModalEl) {
    const deleteForm = document.getElementById('form-hapus-pengumuman');
    const deleteTitleEl = document.getElementById('hapus-judul-pengumuman');

    deleteModalEl.addEventListener('show.bs.modal', (event) => {
      const button = event.relatedTarget;
      if (!button) return;

      const id = button.getAttribute('data-id');
      const judul = button.getAttribute('data-judul');

      if (deleteForm) {
        deleteForm.action = `/admin/pengumuman/${id}/hapus`;
      }
      if (deleteTitleEl) {
        deleteTitleEl.textContent = `"${judul}"`;
      }
    });
  }

  // 5. Toggle Sematan / Lepas Sematan lewat Fetch (AJAX)
  const togglePinButtons = document.querySelectorAll('.btn-toggle-pin');
  togglePinButtons.forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-id');
      const csrfMeta = document.querySelector('meta[name="csrf-token"]');
      const csrfToken = csrfMeta ? csrfMeta.getAttribute('content') : '';

      btn.disabled = true;

      try {
        const response = await fetch(`/admin/pengumuman/${id}/sematkan`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': csrfToken,
            Accept: 'application/json'
          }
        });

        const data = await response.json();

        if (response.ok && data.success) {
          const isPinned = Boolean(data.disematkan);
          const badgeEl = document.getElementById(`badge-pin-${id}`);
          const iconEl = btn.querySelector('i');
          const textEl = btn.querySelector('.btn-pin-text');

          if (isPinned) {
            btn.setAttribute('data-pinned', '1');
            btn.classList.remove('btn-outline-secondary');
            btn.classList.add('btn-warning');
            btn.setAttribute('title', 'Lepas Sematan');
            btn.setAttribute('aria-label', 'Lepas Sematan');
            if (iconEl) iconEl.className = 'bi bi-pin-fill';
            if (textEl) textEl.textContent = 'Lepas Sematan';
            if (badgeEl) {
              badgeEl.className = 'badge bg-primary';
              badgeEl.innerHTML = '<i class="bi bi-pin-fill me-1"></i>Disematkan';
            }
          } else {
            btn.setAttribute('data-pinned', '0');
            btn.classList.remove('btn-warning');
            btn.classList.add('btn-outline-secondary');
            btn.setAttribute('title', 'Sematkan');
            btn.setAttribute('aria-label', 'Sematkan');
            if (iconEl) iconEl.className = 'bi bi-pin';
            if (textEl) textEl.textContent = 'Sematkan';
            if (badgeEl) {
              badgeEl.className = 'badge bg-light text-muted border';
              badgeEl.textContent = 'Biasa';
            }
          }
        } else {
          alert(data.error || 'Gagal mengubah status sematan.');
        }
      } catch (err) {
        console.error('Fetch error:', err);
        alert('Terjadi kesalahan koneksi saat memperbarui sematan.');
      } finally {
        btn.disabled = false;
      }
    });
  });

  // 6. Terapkan warna kategori jika elemen memiliki data-kategori-warna khusus
  const badgesKategori = document.querySelectorAll('[data-kategori-warna]');
  badgesKategori.forEach((badge) => {
    const warna = badge.getAttribute('data-kategori-warna');
    if (warna) {
      badge.style.backgroundColor = warna;
    }
  });
});

