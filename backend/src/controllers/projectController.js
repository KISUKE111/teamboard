const projectService = require('../services/projectService');
const sendData = require('./sendData');

async function list(req, res) {
  sendData(res, 200, await projectService.listProjects(req.user, req.query));
}

async function create(req, res) {
  sendData(res, 201, await projectService.createProject(req.user, req.body));
}

async function getOne(req, res) {
  sendData(res, 200, await projectService.getProject(req.user, req.params.id));
}

async function update(req, res) {
  sendData(res, 200, await projectService.updateProject(req.user, req.params.id, req.body));
}

async function remove(req, res) {
  await projectService.deleteProject(req.user, req.params.id);
  res.status(204).end();
}

async function listMembers(req, res) {
  sendData(res, 200, await projectService.listMembers(req.user, req.params.id));
}

async function addMember(req, res) {
  sendData(res, 201, await projectService.addMember(req.user, req.params.id, req.body));
}

async function removeMember(req, res) {
  await projectService.removeMember(req.user, req.params.id, req.params.userId);
  res.status(204).end();
}

async function pin(req, res) {
  await projectService.pinProject(req.user, req.params.id);
  res.status(204).end();
}

async function unpin(req, res) {
  await projectService.unpinProject(req.user, req.params.id);
  res.status(204).end();
}

async function listWorkload(req, res) {
  sendData(res, 200, await projectService.listWorkload(req.user, req.params.id));
}

async function listActivity(req, res) {
  sendData(res, 200, await projectService.listActivity(req.user, req.params.id));
}

async function listLabels(req, res) {
  sendData(res, 200, await projectService.listLabels(req.user, req.params.id));
}

module.exports = {
  list,
  create,
  getOne,
  update,
  remove,
  listMembers,
  addMember,
  removeMember,
  pin,
  unpin,
  listWorkload,
  listActivity,
  listLabels,
};
