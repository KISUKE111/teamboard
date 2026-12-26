const { Op } = require('sequelize');
const { ProjectMember, Task } = require('../models');
const { getToday } = require('./taskRules');

// The numbers at the top of the projects page, only for the logged-in user.
async function getDashboard(user) {
  const myTasks = await Task.count({ where: { assigneeId: user.id } });
  // The same rule as isOverdue in taskRules.js, but counted by MySQL.
  const overdue = await Task.count({
    where: {
      assigneeId: user.id,
      status: { [Op.ne]: 'done' },
      dueDate: { [Op.lt]: getToday() },
    },
  });
  const projects = await ProjectMember.count({ where: { userId: user.id } });
  return { myTasks, overdue, projects };
}

module.exports = { getDashboard };
