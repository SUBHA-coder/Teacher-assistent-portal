const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Professor = require('../models/Professor');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user exists in either Student or Professor collection
    let user = await Student.findById(decoded.id);
    let userType = 'student';
    
    if (!user) {
      user = await Professor.findById(decoded.id);
      userType = 'professor';
    }
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.user = user;
    req.userType = userType;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const requireProfessor = (req, res, next) => {
  if (req.userType !== 'professor') {
    return res.status(403).json({ message: 'Access denied. Professor role required.' });
  }
  next();
};

const requireStudent = (req, res, next) => {
  if (req.userType !== 'student') {
    return res.status(403).json({ message: 'Access denied. Student role required.' });
  }
  next();
};

module.exports = { auth, requireProfessor, requireStudent };
