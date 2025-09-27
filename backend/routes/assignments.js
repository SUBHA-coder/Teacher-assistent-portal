const express = require('express');
const { body, validationResult } = require('express-validator');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { auth, requireProfessor, requireStudent } = require('../middleware/auth');

const router = express.Router();

// Get all assignments (for students)
router.get('/student', auth, requireStudent, async (req, res) => {
  try {
    const assignments = await Assignment.find({ isActive: true })
      .populate('professor', 'name professorId department')
      .sort({ createdAt: -1 });

    // Add submission status for each assignment
    const assignmentsWithStatus = await Promise.all(
      assignments.map(async (assignment) => {
        const submission = await Submission.findOne({
          student: req.user._id,
          assignment: assignment._id
        });

        return {
          ...assignment.toObject(),
          submissionStatus: submission ? (submission.isSubmitted ? 'submitted' : 'in_progress') : 'not_started',
          submission: submission
        };
      })
    );

    res.json(assignmentsWithStatus);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all assignments (for professors)
router.get('/professor', auth, requireProfessor, async (req, res) => {
  try {
    const assignments = await Assignment.find({ professor: req.user._id })
      .populate('submissions', 'student score isSubmitted submittedAt')
      .populate('submissions.student', 'name studentId')
      .sort({ createdAt: -1 });

    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single assignment
router.get('/:id', auth, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('professor', 'name professorId department')
      .populate('submissions.student', 'name studentId');

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.json(assignment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create assignment (professor only)
router.post('/', auth, requireProfessor, [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('type').isIn(['normal', 'coding']).withMessage('Type must be normal or coding'),
  body('dueDate').isISO8601().withMessage('Valid due date is required'),
  body('maxMarks').isNumeric().withMessage('Max marks must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      type,
      dueDate,
      maxMarks,
      timeLimit,
      testCases,
      allowedFileTypes,
      maxFileSize
    } = req.body;

    const assignment = new Assignment({
      title,
      description,
      type,
      professor: req.user._id,
      dueDate: new Date(dueDate),
      maxMarks,
      timeLimit: type === 'coding' ? timeLimit : null,
      testCases: type === 'coding' ? testCases || [] : [],
      allowedFileTypes: type === 'normal' ? allowedFileTypes || [] : [],
      maxFileSize: type === 'normal' ? maxFileSize || 10 : null
    });

    await assignment.save();
    await assignment.populate('professor', 'name professorId department');

    res.status(201).json(assignment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update assignment (professor only)
router.put('/:id', auth, requireProfessor, async (req, res) => {
  try {
    const assignment = await Assignment.findOne({
      _id: req.params.id,
      professor: req.user._id
    });

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const {
      title,
      description,
      dueDate,
      maxMarks,
      timeLimit,
      testCases,
      allowedFileTypes,
      maxFileSize,
      isActive
    } = req.body;

    if (title) assignment.title = title;
    if (description) assignment.description = description;
    if (dueDate) assignment.dueDate = new Date(dueDate);
    if (maxMarks) assignment.maxMarks = maxMarks;
    if (assignment.type === 'coding' && timeLimit !== undefined) assignment.timeLimit = timeLimit;
    if (assignment.type === 'coding' && testCases) assignment.testCases = testCases;
    if (assignment.type === 'normal' && allowedFileTypes) assignment.allowedFileTypes = allowedFileTypes;
    if (assignment.type === 'normal' && maxFileSize) assignment.maxFileSize = maxFileSize;
    if (isActive !== undefined) assignment.isActive = isActive;

    await assignment.save();
    await assignment.populate('professor', 'name professorId department');

    res.json(assignment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete assignment (professor only)
router.delete('/:id', auth, requireProfessor, async (req, res) => {
  try {
    const assignment = await Assignment.findOne({
      _id: req.params.id,
      professor: req.user._id
    });

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Delete all submissions for this assignment
    await Submission.deleteMany({ assignment: assignment._id });

    await Assignment.findByIdAndDelete(req.params.id);

    res.json({ message: 'Assignment deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get assignment submissions (professor only)
router.get('/:id/submissions', auth, requireProfessor, async (req, res) => {
  try {
    const assignment = await Assignment.findOne({
      _id: req.params.id,
      professor: req.user._id
    });

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const submissions = await Submission.find({ assignment: req.params.id })
      .populate('student', 'name studentId email department year')
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
