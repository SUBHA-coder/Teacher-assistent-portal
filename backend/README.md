# Backend - Educational Portal

Express.js backend server for the Educational Portal application.

## 🚀 Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set up Environment Variables**
   
   Create a `.env` file in the backend directory:
   ```env
   JWT_SECRET=your_jwt_secret_key_here
   MONGODB_URI=mongodb://localhost:27017/education_portal
   PORT=5000
   ```

3. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   mongod
   ```

4. **Start the Server**
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

The server will start on `http://localhost:5000`

## 📁 Project Structure

```
backend/
├── models/           # MongoDB schemas
│   ├── Student.js
│   ├── Professor.js
│   ├── Assignment.js
│   └── Submission.js
├── routes/           # API routes
│   ├── auth.js
│   ├── assignments.js
│   ├── submissions.js
│   ├── professors.js
│   └── students.js
├── middleware/       # Custom middleware
│   └── auth.js
├── uploads/          # File upload directory
├── server.js         # Main server file
├── package.json
└── config.env        # Environment variables
```

## 🔧 API Documentation

### Authentication Endpoints

#### Student Registration
```http
POST /api/auth/register/student
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "studentId": "STU001",
  "department": "Computer Science",
  "year": "3rd Year"
}
```

#### Professor Registration
```http
POST /api/auth/register/professor
Content-Type: application/json

{
  "name": "Dr. Jane Smith",
  "email": "jane@example.com",
  "password": "password123",
  "professorId": "PROF001",
  "department": "Computer Science"
}
```

#### Login
```http
POST /api/auth/login/student
POST /api/auth/login/professor
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Assignment Endpoints

#### Get Assignments (Student)
```http
GET /api/assignments/student
Authorization: Bearer <token>
```

#### Get Assignments (Professor)
```http
GET /api/assignments/professor
Authorization: Bearer <token>
```

#### Create Assignment (Professor Only)
```http
POST /api/assignments
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Data Structures Assignment",
  "description": "Implement a binary search tree",
  "type": "coding",
  "dueDate": "2024-01-15T23:59:59Z",
  "maxMarks": 100,
  "timeLimit": 120,
  "testCases": [
    {
      "input": "5\n1 2 3 4 5",
      "expectedOutput": "1 2 3 4 5",
      "isHidden": false
    }
  ]
}
```

### Submission Endpoints

#### Start Coding Test
```http
POST /api/submissions/start-coding-test/:assignmentId
Authorization: Bearer <token>
```

#### Submit Coding Solution
```http
POST /api/submissions/submit-coding/:submissionId
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "function solution(input) { return input; }",
  "language": "javascript"
}
```

#### Submit Normal Assignment
```http
POST /api/submissions/submit-normal/:assignmentId
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "textAnswer": "My answer here",
  "files": [file1, file2, ...]
}
```

#### Grade Submission (Professor Only)
```http
POST /api/submissions/grade/:submissionId
Authorization: Bearer <token>
Content-Type: application/json

{
  "score": 85,
  "feedback": "Good work! Consider optimizing the algorithm."
}
```

## 🗄️ Database Schema

### Student Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  studentId: String (unique),
  department: String,
  year: String,
  submissions: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

### Professor Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  professorId: String (unique),
  department: String,
  assignments: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

### Assignment Model
```javascript
{
  title: String,
  description: String,
  type: String (enum: ['normal', 'coding']),
  professor: ObjectId,
  dueDate: Date,
  maxMarks: Number,
  timeLimit: Number (for coding assignments),
  testCases: [{
    input: String,
    expectedOutput: String,
    isHidden: Boolean
  }],
  allowedFileTypes: [String] (for normal assignments),
  maxFileSize: Number,
  submissions: [ObjectId],
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Submission Model
```javascript
{
  student: ObjectId,
  assignment: ObjectId,
  textAnswer: String,
  fileUploads: [{
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimetype: String
  }],
  code: String (for coding assignments),
  language: String,
  startTime: Date,
  endTime: Date,
  isSubmitted: Boolean,
  score: Number,
  feedback: String,
  gradedBy: ObjectId,
  gradedAt: Date,
  testResults: [{
    testCase: ObjectId,
    passed: Boolean,
    actualOutput: String,
    executionTime: Number
  }],
  createdAt: Date,
  updatedAt: Date
}
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Role-based Access Control**: Different permissions for students and professors
- **Input Validation**: express-validator for request validation
- **File Upload Security**: Multer with file type and size validation
- **CORS Protection**: Configured for frontend communication

## 🛠️ Middleware

### Auth Middleware
- `auth`: Verifies JWT token and sets user context
- `requireProfessor`: Ensures only professors can access the route
- `requireStudent`: Ensures only students can access the route

## 📁 File Upload

The application supports file uploads for normal assignments:
- Files are stored in the `uploads/submissions/` directory
- File type validation based on assignment requirements
- Size limit: 10MB per file
- Supported formats: PDF, DOC, DOCX, TXT, ZIP (configurable)

## 🚀 Development

### Available Scripts
- `npm start`: Start the server in production mode
- `npm run dev`: Start the server in development mode with auto-restart

### Environment Variables
- `JWT_SECRET`: Secret key for JWT token signing
- `MONGODB_URI`: MongoDB connection string
- `PORT`: Server port (default: 5000)

## 🐛 Error Handling

The API includes comprehensive error handling:
- Validation errors with detailed messages
- Authentication errors
- Database connection errors
- File upload errors
- Custom error responses with appropriate HTTP status codes

## 📊 Logging

Basic logging is implemented for:
- Server startup
- Database connections
- API requests (in development mode)
- Error messages

## 🔧 Configuration

### MongoDB Connection
The application connects to MongoDB using Mongoose with the following options:
- `useNewUrlParser: true`
- `useUnifiedTopology: true`

### CORS Configuration
CORS is enabled for all origins in development. In production, configure specific origins.

## 🚀 Deployment

### Prerequisites
- Node.js 14+
- MongoDB 4.4+
- PM2 (recommended for production)

### Production Setup
1. Set environment variables
2. Install dependencies: `npm install --production`
3. Start with PM2: `pm2 start server.js --name "education-portal-api"`
4. Configure reverse proxy (nginx recommended)

### Environment Variables for Production
```env
NODE_ENV=production
JWT_SECRET=your_strong_secret_key
MONGODB_URI=mongodb://your-mongodb-connection-string
PORT=5000
```
