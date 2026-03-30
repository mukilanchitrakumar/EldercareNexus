# ElderCare Nexus – Deployment Guide (Render)

## Quick Start (Local)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and add your MongoDB Atlas URI

# 3. (Optional) Seed sample data
node seed.js

# 4. Start server
npm start
# Open: http://localhost:3000
```

## MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://mongodb.com/atlas) → Create free account
2. Create a new cluster (M0 Free Tier)
3. Create database user: Database Access → Add New Database User
4. Whitelist IP: Network Access → Add IP Address → `0.0.0.0/0` (all)
5. Get connection string: Connect → Connect your application → Copy URI
6. Replace `<username>` and `<password>` in the URI
7. Paste into `.env` as `MONGODB_URI=...`

## Deploy to Render

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: ElderCare Nexus"
   git remote add origin https://github.com/YOUR_USERNAME/eldercare-nexus.git
   git push -u origin main
   ```

2. **Create Render Web Service**:
   - Go to [render.com](https://render.com) → New → Web Service
   - Connect your GitHub repo
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment: Node

3. **Add Environment Variables** in Render dashboard:
   | Key | Value |
   |-----|-------|
   | `MONGODB_URI` | Your Atlas connection string |
   | `JWT_SECRET` | Any long random string |
   | `NODE_ENV` | `production` |

4. Click **Deploy** – your app will be live in ~2 minutes!

## Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| 👤 Patient | patient@demo.com | Demo@1234 |
| 👨‍⚕️ Doctor | doctor@demo.com | Demo@1234 |
| 🛡️ Admin | admin@demo.com | Demo@1234 |

> Run `node seed.js` to load demo data

## Project Structure

```
ELDERCARE NEXUS/
├── server.js              ← Express server
├── package.json
├── seed.js                ← Sample data
├── .env                   ← Environment variables
├── middleware/
│   └── auth.js            ← JWT middleware
├── models/                ← MongoDB schemas
│   ├── User.js
│   ├── MedicalRecord.js
│   ├── Medicine.js
│   ├── Appointment.js
│   ├── Expense.js
│   └── Insurance.js
├── routes/                ← API routes
│   ├── auth.js
│   ├── medical.js
│   ├── medicine.js
│   ├── emergency.js
│   ├── doctor.js
│   └── finance.js
├── uploads/               ← File uploads (auto-created)
└── public/                ← Frontend
    ├── index.html         ← Landing page
    ├── styles/main.css    ← Design system
    ├── scripts/           ← JavaScript
    │   ├── app.js
    │   ├── auth.js
    │   ├── dashboard.js
    │   ├── medical.js
    │   ├── medicine.js
    │   ├── emergency.js
    │   ├── doctor.js
    │   └── finance.js
    └── pages/             ← All HTML pages
        ├── login.html
        ├── signup.html
        ├── onboarding.html
        ├── dashboard.html
        ├── medical.html
        ├── medicines.html
        ├── emergency.html
        ├── doctor.html
        ├── finance.html
        ├── community.html
        ├── profile.html
        └── admin.html
```
