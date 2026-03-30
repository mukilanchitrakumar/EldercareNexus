const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const Insurance = require('../models/Insurance');
const authMiddleware = require('../middleware/auth');

// ─── EXPENSES ─────────────────────────────────────────────────

// GET /api/finance/expenses
router.get('/expenses', authMiddleware, async (req, res) => {
  try {
    const { category, month, year, page = 1, limit = 20 } = req.query;
    const query = { userId: req.user._id };
    if (category && category !== 'all') query.category = category;
    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0);
      query.date = { $gte: start, $lte: end };
    }
    const expenses = await Expense.find(query).sort('-date').limit(limit * 1).skip((page - 1) * limit);
    const total = await Expense.countDocuments(query);
    const sum = await Expense.aggregate([{ $match: query }, { $group: { _id: null, total: { $sum: '$amount' } } }]);
    res.json({ expenses, total, totalAmount: sum[0]?.total || 0, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/finance/expenses
router.post('/expenses', authMiddleware, async (req, res) => {
  try {
    const { category, title, amount, date, description, paymentMethod, isRecurring, recurringPeriod } = req.body;
    if (!title || !amount) return res.status(400).json({ error: 'Title and amount required' });
    const expense = await Expense.create({
      userId: req.user._id,
      category: category || 'other', title, amount, description,
      date: date || Date.now(),
      paymentMethod: paymentMethod || 'cash',
      isRecurring: isRecurring || false,
      recurringPeriod: recurringPeriod || ''
    });
    res.status(201).json({ message: 'Expense added', expense });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/finance/expenses/:id
router.put('/expenses/:id', authMiddleware, async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body, { new: true }
    );
    if (!expense) return res.status(404).json({ error: 'Expense not found' });
    res.json({ message: 'Expense updated', expense });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/finance/expenses/:id
router.delete('/expenses/:id', authMiddleware, async (req, res) => {
  try {
    await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Expense deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── INSURANCE ────────────────────────────────────────────────

// GET /api/finance/insurance
router.get('/insurance', authMiddleware, async (req, res) => {
  try {
    const insurance = await Insurance.find({ userId: req.user._id }).sort('-createdAt');
    res.json({ insurance, total: insurance.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/finance/insurance
router.post('/insurance', authMiddleware, async (req, res) => {
  try {
    const { provider, policyNumber, policyName, type, coverageAmount, premiumAmount, premiumFrequency, startDate, expiryDate, nominees, benefits, agentName, agentPhone } = req.body;
    if (!provider || !policyNumber || !startDate || !expiryDate) {
      return res.status(400).json({ error: 'Provider, policy number, start and expiry dates required' });
    }
    const insurance = await Insurance.create({
      userId: req.user._id,
      provider, policyNumber, policyName, type: type || 'health',
      coverageAmount, premiumAmount, premiumFrequency: premiumFrequency || 'yearly',
      startDate, expiryDate, nominees: nominees || [], benefits: benefits || [],
      agentName, agentPhone
    });
    res.status(201).json({ message: 'Insurance added', insurance });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/finance/insurance/:id
router.put('/insurance/:id', authMiddleware, async (req, res) => {
  try {
    const insurance = await Insurance.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body, { new: true }
    );
    if (!insurance) return res.status(404).json({ error: 'Insurance not found' });
    res.json({ message: 'Insurance updated', insurance });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/finance/insurance/:id
router.delete('/insurance/:id', authMiddleware, async (req, res) => {
  try {
    await Insurance.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Insurance deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── SUMMARY ─────────────────────────────────────────────────

// GET /api/finance/summary
router.get('/summary', authMiddleware, async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthlyExpenses = await Expense.aggregate([
      { $match: { userId: req.user._id, date: { $gte: startOfMonth } } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    const totalExpenses = await Expense.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const insuranceList = await Insurance.find({ userId: req.user._id, isActive: true });
    const totalCoverage = insuranceList.reduce((s, i) => s + (i.coverageAmount || 0), 0);
    const yearlyPremiums = insuranceList.reduce((s, i) => s + (i.premiumFrequency === 'monthly' ? i.premiumAmount * 12 : i.premiumAmount), 0);

    res.json({
      monthlyExpenses,
      totalExpenses: totalExpenses[0]?.total || 0,
      insurance: { totalPolicies: insuranceList.length, totalCoverage, yearlyPremiums }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
