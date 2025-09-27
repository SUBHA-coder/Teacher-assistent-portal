import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import StudentDashboard from './components/student/StudentDashboard';
import ProfessorDashboard from './components/professor/ProfessorDashboard';
import AssignmentDetail from './components/assignments/AssignmentDetail';
import CodingTest from './components/assignments/CodingTest';
import LoadingSpinner from './components/common/LoadingSpinner';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.type)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppRoutes = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Routes>
      <Route 
        path="/login" 
        element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />} 
      />
      <Route 
        path="/register" 
        element={!isAuthenticated ? <Register /> : <Navigate to="/" replace />} 
      />
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            {user?.type === 'student' ? <StudentDashboard /> : <ProfessorDashboard />}
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/assignment/:id" 
        element={
          <ProtectedRoute>
            <AssignmentDetail />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/coding-test/:assignmentId" 
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <CodingTest />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <AppRoutes />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
