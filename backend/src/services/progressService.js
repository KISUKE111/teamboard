const { TaskProgress, User } = require('../models');
const { findTaskForUser } = require('./taskService');
const { getToday } = require('./taskRules');
const { readPercent } = require('./validation');

async function listProgress(user, taskId) {
  await findTaskForUser(user, taskId);
  const entries = await TaskProgress.findAll({
    where: { taskId },
    include: [{ model: User, as: 'member', attributes: ['id', 'name'] }],
    order: [['progressDate', 'DESC']], // newest day first
  });
  return entries.map((entry) => ({
    date: entry.progressDate,
    percent: entry.percent,
    member: entry.member,
  }));
}

// The server chooses the date, so nobody can change an earlier day.
async function setTodayProgress(user, taskId, body) {
  const { task } = await findTaskForUser(user, taskId);
  const percent = readPercent(body.percent);
  const key = { taskId: task.id, progressDate: getToday() };

  const todayEntry = await TaskProgress.findOne({ where: key });
  if (todayEntry) {
    await todayEntry.update({ percent, userId: user.id });
  } else {
    await TaskProgress.create({ ...key, percent, userId: user.id });
  }
  return listProgress(user, taskId);
}

module.exports = { listProgress, setTodayProgress };
