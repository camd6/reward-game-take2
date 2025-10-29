const helmet = require('helmet');

function applySecurityHeaders(app) {
  const NODE_ENV = process.env.NODE_ENV || 'development';
  app.use(helmet());
  // Content Security Policy
  app.use(
    helmet.contentSecurityPolicy({
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://www.gstatic.com', 'https://apis.google.com'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https://picsum.photos', 'https://lh3.googleusercontent.com', 'https://avatars.githubusercontent.com'],
        connectSrc: ["'self'"],
        frameSrc: ["'self'", 'https://accounts.google.com'],
        objectSrc: ["'none'"]
      }
    })
  );
  if (NODE_ENV === 'production') {
    app.use(helmet.hsts({ maxAge: 31536000 }));
  }
}

module.exports = {
  applySecurityHeaders
};
