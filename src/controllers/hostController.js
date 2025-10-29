const User = require('../models/User');
const HostReport = require('../models/HostReport');

exports.hostPanel = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const skip = (page - 1) * limit;
    const users = await User.find().sort({ createdAt: -1 }).skip(skip).limit(limit).select('googleId username email photo points dailyStreak role rank').exec();
    const total = await User.countDocuments();
    res.render('host-panel', {
      title: 'Host Panel',
      users,
      pagination: { page, limit, total }
    });
  } catch (err) {
    next(err);
  }
};

exports.editUser = async (req, res, next) => {
  try {
    const {
      username, email, photo, points, dailyStreak, role
    } = req.body;
    const id = req.params.id;
    const user = await User.findById(id).exec();
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (username) user.username = username;
    if (email) user.email = email;
    if (photo) user.photo = photo;
    if (typeof points !== 'undefined') user.points = Math.max(0, Number(points));
    if (typeof dailyStreak !== 'undefined') user.dailyStreak = Math.max(0, Number(dailyStreak));
    if (role) user.role = role;
    await user.save();
    if (req.accepts('html')) {
      req.session.success = [{ msg: 'User updated' }];
      return res.redirect('/host-panel');
    }
    return res.json({ success: true, user });
  } catch (err) {
    return next(err);
  }
};

exports.promoteUser = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { role } = req.body;
    if (!['user', 'admin', 'host'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
    const user = await User.findById(id).exec();
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.role = role;
    await user.save();
    if (req.accepts('html')) {
      req.session.success = [{ msg: 'Role updated' }];
      return res.redirect('/host-panel');
    }
    return res.json({ success: true, role: user.role });
  } catch (err) {
    return next(err);
  }
};

exports.changePoints = async (req, res, next) => {
  try {
    const id = req.params.id;
    const delta = Number(req.body.delta || 0);
    const reason = req.body.reason || '';
    if (!Number.isInteger(delta)) return res.status(400).json({ error: 'Invalid delta' });
    const user = await User.findById(id).exec();
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.points = Math.max(0, (user.points || 0) + delta);
    await user.save();
    // Log HostReport entry for audit
    const report = new HostReport({
      reporterId: req.user._id,
      reportedUserId: user._id,
      evidenceUrl: '',
      notes: `Points adjusted by ${delta}. Reason: ${reason}`,
      status: 'under_review'
    });
    await report.save();
    if (req.accepts('html')) {
      req.session.success = [{ msg: 'Points adjusted' }];
      return res.redirect('/host-panel');
    }
    return res.json({ success: true, points: user.points });
  } catch (err) {
    return next(err);
  }
};

exports.reportCheater = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { evidenceUrl, notes } = req.body;
    const user = await User.findById(id).exec();
    if (!user) return res.status(404).json({ error: 'User not found' });
    const report = new HostReport({
      reporterId: req.user._id,
      reportedUserId: user._id,
      evidenceUrl: evidenceUrl || '',
      notes: notes || '',
      status: 'open'
    });
    await report.save();
    if (req.accepts('html')) {
      req.session.success = [{ msg: 'Report submitted' }];
      return res.redirect('/host-panel');
    }
    return res.json({ success: true, report });
  } catch (err) {
    return next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const id = req.params.id;
    const user = await User.findByIdAndDelete(id).exec();
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (req.accepts('html')) {
      req.session.success = [{ msg: 'User deleted' }];
      return res.redirect('/host-panel');
    }
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
};
