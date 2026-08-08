const express = require('express');
const router = express.Router();
const { getTasksByBoard, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All task routes require auth

router.get('/:boardId', getTasksByBoard);
router.post('/', createTask);
router.route('/:taskId').put(updateTask).delete(deleteTask);

module.exports = router;
