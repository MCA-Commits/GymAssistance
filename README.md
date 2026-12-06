# Team members
 1.  Home			        - sangamithra
 2.  Plans			        - dharshana b
 3.  Trainers		        - dharshana
 4.  Schedule		        - mouvnesh  
 5.  BMI Calculator		    - sudharshan
 6.  Login / Register	    - hariprasath g
 7.  Dashboard		        - aswin r
 8.  About / Contact + Admin- kapalan

# FitZone — Full-Stack Gym & Fitness Web Application

A modern, energetic, full-stack gym and fitness platform built with **React (Vite)**, **GSAP**, **Django**, **Django REST Framework**, and **SQLite**.

---

## Table of Contents

1. [Team Roles & Responsibilities](#team-roles--responsibilities)
2. [Tech Stack](#tech-stack)
3. [Design & UI Guidelines](#design--ui-guidelines)
4. [Frontend Pages & Components](#frontend-pages--components)
5. [GSAP Animations](#gsap-animations)
6. [Backend Architecture & Database Models](#backend-architecture--database-models)
7. [REST API Endpoints](#rest-api-endpoints)
8. [Planned Folder Structure](#planned-folder-structure)
9. [Dependencies](#dependencies)
10. [Setup & Installation Instructions](#setup--installation-instructions)

---

## Team Roles & Responsibilities

| # | Role | Responsibilities |
|---|------|------------------|
| 1 | **Project Lead / Scrum Master** | Plans tasks and deadlines, runs daily stand-ups, manages GitHub repository and merges, prepares final presentation |
| 2 | **UI/UX Designer** | Wireframes, user flow, color palette, typography, Figma mockups for all pages, design consistency |
| 3 | **Frontend Dev 1 (Public pages)** | React setup, Navbar, Footer, Home, Plans, Trainers pages, responsive layout |
| 4 | **Frontend Dev 2 (App pages)** | Schedule page, BMI Calculator UI, Login/Register forms, Dashboard UI, `ProtectedRoute`, Axios API integration |
| 5 | **Animation Developer (GSAP)** | Hero timeline, page transitions, ScrollTrigger effects, BMI gauge animation, dashboard counters, `prefers-reduced-motion` support |
| 6 | **Backend Dev 1 (Auth and users)** | Django setup, user model, JWT login/register, profile API, permissions, CORS, Django admin |
| 7 | **Backend Dev 2 (Features and DB)** | Models and APIs for plans, trainers, schedule, bookings, BMI records, SQLite seed data |
| 8 | **QA / Tester and Documentation** | Test cases, bug reports, API testing with Postman, cross-browser and mobile testing, README, ER diagram, user manual, screenshots |

---

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios, GSAP + ScrollTrigger, CSS / Tailwind CSS
- **Backend:** Django, Django REST Framework, `django-cors-headers`, JWT Authentication (`djangorestframework-simplejwt`)
- **Database:** SQLite (`db.sqlite3`)

---

## Design & UI Guidelines

- **Theme:** Modern, bold, energetic dark theme with a high-contrast accent color (Orange or Neon Green)
- **Responsiveness:** Fully responsive across mobile, tablet, and desktop breakpoints
- **UX States:** Basic error handling and loading states across all API-driven views
- **Reusable Components:**
  - `Navbar`
  - `Footer`
  - `PlanCard`
  - `TrainerCard`
  - `ScheduleTable`
  - `BMIForm`
  - `ProtectedRoute`

---

## Frontend Pages & Components

| Route | Page | Description |
|-------|------|-------------|
| `/` | **Home** | Hero section, highlights, featured plans, top trainers, testimonials, call-to-action |
| `/plans` | **Plans** | Membership cards (Basic, Standard, Premium) with price, duration, features, and a **Join Now** button |
| `/trainers` | **Trainers** | Trainer cards displaying photo, specialty, experience, and bio |
| `/schedule` | **Schedule** | Weekly class timetable (day, time, class name, trainer) with a day filter |
| `/bmi` | **BMI Calculator** | Inputs for height, weight, age, and gender; displays BMI value, category (`Underweight` / `Normal` / `Overweight` / `Obese`), and a short health tip; logged-in users can save results |
| `/login` & `/register` | **Login / Register** | Form validation, JWT authentication, and automatic redirect to the Dashboard after login |
| `/dashboard` | **Dashboard** *(Protected)* | Welcome message and membership status, current plan and expiry date, booked classes, BMI history chart, profile editor, and logout |

---

## GSAP Animations

- **Hero:** Text and CTA button fade/slide-in timeline on initial page load
- **Navbar:** Slides down on page load and updates styling on scroll
- **Page Transitions:** Smooth fade/slide transitions between routes
- **ScrollTrigger:** Plan and trainer cards stagger in as they enter the viewport
- **Schedule Rows:** Staggered reveal whenever the day filter changes
- **BMI Result:** Animated numeric counter and animated gauge/needle indicator
- **Dashboard:** Stat cards count up and fade in
- **Micro-interactions:** Subtle hover animations on buttons and cards
- **Accessibility:** Respects `prefers-reduced-motion`

---

## Backend Architecture & Database Models

All models are registered in the **Django Admin** panel, and CORS is configured for the React development server.

| Model | Purpose |
|-------|---------|
| `UserProfile` | Extended user profile details (e.g., phone, age, gender, fitness goals) |
| `Plan` | Membership tiers (Basic, Standard, Premium) with pricing, duration, and features |
| `Trainer` | Trainer profiles with photo, specialty, years of experience, and bio |
| `ClassSchedule` | Weekly fitness classes linked to day, time slot, class name, and trainer |
| `Booking` | User class bookings linked to `ClassSchedule` |
| `BMIRecord` | Saved BMI calculation history for authenticated users |
| `Membership` | User's active membership plan, status, and expiry date |

> **Seed Data:** Includes a Django management command or fixtures to populate sample plans, trainers, and class schedules.

---
    
## REST API Endpoints

### Authentication & Profile
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/register/` | Public | Register a new user account |
| `POST` | `/api/auth/login/` | Public | Obtain JWT access and refresh tokens |
| `POST` | `/api/auth/refresh/` | Public | Refresh an expired JWT access token |
| `GET` / `PUT` | `/api/profile/` | Authenticated | Retrieve or update the logged-in user's profile |

### Gym Features
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/plans/` | Public | List all membership plans |
| `GET` | `/api/trainers/` | Public | List all trainers |
| `GET` | `/api/schedule/` | Public | List weekly class schedule (supports day filtering) |
| `GET` / `POST` | `/api/bookings/` | Authenticated | View user's booked classes or book a class |
| `GET` / `POST` | `/api/bmi/` | Authenticated | View saved BMI history or save a new BMI record |

---

## Planned Folder Structure

```text
FitZone/
├── backend/
│   ├── fitzone/               # Django project settings, URLs, WSGI/ASGI
│   ├── api/                   # App for models, serializers, views, URLs, admin, management commands
│   ├── db.sqlite3             # SQLite database (generated after migrate)
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/               # Axios instance & API service functions
│   │   ├── components/        # Navbar, Footer, PlanCard, TrainerCard, ScheduleTable, BMIForm, ProtectedRoute
│   │   ├── context/           # Auth context for JWT state
│   │   ├── pages/             # Home, Plans, Trainers, Schedule, BMICalculator, Login, Register, Dashboard
│   │   ├── animations/        # Reusable GSAP timelines & ScrollTrigger helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

---

## Dependencies

### Backend (`backend/requirements.txt`)
- `django`
- `djangorestframework`
- `djangorestframework-simplejwt`
- `django-cors-headers`
- `pillow` *(for trainer/profile image handling if using `ImageField`)*

### Frontend (`frontend/package.json`)
- `react`
- `react-dom`
- `react-router-dom`
- `axios`
- `gsap`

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
python manage.py seed_data        # or: python manage.py loaddata fixtures/initial_data.json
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
