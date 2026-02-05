# secure-auth-mern

A simple, production-style MERN authentication platform with JWT access/refresh tokens, HttpOnly cookies, and role-based access control.

## Folder structure
- `backend` Node/Express API with MongoDB and JWT auth
- `frontend` React (Vite) client with protected routes and token refresh

## Quick start

### 1) Backend

```bash
cd backend
npm install
```

Create `.env` from `.env.example` and update values:

```bash
copy .env.example .env
```

Run the server:

```bash
npm start
```

### 2) Frontend

```bash
cd ../frontend
npm install
```

Create `.env` from `.env.example` if you want to override API URL:

```bash
copy .env.example .env
```

Run the client:

```bash
npm start
```

## Notes
- Refresh token is stored in an HttpOnly cookie.
- Access token is stored in memory and refreshed automatically via Axios interceptors.
- To create an admin user, update the user document in MongoDB and set `role` to `ADMIN`.

## API Endpoints

Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`

User
- `GET /api/user/profile` (protected)

Admin
- `GET /api/admin/users` (admin only)
