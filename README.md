# FitZone Gym & Class Booking System (Set B)

**Course:** ITUE301 - Practical Examination  
**Institution:** CSPIT, CHARUSAT  
**Date:** 24/08/2026  
**Tech Stack:** React (Frontend) + Express.js (Backend) + MongoDB with Mongoose (Database)

---

## 📌 Project Overview
FitZone Gym currently struggles with manual bookings through WhatsApp groups, resulting in double-bookings and no-shows. This full-stack web application provides a robust, real-time class booking solution where:
- **Members** browse certified fitness trainers, filter by specialization, and reserve class slots.
- **Trainers & Members** view their schedule and update session attendance status.
- **Admin** monitors gym capacity, trainer roster, and booking metrics.

---

## 🏗️ Repository & Project Structure

```
itue301-exam-fitzone/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection with Mongoose
│   ├── controllers/
│   │   ├── authController.js     # Login & registration logic
│   │   ├── trainerController.js  # Trainer listing & management
│   │   └── bookingController.js  # Booking creation, retrieval & status update
│   ├── middleware/
│   │   ├── requestLogger.js      # Global logger: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
│   │   ├── authGuard.js          # JWT Bearer token authentication middleware
│   │   └── errorHandler.js       # Structured JSON error handler & Mongoose validator
│   ├── models/
│   │   ├── Member.js             # Mongoose schema (name, email, membershipType enum)
│   │   ├── Trainer.js            # Mongoose schema (name, specialization, available)
│   │   └── ClassBooking.js       # Mongoose schema (references Member & Trainer, status enum)
│   ├── routes/
│   │   ├── authRoutes.js         # /api/v1/auth endpoints
│   │   ├── trainerRoutes.js      # /api/v1/trainers endpoints
│   │   └── bookingRoutes.js      # /api/v1/bookings endpoints
│   ├── .env.example              # Environment variables template
│   ├── .env                      # Local environment configuration
│   ├── package.json              # Backend dependencies & run scripts
│   ├── server.js                 # Express application entry point
│   ├── seed.js                   # Database seeder with sample data
│   └── test_api.js               # Automated API verification test runner
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Navigation bar with React Router links
│   │   │   ├── ProtectedRoute.jsx# Client-side route guard
│   │   │   └── TrainerCard.jsx   # Reusable card with availability badge mapping
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Global auth state { member, token, role, login, logout }
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx     # Login page with demo credentials
│   │   │   ├── ClassesPage.jsx   # Trainer listing, client-side filter & booking form
│   │   │   ├── MyBookingsPage.jsx# Member's bookings with populated details & status update
│   │   │   └── AdminPanel.jsx    # Lazy-loaded Admin dashboard (React.lazy + Suspense)
│   │   ├── App.jsx               # React Router configuration
│   │   ├── App.css               # Styling & responsive design
│   │   ├── index.css
│   │   └── main.jsx              # React DOM root entry
│   ├── index.html
│   ├── vite.config.js            # Vite configuration with API proxy
│   └── package.json              # Frontend dependencies
├── SetB_Practical_Exam_Report.md # Full viva & practical examination report
└── README.md
```

---

## 🚀 Setup & Run Instructions

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables in `.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/fitzone
   JWT_SECRET=fitzone_super_secret_jwt_key_2026
   ```
4. (Optional) Seed the database with sample members, trainers, and bookings:
   ```bash
   npm run seed
   ```
5. Start the backend server:
   ```bash
   npm start
   # Or using node:
   node server.js
   ```
   *The backend will run at `http://localhost:5000`.*

---

### 2. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will run at `http://localhost:3000`.*

---

### 3. Demo Credentials
| Role | Email | Password |
|---|---|---|
| **Member (Rahul)** | `rahul@fitzone.com` | `password123` |
| **Member (Priya)** | `priya@fitzone.com` | `password123` |
| **Administrator** | `admin@fitzone.com` | `password123` |

---

## 📋 Task-by-Task Implementation Summary

### Task 1: React Component Architecture (4 Marks)
- **Reusable `TrainerCard`**: Located at `frontend/src/components/TrainerCard.jsx`. Accepts `name`, `specialization`, and `available` as props.
- **Availability Badge Mapping**: Uses an object map:
  ```js
  const AVAILABILITY_MAP = {
    true: 'Available',
    false: 'Fully Booked'
  };
  ```
  Applies distinct CSS classes (`.badge-available` vs `.badge-booked`).
- **No Everything-in-App Anti-Pattern**: Distinct modular components separated cleanly into `components/` and `pages/`.

### Task 2: React Routing & State Management (4 Marks)
- **React Router Routes**:
  - `/` -> `LoginPage`
  - `/classes` -> `ClassesPage` (Protected)
  - `/my-bookings` -> `MyBookingsPage` (Protected)
  - `/admin` -> `AdminPanel` (Lazy-loaded via `React.lazy` + `Suspense`)
- **Navigation**: `Navbar.jsx` with active link styling using `<NavLink>` without full-page reloads.
- **Global Auth State**: `AuthContext.jsx` manages `{ member, token, role, login, logout }` with session persistence in `localStorage`.
- **Controlled Booking Form**: In `ClassesPage`, `useState` manages form inputs (`trainerId`, `className`, `date`, `timeSlot`).
- **Live State Feedback**: A live preview panel reflects the chosen trainer and time slot dynamically as state changes.

### Task 3: Express REST API + Middleware (4 Marks)
- **5 Working REST Endpoints at `/api/v1/`**:
  1. `POST /api/v1/auth/login`: Authenticates member and returns JWT Bearer token.
  2. `GET /api/v1/trainers`: Public endpoint returning all trainers.
  3. `POST /api/v1/bookings`: Protected endpoint creating class booking (`201 Created`).
  4. `GET /api/v1/bookings/my`: Protected endpoint returning logged-in member's bookings with populated refs (`200 OK`).
  5. `PATCH /api/v1/bookings/:id/status`: Protected endpoint updating booking status (`200 OK`).
- **Custom `requestLogger` Middleware**:
  Logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` for every request via `res.on('finish')`.
- **Custom `authGuard` Middleware**:
  Extracts and validates `Bearer <token>`, attaches `req.member`, or rejects with `401 Unauthorized`.
- **Global Error Handler**:
  Returns structured JSON errors (`400`, `401`, `404`, `500`) instead of raw stack traces.

### Task 4: REST API Consumption in React (4 Marks)
- **`useEffect` on Mount**: Fetches trainers from `GET /api/v1/trainers`.
- **Three Core States**:
  - `trainers`: holds API dataset.
  - `loading`: boolean showing animated spinner during fetch.
  - `error`: displays user-friendly error alert if backend is unreachable.
- **Client-Side Search**: Filters the already-fetched trainers by `specialization` using array `.filter()` without triggering additional network requests.

### Task 5: MongoDB + Mongoose Schema Design & Validation (4 Marks)
- **Three Mongoose Schemas**:
  - `Member`: `name` (required), `email` (required, unique, regex validated), `membershipType` (enum: `['basic', 'premium', 'platinum']`, default `'basic'`).
  - `Trainer`: `name` (required), `specialization` (required), `available` (Boolean, default `true`).
  - `ClassBooking`: `memberId` (`ref: 'Member'`), `trainerId` (`ref: 'Trainer'`), `className` (required), `date` (required), `timeSlot` (required), `status` (enum: `['booked', 'attended', 'cancelled']`, default `'booked'`).
- **Population**: `GET /api/v1/bookings/my` executes `.populate('memberId', 'name email').populate('trainerId', 'name specialization')`.
- **Validation Error Handling**: Mongoose `ValidationError` errors are intercepted by `errorHandler.js` and returned as clean HTTP 400 responses with descriptive messages.

---

## 🧪 Automated Testing Suite

To run the automated backend test suite covering all endpoints, middleware, authentication, and validation scenarios:
```bash
cd backend
npm run test:api
```
