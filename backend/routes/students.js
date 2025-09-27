const express = require('express');
const Student = require('../models/Student');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const { auth, requireStudent } = require('../middleware/auth');

const router = express.Router();

// Get student profile
router.get('/profile', auth, requireStudent, async (req, res) => {
  try {
    const student = await Student.findById(req.user._id)
      .populate('submissions')
      .select('-password');

    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's dashboard stats
router.get('/dashboard', auth, requireStudent, async (req, res) => {
  try {
    const totalAssignments = await Assignment.countDocuments({ isActive: true });
    
    const mySubmissions = await Submission.find({ student: req.user._id });
    const submittedCount = mySubmissions.filter(s => s.isSubmitted).length;
    const pendingCount = mySubmissions.filter(s => !s.isSubmitted).length;
    
    const gradedSubmissions = mySubmissions.filter(s => s.score !== null);
    const averageScore = gradedSubmissions.length > 0 
      ? gradedSubmissions.reduce((sum, s) => sum + s.score, 0) / gradedSubmissions.length 
      : 0;

    const recentAssignments = await Assignment.find({ isActive: true })
      .populate('professor', 'name professorId department')
      .sort({ dueDate: 1 })
      .limit(5);

    const upcomingDeadlines = recentAssignments.filter(a => new Date(a.dueDate) > new Date());

    res.json({
      totalAssignments,
      submittedCount,
      pendingCount,
      averageScore: Math.round(averageScore * 100) / 100,
      upcomingDeadlines
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's grades
router.get('/grades', auth, requireStudent, async (req, res) => {
  try {
    const submissions = await Submission.find({ 
      student: req.user._id,
      isSubmitted: true,
      score: { $ne: null }
    })
      .populate('assignment', 'title type maxMarks dueDate')
      .populate('gradedBy', 'name professorId')
      .sort({ gradedAt: -1 });

    res.json(submissions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's submission for a specific assignment
router.get('/assignments/:assignmentId/submission', auth, requireStudent, async (req, res) => {
  try {
    const submission = await Submission.findOne({
      student: req.user._id,
      assignment: req.params.assignmentId
    })
      .populate('assignment', 'title type dueDate maxMarks timeLimit testCases')
      .populate('gradedBy', 'name professorId');

    if (!submission) {
      return res.status(404).json({ message: 'No submission found for this assignment' });
    }

    res.json(submission);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
