document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('errorMsg');
    const btnText = document.getElementById('btnText');
    const btnSpinner = document.getElementById('btnSpinner');
    const loginBtn = document.getElementById('loginBtn');

    // Reset UI
    errorMsg.style.display = 'none';
    btnText.style.display = 'none';
    btnSpinner.style.display = 'block';
    loginBtn.disabled = true;

    try {
      const response = await fetch('/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (response.ok && data.token) {
        // Simpan token di localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', username);
        localStorage.setItem('role', data.role || 'user');
        localStorage.setItem('nama', data.nama || username);
        // Redirect ke dashboard
        window.location.href = '/dashboard';
      } else {
        throw new Error(data.error || 'Login failed');
      }
    } catch (err) {
      errorMsg.textContent = err.message;
      errorMsg.style.display = 'block';
    } finally {
      // Restore UI
      btnText.style.display = 'block';
      btnSpinner.style.display = 'none';
      loginBtn.disabled = false;
    }
  });

});
