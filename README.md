# Educational Portal - Full Stack Web Application

A comprehensive educational portal built with React, Node.js, Express, and MongoDB. This application provides separate dashboards for students and professors to manage assignments, submissions, and coding tests.

## 🚀 Features

### For Students:
- **Dashboard**: View assignment statistics, upcoming deadlines, and recent submissions
- **Assignment Management**: Browse and view all available assignments
- **Normal Assignments**: Submit text answers and file uploads
- **Coding Tests**: Real-time coding environment with Monaco Editor, timer, and test case validation
- **Grades & Feedback**: View scores and professor feedback
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### For Professors:
- **Dashboard**: Overview of assignments, submissions, and grading statistics
- **Assignment Creation**: Create both normal and coding assignments with custom parameters
- **Student Management**: View all registered students
- **Grading System**: Grade submissions and provide detailed feedback
- **Submission Tracking**: Monitor student progress and submission status

### Technical Features:
- **JWT Authentication**: Secure login system with role-based access control
- **File Upload**: Support for multiple file types with size validation
- **Real-time Timer**: Countdown timer for coding tests with auto-submission
- **Code Editor**: Monaco Editor with syntax highlighting and multiple language support
- **Responsive UI**: Modern design with TailwindCSS
- **RESTful API**: Well-structured backend with proper error handling

## 🛠️ Tech Stack

### Frontend:
- React 18
- TailwindCSS
- React Router DOM
- Monaco Editor
- Axios
- Context API for state management

### Backend:
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- Multer for file uploads
- bcryptjs for password hashing

## 📁 Project Structure

```
education-portal/
├── backend/
│   ├── models/
│   │   ├── Student.js
│   │   ├── Professor.js
│   │   ├── Assignment.js
│   │   └── Submission.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── assignments.js
│   │   ├── submissions.js
│   │   ├── professors.js
│   │   └── students.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── config.env
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── student/
│   │   │   ├── professor/
│   │   │   ├── assignments/
│   │   │   └── common/
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running on localhost:27017)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd education-portal
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Set up Environment Variables**
   
   Create a `.env` file in the backend directory:
   ```env
   JWT_SECRET=your_jwt_secret_key_here
   MONGODB_URI=mongodb://localhost:27017/education_portal
   PORT=5000
   ```

5. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   mongod
   ```

6. **Start the Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   
   The backend will start on `http://localhost:5000`

7. **Start the Frontend Development Server**
   ```bash
   cd frontend
   npm start
   ```
   
   The frontend will start on `http://localhost:3000`

## 📖 Usage

### For Students:
1. Register as a student with your details
2. Login to access your dashboard
3. View available assignments
4. Submit normal assignments with text and file uploads
5. Take coding tests with the integrated code editor
6. View your grades and feedback

### For Professors:
1. Register as a professor with your details
2. Login to access your dashboard
3. Create new assignments (normal or coding)
4. View student submissions
5. Grade assignments and provide feedback
6. Monitor student progress

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register/student` - Student registration
- `POST /api/auth/register/professor` - Professor registration
- `POST /api/auth/login/student` - Student login
- `POST /api/auth/login/professor` - Professor login
- `GET /api/auth/me` - Get current user

### Assignments
- `GET /api/assignments/student` - Get assignments for students
- `GET /api/assignments/professor` - Get assignments for professors
- `POST /api/assignments` - Create new assignment (professor only)
- `PUT /api/assignments/:id` - Update assignment (professor only)
- `DELETE /api/assignments/:id` - Delete assignment (professor only)

### Submissions
- `GET /api/submissions/student` - Get student submissions
- `POST /api/submissions/start-coding-test/:assignmentId` - Start coding test
- `POST /api/submissions/submit-coding/:submissionId` - Submit coding solution
- `POST /api/submissions/submit-normal/:assignmentId` - Submit normal assignment
- `POST /api/submissions/grade/:submissionId` - Grade submission (professor only)

## 🎨 UI Components

### Common Components:
- `Layout` - Main layout with sidebar and topbar
- `LoadingSpinner` - Loading indicator
- `Login` - Authentication form
- `Register` - Registration form

### Student Components:
- `StudentDashboard` - Main student dashboard
- `AssignmentDetail` - Assignment view and submission
- `CodingTest` - Coding test interface with Monaco Editor

### Professor Components:
- `ProfessorDashboard` - Main professor dashboard
- Assignment management and grading interfaces

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control
- File upload validation
- Input validation and sanitization
- CORS protection

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🚀 Deployment

### Backend Deployment:
1. Set up MongoDB Atlas or use a cloud MongoDB service
2. Update the MONGODB_URI in your environment variables
3. Deploy to platforms like Heroku, Railway, or AWS

### Frontend Deployment:
1. Build the production version: `npm run build`
2. Deploy to platforms like Vercel, Netlify, or AWS S3

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues or have questions, please:
1. Check the existing issues
2. Create a new issue with detailed information
3. Contact the development team

## 🔮 Future Enhancements

- Real-time notifications
- Video call integration for office hours
- Advanced code execution with Docker
- Plagiarism detection
- Mobile app development
- Analytics and reporting dashboard
