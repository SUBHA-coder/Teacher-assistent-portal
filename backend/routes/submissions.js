const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { auth, requireStudent, requireProfessor } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/submissions';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check file type based on assignment requirements
    const allowedTypes = req.allowedFileTypes || ['.pdf', '.doc', '.docx', '.txt', '.zip'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${fileExt} not allowed`), false);
    }
  }
});

// Get student's submissions
router.get('/student', auth, requireStudent, async (req, res) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate('assignment', 'title type dueDate maxMarks')
      .populate('gradedBy', 'name professorId')
      .sort({ createdAt: -1 });

    res.json(submissions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get submission by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('student', 'name studentId email department year')
      .populate('assignment', 'title type dueDate maxMarks timeLimit testCases')
      .populate('gradedBy', 'name professorId');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Check if user has access to this submission
    if (req.userType === 'student' && submission.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (req.userType === 'professor' && submission.assignment.professor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(submission);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Start coding test
router.post('/start-coding-test/:assignmentId', auth, requireStudent, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.assignmentId);
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    if (assignment.type !== 'coding') {
      return res.status(400).json({ message: 'This is not a coding assignment' });
    }

    if (!assignment.isActive) {
      return res.status(400).json({ message: 'Assignment is not active' });
    }

    // Check if due date has passed
    if (new Date() > assignment.dueDate) {
      return res.status(400).json({ message: 'Assignment due date has passed' });
    }

    // Check if submission already exists
    let submission = await Submission.findOne({
      student: req.user._id,
      assignment: req.params.assignmentId
    });

    if (submission && submission.isSubmitted) {
      return res.status(400).json({ message: 'Test already submitted' });
    }

    if (!submission) {
      submission = new Submission({
        student: req.user._id,
        assignment: req.params.assignmentId,
        startTime: new Date()
      });
      await submission.save();
    } else if (!submission.startTime) {
      submission.startTime = new Date();
      await submission.save();
    }

    // Calculate remaining time
    const timeLimit = assignment.timeLimit * 60 * 1000; // Convert to milliseconds
    const elapsed = new Date() - submission.startTime;
    const remaining = Math.max(0, timeLimit - elapsed);

    res.json({
      submission,
      timeLimit: assignment.timeLimit,
      remainingTime: Math.floor(remaining / 1000), // in seconds
      testCases: assignment.testCases.filter(tc => !tc.isHidden) // Only show non-hidden test cases
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit coding solution
router.post('/submit-coding/:submissionId', auth, requireStudent, async (req, res) => {
  try {
    const { code, language } = req.body;

    const submission = await Submission.findById(req.params.submissionId)
      .populate('assignment');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    if (submission.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (submission.isSubmitted) {
      return res.status(400).json({ message: 'Already submitted' });
    }

    // Check time limit
    if (submission.assignment.timeLimit) {
      const timeLimit = submission.assignment.timeLimit * 60 * 1000;
      const elapsed = new Date() - submission.startTime;
      
      if (elapsed > timeLimit) {
        return res.status(400).json({ message: 'Time limit exceeded' });
      }
    }

    // Check due date
    if (new Date() > submission.assignment.dueDate) {
      return res.status(400).json({ message: 'Assignment due date has passed' });
    }

    submission.code = code;
    submission.language = language || 'javascript';
    submission.endTime = new Date();
    submission.isSubmitted = true;

    // Run test cases (simplified - in production, use a proper code execution service)
    const testResults = [];
    for (const testCase of submission.assignment.testCases) {
      try {
        // This is a simplified test runner - in production, use a proper sandbox
        const result = await runCodeTest(code, testCase.input, language);
        testResults.push({
          testCase: testCase._id,
          passed: result.output.trim() === testCase.expectedOutput.trim(),
          actualOutput: result.output,
          executionTime: result.executionTime || 0
        });
      } catch (error) {
        testResults.push({
          testCase: testCase._id,
          passed: false,
          actualOutput: error.message,
          executionTime: 0
        });
      }
    }

    submission.testResults = testResults;
    await submission.save();

    res.json({
      message: 'Submission successful',
      submission,
      testResults
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit normal assignment (with file upload)
router.post('/submit-normal/:assignmentId', auth, requireStudent, upload.array('files'), async (req, res) => {
  try {
    const { textAnswer } = req.body;

    const assignment = await Assignment.findById(req.params.assignmentId);
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    if (assignment.type !== 'normal') {
      return res.status(400).json({ message: 'This is not a normal assignment' });
    }

    if (!assignment.isActive) {
      return res.status(400).json({ message: 'Assignment is not active' });
    }

    // Check due date
    if (new Date() > assignment.dueDate) {
      return res.status(400).json({ message: 'Assignment due date has passed' });
    }

    // Check if submission already exists
    let submission = await Submission.findOne({
      student: req.user._id,
      assignment: req.params.assignmentId
    });

    if (submission && submission.isSubmitted) {
      return res.status(400).json({ message: 'Already submitted' });
    }

    // Prepare file uploads
    const fileUploads = req.files ? req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      size: file.size,
      mimetype: file.mimetype
    })) : [];

    if (!submission) {
      submission = new Submission({
        student: req.user._id,
        assignment: req.params.assignmentId,
        textAnswer: textAnswer || '',
        fileUploads,
        isSubmitted: true
      });
    } else {
      submission.textAnswer = textAnswer || '';
      submission.fileUploads = fileUploads;
      submission.isSubmitted = true;
    }

    await submission.save();
    await submission.populate('assignment', 'title type dueDate maxMarks');

    res.json({
      message: 'Submission successful',
      submission
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Grade submission (professor only)
router.post('/grade/:submissionId', auth, requireProfessor, [
  body('score').isNumeric().withMessage('Score must be a number'),
  body('feedback').optional().isString()
], async (req, res) => {
  try {
    const { score, feedback } = req.body;

    const submission = await Submission.findById(req.params.submissionId)
      .populate('assignment');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    if (submission.assignment.professor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    submission.score = score;
    submission.feedback = feedback || '';
    submission.gradedBy = req.user._id;
    submission.gradedAt = new Date();

    await submission.save();

    res.json({
      message: 'Graded successfully',
      submission
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to run code tests (simplified)
async function runCodeTest(code, input, language) {
  // This is a simplified implementation
  // In production, use a proper code execution service like Docker containers
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        output: `Test output for input: ${input}`,
        executionTime: Math.random() * 1000
      });
    }, 100);
  });
}

module.exports = router;
