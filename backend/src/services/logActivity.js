const { Activity } = require('../models');

// Adds one line to the project history. The user's name is not part of the message,
// because we read it from the users table when we show the history.
async function logActivity(user, projectId, message) {
  await Activity.create({ projectId, userId: user.id, message });
}

module.exports = logActivity;
