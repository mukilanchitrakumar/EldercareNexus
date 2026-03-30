// ─── Medicine Script ──────────────────────────────────────────────────────
let medicines = [];
let filterMode = 'active';

document.addEventListener('DOMContentLoaded', async () => {
  if (!session.requireAuth()) return;
  await loadMedicines();

  document.getElementById('add-medicine-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true; btn.textContent = 'Adding...';
    try {
      const times = document.getElementById('med-times').value.split(',').map(t => t.trim()).filter(Boolean);
      await api.post('/medicine', {
        name: document.getElementById('med-name').value,
        genericName: document.getElementById('med-generic').value,
        dosage: document.getElementById('med-dosage').value,
        frequency: document.getElementById('med-frequency').value,
        times,
        instructions: document.getElementById('med-instructions').value,
        prescribedBy: document.getElementById('med-prescribed').value,
        stock: parseInt(document.getElementById('med-stock').value) || 0,
        startDate: document.getElementById('med-start').value || null,
        endDate: document.getElementById('med-end').value || null,
        color: document.getElementById('med-color').value
      });
      showToast('Medicine added!', 'success');
      closeModal('add-medicine-modal');
      e.target.reset();
      await loadMedicines();
    } catch(err) { showToast(err.message, 'error'); }
    btn.disabled = false; btn.textContent = 'Add Medicine';
  });
});

async function loadMedicines() {
  try {
    const q = filterMode === 'active' ? '?active=true' : '';
    const data = await api.get(`/medicine${q}`);
    medicines = data.medicines || [];
    renderMedicines();
    updateStats();
  } catch(e) { showToast('Failed to load medicines', 'error'); }
}

function filterMeds(mode) {
  filterMode = mode;
  document.querySelectorAll('[id^="filter-"]').forEach(b => b.classList.remove('active'));
  document.getElementById(`filter-${mode}`)?.classList.add('active');
  loadMedicines();
}

function updateStats() {
  document.getElementById('total-meds').textContent = medicines.filter(m => m.isActive).length;
  let taken = 0, pending = 0, lowStock = 0;
  medicines.forEach(m => {
    const t = m.todayReminders?.filter(r => r.taken).length || 0;
    const tot = m.times?.length || 0;
    taken += t; pending += Math.max(0, tot - t);
    if ((m.stock || 0) < 5 && m.isActive) lowStock++;
  });
  document.getElementById('taken-today').textContent = taken;
  document.getElementById('pending-today').textContent = pending;
  document.getElementById('low-stock').textContent = lowStock;
}

const freqLabels = { once_daily:'Once daily', twice_daily:'Twice daily', thrice_daily:'3× daily', every_6hrs:'Every 6 hrs', weekly:'Weekly', as_needed:'As needed' };

function renderMedicines() {
  const list = document.getElementById('medicines-list');
  if (!medicines.length) {
    list.innerHTML = `<div style="text-align:center;padding:60px;color:rgba(255,255,255,0.4)">
      <div style="font-size:48px;margin-bottom:12px">💊</div>
      <p style="font-size:18px;font-weight:500;margin-bottom:8px">No medicines added yet</p>
      <button onclick="openModal('add-medicine-modal')" class="btn-accent" style="padding:12px 24px;margin-top:8px">+ Add First Medicine</button>
    </div>`;
    return;
  }
  list.innerHTML = medicines.map(m => {
    const taken = m.todayReminders?.filter(r => r.taken).length || 0;
    const total = m.times?.length || 0;
    const pct = total > 0 ? Math.round((taken / total) * 100) : 0;
    const daysLeft = m.endDate ? getDaysUntil(m.endDate) : null;
    return `<div class="flex-between flex-wrap gap-4 p-5 mb-3" style="background:rgba(255,255,255,0.04);border-radius:16px;border:1px solid rgba(255,255,255,0.08);border-left:4px solid ${m.color || '#1E90FF'}">
      <div style="display:flex;align-items:center;gap:14px;flex:1">
        <div style="width:48px;height:48px;border-radius:14px;background:${m.color || '#1E90FF'}22;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0">💊</div>
        <div>
          <div style="font-weight:700;font-size:17px;margin-bottom:2px">${m.name}</div>
          <div style="font-size:13px;color:rgba(255,255,255,0.5)">${m.dosage} · ${freqLabels[m.frequency] || m.frequency}</div>
          ${m.instructions ? `<div style="font-size:12px;color:rgba(255,255,255,0.4);margin-top:2px">ℹ️ ${m.instructions}</div>` : ''}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;min-width:180px">
        <div class="flex-between"><span style="font-size:12px;color:rgba(255,255,255,0.5)">${taken}/${total} doses today</span><span class="badge ${pct === 100 ? 'badge-success' : 'badge-warning'}" style="font-size:11px">${pct}%</span></div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${m.color || '#1E90FF'}"></div></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${(m.times || []).map(t => {
            const r = m.todayReminders?.find(rem => rem.time === t);
            return `<button onclick="takeDose('${m._id}','${t}')" style="padding:4px 10px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;border:1px solid;${r?.taken ? 'background:rgba(46,204,113,0.2);border-color:rgba(46,204,113,0.4);color:#52d68a' : 'background:rgba(30,144,255,0.15);border-color:rgba(30,144,255,0.3);color:var(--primary-light)'}">${r?.taken ? '✓' : '○'} ${t}</button>`;
          }).join('')}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">
        <div style="font-size:12px;color:${(m.stock || 0) < 5 ? 'var(--danger)' : 'rgba(255,255,255,0.5)'};font-weight:600">📦 ${m.stock || 0} left</div>
        ${daysLeft !== null ? `<div style="font-size:12px;color:${daysLeft < 7 ? 'var(--warning)' : 'rgba(255,255,255,0.4)'}">⏳ ${daysLeft > 0 ? daysLeft + 'd left' : 'Expired'}</div>` : ''}
        <button onclick="deleteMedicine('${m._id}')" style="padding:6px 10px;border-radius:8px;background:rgba(231,76,60,0.15);color:#ff6b5a;border:none;cursor:pointer;font-size:12px">🗑 Delete</button>
      </div>
    </div>`;
  }).join('');
}

async function takeDose(id, time) {
  try {
    await api.post(`/medicine/${id}/take`, { time });
    showToast('Dose marked as taken! ✅', 'success');
    await loadMedicines();
  } catch(e) { showToast(e.message, 'error'); }
}

async function deleteMedicine(id) {
  if (!confirm('Delete this medicine?')) return;
  try {
    await api.delete(`/medicine/${id}`);
    showToast('Medicine deleted', 'success');
    await loadMedicines();
  } catch(e) { showToast(e.message, 'error'); }
}
