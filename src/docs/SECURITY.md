Security Checklist:

- Passwords hashed with bcrypt (12 rounds).
- Session cookies secured: httpOnly, secure (in production).
- Sessions stored in MongoDB via connect-mongo.
- CSRF protection enabled via csurf for state-changing routes.
- Helmet used for security headers and CSP.
- Input validated using express-validator.
- Regenerate session on login to prevent fixation.
- Rate limiting recommended for /points/increment and auth endpoints.
