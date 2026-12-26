const { Project, Submission, Task, User } = require('../models');
const { AppError } = require('../middleware/errors');
const { findProjectForUser } = require('./projectService');
const logActivity = require('./logActivity');
const { readText, readOptionalId } = require('./validation');

// Lists do not need the file itself, so "content" is left out to keep them fast.
const LIST_OPTIONS = {
  attributes: { exclude: ['content'] },
  include: [
    { model: User, as: 'member', attributes: ['id', 'name'] },
    { model: Project, as: 'project', attributes: ['id', 'name'] },
    { model: Task, as: 'task', attributes: ['id', 'title'] },
  ],
  order: [['id', 'DESC']], // newest first
};

function toSubmissionResponse(submission) {
  return {
    id: submission.id,
    fileName: submission.fileName,
    status: submission.status,
    rejectReason: submission.rejectReason,
    version: submission.version,
    originalId: submission.originalId, // null for the first version
    createdAt: submission.createdAt,
    member: submission.member,
    project: submission.project,
    task: submission.task, // null when the file is for the whole project
  };
}

async function findSubmission(submissionId, options) {
  const submission = await Submission.findByPk(submissionId, options);
  if (!submission) {
    throw new AppError(404, 'Submission not found');
  }
  return submission;
}

async function getSubmission(submissionId) {
  const { attributes, include } = LIST_OPTIONS;
  return toSubmissionResponse(await findSubmission(submissionId, { attributes, include }));
}

async function listProjectSubmissions(user, projectId, query) {
  await findProjectForUser(user, projectId);
  const where = { projectId };
  const taskId = readOptionalId(query.taskId, 'Task');
  if (taskId) {
    where.taskId = taskId;
  }
  const submissions = await Submission.findAll({ ...LIST_OPTIONS, where });
  return submissions.map(toSubmissionResponse);
}

// Only the admin route uses this, so it needs no project check.
async function listAllSubmissions() {
  const submissions = await Submission.findAll(LIST_OPTIONS);
  return submissions.map(toSubmissionResponse);
}

// The browser encodes the name, because a header cannot hold letters like é or 文.
function readFileName(encodedName = '') {
  try {
    return readText(decodeURIComponent(encodedName), 'File name', 255);
  } catch (error) {
    throw error instanceof AppError ? error : new AppError(400, 'File name is not valid');
  }
}

async function checkTask(projectId, taskId) {
  if (taskId && !(await Task.findOne({ where: { id: taskId, projectId } }))) {
    throw new AppError(400, 'The task must be in the same project');
  }
}

// A new version keeps the task of the first version and gets the next number.
async function readVersionFields(user, projectId, originalId) {
  const original = await findSubmission(originalId, { attributes: { exclude: ['content'] } });
  if (original.projectId !== projectId || original.originalId !== null) {
    throw new AppError(400, 'This is not the first version of a file in this project');
  }
  if (original.userId !== user.id) {
    throw new AppError(403, 'Only the member who submitted the file can add a new version');
  }
  const laterVersions = await Submission.count({ where: { originalId } });
  return { originalId, taskId: original.taskId, version: laterVersions + 2 };
}

async function createSubmission(user, projectId, { encodedName, content, query }) {
  const project = await findProjectForUser(user, projectId);
  const fileName = readFileName(encodedName);
  const taskId = readOptionalId(query.taskId, 'Task');
  const originalId = readOptionalId(query.originalId, 'Original file');
  if (!Buffer.isBuffer(content) || content.length === 0) {
    throw new AppError(400, 'The file is empty or missing');
  }
  await checkTask(project.id, taskId);
  const versionFields = originalId
    ? await readVersionFields(user, project.id, originalId)
    : { taskId };

  const submission = await Submission.create({
    ...versionFields,
    projectId: project.id,
    userId: user.id,
    fileName,
    content,
  });
  await logActivity(user, project.id, `submitted "${fileName}" (version ${submission.version})`);
  return getSubmission(submission.id);
}

async function getFile(user, submissionId) {
  const submission = await findSubmission(submissionId);
  await findProjectForUser(user, submission.projectId);
  return { fileName: submission.fileName, content: submission.content };
}

// Saves the admin's decision. After a rejection the member submits a new version.
async function checkSubmission(user, submissionId, fields) {
  const submission = await findSubmission(submissionId, { attributes: { exclude: ['content'] } });
  if (submission.status !== 'submitted') {
    throw new AppError(409, 'This file was already checked');
  }
  await submission.update(fields);
  const message = `${fields.status} "${submission.fileName}" (version ${submission.version})`;
  await logActivity(user, submission.projectId, message);
  return getSubmission(submissionId);
}

function confirmSubmission(user, submissionId) {
  return checkSubmission(user, submissionId, { status: 'confirmed' });
}

async function rejectSubmission(user, submissionId, body) {
  const rejectReason = readText(body.reason, 'Reason', 300);
  return checkSubmission(user, submissionId, { status: 'rejected', rejectReason });
}

// Deletes a file with all its versions. We delete the first version,
// and ON DELETE CASCADE in schema.sql removes the versions that point to it.
async function deleteSubmission(user, submissionId) {
  const submission = await findSubmission(submissionId, { attributes: { exclude: ['content'] } });
  await Submission.destroy({ where: { id: submission.originalId ?? submission.id } });
  await logActivity(user, submission.projectId, `deleted the file "${submission.fileName}"`);
}

module.exports = {
  listProjectSubmissions,
  listAllSubmissions,
  createSubmission,
  getFile,
  confirmSubmission,
  rejectSubmission,
  deleteSubmission,
};
