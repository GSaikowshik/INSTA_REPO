import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react';
import api, { getAuthHeaders } from '../api';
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
  Plus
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
    setLoading(true);
    setIsLoadingResumes(true);
    setIsLoadingPortfolios(true);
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
      }
      if (profileRes?.data?.parsed_data) {
        setProfile(profileRes.data.parsed_data);
      }
      if (resumesRes?.data && Array.isArray(resumesRes.data)) {
        setSavedResumes(resumesRes.data);
      }
      if (portfoliosRes?.data && Array.isArray(portfoliosRes.data)) {
        setSavedPortfolios(portfoliosRes.data);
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
    <div className="max-w-6xl mx-auto space-y-8 font-sans text-zinc-900 dark:text-zinc-100">
      
      {/* Objective 1: Welcome Header Banner */}
      <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 backdrop-blur-md p-6 sm:p-8 rounded-2xl shadow-sm dark:shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5 transition-colors">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            Welcome back, {userName}
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 font-normal leading-relaxed">
            Manage your career assets, AI resume profile, and developer tools from your central command center.
          </p>
        </div>

        <Link
          to="/dashboard/resume"
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all shrink-0 shadow-md cursor-pointer hover:shadow-indigo-500/25 hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Resume</span>
        </Link>
      </div>

      {/* Objective 2: Recent Assets Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Recent Resumes */}
        <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm dark:shadow-lg space-y-5 transition-colors">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 pb-3.5">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">Recent Resumes</h2>
            </div>
            <span className="text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800/80 px-2.5 py-0.5 rounded-full">
              {savedResumes.length} Saved
            </span>
          </div>

          <div className="space-y-2.5">
            {isLoadingResumes ? (
              <p className="text-sm text-zinc-500 py-8 text-center">Loading saved resumes...</p>
            ) : savedResumes.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">No resumes saved yet. Create your first resume to see it here.</p>
                <Link
                  to="/dashboard/resume"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Resume</span>
                </Link>
              </div>
            ) : (
              savedResumes.map((res) => (
                <div 
                  key={res.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/70 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
                >
                  <div className="space-y-1 min-w-0 flex-1 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 truncate block">
                        {res.title || "Untitled Resume"}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 font-mono">
                      {formatDate(res.updated_at || res.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/dashboard/resume?id=${res.id}`)}
                      className="px-3 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs sm:text-sm font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <Edit className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteResume(res.id)}
                      title="Delete Resume"
                      className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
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
        <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm dark:shadow-lg space-y-5 transition-colors">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 pb-3.5">
            <div className="flex items-center gap-2.5">
              <Code2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">Favorite Portfolios</h2>
            </div>
            <span className="text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800/80 px-2.5 py-0.5 rounded-full">
              {savedPortfolios.length} Configured
            </span>
          </div>

          <div className="space-y-2.5">
            {isLoadingPortfolios ? (
              <p className="text-sm text-zinc-500 py-8 text-center">Loading saved portfolios...</p>
            ) : savedPortfolios.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">No portfolios saved yet. Generate a web portfolio to see it here.</p>
                <Link
                  to="/dashboard/portfolio"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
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
                    className="flex items-center justify-between p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/70 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
                  >
                    <div className="space-y-1 min-w-0 flex-1 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 truncate block">
                          {port.title || "Untitled Portfolio"}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 font-mono">
                        Theme: {themeName}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/dashboard/portfolio?id=${port.id}`)}
                        className="px-3 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs sm:text-sm font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <Edit className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                        <span>Edit / Open</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePortfolio(port.id)}
                        title="Delete Portfolio"
                        className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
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

      {/* Objective 3: Profile Data Hub (CRUD Access) */}
      <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm dark:shadow-lg space-y-5 transition-colors">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">Central Profile Data Hub</h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-normal">
                Directly manage your underlying database records. Changes automatically update across all resumes and portfolios.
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
                className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/70 hover:border-indigo-300 dark:hover:border-zinc-700 flex flex-col justify-between space-y-4 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-zinc-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-200 font-mono">
                    {loading ? '...' : cat.count} {cat.label}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-200">{cat.title}</h3>
                  <Link
                    to="/dashboard/resume"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 mt-2 transition-colors"
                  >
                    <span>Edit / Manage</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Objective 4: Workspace Tools Grid */}
      <div className="space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">Workspace Tools</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* Tool 1: AI Resume Builder */}
          <Link
            to="/dashboard/resume"
            className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 hover:border-indigo-500/50 hover:bg-zinc-50 dark:hover:bg-zinc-900/80 transition-all duration-200 rounded-2xl p-6 shadow-sm dark:shadow-lg flex flex-col justify-between group hover:scale-[1.01]"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 flex items-center justify-center font-bold">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-white transition-colors">
                AI Resume Builder
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
                Parse PDF/Image resumes with Gemini AI, edit structured records, and export vector ATS PDFs.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-700 dark:group-hover:text-indigo-300">
              <span>Launch Tool</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Tool 2: Portfolio Generator */}
          <Link
            to="/dashboard/portfolio"
            className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 hover:border-emerald-500/50 hover:bg-zinc-50 dark:hover:bg-zinc-900/80 transition-all duration-200 rounded-2xl p-6 shadow-sm dark:shadow-lg flex flex-col justify-between group hover:scale-[1.01]"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center font-bold">
                <Code2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-white transition-colors">
                Portfolio Generator
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
                Generate interactive, responsive developer portfolio websites from your parsed database profile.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
              <span>Launch Tool</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Tool 3: Cover Letter Writer */}
          <Link
            to="/dashboard/cover-letter"
            className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 hover:border-purple-500/50 hover:bg-zinc-50 dark:hover:bg-zinc-900/80 transition-all duration-200 rounded-2xl p-6 shadow-sm dark:shadow-lg flex flex-col justify-between group hover:scale-[1.01]"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20 flex items-center justify-center font-bold">
                <Mail className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-purple-600 dark:group-hover:text-white transition-colors">
                Cover Letter Writer
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
                Tailor targeted cover letters to specific job descriptions with automated AI alignment.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-purple-600 dark:text-purple-400 group-hover:text-purple-700 dark:group-hover:text-purple-300">
              <span>Launch Tool</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Tool 4: ATS Score Evaluator */}
          <Link
            to="/dashboard/ats"
            className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 hover:border-amber-500/50 hover:bg-zinc-50 dark:hover:bg-zinc-900/80 transition-all duration-200 rounded-2xl p-6 shadow-sm dark:shadow-lg flex flex-col justify-between group hover:scale-[1.01]"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-white transition-colors">
                ATS Score Evaluator
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
                Analyze your resume against ATS scanner rules and keyword optimization metrics.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-amber-600 dark:text-amber-400 group-hover:text-amber-700 dark:group-hover:text-amber-300">
              <span>Launch Tool</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

        </div>
      </div>

    </div>
  );
};

export default DashboardOverview;
