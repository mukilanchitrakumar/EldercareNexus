// ─── Medical Records Script ───────────────────────────────────────────────
let currentFilter = 'all';
let allRecords = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!session.requireAuth()) return;
  await loadRecords();

  document.getElementById('add-record-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true; btn.textContent = 'Saving...';
    try {
      const fd = new FormData();
      fd.append('type', document.getElementById('rec-type').value);
      fd.append('title', document.getElementById('rec-title').value);
      fd.append('doctor', document.getElementById('rec-doctor').value);
      fd.append('date', document.getElementById('rec-date').value);
      fd.append('hospital', document.getElementById('rec-hospital').value);
      fd.append('description', document.getElementById('rec-description').value);
      const file = document.getElementById('rec-file').files[0];
      if (file) fd.append('file', file);
      await api.postForm('/medical', fd);
      showToast('Record saved successfully!', 'success');
      closeModal('add-record-modal');
      e.target.reset();
      await loadRecords();
    } catch(err) {
      showToast(err.message, 'error');
    }
    btn.disabled = false; btn.textContent = 'Save Record';
  });

  document.getElementById('search-records').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    const filtered = allRecords.filter(r => r.title.toLowerCase().includes(q) || r.doctor?.toLowerCase().includes(q));
    renderRecords(filtered);
  });
});

async function loadRecords() {
  try {
    const qtype = currentFilter !== 'all' ? `&type=${currentFilter}` : '';
    const data = await api.get(`/medical?limit=50${qtype}`);
    allRecords = data.records || [];
    renderRecords(allRecords);
  } catch(e) {
    showToast('Failed to load records', 'error');
    document.getElementById('records-container').innerHTML = '<p style="text-align:center;padding:40px;color:rgba(255,255,255,0.4)">Failed to load records. Please try again.</p>';
  }
}

function filterBy(type) {
  currentFilter = type;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  document.getElementById(`chip-${type}`)?.classList.add('active');
  loadRecords();
}

const typeIcons = { diagnosis:'🔬', lab_report:'🧪', prescription:'📝', xray:'🦴', scan:'📡', surgery:'🏥', vaccination:'💉', other:'📄' };
const typeColors = { diagnosis:'rgba(30,144,255,0.15)', lab_report:'rgba(155,89,182,0.15)', prescription:'rgba(46,204,113,0.15)', xray:'rgba(231,76,60,0.15)', vaccination:'rgba(243,156,18,0.15)', surgery:'rgba(231,76,60,0.2)', other:'rgba(255,255,255,0.08)' };

function renderRecords(records) {
  const container = document.getElementById('records-container');
  if (!records.length) {
    container.innerHTML = `<div style="text-align:center;padding:60px;color:rgba(255,255,255,0.4)">
      <div style="font-size:48px;margin-bottom:12px">📋</div>
      <p style="font-size:18px;font-weight:500;margin-bottom:8px">No records found</p>
      <p style="font-size:14px;margin-bottom:20px">Add your first medical record to get started</p>
      <button onclick="openModal('add-record-modal')" class="btn-primary" style="padding:12px 24px">+ Add First Record</button>
    </div>`;
    return;
  }
  container.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px">
    ${records.map(r => `
    <div class="glass-card p-5" style="border-left:3px solid rgba(30,144,255,0.5)">
      <div class="flex-between mb-3">
        <div style="width:44px;height:44px;border-radius:12px;background:${typeColors[r.type]||'rgba(255,255,255,0.08)'};display:flex;align-items:center;justify-content:center;font-size:22px">${typeIcons[r.type]||'📄'}</div>
        <div class="flex gap-2">
          ${r.fileUrl ? `<a href="${r.fileUrl}" target="_blank" style="padding:6px 12px;border-radius:8px;background:rgba(30,144,255,0.15);color:var(--primary-light);font-size:12px;text-decoration:none;font-weight:600">📎 File</a>` : ''}
          <button onclick="deleteRecord('${r._id}')" style="padding:6px 10px;border-radius:8px;background:rgba(231,76,60,0.15);color:#ff6b5a;border:none;cursor:pointer;font-size:12px">🗑</button>
        </div>
      </div>
      <h3 style="font-weight:700;font-size:16px;margin-bottom:6px;line-height:1.3">${r.title}</h3>
      ${r.description ? `<p style="color:rgba(255,255,255,0.5);font-size:13px;margin-bottom:10px;line-height:1.5">${r.description.slice(0,100)}${r.description.length>100?'...':''}</p>` : ''}
      <div style="display:flex;gap:12px;font-size:12px;color:rgba(255,255,255,0.4)">
        <span>📅 ${formatDate(r.date)}</span>
        ${r.doctor ? `<span>👨‍⚕️ ${r.doctor}</span>` : ''}
        ${r.hospital ? `<span>🏥 ${r.hospital}</span>` : ''}
      </div>
    </div>`).join('')}
  </div>`;
}

async function deleteRecord(id) {
  if (!confirm('Delete this medical record?')) return;
  try {
    await api.delete(`/medical/${id}`);
    showToast('Record deleted', 'success');
    await loadRecords();
  } catch(e) { showToast(e.message, 'error'); }
}
