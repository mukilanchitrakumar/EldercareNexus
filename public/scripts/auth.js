// ─── ElderCare Nexus - Auth Script ────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');

  // ── Login ────────────────────────────────────────────────────────────────
  if (loginForm) {
    // If already logged in, redirect
    if (session.isLoggedIn()) {
      window.location.href = '/pages/dashboard.html';
      return;
    }

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = loginForm.querySelector('[type=submit]');
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      if (!email || !password) { showToast('Please fill in all fields', 'warning'); return; }

      try {
        btn.disabled = true;
        btn.textContent = 'Signing in...';
        const data = await api.post('/auth/login', { email, password });
        session.set(data.user, data.token);
        showToast('Welcome back, ' + data.user.name + '!', 'success');
        setTimeout(() => window.location.href = '/pages/dashboard.html', 800);
      } catch (err) {
        showToast(err.message || 'Login failed', 'error');
        btn.disabled = false;
        btn.textContent = 'Sign In';
      }
    });
  }

  // ── Signup ───────────────────────────────────────────────────────────────
  if (signupForm) {
    if (session.isLoggedIn()) {
      window.location.href = '/pages/dashboard.html';
      return;
    }

    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = signupForm.querySelector('[type=submit]');
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirm-password').value;
      const role = document.getElementById('role')?.value || 'patient';
      const phone = document.getElementById('phone')?.value || '';
      const age = document.getElementById('age')?.value || '';

      if (!name || !email || !password) { showToast('Please fill in all required fields', 'warning'); return; }
      if (password.length < 6) { showToast('Password must be at least 6 characters', 'warning'); return; }
      if (password !== confirmPassword) { showToast('Passwords do not match', 'error'); return; }

      try {
        btn.disabled = true;
        btn.textContent = 'Creating account...';
        const data = await api.post('/auth/register', { name, email, password, role, phone, age: age ? parseInt(age) : null });
        session.set(data.user, data.token);
        showToast('Account created! Welcome to ElderCare Nexus!', 'success');
        setTimeout(() => window.location.href = '/pages/onboarding.html', 800);
      } catch (err) {
        showToast(err.message || 'Registration failed', 'error');
        btn.disabled = false;
        btn.textContent = 'Create Account';
      }
    });
  }

  // ── Password Toggle ──────────────────────────────────────────────────────
  document.querySelectorAll('[data-toggle-password]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-toggle-password');
      const input = document.getElementById(targetId);
      if (!input) return;
      if (input.type === 'password') {
        input.type = 'text';
        btn.textContent = '🙈';
      } else {
        input.type = 'password';
        btn.textContent = '👁️';
      }
    });
  });
});
