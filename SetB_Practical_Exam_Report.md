# Practical Examination Report: FitZone Gym & Class Booking System (Set B)

**Course Code:** ITUE301  
**Course Name:** Full Stack Web Development Practical Examination  
**Institute:** Chandubhai S. Patel Institute of Technology (CSPIT), CHARUSAT  
**Date:** 24/08/2026  
**Set:** Set B  
**Student Name:** [Your Name]  
**Roll Number / ID:** [Your Roll Number]  
**Batch:** [Your Batch e.g., 24IT045-A]  

---

## 1. Executive Summary & Problem Scenario
FitZone Gym previously managed class bookings via unorganized WhatsApp group messages, resulting in duplicate reservations, trainer scheduling conflicts, and member no-shows. 

To resolve these issues, a robust full-stack web application was engineered using the MERN stack (React.js, Express.js, Node.js, and MongoDB with Mongoose). The system enables members to view trainers, filter them by specialization, reserve class slots, and monitor their booking statuses, while ensuring protected route access and validated database transactions.

---

## 2. Task-by-Task Technical Implementation

### Task 1: React Component Architecture
- **Component Decomposition:** The frontend is structured modularly with pages in `src/pages/` and reusable UI elements in `src/components/`. No monolithic "everything-in-App" pattern is used.
- **Reusable `TrainerCard`:**
  - Located at `src/components/TrainerCard.jsx`.
  - Accepts props: `name`, `specialization`, `available`, `onSelect`, `isSelected`.
  - Uses an object map for conditional badge text and CSS classes:
    ```javascript
    const AVAILABILITY_MAP = {
      true: 'Available',
      false: 'Fully Booked'
    };
    ```
  - Applies `.badge-available` (emerald green) when `available === true` and `.badge-booked` (coral red) when `available === false`.

---

### Task 2: React Routing and State Management
- **React Router Setup:** Configured in `src/App.jsx` using `BrowserRouter`, `Routes`, and `Route`.
  - `/` &rarr; `LoginPage` (Public)
  - `/classes` &rarr; `ClassesPage` (Protected via `<ProtectedRoute>`)
  - `/my-bookings` &rarr; `MyBookingsPage` (Protected via `<ProtectedRoute>`)
  - `/admin` &rarr; `AdminPanel` (Protected, Lazy-loaded using `React.lazy` and `<Suspense>`)
- **Global Auth State (`AuthContext`):**
  - Manages `{ member, token, role, login, logout }`.
  - Synchronizes credentials with `localStorage` for session persistence.
- **Controlled Form & Live State:**
  - In `ClassesPage.jsx`, form fields (`trainerId`, `className`, `date`, `timeSlot`) are managed through `useState`.
  - A real-time preview box dynamically reflects selected trainer name, specialization, and time slot as the user interacts with the form.

---

### Task 3: Express REST API + Custom Middleware
The backend exposes 5 RESTful endpoints prefixed under `/api/v1/`:

| Method | Endpoint | Access | Purpose | Success Code |
|---|---|---|---|---|
| **POST** | `/api/v1/auth/login` | Public | Authenticates member, returns JWT & profile | `200 OK` |
| **GET** | `/api/v1/trainers` | Public | Fetches all trainers with availability status | `200 OK` |
| **POST** | `/api/v1/bookings` | Protected | Creates a new class booking | `201 Created` |
| **GET** | `/api/v1/bookings/my` | Protected | Retrieves logged-in member's bookings with populated refs | `200 OK` |
| **PATCH** | `/api/v1/bookings/:id/status`| Protected | Updates status (`booked`, `attended`, `cancelled`) | `200 OK` |

- **Custom `requestLogger` Middleware:**
  ```javascript
  const requestLogger = (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      console.log(`[${req.method}] [${req.originalUrl || req.url}] [${res.statusCode}] [${duration}ms]`);
    });
    next();
  };
  ```
- **Custom `authGuard` Middleware:**
  Extracts `Authorization: Bearer <token>`, validates JWT signature with secret key, and attaches decoded member data to `req.member`.
- **Global Error Handling Middleware:**
  Intercepts errors globally, prevents server crashes, and sends structured JSON:
  `{ success: false, statusCode: 400, message: "...", errors: [...] }`.

---

### Task 4: REST API Consumption in React
- **`useEffect` Lifecycle:** Fetches trainers from `GET /api/v1/trainers` on mount.
- **Three-State Management:**
  1. `trainers`: Holds fetched array.
  2. `loading`: Boolean state rendering animated loader spinner while request is in flight.
  3. `error`: Displays a clear error banner if network or server fails.
- **Client-Side Search:**
  Filters trainers by specialization locally using `.filter()` without re-fetching from the server:
  ```javascript
  const filteredTrainers = trainers.filter((t) =>
    t.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  ```

---

### Task 5: MongoDB + Mongoose Schema Design & Validation
- **Schemas & Constraints:**
  1. **`Member` Model:**
     - `name`: String, required.
     - `email`: String, required, unique, regex email validation.
     - `membershipType`: String, enum: `['basic', 'premium', 'platinum']`, default `'basic'`.
     - `role`: String, enum: `['member', 'trainer', 'admin']`, default `'member'`.
  2. **`Trainer` Model:**
     - `name`: String, required.
     - `specialization`: String, required.
     - `available`: Boolean, default `true`.
  3. **`ClassBooking` Model:**
     - `memberId`: ObjectId ref `'Member'`, required.
     - `trainerId`: ObjectId ref `'Trainer'`, required.
     - `className`: String, required.
     - `date`: String, required.
     - `timeSlot`: String, required.
     - `status`: String, enum: `['booked', 'attended', 'cancelled']`, default `'booked'`.
- **Reference Population:**
  ```javascript
  const bookings = await ClassBooking.find({ memberId: req.member.id })
    .populate('memberId', 'name email')
    .populate('trainerId', 'name specialization');
  ```
- **Mongoose Validation Error Handling:**
  In `errorHandler.js`, validation errors (`err.name === 'ValidationError'`) are mapped to readable plain text messages and returned with HTTP status `400 Bad Request`.

---

## 3. Screenshots Guide for PDF Report Submission

### Screenshot 1: Frontend Classes Page with Trainer Cards & Search Filter
- **What to capture:** The `/classes` page showing the navigation bar, search bar filtering by "Yoga", dynamic `TrainerCard` badges (Available in green / Fully Booked in red), and the live booking preview.

### Screenshot 2: Postman / API Client Showing `201 Created` on Booking
- **What to capture:** Postman sending `POST http://localhost:5000/api/v1/bookings` with Bearer token in Headers, JSON body with `trainerId`, `className`, `date`, `timeSlot`, and response status showing **201 Created** with populated data.

### Screenshot 3: MongoDB / Database Saved Document
- **What to capture:** MongoDB Compass or terminal query showing documents in `members`, `trainers`, and `classbookings` collections with ObjectId references.

---

## 4. Viva Voce Preparation & Key Questions

### Q1: Why did you use `res.on('finish', ...)` inside the `requestLogger` middleware?
> **Answer:** In Express middleware, `next()` passes control down the pipeline before the response status code is finalized. By subscribing to the `'finish'` event on the `res` stream, the callback executes after the headers and response are sent, allowing us to accurately capture the final HTTP status code (`res.statusCode`) and compute the exact response duration (`Date.now() - start`).

### Q2: How does the `authGuard` middleware protect routes and provide user context?
> **Answer:** It extracts the `Bearer <token>` from the HTTP `Authorization` header and verifies it using `jwt.verify(token, JWT_SECRET)`. Upon successful verification, it decodes the payload (containing member ID, email, and role) and attaches it to `req.member`. Downstream route controllers can then directly access `req.member.id` to enforce authorization.

### Q3: What is the difference between client-side filtering and server-side filtering in Task 4?
> **Answer:** Server-side filtering requires sending a new HTTP request (e.g. `GET /api/v1/trainers?specialization=Yoga`) every time the user types, creating unnecessary network overhead. Client-side filtering keeps the complete dataset in React state (`trainers`) and computes the subset during render using JavaScript's `.filter()` method, providing instantaneous UI feedback with zero network latency.

### Q4: Why is `React.lazy` paired with `<Suspense>` for the Admin Panel route?
> **Answer:** `React.lazy` enables code-splitting by loading the `AdminPanel` component bundle on-demand only when an admin user navigates to `/admin`. Because dynamic import is asynchronous, `<Suspense fallback={<Loader />}>` is required to display a fallback UI (e.g., spinner) while the bundle chunk is being fetched over the network.

### Q5: How does Mongoose `.populate()` work behind the scenes?
> **Answer:** MongoDB is a document database that does not have SQL-style native `JOIN`s at the collection level. In Mongoose, `.populate('trainerId')` reads the ObjectId stored in the `trainerId` field, issues a subsequent query to the referenced `Trainer` collection, and substitutes the raw ObjectId with the matching document object before returning the result to the caller.

---

## 5. Conclusion & Verification
All 5 tasks specified in Set B have been implemented according to the rubric:
- Reusable component architecture with conditional availability rendering.
- Protected client-side routing with global AuthContext and lazy loading.
- RESTful Express API with custom logging, authentication guards, and structured error handling.
- React API consumption with lifecycle state tracking and real-time client filtering.
- MongoDB schema design with strict enum constraints, reference population, and custom validation error mapping.
