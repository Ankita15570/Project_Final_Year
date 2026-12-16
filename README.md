# CareSync Healthcare Management System

CareSync is a React, Express, and MongoDB healthcare management app with role-based pages for administrators, doctors, and patients.

## Features

- Login and patient/doctor registration
- Admin, doctor, and patient dashboards
- Appointment booking and management
- Doctor and patient management
- Electronic medical records, prescriptions, and lab reports
- Billing, pharmacy inventory, notifications, and analytics
- JWT authentication and MongoDB persistence through Mongoose

## Requirements

- Node.js 18 or later
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup

1. Install the frontend and backend dependencies:

   ```sh
   cd frontend
   npm install
   cd ../backend
   npm install
   ```

2. Configure the backend by copying `backend/.env.example` to `backend/.env`. In PowerShell:

   ```powershell
   if (!(Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
   ```

   Set `MONGO_URI` to your MongoDB connection string and replace `JWT_SECRET` with a long, private value.

3. Configure the frontend by copying `frontend/.env.example` to `frontend/.env`:

   ```powershell
   if (!(Test-Path frontend\.env)) { Copy-Item frontend\.env.example frontend\.env }
   ```

   Set `VITE_API_URL` to the backend API URL (default: `http://localhost:5000/api`).

4. Start the frontend from the project root:

   ```sh
   npm run dev
   ```

   In a second terminal, start the API:

   ```sh
   npm run dev:server
   ```

   Open the Vite URL printed in the frontend terminal, usually `http://localhost:5173`. You can also use `npm run dev:client` instead of `npm run dev`.

## Demo data

To create the sample users and records, run:

```sh
npm run seed
```

**Warning:** the seed script clears and recreates the CareSync collections in the database configured by `MONGO_URI`. Use it only with a development database whose data can be deleted.

Demo sign-ins:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@caresync.com` | `admin123` |
| Doctor | `sharma@caresync.com` | `doctor123` |
| Patient | `sneha@example.com` | `patient123` |

## Production build

From the project root:

```sh
npm run build
```

This builds the React frontend into `frontend/dist`. The Express API runs separately using `npm start` from the `backend` directory.
