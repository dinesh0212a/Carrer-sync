# Career Sync – AI-Powered Career Growth Platform

A full-stack MERN application connecting students with mentors through a hiring pipeline system, real-time chat, and AI career guidance.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Real-time | Socket.IO (chat + live step updates) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Styling | Custom CSS design system (dark theme) |

---

## Project Structure

```
edupath/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (student + mentor roles)
│   │   ├── Message.js       # Chat messages
│   │   └── Job.js           # Job vacancies + applications + 6-step pipeline
│   ├── routes/
│   │   ├── auth.js          # POST /signup, POST /login, GET /me
│   │   ├── chat.js          # GET/POST messages, GET conversations
│   │   └── jobs.js          # CRUD jobs, apply, update pipeline step
│   ├── middleware/
│   │   └── auth.js          # JWT protect + mentorOnly middleware
│   ├── server.js            # Express + Socket.IO + MongoDB init
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── context/
│   │   │   ├── AuthContext.js    # Global auth state + login/signup/logout
│   │   │   └── SocketContext.js  # Socket.IO client + real-time events
│   │   ├── components/
│   │   │   ├── Sidebar.js        # Role-aware navigation sidebar
│   │   │   └── Toast.js          # Global toast notifications
│   │   ├── pages/
│   │   │   ├── AuthPage.js           # Login + Signup (student/mentor)
│   │   │   ├── UserDashboard.js      # Student home with stats
│   │   │   ├── MentorDashboard.js    # Mentor home with stats
│   │   │   ├── JobsPage.js           # Browse + apply to jobs
│   │   │   ├── MyApplicationsPage.js # Student: track pipeline
│   │   │   ├── MentorJobsPage.js     # Mentor: create/manage vacancies
│   │   │   ├── MentorApplicationsPage.js # Mentor: review + update steps
│   │   │   └── ChatPage.js           # Real-time messaging
│   │   ├── index.css         # Full design system (dark theme)
│   │   ├── index.js
│   │   └── App.js            # Router + protected routes
│   └── package.json
│
├── package.json              # Root: concurrently scripts
└── README.md
```

---

## Quick Start

### 1. Prerequisites
- Node.js v18+
- MongoDB running locally (`mongod`) OR a MongoDB Atlas URI

### 2. Clone & Install
```bash
# Install all dependencies
npm run install:all
```

### 3. Configure Backend
```bash
cd backend
cp .env.example .env
# Edit .env:
# MONGO_URI=mongodb://localhost:27017/edupath
# JWT_SECRET=your_secret_key_here
# CLIENT_URL=http://localhost:3000
# PORT=5000
```

### 4. Run Development Servers
```bash
# From root — starts both backend (port 5000) and frontend (port 3000)
npm run dev

# OR run individually:
npm run dev:backend    # Backend only
npm run dev:frontend   # Frontend only
```

### 5. Open in Browser
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api/health

---

## Features

### 👤 Student / User
- Signup/Login with role selection
- Browse open job vacancies posted by mentors
- Apply to jobs with cover note
- **6-Step pipeline tracker** — see exactly which round you're in
- Real-time updates when mentor passes/rejects a step (Socket.IO)
- Chat with mentors in real-time
- Dashboard with application stats

### 🏆 Mentor / Recruiter
- Signup with designation, company, expertise
- Post job vacancies (title, company, location, salary, skills, deadline)
- View all applicants per job
- **Update hiring pipeline steps**: pass ✓ or reject ✕ each candidate at each step
- Add feedback note to candidates per step
- Real-time notification sent to student when step is updated
- Chat with students in real-time
- Dashboard with hiring analytics

### 💬 Real-time Chat (Socket.IO)
- Mentor ↔ Student messaging
- Online/offline indicators
- Typing indicators
- Message read receipts
- Unread count badges in sidebar

### 🔄 6-Step Hiring Pipeline
```
Step 1 → Application Review
Step 2 → Aptitude / Online Test
Step 3 → Technical Round 1
Step 4 → Technical Round 2
Step 5 → HR Interview
Step 6 → Offer & Onboarding
```
- Mentor can **pass** → advances candidate to next step
- Mentor can **reject** → closes application (candidate notified instantly)
- Mentor can add **feedback notes** at each step
- Students see real-time pipeline progress with color-coded steps

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register user or mentor |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Jobs
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/jobs` | All | List open jobs |
| POST | `/api/jobs` | Mentor | Create vacancy |
| GET | `/api/jobs/mentor` | Mentor | Own jobs with apps |
| GET | `/api/jobs/my-applications` | User | Own applications |
| POST | `/api/jobs/:id/apply` | User | Apply to job |
| PATCH | `/api/jobs/:jobId/applications/:appId/step` | Mentor | Update step |
| DELETE | `/api/jobs/:id` | Mentor | Close vacancy |

### Chat
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/chat/conversations` | List conversations |
| GET | `/api/chat/:userId` | Get messages |
| POST | `/api/chat/:userId` | Send message (REST fallback) |
| GET | `/api/chat/mentors/list` | List all mentors |

### Socket.IO Events
| Event | Direction | Data |
|---|---|---|
| `send_message` | Client→Server | `{ receiverId, content }` |
| `new_message` | Server→Client | Message object |
| `typing` / `stop_typing` | Both | `{ to }` |
| `step_update` | Server→Client | `{ jobId, jobTitle, action, currentStep, status, note }` |
| `user_online` / `user_offline` | Server→All | userId |

---

## Environment Variables

### Backend `.env`
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/edupath
JWT_SECRET=your_super_secret_key
CLIENT_URL=http://localhost:3000
```

### Frontend `.env` (optional)
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
```

---

## Deployment

### Backend (Railway / Render)
1. Set env vars in dashboard
2. Set `CLIENT_URL` to your frontend domain
3. `npm start`

### Frontend (Vercel / Netlify)
1. Set `REACT_APP_API_URL=https://your-backend.railway.app`
2. Set `REACT_APP_SOCKET_URL=https://your-backend.railway.app`
3. `npm run build` → deploy `build/` folder

---

## License
MIT
