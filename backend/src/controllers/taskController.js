const taskService = require('../services/taskService');
const sendData = require('./sendData');

// In list and create, req.params.id is the project id. In the others it is the task id.
async function list(req, res) {
  sendData(res, 200, await taskService.listTasks(req.user, req.params.id, req.query));
}

async function listMine(req, res) {
  sendData(res, 200, await taskService.listMyTasks(req.user, req.query));
}

async function create(req, res) {
  sendData(res, 201, await taskService.createTask(req.user, req.params.id, req.body));
}

async function getOne(req, res) {
  sendData(res, 200, await taskService.getTask(req.user, req.params.id));
}

async function update(req, res) {
  sendData(res, 200, await taskService.updateTask(req.user, req.params.id, req.body));
}

async function remove(req, res) {
  await taskService.deleteTask(req.user, req.params.id);
  res.status(204).end();
}

module.exports = { list, listMine, create, getOne, update, remove };
