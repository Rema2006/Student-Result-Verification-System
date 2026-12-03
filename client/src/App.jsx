import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Home from './pages/Home';
import Login from './pages/Login';
import PublicVerify from './pages/PublicVerify';
import HowItWorks from './pages/HowItWorks';

// Admin Pages
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminAddResult from './pages/Admin/AdminAddResult';
import AdminManageResults from './pages/Admin/AdminManageResults';
import AdminTamperSimulator from './pages/Admin/AdminTamperSimulator';
import AdminBlockchainExplorer from './pages/Admin/AdminBlockchainExplorer';
import AdminAuditTrail from './pages/Admin/AdminAuditTrail';
import AdminAnalytics from './pages/Admin/AdminAnalytics';
import AdminStudents from './pages/Admin/AdminStudents';

// Student Pages
import StudentDashboard from './pages/Student/StudentDashboard';
import StudentViewResult from './pages/Student/StudentViewResult';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/verify" element={<PublicVerify />} />
          <Route path="/verify/:resultId" element={<PublicVerify />} />
          <Route path="/how-it-works" element={<HowItWorks />} />

          {/* Admin Protected Routes */}
          <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/add-result" element={<ProtectedRoute role="ADMIN"><AdminAddResult /></ProtectedRoute>} />
          <Route path="/admin/manage-results" element={<ProtectedRoute role="ADMIN"><AdminManageResults /></ProtectedRoute>} />
          <Route path="/admin/tamper-demo" element={<ProtectedRoute role="ADMIN"><AdminTamperSimulator /></ProtectedRoute>} />
          <Route path="/admin/blockchain" element={<ProtectedRoute role="ADMIN"><AdminBlockchainExplorer /></ProtectedRoute>} />
          <Route path="/admin/audit" element={<ProtectedRoute role="ADMIN"><AdminAuditTrail /></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute role="ADMIN"><AdminAnalytics /></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute role="ADMIN"><AdminStudents /></ProtectedRoute>} />

          {/* Student Protected Routes */}
          <Route path="/student" element={<ProtectedRoute role="STUDENT"><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/results" element={<ProtectedRoute role="STUDENT"><StudentViewResult /></ProtectedRoute>} />
          <Route path="/student/results/:resultId" element={<ProtectedRoute role="STUDENT"><StudentViewResult /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
