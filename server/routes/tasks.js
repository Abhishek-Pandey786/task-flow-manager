const express = require('express');
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const protect = require('../middleware/auth');

const router = express.Router();

// All routes below are protected
router.use(protect);

// @route   GET /api/tasks
// @desc    Get all tasks for the authenticated user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch tasks' });
  }
});

// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('stage')
      .optional()
      .isIn(['todo', 'in-progress', 'done'])
      .withMessage('Invalid stage'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    try {
      const { title, description, stage } = req.body;

      const task = await Task.create({
        title,
        description: description || '',
        stage: stage || 'todo',
        user: req.user._id,
      });

      res.status(201).json({ success: true, task });
    } catch (error) {
      console.error('Create task error:', error);
      res
        .status(500)
        .json({ success: false, message: 'Failed to create task' });
    }
  }
);

// @route   PUT /api/tasks/:id
// @desc    Update a task
// @access  Private
router.put(
  '/:id',
  [
    body('title')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Title cannot be empty'),
    body('stage')
      .optional()
      .isIn(['todo', 'in-progress', 'done'])
      .withMessage('Invalid stage'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
      });
    }

    try {
      let task = await Task.findById(req.params.id);

      if (!task) {
        return res
          .status(404)
          .json({ success: false, message: 'Task not found' });
      }

      // Ensure user owns this task
      if (task.user.toString() !== req.user._id.toString()) {
        return res
          .status(403)
          .json({ success: false, message: 'Not authorized' });
      }

      // Update fields
      const { title, description, stage } = req.body;
      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (stage !== undefined) task.stage = stage;

      await task.save();

      res.json({ success: true, task });
    } catch (error) {
      console.error('Update task error:', error);
      res
        .status(500)
        .json({ success: false, message: 'Failed to update task' });
    }
  }
);

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: 'Task not found' });
    }

    // Ensure user owns this task
    if (task.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: 'Not authorized' });
    }

    await task.deleteOne();

    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    console.error('Delete task error:', error);
    res
      .status(500)
      .json({ success: false, message: 'Failed to delete task' });
  }
});

module.exports = router;
