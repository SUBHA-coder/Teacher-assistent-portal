const express = require('express');
const Professor = require('../models/Professor');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { auth, requireProfessor } = require('../middleware/auth');

const router = express.Router();

// Get professor profile
router.get('/profile', auth, requireProfessor, async (req, res) => {
  try {
    const professor = await Professor.findById(req.user._id)
      .populate('assignments')
      .select('-password');

    res.json(professor);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get professor's dashboard stats
router.get('/dashboard', auth, requireProfessor, async (req, res) => {
  try {
    const totalAssignments = await Assignment.countDocuments({ professor: req.user._id });
    const activeAssignments = await Assignment.countDocuments({ 
      professor: req.user._id, 
      isActive: true 
    });
    
    const totalSubmissions = await Submission.countDocuments({
      assignment: { $in: await Assignment.find({ professor: req.user._id }).select('_id') }
    });
    
    const pendingGrading = await Submission.countDocuments({
      assignment: { $in: await Assignment.find({ professor: req.user._id }).select('_id') },
      score: null,
      isSubmitted: true
    });

    const recentSubmissions = await Submission.find({
      assignment: { $in: await Assignment.find({ professor: req.user._id }).select('_id') },
      isSubmitted: true
    })
      .populate('student', 'name studentId')
      .populate('assignment', 'title type')
      .sort({ submittedAt: -1 })
      .limit(5);

    res.json({
      totalAssignments,
      activeAssignments,
      totalSubmissions,
      pendingGrading,
      recentSubmissions
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all students (for professor to view)
router.get('/students', auth, requireProfessor, async (req, res) => {
  try {
    const Student = require('../models/Student');
    const students = await Student.find()
      .select('-password')
      .sort({ name: 1 });

    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's submission history for a specific assignment
router.get('/assignments/:assignmentId/student/:studentId', auth, requireProfessor, async (req, res) => {
  try {
    const { assignmentId, studentId } = req.params;

    const assignment = await Assignment.findOne({
      _id: assignmentId,
      professor: req.user._id
    });

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    const submission = await Submission.findOne({
      assignment: assignmentId,
      student: studentId
    })
      .populate('student', 'name studentId email department year')
      .populate('gradedBy', 'name professorId');

    if (!submission) {
      return res.status(404).json({ message: 'No submission found for this student' });
    }

    res.json(submission);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
