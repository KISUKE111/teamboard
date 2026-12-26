const { Op } = require('sequelize');
const sequelize = require('../config/database');
const {
  ChecklistItem,
  Label,
  Project,
  ProjectMember,
  Task,
  TaskLabel,
  TaskProgress,
  User,
} = require('../models');
const { AppError } = require('../middleware/errors');
const { findProjectForUser } = require('./projectService');
const logActivity = require('./logActivity');
const { canDeleteTask } = require('./permissions');
const { getLatestPercent, isOverdue, needsUpdate } = require('./taskRules');
const {
  readText,
  readDescription,
  readDate,
  readChoice,
  readLabels,
  readLimit,
  readOptionalId,
} = require('./validation');

const STATUSES = ['todo', 'in_progress', 'done'];
const STATUS_NAMES = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };
const PRIORITIES = ['low', 'medium', 'high'];

const BY_DUE_DATE = [
  ['dueDate', 'ASC'],
  ['id', 'ASC'],
];
const SORT_ORDERS = {
  dueDate: BY_DUE_DATE,
  // MySQL sorts an ENUM by its position in schema.sql, so DESC puts "high" first.
  priority: [['priority', 'DESC'], ...BY_DUE_DATE],
  assignee: [[{ model: User, as: 'assignee' }, 'name', 'ASC'], ...BY_DUE_DATE],
};

// "separate" loads each list with its own query. One big join would repeat rows.
const TASK_DETAILS = [
  { model: Project, as: 'project', attributes: ['id', 'name'] },
  { model: User, as: 'assignee', attributes: ['id', 'name'] },
  { model: User, as: 'creator', attributes: ['id', 'name'] },
  { model: TaskProgress, as: 'progressEntries', separate: true },
  { model: ChecklistItem, as: 'checklistItems', separate: true },
  {
    model: TaskLabel,
    as: 'taskLabels',
    separate: true,
    include: [{ model: Label, as: 'label', attributes: ['id', 'name'] }],
  },
];

function toTaskResponse(task) {
  return {
    id: task.id,
    projectId: task.projectId,
    project: task.project,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
    assignee: task.assignee, // null when nobody is assigned
    creator: task.creator,
    isOverdue: isOverdue(task),
    progress: getLatestPercent(task.progressEntries),
    needsUpdate: needsUpdate(task, task.progressEntries),
    labels: task.taskLabels.map((taskLabel) => taskLabel.label),
    checklist: {
      done: task.checklistItems.filter((item) => item.isDone).length,
      total: task.checklistItems.length,
    },
  };
}

// Checks only the fields that were sent, because PUT may change just one of them.
function readTaskFields(body) {
  const fields = {};
  if (body.title !== undefined) {
    fields.title = readText(body.title, 'Title', 120);
  }
  if (body.description !== undefined) {
    fields.description = readDescription(body.description);
  }
  if (body.status !== undefined) {
    fields.status = readChoice(body.status, 'Status', STATUSES);
  }
  if (body.priority !== undefined) {
    fields.priority = readChoice(body.priority, 'Priority', PRIORITIES);
  }
  if (body.dueDate !== undefined) {
    fields.dueDate = readDate(body.dueDate, 'Due date');
  }
  if (body.assigneeId !== undefined) {
    fields.assigneeId = body.assigneeId;
  }
  return fields;
}

async function checkAssignee(projectId, assigneeId) {
  if (assigneeId === undefined || assigneeId === null) {
    return; // not sent, or unassigned
  }
  const membership =
    Number.isInteger(assigneeId) &&
    (await ProjectMember.findOne({ where: { projectId, userId: assigneeId } }));
  if (!membership) {
    throw new AppError(400, 'The assignee must be a member of the project');
  }
}

// Finds the task and its project, and checks that the user may open them.
async function findTaskForUser(user, taskId) {
  const task = await Task.findByPk(taskId, { include: TASK_DETAILS });
  if (!task) {
    throw new AppError(404, 'Task not found');
  }
  const project = await findProjectForUser(user, task.projectId);
  return { task, project };
}

// Returns the first tasks and how many there are in total.
async function findTasks(where, order, limit) {
  const tasks = await Task.findAll({ where, include: TASK_DETAILS, order, limit, subQuery: false });
  return { items: tasks.map(toTaskResponse), total: await Task.count({ where }) };
}

async function listTasks(user, projectId, query) {
  await findProjectForUser(user, projectId);
  const limit = readLimit(query.limit);
  const sort = readChoice(query.sort || 'dueDate', 'Sort', Object.keys(SORT_ORDERS));
  const assigneeId = readOptionalId(query.assigneeId, 'Assignee');
  const labelId = readOptionalId(query.labelId, 'Label');

  const where = { projectId };
  if (query.status) {
    where.status = readChoice(query.status, 'Status', STATUSES);
  }
  if (query.priority) {
    where.priority = readChoice(query.priority, 'Priority', PRIORITIES);
  }
  if (query.search) {
    where.title = { [Op.like]: `%${query.search}%` };
  }
  if (assigneeId) {
    where.assigneeId = assigneeId;
  }
  if (labelId) {
    const taskLabels = await TaskLabel.findAll({ where: { labelId } });
    where.id = taskLabels.map((taskLabel) => taskLabel.taskId);
  }
  return findTasks(where, SORT_ORDERS[sort], limit);
}

// My unfinished tasks from every project. The oldest due date is first, so overdue tasks lead.
async function listMyTasks(user, query) {
  const where = { assigneeId: user.id, status: { [Op.ne]: 'done' } };
  return findTasks(where, BY_DUE_DATE, readLimit(query.limit));
}

// Replaces all labels of a task. Names that are new in this project are created.
async function saveLabels(task, names) {
  const labelIds = new Set();
  for (const name of names) {
    const key = { projectId: task.projectId, name };
    const label = (await Label.findOne({ where: key })) || (await Label.create(key));
    labelIds.add(label.id);
  }
  await sequelize.transaction(async (transaction) => {
    await TaskLabel.destroy({ where: { taskId: task.id }, transaction });
    const rows = [...labelIds].map((labelId) => ({ taskId: task.id, labelId }));
    await TaskLabel.bulkCreate(rows, { transaction });
  });
}

async function getTask(user, taskId) {
  const { task } = await findTaskForUser(user, taskId);
  return toTaskResponse(task);
}

async function createTask(user, projectId, body) {
  const project = await findProjectForUser(user, projectId);
  // The empty default values make title and due date required here.
  const { title = '', dueDate = '', description, priority, assigneeId, labels = [] } = body;
  const fields = readTaskFields({ title, dueDate, description, priority, assigneeId });
  const labelNames = readLabels(labels);
  await checkAssignee(project.id, fields.assigneeId);

  const task = await Task.create({ ...fields, projectId: project.id, createdBy: user.id });
  await saveLabels(task, labelNames);
  await logActivity(user, project.id, `created the task "${task.title}"`);
  return getTask(user, task.id);
}

async function updateTask(user, taskId, body) {
  const { task } = await findTaskForUser(user, taskId);
  const { status, ...otherFields } = readTaskFields(body);
  const labelNames = body.labels === undefined ? null : readLabels(body.labels);
  await checkAssignee(task.projectId, otherFields.assigneeId);

  if (status && status !== task.status) {
    await task.update({ status });
    await logActivity(user, task.projectId, `moved "${task.title}" to ${STATUS_NAMES[status]}`);
  }
  if (Object.keys(otherFields).length > 0 || labelNames) {
    await task.update(otherFields);
    await logActivity(user, task.projectId, `edited the task "${task.title}"`);
  }
  if (labelNames) {
    await saveLabels(task, labelNames);
  }
  return getTask(user, taskId); // read again to get the new assignee's name
}

async function deleteTask(user, taskId) {
  const { task, project } = await findTaskForUser(user, taskId);
  if (!canDeleteTask(user, task, project)) {
    throw new AppError(403, 'Only the task creator, the project owner or an admin can do this');
  }
  await task.destroy();
  await logActivity(user, project.id, `deleted the task "${task.title}"`);
}

module.exports = {
  findTaskForUser,
  listTasks,
  listMyTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
};
