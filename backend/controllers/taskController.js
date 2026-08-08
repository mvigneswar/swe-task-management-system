const Task = require('../models/Task');
const Board = require('../models/Board');

// Helper: verify user has access to the board
const verifyBoardAccess = async (boardId, userId) => {
  const board = await Board.findById(boardId);
  if (!board) return null;
  const hasAccess =
    board.owner.toString() === userId.toString() ||
    board.members.some((m) => m.toString() === userId.toString());
  return hasAccess ? board : null;
};

// @desc    Get all tasks for a board
// @route   GET /api/tasks/:boardId
// @access  Private
const getTasksByBoard = async (req, res) => {
  try {
    const board = await verifyBoardAccess(req.params.boardId, req.user._id);
    if (!board) {
      return res.status(403).json({ message: 'Access denied or board not found' });
    }

    const tasks = await Task.find({ boardId: req.params.boardId })
      .populate('assignedTo', 'name email')
      .sort({ status: 1, order: 1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, boardId, assignedTo } = req.body;

    if (!title || !boardId) {
      return res.status(400).json({ message: 'Title and boardId are required' });
    }

    const board = await verifyBoardAccess(boardId, req.user._id);
    if (!board) {
      return res.status(403).json({ message: 'Access denied or board not found' });
    }

    // Set order to the end of the status column
    const lastTask = await Task.findOne({ boardId, status: status || 'Todo' })
      .sort({ order: -1 })
      .limit(1);
    const order = lastTask ? lastTask.order + 1 : 0;

    const task = await Task.create({
      title,
      description: description || '',
      status: status || 'Todo',
      priority: priority || 'Medium',
      boardId,
      assignedTo: assignedTo || null,
      order,
    });

    const populated = await task.populate('assignedTo', 'name email');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a task (status, priority, order, title, description, assignedTo)
// @route   PUT /api/tasks/:taskId
// @access  Private
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const board = await verifyBoardAccess(task.boardId, req.user._id);
    if (!board) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const allowedFields = ['title', 'description', 'status', 'priority', 'order', 'assignedTo'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    await task.save();
    const populated = await task.populate('assignedTo', 'name email');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:taskId
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const board = await verifyBoardAccess(task.boardId, req.user._id);
    if (!board) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted', taskId: req.params.taskId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTasksByBoard, createTask, updateTask, deleteTask };
