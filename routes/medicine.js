const express = require('express');
const router = express.Router();
const Medicine = require('../models/Medicine');
const authMiddleware = require('../middleware/auth');

// GET /api/medicine
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { active } = req.query;
    const query = { userId: req.user._id };
    if (active === 'true') query.isActive = true;
    const medicines = await Medicine.find(query).sort('-createdAt');
    res.json({ medicines, total: medicines.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/medicine
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, genericName, dosage, unit, frequency, times, instructions, startDate, endDate, prescribedBy, refillDate, stock, color } = req.body;
    const medicine = await Medicine.create({
      userId: req.user._id,
      name, genericName, dosage, unit, frequency,
      times: times || [],
      instructions, startDate, endDate, prescribedBy, refillDate,
      stock: stock || 0,
      color: color || '#1E90FF'
    });
    res.status(201).json({ message: 'Medicine added', medicine });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/medicine/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true }
    );
    if (!medicine) return res.status(404).json({ error: 'Medicine not found' });
    res.json({ message: 'Medicine updated', medicine });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/medicine/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!medicine) return res.status(404).json({ error: 'Medicine not found' });
    res.json({ message: 'Medicine deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/medicine/:id/take - mark reminder as taken
router.post('/:id/take', authMiddleware, async (req, res) => {
  try {
    const { time } = req.body;
    const medicine = await Medicine.findOne({ _id: req.params.id, userId: req.user._id });
    if (!medicine) return res.status(404).json({ error: 'Medicine not found' });

    const reminder = medicine.todayReminders.find(r => r.time === time);
    if (reminder) {
      reminder.taken = true;
      reminder.takenAt = new Date();
    } else {
      medicine.todayReminders.push({ time, taken: true, takenAt: new Date() });
    }
    if (medicine.stock > 0) medicine.stock -= 1;
    await medicine.save();
    res.json({ message: 'Marked as taken', medicine });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
