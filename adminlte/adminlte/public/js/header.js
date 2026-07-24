// Client-side script to toggle Login / Dashboard link
document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  const authContainer = document.getElementById('authLinkContainer');
  const currentPath = window.location.pathname;
  if (token) {
    authContainer.innerHTML = `<a href="/dashboard" class="${currentPath === '/dashboard' ? 'active' : ''}">Dashboard</a>`;
  } else {
    authContainer.innerHTML = `<a href="/login" class="${currentPath === '/login' ? 'active' : ''}">Login</a>`;
  }
});
