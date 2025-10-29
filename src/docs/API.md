# API Documentation

## Auth
- POST /signup
  - Body: { username, email, password, passwordConfirm }
  - Success: redirects to /dashboard
  - Errors: 400 validation

- POST /login
  - Body: { email, password }
  - Success: redirects /dashboard
  - Errors: 401/400

- GET /auth/google
  - Redirects to Google OAuth consent

- GET /auth/google/callback
  - Callback endpoint; redirects to /dashboard

- GET /logout
  - Logs out user

## Dashboard
- GET /dashboard
  - Auth required. Renders dashboard.

- POST /points/increment
  - Body: { amount: 1 }
  - Only allows single +1 increments through this endpoint, once per day.
  - Success: { points, rank, dailyStreak }

- POST /profile/edit
  - Body: { username?, photo? }
  - Success: redirects /dashboard

## Leaderboard
- GET /leaderboard?page=&limit=
  - Renders paginated leaderboard.

- GET /api/leaderboard?limit=
  - Returns JSON { users: [...] }

## Host
- GET /host-panel
  - Host-only panel

- POST /host/users/:id/edit
  - Body: { username?, email?, photo?, points?, dailyStreak?, role? }

- POST /host/users/:id/promote
  - Body: { role }

- POST /host/users/:id/points
  - Body: { delta, reason }

- POST /host/users/:id/report-cheater
  - Body: { evidenceUrl, notes }

- DELETE /host/users/:id
  - Deletes user
