const express = require('express');
const commentController = require('../controllers/commentController');
const checkId = require('../middleware/checkId');

const router = express.Router();
router.param('id', checkId);

router.put('/:id', commentController.update);
router.delete('/:id', commentController.remove);

module.exports = router;
