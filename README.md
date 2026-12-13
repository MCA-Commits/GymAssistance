# FitZone — Full-Stack Gym & Fitness Web Application

A modern, energetic, full-stack gym and fitness platform built with **React (Vite)**, **GSAP**, **Django**, **Django REST Framework**, and **SQLite**.

---

## Screenshots

### Home Page
![FitZone Home Page](screenshots/home.jpg)

### Membership Plans
![FitZone Plans Page](screenshots/plans.jpg)

### Trainers Roster
![FitZone Trainers Page](screenshots/trainers.jpg)

### BMI Calculator
![FitZone BMI Calculator](screenshots/bmi-calculator.png)

### Login & Register
![FitZone Login Page](screenshots/login.png)

---

## Table of Contents

1. [Team Roles & Responsibilities](#team-roles--responsibilities)
2. [Tech Stack](#tech-stack)
3. [Design & UI Guidelines](#design--ui-guidelines)
4. [Frontend Pages & Components](#frontend-pages--components)
5. [GSAP Animations](#gsap-animations)
6. [Backend Architecture & Database Models](#backend-architecture--database-models)
7. [REST API Endpoints](#rest-api-endpoints)
8. [Project Folder Structure](#project-folder-structure)
9. [Dependencies](#dependencies)
10. [Setup & Installation Instructions](#setup--installation-instructions)

---

## Team Roles & Responsibilities

| # | Role | Responsibilities |
|---|------|------------------|
| 1 | **Project Lead / Scrum Master** | Plans tasks and deadlines, runs daily stand-ups, manages GitHub repository and merges, prepares final presentation |
| 2 | **UI/UX Designer** | Wireframes, user flow, color palette, typography, visual consistency across all pages |
| 3 | **Frontend Dev 1 (Public pages)** | React setup, Navbar, Footer, Home, Plans, Trainers pages, responsive layout |
| 4 | **Frontend Dev 2 (App pages)** | Schedule page, BMI Calculator UI, Login/Register forms, Dashboard & Trainer Portal UI, `ProtectedRoute`, Axios API integration |
| 5 | **Animation Developer (GSAP)** | Hero timeline, page transitions, ScrollTrigger effects, BMI gauge animation, dashboard counters, `prefers-reduced-motion` support |
| 6 | **Backend Dev 1 (Auth and users)** | Django setup, user model, JWT login/register, profile API, permissions, CORS, Django admin |
| 7 | **Backend Dev 2 (Features and DB)** | Models and APIs for plans, trainers, schedule, bookings, BMI records, memberships, SQLite seed data (`seed_fitzone`) |
| 8 | **QA / Tester and Documentation** | Test cases, bug reports, API testing with Postman, cross-browser and mobile testing, README, screenshots, presentation |

---

## Tech Stack

- **Frontend:** React 18 (Vite), React Router v7, Axios, GSAP + ScrollTrigger, Lucide React, SweetAlert2, Custom Dark-Theme CSS
- **Backend:** Django 5, Django REST Framework, `django-cors-headers`, JWT Authentication (`djangorestframework-simplejwt`)
- **Database:** SQLite (`db.sqlite3`)

---

## Design & UI Guidelines

- **Theme:** Modern, bold, energetic dark theme (`#0B0D11`) with vibrant orange (`#FF5722`) and neon-green accents
- **Responsiveness:** Fully responsive across mobile, tablet, and desktop breakpoints
- **UX States:** Loading states, form validation, and SweetAlert2 feedback alerts across API-driven views
- **Reusable Components:**
  - `Navbar`
  - `Footer`
  - `PlanCard`
  - `TrainerCard`
  - `ScheduleTable`
  - `BMIForm`
  - `BMIChart`
  - `ProtectedRoute`

---

## Frontend Pages & Components

| Route | Page | Description |
|-------|------|-------------|
| `/` | **Home** | Hero section (`Forge Your Strongest Self`), key stats (`18,000+`, `40+`, `24/7`), next live session card, featured plans, top trainers, and call-to-action |
| `/plans` | **Plans** | Membership tiers (**Basic** \$29/mo, **Standard** \$59/mo Most Popular, **Premium** \$99/mo) with features and **Join Now** action |
| `/trainers` | **Trainers** | Coaching roster with availability filter (`All Trainers`, `Available Now`), experience badges, specialty, location, and bio |
| `/schedule` | **Schedule** | Weekly class timetable (day, time, class name, trainer) with day filter and class booking |
| `/bmi` | **BMI Calculator** | Inputs for height (cm), weight (kg), age, and gender; animated BMI gauge/needle, category, health tip, and save-to-history for logged-in users |
| `/login` | **Login / Register** | Tabbed Login & Register forms with validation, JWT authentication, and redirect to Dashboard |
| `/dashboard` | **Dashboard** *(Protected)* | Welcome message, membership status & expiry date, booked classes with cancellation, BMI history chart (`BMIChart`), profile edit, and logout |
| `/trainer-portal` | **Trainer Portal** *(Protected)* | Trainer profile management, class schedule creation/deletion, and member bookings view |

---

## GSAP Animations

Configured centrally in `frontend/src/utils/gsapConfig.js` with `prefers-reduced-motion` support:

- **Hero:** Text, stats, and CTA button fade/slide-in timeline on initial load
- **Navbar:** Slides down on page load and updates styling on scroll
- **Page Transitions:** Smooth fade/slide transitions between routes in `App.jsx`
- **ScrollTrigger:** Plan and trainer cards stagger in as they enter the viewport
- **Schedule Rows:** Staggered reveal whenever the day filter changes
- **BMI Result:** Animated numeric counter and animated gauge/needle indicator
- **Dashboard:** Stat cards count up and fade in

---

## Backend Architecture & Database Models

All models live in `backend/core/models.py`, are registered in **Django Admin** (`backend/core/admin.py`), and CORS is configured for the React development server (`http://localhost:5173`).

| Model | Purpose |
|-------|---------|
| `UserProfile` | Extended user profile details (phone, age, gender, fitness goals, role) |
| `Plan` | Membership tiers (Basic, Standard, Premium) with pricing, duration, and features |
| `Trainer` | Trainer profiles with photo, specialty, years of experience, availability, location, and bio |
| `ClassSchedule` | Weekly fitness classes linked to day, time slot, class name, and trainer |
| `Booking` | User class bookings linked to `ClassSchedule` |
| `BMIRecord` | Saved BMI calculation history for authenticated users |
| `Membership` | User's active membership plan, status, and expiry date |

> **Seed Data:** Run `python manage.py seed_fitzone` to populate sample plans, trainers, and class schedules.

---

## REST API Endpoints

### Authentication & Profile
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/register/` | Public | Register a new user account |
| `POST` | `/api/auth/login/` | Public | Obtain JWT access and refresh tokens |
| `POST` | `/api/auth/refresh/` | Public | Refresh an expired JWT access token |
| `GET` / `PUT` | `/api/profile/` | Authenticated | Retrieve or update the logged-in user's profile |

### Gym Features & Trainer Portal
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/plans/` | Public | List all membership plans |
| `GET` / `POST` | `/api/trainers/` | Public / Auth | List all trainers or create a trainer entry |
| `GET` / `PUT` | `/api/trainers/me/` | Authenticated | Manage the logged-in trainer's profile |
| `GET` / `POST` | `/api/schedule/` | Public / Auth | List weekly class schedule or create a class |
| `DELETE` | `/api/schedule/<id>/` | Authenticated | Remove a scheduled class |
| `GET` | `/api/trainer/bookings/` | Authenticated | View bookings for trainer's classes |
| `GET` / `POST` | `/api/bookings/` | Authenticated | View user's booked classes or book a class |
| `DELETE` | `/api/bookings/<id>/` | Authenticated | Cancel an existing booking |
| `GET` / `POST` | `/api/bmi/` | Authenticated | View saved BMI history or save a new BMI record |
| `POST` | `/api/memberships/` | Authenticated | Join or upgrade a membership plan |

---

## Project Folder Structure

```text
GymAssistance/
├── backend/
│   ├── fitzone_project/        # Django settings, root URLs, WSGI/ASGI
│   ├── core/
│   │   ├── management/
│   │   │   └── commands/
│   │   │       └── seed_fitzone.py  # Seed command for plans, trainers & schedule
│   │   ├── migrations/
│   │   ├── admin.py
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   └── views.py
│   ├── db.sqlite3
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axiosClient.js  # Axios instance & JWT interceptors
│   │   ├── components/         # Navbar, Footer, PlanCard, TrainerCard, ScheduleTable, BMIForm, BMIChart, ProtectedRoute
│   │   ├── context/
│   │   │   └── AuthContext.jsx # Auth state & token management
│   │   ├── pages/              # Home, Plans, Trainers, Schedule, BMICalculator, Auth, Dashboard, TrainerPortal
│   │   ├── utils/
│   │   │   ├── gsapConfig.js   # GSAP + ScrollTrigger & reduced-motion setup
│   │   │   └── swal.js         # SweetAlert2 helpers
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── screenshots/                # Application UI screenshots
│   ├── home.jpg
│   ├── plans.jpg
│   ├── trainers.jpg
│   ├── bmi-calculator.png
│   └── login.png
└── README.md
```

---

## Dependencies

### Backend (`backend/requirements.txt`)
- `Django>=5.0,<6.0`
- `djangorestframework>=3.15,<4.0`
- `django-cors-headers>=4.4,<5.0`
- `djangorestframework-simplejwt>=5.3,<6.0`

### Frontend (`frontend/package.json`)
- `react` & `react-dom`
- `react-router-dom`
- `axios`
- `gsap`
- `lucide-react`
- `sweetalert2`

---

## Setup & Installation Instructions

### 1. Backend Setup (Django + DRF)

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
# source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py seed_fitzone
python manage.py createsuperuser
python manage.py runserver
```

The backend API will run at `http://127.0.0.1:8000/`.

### 2. Frontend Setup (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server will run at `http://localhost:5173/`.
