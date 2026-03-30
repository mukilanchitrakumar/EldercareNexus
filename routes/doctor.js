const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const authMiddleware = require('../middleware/auth');

// GET /api/doctor/list - list all doctors
router.get('/list', authMiddleware, async (req, res) => {
  try {
    const { specialization, search } = req.query;
    const query = { role: 'doctor', isActive: true };
    if (specialization) query.specialization = { $regex: specialization, $options: 'i' };
    if (search) query.name = { $regex: search, $options: 'i' };
    const doctors = await User.find(query).select('-password').sort('name');
    res.json({ doctors, total: doctors.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/doctor/appointments - book appointment
router.post('/appointments', authMiddleware, async (req, res) => {
  try {
    const { doctorId, doctorName, specialization, date, time, type, notes, symptoms } = req.body;
    if (!doctorId || !date || !time) return res.status(400).json({ error: 'Doctor, date, and time required' });

    const appointment = await Appointment.create({
      patientId: req.user._id,
      doctorId, doctorName, specialization, date, time,
      type: type || 'in_person',
      notes, symptoms,
      meetingLink: type === 'video' ? `https://meet.eldercare.app/${Date.now()}` : ''
    });
    res.status(201).json({ message: 'Appointment booked', appointment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/doctor/appointments - get appointments (for both patient and doctor)
router.get('/appointments', authMiddleware, async (req, res) => {
  try {
    const { status, upcoming } = req.query;
    let query = {};

    if (req.user.role === 'doctor') {
      query.doctorId = req.user._id;
    } else if (req.user.role === 'patient') {
      query.patientId = req.user._id;
    } else if (req.user.role === 'admin') {
      // admin sees all
    }

    if (status) query.status = status;
    if (upcoming === 'true') query.date = { $gte: new Date() };

    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization')
      .sort('date');
    res.json({ appointments, total: appointments.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/doctor/appointments/:id - update appointment status
router.put('/appointments/:id', authMiddleware, async (req, res) => {
  try {
    const { status, notes, prescription, followUp } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status, notes, prescription, followUp },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    res.json({ message: 'Appointment updated', appointment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/doctor/appointments/:id - cancel appointment
router.delete('/appointments/:id', authMiddleware, async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    res.json({ message: 'Appointment cancelled', appointment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
