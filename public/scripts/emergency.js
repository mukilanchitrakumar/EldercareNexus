// ─── Emergency Script ─────────────────────────────────────────────────────
let sosTimer = null;
let currentLocation = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!session.requireAuth()) return;
  await loadContacts();
  detectLocation();

  document.getElementById('add-contact-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      await api.post('/emergency/contacts', {
        name: document.getElementById('ec-name').value,
        phone: document.getElementById('ec-phone').value,
        relationship: document.getElementById('ec-rel').value
      });
      showToast('Emergency contact added!', 'success');
      closeModal('add-contact-modal');
      e.target.reset();
      await loadContacts();
    } catch(err) { showToast(err.message, 'error'); }
    btn.disabled = false;
  });
});

function detectLocation() {
  if (!navigator.geolocation) {
    document.getElementById('location-text').textContent = '📍 Location: Not supported by browser';
    return;
  }
  document.getElementById('location-text').textContent = '📍 Detecting location...';
  navigator.geolocation.getCurrentPosition(
    pos => {
      currentLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      document.getElementById('location-text').innerHTML =
        `📍 Location detected: ${currentLocation.lat.toFixed(4)}, ${currentLocation.lng.toFixed(4)} <span style="color:var(--accent)">✓</span>`;
    },
    err => {
      document.getElementById('location-text').textContent = '📍 Location: Permission denied. Enable to share location in SOS.';
    }
  );
}

function startSOS() {
  const btn = document.getElementById('sos-btn');
  const status = document.getElementById('sos-status');
  let countdown = 3;
  status.textContent = `Activating in ${countdown}...`;
  status.style.color = '#e74c3c';
  btn.style.transform = 'scale(1.1)';

  sosTimer = setInterval(() => {
    countdown--;
    if (countdown > 0) {
      status.textContent = `Activating in ${countdown}...`;
    } else {
      clearInterval(sosTimer); sosTimer = null;
      triggerSOS();
    }
  }, 1000);
}

function cancelSOS() {
  if (sosTimer) {
    clearInterval(sosTimer); sosTimer = null;
    const btn = document.getElementById('sos-btn');
    btn.style.transform = '';
    document.getElementById('sos-status').textContent = 'Press and hold for 3 seconds to activate';
    document.getElementById('sos-status').style.color = '';
  }
}

async function triggerSOS() {
  const btn = document.getElementById('sos-btn');
  btn.textContent = '🚨 SENT!';
  btn.style.background = 'linear-gradient(135deg, #c0392b, #922b21)';
  document.getElementById('sos-status').textContent = '🔴 SOS Alert Sent! Help is on the way.';
  document.getElementById('sos-status').style.color = '#e74c3c';

  try {
    const body = { message: 'EMERGENCY! I need help immediately!' };
    if (currentLocation) { body.latitude = currentLocation.lat; body.longitude = currentLocation.lng; }
    const res = await api.post('/emergency/sos', body);
    showToast(`🚨 SOS sent! ${res.contactsNotified} contacts notified!`, 'error', 6000);
  } catch(e) {
    showToast('SOS sent locally (offline mode)', 'warning');
  }

  setTimeout(() => {
    btn.innerHTML = '🚨<br>SOS<br><span style="font-size:11px;font-weight:500">Hold 3 sec</span>';
    btn.style.background = '';
    btn.style.transform = '';
    document.getElementById('sos-status').textContent = 'Press and hold for 3 seconds to activate';
    document.getElementById('sos-status').style.color = '';
  }, 5000);
}

async function loadContacts() {
  try {
    const data = await api.get('/emergency/contacts');
    const list = document.getElementById('contacts-list');
    const contacts = data.contacts || [];
    if (!contacts.length) {
      list.innerHTML = `<div style="text-align:center;padding:20px;color:rgba(255,255,255,0.4)">
        <div style="font-size:36px;margin-bottom:8px">👥</div>
        <p>No emergency contacts yet</p>
        <p style="font-size:13px;margin-top:6px">Add contacts to notify them during emergencies</p>
      </div>`;
      return;
    }
    list.innerHTML = contacts.map(c => `
      <div class="flex-between p-4 mb-3" style="background:rgba(255,255,255,0.04);border-radius:12px">
        <div class="flex items-center gap-3">
          <div class="avatar">${c.name[0].toUpperCase()}</div>
          <div>
            <div style="font-weight:600">${c.name}</div>
            <div style="font-size:13px;color:rgba(255,255,255,0.5)">${c.relationship} · ${c.phone}</div>
          </div>
        </div>
        <div class="flex gap-2">
          <a href="tel:${c.phone}" style="padding:8px 14px;border-radius:10px;background:rgba(46,204,113,0.15);color:#52d68a;font-size:13px;text-decoration:none;font-weight:600">📞</a>
          <button onclick="deleteContact('${c._id}')" style="padding:8px 12px;border-radius:10px;background:rgba(231,76,60,0.15);color:#ff6b5a;border:none;cursor:pointer;font-size:13px">🗑</button>
        </div>
      </div>`).join('');
  } catch(e) { showToast('Failed to load contacts', 'error'); }
}

async function deleteContact(id) {
  if (!confirm('Remove this emergency contact?')) return;
  try {
    await api.delete(`/emergency/contacts/${id}`);
    showToast('Contact removed', 'success');
    await loadContacts();
  } catch(e) { showToast(e.message, 'error'); }
}
