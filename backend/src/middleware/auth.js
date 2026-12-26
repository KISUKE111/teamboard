const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { AppError } = require('./errors');

const BLOCKED_CODE = 40302;

function readToken(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'Please log in');
  }
  try {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Your login has expired, please log in again');
  }
}

// Runs before every protected route and puts the logged-in user in req.user.
async function requireAuth(req, res, next) {
  const { id } = readToken(req);

  // We read the user from the database every time, so blocking works at once.
  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError(401, 'Please log in');
  }
  if (user.status === 'blocked') {
    throw new AppError(403, 'Your account is blocked', BLOCKED_CODE);
  }
  req.user = user;
  next();
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    throw new AppError(403, 'Only an admin can do this');
  }
  next();
}

module.exports = { requireAuth, requireAdmin, BLOCKED_CODE };
