const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, enum: ['medicine', 'doctor', 'hospital', 'lab_test', 'insurance', 'equipment', 'caregiver', 'other'], default: 'other' },
  title: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'INR' },
  date: { type: Date, default: Date.now },
  description: { type: String, default: '' },
  paymentMethod: { type: String, enum: ['cash', 'card', 'upi', 'insurance', 'other'], default: 'cash' },
  receiptUrl: { type: String, default: '' },
  isRecurring: { type: Boolean, default: false },
  recurringPeriod: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly', ''], default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);
