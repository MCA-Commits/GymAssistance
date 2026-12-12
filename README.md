# FitZone — Full-Stack Gym & Fitness Platform

FitZone is a modern, full-stack gym and fitness web application built with **React (Vite)**, **GSAP + ScrollTrigger**, **Django + Django REST Framework**, **JWT Authentication**, and **SQLite**.

---

## Team Members

| # | Module / Page | Member |
| --- | --- | --- |
| 1 | Home | sangamithra |
| 2 | Plans | dharshana b |
| 3 | Trainers Portal | dharshana |
| 4 | Schedule | mouvnesh |
| 5 | BMI Calculator | sudharshan |
| 6 | Login / Register | hariprasath g |
| 7 | Dashboard | aswin |
| 8 | Trainers| kapalan |

---

## Project Structure

```text
kill/
├── README.md
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── fitzone_project/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   └── core/
│       ├── admin.py
│       ├── apps.py
│       ├── models.py
│       ├── serializers.py
│       ├── urls.py
│       ├── views.py
│       └── management/commands/seed_fitzone.py
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/axiosClient.js
        ├── context/AuthContext.jsx
        ├── utils/gsapConfig.js
        ├── components/
        │   ├── BMIChart.jsx
        │   ├── BMIForm.jsx
        │   ├── Footer.jsx
        │   ├── Navbar.jsx
        │   ├── PlanCard.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── ScheduleTable.jsx
        │   └── TrainerCard.jsx
        └── pages/
            ├── Auth.jsx
            ├── BMICalculator.jsx
            ├── Dashboard.jsx
            ├── Home.jsx
            ├── Plans.jsx
            ├── Schedule.jsx
            └── Trainers.jsx
```

---

## Step-by-Step Setup Instructions

### 1. Backend Setup (Django + DRF + SQLite)

```powershell
cd backend

# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\Activate.ps1

# Install Python dependencies
pip install -r requirements.txt

# Create database migrations and apply them
python manage.py makemigrations core
python manage.py migrate

# Seed sample plans (Basic, Standard, Premium), trainers, and weekly classes
python manage.py seed_fitzone

# Create an admin superuser (for /admin/)
python manage.py createsuperuser

# Run the Django development server
python manage.py runserver
```

Backend API runs at `http://127.0.0.1:8000` (Django Admin at `http://127.0.0.1:8000/admin/`).

### 2. Frontend Setup (React + Vite + GSAP)

Open a new terminal:

```powershell
cd frontend

# Install Node dependencies
npm install

# Run the Vite development server
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

## REST API Endpoints

| Method | Endpoint | Auth Required | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register/` | No | Register a new user & receive JWT tokens |
| `POST` | `/api/auth/login/` | No | Obtain JWT access & refresh tokens |
| `POST` | `/api/auth/refresh/` | No | Refresh expired access token |
| `GET` | `/api/plans/` | No | List membership plans |
| `GET` | `/api/trainers/` | No | List trainers |
| `GET` | `/api/schedule/?day=Monday` | No | List weekly classes (optional day filter) |
| `GET` / `POST` | `/api/bookings/` | Yes | List or create class bookings |
| `DELETE` | `/api/bookings/<id>/` | Yes | Cancel a class booking |
| `GET` / `POST` | `/api/bmi/` | Yes | List BMI history or save a new BMI record |
| `POST` | `/api/memberships/` | Yes | Subscribe to a membership plan |
| `GET` / `PUT` | `/api/profile/` | Yes | View or update member profile & active plan |

---

## Entity-Relationship Overview

```text
User (1) ─── (1) UserProfile
User (1) ─── (N) Membership ─── (1) Plan
User (1) ─── (N) Booking    ─── (1) ClassSchedule ─── (1) Trainer
User (1) ─── (N) BMIRecord
```
