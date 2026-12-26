const express = require('express');
const submissionController = require('../controllers/submissionController');
const checkId = require('../middleware/checkId');

const router = express.Router();
router.param('id', checkId);

router.get('/:id/file', submissionController.download);

module.exports = router;
