const checklistService = require('../services/checklistService');
const sendData = require('./sendData');

// In list and create, req.params.id is the task id. Below it is the checklist item id.
async function list(req, res) {
  sendData(res, 200, await checklistService.listItems(req.user, req.params.id));
}

async function create(req, res) {
  sendData(res, 201, await checklistService.createItem(req.user, req.params.id, req.body));
}

async function update(req, res) {
  sendData(res, 200, await checklistService.updateItem(req.user, req.params.id, req.body));
}

async function remove(req, res) {
  await checklistService.deleteItem(req.user, req.params.id);
  res.status(204).end();
}

module.exports = { list, create, update, remove };
