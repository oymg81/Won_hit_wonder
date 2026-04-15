# 🎤 Won Hit Wonder

**Author:** Oscar Mochizaki  
**Software Engineer MVP Project**  
A mobile-first music contest platform where users submit tracks, vote, and discover new talent.

---

## 🚀 Overview

**Won Hit Wonder** is a full-stack MVP designed to simulate a real-world music competition platform.

Users (Consumer) can:
- 🎧 Explore active contests with a live countdown timer
- ❤️ Vote on submissions (connected to backend)
- 💬 Comment on tracks (comment modal)
- 📤 Submit their own entries (file upload + 3 song choices)
- 🔐 Register / Sign In with password complexity validation
- 🔁 Remember Me (persistent session via localStorage)
- 🚪 Sign Out
- 🔍 Search & filter feed (Most Popular, Recent, Least, No Votes)
- 🗑️ Delete submissions
- 📋 View Legal Notices (T&C, Privacy Policy)

Admins can:
- 🔐 Secure Admin Login (email + password, Remember Me)
- 🛠 Create and manage contests
- 📊 Dashboard with real-time metrics
- 👥 User management (search, filter by role, archive accounts)
- 🏆 Winners section (view by In Progress / Awarded, search)
- 🚩 Moderation Center (review & dismiss reports)
- 🚪 Admin Sign Out

---

## 🧠 Tech Stack

### Frontend — Mobile App
- HTML5, CSS3 (custom design system)
- Vanilla JavaScript (ES6+)
- Mobile-first responsive design
- Web Share API for native sharing

### Frontend — Admin Dashboard
- HTML5, CSS3
- Vanilla JavaScript
- SPA-style navigation

### Backend (Node.js API)
- Node.js + Express.js
- REST API architecture
- In-memory data store (Phase 1 MVP)
- CORS-enabled for all origins

### iOS Wrapper (Xcode)
- SwiftUI + WKWebView
- `WKUIDelegate` for native file picker support
- `UIDocumentPickerViewController` for audio/video uploads

---

## 📱 Consumer Features Implemented

### ✅ Auth
- Manual Sign Up (First/Last name, DOB, Email, Phone, Password strength)
- Manual Sign In (connected to backend API)
- Remember Me (localStorage persistence)
- Forgot Password screen
- Sign Out

### ✅ Home Feed
- Live contest countdown timer
- Search bar (by title or artist)
- Sort: Most Popular / Most Recent / Least Popular / No Votes
- Vote (connected to backend)
- Share (Web Share API)
- Delete submission
- Comment modal
- Report (action sheet)

### ✅ Submit Entry
- 3 Song Choices (selectable cards)
- File Upload (audio/video, native picker via Xcode WKUIDelegate)
- Track title + message to judges
- Contest banner with closing timer
- Connected to backend API

### ✅ Profile
- Displays real user name from session
- Recent submissions history
- Edit Profile / Notification Settings placeholders
- Legal Notices (T&C, Privacy Policy, Cookie Policy)
- Sign Out

---

## 🛠️ Admin Features Implemented

### ✅ Auth
- Admin Login screen (email + password)
- Remember Me
- Sign Out

### ✅ Dashboard
- Total Users, New Submissions, Active Contests, Reported Submissions metrics
- Active Contests table (pulled from backend)

### ✅ User Management
- View all users
- Search by name or email
- Filter by role (Consumer / Admin)
- Archive account (with animation)

### ✅ Contests
- View all contests
- Create new contest (connected to backend)

### ✅ Winners
- View all contest winners
- Prize status: In Progress / Awarded
- Search winners by name or song

### ✅ Reports / Moderation
- View pending reports
- Review report detail modal
- Dismiss / Remove content

---

## 🧪 API Endpoints

Base URL: `http://localhost:3001`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/register` | User registration |
| GET | `/api/contests` | Get all contests |
| POST | `/api/contests` | Create contest |
| GET | `/api/submissions` | Get all submissions |
| POST | `/api/submissions` | Create submission |
| POST | `/api/submissions/:id/vote` | Vote on submission |
| GET | `/api/reports` | Get all reports |
| DELETE | `/api/reports/:id` | Dismiss report |

---

## ⚙️ Getting Started

### 1. Run Backend

```bash
cd backend
npm install
node server.js
```

Server: `http://localhost:3001`

### 2. Run Mobile App (Browser)

Open `mobile-app/index.html` in your browser.

**Demo credentials:**
- 📧 `user@example.com` / 🔑 `password123`

### 3. Run Admin Dashboard (Browser)

Open `index.html` in your browser.

**Admin credentials:**
- 📧 `admin@wonhitwonder.com` / 🔑 `admin123`

### 4. Run on iOS via Xcode

1. Open `IOS101/WonHitWonder/WonHitWonder.xcodeproj` in Xcode
2. Add all files from `mobile-app/` to the Xcode bundle
3. Press `⌘R` to build and run

> The `ContentView.swift` includes a full `WKUIDelegate` implementation so `<input type="file">` works natively on iOS.

---

## 🎯 MVP Scope Notes

Features intentionally deferred to Phase 2:
- Social login (Google / Apple / Facebook) — requires OAuth
- SMS verification — requires Twilio
- In-app video/audio karaoke recording — requires native APIs
- Video trimming — requires FFmpeg / native media APIs
- Subscription & payment system — requires Stripe
- PostgreSQL database migration
- Real JWT authentication
- Cloud storage (AWS S3)

---

## 🧩 Architecture

```
won-hit-wonder/
│
├── backend/
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── contests.routes.js
│   │   ├── submissions.routes.js
│   │   └── reports.routes.js
│   ├── data/
│   │   └── store.js
│   └── server.js
│
├── mobile-app/
│   ├── index.html      ← Consumer mobile app
│   ├── mobile.js       ← All mobile logic
│   └── mobile.css      ← Mobile design system
│
├── index.html          ← Admin dashboard
├── app.js              ← Admin logic
└── index.css           ← Admin styles
```

---

## 👨‍💻 Author

**Oscar Mochizaki**  
Software Engineer | FIU Computer Science  

---

## ⭐ Project Status

✅ Mobile MVP Complete  
✅ Admin Dashboard Complete  
✅ Backend API Running  
✅ Xcode iOS Wrapper Configured  
🚀 Ready for Demo & Submission
