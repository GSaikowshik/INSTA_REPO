import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useUser, useAuth } from '@clerk/clerk-react';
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
  const { user } = useUser();
  const { getToken } = useAuth();
  const [dbUser, setDbUser] = useState(null);
  const [personalInfo, setPersonalInfo] = useState(null);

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
    const fetchUserData = async () => {
      try {
        const headers = await getAuthHeaders(getToken);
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
    fetchUserData();
  }, [getToken]);

  const handleSignOut = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  const displayName = user?.fullName || personalInfo?.full_name || dbUser?.name || dbUser?.email?.split('@')[0] || "User";
  const userInitials = getInitials(displayName);
  const userEmail = user?.primaryEmailAddress?.emailAddress || dbUser?.email || personalInfo?.email || 'No Email';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans pt-14">
      {/* Fixed Top Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between z-40">
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Universal Sidebar Toggle Button (See / Unsee) */}
          <button
            type="button"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            className="p-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            aria-label={isSidebarOpen ? "Hide sidebar menu" : "Show sidebar menu"}
            title={isSidebarOpen ? "Hide sidebar menu (Unsee)" : "Show sidebar menu (See)"}
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="w-5 h-5 text-slate-700" />
            ) : (
              <PanelLeft className="w-5 h-5 text-slate-700" />
            )}
          </button>

          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded bg-slate-900 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
              IR
            </div>
            <span className="font-bold text-sm text-slate-900 tracking-tight">InstaRepo</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/profile"
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition-opacity"
            title="Manage Profile"
          >
            {displayName && (
              <span className="text-xs font-semibold text-slate-700 hidden sm:inline">
                {displayName}
              </span>
            )}
            <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              {userInitials}
            </div>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-md text-xs font-medium transition-colors cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Container Area */}
      <div className="flex-1 flex relative">
        {/* Desktop Fixed Stationary Sidebar (Stays fixed, never moves with scroll) */}
        <aside
          className={`fixed top-14 left-0 bottom-0 w-60 bg-slate-50 border-r border-slate-200 p-3 z-30 hidden md:flex md:flex-col justify-between overflow-y-auto transition-transform duration-200 ease-in-out ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
          }`}
          aria-label="Workspace Navigation"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between px-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <span>Workspace</span>
              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-0.5 rounded cursor-pointer"
                title="Hide sidebar (Unsee)"
                aria-label="Hide sidebar"
              >
                <PanelLeftClose className="w-3.5 h-3.5" />
              </button>
            </div>
            <nav className="space-y-0.5">
              {sidebarItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2 text-xs rounded-md transition-colors ${
                      isActive
                        ? 'text-slate-900 bg-white border border-slate-200 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
                    }`
                  }
                >
                  <item.icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Footer / User Actions */}
          <div className="pt-3 border-t border-slate-200 space-y-1 mt-auto">
            <NavLink
              to="/dashboard/profile"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                  isActive
                    ? 'text-slate-900 bg-white border border-slate-200 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
                }`
              }
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
            </NavLink>
            <NavLink
              to="/dashboard/settings"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                  isActive
                    ? 'text-slate-900 bg-white border border-slate-200 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
                }`
              }
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </NavLink>
            <NavLink
              to="/dashboard/support"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                  isActive
                    ? 'text-slate-900 bg-white border border-slate-200 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
                }`
              }
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Support</span>
            </NavLink>
            <div className="px-3 pt-2 pb-1 text-xs font-medium text-slate-500 truncate w-full block font-mono" title={userEmail}>
              {userEmail}
            </div>
          </div>
        </aside>

        {/* Mobile Slide-Over Sidebar Drawer Sheet */}
        {isSidebarOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
              onClick={() => setIsSidebarOpen(false)}
            />

            {/* Sidebar Sheet Panel */}
            <aside className="relative w-64 max-w-[80vw] bg-white border-r border-slate-200 p-4 flex flex-col justify-between h-full shadow-xl z-10 animate-in slide-in-from-left duration-200">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                      IR
                    </div>
                    <span className="font-bold text-sm text-slate-900">Workspace Menu</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSidebarOpen(false)}
                    className="p-1 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2">
                  Navigation
                </div>

                <nav className="space-y-1">
                  {sidebarItems.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      onClick={() => setIsSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2.5 text-xs rounded-md transition-colors ${
                          isActive
                            ? 'text-slate-900 bg-slate-100 font-bold border border-slate-200'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                        }`
                      }
                    >
                      <item.icon className="w-4 h-4 text-slate-500" />
                      <span>{item.name}</span>
                    </NavLink>
                  ))}
                </nav>
              </div>

              {/* Mobile Drawer Footer */}
              <div className="pt-4 border-t border-slate-100 space-y-1.5">
                <NavLink
                  to="/dashboard/profile"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-md"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  <span>Profile</span>
                </NavLink>
                <NavLink
                  to="/dashboard/settings"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-md"
                >
                  <Settings className="w-4 h-4 text-slate-500" />
                  <span>Settings</span>
                </NavLink>
                <NavLink
                  to="/dashboard/support"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-md"
                >
                  <HelpCircle className="w-4 h-4 text-slate-500" />
                  <span>Support</span>
                </NavLink>
                <div className="px-3 pt-2 text-[11px] font-mono text-slate-400 truncate">
                  {userEmail}
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Nested Route Main Content Area */}
        <main
          className={`flex-1 p-4 sm:p-6 bg-slate-50 min-w-0 transition-all duration-200 ease-in-out ${
            isSidebarOpen ? 'md:ml-60' : 'md:ml-0'
          }`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default InstaRepoDashboardLayout;

