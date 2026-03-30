const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const MedicalRecord = require('../models/MedicalRecord');
const authMiddleware = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB

// GET /api/medical - get all records for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { type, search, page = 1, limit = 20 } = req.query;
    const query = { userId: req.user._id };
    if (type && type !== 'all') query.type = type;
    if (search) query.title = { $regex: search, $options: 'i' };

    const records = await MedicalRecord.find(query)
      .sort('-date')
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await MedicalRecord.countDocuments(query);
    res.json({ records, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/medical - create record
router.post('/', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    const { type, title, description, doctor, hospital, date, tags } = req.body;
    const record = await MedicalRecord.create({
      userId: req.user._id,
      type, title, description, doctor, hospital,
      date: date || Date.now(),
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      fileUrl: req.file ? `/uploads/${req.file.filename}` : '',
      fileName: req.file ? req.file.originalname : ''
    });
    res.status(201).json({ message: 'Record added', record });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/medical/:id - single record
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ _id: req.params.id, userId: req.user._id });
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json({ record });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/medical/:id
router.put('/:id', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    const { type, title, description, doctor, hospital, date, tags } = req.body;
    const updates = { type, title, description, doctor, hospital, date: date || Date.now(), tags: tags ? tags.split(',').map(t => t.trim()) : [] };
    if (req.file) {
      updates.fileUrl = `/uploads/${req.file.filename}`;
      updates.fileName = req.file.originalname;
    }
    const record = await MedicalRecord.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates, { new: true }
    );
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json({ message: 'Record updated', record });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/medical/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const record = await MedicalRecord.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json({ message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
