const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['diagnosis', 'lab_report', 'prescription', 'xray', 'scan', 'surgery', 'vaccination', 'other'], default: 'other' },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  doctor: { type: String, default: '' },
  hospital: { type: String, default: '' },
  date: { type: Date, default: Date.now },
  fileUrl: { type: String, default: '' },
  fileName: { type: String, default: '' },
  tags: [{ type: String }],
  isPrivate: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
