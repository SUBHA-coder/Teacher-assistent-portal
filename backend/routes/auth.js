const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Student = require('../models/Student');
const Professor = require('../models/Professor');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Student Registration
router.post('/register/student', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('studentId').notEmpty().withMessage('Student ID is required'),
  body('department').notEmpty().withMessage('Department is required'),
  body('year').notEmpty().withMessage('Year is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, studentId, department, year } = req.body;

    // Check if student already exists
    let student = await Student.findOne({ email });
    if (student) {
      return res.status(400).json({ message: 'Student already exists with this email' });
    }

    student = await Student.findOne({ studentId });
    if (student) {
      return res.status(400).json({ message: 'Student already exists with this student ID' });
    }

    // Create new student
    student = new Student({
      name,
      email,
      password,
      studentId,
      department,
      year
    });

    await student.save();

    const token = generateToken(student._id);

    res.status(201).json({
      token,
      user: {
        id: student._id,
        name: student.name,
        email: student.email,
        studentId: student.studentId,
        department: student.department,
        year: student.year,
        type: 'student'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Professor Registration
router.post('/register/professor', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('professorId').notEmpty().withMessage('Professor ID is required'),
  body('department').notEmpty().withMessage('Department is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, professorId, department } = req.body;

    // Check if professor already exists
    let professor = await Professor.findOne({ email });
    if (professor) {
      return res.status(400).json({ message: 'Professor already exists with this email' });
    }

    professor = await Professor.findOne({ professorId });
    if (professor) {
      return res.status(400).json({ message: 'Professor already exists with this professor ID' });
    }

    // Create new professor
    professor = new Professor({
      name,
      email,
      password,
      professorId,
      department
    });

    await professor.save();

    const token = generateToken(professor._id);

    res.status(201).json({
      token,
      user: {
        id: professor._id,
        name: professor.name,
        email: professor.email,
        professorId: professor.professorId,
        department: professor.department,
        type: 'professor'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Student Login
router.post('/login/student', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await student.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(student._id);

    res.json({
      token,
      user: {
        id: student._id,
        name: student.name,
        email: student.email,
        studentId: student.studentId,
        department: student.department,
        year: student.year,
        type: 'student'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Professor Login
router.post('/login/professor', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const professor = await Professor.findOne({ email });
    if (!professor) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await professor.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(professor._id);

    res.json({
      token,
      user: {
        id: professor._id,
        name: professor.name,
        email: professor.email,
        professorId: professor.professorId,
        department: professor.department,
        type: 'professor'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = req.user;
    const userType = req.userType;

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        type: userType,
        ...(userType === 'student' ? {
          studentId: user.studentId,
          department: user.department,
          year: user.year
        } : {
          professorId: user.professorId,
          department: user.department
        })
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
