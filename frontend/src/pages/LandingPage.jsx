import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth, useClerk, SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/clerk-react';
import api from '../api';
import {
  FileText,
  Globe,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  ArrowRight,
  ChevronDown,
  FileCode2,
  BarChart3,
  Check,
  X,
  Menu,
  ExternalLink,
  Zap
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { prefetchRoute } from '../utils/routePreloader';

// Original Brand InstaRepo Logo Mark
function InstaRepoLogo({ className = "w-8 h-8" }) {
  return (
    <div className={`relative ${className} group-hover:scale-105 transition-transform duration-300 shrink-0 flex items-center justify-center`}>
      <img
        src="/favicon.png"
        alt="InstaRepo Original Logo"
        className="w-full h-full object-contain rounded-xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.15)]"
      />
    </div>
  );
}

// Scroll Reveal Wrapper Component
function Reveal({ children, className = '', delay = 0 }) {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    const current = domRef.current;
    if (current) observer.observe(current);
    return () => {
      if (current) observer.unobserve(current);
    };
  }, []);

  return (
    <div
      ref={domRef}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out transform ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-8 scale-[0.99]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

// Sample ATS Roles for interactive playground
const ATS_DEMO_ROLES = [
  {
    id: 'fullstack',
    title: 'Senior Full-Stack Engineer',
    company: 'Stripe / Linear',
    keywords: ['TypeScript', 'React 19', 'Next.js', 'PostgreSQL', 'Docker', 'GraphQL', 'Tailwind CSS', 'Redis', 'CI/CD', 'AWS'],
    initialMatched: ['TypeScript', 'React 19', 'Next.js', 'PostgreSQL', 'Tailwind CSS']
  },
  {
    id: 'backend',
    idRole: 'devops',
    title: 'Cloud & Infrastructure Engineer',
    company: 'Vercel / Datadog',
    keywords: ['Kubernetes', 'Terraform', 'Go', 'AWS', 'Docker', 'Prometheus', 'CI/CD', 'Python', 'Kafka', 'Linux'],
    initialMatched: ['Docker', 'AWS', 'Python', 'Linux', 'CI/CD']
  },
  {
    id: 'ml',
    title: 'AI / ML Systems Engineer',
    company: 'OpenAI / Anthropic',
    keywords: ['Python', 'PyTorch', 'CUDA', 'FastAPI', 'Distributed Systems', 'LLMs', 'Vector DBs', 'Docker', 'vLLM', 'Triton'],
    initialMatched: ['Python', 'PyTorch', 'FastAPI', 'LLMs', 'Docker']
  }
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isSignedIn } = useAuth();
  const { signOut, openSignIn, openSignUp } = useClerk();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Automatically redirect authenticated users straight into the workspace
  useEffect(() => {
    if (isSignedIn) {
      navigate('/dashboard');
    }
  }, [isSignedIn, navigate]);

  // Automatically trigger Clerk modal popup if redirected from a protected route
  useEffect(() => {
    if (isSignedIn) return;
    const redirectOpts = { forceRedirectUrl: '/dashboard', fallbackRedirectUrl: '/dashboard' };
    if (searchParams.get('sign_in') === 'true' && typeof openSignIn === 'function') {
      openSignIn(redirectOpts);
    } else if (searchParams.get('sign_up') === 'true' && typeof openSignUp === 'function') {
      openSignUp(redirectOpts);
    }
  }, [searchParams, isSignedIn, openSignIn, openSignUp]);

  const handleSignOut = async () => {
    try {
      if (typeof signOut === 'function') {
        await signOut();
      }
    } catch (_) {}
    navigate('/');
  };

  // Video / Product Showcase state
  const [activeTab, setActiveTab] = useState('both'); // 'both' | 'parser' | 'portfolio' | 'ats'
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef(null);

  // ATS Playground state
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(0);
  const currentRole = ATS_DEMO_ROLES[selectedRoleIndex];
  const [activeKeywords, setActiveKeywords] = useState(currentRole.initialMatched);

  // FAQ Accordion state
  const [openFaq, setOpenFaq] = useState(null);

  // Scroll detection for navbar popping effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleKeyword = (kw) => {
    if (activeKeywords.includes(kw)) {
      setActiveKeywords(activeKeywords.filter(k => k !== kw));
    } else {
      setActiveKeywords([...activeKeywords, kw]);
    }
  };

  const handleRoleChange = (idx) => {
    setSelectedRoleIndex(idx);
    setActiveKeywords(ATS_DEMO_ROLES[idx].initialMatched);
  };

  const atsScore = Math.round((activeKeywords.length / currentRole.keywords.length) * 100);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => setVideoError(true));
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleFullscreen = () => {
    if (videoRef.current && videoRef.current.requestFullscreen) {
      videoRef.current.requestFullscreen();
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 selection:bg-indigo-500/30 selection:text-indigo-600 dark:selection:text-white font-sans antialiased overflow-x-hidden transition-colors duration-200">
      {/* Background subtle radial ambient gradients */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-indigo-500/10 dark:from-indigo-500/12 via-violet-500/5 to-transparent blur-3xl opacity-70" />
        <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/5 blur-3xl opacity-40" />
      </div>

      {/* --- OVAL SHAPED FLOATING PILL NAVBAR WITH POPPING OUT EFFECT --- */}
      <div className="fixed top-3 sm:top-5 inset-x-0 mx-auto z-50 w-[95%] max-w-5xl transition-all duration-300">
        <header
          className={`relative transition-all duration-300 backdrop-blur-2xl ${
            mobileMenuOpen ? 'rounded-2xl sm:rounded-3xl' : 'rounded-full'
          } ${
            isScrolled
              ? 'bg-white/90 dark:bg-zinc-950/90 border border-zinc-200/90 dark:border-zinc-700/80 shadow-[0_16px_40px_-10px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.06)] dark:shadow-[0_16px_40px_-10px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.14)] scale-[0.99]'
              : 'bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/70 dark:border-zinc-700/60 shadow-[0_12px_36px_-6px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_36px_-6px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.1)] hover:shadow-xl'
          }`}
        >
          <div className="h-14 sm:h-16 px-3.5 sm:px-6 flex items-center justify-between">
            {/* Logo - Navigates to Landing Page */}
            <Link to="/" className="flex items-center gap-2 group shrink-0" title="InstaRepo Home">
              <InstaRepoLogo className="w-7 h-7 sm:w-8 sm:h-8" />
              <span className="font-extrabold tracking-tight text-zinc-900 dark:text-white text-base sm:text-lg">InstaRepo</span>
            </Link>

            {/* Desktop Simplified Nav Links: Features, Compare, FAQs */}
            <nav className="hidden md:flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300 font-semibold">
              <a
                href="#features"
                className="px-4 py-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-all"
              >
                Features
              </a>
              <a
                href="#comparison"
                className="px-4 py-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-all"
              >
                Compare
              </a>
              <a
                href="#faq"
                className="px-4 py-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-all"
              >
                FAQs
              </a>
            </nav>

            {/* Right Action / Auth: Sign In, Sign Out, or Register */}
            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle />

              <SignedIn>
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/dashboard"
                    onMouseEnter={() => prefetchRoute('/dashboard')}
                    onFocus={() => prefetchRoute('/dashboard')}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs sm:text-sm font-bold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all shadow-md hover:scale-[1.02]"
                  >
                    Dashboard <ArrowRight className="w-4 h-4" />
                  </Link>
                  <UserButton afterSignOutUrl="/" />
                </div>
              </SignedIn>

              <SignedOut>
                <div className="flex items-center gap-2">
                  <SignInButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                    <button
                      type="button"
                      className="text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white px-3.5 py-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold transition-all shadow-sm hover:scale-[1.02] cursor-pointer"
                    >
                      Register
                    </button>
                  </SignUpButton>
                </div>
              </SignedOut>
            </div>

            {/* Mobile Hamburger */}
            <div className="flex items-center gap-1.5 sm:gap-2 md:hidden">
              <ThemeToggle />
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 sm:p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Popout Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-zinc-200 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-2xl rounded-b-2xl sm:rounded-b-3xl px-5 py-5 space-y-3 shadow-2xl transition-colors">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-base font-semibold text-zinc-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-white py-2"
              >
                Features
              </a>
              <a
                href="#comparison"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-base font-semibold text-zinc-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-white py-2"
              >
                Compare
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-base font-semibold text-zinc-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-white py-2"
              >
                FAQs
              </a>
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-col gap-3">
                <SignedIn>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-3 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm shadow-md"
                  >
                    Go to Dashboard
                  </Link>
                  <div className="flex items-center justify-center py-1">
                    <UserButton afterSignOutUrl="/" />
                  </div>
                </SignedIn>
                <SignedOut>
                  <SignInButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-center py-2.5 rounded-full border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-semibold cursor-pointer"
                    >
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-center py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md cursor-pointer"
                    >
                      Register (Create Free Account)
                    </button>
                  </SignUpButton>
                </SignedOut>
              </div>
            </div>
          )}
        </header>
      </div>

      {/* --- HERO SECTION --- */}
      <section className="relative z-10 pt-28 pb-12 sm:pt-36 sm:pb-16 md:pt-44 md:pb-24 text-center px-4 max-w-5xl mx-auto">
        <Reveal>
          {/* Announcement Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700/70 mb-5 sm:mb-6 shadow-xs max-w-full">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span className="truncate">Create your Resume & Portfolio in one place</span>
          </div>
        </Reveal>

        <Reveal delay={100}>
          {/* Hero Headline */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-900 dark:text-white mb-4 sm:mb-6 leading-[1.2] max-w-4xl mx-auto">
            Build your resume and portfolio in minutes.
          </h1>
        </Reveal>

        <Reveal delay={200}>
          {/* Subtitle */}
          <p className="text-sm sm:text-base md:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto mb-6 sm:mb-8 font-normal leading-relaxed">
            Create clean, ATS-ready resumes and a personal portfolio website from your work experience and projects.
          </p>
        </Reveal>

        <Reveal delay={300}>
          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto">
            {isSignedIn ? (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                onMouseEnter={() => prefetchRoute('/dashboard')}
                onFocus={() => prefetchRoute('/dashboard')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm sm:text-base transition-all shadow-xl hover:shadow-indigo-500/30 hover:scale-[1.02] cursor-pointer"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            ) : (
              <SignUpButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                <button
                  type="button"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm sm:text-base transition-all shadow-xl hover:shadow-indigo-500/30 hover:scale-[1.02] cursor-pointer"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </SignUpButton>
            )}
            <a
              href="#showcase"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 sm:py-3.5 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold text-sm sm:text-base hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white transition-all shadow-md"
            >
              <Play className="w-4 h-4 fill-current text-indigo-600 dark:text-indigo-400" />
              Watch Demo
            </a>
          </div>

          <p className="text-xs sm:text-sm font-medium text-zinc-500 dark:text-zinc-400 mt-5 sm:mt-6">
            ✓ PDF & LaTeX Downloads &nbsp;·&nbsp; ✓ Web Portfolio &nbsp;·&nbsp; ✓ Free to Use
          </p>
        </Reveal>
      </section>

      {/* --- SHOWCASE / PRODUCT APP WINDOW WITH REVEAL --- */}
      <section id="showcase" className="relative z-10 max-w-5xl mx-auto px-4 pb-24">
        <Reveal delay={150}>
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-950/80 shadow-2xl overflow-hidden backdrop-blur-sm transition-colors">
            {/* Window Header */}
            <div className="h-14 border-b border-zinc-200 dark:border-zinc-800/80 px-3 sm:px-5 flex items-center justify-between gap-2 bg-zinc-100/70 dark:bg-zinc-900/60 overflow-x-auto custom-scrollbar">
              {/* macOS Window Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="w-3.5 h-3.5 rounded-full bg-rose-500/80" />
                <span className="w-3.5 h-3.5 rounded-full bg-amber-500/80" />
                <span className="w-3.5 h-3.5 rounded-full bg-emerald-500/80" />
                <span className="ml-2 text-xs font-mono text-zinc-500 hidden md:inline">instarepo.app/builder</span>
              </div>

              {/* Feature Tabs */}
              <div className="flex items-center gap-1 bg-zinc-200/70 dark:bg-zinc-900/90 p-1 rounded-full border border-zinc-300/60 dark:border-zinc-800 text-[11px] sm:text-xs shrink-0">
                <button
                  onClick={() => setActiveTab('both')}
                  className={`px-3.5 py-1.5 rounded-full font-semibold transition-colors cursor-pointer ${
                    activeTab === 'both'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab('parser')}
                  className={`px-3.5 py-1.5 rounded-full font-semibold transition-colors cursor-pointer ${
                    activeTab === 'parser'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  Resume Builder
                </button>
                <button
                  onClick={() => setActiveTab('ats')}
                  className={`px-3.5 py-1.5 rounded-full font-semibold transition-colors cursor-pointer ${
                    activeTab === 'ats'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  ATS Matcher
                </button>
                <button
                  onClick={() => setActiveTab('portfolio')}
                  className={`px-3.5 py-1.5 rounded-full font-semibold transition-colors cursor-pointer ${
                    activeTab === 'portfolio'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  Portfolio
                </button>
              </div>
            </div>

            {/* Window Body: Real Video Player or Fallback UI */}
            <div className="relative min-h-[460px] bg-zinc-50 dark:bg-zinc-950 flex flex-col justify-between">
              <video
                ref={videoRef}
                src="/demo.mp4"
                playsInline
                muted={isMuted}
                onError={() => setVideoError(true)}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                className={`w-full h-full object-cover absolute inset-0 ${videoError ? 'hidden' : 'block'}`}
              />

              {/* High-Fidelity UI Walkthrough */}
              {videoError && (
                <div className="p-4 sm:p-6 md:p-8 grid md:grid-cols-12 gap-5 sm:gap-6 items-stretch">
                  {/* Left Column: Interactive Tab Preview */}
                  <div className="md:col-span-7 bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-4 sm:p-6 flex flex-col justify-between shadow-sm">
                    {activeTab === 'both' && (
                      <div className="space-y-5">
                        <div className="flex items-center justify-between pb-3.5 border-b border-zinc-200 dark:border-zinc-800">
                          <span className="text-sm font-mono text-indigo-600 dark:text-indigo-400 font-bold">Single Profile Ingestion</span>
                          <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-300 dark:border-emerald-500/20 font-bold">
                            2 Outputs Generated
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Output 1: Resume */}
                          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/90 space-y-2.5">
                            <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-200 font-bold text-sm">
                              <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                              <span>Output 1: Resume</span>
                            </div>
                            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-sans">
                              14+ ATS-compliant templates, LaTeX (.tex) code, and print-vector PDF exports.
                            </p>
                            <span className="inline-block text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">96% ATS Match</span>
                          </div>

                          {/* Output 2: Portfolio */}
                          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/90 space-y-2.5">
                            <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-200 font-bold text-sm">
                              <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              <span>Output 2: Portfolio</span>
                            </div>
                            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-sans">
                              Live web app synced with your GitHub repositories, star counts, and custom themes.
                            </p>
                            <span className="inline-block text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">Deploy in 1 Click</span>
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm font-mono text-zinc-600 dark:text-zinc-400 flex items-center justify-between">
                          <span>github.com/developer-name</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓ Synced</span>
                        </div>
                      </div>
                    )}

                    {activeTab === 'parser' && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between pb-3.5 border-b border-zinc-200 dark:border-zinc-800">
                          <div className="flex items-center gap-2 text-sm font-mono text-zinc-600 dark:text-zinc-400">
                            <FileText className="w-4 h-4 text-emerald-500" />
                            <span>resume_2026.pdf · 42 KB</span>
                          </div>
                          <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-300 dark:border-emerald-500/20 font-bold">
                            Parsed in 840ms
                          </span>
                        </div>

                        <div className="space-y-2.5 text-xs sm:text-sm font-mono">
                          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/60">
                            <span className="text-zinc-500 dark:text-zinc-400">personal_info: </span>
                            <span className="text-zinc-900 dark:text-zinc-200 font-semibold">Alex Rivera · Senior Systems Engineer</span>
                          </div>
                          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/60">
                            <span className="text-zinc-500 dark:text-zinc-400">experience[0]: </span>
                            <span className="text-zinc-900 dark:text-zinc-200 font-semibold">Staff Backend Engineer @ Datadog</span>
                            <p className="text-zinc-600 dark:text-zinc-400 text-xs mt-1.5 font-sans leading-relaxed">
                              • Built distributed telemetry ingestion processing 1.4M events/sec.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'ats' && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between pb-3.5 border-b border-zinc-200 dark:border-zinc-800">
                          <span className="text-sm font-mono text-zinc-600 dark:text-zinc-400">Target: Senior Engineer @ Stripe</span>
                          <span className="text-sm font-mono text-emerald-600 dark:text-emerald-400 font-bold">94% ATS Match</span>
                        </div>
                        <div className="space-y-2.5 text-sm">
                          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800">
                            <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">Kubernetes & Docker</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold flex items-center gap-1">
                              <Check className="w-4 h-4" /> Exact match
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                            <span className="font-mono font-medium text-amber-800 dark:text-amber-300">Terraform / IaC</span>
                            <span className="text-amber-700 dark:text-amber-400 font-mono text-xs font-bold">Recommended injection</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'portfolio' && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between pb-3.5 border-b border-zinc-200 dark:border-zinc-800 text-sm font-mono text-zinc-600 dark:text-zinc-400">
                          <span>Live Developer Portfolio</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">Static Export Ready</span>
                        </div>
                        <div className="p-5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-bold text-zinc-900 dark:text-zinc-100">alexrivera.dev</span>
                            <span className="font-mono text-xs text-zinc-500">200+ theme combinations</span>
                          </div>
                          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                            Auto-synced 8 repositories, live GitHub star tracking, and responsive dark/light mode UI.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-500">
                      <span>⚡ Multimodal Engine</span>
                      <span>Zero formatting distortion</span>
                    </div>
                  </div>

                  {/* Right Column: Output Metrics */}
                  <div className="md:col-span-5 flex flex-col justify-between space-y-5">
                    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl space-y-3.5 shadow-sm">
                      <span className="text-xs sm:text-sm font-mono text-zinc-500 dark:text-zinc-400 font-bold block uppercase tracking-wider">Recruiter & ATS Status</span>
                      <div className="flex items-baseline gap-3">
                        <span className="text-4xl sm:text-5xl font-extrabold text-zinc-900 dark:text-white tracking-tight">96%</span>
                        <span className="text-xs sm:text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400">ATS Pass Likelihood</span>
                      </div>
                      <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full w-[96%]" />
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed pt-1">
                        Clean single-column structure and semantic keyword density ensure 100% parseability by Greenhouse, Lever, and Workday.
                      </p>
                    </div>

                    <div className="p-5 rounded-2xl bg-zinc-100 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800/60">
                      <div className="flex items-center justify-between text-xs font-mono text-zinc-600 dark:text-zinc-400 mb-2">
                        <span className="font-bold">Alternate Video Mode</span>
                        <span className="text-zinc-500">/demo.mp4</span>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        Save your video to <code className="text-zinc-800 dark:text-zinc-300 font-bold">frontend/public/demo.mp4</code> to stream it automatically right here.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Video Controls (when video is loaded) */}
              {!videoError && (
                <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-between text-zinc-300">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={togglePlay}
                      className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
                    </button>
                    <button
                      onClick={toggleMute}
                      className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    >
                      {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </button>
                    <span className="text-xs sm:text-sm font-mono text-zinc-200 font-semibold">InstaRepo Overview</span>
                  </div>
                  <button
                    onClick={handleFullscreen}
                    className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    <Maximize className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* --- CORE FEATURES --- */}
      <section id="features" className="max-w-6xl mx-auto px-4 py-20 border-t border-zinc-200 dark:border-zinc-900 transition-colors">
        <Reveal>
          <div className="max-w-2xl mb-14">
            <span className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Features</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white mt-2 mb-3">
              Everything you need for job applications.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-base sm:text-lg leading-relaxed">
              Create an ATS-friendly resume and a personal portfolio website from your experience and projects.
            </p>
          </div>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Resume Engine */}
          <Reveal delay={100}>
            <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 hover:border-indigo-400 dark:hover:border-zinc-700 transition-all flex flex-col justify-between h-full shadow-sm hover:shadow-md hover:scale-[1.01]">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-zinc-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-5">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2.5">1. Resume Builder</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                  Import an existing PDF or fill out your details once. Export clean, ATS-tested resumes ready for recruiters.
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between text-xs font-mono font-bold text-zinc-500">
                <span>LaTeX & PDF</span>
                <span className="text-indigo-600 dark:text-zinc-300">14+ Templates</span>
              </div>
            </div>
          </Reveal>

          {/* Card 2: Portfolio Engine */}
          <Reveal delay={200}>
            <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 hover:border-emerald-400 dark:hover:border-zinc-700 transition-all flex flex-col justify-between h-full shadow-sm hover:shadow-md hover:scale-[1.01]">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-zinc-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-5">
                  <Globe className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2.5">2. Portfolio Generator</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                  Turn your resume and GitHub repositories into a responsive personal portfolio with interactive project showcases.
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between text-xs font-mono font-bold text-zinc-500">
                <span>GitHub Sync</span>
                <span className="text-emerald-600 dark:text-zinc-300">200+ Themes</span>
              </div>
            </div>
          </Reveal>

          {/* Card 3: ATS Matcher */}
          <Reveal delay={300}>
            <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 hover:border-amber-400 dark:hover:border-zinc-700 transition-all flex flex-col justify-between h-full shadow-sm hover:shadow-md hover:scale-[1.01]">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-zinc-800 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-5">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2.5">3. ATS Keyword Matcher</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                  Compare your resume against any job description in real-time. Instantly see missing keywords and suggestions.
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between text-xs font-mono font-bold text-zinc-500">
                <span>Keyword Check</span>
                <span className="text-amber-600 dark:text-zinc-300">Instant Score</span>
              </div>
            </div>
          </Reveal>

          {/* Card 4: LaTeX Export */}
          <Reveal delay={400}>
            <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 hover:border-violet-400 dark:hover:border-zinc-700 transition-all flex flex-col justify-between h-full shadow-sm hover:shadow-md hover:scale-[1.01]">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-violet-50 dark:bg-zinc-800 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-5">
                  <FileCode2 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2.5">4. Export LaTeX & PDF</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                  Download clean LaTeX source code (.tex) or standard PDF. Easy to edit, save, or compile on Overleaf.
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between text-xs font-mono font-bold text-zinc-500">
                <span>Overleaf Ready</span>
                <span className="text-violet-600 dark:text-zinc-300">Clean .tex & PDF</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* --- LIVE INTERACTIVE ATS SIMULATOR --- */}
      <section id="ats-simulator" className="max-w-5xl mx-auto px-4 py-20">
        <Reveal>
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs sm:text-sm font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/10 px-3.5 py-1.5 rounded-full border border-emerald-300 dark:border-emerald-500/20">
              Interactive ATS Test
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mt-3 mb-2">
              Test the ATS Matching Engine
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-base sm:text-lg">
              Toggle your skills to see how applicant tracking systems score your resume against real job requirements.
            </p>
          </div>
        </Reveal>

        <Reveal delay={150}>
          <div className="rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/30 p-4 sm:p-7 md:p-10 shadow-xl transition-colors">
            {/* Role Switcher */}
            <div className="flex flex-wrap gap-2 sm:gap-2.5 mb-5 sm:mb-7 pb-4 sm:pb-6 border-b border-zinc-200 dark:border-zinc-800">
              {ATS_DEMO_ROLES.map((role, idx) => (
                <button
                  key={role.id}
                  onClick={() => handleRoleChange(idx)}
                  className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    selectedRoleIndex === idx
                      ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow-md scale-[1.02]'
                      : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {role.title}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-12 gap-6 md:gap-8 items-center">
              {/* Left: Skill Chips */}
              <div className="md:col-span-8 space-y-5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-mono text-zinc-600 dark:text-zinc-400 font-semibold">
                  <span>Job Description Keywords:</span>
                  <span>Click chip to toggle</span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {currentRole.keywords.map((kw) => {
                    const isMatched = activeKeywords.includes(kw);
                    return (
                      <button
                        key={kw}
                        onClick={() => toggleKeyword(kw)}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-mono transition-all flex items-center gap-2 border cursor-pointer ${
                          isMatched
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-bold'
                            : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:border-zinc-400'
                        }`}
                      >
                        {isMatched ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <X className="w-4 h-4 text-zinc-400" />}
                        <span>{kw}</span>
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs sm:text-sm text-zinc-500 font-mono pt-2 font-medium">
                  {activeKeywords.length} of {currentRole.keywords.length} target keywords detected in resume
                </p>
              </div>

              {/* Right: Score Gauge */}
              <div className="md:col-span-4 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 p-7 rounded-3xl text-center space-y-4">
                <span className="text-xs sm:text-sm font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">ATS Match Score</span>
                <div className="text-4xl sm:text-5xl font-bold text-zinc-900 dark:text-white tracking-tight">
                  {atsScore}%
                </div>
                <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      atsScore >= 80 ? 'bg-emerald-500' : atsScore >= 50 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${atsScore}%` }}
                  />
                </div>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-medium">
                  {atsScore >= 80
                    ? 'Strong match — high likelihood of bypassing recruiter keyword filters.'
                    : 'Missing critical keywords. Inject them into your project bullets to boost rank.'}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* --- TEMPLATES & PORTFOLIO SHOWCASE --- */}
      <section id="templates" className="max-w-6xl mx-auto px-4 py-20 border-t border-zinc-200 dark:border-zinc-900 transition-colors">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs sm:text-sm font-mono font-bold text-zinc-500 uppercase tracking-wider">Designs & Formats</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-1">
                Recruiter-tested resumes & responsive portfolios.
              </h2>
            </div>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base max-w-md mt-2 md:mt-0 font-normal leading-relaxed">
              Built with machine-readable layout rules for ATS scanners, and modern flexbox layouts for web portfolios.
            </p>
          </div>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Template 1 */}
          <Reveal delay={100}>
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-6 space-y-4 h-full shadow-sm">
              <div className="flex items-center justify-between text-xs sm:text-sm font-mono font-bold">
                <span className="text-zinc-900 dark:text-zinc-200">Harvard Classic Resume</span>
                <span className="text-zinc-500">1-Page ATS Standard</span>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                The battle-tested resume standard for tech roles. Clean serif/sans typography, strict horizontal dividers, and dense bullet formatting.
              </p>
              <div className="flex items-center gap-2 pt-2 text-xs font-mono font-bold text-zinc-500">
                <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">PDF</span>
                <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">LaTeX</span>
                <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">DOCX</span>
              </div>
            </div>
          </Reveal>

          {/* Template 2 */}
          <Reveal delay={200}>
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-6 space-y-4 h-full shadow-sm">
              <div className="flex items-center justify-between text-xs sm:text-sm font-mono font-bold">
                <span className="text-zinc-900 dark:text-zinc-200">Modern Developer Portfolio</span>
                <span className="text-emerald-600 dark:text-emerald-400">GitHub Synced</span>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                A live web portfolio generated from your repositories, star counts, and technical skills with instant static deployment.
              </p>
              <div className="flex items-center gap-2 pt-2 text-xs font-mono font-bold text-zinc-500">
                <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Web App</span>
                <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">HTML/CSS</span>
                <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Live URL</span>
              </div>
            </div>
          </Reveal>

          {/* Template 3 */}
          <Reveal delay={300}>
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-6 space-y-4 h-full shadow-sm">
              <div className="flex items-center justify-between text-xs sm:text-sm font-mono font-bold">
                <span className="text-zinc-900 dark:text-zinc-200">Modern Minimalist Resume</span>
                <span className="text-zinc-500">Geist Monospace</span>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Engineered for software engineers and systems architects. Highlights project metrics, open-source repositories, and tech stacks.
              </p>
              <div className="flex items-center gap-2 pt-2 text-xs font-mono font-bold text-zinc-500">
                <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">PDF</span>
                <span className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">LaTeX (.tex)</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* --- COMPARISON TABLE --- */}
      <section id="comparison" className="max-w-5xl mx-auto px-4 py-20 border-t border-zinc-200 dark:border-zinc-900 transition-colors">
        <Reveal>
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-xs sm:text-sm font-mono font-bold text-zinc-500 uppercase tracking-wider">Comparison</span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mt-1 mb-2">
              Why developers choose InstaRepo
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-base">
              The only platform that builds both your ATS-compliant resume and your personal portfolio.
            </p>
          </div>
        </Reveal>

        <Reveal delay={150}>
          <div className="flex sm:hidden items-center justify-center gap-1.5 text-xs text-zinc-500 font-mono mb-2.5">
            <span>← Swipe to compare all platforms →</span>
          </div>
          <div className="overflow-x-auto pb-4 custom-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[620px] text-left text-xs sm:text-sm border border-zinc-200 dark:border-zinc-800 rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg">
              <thead className="bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 font-mono border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="p-4 sm:p-5 font-bold">Capability</th>
                  <th className="p-4 sm:p-5 text-indigo-700 dark:text-white font-extrabold bg-indigo-50/50 dark:bg-zinc-800/70">InstaRepo</th>
                  <th className="p-4 sm:p-5 text-zinc-500">Canva</th>
                  <th className="p-4 sm:p-5 text-zinc-500">Overleaf</th>
                  <th className="p-4 sm:p-5 text-zinc-500">MS Word</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80 bg-white dark:bg-zinc-950 font-mono">
                <tr>
                  <td className="p-4 sm:p-5 text-zinc-900 dark:text-zinc-300 font-sans font-semibold">Generates Both Resume & Web Portfolio</td>
                  <td className="p-4 sm:p-5 text-emerald-600 dark:text-emerald-400 bg-indigo-50/20 dark:bg-zinc-900/30 font-bold">✓ Yes, in 1-Click</td>
                  <td className="p-4 sm:p-5 text-zinc-400">✗ No</td>
                  <td className="p-4 sm:p-5 text-zinc-400">✗ No</td>
                  <td className="p-4 sm:p-5 text-zinc-400">✗ No</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 text-zinc-900 dark:text-zinc-300 font-sans font-semibold">Live ATS Keyword Matcher</td>
                  <td className="p-4 sm:p-5 text-emerald-600 dark:text-emerald-400 bg-indigo-50/20 dark:bg-zinc-900/30 font-bold">✓ Yes, Real-Time</td>
                  <td className="p-4 sm:p-5 text-zinc-400">✗ No</td>
                  <td className="p-4 sm:p-5 text-zinc-400">✗ Manual</td>
                  <td className="p-4 sm:p-5 text-zinc-400">✗ No</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 text-zinc-900 dark:text-zinc-300 font-sans font-semibold">Compilable LaTeX (.tex) Export</td>
                  <td className="p-4 sm:p-5 text-emerald-600 dark:text-emerald-400 bg-indigo-50/20 dark:bg-zinc-900/30 font-bold">✓ Included</td>
                  <td className="p-4 sm:p-5 text-zinc-400">✗ No</td>
                  <td className="p-4 sm:p-5 text-emerald-600 dark:text-emerald-400">✓ Yes</td>
                  <td className="p-4 sm:p-5 text-zinc-400">✗ No</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 text-zinc-900 dark:text-zinc-300 font-sans font-semibold">GitHub Repo & Star Sync</td>
                  <td className="p-4 sm:p-5 text-emerald-600 dark:text-emerald-400 bg-indigo-50/20 dark:bg-zinc-900/30 font-bold">✓ 1-Click Sync</td>
                  <td className="p-4 sm:p-5 text-zinc-400">✗ No</td>
                  <td className="p-4 sm:p-5 text-zinc-400">✗ No</td>
                  <td className="p-4 sm:p-5 text-zinc-400">✗ No</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 text-zinc-900 dark:text-zinc-300 font-sans font-semibold">Vector ATS-Safe PDF</td>
                  <td className="p-4 sm:p-5 text-emerald-600 dark:text-emerald-400 bg-indigo-50/20 dark:bg-zinc-900/30 font-bold">✓ Guaranteed</td>
                  <td className="p-4 sm:p-5 text-red-500">✗ Risky tables</td>
                  <td className="p-4 sm:p-5 text-emerald-600 dark:text-emerald-400">✓ Clean</td>
                  <td className="p-4 sm:p-5 text-amber-500">⚠ Inconsistent</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 text-zinc-900 dark:text-zinc-300 font-sans font-semibold">Free Tier Availability</td>
                  <td className="p-4 sm:p-5 text-emerald-600 dark:text-emerald-400 bg-indigo-50/20 dark:bg-zinc-900/30 font-bold">✓ 100% Free</td>
                  <td className="p-4 sm:p-5 text-amber-500">Freemium paywall</td>
                  <td className="p-4 sm:p-5 text-emerald-600 dark:text-emerald-400">Free</td>
                  <td className="p-4 sm:p-5 text-zinc-400">Paid ($69/yr)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>

      {/* --- FAQ SECTION --- */}
      <section id="faq" className="max-w-3xl mx-auto px-4 py-20 border-t border-zinc-200 dark:border-zinc-900 transition-colors">
        <Reveal>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-8 text-center">
            Frequently Asked Questions
          </h2>
        </Reveal>

        <div className="space-y-4">
          {[
            {
              q: 'Can I really generate both a resume and a web portfolio?',
              a: 'Yes! InstaRepo ingests your career profile and GitHub repositories once. From that single dataset, it generates both recruiter-ready ATS resumes (PDF and LaTeX) and an interactive web portfolio website you can deploy directly.'
            },
            {
              q: 'How does the ATS keyword matcher work?',
              a: 'Our engine extracts tokens and semantic embeddings from your resume and compares them against target job descriptions. It verifies exact matches, variant tech stacks (e.g. Postgres vs PostgreSQL), and flags missing essential requirements without hallucinating.'
            },
            {
              q: 'Can I export raw LaTeX code for Overleaf?',
              a: 'Yes. You can download pure .tex files with a single click, completely styled with standard packages (geometry, hyperref, enumitem) ready to compile in Overleaf, TeXShop, or CLI pdflatex.'
            },
            {
              q: 'How does the GitHub portfolio generator work?',
              a: 'You enter your public GitHub username. InstaRepo fetches your pinned repositories, star counts, primary languages, and auto-generates a clean, responsive portfolio you can deploy anywhere.'
            },
            {
              q: 'Is my resume data kept private?',
              a: 'Yes. We do not sell user resumes or use your career data for public model training. Your data is strictly parsed to populate your personal account.'
            }
          ].map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Reveal key={idx} delay={idx * 60}>
                <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900/30 overflow-hidden transition-colors shadow-xs">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full text-left px-6 py-5 flex items-center justify-between text-base font-bold text-zinc-900 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-zinc-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-indigo-600 dark:text-zinc-200' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed border-t border-zinc-100 dark:border-zinc-800/60 font-normal">
                      {item.a}
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* --- BOTTOM CTA --- */}
      <section className="border-t border-zinc-200 dark:border-zinc-900 py-16 sm:py-24 px-4 transition-colors">
        <Reveal>
          <div className="max-w-3xl mx-auto text-center space-y-6 sm:space-y-7">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Build your resume and portfolio today.
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base md:text-lg max-w-xl mx-auto leading-relaxed">
              Free to use. Export clean LaTeX, test your ATS score, and deploy your personal portfolio in under 2 minutes.
            </p>
            <div className="pt-2 flex justify-center">
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 sm:py-4 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm sm:text-base transition-all shadow-xl hover:shadow-indigo-500/30 hover:scale-[1.02] cursor-pointer"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <SignUpButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                  <button
                    type="button"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 sm:py-4 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm sm:text-base transition-all shadow-xl hover:shadow-indigo-500/30 hover:scale-[1.02] cursor-pointer"
                  >
                    <span>Get Started Free</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </SignUpButton>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* --- MINIMAL FOOTER --- */}
      <footer className="border-t border-zinc-200 dark:border-zinc-900 py-8 sm:py-10 px-4 text-xs sm:text-sm font-medium text-zinc-500 dark:text-zinc-400 transition-colors">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <InstaRepoLogo className="w-6 h-6" />
              <span className="text-zinc-900 dark:text-zinc-200 font-bold font-sans">InstaRepo</span>
              <span>© {new Date().getFullYear()}</span>
            </div>
            <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
            <span>
              Developed by{" "}
              <a
                href="https://gsaikowshik.is-a.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-900 dark:text-zinc-100 font-semibold hover:underline transition-colors"
              >
                GANDIKOTA SAIKOWSHIK
              </a>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7">
            <Link to="/privacy" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">Terms</Link>
            <Link to="/support" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">Support</Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors flex items-center gap-1.5"
            >
              GitHub <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
