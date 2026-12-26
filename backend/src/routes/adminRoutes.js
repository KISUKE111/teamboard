const express = require('express');
const adminController = require('../controllers/adminController');
const submissionController = require('../controllers/submissionController');
const checkId = require('../middleware/checkId');

const router = express.Router();
router.param('id', checkId);

router.get('/users', adminController.listUsers);
router.put('/users/:id/status', adminController.setUserStatus);
router.put('/users/:id/make-admin', adminController.makeAdmin);

router.get('/submissions', submissionController.listAll);
router.put('/submissions/:id/confirm', submissionController.confirm);
router.put('/submissions/:id/reject', submissionController.reject);
router.delete('/submissions/:id', submissionController.remove);

module.exports = router;
