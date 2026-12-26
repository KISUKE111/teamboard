const express = require('express');
const checklistController = require('../controllers/checklistController');
const checkId = require('../middleware/checkId');

const router = express.Router();
router.param('id', checkId);

router.put('/:id', checklistController.update);
router.delete('/:id', checklistController.remove);

module.exports = router;
