const express = require('express');
const projectController = require('../controllers/projectController');
const submissionController = require('../controllers/submissionController');
const taskController = require('../controllers/taskController');
const checkId = require('../middleware/checkId');

const router = express.Router();
router.param('id', checkId);
router.param('userId', checkId);

// Reads an uploaded file into req.body. Only the submissions route uses it.
const readFile = express.raw({ type: 'application/octet-stream', limit: '5mb' });

router.get('/', projectController.list);
router.post('/', projectController.create);
router.get('/:id', projectController.getOne);
router.put('/:id', projectController.update);
router.delete('/:id', projectController.remove);

router.get('/:id/members', projectController.listMembers);
router.post('/:id/members', projectController.addMember);
router.delete('/:id/members/:userId', projectController.removeMember);

router.put('/:id/pin', projectController.pin);
router.delete('/:id/pin', projectController.unpin);
router.get('/:id/workload', projectController.listWorkload);
router.get('/:id/activity', projectController.listActivity);
router.get('/:id/labels', projectController.listLabels);

router.get('/:id/tasks', taskController.list);
router.post('/:id/tasks', taskController.create);

router.get('/:id/submissions', submissionController.listForProject);
router.post('/:id/submissions', readFile, submissionController.create);

module.exports = router;
