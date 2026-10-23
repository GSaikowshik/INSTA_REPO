import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import InstaRepoDashboardLayout from './components/InstaRepoDashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import UniqueLoadingState from './components/UniqueLoadingState';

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

// Pre-warm dashboard section chunks so route transitions are near-instantaneous (0ms latency)
const prewarmRoutes = () => {
  if (typeof window === 'undefined') return;
  const lazyImports = [
    () => import('./pages/DashboardOverview'),
    () => import('./pages/Dashboard'),
    () => import('./pages/PortfolioGenerator'),
    () => import('./pages/CoverLetterWriter'),
    () => import('./pages/AtsScoreEvaluator'),
    () => import('./pages/Profile'),
    () => import('./pages/Settings'),
    () => import('./pages/Support'),
  ];

  const runWarmup = () => {
    lazyImports.forEach((fn) => {
      try {
        const res = fn();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      } catch (_) {}
    });
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(runWarmup, { timeout: 2000 });
  } else {
    setTimeout(runWarmup, 800);
  }
};

const PageLoader = () => (
  <UniqueLoadingState variant="fullscreen" sectionName="InstaRepo Workspace" />
);

function App() {
  useEffect(() => {
    prewarmRoutes();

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
    <ThemeProvider>
      <div className="overflow-x-hidden min-h-screen bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 font-sans transition-colors duration-200 selection:bg-indigo-500/30 selection:text-indigo-600 dark:selection:text-indigo-200">
        <BrowserRouter>
          <ErrorBoundary>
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
          </ErrorBoundary>
        </BrowserRouter>
    </div>
    </ThemeProvider>
  );
}

export default App;
