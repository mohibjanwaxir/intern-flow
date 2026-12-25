# InternFlow — Internship Management System

A full-stack internship management application built for the Internee.pk Task #2.

## Features
- Admin and intern authentication (JWT, bcrypt password hashing)
- Admin dashboard with live database statistics
- Intern CRUD and intern profile management
- Task CRUD, assignment, priorities and deadlines
- Intern task submissions with optional file attachments
- Admin review: approve, request revision, reject, and provide feedback
- Progress tracking based on task status
- In-app notifications
- Responsive dark UI with Framer Motion animations
- MongoDB Atlas support

## Requirements
- Node.js 20+ (Node 22 LTS recommended)
- npm
- MongoDB Atlas account

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
```
Edit `.env` and set `MONGODB_URI` and a long random `JWT_SECRET`.
For Atlas, create a database user, allow your current IP in Network Access, and use the Node.js driver connection string.

```bash
npm run seed:admin
npm run dev
```
The seed command creates the initial admin account using `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `.env`.

Backend: http://localhost:5000  
Health check: http://localhost:5000/api/health

### 2. Frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

## First login
Use the admin credentials configured in `backend/.env`. Change the password after first login.

## Important environment settings
- `MONGODB_URI`: MongoDB Atlas connection string, including database name.
- `JWT_SECRET`: long, unique secret.
- `CLIENT_URL`: frontend origin.
- `MAX_FILE_SIZE_MB`: upload size limit.

## Roles
- Admin: manage interns, tasks, submissions, feedback and dashboard.
- Intern: view assigned tasks, submit work, see feedback and progress.

## Notes
- Uploaded files are stored in `backend/uploads` during local development. For production, use private object storage and malware scanning.
- The app uses API polling for current dashboard/task data. It does not claim websocket-based real-time updates.
- Demo/sample statistics are not hardcoded; dashboard counts are calculated from MongoDB.
- This project is a strong working foundation. Before production use, add HTTPS, rate limiting, email verification/password reset, audit logging, backups and managed file storage.
