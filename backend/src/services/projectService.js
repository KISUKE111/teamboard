const { Op, col, fn } = require('sequelize');
const sequelize = require('../config/database');
const {
  Activity,
  Label,
  PinnedProject,
  Project,
  ProjectMember,
  Task,
  TaskLabel,
  User,
} = require('../models');
const { AppError } = require('../middleware/errors');
const logActivity = require('./logActivity');
const { isAdmin, canManageProject } = require('./permissions');
const { calculateProgress, countByStatus, countWorkload } = require('./taskRules');
const { readText, readDescription, readEmail, readDate, readLimit } = require('./validation');

// Also load the tasks (for the progress and the chart) and the owner's name.
// "separate" loads the tasks with their own query, so LIMIT counts projects and not tasks.
const PROJECT_DETAILS = [
  {
    model: Task,
    as: 'tasks',
    attributes: ['id', 'projectId', 'assigneeId', 'status', 'dueDate'],
    separate: true,
  },
  { model: User, as: 'owner', attributes: ['id', 'name'] },
];

function toProjectResponse(project, isPinned) {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    deadline: project.deadline,
    owner: project.owner,
    createdAt: project.createdAt,
    progress: calculateProgress(project.tasks),
    statusCounts: countByStatus(project.tasks),
    isPinned,
  };
}

function readProjectFields(body) {
  return {
    name: readText(body.name, 'Name', 100),
    description: readDescription(body.description),
    deadline: readDate(body.deadline, 'Deadline'),
  };
}

// Other services use this too: it stops people who are not in the project.
async function findProjectForUser(user, projectId) {
  const project = await Project.findByPk(projectId, { include: PROJECT_DETAILS });
  if (!project) {
    throw new AppError(404, 'Project not found');
  }
  if (!isAdmin(user)) {
    const membership = await ProjectMember.findOne({ where: { projectId, userId: user.id } });
    if (!membership) {
      throw new AppError(403, 'You are not a member of this project');
    }
  }
  return project;
}

async function findProjectToManage(user, projectId) {
  const project = await findProjectForUser(user, projectId);
  if (!canManageProject(user, project)) {
    throw new AppError(403, 'Only the project owner or an admin can do this');
  }
  return project;
}

async function listProjects(user, query) {
  const limit = readLimit(query.limit);
  const { search } = query;
  const where = {};
  if (search) {
    where.name = { [Op.like]: `%${search}%` };
  }
  // An admin sees all projects, other users only their own.
  if (!isAdmin(user)) {
    const memberships = await ProjectMember.findAll({ where: { userId: user.id } });
    where.id = memberships.map((membership) => membership.projectId);
  }
  const pins = await PinnedProject.findAll({ where: { userId: user.id } });
  const pinnedIds = pins.map((pin) => pin.projectId);

  const order = [
    ['deadline', 'ASC'],
    ['id', 'ASC'],
  ];
  if (pinnedIds.length > 0) {
    // MySQL's FIELD gives 0 when the id is not in the list, so pinned projects come first.
    order.unshift([fn('FIELD', col('Project.id'), ...pinnedIds), 'DESC']);
  }
  const projects = await Project.findAll({
    where,
    include: PROJECT_DETAILS,
    order,
    limit,
    subQuery: false,
  });
  return {
    items: projects.map((project) => toProjectResponse(project, pinnedIds.includes(project.id))),
    total: await Project.count({ where }),
  };
}

async function getProject(user, projectId) {
  const project = await findProjectForUser(user, projectId);
  const pin = await PinnedProject.findOne({ where: { userId: user.id, projectId: project.id } });
  return toProjectResponse(project, Boolean(pin));
}

async function createProject(user, body) {
  const fields = readProjectFields(body);
  // A transaction saves both rows or none, so a project always has its owner as a member.
  const newProject = await sequelize.transaction(async (transaction) => {
    const project = await Project.create({ ...fields, ownerId: user.id }, { transaction });
    await ProjectMember.create({ projectId: project.id, userId: user.id }, { transaction });
    return project;
  });
  await logActivity(user, newProject.id, 'created the project');
  return getProject(user, newProject.id);
}

async function updateProject(user, projectId, body) {
  const project = await findProjectToManage(user, projectId);
  await project.update(readProjectFields(body));
  await logActivity(user, project.id, 'edited the project');
  return getProject(user, project.id);
}

async function deleteProject(user, projectId) {
  const project = await findProjectToManage(user, projectId);
  // ON DELETE CASCADE in schema.sql also removes its members, tasks and comments.
  await project.destroy();
}

function toMemberResponse(user, membership) {
  return { id: user.id, name: user.name, email: user.email, joinedAt: membership.joinedAt };
}

async function listMembers(user, projectId) {
  await findProjectForUser(user, projectId);
  const memberships = await ProjectMember.findAll({
    where: { projectId },
    include: [{ model: User, as: 'user' }],
    // The second rule keeps the order stable when two members joined in the same second.
    order: [
      ['joinedAt', 'ASC'],
      ['userId', 'ASC'],
    ],
  });
  return memberships.map((membership) => toMemberResponse(membership.user, membership));
}

async function addMember(user, projectId, body) {
  const project = await findProjectToManage(user, projectId);
  const email = readEmail(body.email);

  const newMember = await User.findOne({ where: { email } });
  if (!newMember) {
    throw new AppError(404, 'No user has this email');
  }
  const ids = { projectId: project.id, userId: newMember.id };
  if (await ProjectMember.findOne({ where: ids })) {
    throw new AppError(409, 'This user is already a member');
  }
  const membership = await ProjectMember.create(ids);
  await logActivity(user, project.id, `added ${newMember.name} to the team`);
  return toMemberResponse(newMember, membership);
}

async function removeMember(user, projectId, memberId) {
  const project = await findProjectToManage(user, projectId);
  if (project.ownerId === Number(memberId)) {
    throw new AppError(400, 'The project owner cannot be removed');
  }
  const membership = await ProjectMember.findOne({
    where: { projectId, userId: memberId },
    include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
  });
  if (!membership) {
    throw new AppError(404, 'This user is not a member of the project');
  }
  // Both changes happen together: unassign the tasks, then remove the member.
  await sequelize.transaction(async (transaction) => {
    await Task.update(
      { assigneeId: null },
      { where: { projectId, assigneeId: memberId }, transaction }
    );
    await membership.destroy({ transaction });
  });
  await logActivity(user, project.id, `removed ${membership.user.name} from the team`);
}

async function pinProject(user, projectId) {
  const project = await findProjectForUser(user, projectId);
  const ids = { userId: user.id, projectId: project.id };
  if (!(await PinnedProject.findOne({ where: ids }))) {
    await PinnedProject.create(ids);
  }
}

async function unpinProject(user, projectId) {
  await PinnedProject.destroy({ where: { userId: user.id, projectId } });
}

// Open and overdue tasks for each member.
async function listWorkload(user, projectId) {
  const project = await findProjectForUser(user, projectId);
  const members = await listMembers(user, projectId);
  return members.map((member) => ({
    member: { id: member.id, name: member.name },
    ...countWorkload(member.id, project.tasks),
  }));
}

async function listActivity(user, projectId) {
  await findProjectForUser(user, projectId);
  const activities = await Activity.findAll({
    where: { projectId },
    include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
    order: [['id', 'DESC']], // newest first
    limit: 50,
  });
  return activities.map(({ id, message, createdAt, user: author }) => ({
    id,
    message,
    createdAt,
    user: author,
  }));
}

// "required" leaves out labels that no task uses any more.
async function listLabels(user, projectId) {
  await findProjectForUser(user, projectId);
  const labels = await Label.findAll({
    where: { projectId },
    include: [{ model: TaskLabel, as: 'taskLabels', required: true }],
    order: [['name', 'ASC']],
  });
  return labels.map(({ id, name }) => ({ id, name }));
}

module.exports = {
  findProjectForUser,
  listProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  listMembers,
  addMember,
  removeMember,
  pinProject,
  unpinProject,
  listWorkload,
  listActivity,
  listLabels,
};
