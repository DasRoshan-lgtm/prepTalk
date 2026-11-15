import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore.js';

// Pages
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import SyllabusUploadPage from './pages/SyllabusUploadPage.jsx';
import StudyPlanPage from './pages/StudyPlanPage.jsx';
import MockTestPage from './pages/MockTestPage.jsx';
import LeaderboardPage from './pages/LeaderboardPage.jsx';
import ClassroomPage from './pages/ClassroomPage.jsx';
import TeacherPortalPage from './pages/TeacherPortalPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import AITutorPage from './pages/AITutorPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';

// Layout
import AppLayout from './components/layout/AppLayout.jsx';
import LoadingScreen from './components/UI/LoadingScreen.jsx';

/** Protected route wrapper */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, token } = useAuthStore();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (requiredRole) {
    const isEducatorRole = (requiredRole === 'educator' || requiredRole === 'teacher') &&
      (user.role === 'educator' || user.role === 'teacher');
    const isStudentRole = requiredRole === 'student' && user.role === 'student';
    if (!isEducatorRole && !isStudentRole && user.role !== requiredRole) {
      return <Navigate to="/dashboard" replace />;
    }
  }
  return children;
};

/** Public-only route (redirect to dashboard or teacher portal if already logged in) */
const PublicRoute = ({ children }) => {
  const { token, user } = useAuthStore();
  if (token) {
    if (user?.role === 'educator' || user?.role === 'teacher') {
      return <Navigate to="/teacher" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

export default function App() {
  const { loadUser, isLoading } = useAuthStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  if (isLoading) return <LoadingScreen />;

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Protected – wrapped in AppLayout (sidebar + topbar) */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/syllabus" element={<SyllabusUploadPage />} />
        <Route path="/planner" element={<StudyPlanPage />} />
        <Route path="/mock-test" element={<MockTestPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/classroom" element={<ClassroomPage />} />
        <Route path="/ai-tutor" element={<AITutorPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route
          path="/teacher"
          element={
            <ProtectedRoute requiredRole="educator">
              <TeacherPortalPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
