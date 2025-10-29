module.exports.ensureAuthenticated = function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  if (req.accepts('html')) {
    req.session.errors = [{ msg: 'Authentication required' }];
    return res.redirect('/login');
  }
  return res.status(401).json({ error: 'Authentication required' });
};

module.exports.ensureRole = function ensureRole(rolesArray) {
  return (req, res, next) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
      if (req.accepts('html')) {
        req.session.errors = [{ msg: 'Authentication required' }];
        return res.redirect('/login');
      }
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!rolesArray.includes(req.user.role)) {
      if (req.accepts('html')) {
        req.session.errors = [{ msg: 'Forbidden' }];
        return res.status(403).render('error', { message: 'Forbidden', error: {} });
      }
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  };
};
