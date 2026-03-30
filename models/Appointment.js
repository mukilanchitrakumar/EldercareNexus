const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorName: { type: String, required: true },
  specialization: { type: String, default: '' },
  date: { type: Date, required: true },
  time: { type: String, required: true }, // "10:30"
  duration: { type: Number, default: 30 }, // minutes
  type: { type: String, enum: ['in_person', 'video', 'phone'], default: 'in_person' },
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled', 'rescheduled'], default: 'pending' },
  notes: { type: String, default: '' },
  symptoms: { type: String, default: '' },
  prescription: { type: String, default: '' },
  followUp: { type: Date, default: null },
  meetingLink: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
