// Every successful answer has the same shape.
function sendData(res, status, data) {
  res.status(status).json({ code: 0, message: 'ok', data });
}

module.exports = sendData;
