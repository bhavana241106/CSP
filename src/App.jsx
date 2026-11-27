import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ComingSoonModal from './components/ComingSoonModal';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import HowItWorks from './pages/HowItWorks';
import Login from './pages/Login';
import Register from './pages/Register';
import Report from './pages/Report';
import Track from './pages/Track';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminComplaintDetail from './pages/admin/AdminComplaintDetail';
import WorkerDashboard from './pages/worker/WorkerDashboard';
import WorkerTasks from './pages/worker/WorkerTasks';
import WorkerTaskDetail from './pages/worker/WorkerTaskDetail';
import ComingSoon from './pages/ComingSoon';

import './App.css';

/**
 * ScrollToTop helper component to ensure each route navigation scrolls to top.
 */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppContent() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isWorker = location.pathname.startsWith('/worker');
  const isPortal = isAdmin || isWorker;

  const [modalState, setModalState] = useState({
    isOpen: false,
    featureName: 'Portal'
  });

  const handleOpenComingSoon = (featureName = 'Portal') => {
    setModalState({
      isOpen: true,
      featureName
    });
  };

  const handleCloseComingSoon = () => {
    setModalState((prev) => ({
      ...prev,
      isOpen: false
    }));
  };

  return (
    <div className={`app-layout ${isAdmin ? 'app-layout-admin' : ''} ${isWorker ? 'app-layout-worker' : ''}`}>
      {!isPortal && <Navbar onOpenComingSoon={handleOpenComingSoon} />}

      <main className={`main-content ${isAdmin ? 'main-content-admin' : ''} ${isWorker ? 'main-content-worker' : ''}`}>
        <Routes>
          {/* Core Public Pages */}
          <Route path="/" element={<Home onOpenComingSoon={handleOpenComingSoon} />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/login" element={<Login onOpenComingSoon={handleOpenComingSoon} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/track" element={<Track />} />

          {/* Citizen Portal Features (Role-Protected for CITIZEN) */}
          <Route
            path="/report"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <Report />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/dashboard"
            element={
              <ProtectedRoute allowedRoles={['CITIZEN']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Authority & Admin Portal (Role-Protected for ADMIN) */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/complaints"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminComplaints />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/complaints/:id"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminComplaintDetail />
              </ProtectedRoute>
            }
          />

          {/* Field Worker Portal (Role-Protected for WORKER) */}
          <Route path="/worker" element={<Navigate to="/worker/dashboard" replace />} />
          <Route
            path="/worker/dashboard"
            element={
              <ProtectedRoute allowedRoles={['WORKER']}>
                <WorkerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/worker/tasks"
            element={
              <ProtectedRoute allowedRoles={['WORKER']}>
                <WorkerTasks />
              </ProtectedRoute>
            }
          />
          <Route
            path="/worker/tasks/:id"
            element={
              <ProtectedRoute allowedRoles={['WORKER']}>
                <WorkerTaskDetail />
              </ProtectedRoute>
            }
          />

          {/* Fallback route */}
          <Route
            path="*"
            element={<ComingSoon customTitle="Page Coming Soon" />}
          />
        </Routes>
      </main>

      {!isPortal && <Footer />}

      {/* Global Coming Soon Modal */}
      <ComingSoonModal
        isOpen={modalState.isOpen}
        onClose={handleCloseComingSoon}
        featureName={modalState.featureName}
      />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <ScrollToTop />
        <AppContent />
      </AuthProvider>
    </Router>
  );
}
