// ─── ElderCare Nexus - Shared App Utilities ───────────────────────────────
const API_BASE = '/api';

// ── API Helper ─────────────────────────────────────────────────────────────
const api = {
  getToken: () => localStorage.getItem('ec_token'),

  headers() {
    const h = { 'Content-Type': 'application/json' };
    const t = this.getToken();
    if (t) h['Authorization'] = `Bearer ${t}`;
    return h;
  },

  async get(path) {
    const res = await fetch(API_BASE + path, { headers: this.headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  },

  async post(path, body) {
    const res = await fetch(API_BASE + path, {
      method: 'POST', headers: this.headers(),
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  },

  async put(path, body) {
    const res = await fetch(API_BASE + path, {
      method: 'PUT', headers: this.headers(),
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  },

  async delete(path) {
    const res = await fetch(API_BASE + path, { method: 'DELETE', headers: this.headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  },

  async postForm(path, formData) {
    const tok = this.getToken();
    const headers = {};
    if (tok) headers['Authorization'] = `Bearer ${tok}`;
    const res = await fetch(API_BASE + path, { method: 'POST', headers, body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }
};

// ── Auth Session ───────────────────────────────────────────────────────────
const session = {
  get() {
    try { return JSON.parse(localStorage.getItem('ec_user')); } catch { return null; }
  },
  set(user, token) {
    localStorage.setItem('ec_user', JSON.stringify(user));
    localStorage.setItem('ec_token', token);
  },
  clear() {
    localStorage.removeItem('ec_user');
    localStorage.removeItem('ec_token');
  },
  isLoggedIn() { return !!localStorage.getItem('ec_token'); },
  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = '/pages/login.html';
      return false;
    }
    return true;
  }
};

// ── Toast Notifications ────────────────────────────────────────────────────
function showToast(message, type = 'info', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icons[type] || ''}</span> <span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(120%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ── Modal Helper ───────────────────────────────────────────────────────────
function openModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) { m.classList.remove('active'); document.body.style.overflow = ''; }
}
// Close modal on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
    document.body.style.overflow = '';
  }
});

// ── Format Helpers ─────────────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatCurrency(amount, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(amount || 0);
}
function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}
function getDaysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

// ── Sidebar Navigation ─────────────────────────────────────────────────────
function initSidebar() {
  const currentPath = window.location.pathname;
  document.querySelectorAll('.nav-item').forEach(item => {
    if (item.getAttribute('href') && currentPath.includes(item.getAttribute('href').split('/').pop().replace('.html', ''))) {
      item.classList.add('active');
    }
  });
}

// ── Mobile Sidebar Toggle ──────────────────────────────────────────────────
function toggleSidebar() {
  document.querySelector('.sidebar')?.classList.toggle('open');
}

// ── Load Component HTML (navbar/sidebar) ──────────────────────────────────
async function loadComponent(selector, url) {
  try {
    const res = await fetch(url);
    if (res.ok) {
      const html = await res.text();
      const el = document.querySelector(selector);
      if (el) el.innerHTML = html;
    }
  } catch(e) { /* silent */ }
}

// ── User Avatar Updater ────────────────────────────────────────────────────
function updateUserUI() {
  const user = session.get();
  if (!user) return;
  document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user.name || '');
  document.querySelectorAll('[data-user-role]').forEach(el => el.textContent = user.role || '');
  document.querySelectorAll('[data-user-initials]').forEach(el => el.textContent = getInitials(user.name));
}

// ── Logout ─────────────────────────────────────────────────────────────────
function logout() {
  session.clear();
  window.location.href = '/pages/login.html';
}

// ── Voice Command Setup ────────────────────────────────────────────────────
function initVoiceCommands() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) return;
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.continuous = false;

  recognition.onresult = (e) => {
    const cmd = e.results[0][0].transcript.toLowerCase().trim();
    showToast(`Voice: "${cmd}"`, 'info');
    if (cmd.includes('dashboard')) window.location.href = '/pages/dashboard.html';
    else if (cmd.includes('medicine')) window.location.href = '/pages/medicines.html';
    else if (cmd.includes('medic') || cmd.includes('record')) window.location.href = '/pages/medical.html';
    else if (cmd.includes('emergency') || cmd.includes('sos')) window.location.href = '/pages/emergency.html';
    else if (cmd.includes('doctor') || cmd.includes('appointment')) window.location.href = '/pages/doctor.html';
    else if (cmd.includes('finance') || cmd.includes('expense')) window.location.href = '/pages/finance.html';
    else if (cmd.includes('profile')) window.location.href = '/pages/profile.html';
    else if (cmd.includes('logout')) logout();
  };
  window._voiceRecognition = recognition;
}

function startVoice() {
  if (window._voiceRecognition) {
    window._voiceRecognition.start();
    showToast('Voice command activated – speak now!', 'info');
  } else {
    showToast('Voice commands not supported in your browser', 'warning');
  }
}

// ── QR Health ID ───────────────────────────────────────────────────────────
function generateHealthQR(containerId) {
  const user = session.get();
  if (!user) return;
  const container = document.getElementById(containerId);
  if (!container) return;
  const data = `ELDERCARE-ID:${user._id}|${user.name}|${user.bloodGroup || 'Unknown'}|DOB:${user.age || ''}`;
  container.innerHTML = `
    <div style="background:white;padding:12px;border-radius:12px;display:inline-block">
      <canvas id="qr-canvas"></canvas>
    </div>
    <p style="margin-top:8px;font-size:12px;color:rgba(255,255,255,0.5)">Scan for health info</p>`;
  // Simple QR placeholder (in production, use qrcode.js CDN)
  const canvas = document.getElementById('qr-canvas');
  if (canvas) {
    canvas.width = 128; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1E90FF';
    ctx.fillRect(0,0,128,128);
    ctx.fillStyle = 'white';
    ctx.font = '10px monospace';
    ctx.fillText('HEALTH ID', 20, 60);
    ctx.fillText(user.name?.slice(0,12) || '', 20, 75);
  }
}

// ── Page Load ──────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  updateUserUI();
  initVoiceCommands();
  // Hamburger button event
  document.getElementById('menu-toggle')?.addEventListener('click', toggleSidebar);
  // Logout buttons
  document.querySelectorAll('[data-logout]').forEach(el => el.addEventListener('click', logout));
});
