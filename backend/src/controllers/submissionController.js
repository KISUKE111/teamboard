const submissionService = require('../services/submissionService');
const sendData = require('./sendData');

async function listForProject(req, res) {
  const submissions = await submissionService.listProjectSubmissions(
    req.user,
    req.params.id,
    req.query
  );
  sendData(res, 200, submissions);
}

async function listAll(req, res) {
  sendData(res, 200, await submissionService.listAllSubmissions());
}

// Here req.body is the file itself, not JSON. The file name comes in a header.
async function create(req, res) {
  const submission = await submissionService.createSubmission(req.user, req.params.id, {
    encodedName: req.headers['x-file-name'],
    content: req.body,
    query: req.query, // taskId and originalId, both optional
  });
  sendData(res, 201, submission);
}

// "attachment" tells the browser to save the file and not open it on our site.
async function download(req, res) {
  const { fileName, content } = await submissionService.getFile(req.user, req.params.id);
  res.attachment(fileName).send(content);
}

async function confirm(req, res) {
  sendData(res, 200, await submissionService.confirmSubmission(req.user, req.params.id));
}

async function reject(req, res) {
  sendData(res, 200, await submissionService.rejectSubmission(req.user, req.params.id, req.body));
}

async function remove(req, res) {
  await submissionService.deleteSubmission(req.user, req.params.id);
  res.status(204).end();
}

module.exports = { listForProject, listAll, create, download, confirm, reject, remove };
