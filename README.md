# 🤖 AI Interview & Resume Analysis System

> **Final Year Project** — Zero-cost, fully open-source AI-powered interview and resume analysis platform

---

## 📁 Folder Structure

```
ai-interview-system/
├── backend/
│   ├── models/
│   │   └── Candidate.js          ← MongoDB schema (all data)
│   ├── routes/
│   │   ├── candidates.js         ← CRUD: register, list, get, delete
│   │   ├── interview.js          ← Submit transcript + emotion, get score
│   │   ├── resume.js             ← Upload PDF/DOCX, analyze resume
│   │   └── admin.js              ← Dashboard stats, charts, analytics
│   ├── middleware/
│   │   └── upload.js             ← Multer file upload (memory storage)
│   ├── utils/
│   │   ├── nlpUtils.js           ← NLP: keyword extraction, scoring
│   │   └── resumeParser.js       ← PDF/DOCX text extraction + analysis
│   ├── server.js                 ← Express app entry point
│   ├── .env.example              ← Environment variables template
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Common/
    │   │       ├── Layout.jsx    ← Admin sidebar layout
    │   │       └── ScoreCard.jsx ← ScoreRing, StatCard, ProgressBar
    │   ├── pages/
    │   │   ├── Home.jsx          ← Landing page
    │   │   ├── Register.jsx      ← Candidate registration
    │   │   ├── InterviewPage.jsx ← Video interview + face detection + STT
    │   │   ├── ResumePage.jsx    ← Resume upload + drag & drop
    │   │   ├── Results.jsx       ← Candidate results breakdown
    │   │   ├── AdminDashboard.jsx← Admin panel with charts
    │   │   └── CandidateDetail.jsx← Per-candidate deep view
    │   ├── utils/
    │   │   └── api.js            ← Axios API calls
    │   ├── App.jsx               ← React Router setup
    │   ├── main.jsx
    │   └── index.css             ← Global dark-theme styles
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ⚙️ Prerequisites

- **Node.js** v18+ ([nodejs.org](https://nodejs.org))
- **MongoDB** (local install OR free MongoDB Atlas cloud)
- A modern browser (Chrome recommended for best Speech Recognition support)

---

## 🚀 Setup Instructions

### Step 1 — Clone / Download the project
```bash
# If using git:
git clone <your-repo-url>
cd ai-interview-system

# Or just open the folder in VS Code
```

### Step 2 — Setup MongoDB
**Option A: Local MongoDB**
```bash
# Install MongoDB Community: https://www.mongodb.com/try/download/community
# Then start it:
mongod --dbpath /data/db

# DB will be created automatically as: ai_interview_db
```

**Option B: Free MongoDB Atlas (cloud)**
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas/database)
2. Create a free M0 cluster
3. Get your connection string, e.g.:
   `mongodb+srv://user:pass@cluster.mongodb.net/ai_interview_db`

---

### Step 3 — Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env:
# MONGO_URI=mongodb://localhost:27017/ai_interview_db   (local)
# MONGO_URI=mongodb+srv://...                           (Atlas)
# PORT=5000

# Start backend
npm run dev
# → Server running on http://localhost:5000
# → MongoDB connected ✅
```

---

### Step 4 — Frontend Setup
```bash
cd ../frontend

# Install dependencies
npm install

# Start frontend
npm run dev
# → App running on http://localhost:5173
```

---

### Step 5 — Add face-api.js (optional, for real emotion detection)
In `frontend/index.html`, add this script tag inside `<head>`:
```html
<script defer src="https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js"></script>
```

The models are loaded automatically from the face-api.js CDN.
Without this, the system still works but emotion data will show defaults.

---

## 🌐 Application URLs

| URL | Description |
|-----|-------------|
| `http://localhost:5173/` | 🏠 Candidate landing page |
| `http://localhost:5173/register` | 📝 Candidate registration |
| `http://localhost:5173/interview/:id` | 🎤 AI video interview |
| `http://localhost:5173/resume/:id` | 📄 Resume upload |
| `http://localhost:5173/results/:id` | 📊 Score results |
| `http://localhost:5173/admin` | 🔧 Admin dashboard |

---

## 🔌 API Reference

### Candidates
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/candidates` | Register candidate |
| GET | `/api/candidates` | List all (search, filter, paginate) |
| GET | `/api/candidates/:id` | Get candidate detail |
| DELETE | `/api/candidates/:id` | Delete candidate |

### Interview
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/interview/questions/:jobRole` | Get interview questions |
| POST | `/api/interview/:id/submit` | Submit transcript + emotions |
| GET | `/api/interview/:id/score` | Get interview scores |

### Resume
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/resume/:id/upload` | Upload & analyze PDF/DOCX |
| GET | `/api/resume/:id` | Get resume analysis |

### Admin
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/stats` | Dashboard statistics |
| GET | `/api/admin/score-distribution` | Score histogram data |
| GET | `/api/admin/recent` | Recent candidates |

---

## 🧠 AI / Scoring Details

### Interview Score (70% of final)
Calculated using open-source NLP:

| Component | Weight | How |
|-----------|--------|-----|
| Communication | 30% | Answer length, structure, vocabulary diversity, filler word penalty |
| Confidence | 20% | Confident keyword detection, filler word penalty |
| Eye Contact | 20% | Face position analysis via face-api.js |
| Technical | 20% | Keyword matching against job-role keyword bank |
| Emotion | 10% | Ratio of positive (happy/neutral) vs negative emotions |

### Resume Score (30% of final)
| Component | Weight | How |
|-----------|--------|-----|
| Skills Match | 40% | Detected skills vs. job role keyword bank |
| Education | 20% | Education keyword presence |
| Experience | 20% | Experience keyword density |
| Completeness | 20% | All sections present (skills, education, experience, projects) |

### Final Score Formula
```
Final Score = (Interview Score × 0.70) + (Resume Score × 0.30)
```

---

## 🆓 Zero-Cost Libraries Used

| Library | Purpose |
|---------|---------|
| `face-api.js` | Facial emotion detection + landmarks |
| Web Speech API | Browser-native speech-to-text (no key needed) |
| `natural` | NLP tokenization, stemming, stopwords |
| `compromise` | Sentence structure analysis |
| `pdf-parse` | PDF text extraction |
| `mammoth` | DOCX text extraction |
| `recharts` | Dashboard charts |
| `react-dropzone` | Resume file upload UI |

**All free. No paid APIs. No API keys required.**

---

## 🎯 Scoring Rank Labels

| Score | Label |
|-------|-------|
| 80–100 | ✅ Excellent |
| 60–79 | 👍 Good |
| 40–59 | ⚠️ Average |
| 0–39 | ❌ Below Average |

---

## 🛠️ Troubleshooting

**Camera not working?**
- Allow browser permissions for camera and microphone
- Interview works without camera (answers still scored)

**Speech recognition not transcribing?**
- Use Chrome browser (best Web Speech API support)
- Speak clearly and ensure mic is not muted
- Answers can also be typed manually in the text area

**face-api.js models not loading?**
- Ensure you added the CDN script tag to `index.html`
- Check browser console for model loading errors
- System works without models; emotion scores default to 75

**MongoDB connection refused?**
- Ensure `mongod` process is running
- Check your `MONGO_URI` in `.env`

---

## 📦 Production Build

```bash
# Build frontend
cd frontend
npm run build
# → Output in frontend/dist/

# Serve dist via Express (optional: add this to backend/server.js)
# app.use(express.static(path.join(__dirname, '../frontend/dist')))

# Or deploy:
# Frontend → Vercel / Netlify
# Backend  → Railway / Render / Heroku
# Database → MongoDB Atlas (free tier)
```

---

## 👨‍💻 Tech Stack Summary

```
Frontend:  React 18 + Vite + React Router
Backend:   Node.js + Express.js
Database:  MongoDB + Mongoose
AI (NLP):  natural, compromise (open-source)
AI (CV):   face-api.js (open-source, runs in browser)
AI (STT):  Web Speech API (built into browser, free)
```

---

*Built as a Final Year Project. Zero external API costs. Fully open-source.*
