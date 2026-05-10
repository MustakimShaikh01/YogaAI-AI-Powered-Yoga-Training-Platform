# 🧘 YogaAI — AI-Powered Yoga Training Platform

> Realtime pose detection · Voice coaching · Progress analytics · CPU-only · 100% Free

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎯 Realtime Pose Detection | MediaPipe tracks 33 body landmarks at up to 30fps |
| 🦴 Skeleton Overlay | Live skeleton rendered on webcam feed |
| 🔊 AI Voice Coach | Browser SpeechSynthesis — no backend load |
| 📊 Score System | Accuracy, Balance, Stability scored live |
| 📈 Progress Analytics | Weekly charts & session history |
| 🧘 7 Yoga Poses | With angle-based correction rules |
| 🛡️ Admin Panel | System stats, user management, model health |
| 🔐 JWT Auth | Secure login/register with bcrypt |
| 🐳 Docker Ready | Full compose with PostgreSQL |

---

## 🏗️ Project Structure

```
yoga/
├── backend/                 FastAPI backend
│   ├── app/
│   │   ├── main.py          App entry point
│   │   ├── config.py        Settings (pydantic-settings)
│   │   ├── database.py      SQLAlchemy engine + session
│   │   ├── schemas.py       Pydantic request/response models
│   │   ├── models/
│   │   │   └── orm.py       User, Session, Feedback, ModelVersion
│   │   ├── routes/
│   │   │   ├── auth.py      Register, Login, /me
│   │   │   ├── sessions.py  Session CRUD
│   │   │   ├── analytics.py Weekly stats summary
│   │   │   └── admin.py     Admin-only endpoints
│   │   ├── websocket/
│   │   │   └── pose_ws.py   Realtime WebSocket pipeline
│   │   ├── ai/
│   │   │   ├── pose_detector.py  MediaPipe wrapper
│   │   │   ├── features.py       Joint angles, balance, stability
│   │   │   ├── classifier.py     sklearn RandomForest + fallback
│   │   │   └── correction.py     Rule-based feedback engine
│   │   └── utils/
│   │       └── auth.py      JWT utilities
│   ├── requirements.txt
│   └── .env
│
├── frontend/                Next.js frontend
│   ├── pages/
│   │   ├── index.tsx        Landing page
│   │   ├── dashboard.tsx    User dashboard
│   │   ├── trainer.tsx      🎯 AI Trainer (main feature)
│   │   ├── sessions.tsx     Session history
│   │   ├── analytics.tsx    Progress charts
│   │   ├── auth/
│   │   │   ├── login.tsx
│   │   │   └── register.tsx
│   │   └── admin/
│   │       └── index.tsx    Admin panel
│   ├── components/
│   │   ├── AppLayout.tsx    Sidebar + navbar layout
│   │   └── ScoreRing.tsx    Animated circular score gauge
│   ├── hooks/
│   │   ├── usePoseWebSocket.ts  WebSocket streaming hook
│   │   └── useVoiceCoach.ts     SpeechSynthesis hook
│   ├── store/index.ts       Zustand (auth + pose state)
│   ├── lib/api.ts           Axios API client
│   └── styles/globals.css   Complete design system
│
├── training/
│   └── train.py             Train RandomForest on synthetic data
│
├── docker/
│   ├── Dockerfile.backend
│   └── Dockerfile.frontend
│
├── docker-compose.yml
├── start_backend.sh         🚀 One-command backend start
└── start_frontend.sh        🚀 One-command frontend start
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm or yarn

### 1. Backend

```bash
# Option A — Use the startup script
./start_backend.sh

# Option B — Manual
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Backend runs at: **http://localhost:8000**
API docs at: **http://localhost:8000/docs**

### 2. (Optional) Train ML Model

```bash
source backend/venv/bin/activate
python3 training/train.py
```

This creates `backend/app/ai/models/pose_classifier.joblib`.
Without it, the system uses a rule-based fallback automatically.

### 3. Frontend

```bash
# Option A — Use the startup script
./start_frontend.sh

# Option B — Manual
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:3000**

---

## 🐳 Docker (Full Stack)

```bash
docker-compose up --build
```

Services:
- Frontend: http://localhost:3000
- Backend:  http://localhost:8000
- PostgreSQL: localhost:5432

---

## 🤖 AI Pipeline Flow

```
Webcam (JPEG frame)
    ↓
WebSocket → FastAPI
    ↓
MediaPipe Pose (33 landmarks)
    ↓
Feature Engineering
  • Joint angles (8 key angles)
  • Balance score
  • Stability score (frame history)
    ↓
RandomForest Classifier
  → pose_label + confidence
    ↓
Correction Engine (rule-based per-pose)
  → feedback messages
    ↓
JSON response → Frontend
    ↓
Score Rings + Feedback UI + Voice Coach
```

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Get JWT token |
| GET | `/api/auth/me` | ✅ | Current user info |
| GET | `/api/sessions/` | ✅ | List your sessions |
| POST | `/api/sessions/` | ✅ | Save a session |
| GET | `/api/analytics/summary` | ✅ | Weekly analytics |
| GET | `/api/admin/stats` | 🛡️ | System stats (admin) |
| GET | `/api/admin/users` | 🛡️ | All users (admin) |
| WS | `/ws/pose` | ❌ | Realtime pose stream |

---

## 🧘 Supported Poses

| Pose | Emoji | Level |
|---|---|---|
| Mountain Pose | 🏔️ | Beginner |
| Tree Pose | 🌳 | Beginner |
| Warrior I | ⚔️ | Intermediate |
| Warrior II | 🛡️ | Intermediate |
| Cobra Pose | 🐍 | Beginner |
| Child's Pose | 🧒 | Beginner |
| Downward Dog | 🐕 | Intermediate |

---

## ⚙️ Configuration

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./yoga_dev.db` | Database URL |
| `SECRET_KEY` | `change-me` | JWT secret |
| `MODEL_PATH` | `./ai/models/pose_classifier.joblib` | ML model path |
| `CORS_ORIGINS` | `http://localhost:3000` | Allowed origins |

---

## 🔧 Tech Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI + Uvicorn |
| Pose AI | MediaPipe (CPU) |
| ML | scikit-learn RandomForest |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Auth | JWT + bcrypt |
| Frontend | Next.js 14 + TypeScript |
| State | Zustand |
| Charts | Custom CSS bars + ScoreRing SVG |
| Audio | Browser SpeechSynthesis API |
| Deploy | Docker + Nginx |

---

## 🗺️ Development Roadmap

- [x] Phase 1 — Foundation (MediaPipe + FastAPI)
- [x] Phase 2 — Pose Classification (RandomForest)
- [x] Phase 3 — Realtime WebSocket Pipeline
- [x] Phase 4 — Frontend (Next.js + UI)
- [x] Phase 5 — Auth + Analytics
- [x] Phase 6 — Admin Panel
- [x] Phase 7 — Real dataset collection tool
- [x] Phase 8 — ONNX model export & inference
- [x] Phase 9 — Mobile PWA support
- [x] Phase 10 — 3D real-world pose estimation (Phase 10)

---

## 🤝 Contributing

1. Fork the repo
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — free for personal and commercial use.

---

> Built with ❤️ using MediaPipe · FastAPI · Next.js · scikit-learn
# YogaAI-AI-Powered-Yoga-Training-Platform
