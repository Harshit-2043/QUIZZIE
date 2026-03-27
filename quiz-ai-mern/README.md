# 🧠 QuizAI — AI-Powered Quiz & Evaluation System

A full-stack MERN application with Claude AI integration for intelligent quiz generation, automated evaluation, and personalized learning analytics.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, React Router v6, Recharts, Lucide Icons |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB + Mongoose ODM |
| **AI** | Anthropic Claude API (claude-sonnet-4-20250514) |
| **Auth** | JWT (JSON Web Tokens) + bcryptjs |
| **Styling** | Custom CSS with CSS Variables (dark theme) |

---

## 🌟 Features

### For Students
- 🔍 Browse and search quizzes by subject, difficulty, topic
- ⏱️ Timed quizzes with per-question countdown
- 📊 Detailed results with correct/incorrect breakdown
- 🤖 **AI Performance Analysis** — strengths, weaknesses, study plan
- 💬 **AI Tutor Chat** — ask questions about quiz topics in real-time
- 🏆 Global leaderboard rankings
- 📈 Personal dashboard with progress analytics

### For Teachers
- ✏️ **Manual Quiz Creator** — full control over questions, options, settings
- ✨ **AI Quiz Generator** — generate complete quizzes from just a topic + subject
- 🔧 AI Question Suggestions — improve existing quizzes
- 📋 Quiz management (publish, draft, delete)
- 👁️ View quiz leaderboards and student performance

### AI Capabilities
- **Quiz Generation**: Full quiz with questions, options, explanations, difficulty ratings
- **Answer Evaluation**: AI grades subjective (essay/short-answer) responses
- **Performance Analysis**: Comprehensive feedback with study recommendations
- **AI Tutor**: Conversational learning assistant with quiz context

---

## 📁 Project Structure

```
quiz-ai/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema with stats & achievements
│   │   ├── Quiz.js          # Quiz + Question schema
│   │   └── Result.js        # Quiz attempt results + AI analysis
│   ├── routes/
│   │   ├── auth.js          # Register, Login, Profile
│   │   ├── quizzes.js       # CRUD + leaderboard
│   │   ├── ai.js            # AI generation, evaluation, analysis, chat
│   │   ├── results.js       # Quiz submission + result retrieval
│   │   └── users.js         # Dashboard stats, global leaderboard
│   ├── middleware/
│   │   └── auth.js          # JWT protect + role-based authorization
│   └── server.js            # Express app entry point
│
├── frontend/
│   └── src/
│       ├── context/
│       │   └── AuthContext.js   # Global auth state
│       ├── utils/
│       │   └── api.js           # Axios instance with interceptors
│       ├── components/
│       │   └── Layout.js        # Sidebar navigation layout
│       └── pages/
│           ├── LandingPage.js   # Public landing/marketing page
│           ├── LoginPage.js     # Authentication
│           ├── RegisterPage.js  # Role-based registration
│           ├── Dashboard.js     # Stats, charts, quick actions
│           ├── QuizList.js      # Browse with search/filter/pagination
│           ├── QuizDetail.js    # Quiz info + leaderboard
│           ├── TakeQuiz.js      # Interactive quiz experience
│           ├── QuizResults.js   # Results + AI analysis + chat
│           ├── CreateQuiz.js    # Manual quiz builder
│           ├── AIGenerateQuiz.js # AI-powered generation
│           ├── Leaderboard.js   # Global rankings
│           └── Profile.js       # User profile + history
│
└── package.json             # Root scripts (run both services)
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Anthropic API key

### 1. Clone & Install
```bash
git clone <repo-url>
cd quiz-ai

# Install all dependencies
npm run install:all
```

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/quiz_ai_db
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
ANTHROPIC_API_KEY=sk-ant-your_key_here
NODE_ENV=development
```

**Frontend** (`frontend/.env`):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Run Development Servers
```bash
# From root - runs both frontend and backend
npm run dev

# Or separately:
npm run dev:backend    # http://localhost:5000
npm run dev:frontend   # http://localhost:3000
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/update-profile` | Update profile |

### Quizzes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/quizzes` | List public quizzes (filter/search/paginate) |
| GET | `/api/quizzes/my` | Get creator's quizzes |
| GET | `/api/quizzes/:id` | Get quiz (sanitized for students) |
| POST | `/api/quizzes` | Create quiz (teacher/admin) |
| PUT | `/api/quizzes/:id` | Update quiz |
| DELETE | `/api/quizzes/:id` | Delete quiz |
| GET | `/api/quizzes/:id/leaderboard` | Top scores |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/generate-quiz` | Generate complete quiz with AI |
| POST | `/api/ai/evaluate-answer` | AI grades a subjective answer |
| POST | `/api/ai/analyze-performance` | Full performance analysis |
| POST | `/api/ai/suggest-questions` | Suggest more questions |
| POST | `/api/ai/chat` | AI tutor conversation |

### Results
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/results/start` | Start a quiz attempt |
| POST | `/api/results/submit` | Submit completed quiz |
| GET | `/api/results/my` | Get user's history |
| GET | `/api/results/:id` | Get specific result |
| PUT | `/api/results/:id/ai-analysis` | Save AI analysis |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/leaderboard` | Global top 20 |
| GET | `/api/users/dashboard` | Dashboard stats |

---

## 🔐 Roles & Permissions

| Feature | Student | Teacher | Admin |
|---------|---------|---------|-------|
| Take quizzes | ✅ | ✅ | ✅ |
| View results | ✅ | ✅ | ✅ |
| AI analysis | ✅ | ✅ | ✅ |
| Create quizzes | ❌ | ✅ | ✅ |
| AI generate quiz | ❌ | ✅ | ✅ |
| Delete any quiz | ❌ | Own only | ✅ |

---

## 🚢 Production Deployment

### Backend (Railway/Render/Heroku)
```bash
cd backend
npm start
```
Set environment variables on your host.

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
```
Set `REACT_APP_API_URL=https://your-backend-url.com/api`

### MongoDB Atlas
Replace `MONGO_URI` with your Atlas connection string.

---

## 📄 License
MIT — Free to use, modify, and distribute.
