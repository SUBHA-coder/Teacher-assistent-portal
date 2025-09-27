const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  assignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true
  },
  // For normal assignments
  textAnswer: {
    type: String,
    default: ''
  },
  fileUploads: [{
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimetype: String
  }],
  // For coding assignments
  code: {
    type: String,
    default: ''
  },
  language: {
    type: String,
    default: 'javascript'
  },
  // Timing for coding tests
  startTime: {
    type: Date,
    default: null
  },
  endTime: {
    type: Date,
    default: null
  },
  isSubmitted: {
    type: Boolean,
    default: false
  },
  // Grading
  score: {
    type: Number,
    default: null
  },
  feedback: {
    type: String,
    default: ''
  },
  gradedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Professor',
    default: null
  },
  gradedAt: {
    type: Date,
    default: null
  },
  // Test case results for coding assignments
  testResults: [{
    testCase: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment.testCases'
    },
    passed: Boolean,
    actualOutput: String,
    executionTime: Number
  }]
}, {
  timestamps: true
});

// Index for efficient queries
submissionSchema.index({ student: 1, assignment: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);
