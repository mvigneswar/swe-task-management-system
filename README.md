# TaskFlow — Collaborative Task Management System

A full-stack, real-time Kanban task management application built with the MERN stack and Socket.io.

![TaskFlow](https://img.shields.io/badge/Stack-MERN-6366f1?style=flat-square) ![License](https://img.shields.io/badge/License-MIT-green?style=flat-square) ![Node](https://img.shields.io/badge/Node-%3E%3D18-brightgreen?style=flat-square)

---

## ✨ Features

- 🔐 **JWT Authentication** — Secure register/login with bcrypt-hashed passwords
- 📋 **Kanban Boards** — Create multiple boards with custom colors
- 🗂️ **Drag & Drop Tasks** — Move tasks across columns with @hello-pangea/dnd
- ⚡ **Real-time Sync** — Socket.io broadcasts task changes to all board members instantly
- 🎯 **Priority Filtering** — Filter tasks by High / Medium / Low priority
- 🛡️ **Security** — Helmet.js headers + rate limiting on auth endpoints
- 📱 **Responsive** — Works on desktop and mobile

---

## 🛠️ Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 19, Vite, React Router v7         |
| Styling    | Vanilla CSS (dark mode, glassmorphism)  |
| Real-time  | Socket.io (client + server)             |
| Backend    | Node.js, Express 5                      |
| Database   | MongoDB Atlas + Mongoose                |
| Auth       | JWT + bcryptjs                          |
| Security   | Helmet, express-rate-limit              |

---

## 🚀 Local Setup

### Prerequisites
- Node.js >= 18
- A MongoDB Atlas cluster (free tier works)

### 1. Clone the repo
\\\ash
git clone https://github.com/YOUR_USERNAME/swe-task-management-system.git
cd swe-task-management-system
\\\

### 2. Backend setup
\\\ash
cd backend
cp .env.example .env
# Edit .env with your MONGO_URI, JWT_SECRET, etc.
npm install
npm run dev
\\\

### 3. Frontend setup
\\\ash
cd ../frontend
cp .env.example .env
# Edit .env if your backend runs on a different port
npm install
npm run dev
\\\

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔑 Environment Variables

### Backend (ackend/.env)
| Variable        | Description                          | Example                        |
|-----------------|--------------------------------------|--------------------------------|
| PORT          | Server port                          | 5000                         |
| NODE_ENV      | Environment (development/production) | development              |
| MONGO_URI     | MongoDB Atlas connection string      | mongodb+srv://...            |
| JWT_SECRET    | JWT signing secret (min 32 chars)    | some_long_random_string      |
| CLIENT_ORIGIN | Allowed frontend URL(s), comma-sep   | http://localhost:5173        |

### Frontend (rontend/.env)
| Variable          | Description               | Example                        |
|-------------------|---------------------------|--------------------------------|
| VITE_API_URL    | Backend API base URL      | http://localhost:5000/api    |
| VITE_SOCKET_URL | Backend Socket.io URL     | http://localhost:5000        |

---

## 📁 Project Structure

\\\
swe-task-management-system/
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Route handlers (auth, boards, tasks)
│   ├── middleware/      # JWT auth, error handler
│   ├── models/          # Mongoose models (User, Board, Task)
│   ├── routes/          # Express routers
│   ├── socket/          # Socket.io event handler
│   └── server.js        # App entry point
└── frontend/
    └── src/
        ├── components/  # Navbar, TaskCard, TaskColumn
        ├── context/     # AuthContext (global user state)
        ├── pages/       # Login, Register, Dashboard, KanbanBoard
        └── services/    # Axios API client, Socket.io singleton
\\\

---

## 🚢 Deployment

### Backend → Render
1. Create a new **Web Service** on [render.com](https://render.com)
2. Set **Build Command**: 
pm install
3. Set **Start Command**: 
pm start
4. Add all environment variables from ackend/.env.example

### Frontend → Vercel / Netlify
1. Import the rontend/ folder
2. Set VITE_API_URL and VITE_SOCKET_URL to your Render backend URL
3. For Vercel/Netlify SPA routing, add a rewrite rule: /* → /index.html

---

## 📄 License

MIT © 2026 — Built with ❤️ using the MERN stack
