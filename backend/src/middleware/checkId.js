const { AppError } = require('./errors');

// Express calls this for ids in the address, for example 5 in /tasks/5.
function checkId(req, res, next, id) {
  if (!/^[1-9]\d*$/.test(id)) {
    throw new AppError(400, 'The id must be a positive number');
  }
  next();
}

module.exports = checkId;
