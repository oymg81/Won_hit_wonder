# 🎤 Won Hit Wonder

Author: Oscar Mochizaki

**Software Engineer MVP Project**
A mobile-first music contest platform where users submit tracks, vote, and discover new talent.

---

## 🚀 Overview

**Won Hit Wonder** is a full-stack MVP designed to simulate a real-world music competition platform.

Users can:

* 🎧 Explore active contests
* ❤️ Vote on submissions
* 💬 Comment on tracks
* 📤 Submit their own entries
* 🔐 Authenticate (simulated for MVP)

Admins can:

* 🛠 Create and manage contests
* 📊 View platform activity (dashboard)
* ⚙️ Navigate system management panels

---

## 🧠 Tech Stack

### Frontend (Mobile Simulation)

* HTML5
* CSS3 (Custom UI system)
* Vanilla JavaScript
* Mobile-first responsive design

### Backend (Node.js API)

* Node.js
* Express.js
* REST API structure
* In-memory data store (MVP)

---

## 📱 Features

### ✅ Consumer Mobile App

* Sign In / Register (simulated flow)
* Home Feed (submissions)
* Play/Pause interaction (UI simulation)
* Voting system (UI state)
* Comment system (overlay modal)
* Share interaction (toast feedback)
* Submit Entry (upload simulation)
* Bottom navigation (fully wired)

---

### ✅ Admin Dashboard

* Create new contests
* View active contests
* Dashboard metrics (UI)
* Navigation system (SPA-style)

---

## 🧪 API Endpoints

Base URL:

```bash
http://localhost:3001
```

Example:

```bash
GET /api/health
```

Response:

```json
{
  "status": "ok",
  "service": "Won Hit Wonder API"
}
```

---

## ⚙️ Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/oymg81/Won_hit_wonder.git
cd Won_hit_wonder
```

---

### 2. Run Backend

```bash
cd backend
npm install
node server.js
```

Server runs on:

```bash
http://localhost:3001
```

---

### 3. Run Frontend

Open:

```bash
mobile-app/index.html
```

👉 No build step required (pure frontend MVP)

---

## 🎯 MVP Scope

This project focuses on:

* UI/UX completeness
* Interaction flow validation
* Frontend ↔ Backend structure
* Rapid prototyping

⚠️ Note:

* Media playback is simulated (no real streaming)
* Authentication is mocked
* File uploads are not persisted

---

## 🧩 Architecture

```bash
won-hit-wonder/
│
├── backend/
│   ├── routes/
│   ├── data/
│   └── server.js
│
├── mobile-app/
│   ├── index.html
│   ├── app.js
│   └── mobile.css
```

---

## 🔥 Future Improvements

* Real authentication (JWT)
* Cloud storage for uploads (AWS S3)
* Database integration (PostgreSQL)
* Real media streaming
* Notifications system
* Admin analytics dashboard

---

## 👨‍💻 Author

**Oscar Mochizaki**
Software Engineer | Backend-Focused
FIU Computer Science Graduate

---

## ⭐ Project Status

✅ Frontend MVP Complete
✅ Backend MVP Running
🚀 Ready for Demo & Iteration

---

## 💡 Inspiration

Inspired by platforms like:

* TikTok 🎵
* SoundCloud 🎧
* Talent competitions 🎤

---

> “The stage is yours.”
