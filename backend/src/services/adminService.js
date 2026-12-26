const { Op } = require('sequelize');
const { Project, Task, User } = require('../models');
const { AppError } = require('../middleware/errors');
const { toPublicUser } = require('./authService');
const { readChoice } = require('./validation');

async function listUsers(search) {
  const where = {};
  if (search) {
    const text = `%${search}%`;
    where[Op.or] = [{ name: { [Op.like]: text } }, { email: { [Op.like]: text } }];
  }
  const users = await User.findAll({ where, order: [['name', 'ASC']] });
  // The totals count the whole system, not only the search result.
  const totals = {
    users: await User.count(),
    projects: await Project.count(),
    tasks: await Task.count(),
  };
  return { users: users.map(toPublicUser), totals };
}

async function findUser(userId) {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new AppError(404, 'User not found');
  }
  return user;
}

async function setUserStatus(userId, body) {
  const status = readChoice(body.status, 'Status', ['active', 'blocked']);
  const user = await findUser(userId);
  // This also stops admins from blocking themselves.
  if (status === 'blocked' && user.role === 'admin') {
    throw new AppError(403, 'An admin cannot be blocked');
  }
  await user.update({ status });
  return toPublicUser(user);
}

async function makeAdmin(userId) {
  const user = await findUser(userId);
  if (user.status === 'blocked') {
    throw new AppError(400, 'Unblock this user first');
  }
  await user.update({ role: 'admin' });
  return toPublicUser(user);
}

module.exports = { listUsers, setUserStatus, makeAdmin };
