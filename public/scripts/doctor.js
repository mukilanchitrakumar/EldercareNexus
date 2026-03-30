// ─── Doctor Script ────────────────────────────────────────────────────────
let selectedDoctor = null;

// Sample demo doctors (shown when no real doctors in DB)
const demoDoctors = [
  { _id: 'demo1', name: 'Dr. Priya Sharma', specialization: 'Cardiologist', age: 42, rating: 4.9, experience: '18 years', fee: 800, available: true },
  { _id: 'demo2', name: 'Dr. Rajesh Kumar', specialization: 'General Physician', age: 38, rating: 4.7, experience: '12 years', fee: 500, available: true },
  { _id: 'demo3', name: 'Dr. Sunita Reddy', specialization: 'Neurologist', age: 45, rating: 4.8, experience: '20 years', fee: 900, available: false },
  { _id: 'demo4', name: 'Dr. Amit Verma', specialization: 'Orthopedic', age: 40, rating: 4.6, experience: '15 years', fee: 700, available: true },
  { _id: 'demo5', name: 'Dr. Meera Iyer', specialization: 'Diabetologist', age: 36, rating: 4.9, experience: '10 years', fee: 600, available: true },
  { _id: 'demo6', name: 'Dr. Sanjay Patel', specialization: 'Ophthalmologist', age: 48, rating: 4.5, experience: '22 years', fee: 750, available: true }
];

document.addEventListener('DOMContentLoaded', async () => {
  if (!session.requireAuth()) return;
  await loadDoctors();

  document.getElementById('search-doctor').addEventListener('input', debounce(loadDoctors, 400));

  document.getElementById('book-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedDoctor) { showToast('Please select a doctor', 'warning'); return; }
    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true; btn.textContent = 'Booking...';
    try {
      const type = document.querySelector('input[name="appt-type"]:checked')?.value || 'in_person';
      await api.post('/doctor/appointments', {
        doctorId: selectedDoctor._id,
        doctorName: selectedDoctor.name,
        specialization: selectedDoctor.specialization,
        date: document.getElementById('appt-date').value,
        time: document.getElementById('appt-time').value,
        type,
        symptoms: document.getElementById('appt-symptoms').value,
        notes: document.getElementById('appt-notes').value
      });
      showToast('Appointment booked successfully! 🎉', 'success');
      closeModal('book-modal');
      e.target.reset();
    } catch(err) { showToast(err.message, 'error'); }
    btn.disabled = false; btn.textContent = 'Confirm Booking';
  });
});

async function loadDoctors() {
  const grid = document.getElementById('doctors-grid');
  try {
    const q = new URLSearchParams();
    const s = document.getElementById('search-doctor')?.value; if (s) q.set('search', s);
    const spec = document.getElementById('filter-spec')?.value; if (spec) q.set('specialization', spec);
    const data = await api.get(`/doctor/list?${q}`);
    let doctors = data.doctors || [];
    if (!doctors.length) doctors = demoDoctors; // fallback to demo
    renderDoctors(grid, doctors);
  } catch(e) {
    renderDoctors(grid, demoDoctors);
  }
}

function renderDoctors(grid, doctors) {
  grid.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px">
    ${doctors.map(d => `
    <div class="glass-card p-5">
      <div class="flex items-center gap-3 mb-4">
        <div class="avatar avatar-lg" style="background:linear-gradient(135deg,#1E90FF,#2ECC71)">${d.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
        <div>
          <div style="font-weight:700;font-size:16px">${d.name}</div>
          <div style="font-size:13px;color:var(--primary-light)">${d.specialization}</div>
          <div style="font-size:12px;color:rgba(255,255,255,0.4)">${d.experience || 'Experienced'}</div>
        </div>
      </div>
      <div class="flex-between mb-4" style="background:rgba(255,255,255,0.05);border-radius:10px;padding:10px">
        <div class="text-center"><div style="font-weight:700;color:var(--warning)">⭐ ${d.rating || '4.8'}</div><div style="font-size:11px;color:rgba(255,255,255,0.4)">Rating</div></div>
        <div class="text-center"><div style="font-weight:700;color:var(--accent)">₹${d.fee || '500'}</div><div style="font-size:11px;color:rgba(255,255,255,0.4)">Consultation</div></div>
        <div class="text-center"><div style="font-weight:700" class="${d.available!==false ? 'text-accent' : 'text-danger'}">${d.available!==false ? '✓ Available' : '✗ Busy'}</div><div style="font-size:11px;color:rgba(255,255,255,0.4)">Status</div></div>
      </div>
      <button onclick="bookDoctor(${JSON.stringify(d).replace(/"/g,'&quot;')})" class="btn-primary" style="width:100%;padding:12px;font-size:15px" ${d.available===false ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>
        📅 Book Appointment
      </button>
    </div>`).join('')}
  </div>`;
}

function bookDoctor(doctor) {
  selectedDoctor = doctor;
  document.getElementById('booking-doctor-info').innerHTML = `
    <div class="avatar" style="background:linear-gradient(135deg,#1E90FF,#2ECC71)">${doctor.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
    <div><div style="font-weight:700">${doctor.name}</div><div style="font-size:13px;color:var(--primary-light)">${doctor.specialization}</div></div>
    <span class="badge badge-success ml-auto">₹${doctor.fee || '500'}</span>`;
  // Set min date to tomorrow
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  document.getElementById('appt-date').min = tomorrow.toISOString().split('T')[0];
  openModal('book-modal');
}

function updateTypeUI(radio) {
  document.querySelectorAll('[id^="type-"]').forEach(el => el.style.borderColor = 'rgba(255,255,255,0.15)');
  document.getElementById(`type-${radio.value}`).style.borderColor = 'var(--primary)';
}

function showTab(tab) {
  document.getElementById('tab-doctors-content').style.display = tab === 'doctors' ? 'block' : 'none';
  document.getElementById('tab-appointments-content').style.display = tab === 'appointments' ? 'block' : 'none';
  document.querySelectorAll('[id^="tab-"]').forEach(b => b.classList.remove('active'));
  document.getElementById(`tab-${tab}`)?.classList.add('active');
  if (tab === 'appointments') loadAppointments();
}

async function loadAppointments() {
  const list = document.getElementById('appointments-list');
  try {
    const data = await api.get('/doctor/appointments');
    const appts = data.appointments || [];
    if (!appts.length) {
      list.innerHTML = '<div style="text-align:center;padding:60px;color:rgba(255,255,255,0.4)"><div style="font-size:48px;margin-bottom:12px">📅</div><p style="font-size:18px;font-weight:500">No appointments yet</p><button onclick="showTab(\'doctors\')" class="btn-primary" style="padding:12px 24px;margin-top:16px">Find a Doctor</button></div>';
      return;
    }
    const statusColors = { pending:'badge-warning', confirmed:'badge-success', completed:'badge-primary', cancelled:'badge-danger', rescheduled:'badge-warning' };
    const typeIcons = { in_person:'🏥', video:'📹', phone:'📞' };
    list.innerHTML = `<div class="flex flex-col gap-4">${appts.map(a => `
      <div class="glass-card p-5">
        <div class="flex-between flex-wrap gap-3">
          <div class="flex items-center gap-3">
            <div style="width:48px;height:48px;border-radius:14px;background:rgba(30,144,255,0.12);display:flex;align-items:center;justify-content:center;font-size:22px">${typeIcons[a.type] || '🏥'}</div>
            <div>
              <div style="font-weight:700;font-size:16px">Dr. ${a.doctorName || '—'}</div>
              <div style="font-size:13px;color:rgba(255,255,255,0.5)">${a.specialization || 'General'} · ${formatDate(a.date)} at ${a.time}</div>
              ${a.meetingLink ? `<a href="${a.meetingLink}" target="_blank" style="font-size:12px;color:var(--primary-light);text-decoration:none">📹 Join Video Call</a>` : ''}
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span class="badge ${statusColors[a.status] || 'badge-primary'}">${a.status}</span>
            <button onclick="cancelAppt('${a._id}')" style="padding:8px 14px;border-radius:10px;background:rgba(231,76,60,0.15);color:#ff6b5a;border:none;cursor:pointer;font-size:13px">Cancel</button>
          </div>
        </div>
        ${a.symptoms ? `<div style="margin-top:12px;padding:10px;background:rgba(255,255,255,0.04);border-radius:10px;font-size:13px;color:rgba(255,255,255,0.6)">Symptoms: ${a.symptoms}</div>` : ''}
      </div>`).join('')}</div>`;
  } catch(e) { showToast('Failed to load appointments', 'error'); list.innerHTML = '<p style="text-align:center;padding:40px;color:rgba(255,255,255,0.4)">Failed to load</p>'; }
}

async function cancelAppt(id) {
  if (!confirm('Cancel this appointment?')) return;
  try {
    await api.delete(`/doctor/appointments/${id}`);
    showToast('Appointment cancelled', 'success');
    await loadAppointments();
  } catch(e) { showToast(e.message, 'error'); }
}

function debounce(fn, delay) { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); }; }
