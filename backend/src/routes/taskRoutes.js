const express = require('express');
const taskController = require('../controllers/taskController');
const checklistController = require('../controllers/checklistController');
const commentController = require('../controllers/commentController');
const progressController = require('../controllers/progressController');
const checkId = require('../middleware/checkId');

const router = express.Router();
router.param('id', checkId);

router.get('/:id', taskController.getOne);
router.put('/:id', taskController.update);
router.delete('/:id', taskController.remove);

router.get('/:id/comments', commentController.list);
router.post('/:id/comments', commentController.create);

router.get('/:id/checklist', checklistController.list);
router.post('/:id/checklist', checklistController.create);

router.get('/:id/progress', progressController.list);
router.put('/:id/progress', progressController.setToday);

module.exports = router;
