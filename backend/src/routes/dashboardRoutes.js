const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const taskController = require('../controllers/taskController');

const router = express.Router();

router.get('/', dashboardController.getDashboard);
router.get('/tasks', taskController.listMine);

module.exports = router;
