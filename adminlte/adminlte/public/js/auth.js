// auth.js - dipakai bersama di semua halaman yang butuh login (dashboard, users, kategori, product, customer, supplier)
document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = '/login';
    return;
  }

  const role = localStorage.getItem('role') || 'user';
  const nama = localStorage.getItem('nama') || localStorage.getItem('username') || 'User';

  // Tampilkan nama + role di sidebar
  const greetingEl = document.getElementById('greeting');
  if (greetingEl) {
    const roleLabel = role === 'admin' ? 'Admin' : 'User';
    greetingEl.innerText = `Hello ${nama}! (${roleLabel})`;
  }

  // Sembunyikan menu "Pengguna" kalau role bukan admin
  if (role !== 'admin') {
    const usersMenu = document.querySelector('a[href="/users"]');
    if (usersMenu) {
      const li = usersMenu.closest('li.nav-item');
      if (li) li.style.display = 'none';
    }
  }

  // Handle Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('role');
      localStorage.removeItem('nama');
      window.location.href = '/logout';
    });
  }
});
