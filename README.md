# RankBoard - Reward-based rank system with roles, dual login, and leaderboard (Dark Mode)

A full Node.js + Express + MongoDB web application implementing:
- Dual authentication: Google OAuth 2.0 + local email/password (Passport.js)
- Reward-based point system with ranks (Bronze → Supersonic Legend, levels I–V)
- Leaderboard sorted by points
- Roles: user, admin, host (hosts can manage users)
- Dark theme frontend with EJS templates

Features
- Secure sessions (connect-mongo), CSRF protection (csurf), Helmet security headers
- Password hashing with bcrypt (12 rounds)
- Rank calculation based on points and daily streaks
- Host panel for moderation, point adjustments, and reporting cheaters

Prerequisites
- Node.js 18+ (recommended)
- npm (comes with Node)
- MongoDB instance (local or cloud)
- Google OAuth credentials (Client ID & Secret) configured in Google Cloud Console

Installation
1. Clone repository
   git clone <repo-url>
   cd rank-leaderboard-app

2. Install dependencies
   npm ci

3. Copy environment
   cp .env.example .env
   Edit .env and fill values (MONGODB_URI, COOKIE_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, BASE_URL, etc.)

Development
- Start dev server (auto-restart):
  npm run dev
- App runs on PORT from .env (default 10000). Visit http://localhost:10000

Production
- Build Docker image:
  docker build -t rankboard-app .
- Run container:
  docker run -e MONGODB_URI=... -e COOKIE_SECRET=... -p 10000:10000 rankboard-app

Google OAuth Setup
- In Google Cloud Console, create OAuth credentials.
- Authorized redirect URI: {BASE_URL}/auth/google/callback (example: http://localhost:10000/auth/google/callback)
- Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env

Session & Cookie Notes
- Set COOKIE_SECRET to a long random value.
- SESSION_TTL defines session lifetime in seconds (default 86400).
- In production, ensure NODE_ENV=production and use HTTPS to enable secure cookies.

Port
- The application uses port 10000 by default. Configure PORT in .env if needed.

Security Recommendations
- Use HTTPS (TLS) in production
- Set NODE_ENV=production
- Use strong COOKIE_SECRET and rotate periodically
- Enable additional rate-limiting (not included) for auth and point endpoints

Tests
- Run tests:
  npm test
- Tests use Jest + Supertest. Configure test DB via MONGODB_URI environment variable.

API Endpoints Summary
- GET / -> Home
- GET /login -> Login page
- POST /login -> Local login
- GET /signup -> Signup page
- POST /signup -> Create account
- GET /auth/google -> Google OAuth
- GET /auth/google/callback -> Google callback
- GET /dashboard -> User dashboard (auth required)
- POST /points/increment -> Increment points (auth required)
- GET /leaderboard -> Leaderboard
- GET /api/leaderboard -> JSON API
- GET /host-panel -> Host admin panel (host only)
- POST /host/users/:id/* -> Host actions (role required)

Project Structure
- package.json - NPM scripts and dependencies
- Dockerfile - Multi-stage production image
- .env.example - Example env vars
- src/
  - index.js - App entry point
  - config/passportConfig.js - Passport strategies and role helpers
  - controllers/ - Route handlers
  - models/ - Mongoose models (User, HostReport)
  - routes/ - Express routers
  - middleware/ - Validation and role helpers
  - utils/ - rank calculation, logger, security headers
  - views/ - EJS templates and partials
  - public/ - Static CSS & JS
  - scripts/seedAdmin.js - Create initial admin/host users
  - docs/ - API and security docs
  - tests/ - Jest tests (basic smoke tests)

Troubleshooting
- MongoDB connection errors: Ensure MONGODB_URI is correct and DB is reachable.
- Google OAuth errors: Verify redirect URI and client credentials.
- CSRF errors on forms: Ensure _csrf hidden field present and cookies enabled.
- Session not persisting: Check MongoDB session store connectivity and COOKIE_SECRET.
- Missing environment variables: Use .env.example as reference.

Notes
- This project is production-oriented but may need additional hardening (rate limiting, logging aggregator, monitoring).
- The included tests are minimal smoke tests. Expand for full coverage.

License
- MIT
