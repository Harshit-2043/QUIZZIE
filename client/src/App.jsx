import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Common/Navbar';
import { useAuth } from './hooks/useAuth';
import { Login } from './components/Auth/Login';
import { Register } from './components/Auth/Register';
import { StudentDashboard } from './components/Dashboard/StudentDashboard';
import { TeacherDashboard } from './components/Dashboard/TeacherDashboard';
import { QuizList } from './components/Quiz/QuizList';
import { QuizAttempt } from './components/Quiz/QuizAttempt';
import { CreateQuiz } from './components/Quiz/CreateQuiz';
import { MyQuizzes } from './components/Dashboard/MyQuizzes';
import { QuizResults, DetailedResults, Analytics } from './components/Results/Results';
import { Leaderboard } from './components/Leaderboard/Leaderboard';
import { ProtectedRoute, RoleBasedRoute } from './components/Common/ProtectedRoute';
import './styles/globals.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Navbar />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardRouter />
              </ProtectedRoute>
            } 
          />

          {/* Quiz Routes */}
          <Route 
            path="/quizzes" 
            element={
              <ProtectedRoute>
                <QuizList />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/quiz/:quizId" 
            element={
              <ProtectedRoute>
                <QuizAttempt />
              </ProtectedRoute>
            } 
          />

          {/* Teacher Routes */}
          <Route 
            path="/create-quiz" 
            element={
              <ProtectedRoute>
                <RoleBasedRoute allowedRoles={['teacher', 'admin']}>
                  <CreateQuiz />
                </RoleBasedRoute>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/my-quizzes" 
            element={
              <ProtectedRoute>
                <RoleBasedRoute allowedRoles={['teacher', 'admin']}>
                  <MyQuizzes />
                </RoleBasedRoute>
              </ProtectedRoute>
            } 
          />

          {/* Results Routes */}
          <Route 
            path="/results/:resultId" 
            element={
              <ProtectedRoute>
                <QuizResults />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/results/:resultId/detailed" 
            element={
              <ProtectedRoute>
                <DetailedResults />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/analytics" 
            element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            } 
          />

          {/* Leaderboard Route */}
          <Route 
            path="/leaderboard" 
            element={
              <ProtectedRoute>
                <Leaderboard />
              </ProtectedRoute>
            } 
          />

          {/* Default Route */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

const DashboardRouter = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'student') {
    return <StudentDashboard />;
  } else if (user.role === 'teacher' || user.role === 'admin') {
    return <TeacherDashboard />;
  }

  return <StudentDashboard />;
};

export default App;
