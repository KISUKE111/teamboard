const authService = require('../services/authService');
const sendData = require('./sendData');

async function register(req, res) {
  sendData(res, 201, await authService.register(req.body));
}

async function login(req, res) {
  sendData(res, 200, await authService.login(req.body));
}

// A JWT is not stored on the server, so there is nothing to delete here.
// The frontend deletes its copy of the token.
function logout(req, res) {
  sendData(res, 200, null);
}

async function updateProfile(req, res) {
  sendData(res, 200, await authService.updateProfile(req.user, req.body));
}

module.exports = { register, login, logout, updateProfile };
