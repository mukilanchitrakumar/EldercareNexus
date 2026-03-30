const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// In-memory SOS log (in production, use a separate collection)
const sosAlerts = [];

// POST /api/emergency/sos
router.post('/sos', authMiddleware, async (req, res) => {
  try {
    const { latitude, longitude, message } = req.body;
    const alert = {
      userId: req.user._id,
      userName: req.user.name,
      latitude,
      longitude,
      message: message || 'Emergency! Please help!',
      timestamp: new Date(),
      status: 'active'
    };
    sosAlerts.unshift(alert);
    // Trim to last 100 alerts
    if (sosAlerts.length > 100) sosAlerts.pop();

    // Get emergency contacts to notify
    const user = await User.findById(req.user._id);
    const contacts = user.emergencyContacts || [];

    res.json({
      message: 'SOS alert sent',
      alert,
      contactsNotified: contacts.length,
      contacts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/emergency/contacts
router.get('/contacts', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ contacts: user.emergencyContacts || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/emergency/contacts - add emergency contact
router.post('/contacts', authMiddleware, async (req, res) => {
  try {
    const { name, phone, relationship } = req.body;
    if (!name || !phone) return res.status(400).json({ error: 'Name and phone required' });

    const user = await User.findById(req.user._id);
    user.emergencyContacts.push({ name, phone, relationship: relationship || 'Family' });
    await user.save();
    res.json({ message: 'Contact added', contacts: user.emergencyContacts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/emergency/contacts/:contactId
router.delete('/contacts/:contactId', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.emergencyContacts = user.emergencyContacts.filter(
      c => c._id.toString() !== req.params.contactId
    );
    await user.save();
    res.json({ message: 'Contact removed', contacts: user.emergencyContacts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/emergency/alerts (admin)
router.get('/alerts', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    res.json({ alerts: sosAlerts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
