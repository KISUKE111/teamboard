const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { AppError } = require('../middleware/errors');
const { BLOCKED_CODE } = require('../middleware/auth');
const { readText, readEmail, readPassword } = require('./validation');

const HASH_ROUNDS = 10; // higher is slower, for us and for an attacker

// The user data we may send to the browser. The password hash is never included.
function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
  };
}

async function register(body) {
  const name = readText(body.name, 'Name', 50);
  const email = readEmail(body.email);
  const password = readPassword(body.password);

  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new AppError(409, 'This email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
  // We set the role ourselves, so nobody can register as admin.
  const user = await User.create({ name, email, password: passwordHash, role: 'user' });
  return toPublicUser(user);
}

async function login(body) {
  const email = readEmail(body.email);
  if (typeof body.password !== 'string' || !body.password) {
    throw new AppError(400, 'Password is required');
  }

  const user = await User.findOne({ where: { email } });
  const isCorrect = user && (await bcrypt.compare(body.password, user.password));
  // The same message for both cases, so nobody can test which emails exist.
  if (!isCorrect) {
    throw new AppError(401, 'Email or password is wrong');
  }
  if (user.status === 'blocked') {
    throw new AppError(403, 'Your account is blocked', BLOCKED_CODE);
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '2h' });
  return { token, user: toPublicUser(user) };
}

// Changes the name, and the password only when a new one was sent.
async function updateProfile(user, body) {
  const fields = { name: readText(body.name, 'Name', 50) };

  if (body.newPassword) {
    const newPassword = readPassword(body.newPassword);
    const isCorrect = await bcrypt.compare(String(body.currentPassword), user.password);
    // 400 and not 401, because the login itself is still valid.
    if (!isCorrect) {
      throw new AppError(400, 'Your current password is wrong');
    }
    fields.password = await bcrypt.hash(newPassword, HASH_ROUNDS);
  }
  await user.update(fields);
  return toPublicUser(user);
}

module.exports = { register, login, updateProfile, toPublicUser };
