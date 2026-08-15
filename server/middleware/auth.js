const jwt = require('jsonwebtoken');

function signToken(user) {
  return jwt.sign(
    { id: String(user._id || user.id), username: user.username, role: user.role || 'admin' },
    process.env.JWT_SECRET || 'kamendra-songs-secret-key',
    { expiresIn: '7d' }
  );
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kamendra-songs-secret-key');
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ message: 'Not authorized, token invalid or expired' });
  }
}

module.exports = { requireAuth, signToken };
