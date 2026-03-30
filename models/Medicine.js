const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  time: { type: String, required: true }, // "08:00"
  taken: { type: Boolean, default: false },
  takenAt: { type: Date, default: null }
});

const medicineSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  genericName: { type: String, default: '' },
  dosage: { type: String, required: true }, // "500mg"
  unit: { type: String, default: 'mg' },
  frequency: { type: String, enum: ['once_daily', 'twice_daily', 'thrice_daily', 'every_6hrs', 'weekly', 'as_needed'], default: 'once_daily' },
  times: [{ type: String }], // ["08:00", "20:00"]
  instructions: { type: String, default: '' }, // "Take with food"
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, default: null },
  prescribedBy: { type: String, default: '' },
  refillDate: { type: Date, default: null },
  stock: { type: Number, default: 0 },
  color: { type: String, default: '#1E90FF' },
  isActive: { type: Boolean, default: true },
  todayReminders: [reminderSchema]
}, { timestamps: true });

module.exports = mongoose.model('Medicine', medicineSchema);
