# TaskFlow – Full-Stack To-Do Application

TaskFlow is a full-stack task management application built with React, Express, MongoDB and JWT authentication. Users can register, sign in, create tasks, view tasks, edit task details, mark tasks complete, and delete tasks.

## Features
- User registration and login with bcrypt password hashing.
- JWT stored in an HttpOnly cookie (not localStorage).
- Protected dashboard and user-specific task access.
- Task CRUD: create, read, update, complete and delete.
- Task title, description and due date.
- Search and task filters.
- Loading skeletons and non-blocking notifications.
- Express security headers, CORS, request-size limit and rate limiting.

## Requirements
- Node.js 18 or later
- npm
- MongoDB local service or MongoDB Atlas account

## 1. Configure the backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and configure:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/task_management
JWT_SECRET=replace_with_a_long_random_secret_at_least_32_characters
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:5173
```
Use a unique, long random JWT secret. Never commit `.env` to GitHub. For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string and ensure the database user's permissions and network access are configured.

Start backend:
```bash
npm run dev
```
Expected terminal output includes `MongoDB connected successfully` and `Server running on http://localhost:5000`.

## 2. Configure the frontend
Open another terminal:
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env` (the default API URL is suitable for local development):
```env
VITE_API_URL=http://localhost:5000/api
```
Start frontend:
```bash
npm run dev
```
Open the local URL shown by Vite, normally `http://localhost:5173`.

## 3. API endpoints
| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | `/api/auth/signup` | Register | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/me` | Current user | Yes |
| POST | `/api/auth/logout` | Logout | No |
| GET | `/api/tasks` | List own tasks | Yes |
| POST | `/api/tasks` | Create task | Yes |
| PATCH | `/api/tasks/:id` | Update task | Yes |
| PUT | `/api/tasks/:id` | Update task | Yes |
| DELETE | `/api/tasks/:id` | Delete task | Yes |
| GET | `/api/health` | API health check | No |

The authentication middleware accepts the HttpOnly cookie and also supports a Bearer token for API clients. The browser frontend uses the cookie and `withCredentials`.

## 4. Test workflow
1. Register an account.
2. Sign in and confirm the dashboard opens.
3. Add a task with a title, description and optional due date.
4. Edit the title or description.
5. Mark a task complete and incomplete.
6. Delete a task and confirm it disappears after the server responds successfully.
7. Sign out and verify `/dashboard` redirects to `/login`.

## 5. Production notes
Use HTTPS, set `NODE_ENV=production`, configure the exact production frontend origin, and review cookie `SameSite`/`Secure` settings if frontend and API are hosted on different sites. For cross-site deployments, use `SameSite=None; Secure` and add CSRF protection. Keep secrets in the hosting provider's environment configuration. This starter is a complete functional project, but production deployment should also include monitoring, automated tests, backups, and a deployment-specific security review.

## Project structure
- `frontend/` – React and Vite user interface.
- `backend/` – Express API, MongoDB models, JWT authentication and task routes.
