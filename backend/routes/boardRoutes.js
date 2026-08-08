const express = require('express');
const router = express.Router();
const { getBoards, createBoard, deleteBoard } = require('../controllers/boardController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All board routes require auth

router.route('/').get(getBoards).post(createBoard);
router.route('/:boardId').delete(deleteBoard);

module.exports = router;
