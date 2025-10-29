const express = require('express');
const http = require('http');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const helmet = require('helmet');
const csurf = require('csurf');
const cookieParser = require('cookie-parser');
const methodOverride = require('method-override');
const dotenv = require('dotenv');
const morgan = require('morgan');

dotenv.config();

const {
  applySecurityHeaders
} = require('./utils/securityHeaders');
const logger = require('./utils/logger');

// Validate required env
const REQUIRED = ['MONGODB_URI', 'COOKIE_SECRET', 'SESSION_TTL', 'PORT', 'BASE_URL'];
for (const key of REQUIRED) {
  if (!process.env[key]) {
    console.error(`Missing required env var: ${key}. See .env.example`);
  }
}

const MONGODB_URI = process.env.MONGODB_URI;
const COOKIE_SECRET = process.env.COOKIE_SECRET;
const SESSION_TTL = Number(process.env.SESSION_TTL) || 86400;
const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = Number(process.env.PORT) || 10000;

const app = express();

// Connect to MongoDB
mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => {
    logger.log('info', 'Connected to MongoDB');
  })
  .catch((err) => {
    logger.log('error', 'MongoDB connection error', { error: err });
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// View engine & static
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use('/public', express.static(path.join(__dirname, 'public')));

// Security
applySecurityHeaders(app);

// Logging
if (NODE_ENV === 'development') {
  app.use(morgan('dev', { stream: logger.stream }));
} else {
  app.use(morgan('combined', { stream: logger.stream }));
}

// Body parsing
app.use(express.json());
app.use(express.urlencoded({
  extended: true
}));
app.use(cookieParser(COOKIE_SECRET));

// Sessions
app.use(session({
  name: 'sid',
  secret: COOKIE_SECRET,
  store: MongoStore.create({
    mongoUrl: MONGODB_URI,
    ttl: SESSION_TTL
  }),
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: NODE_ENV === 'production',
    httpOnly: true,
    maxAge: SESSION_TTL * 1000
  }
}));

// Method override
app.use(methodOverride('_method'));

// Passport
require('./config/passportConfig')(passport);
app.use(passport.initialize());
app.use(passport.session());

// CSRF - apply after session
app.use(csurf());

// Local flash-like messages via res.locals
app.use((req, res, next) => {
  res.locals.csrfToken = req.csrfToken();
  res.locals.currentUser = req.user || null;
  res.locals.errors = req.session.errors || [];
  res.locals.success = req.session.success || [];
  delete req.session.errors;
  delete req.session.success;
  next();
});

// Routes
const authRoutes = require('./routes/authRoutes');
const indexRoutes = require('./routes/indexRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const hostRoutes = require('./routes/hostRoutes');

app.use('/', indexRoutes);
app.use('/', authRoutes);
app.use('/', leaderboardRoutes);
app.use('/', dashboardRoutes);
app.use('/', hostRoutes);

// Basic error handler
app.use((err, req, res, next) => {
  if (err && err.code === 'EBADCSRFTOKEN') {
    res.status(403);
    return res.send('Form tampered with (CSRF token invalid).');
  }
  logger.log('error', 'Unhandled error', { error: err });
  const status = err.status || 500;
  res.status(status);
  if (req.accepts('html')) {
    res.render('error', {
      message: err.message || 'Internal Server Error',
      error: NODE_ENV === 'development' ? err : {}
    });
  } else {
    res.json({
      error: err.message || 'Internal Server Error'
    });
  }
});

// Start server
const server = http.createServer(app);
server.listen(PORT, () => {
  logger.log('info', `Server listening on port ${PORT}`);
  console.log(`Server listening on port ${PORT}`);
});

module.exports = app;
