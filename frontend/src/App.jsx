import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import InstaRepoDashboardLayout from './components/InstaRepoDashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const Auth = lazy(() => import('./pages/Auth'));
const DashboardOverview = lazy(() => import('./pages/DashboardOverview'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const CoverLetterWriter = lazy(() => import('./pages/CoverLetterWriter'));
const AtsScoreEvaluator = lazy(() => import('./pages/AtsScoreEvaluator'));
const PortfolioGenerator = lazy(() => import('./pages/PortfolioGenerator'));
const Settings = lazy(() => import('./pages/Settings'));
const Support = lazy(() => import('./pages/Support'));
const Profile = lazy(() => import('./pages/Profile'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsConditions = lazy(() => import('./pages/TermsConditions'));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-900">
    <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

function App() {
  useEffect(() => {
    // Only schedule reminder if browser notifications were previously granted by user
    if ('Notification' in window && Notification.permission === 'granted') {
      const timer = setInterval(() => {
        new Notification('InstaRepo', {
          body: "Don't forget to save your latest profile changes!",
          icon: '/favicon.png'
        });
      }, 600000);
      return () => clearInterval(timer);
    }
  }, []);

  return (
    <div className="overflow-x-hidden min-h-screen bg-slate-50 text-slate-900 font-sans">
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Public Legal Pages */}
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsConditions />} />

          {/* Public Authentication Routes */}
          <Route path="/auth" element={<Auth />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/signup" element={<Auth />} />
          
          {/* Protected Dashboard Workspace Layout */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <InstaRepoDashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardOverview />} />
            <Route path="profile" element={<Profile />} />
            <Route path="resume" element={<Dashboard />} />
            <Route path="portfolio" element={<PortfolioGenerator />} />
            <Route path="cover-letter" element={<CoverLetterWriter />} />
            <Route path="ats" element={<AtsScoreEvaluator />} />
            <Route path="settings" element={<Settings />} />
            <Route path="support" element={<Support />} />
          </Route>

          {/* Workspace Quick Redirects */}
          <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
          <Route path="/settings" element={<Navigate to="/dashboard/settings" replace />} />
          <Route path="/support" element={<Navigate to="/dashboard/support" replace />} />
          <Route path="/portfolio-generator" element={<Navigate to="/dashboard/portfolio" replace />} />
          <Route path="/resume-builder" element={<Navigate to="/dashboard/resume" replace />} />

          {/* Catch-all fallback to Public Landing Page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </div>
  );
}

export default App;
