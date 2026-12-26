const dashboardService = require('../services/dashboardService');
const sendData = require('./sendData');

async function getDashboard(req, res) {
  sendData(res, 200, await dashboardService.getDashboard(req.user));
}

module.exports = { getDashboard };
