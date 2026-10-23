import React, { useState, useEffect, Suspense } from 'react';
import { NavLink, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useUser, useAuth, useClerk, UserButton } from '@clerk/clerk-react';
import {
  Menu,
  X,
  LayoutDashboard,
  FileText,
  Code2,
  Mail,
  CheckCircle2,
  User,
  Settings,
  HelpCircle,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react';
import api, { getAuthHeaders } from '../api';
import ThemeToggle from './ThemeToggle';
import UniqueLoadingState from './UniqueLoadingState';
import ErrorBoundary from './ErrorBoundary';
import { preloadAllDashboardRoutes } from '../utils/routePreloader';

const SECTION_TITLES = {
  '/dashboard': 'Overview',
  '/dashboard/resume': 'AI Resume Builder',
  '/dashboard/portfolio': 'Portfolio Generator',
  '/dashboard/cover-letter': 'Cover Letter Writer',
  '/dashboard/ats': 'ATS Score Evaluator',
  '/dashboard/profile': 'Profile Settings',
  '/dashboard/settings': 'System Preferences',
  '/dashboard/support': 'Developer Support',
};

const PREFETCH_MAP = {
  '/dashboard': () => import('../pages/DashboardOverview'),
  '/dashboard/resume': () => import('../pages/Dashboard'),
  '/dashboard/portfolio': () => import('../pages/PortfolioGenerator'),
  '/dashboard/cover-letter': () => import('../pages/CoverLetterWriter'),
  '/dashboard/ats': () => import('../pages/AtsScoreEvaluator'),
  '/dashboard/profile': () => import('../pages/Profile'),
  '/dashboard/settings': () => import('../pages/Settings'),
  '/dashboard/support': () => import('../pages/Support'),
};

const handlePrefetch = (path) => {
  if (PREFETCH_MAP[path]) {
    try {
      const res = PREFETCH_MAP[path]();
      if (res && typeof res.catch === 'function') {
        res.catch(() => {});
      }
    } catch (_) {}
  }
};

const getInitials = (name) => {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const sidebarItems = [
  { name: 'Overview', path: '/dashboard', end: true, icon: LayoutDashboard },
  { name: 'AI Resume Builder', path: '/dashboard/resume', icon: FileText },
  { name: 'Portfolio Generator', path: '/dashboard/portfolio', icon: Code2 },
  { name: 'Cover Letter Writer', path: '/dashboard/cover-letter', icon: Mail },
  { name: 'ATS Score Evaluator', path: '/dashboard/ats', icon: CheckCircle2 },
];

const InstaRepoDashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUser();
  const { getToken } = useAuth();
  const { signOut } = useClerk();
  const [dbUser, setDbUser] = useState(null);
  const [personalInfo, setPersonalInfo] = useState(null);

  const currentSectionTitle = SECTION_TITLES[location.pathname] || 'InstaRepo Workspace';

  // Unified sidebar toggle state (persisted across sessions)
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('instarepo_sidebar_open');
      if (saved !== null) return saved === 'true';
      return window.innerWidth >= 768;
    }
    return true;
  });

  useEffect(() => {
    try {
      localStorage.setItem('instarepo_sidebar_open', String(isSidebarOpen));
    } catch (_) {}
  }, [isSidebarOpen]);

  useEffect(() => {
    preloadAllDashboardRoutes();
  }, []);

  useEffect(() => {
    const syncAndFetchUserData = async () => {
      try {
        const headers = await getAuthHeaders(getToken);

        // 1. If user is signed in with Clerk, automatically sync their Clerk profile to PostgreSQL
        if (user) {
          try {
            await api.post('/auth/sync-clerk', {
              clerk_id: user.id,
              email: user.primaryEmailAddress?.emailAddress || `${user.id}@clerk.user`,
              full_name: user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || undefined,
              first_name: user.firstName || undefined,
              last_name: user.lastName || undefined,
              image_url: user.imageUrl || undefined,
            }, headers);
          } catch (syncErr) {
            console.debug('Clerk auto-sync notice:', syncErr);
          }
        }

        // 2. Fetch latest user & profile from database
        const [meRes, profileRes] = await Promise.all([
          api.get('/auth/me', headers).catch(() => null),
          api.get('/profile', headers).catch(() => null)
        ]);

        if (meRes?.data) {
          setDbUser(meRes.data);
        }
        if (profileRes?.data?.parsed_data) {
          setPersonalInfo(profileRes.data.parsed_data.personal_info || {});
        }
      } catch (err) {
        console.error('Error fetching dashboard user session:', err);
      }
    };

    syncAndFetchUserData();
  }, [user]);

  const handleSignOut = async () => {
    localStorage.removeItem('token');
    try {
      if (typeof signOut === 'function') {
        await signOut();
      }
    } catch (_) {}
    navigate('/');
  };

  const displayName = user?.fullName || personalInfo?.full_name || dbUser?.name || dbUser?.email?.split('@')[0] || "User";
  const userInitials = getInitials(displayName);
  const userEmail = user?.primaryEmailAddress?.emailAddress || dbUser?.email || personalInfo?.email || 'No Email';

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 flex flex-col font-sans pt-16 transition-colors duration-200 selection:bg-indigo-500/30 selection:text-indigo-600 dark:selection:text-indigo-200">
      {/* Fixed Top Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-xl border-b border-zinc-200/90 dark:border-zinc-800/80 px-3 sm:px-6 flex items-center justify-between z-40 text-zinc-900 dark:text-zinc-100 shadow-xs transition-colors">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Universal Sidebar Toggle Button (See / Unsee) */}
          <button
            type="button"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            className="p-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            aria-label={isSidebarOpen ? "Hide sidebar menu" : "Show sidebar menu"}
            title={isSidebarOpen ? "Hide sidebar menu (Unsee)" : "Show sidebar menu (See)"}
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="w-5 h-5" />
            ) : (
              <PanelLeft className="w-5 h-5" />
            )}
          </button>

          <Link to="/" className="flex items-center gap-2 group cursor-pointer shrink-0" title="Go to Landing Page (Home)">
            <img src="/favicon.png" alt="InstaRepo Logo" className="w-7 h-7 rounded-lg object-contain shadow-xs shrink-0 group-hover:scale-105 transition-transform duration-200" />
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-bold text-base text-zinc-900 dark:text-white tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">InstaRepo</span>
              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-indigo-50 dark:bg-zinc-900 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-zinc-800">
                Workspace
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Theme Switcher Toggle */}
          <ThemeToggle />

          {/* User Profile Pill */}
          <Link
            to="/dashboard/profile"
            className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity p-1 rounded-lg"
            title="Manage Profile"
          >
            {displayName && (
              <span className="text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-white hidden sm:inline max-w-[120px] truncate transition-colors">
                {displayName}
              </span>
            )}
            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-zinc-800 border border-indigo-200 dark:border-zinc-700 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
              {userInitials}
            </div>
          </Link>

          {/* Sign Out Button */}
          <button
            type="button"
            onClick={handleSignOut}
            className="px-2.5 sm:px-3.5 py-1.5 bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-xs shrink-0"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Container Area */}
      <div className="flex-1 flex relative">
        {/* Desktop Fixed Stationary Sidebar (Stays fixed, never moves with scroll) */}
        <aside
          className={`fixed top-16 left-0 bottom-0 w-64 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-r border-zinc-200 dark:border-zinc-800/80 p-4 z-30 hidden md:flex md:flex-col justify-between overflow-y-auto transition-transform duration-200 ease-in-out ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
          }`}
          aria-label="Workspace Navigation"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2 text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
              <span>Workspace</span>
              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors p-1 rounded-md cursor-pointer"
                title="Hide sidebar (Unsee)"
                aria-label="Hide sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
            <nav className="space-y-1.5">
              {sidebarItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onMouseEnter={() => handlePrefetch(item.path)}
                  onFocus={() => handlePrefetch(item.path)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 text-sm rounded-xl transition-all ${
                      isActive
                        ? 'text-white bg-indigo-600 dark:bg-zinc-800 border border-indigo-500 dark:border-zinc-700/60 shadow-xs font-semibold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-medium'
                    }`
                  }
                >
                  <item.icon className="w-4.5 h-4.5 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Footer / User Actions */}
          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/80 space-y-1 mt-auto">
            <NavLink
              to="/dashboard/profile"
              onMouseEnter={() => handlePrefetch('/dashboard/profile')}
              onFocus={() => handlePrefetch('/dashboard/profile')}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2 text-sm rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'text-white bg-indigo-600 dark:bg-zinc-800 border border-indigo-500 dark:border-zinc-700/60 shadow-xs font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-medium'
                }`
              }
            >
              <User className="w-4 h-4" />
              <span>Profile</span>
            </NavLink>
            <NavLink
              to="/dashboard/settings"
              onMouseEnter={() => handlePrefetch('/dashboard/settings')}
              onFocus={() => handlePrefetch('/dashboard/settings')}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2 text-sm rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'text-white bg-indigo-600 dark:bg-zinc-800 border border-indigo-500 dark:border-zinc-700/60 shadow-xs font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-medium'
                }`
              }
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </NavLink>
            <NavLink
              to="/dashboard/support"
              onMouseEnter={() => handlePrefetch('/dashboard/support')}
              onFocus={() => handlePrefetch('/dashboard/support')}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2 text-sm rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'text-white bg-indigo-600 dark:bg-zinc-800 border border-indigo-500 dark:border-zinc-700/60 shadow-xs font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-medium'
                }`
              }
            >
              <HelpCircle className="w-4 h-4" />
              <span>Support</span>
            </NavLink>
            <div className="px-3.5 pt-3 pb-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate w-full block font-mono" title={userEmail}>
              {userEmail}
            </div>
            <div className="px-3.5 pt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Developed by{" "}
              <a
                href="https://gsaikowshik.is-a.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-zinc-800 dark:text-zinc-200 hover:underline"
              >
                GANDIKOTA SAIKOWSHIK
              </a>
            </div>
          </div>
        </aside>

        {/* Mobile Slide-Over Sidebar Drawer Sheet */}
        {isSidebarOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
              onClick={() => setIsSidebarOpen(false)}
            />

            {/* Sidebar Sheet Panel */}
            <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 p-5 flex flex-col justify-between h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200 text-zinc-900 dark:text-zinc-100">
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 pb-4">
                  <div className="flex items-center gap-2.5">
                    <img src="/favicon.png" alt="InstaRepo" className="w-7 h-7 rounded-lg object-contain shrink-0" />
                    <span className="font-bold text-base text-zinc-900 dark:text-white">Workspace Menu</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSidebarOpen(false)}
                    className="p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg cursor-pointer"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono px-2">
                  Navigation
                </div>

                <nav className="space-y-1.5">
                  {sidebarItems.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      onClick={() => setIsSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-3 text-sm rounded-xl transition-colors ${
                          isActive
                            ? 'text-white bg-indigo-600 dark:bg-zinc-800 font-semibold border border-indigo-500 dark:border-zinc-700/60 shadow-xs'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 font-medium'
                        }`
                      }
                    >
                      <item.icon className="w-5 h-5" />
                      <span>{item.name}</span>
                    </NavLink>
                  ))}
                </nav>
              </div>

              {/* Mobile Drawer Footer */}
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/80 space-y-1.5">
                <div className="pb-2">
                  <ThemeToggle showLabel className="w-full justify-start px-3 py-2" />
                </div>
                <NavLink
                  to="/dashboard/profile"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl"
                >
                  <User className="w-4.5 h-4.5" />
                  <span>Profile</span>
                </NavLink>
                <NavLink
                  to="/dashboard/settings"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl"
                >
                  <Settings className="w-4.5 h-4.5" />
                  <span>Settings</span>
                </NavLink>
                <NavLink
                  to="/dashboard/support"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl"
                >
                  <HelpCircle className="w-4.5 h-4.5" />
                  <span>Support</span>
                </NavLink>
                <div className="px-3.5 pt-2 text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate">
                  {userEmail}
                </div>
                <div className="px-3.5 pt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Developed by{" "}
                  <a
                    href="https://gsaikowshik.is-a.dev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-zinc-800 dark:text-zinc-200 hover:underline"
                  >
                    GANDIKOTA SAIKOWSHIK
                  </a>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Nested Route Main Content Area */}
        <main
          className={`flex-1 p-3.5 sm:p-6 lg:p-8 bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 min-w-0 w-full overflow-x-hidden transition-all duration-200 ease-in-out ${
            isSidebarOpen ? 'md:ml-64' : 'md:ml-0'
          }`}
        >
          <ErrorBoundary>
            <Suspense fallback={<UniqueLoadingState variant="inline" sectionName={currentSectionTitle} />}>
              <div key={location.pathname} className="animate-section-enter min-h-full">
                <Outlet />
              </div>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
};

export default InstaRepoDashboardLayout;
