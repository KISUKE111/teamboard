const progressService = require('../services/progressService');
const sendData = require('./sendData');

async function list(req, res) {
  sendData(res, 200, await progressService.listProgress(req.user, req.params.id));
}

async function setToday(req, res) {
  sendData(res, 200, await progressService.setTodayProgress(req.user, req.params.id, req.body));
}

module.exports = { list, setToday };
