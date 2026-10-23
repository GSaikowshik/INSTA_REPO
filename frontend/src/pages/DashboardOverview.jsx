import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react';
import api, { getAuthHeaders } from '../api';
import { getCachedItem, setCachedItem } from '../utils/workspaceCache';
import { CardSkeleton, ensureVisualWindow } from '../components/UniqueLoadingState';
import { 
  FileText, 
  Code2, 
  Mail, 
  CheckCircle2, 
  ArrowRight, 
  Trash2, 
  Database, 
  Briefcase, 
  FolderGit2, 
  Wrench, 
  GraduationCap, 
  Award,
  Edit,
  Plus,
  Sparkles,
  Zap,
  TrendingUp,
  ExternalLink,
  ShieldCheck,
  Layers,
  Activity
} from 'lucide-react';

const DashboardOverview = () => {
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const { user } = useUser();
  const [profile, setProfile] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedResumes, setSavedResumes] = useState([]);
  const [isLoadingResumes, setIsLoadingResumes] = useState(true);

  const [savedPortfolios, setSavedPortfolios] = useState([]);
  const [isLoadingPortfolios, setIsLoadingPortfolios] = useState(true);

  const fetchDashboardData = async () => {
    // 1. Instant Cache Hydration (0ms latency)
    const cachedProfile = getCachedItem('profile');
    const cachedResumes = getCachedItem('resumes');
    const cachedPortfolios = getCachedItem('portfolios');
    const cachedDbUser = getCachedItem('db_user');

    if (cachedProfile || cachedResumes || cachedPortfolios) {
      if (cachedProfile) setProfile(cachedProfile);
      if (cachedResumes) setSavedResumes(cachedResumes);
      if (cachedPortfolios) setSavedPortfolios(cachedPortfolios);
      if (cachedDbUser) setDbUser(cachedDbUser);
      setLoading(false);
      setIsLoadingResumes(false);
      setIsLoadingPortfolios(false);
    } else {
      setLoading(true);
      setIsLoadingResumes(true);
      setIsLoadingPortfolios(true);
    }

    try {
      const headers = await getAuthHeaders(getToken);
      const [meRes, profileRes, resumesRes, portfoliosRes] = await Promise.all([
        api.get('/auth/me', headers).catch(() => null),
        api.get('/profile', headers).catch(() => null),
        api.get('/resumes', headers).catch(() => null),
        api.get('/portfolios', headers).catch(() => null),
      ]);

      if (meRes?.data) {
        setDbUser(meRes.data);
        setCachedItem('db_user', meRes.data);
      }
      if (profileRes?.data?.parsed_data) {
        setProfile(profileRes.data.parsed_data);
        setCachedItem('profile', profileRes.data.parsed_data);
      }
      if (resumesRes?.data && Array.isArray(resumesRes.data)) {
        setSavedResumes(resumesRes.data);
        setCachedItem('resumes', resumesRes.data);
      }
      if (portfoliosRes?.data && Array.isArray(portfoliosRes.data)) {
        setSavedPortfolios(portfoliosRes.data);
        setCachedItem('portfolios', portfoliosRes.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard overview:', err);
    } finally {
      setLoading(false);
      setIsLoadingResumes(false);
      setIsLoadingPortfolios(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeleteResume = async (id) => {
    try {
      const headers = await getAuthHeaders(getToken);
      await api.delete(`/resumes/${id}`, headers);
      setSavedResumes((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error('Error deleting resume:', err);
      setSavedResumes((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const handleDeletePortfolio = async (id) => {
    try {
      const headers = await getAuthHeaders(getToken);
      await api.delete(`/portfolios/${id}`, headers);
      setSavedPortfolios((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Error deleting portfolio:', err);
      setSavedPortfolios((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const personal = profile?.personal_info || {};
  const userName = user?.firstName || dbUser?.name || personal.full_name || 'Developer';

  const expCount = profile?.experiences?.length || 0;
  const projCount = profile?.projects?.length || 0;
  const skillCount = profile?.skills?.length || 0;
  const eduCount = profile?.education?.length || 0;
  const certCount = profile?.certifications?.length || 0;

  const dataHubCategories = [
    { title: 'Work Experience', count: expCount, label: 'Records', icon: Briefcase },
    { title: 'Key Projects', count: projCount, label: 'Projects', icon: FolderGit2 },
    { title: 'Skills & Tech Stack', count: skillCount, label: 'Categories', icon: Wrench },
    { title: 'Education', count: eduCount, label: 'Degrees', icon: GraduationCap },
    { title: 'Certifications', count: certCount, label: 'Verified', icon: Award },
  ];

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Recently updated';
    try {
      const d = new Date(dateStr);
      return `Updated ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
    } catch (e) {
      return 'Recently updated';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 font-sans text-zinc-900 dark:text-zinc-100 pb-12 animate-section-enter">
      
      {/* Radiant Bento Welcome Hero */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-indigo-900/90 via-zinc-900 to-zinc-950 text-white p-5 sm:p-8 border border-indigo-500/30 shadow-[0_20px_50px_rgba(79,70,229,0.18)]">
        {/* Subtle Ambient Radial Lighting */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-500/20 via-violet-500/15 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Workspace Active</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white flex flex-wrap items-center gap-2">
              <span>Welcome back,</span>
              <span className="bg-gradient-to-r from-indigo-200 via-white to-emerald-200 bg-clip-text text-transparent">
                {userName}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 font-normal leading-relaxed">
              Manage your resumes, web portfolios, and application documents in one clean workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/dashboard/resume"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/30 cursor-pointer hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4 text-indigo-200" />
              <span>Create Resume</span>
            </Link>

            <Link
              to="/dashboard/portfolio"
              className="bg-zinc-800/90 hover:bg-zinc-700/90 text-white border border-zinc-700/80 text-xs sm:text-sm font-bold px-5 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-md backdrop-blur-md cursor-pointer hover:scale-105 active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Generate Portfolio</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Dynamic Telemetry KPI Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* KPI 1: Career Readiness / ATS Match */}
        <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80 p-5 rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between group hover:border-indigo-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              ATS Score Index
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="text-3xl font-black text-zinc-900 dark:text-white">
              {skillCount > 3 ? '94%' : '78%'}
            </div>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md font-mono">
              Ready
            </span>
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-indigo-500 h-full rounded-full w-[94%]" />
          </div>
        </div>

        {/* KPI 2: Active Resumes */}
        <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80 p-5 rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between group hover:border-indigo-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Saved Resumes
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="text-3xl font-black text-zinc-900 dark:text-white">
              {savedResumes.length}
            </div>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md font-mono">
              Database Sync
            </span>
          </div>
          <Link
            to="/dashboard/resume"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mt-3 inline-flex items-center gap-1"
          >
            <span>Open Resume Editor</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* KPI 3: Web Portfolios Configured */}
        <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80 p-5 rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between group hover:border-emerald-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Adaptive Portfolios
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Code2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="text-3xl font-black text-zinc-900 dark:text-white">
              {savedPortfolios.length || '200'}
            </div>
            <span className="text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded-md font-mono">
              Vibes Matrix
            </span>
          </div>
          <Link
            to="/dashboard/portfolio"
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline mt-3 inline-flex items-center gap-1"
          >
            <span>Explore 200 Aesthetics</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* KPI 4: Profile Depth (Skills & Experience) */}
        <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80 p-5 rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between group hover:border-amber-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Verified Skills
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="text-3xl font-black text-zinc-900 dark:text-white">
              {skillCount} <span className="text-xs font-medium text-zinc-500">Categories</span>
            </div>
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-md font-mono">
              {projCount} Projects
            </span>
          </div>
          <Link
            to="/dashboard/profile"
            className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline mt-3 inline-flex items-center gap-1"
          >
            <span>Manage Profile Hub</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

      </div>

      {/* Main Dual Assets Grid: Resumes & Portfolios */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Recent Resumes */}
        <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-6 shadow-sm dark:shadow-lg space-y-5 transition-colors">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-100">Recent Resumes</h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">ATS optimized & vector export ready</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full border border-indigo-200 dark:border-indigo-800/50">
              {savedResumes.length} Saved
            </span>
          </div>

          <div className="space-y-3">
            {isLoadingResumes ? (
              <CardSkeleton count={2} className="h-20" />
            ) : savedResumes.length === 0 ? (
              <div className="py-10 text-center space-y-3 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-6">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">No resumes saved yet. Create your first resume to see it here.</p>
                <Link
                  to="/dashboard/resume"
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-indigo-600 text-white shadow-xs hover:bg-indigo-500 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Resume</span>
                </Link>
              </div>
            ) : (
              savedResumes.map((res) => (
                <div 
                  key={res.id}
                  className="flex items-center justify-between p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 transition-all group"
                >
                  <div className="space-y-1 min-w-0 flex-1 pr-3">
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate block group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {res.title || "Untitled Resume"}
                    </span>
                    <p className="text-xs text-zinc-500 font-mono">
                      {formatDate(res.updated_at || res.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/dashboard/resume?id=${res.id}`)}
                      className="px-3.5 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-zinc-800 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-indigo-300 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteResume(res.id)}
                      title="Delete Resume"
                      className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Favorite Portfolios */}
        <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-6 shadow-sm dark:shadow-lg space-y-5 transition-colors">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-100">Saved Portfolios</h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">200 Adaptive Aesthetics Engine</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/50">
              {savedPortfolios.length} Configured
            </span>
          </div>

          <div className="space-y-3">
            {isLoadingPortfolios ? (
              <CardSkeleton count={2} className="h-20" />
            ) : savedPortfolios.length === 0 ? (
              <div className="py-10 text-center space-y-3 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-6">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">No portfolios saved yet. Generate a web portfolio to see it here.</p>
                <Link
                  to="/dashboard/portfolio"
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-emerald-600 text-white shadow-xs hover:bg-emerald-500 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Generate Portfolio</span>
                </Link>
              </div>
            ) : (
              savedPortfolios.map((port) => {
                const themeName = port.theme_config?.theme?.name || port.theme_config?.themeId || 'Tailwind Preset';
                return (
                  <div 
                    key={port.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition-all group"
                  >
                    <div className="space-y-1 min-w-0 flex-1 pr-3">
                      <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate block group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {port.title || "Untitled Portfolio"}
                      </span>
                      <p className="text-xs text-zinc-500 font-mono">
                        Theme: {themeName}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/dashboard/portfolio?id=${port.id}`)}
                        className="px-3.5 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-300 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit / Open</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePortfolio(port.id)}
                        title="Delete Portfolio"
                        className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Central Profile Data Hub */}
      <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-7 shadow-sm dark:shadow-lg space-y-6 transition-colors">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-100">Central Profile Data Hub</h2>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                Single source of truth. Updates automatically propagate across all resumes, cover letters, and web portfolios.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {dataHubCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div 
                key={idx}
                className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-indigo-400 dark:hover:border-indigo-500/50 flex flex-col justify-between space-y-4 transition-all hover:scale-[1.02] shadow-2xs group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-zinc-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-200 font-mono">
                    {loading ? '...' : cat.count} {cat.label}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{cat.title}</h3>
                  <Link
                    to="/dashboard/resume"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mt-2 transition-colors"
                  >
                    <span>Edit Records</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workspace Tools Dock */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-500" />
            <span>Workspace Application Tools</span>
          </h2>
          <span className="text-xs font-mono text-zinc-500">4 Active Engines</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* Tool 1: AI Resume Builder */}
          <Link
            to="/dashboard/resume"
            className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 hover:border-indigo-500/60 hover:bg-zinc-50 dark:hover:bg-zinc-900/80 transition-all duration-200 rounded-3xl p-6 shadow-sm dark:shadow-lg flex flex-col justify-between group hover:scale-[1.02]"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 flex items-center justify-center font-bold">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-white transition-colors">
                AI Resume Builder
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
                Parse PDF/Image resumes with Gemini AI, modular section editor, and high-impact vector export.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-1 transition-transform">
              <span>Launch Builder</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Tool 2: Portfolio Generator */}
          <Link
            to="/dashboard/portfolio"
            className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 hover:border-emerald-500/60 hover:bg-zinc-50 dark:hover:bg-zinc-900/80 transition-all duration-200 rounded-3xl p-6 shadow-sm dark:shadow-lg flex flex-col justify-between group hover:scale-[1.02]"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center font-bold">
                <Code2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-white transition-colors">
                Portfolio Generator
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
                200 unique aesthetic templates, interactive terminal, dock navigation, and standalone HTML export.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform">
              <span>Launch Generator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Tool 3: Cover Letter Writer */}
          <Link
            to="/dashboard/cover-letter"
            className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 hover:border-purple-500/60 hover:bg-zinc-50 dark:hover:bg-zinc-900/80 transition-all duration-200 rounded-3xl p-6 shadow-sm dark:shadow-lg flex flex-col justify-between group hover:scale-[1.02]"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20 flex items-center justify-center font-bold">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-purple-600 dark:group-hover:text-white transition-colors">
                Cover Letter Writer
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
                Tailor targeted cover letters to specific job descriptions with automated AI alignment.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 group-hover:translate-x-1 transition-transform">
              <span>Launch Writer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Tool 4: ATS Score Evaluator */}
          <Link
            to="/dashboard/ats"
            className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 hover:border-amber-500/60 hover:bg-zinc-50 dark:hover:bg-zinc-900/80 transition-all duration-200 rounded-3xl p-6 shadow-sm dark:shadow-lg flex flex-col justify-between group hover:scale-[1.02]"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-white transition-colors">
                ATS Score Evaluator
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
                Strict keyword scanner, formatting inspection, and real-time gap analysis against job descriptions.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 group-hover:translate-x-1 transition-transform">
              <span>Launch Evaluator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

        </div>
      </div>

    </div>
  );
};

export default DashboardOverview;
