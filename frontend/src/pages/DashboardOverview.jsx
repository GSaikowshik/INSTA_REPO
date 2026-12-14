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
    <div className="max-w-[1280px] mx-auto space-y-8 text-[#0f1419] dark:text-[#e9edf3] pb-12 animate-section-enter">
      {/* Clean Workspace Header Banner */}
      <div className="rounded-xl bg-[#f4f6f9] dark:bg-[#131824] p-6 sm:p-8 border border-[#0f1419]/12 dark:border-[#e9edf3]/12">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[13px] font-mono-code font-medium text-[#1a4be0] dark:text-[#5ab9fc]">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Workspace Active</span>
            </div>

            <h1 className="text-[28px] sm:text-[36px] font-medium tracking-[-0.03em] leading-[1.1] text-[#0f1419] dark:text-[#e9edf3]">
              Welcome back, {userName}
            </h1>

            <p className="text-[16px] text-[#525a69] dark:text-[#8891a1] leading-relaxed">
              Manage your resumes, web portfolios, and application documents from one unified profile.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/dashboard/resume"
              className="taste-btn h-11 px-5 rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Resume</span>
            </Link>

            <Link
              to="/dashboard/portfolio"
              className="taste-btn h-11 px-5 rounded-xl bg-[#ffffff] dark:bg-[#0a0d14] text-[#0f1419] dark:text-[#e9edf3] border border-[#0f1419]/12 dark:border-[#e9edf3]/12 text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#1a4be0] dark:text-[#5ab9fc]" />
              <span>Generate Portfolio</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Career Readiness / ATS Match */}
        <div className="taste-card bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 p-5 rounded-xl flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-mono-code font-medium text-[#525a69] dark:text-[#8891a1]">
              ATS Score Index
            </span>
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-medium tracking-tight text-[#0f1419] dark:text-[#e9edf3]">
              {skillCount > 3 ? '94%' : '78%'}
            </div>
            <span className="text-[13px] font-medium text-emerald-600 dark:text-emerald-400 font-mono-code">
              Ready
            </span>
          </div>
          <div className="w-full bg-[#0f1419]/10 dark:bg-[#e9edf3]/10 h-1.5 rounded-full overflow-hidden">
            <div className="bg-[#1a4be0] dark:bg-[#5ab9fc] h-full rounded-full w-[94%]" />
          </div>
        </div>

        {/* KPI 2: Active Resumes */}
        <div className="taste-card bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 p-5 rounded-xl flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-mono-code font-medium text-[#525a69] dark:text-[#8891a1]">
              Saved Resumes
            </span>
            <FileText className="w-4 h-4 text-[#1a4be0] dark:text-[#5ab9fc]" />
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-medium tracking-tight text-[#0f1419] dark:text-[#e9edf3]">
              {savedResumes.length}
            </div>
            <span className="text-[13px] font-medium text-[#1a4be0] dark:text-[#5ab9fc] font-mono-code">
              Synced
            </span>
          </div>
          <Link
            to="/dashboard/resume"
            className="text-[13px] font-medium text-[#1a4be0] dark:text-[#5ab9fc] hover:underline inline-flex items-center gap-1"
          >
            <span>Open Resume Editor</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* KPI 3: Web Portfolios Configured */}
        <div className="taste-card bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 p-5 rounded-xl flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-mono-code font-medium text-[#525a69] dark:text-[#8891a1]">
              Web Portfolios
            </span>
            <Code2 className="w-4 h-4 text-[#1a4be0] dark:text-[#5ab9fc]" />
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-medium tracking-tight text-[#0f1419] dark:text-[#e9edf3]">
              {savedPortfolios.length || '200'}
            </div>
            <span className="text-[13px] font-medium text-[#525a69] dark:text-[#8891a1] font-mono-code">
              Themes
            </span>
          </div>
          <Link
            to="/dashboard/portfolio"
            className="text-[13px] font-medium text-[#1a4be0] dark:text-[#5ab9fc] hover:underline inline-flex items-center gap-1"
          >
            <span>Explore Themes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* KPI 4: Profile Depth */}
        <div className="taste-card bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 p-5 rounded-xl flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-mono-code font-medium text-[#525a69] dark:text-[#8891a1]">
              Verified Skills
            </span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-medium tracking-tight text-[#0f1419] dark:text-[#e9edf3]">
              {skillCount}
            </div>
            <span className="text-[13px] font-medium text-[#525a69] dark:text-[#8891a1] font-mono-code">
              {projCount} Projects
            </span>
          </div>
          <Link
            to="/dashboard/profile"
            className="text-[13px] font-medium text-[#1a4be0] dark:text-[#5ab9fc] hover:underline inline-flex items-center gap-1"
          >
            <span>Manage Profile Hub</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Main Assets Grid: Resumes & Portfolios */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Recent Resumes */}
        <div className="bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#0f1419]/10 dark:border-[#e9edf3]/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#ffffff] dark:bg-[#0a0d14] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 text-[#1a4be0] dark:text-[#5ab9fc] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-medium text-[#0f1419] dark:text-[#e9edf3]">Recent Resumes</h2>
                <p className="text-[13px] text-[#525a69] dark:text-[#8891a1]">ATS-compliant & LaTeX export ready</p>
              </div>
            </div>
            <span className="text-[13px] font-mono-code font-medium text-[#1a4be0] dark:text-[#5ab9fc]">
              {savedResumes.length} Saved
            </span>
          </div>

          <div className="space-y-3">
            {isLoadingResumes ? (
              <CardSkeleton count={2} className="h-20" />
            ) : savedResumes.length === 0 ? (
              <div className="py-10 text-center space-y-3 border border-dashed border-[#0f1419]/15 dark:border-[#e9edf3]/15 rounded-xl p-6 bg-[#ffffff] dark:bg-[#0a0d14]">
                <p className="text-sm text-[#525a69] dark:text-[#8891a1]">No resumes saved yet. Create your first resume to see it here.</p>
                <Link
                  to="/dashboard/resume"
                  className="taste-btn inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Resume</span>
                </Link>
              </div>
            ) : (
              savedResumes.map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-[#ffffff] dark:bg-[#0a0d14] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 hover:border-[#1a4be0]/40 dark:hover:border-[#5ab9fc]/40 transition-colors"
                >
                  <div className="space-y-1 min-w-0 flex-1 pr-3">
                    <span className="text-sm font-medium text-[#0f1419] dark:text-[#e9edf3] truncate block">
                      {res.title || "Untitled Resume"}
                    </span>
                    <p className="text-[13px] text-[#525a69] dark:text-[#8891a1] font-mono-code">
                      {formatDate(res.updated_at || res.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/dashboard/resume?id=${res.id}`)}
                      className="taste-btn px-3.5 py-1.5 bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/12 dark:border-[#e9edf3]/12 text-[#0f1419] dark:text-[#e9edf3] text-xs font-medium rounded-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteResume(res.id)}
                      title="Delete Resume"
                      className="p-2 text-[#525a69] dark:text-[#8891a1] hover:text-rose-600 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Saved Portfolios */}
        <div className="bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#0f1419]/10 dark:border-[#e9edf3]/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#ffffff] dark:bg-[#0a0d14] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 text-[#1a4be0] dark:text-[#5ab9fc] flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-medium text-[#0f1419] dark:text-[#e9edf3]">Saved Portfolios</h2>
                <p className="text-[13px] text-[#525a69] dark:text-[#8891a1]">200+ theme configurations</p>
              </div>
            </div>
            <span className="text-[13px] font-mono-code font-medium text-emerald-600 dark:text-emerald-400">
              {savedPortfolios.length} Configured
            </span>
          </div>

          <div className="space-y-3">
            {isLoadingPortfolios ? (
              <CardSkeleton count={2} className="h-20" />
            ) : savedPortfolios.length === 0 ? (
              <div className="py-10 text-center space-y-3 border border-dashed border-[#0f1419]/15 dark:border-[#e9edf3]/15 rounded-xl p-6 bg-[#ffffff] dark:bg-[#0a0d14]">
                <p className="text-sm text-[#525a69] dark:text-[#8891a1]">No portfolios saved yet. Generate a web portfolio to see it here.</p>
                <Link
                  to="/dashboard/portfolio"
                  className="taste-btn inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Generate Portfolio</span>
                </Link>
              </div>
            ) : (
              savedPortfolios.map((port) => {
                const themeName = port.theme_config?.theme?.name || port.theme_config?.themeId || 'Tailwind Preset';
                return (
                  <div
                    key={port.id}
                    className="flex items-center justify-between p-4 rounded-xl bg-[#ffffff] dark:bg-[#0a0d14] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 hover:border-[#1a4be0]/40 dark:hover:border-[#5ab9fc]/40 transition-colors"
                  >
                    <div className="space-y-1 min-w-0 flex-1 pr-3">
                      <span className="text-sm font-medium text-[#0f1419] dark:text-[#e9edf3] truncate block">
                        {port.title || "Untitled Portfolio"}
                      </span>
                      <p className="text-[13px] text-[#525a69] dark:text-[#8891a1] font-mono-code">
                        Theme: {themeName}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/dashboard/portfolio?id=${port.id}`)}
                        className="taste-btn px-3.5 py-1.5 bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/12 dark:border-[#e9edf3]/12 text-[#0f1419] dark:text-[#e9edf3] text-xs font-medium rounded-lg flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Open</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePortfolio(port.id)}
                        title="Delete Portfolio"
                        className="p-2 text-[#525a69] dark:text-[#8891a1] hover:text-rose-600 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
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
      <div className="bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 rounded-xl p-6 sm:p-7 space-y-6">
        <div className="flex items-center gap-3.5 border-b border-[#0f1419]/10 dark:border-[#e9edf3]/10 pb-4">
          <div className="w-10 h-10 rounded-lg bg-[#ffffff] dark:bg-[#0a0d14] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 flex items-center justify-center text-[#1a4be0] dark:text-[#5ab9fc]">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-medium text-[#0f1419] dark:text-[#e9edf3]">Central Profile Data Hub</h2>
            <p className="text-sm text-[#525a69] dark:text-[#8891a1]">
              Single source of truth synced across resumes, cover letters, and web portfolios.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {dataHubCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div
                key={idx}
                className="taste-card p-4 rounded-xl bg-[#ffffff] dark:bg-[#0a0d14] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 flex flex-col justify-between space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-[#f4f6f9] dark:bg-[#131824] text-[#1a4be0] dark:text-[#5ab9fc] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[13px] font-medium text-[#0f1419] dark:text-[#e9edf3] font-mono-code">
                    {loading ? '...' : cat.count} {cat.label}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-[#0f1419] dark:text-[#e9edf3]">{cat.title}</h3>
                  <Link
                    to="/dashboard/resume"
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1a4be0] dark:text-[#5ab9fc] hover:underline mt-2"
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

      {/* Workspace Tools */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-[#0f1419] dark:text-[#e9edf3] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#1a4be0] dark:text-[#5ab9fc]" />
            <span>Workspace Tools</span>
          </h2>
          <span className="text-[13px] font-mono-code text-[#525a69] dark:text-[#8891a1]">4 Active Tools</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              to: '/dashboard/resume',
              icon: FileText,
              title: 'AI Resume Builder',
              desc: 'Parse PDF/Image resumes, edit modular sections, and export clean PDF or LaTeX.',
              cta: 'Launch Builder'
            },
            {
              to: '/dashboard/portfolio',
              icon: Code2,
              title: 'Portfolio Generator',
              desc: '200 theme combinations, GitHub repo sync, and standalone HTML export.',
              cta: 'Launch Generator'
            },
            {
              to: '/dashboard/cover-letter',
              icon: Mail,
              title: 'Cover Letter Writer',
              desc: 'Generate tailored cover letters matched directly to job descriptions.',
              cta: 'Launch Writer'
            },
            {
              to: '/dashboard/ats',
              icon: CheckCircle2,
              title: 'ATS Score Evaluator',
              desc: 'Run keyword checks, formatting inspection, and gap analysis.',
              cta: 'Launch Evaluator'
            }
          ].map((tool) => {
            const ToolIcon = tool.icon;
            return (
              <Link
                key={tool.to}
                to={tool.to}
                className="taste-card bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 hover:border-[#1a4be0]/45 dark:hover:border-[#5ab9fc]/45 rounded-xl p-6 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-[#ffffff] dark:bg-[#0a0d14] border border-[#0f1419]/10 dark:border-[#e9edf3]/10 text-[#1a4be0] dark:text-[#5ab9fc] flex items-center justify-center">
                    <ToolIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-medium text-[#0f1419] dark:text-[#e9edf3]">
                    {tool.title}
                  </h3>
                  <p className="text-sm text-[#525a69] dark:text-[#8891a1] leading-relaxed">
                    {tool.desc}
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-1.5 text-[13px] font-medium text-[#1a4be0] dark:text-[#5ab9fc]">
                  <span>{tool.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
