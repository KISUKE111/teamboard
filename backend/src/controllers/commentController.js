const commentService = require('../services/commentService');
const sendData = require('./sendData');

// In list and create, req.params.id is the task id. Below it is the comment id.
async function list(req, res) {
  sendData(res, 200, await commentService.listComments(req.user, req.params.id));
}

async function create(req, res) {
  sendData(res, 201, await commentService.createComment(req.user, req.params.id, req.body));
}

async function update(req, res) {
  sendData(res, 200, await commentService.updateComment(req.user, req.params.id, req.body));
}

async function remove(req, res) {
  await commentService.deleteComment(req.user, req.params.id);
  res.status(204).end();
}

module.exports = { list, create, update, remove };
