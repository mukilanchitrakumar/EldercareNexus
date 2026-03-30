// ─── Finance Script ───────────────────────────────────────────────────────
let expenseCategory = 'all';

document.addEventListener('DOMContentLoaded', async () => {
  if (!session.requireAuth()) return;
  await loadSummary();
  await loadExpenses();

  document.getElementById('add-expense-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      await api.post('/finance/expenses', {
        category: document.getElementById('exp-cat').value,
        title: document.getElementById('exp-title').value,
        amount: parseFloat(document.getElementById('exp-amount').value),
        date: document.getElementById('exp-date').value || new Date().toISOString().split('T')[0],
        paymentMethod: document.getElementById('exp-payment').value,
        description: document.getElementById('exp-desc').value
      });
      showToast('Expense saved!', 'success');
      closeModal('add-expense-modal');
      e.target.reset();
      await loadExpenses(); await loadSummary();
    } catch(err) { showToast(err.message, 'error'); }
    btn.disabled = false;
  });

  document.getElementById('add-insurance-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      await api.post('/finance/insurance', {
        provider: document.getElementById('ins-provider').value,
        policyNumber: document.getElementById('ins-policy').value,
        policyName: document.getElementById('ins-name').value,
        type: document.getElementById('ins-type').value,
        coverageAmount: parseFloat(document.getElementById('ins-coverage').value) || 0,
        premiumAmount: parseFloat(document.getElementById('ins-premium').value) || 0,
        startDate: document.getElementById('ins-start').value,
        expiryDate: document.getElementById('ins-expiry').value
      });
      showToast('Insurance policy saved!', 'success');
      closeModal('add-insurance-modal');
      e.target.reset();
      await loadInsurance(); await loadSummary();
    } catch(err) { showToast(err.message, 'error'); }
    btn.disabled = false;
  });
});

async function loadSummary() {
  try {
    const data = await api.get('/finance/summary');
    document.getElementById('sum-total').textContent = formatCurrency(data.totalExpenses || 0);
    const monthly = data.monthlyExpenses?.reduce((s, c) => s + c.total, 0) || 0;
    document.getElementById('sum-month').textContent = formatCurrency(monthly);
    document.getElementById('sum-policies').textContent = data.insurance?.totalPolicies || 0;
    document.getElementById('sum-coverage').textContent = formatCurrency(data.insurance?.totalCoverage || 0);
  } catch(e) {}
}

async function loadExpenses(cat) {
  if (cat !== undefined) {
    expenseCategory = cat;
    document.querySelectorAll('[id^="expcat-"]').forEach(b => b.classList.remove('active'));
    document.getElementById(`expcat-${cat}`)?.classList.add('active');
  }
  const list = document.getElementById('expenses-list');
  try {
    const q = expenseCategory !== 'all' ? `?category=${expenseCategory}` : '';
    const data = await api.get(`/finance/expenses${q}`);
    const expenses = data.expenses || [];
    if (!expenses.length) {
      list.innerHTML = `<div style="text-align:center;padding:40px;color:rgba(255,255,255,0.4)"><div style="font-size:48px;margin-bottom:12px">💸</div><p style="margin-bottom:16px">No expenses recorded yet</p><button onclick="openModal('add-expense-modal')" class="btn-primary" style="padding:12px 24px">+ Add First Expense</button></div>`;
      return;
    }
    const catIcons = { medicine:'💊', doctor:'👨‍⚕️', hospital:'🏥', lab_test:'🧪', insurance:'🛡️', equipment:'🩺', caregiver:'👩‍⚕️', other:'📄' };
    const payIcons = { cash:'💵', card:'💳', upi:'📱', insurance:'🛡️', other:'💰' };
    list.innerHTML = `
      <div class="flex-between mb-4" style="font-size:13px;color:rgba(255,255,255,0.5)">
        <span>${expenses.length} transactions</span><span>Total: ${formatCurrency(data.totalAmount || 0)}</span>
      </div>
      <table class="table-glass">
        <thead><tr><th>Category</th><th>Description</th><th>Date</th><th>Payment</th><th style="text-align:right">Amount</th><th></th></tr></thead>
        <tbody>${expenses.map(e => `
          <tr>
            <td><span class="badge badge-primary" style="font-size:12px">${catIcons[e.category] || '📄'} ${e.category}</span></td>
            <td><div style="font-weight:600">${e.title}</div>${e.description ? `<div style="font-size:12px;color:rgba(255,255,255,0.4)">${e.description}</div>` : ''}</td>
            <td style="font-size:13px;color:rgba(255,255,255,0.5)">${formatDate(e.date)}</td>
            <td style="font-size:13px">${payIcons[e.paymentMethod] || ''} ${e.paymentMethod}</td>
            <td style="text-align:right;font-weight:700;color:var(--danger)">-${formatCurrency(e.amount)}</td>
            <td><button onclick="deleteExpense('${e._id}')" style="padding:6px 10px;border-radius:8px;background:rgba(231,76,60,0.15);color:#ff6b5a;border:none;cursor:pointer;font-size:12px">🗑</button></td>
          </tr>`).join('')}
        </tbody>
      </table>`;
  } catch(e) { list.innerHTML = '<p style="padding:20px;color:rgba(255,255,255,0.4)">Failed to load expenses</p>'; }
}

async function loadInsurance() {
  const list = document.getElementById('insurance-list');
  try {
    const data = await api.get('/finance/insurance');
    const policies = data.insurance || [];
    if (!policies.length) {
      list.innerHTML = `<div style="text-align:center;padding:60px;color:rgba(255,255,255,0.4)"><div style="font-size:48px;margin-bottom:12px">🛡️</div><p style="margin-bottom:16px">No insurance policies added</p><button onclick="openModal('add-insurance-modal')" class="btn-primary" style="padding:12px 24px">+ Add Policy</button></div>`;
      return;
    }
    list.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px">${policies.map(p => {
      const daysLeft = getDaysUntil(p.expiryDate);
      const urgency = daysLeft < 0 ? 'badge-danger' : daysLeft < 30 ? 'badge-warning' : 'badge-success';
      return `<div class="glass-card p-5">
        <div class="flex-between mb-3">
          <div style="font-weight:700;font-size:16px">${p.provider}</div>
          <span class="badge ${urgency}" style="font-size:11px">${daysLeft < 0 ? 'Expired' : daysLeft < 30 ? daysLeft + 'd left' : 'Active'}</span>
        </div>
        <div style="font-size:13px;color:rgba(255,255,255,0.5);margin-bottom:12px">Policy: ${p.policyNumber}</div>
        <div class="grid-2 gap-3 mb-3">
          <div style="background:rgba(255,255,255,0.05);padding:10px;border-radius:10px;text-align:center"><div style="font-weight:700;color:var(--accent)">${formatCurrency(p.coverageAmount)}</div><div style="font-size:11px;color:rgba(255,255,255,0.4)">Coverage</div></div>
          <div style="background:rgba(255,255,255,0.05);padding:10px;border-radius:10px;text-align:center"><div style="font-weight:700;color:var(--primary)">${formatCurrency(p.premiumAmount)}</div><div style="font-size:11px;color:rgba(255,255,255,0.4)">Premium/yr</div></div>
        </div>
        <div style="font-size:12px;color:rgba(255,255,255,0.4)">Valid: ${formatDate(p.startDate)} → ${formatDate(p.expiryDate)}</div>
        <button onclick="deleteInsurance('${p._id}')" style="width:100%;margin-top:12px;padding:8px;border-radius:10px;background:rgba(231,76,60,0.1);color:#ff6b5a;border:1px solid rgba(231,76,60,0.2);cursor:pointer;font-size:13px">Remove Policy</button>
      </div>`;
    }).join('')}</div>`;
  } catch(e) { list.innerHTML = '<p style="padding:20px;color:rgba(255,255,255,0.4)">Failed to load</p>'; }
}

function showFinTab(tab) {
  document.getElementById('fin-expenses').style.display = tab === 'expenses' ? 'block' : 'none';
  document.getElementById('fin-insurance').style.display = tab === 'insurance' ? 'block' : 'none';
  document.querySelectorAll('[id^="fintab-"]').forEach(b => b.classList.remove('active'));
  document.getElementById(`fintab-${tab}`)?.classList.add('active');
  if (tab === 'insurance') loadInsurance();
}

async function deleteExpense(id) {
  if (!confirm('Delete this expense?')) return;
  try { await api.delete(`/finance/expenses/${id}`); showToast('Deleted', 'success'); await loadExpenses(); await loadSummary(); } catch(e) { showToast(e.message, 'error'); }
}
async function deleteInsurance(id) {
  if (!confirm('Remove this insurance policy?')) return;
  try { await api.delete(`/finance/insurance/${id}`); showToast('Policy removed', 'success'); await loadInsurance(); await loadSummary(); } catch(e) { showToast(e.message, 'error'); }
}
