const adminService = require('../services/adminService');
const sendData = require('./sendData');

async function listUsers(req, res) {
  sendData(res, 200, await adminService.listUsers(req.query.search));
}

async function setUserStatus(req, res) {
  sendData(res, 200, await adminService.setUserStatus(req.params.id, req.body));
}

async function makeAdmin(req, res) {
  sendData(res, 200, await adminService.makeAdmin(req.params.id));
}

module.exports = { listUsers, setUserStatus, makeAdmin };
