// An error we expect, with the HTTP status to send. Example: new AppError(404, 'Task not found')
// The code follows our API contract: status 404 becomes code 40401.
class AppError extends Error {
  constructor(status, message, code = status * 100 + 1) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function handleNotFound(req, res, next) {
  next(new AppError(404, 'This address does not exist'));
}

// Express knows this is the error handler because it has four parameters.
function handleErrors(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ code: error.code, message: error.message, data: null });
  }
  // Two requests at the same moment can both pass our check. MySQL then refuses the second one.
  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ code: 40901, message: 'This already exists', data: null });
  }
  if (error.type === 'entity.too.large') {
    const message = 'This is too large. A file can have at most 5 MB';
    return res.status(400).json({ code: 40001, message, data: null });
  }
  // express.json() could not read the request body.
  if (error.type?.startsWith('entity.')) {
    return res.status(400).json({ code: 40001, message: 'The request body is not valid', data: null });
  }
  // Unknown error: log the details for us, but do not show them to the user.
  console.error(error);
  return res.status(500).json({ code: 50001, message: 'Server error', data: null });
}

module.exports = { AppError, handleNotFound, handleErrors };
