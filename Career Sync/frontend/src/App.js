import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ToastContainer, useToast } from './components/Toast';
import Sidebar from './components/Sidebar';
import AuthPage from './pages/AuthPage';
import UserDashboard from './pages/UserDashboard';
import MentorDashboard from './pages/MentorDashboard';
import JobsPage from './pages/JobsPage';
import MyApplicationsPage from './pages/MyApplicationsPage';
import MentorJobsPage from './pages/MentorJobsPage';
import MentorApplicationsPage from './pages/MentorApplicationsPage';
import ChatPage from './pages/ChatPage';
import './index.css';

function PrivateRoute({ children, requireMentor = false }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="spinner spinner-lg" /></div>;
  if (!user) return <Navigate to="/" replace />;
  if (requireMentor && user.role !== 'mentor') return <Navigate to="/dashboard" replace />;
  if (!requireMentor && user.role === 'mentor') return <Navigate to="/mentor/dashboard" replace />;
  return children;
}

function AppShell() {
  const toast = useToast();
  const { user } = useAuth();

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <Routes>
          {/* User routes */}
          <Route path="/dashboard" element={<PrivateRoute><UserDashboard /></PrivateRoute>} />
          <Route path="/jobs" element={<PrivateRoute><JobsPage toast={toast} /></PrivateRoute>} />
          <Route path="/my-applications" element={<PrivateRoute><MyApplicationsPage toast={toast} /></PrivateRoute>} />
          <Route path="/chat" element={
            <PrivateRoute requireMentor={user?.role === 'mentor'}>
              <ChatPage />
            </PrivateRoute>
          } />

          {/* Mentor routes */}
          <Route path="/mentor/dashboard" element={<PrivateRoute requireMentor><MentorDashboard /></PrivateRoute>} />
          <Route path="/mentor/jobs" element={<PrivateRoute requireMentor><MentorJobsPage toast={toast} /></PrivateRoute>} />
          <Route path="/mentor/applications" element={<PrivateRoute requireMentor><MentorApplicationsPage toast={toast} /></PrivateRoute>} />

          {/* Shared chat for mentor too */}
          <Route path="/chat" element={<ChatPage />} />

          <Route path="*" element={<Navigate to={user?.role === 'mentor' ? '/mentor/dashboard' : '/dashboard'} replace />} />
        </Routes>
      </main>
    </div>
  );
}

function AppRouter() {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}><div className="spinner spinner-lg" /></div>;

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={user.role === 'mentor' ? '/mentor/dashboard' : '/dashboard'} replace /> : <AuthPage />} />
      <Route path="/*" element={user ? <AppShell /> : <Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <AppRouter />
          <ToastContainer />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
