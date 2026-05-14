# StudyTrack – Smart Self-Study Planner & Progress Tracker

A production-ready full-stack MERN application for students preparing for GATE, Placements, and Competitive Exams.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS, Framer Motion, Recharts |
| State | TanStack React Query + Context API |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs + HttpOnly Cookies |
| Routing | React Router DOM v6 |

---

## Project Structure

```
studytrack/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── subjectController.js
│   │   ├── topicController.js
│   │   ├── sessionController.js
│   │   ├── goalController.js
│   │   └── analyticsController.js
│   ├── middleware/
│   │   └── auth.js              # JWT middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Subject.js
│   │   ├── Topic.js
│   │   ├── Session.js
│   │   └── Goal.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── subjects.js
│   │   ├── topics.js
│   │   ├── sessions.js
│   │   ├── goals.js
│   │   └── analytics.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js          # Axios instance with interceptors
    │   ├── components/
    │   │   └── common/
    │   │       ├── DashboardLayout.jsx   # Sidebar + nav
    │   │       ├── Loader.jsx
    │   │       ├── Modal.jsx
    │   │       └── Stats.jsx             # StatCard + ProgressBar
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Landing.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Subjects.jsx
    │   │   ├── Topics.jsx
    │   │   ├── Planner.jsx
    │   │   ├── Goals.jsx
    │   │   ├── Analytics.jsx
    │   │   ├── Calendar.jsx
    │   │   ├── Profile.jsx
    │   │   └── NotFound.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## Features

### Authentication
- Register / Login / Logout
- JWT stored in HttpOnly cookie (7-day expiry)
- Auto-redirect on token expiry (axios interceptor)
- Protected routes with React Router

### Dashboard
- Study hour stats (total, today)
- Weekly study area chart (Recharts)
- Subject progress bars
- Upcoming sessions list
- Active goals with progress

### Subjects
- Add / Edit / Delete subjects
- Priority (low/medium/high) and Difficulty labels
- Color labels (8 preset colors)
- Auto-calculated progress from topic completion
- Estimated vs completed hours

### Topics
- Add / Edit / Delete topics
- Status: Pending → In Progress → Completed
- Revision tracking (not revised / once / multiple)
- Weak topic flag
- Filter by subject and status
- One-click completion toggle
- Auto-updates subject progress %

### Study Planner
- Schedule sessions with subject, topic, date/time, duration
- Session status: Pending / Completed / Missed
- Weekly calendar view (7-day grid)
- List view with quick status updates
- Completing a session updates user total hours

### Goal Tracker
- Create goals with deadline and target hours
- Track completed hours → auto-calculates progress %
- Filter: All / Active / Completed
- Overdue detection with color-coded indicators

### Analytics
- Weekly study hours area chart
- Monthly activity bar chart
- Subject progress pie chart
- Completed vs missed session stats
- Subject breakdown table

### Calendar
- Full monthly calendar
- Session dots colored by subject
- Goal deadline indicators
- Click any date to see sessions and deadlines

### Profile & Settings
- Edit name and avatar URL
- Change password with current-password verification
- Daily goal hours preference
- Notification toggle

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout (clears cookie) |
| GET  | /api/auth/me | Get current user |

### Subjects (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /api/subjects | List all subjects |
| POST   | /api/subjects | Create subject |
| PUT    | /api/subjects/:id | Update subject |
| DELETE | /api/subjects/:id | Delete subject + its topics |
| PATCH  | /api/subjects/:id/progress | Recalculate progress |

### Topics (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /api/topics?subjectId= | List topics (optional filter) |
| POST   | /api/topics | Create topic |
| PUT    | /api/topics/:id | Update topic |
| DELETE | /api/topics/:id | Delete topic |

### Sessions (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /api/sessions?status=&date= | List sessions (filterable) |
| POST   | /api/sessions | Create session |
| PUT    | /api/sessions/:id | Update session (marks hours if completed) |
| DELETE | /api/sessions/:id | Delete session |

### Goals (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /api/goals | List all goals |
| POST   | /api/goals | Create goal |
| PUT    | /api/goals/:id | Update goal (auto-calculates progress) |
| DELETE | /api/goals/:id | Delete goal |

### Analytics (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /api/analytics | Get weekly, monthly, subject analytics |

### Users (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT    | /api/users/profile | Update name/avatar/preferences |
| PUT    | /api/users/password | Change password |

---

## Setup & Installation

### 1. Clone & Install

```bash
# Backend
cd backend
npm install
cp .env.example .env
# Fill in .env values

# Frontend
cd ../frontend
npm install
```

### 2. Backend `.env`

```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/studytrack
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Frontend `.env`

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Run Dev Servers

```bash
# Terminal 1 – Backend
cd backend && npm run dev

# Terminal 2 – Frontend
cd frontend && npm run dev
```

App runs at `http://localhost:5173`

---

## Deployment

### Backend → Render

1. Push `backend/` to GitHub
2. Create new **Web Service** on Render
3. Set **Build Command**: `npm install`
4. Set **Start Command**: `node server.js`
5. Add environment variables:
   - `MONGO_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET`
   - `CLIENT_URL` (your Vercel frontend URL)
   - `NODE_ENV=production`
   - `PORT=5000`

### Frontend → Vercel

1. Push `frontend/` to GitHub
2. Import project on Vercel
3. Set **Framework Preset**: Vite
4. Add environment variable:
   - `VITE_API_URL=https://your-render-app.onrender.com/api`
5. Deploy

### MongoDB Atlas Setup

1. Create free cluster at [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Create database user
3. Whitelist IP: `0.0.0.0/0` (for Render)
4. Get connection string → paste into `MONGO_URI`

---

## MongoDB Schemas

### User
```js
{ name, email, password(hashed), avatar, streakCount, totalStudyHours, lastStudyDate, preferences: { theme, notifications, dailyGoalHours } }
```

### Subject
```js
{ userId, subjectName, priority, difficulty, color, progress, estimatedHours, completedHours }
```

### Topic
```js
{ subjectId, userId, title, status, revisionStatus, weakTopic, completionDate, notes }
```

### Session
```js
{ userId, subjectId, topicId, duration(min), sessionDate, notes, status }
```

### Goal
```js
{ userId, title, description, deadline, targetHours, completedHours, progress, completed, category }
```

---

## Design System

| Token | Value |
|-------|-------|
| Primary | `#6366f1` (Indigo) |
| Accent | `#8b5cf6`, `#ec4899` |
| Background | `#070d1b` |
| Surface | `#1e293b` |
| Font | Plus Jakarta Sans |
| Mono | JetBrains Mono |
| Border radius | `0.75rem` (rounded-xl) |

Key CSS classes:
- `.glass` – glassmorphism panel
- `.glass-card` – glass + rounded-2xl + p-5
- `.btn-primary` – branded CTA button
- `.btn-ghost` – subtle button
- `.input` / `.select` / `.label` – form elements
- `.badge` – status pill
- `.mesh-bg` – radial gradient background
- `.gradient-text` – brand gradient text
- `.glow` – indigo box shadow

---

## License

MIT – Built for serious learners.
