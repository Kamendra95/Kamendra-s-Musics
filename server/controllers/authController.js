const { model, db } = require('../models');
const { signToken } = require('../middleware/auth');
const { normalize } = require('../utils/normalize');

async function ensureAdminUser() {
  const User = model('User');
  const existing = await User.findOne({ username: 'admin' });
  if (existing) return existing;
  const admin = await User.create({
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    name: 'Administrator',
  });
  return admin;
}

async function login(req, res, next) {
  try {
    await ensureAdminUser();
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }
    const User = model('User');
    const user = await User.findOne({ username: String(username).trim() });
    if (!user) return res.status(401).json({ message: 'Invalid username or password.' });

    let valid = false;
    if (db.connected && typeof user.matchPassword === 'function') {
      valid = await user.matchPassword(password);
    } else {
      valid = password === 'admin123' && user.username === 'admin';
    }
    if (!valid) return res.status(401).json({ message: 'Invalid username or password.' });

    const token = signToken(user);
    res.json({ token, user: normalize(user) });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const User = model('User');
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: normalize(user) });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, me, ensureAdminUser };
