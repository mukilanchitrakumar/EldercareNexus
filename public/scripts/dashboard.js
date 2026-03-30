// ─── ElderCare Nexus - Dashboard Script ───────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  if (!session.requireAuth()) return;

  const user = session.get();

  // Greeting
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  document.getElementById('page-greeting').textContent = `${greet} 👋`;
  document.getElementById('user-name').textContent = user?.name || 'User';
  document.getElementById('page-date').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Show admin link if needed
  if (user?.role === 'admin') document.getElementById('admin-link').style.display = 'block';
  document.getElementById('user-role-badge').textContent = user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1) || 'Patient';

  // Load all stats concurrently
  await Promise.allSettled([loadRecords(), loadMedicines(), loadAppointments(), loadExpenses()]);

  // Daily health tip
  const tips = [
    "Drink at least 8 glasses of water today. Hydration is key for seniors! 💧",
    "Take a 20-minute walk today. Gentle exercise improves heart health. 🚶",
    "Check your blood pressure readings and log them in your records. ❤️",
    "Remember to take your medicines on time for best effectiveness. 💊",
    "Social connection improves mental health. Call a loved one today! 📞",
    "Deep breathing for 5 minutes reduces stress and improves oxygen flow. 🌬️",
    "Eat fruits and vegetables rich in antioxidants to boost immunity. 🥦"
  ];
  document.getElementById('tip-text').textContent = tips[new Date().getDay() % tips.length];

  // Add chatbot greeting
  addChatMessage('bot', "Hello! I'm your AI health assistant. Ask me anything about medications, symptoms, or general health advice! 😊");
});

async function loadRecords() {
  try {
    const data = await api.get('/medical?limit=3');
    document.getElementById('stat-records').textContent = data.total || 0;
    const div = document.getElementById('recent-records');
    if (!data.records?.length) {
      div.innerHTML = '<div style="text-align:center;padding:20px;color:rgba(255,255,255,0.4)"><div style="font-size:36px;margin-bottom:8px">📋</div><p>No records yet</p><a href="/pages/medical.html" class="btn-ghost" style="display:inline-block;margin-top:12px;padding:10px 20px;text-decoration:none;font-size:14px">Add First Record</a></div>';
      return;
    }
    const typeIcons = { diagnosis:'🔬', lab_report:'🧪', prescription:'📝', xray:'🦴', scan:'📡', surgery:'🏥', vaccination:'💉', other:'📄' };
    div.innerHTML = data.records.map(r => `
      <div style="display:flex;align-items:center;gap-12px;gap:12px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.06)">
        <div style="width:40px;height:40px;border-radius:10px;background:rgba(30,144,255,0.12);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">${typeIcons[r.type] || '📄'}</div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.title}</div>
          <div style="font-size:12px;color:rgba(255,255,255,0.4)">${formatDate(r.date)} · ${r.doctor || 'Unknown'}</div>
        </div>
      </div>`).join('');
  } catch(e) { document.getElementById('stat-records').textContent = '0'; }
}

async function loadMedicines() {
  try {
    const data = await api.get('/medicine?active=true');
    document.getElementById('stat-medicines').textContent = data.total || 0;
    const div = document.getElementById('today-medicines');
    if (!data.medicines?.length) {
      div.innerHTML = '<div style="text-align:center;padding:20px;color:rgba(255,255,255,0.4)"><div style="font-size:36px;margin-bottom:8px">💊</div><p>No medicines added</p><a href="/pages/medicines.html" class="btn-ghost" style="display:inline-block;margin-top:12px;padding:10px 20px;text-decoration:none;font-size:14px">Add Medicine</a></div>';
      return;
    }
    div.innerHTML = data.medicines.slice(0,4).map(m => {
      const taken = m.todayReminders?.filter(r => r.taken).length || 0;
      const total = m.times?.length || 1;
      const pct = Math.round((taken / total) * 100);
      return `<div style="padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.06)">
        <div class="flex-between mb-2">
          <div style="display:flex;align-items:center;gap:10px">
            <div style="width:12px;height:12px;border-radius:50%;background:${m.color || '#1E90FF'};flex-shrink:0"></div>
            <div><div style="font-weight:600;font-size:14px">${m.name}</div><div style="font-size:12px;color:rgba(255,255,255,0.4)">${m.dosage}</div></div>
          </div>
          <span class="badge ${taken === total ? 'badge-success' : 'badge-warning'}" style="font-size:11px">${taken}/${total} taken</span>
        </div>
        <div class="progress-bar" style="height:5px"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>`;
    }).join('');
  } catch(e) { document.getElementById('stat-medicines').textContent = '0'; }
}

async function loadAppointments() {
  try {
    const data = await api.get('/doctor/appointments?upcoming=true');
    document.getElementById('stat-appointments').textContent = data.total || 0;
    const div = document.getElementById('upcoming-appointments');
    if (!data.appointments?.length) {
      div.innerHTML = '<div style="text-align:center;padding:20px;color:rgba(255,255,255,0.4)"><div style="font-size:36px;margin-bottom:8px">📅</div><p>No upcoming appointments</p><a href="/pages/doctor.html" class="btn-ghost" style="display:inline-block;margin-top:12px;padding:10px 20px;text-decoration:none;font-size:14px">Book Now</a></div>';
      return;
    }
    const statusColors = { pending:'badge-warning', confirmed:'badge-success', completed:'badge-primary', cancelled:'badge-danger' };
    div.innerHTML = data.appointments.slice(0,3).map(a => `
      <div style="padding:12px;border-radius:12px;background:rgba(255,255,255,0.04);margin-bottom:8px">
        <div class="flex-between mb-1">
          <div style="font-weight:600;font-size:14px">Dr. ${a.doctorName || '—'}</div>
          <span class="badge ${statusColors[a.status] || 'badge-primary'}" style="font-size:11px">${a.status}</span>
        </div>
        <div style="font-size:12px;color:rgba(255,255,255,0.5)">${a.specialization || 'General'} · ${formatDate(a.date)} at ${a.time}</div>
        <div style="font-size:12px;color:rgba(255,255,255,0.4);margin-top:4px">📍 ${a.type === 'video' ? 'Video call' : 'In-person'}</div>
      </div>`).join('');
  } catch(e) { document.getElementById('stat-appointments').textContent = '0'; }
}

async function loadExpenses() {
  try {
    const data = await api.get('/finance/summary');
    const monthly = data.monthlyExpenses?.reduce((s, c) => s + c.total, 0) || 0;
    document.getElementById('stat-expenses').textContent = formatCurrency(monthly);
  } catch(e) { document.getElementById('stat-expenses').textContent = '₹0'; }
}

// ── AI Chatbot ──────────────────────────────────────────────────────────────
function toggleChatbot() {
  const win = document.getElementById('chatbot-window');
  win.style.display = win.style.display === 'none' ? 'flex' : 'none';
}

function addChatMessage(type, text) {
  const msgs = document.getElementById('chat-messages');
  const isBot = type === 'bot';
  msgs.innerHTML += `<div style="display:flex;align-items:flex-start;gap:8px;${isBot ? '' : 'flex-direction:row-reverse'}">
    ${isBot ? '<div style="width:28px;height:28px;border-radius:50%;background:rgba(30,144,255,0.2);display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0">🤖</div>' : ''}
    <div style="max-width:75%;padding:10px 14px;border-radius:14px;font-size:13px;line-height:1.5;${isBot ? 'background:rgba(255,255,255,0.08)' : 'background:rgba(30,144,255,0.25)'}">${text}</div>
  </div>`;
  msgs.scrollTop = msgs.scrollHeight;
}

const chatKnowledge = [
  { keywords: ['headache','head pain','migraine'], response: "For headaches, rest in a quiet dark room, stay hydrated, and apply a cold compress. If severe or persistent, please consult your doctor immediately." },
  { keywords: ['bp','blood pressure','hypertension'], response: "Monitor blood pressure daily. Reduce salt intake, exercise regularly, avoid stress, and take prescribed medications consistently." },
  { keywords: ['sugar','diabetes','glucose'], response: "For diabetes management: maintain regular meal times, avoid sugary foods, check blood sugar as advised, stay active, and take medications as prescribed." },
  { keywords: ['pain','ache','hurt'], response: "For pain management, rest the affected area, apply ice (acute) or heat (chronic), and take prescribed pain relief. Consult your doctor if pain persists beyond 2-3 days." },
  { keywords: ['medicine','medication','tablet','pill'], response: "Always take medicines at the same time daily, with or without food as advised. Never skip doses. Use our reminder system to stay on track! 💊" },
  { keywords: ['sleep','insomnia','rest'], response: "For better sleep: maintain a regular bedtime, avoid screens before bed, keep your room cool and dark. Mild exercise during the day also helps." },
  { keywords: ['diet','eat','food','nutrition'], response: "For seniors, focus on high-fiber foods, lean proteins, calcium-rich dairy, and plenty of fruits and vegetables. Stay hydrated with 8+ glasses daily." },
  { keywords: ['exercise','walk','physical'], response: "Low-impact exercises like walking, swimming, or gentle yoga are excellent for seniors. Aim for 30 minutes of gentle activity daily." },
  { keywords: ['emergency','help','urgent','serious'], response: "🚨 If this is a medical emergency, use the Emergency SOS button immediately! It will alert your emergency contacts with your location." },
  { keywords: ['appointment','doctor','consult'], response: "You can book an appointment with any of our verified doctors on the Doctors page. Video consultation is also available from the comfort of your home!" },
  { keywords: ['heart','chest','cardiac'], response: "Chest pain or irregular heartbeat requires immediate medical attention. Use SOS if severe. For general care: follow a heart-healthy diet and take prescribed medications." },
  { keywords: ['memory','forget','dementia'], response: "Memory exercises like puzzles, reading, and social activities help. Keep a routine, use reminders, and discuss any significant memory concerns with your doctor." }
];

function sendChat() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  addChatMessage('user', text);
  input.value = '';

  setTimeout(() => {
    const lower = text.toLowerCase();
    let response = "I understand your concern. For personalized medical advice, please consult your doctor. For emergencies, use the SOS button! 🏥";
    for (const item of chatKnowledge) {
      if (item.keywords.some(k => lower.includes(k))) { response = item.response; break; }
    }
    addChatMessage('bot', response);
  }, 600);
}
