const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Create uploads directory route
const fs = require('fs');
if (!fs.existsSync('./uploads')) fs.mkdirSync('./uploads');

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/medical', require('./routes/medical'));
app.use('/api/medicine', require('./routes/medicine'));
app.use('/api/emergency', require('./routes/emergency'));
app.use('/api/doctor', require('./routes/doctor'));
app.use('/api/finance', require('./routes/finance'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'ElderCare Nexus API is running', timestamp: new Date() });
});

// Serve frontend for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Connect to MongoDB
async function startServer() {
  let MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/eldercare';

  if (MONGODB_URI.includes('your_username')) {
    console.log('⚠️ No custom MongoDB URI found. Starting zero-config In-Memory Database for local testing...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongoServer = await MongoMemoryServer.create();
    MONGODB_URI = mongoServer.getUri();
    
    // Auto-seed the memory DB
    process.env.MONGODB_URI = MONGODB_URI; 
    console.log('🌱 Auto-seeding memory database with demo data...');
    try { 
      const seed = require('./seed.js'); 
      await mongoose.connect(MONGODB_URI);
      await seed(); 
    } catch(e) { console.error('Seed error:', e); }
  } else {
    try {
      await mongoose.connect(MONGODB_URI);
    } catch(err) {
      console.error('❌ MongoDB connection error:', err.message);
      process.exit(1);
    }
  }

  console.log('✅ Connected to MongoDB');
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 ElderCare Nexus server running on http://localhost:${PORT}`);
    console.log(`\nDemo Credentials:\nPatient: patient@demo.com / Demo@1234\nDoctor: doctor@demo.com / Demo@1234\nAdmin: admin@demo.com / Demo@1234`);
  });
}

startServer();

module.exports = app;
