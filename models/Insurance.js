const mongoose = require('mongoose');

const insuranceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  provider: { type: String, required: true, trim: true },
  policyNumber: { type: String, required: true, trim: true },
  policyName: { type: String, default: '' },
  type: { type: String, enum: ['health', 'life', 'dental', 'vision', 'critical_illness', 'accident', 'other'], default: 'health' },
  coverageAmount: { type: Number, default: 0 },
  premiumAmount: { type: Number, default: 0 },
  premiumFrequency: { type: String, enum: ['monthly', 'quarterly', 'yearly'], default: 'yearly' },
  startDate: { type: Date, required: true },
  expiryDate: { type: Date, required: true },
  nominees: [{ name: String, relationship: String, share: Number }],
  benefits: [{ type: String }],
  agentName: { type: String, default: '' },
  agentPhone: { type: String, default: '' },
  documentUrl: { type: String, default: '' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Insurance', insuranceSchema);
