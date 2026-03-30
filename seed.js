// ─── ElderCare Nexus - Database Seed Script ───────────────────────────────
// Run: node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const MedicalRecord = require('./models/MedicalRecord');
const Medicine = require('./models/Medicine');
const Appointment = require('./models/Appointment');
const Expense = require('./models/Expense');
const Insurance = require('./models/Insurance');

async function seed() {
  console.log('🌱 Seeding ElderCare Nexus database...');
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/eldercare';
  
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB for seeding');
  }

  // Clear existing data
  await Promise.all([
    User.deleteMany({}), MedicalRecord.deleteMany({}), Medicine.deleteMany({}),
    Appointment.deleteMany({}), Expense.deleteMany({}), Insurance.deleteMany({})
  ]);
  console.log('🗑️ Cleared existing data');

  // ── Create Users ──────────────────────────────────────────────────────────
  const admin = await User.create({
    name: 'Admin User', email: 'admin@demo.com', password: 'Demo@1234',
    role: 'admin', phone: '+91-9999999999', age: 35
  });

  const doctor1 = await User.create({
    name: 'Dr. Priya Sharma', email: 'doctor@demo.com', password: 'Demo@1234',
    role: 'doctor', phone: '+91-9876543210', age: 42,
    specialization: 'Cardiologist'
  });

  const doctor2 = await User.create({
    name: 'Dr. Rajesh Kumar', email: 'doctor2@demo.com', password: 'Demo@1234',
    role: 'doctor', phone: '+91-9876543211', age: 38,
    specialization: 'General Physician'
  });

  const doctor3 = await User.create({
    name: 'Dr. Meera Iyer', email: 'doctor3@demo.com', password: 'Demo@1234',
    role: 'doctor', phone: '+91-9876543212', age: 36,
    specialization: 'Diabetologist'
  });

  const doctor4 = await User.create({
    name: 'Dr. Amit Verma', email: 'doctor4@demo.com', password: 'Demo@1234',
    role: 'doctor', phone: '+91-9876543213', age: 45,
    specialization: 'Neurologist'
  });

  const patient = await User.create({
    name: 'Ramesh Sharma', email: 'patient@demo.com', password: 'Demo@1234',
    role: 'patient', phone: '+91-9123456789', age: 68,
    gender: 'male', bloodGroup: 'B+',
    address: 'Banjara Hills, Hyderabad',
    medicalConditions: ['Type 2 Diabetes', 'Hypertension', 'Mild Arthritis'],
    allergies: ['Penicillin', 'Aspirin'],
    emergencyContacts: [
      { name: 'Suresh Sharma', phone: '+91-9876543000', relationship: 'Son' },
      { name: 'Kavitha Sharma', phone: '+91-9876543001', relationship: 'Daughter' }
    ]
  });

  const caregiver = await User.create({
    name: 'Anita Reddy', email: 'caregiver@demo.com', password: 'Demo@1234',
    role: 'caregiver', phone: '+91-9234567890', age: 35
  });

  console.log('👥 Created 7 users (admin, 4 doctors, patient, caregiver)');

  // ── Create Medical Records ─────────────────────────────────────────────────
  const recordsData = [
    { userId: patient._id, type: 'lab_report', title: 'HbA1c Blood Test', doctor: 'Dr. Meera Iyer', hospital: 'Apollo Hospitals', date: new Date('2024-11-15'), description: 'HbA1c: 7.2% (controlled). Fasting glucose: 128 mg/dL. Continue current medications.' },
    { userId: patient._id, type: 'diagnosis', title: 'Hypertension Follow-up', doctor: 'Dr. Priya Sharma', hospital: 'CARE Hospitals', date: new Date('2024-10-20'), description: 'BP: 140/88 mmHg. Medication adjusted. Lifestyle modifications advised.' },
    { userId: patient._id, type: 'prescription', title: 'Monthly Prescription', doctor: 'Dr. Meera Iyer', hospital: 'Apollo Hospitals', date: new Date('2024-12-01'), description: 'Metformin 500mg BD, Amlodipine 5mg OD, Ecosprin 75mg OD. Review in 1 month.' },
    { userId: patient._id, type: 'xray', title: 'Knee X-Ray (Both)', doctor: 'Dr. Amit Verma', hospital: 'KIMS Hospital', date: new Date('2024-09-10'), description: 'Mild osteoarthritis seen in both knees. Physiotherapy recommended.' },
    { userId: patient._id, type: 'vaccination', title: 'Flu Vaccination', doctor: 'Dr. Rajesh Kumar', hospital: 'City Health Clinic', date: new Date('2024-10-01'), description: 'Annual influenza vaccine administered. Next due Oct 2025.' }
  ];
  await MedicalRecord.insertMany(recordsData);
  console.log('📋 Created 5 medical records');

  // ── Create Medicines ──────────────────────────────────────────────────────
  const meds = await Medicine.insertMany([
    { userId: patient._id, name: 'Metformin', dosage: '500mg', frequency: 'twice_daily', times: ['08:00', '20:00'], instructions: 'Take with meals', prescribedBy: 'Dr. Meera Iyer', stock: 28, color: '#2ECC71', isActive: true },
    { userId: patient._id, name: 'Amlodipine', dosage: '5mg', frequency: 'once_daily', times: ['08:00'], instructions: 'Take in morning', prescribedBy: 'Dr. Priya Sharma', stock: 14, color: '#1E90FF', isActive: true },
    { userId: patient._id, name: 'Ecosprin', genericName: 'Aspirin', dosage: '75mg', frequency: 'once_daily', times: ['20:00'], instructions: 'Take after dinner', prescribedBy: 'Dr. Priya Sharma', stock: 30, color: '#e74c3c', isActive: true },
    { userId: patient._id, name: 'Vitamin D3', dosage: '1000 IU', frequency: 'once_daily', times: ['08:00'], instructions: 'Take with breakfast', prescribedBy: 'Dr. Rajesh Kumar', stock: 60, color: '#f39c12', isActive: true }
  ]);
  console.log('💊 Created 4 medicines');

  // ── Create Appointments ───────────────────────────────────────────────────
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 3);
  const nextWeek = new Date(); nextWeek.setDate(nextWeek.getDate() + 10);
  await Appointment.insertMany([
    { patientId: patient._id, doctorId: doctor1._id, doctorName: doctor1.name, specialization: 'Cardiologist', date: tomorrow, time: '10:30', type: 'in_person', status: 'confirmed', symptoms: 'Chest heaviness and mild breathlessness' },
    { patientId: patient._id, doctorId: doctor3._id, doctorName: doctor3.name, specialization: 'Diabetologist', date: nextWeek, time: '11:00', type: 'video', status: 'pending', symptoms: 'Monthly diabetes review', meetingLink: 'https://meet.eldercare.app/demo123' }
  ]);
  console.log('📅 Created 2 appointments');

  // ── Create Expenses ───────────────────────────────────────────────────────
  await Expense.insertMany([
    { userId: patient._id, category: 'medicine', title: 'Monthly medicines purchase', amount: 1850, date: new Date('2024-12-01'), paymentMethod: 'upi' },
    { userId: patient._id, category: 'doctor', title: 'Cardiologist consultation', amount: 800, date: new Date('2024-11-20'), paymentMethod: 'card' },
    { userId: patient._id, category: 'lab_test', title: 'HbA1c + Lipid profile', amount: 1200, date: new Date('2024-11-15'), paymentMethod: 'cash' },
    { userId: patient._id, category: 'hospital', title: 'Knee X-Ray', amount: 600, date: new Date('2024-09-10'), paymentMethod: 'cash' },
    { userId: patient._id, category: 'medicine', title: 'Vitamin supplements', amount: 450, date: new Date('2024-12-05'), paymentMethod: 'upi' }
  ]);
  console.log('💰 Created 5 expenses');

  // ── Create Insurance ──────────────────────────────────────────────────────
  await Insurance.insertMany([
    { userId: patient._id, provider: 'Star Health Insurance', policyNumber: 'STH-2024-789456', policyName: 'Senior Citizen Red Carpet', type: 'health', coverageAmount: 1000000, premiumAmount: 28000, premiumFrequency: 'yearly', startDate: new Date('2024-01-01'), expiryDate: new Date('2024-12-31'), benefits: ['Hospitalization', 'Day Care', 'Pre & Post Hospitalization', 'No Claim Bonus'] },
    { userId: patient._id, provider: 'LIC of India', policyNumber: 'LIC-JY-456123', policyName: 'Jeevan Arogya', type: 'health', coverageAmount: 500000, premiumAmount: 15000, premiumFrequency: 'yearly', startDate: new Date('2022-06-01'), expiryDate: new Date('2027-05-31'), benefits: ['Major Surgical Benefit', 'Daily Hospital Cash', 'Ambulance Charges'] }
  ]);
  console.log('🛡️ Created 2 insurance policies');

  console.log('\n✅ Database seeded successfully!');
}

if (require.main === module) {
  seed().then(async () => {
    console.log('\n📝 Demo Login Credentials:');
    console.log('   👤 Patient:   patient@demo.com / Demo@1234');
    console.log('   👨‍⚕️ Doctor:    doctor@demo.com  / Demo@1234');
    console.log('   🛡️ Admin:     admin@demo.com   / Demo@1234');
    console.log('   👩‍⚕️ Caregiver: caregiver@demo.com / Demo@1234');
    console.log('\n🚀 Start the server: npm start');
    await mongoose.disconnect();
    console.log('✅ Done!');
    process.exit(0);
  }).catch(err => { 
    console.error('❌ Seed error:', err); 
    process.exit(1); 
  });
}

module.exports = seed;
