# MediQueue 🏥

**Clinic Booking & Live Queue Management System**

MediQueue is a web application designed to simplify clinic appointments and queue management. Patients can book same-day appointments, track their queue status, and manage their bookings, while clinic staff can organize and monitor waiting patients.

Developed as a **DEPI Graduation Project** by a team of five.

---

## 📸 Screenshots

Here are some screenshots of the MediQueue application:

### Home Page
![Home Page](screenshots/Screenshot%202026-12-17%20175631.png)
![Specialties Section](screenshots/Screenshot%202026-12-17%20175640.png)

### Patient Dashboard
![Patient Dashboard](screenshots/Screenshot%202026-12-17%20175706.png)

### Doctor & Booking Pages
![Doctors and Booking](screenshots/Screenshot%202026-12-17%20175658.png)

### Live Queue
![Live Queue](screenshots/Screenshot%202026-12-17%20175719.png)

### Appointment History
![Appointment History](screenshots/Screenshot%202026-12-17%20175714.png)

### Authentication
![Login Page](screenshots/Screenshot%202026-12-17%20175559.png)

---

## ✨ Features

| Role | Features |
|---|---|
| **Patient** | Browse doctors, book appointments, track queue status, cancel bookings, view booking history, and rate completed visits. |
| **Receptionist / Doctor** | Manage and monitor the waiting queue. |
| **Admin** | Manage doctors, specialties, and users through the admin dashboard. |
| **Public** | View the clinic's queue display screen. |

### Authentication
- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Role-based access control.
- Password recovery using verification codes.

---

## 🛠️ Tech Stack

| Technology | Usage |
|---|---|
| React | Frontend |
| Vite | Development and build tool |
| React Router | Navigation |
| CSS | Styling |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | Database modeling |
| bcrypt | Password hashing |
| JWT | Authentication |
| Vercel | Hosting and deployment |

---

## 📁 Project Structure

```text
api/                 Vercel serverless entry point
server/              Express API and backend logic
src/
  context/           Authentication state
  data/              Seed data
  features/
    admin/           Admin dashboard
    auth/            Login and registration
    booking/         Booking features
    patient/         Patient pages
    queue/           Queue management
  services/           API calls and booking logic
screenshots/          Project screenshots
```

---

## 🚀 Run Locally

### Requirements
- Node.js 22
- MongoDB database (e.g. MongoDB Atlas)

### 1. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and configure the required values.

### 2. Start the Backend

```bash
cd server
npm install
npm start
```

### 3. Start the Frontend

Open a second terminal in the project root:

```bash
npm install
npm run dev
```

### 4. Open the Application

Open the local URL provided by Vite in your browser.

---

## 🔐 Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign authentication tokens |
| `STAFF_PASSWORD` | Recommended | Initial password for staff accounts |
| `SMTP_USER` | No | Gmail address used to send password reset codes |
| `SMTP_PASS` | No | Gmail App Password |

Without SMTP configuration, password reset codes are printed in the server logs.

---

## ☁️ Deployment

MediQueue is hosted on **Vercel**.

To deploy:

1. Import the GitHub repository into Vercel.
2. Select **Vite** as the framework preset.
3. Configure the required environment variables.
4. Deploy the project.

---

## 👤 Demo Accounts

| Role | Email | Default Password |
|---|---|---|
| Patient | patient@mediqueue.com | welcome12345678 |
| Receptionist | reception@mediqueue.com | welcome12345678 |
| Doctor | doctor@mediqueue.com | welcome12345678 |
| Admin | admin@mediqueue.com | welcome12345678 |

**Note:** If `STAFF_PASSWORD` was configured before the staff accounts were first created, staff accounts use that password instead.

---

## 🔗 API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/forgot-password` | Request a password reset code |
| POST | `/api/auth/reset-password` | Reset the password |
| GET | `/api/store` | Retrieve role-filtered clinic data |
| PUT | `/api/store` | Update clinic data (staff only) |
| POST | `/api/bookings` | Create a booking |
| DELETE | `/api/bookings/:id` | Cancel a booking |
| POST | `/api/reviews` | Submit a visit review |

---

## ⚠️ Limitations

- Appointments are available for the current day only.
- Queue screens refresh every few seconds instead of using real-time connections.
- Simultaneous staff updates may overwrite each other.
- This project is intended for educational purposes. Do not enter real patient data.

---

## 👥 Team

**Developed by a team of five as part of the Digital Egypt Pioneers Initiative (DEPI).**

