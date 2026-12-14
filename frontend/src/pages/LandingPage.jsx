import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth, useClerk, SignedIn, SignedOut, SignInButton, SignUpButton, UserButton } from '@clerk/clerk-react';
import {
  FileText,
  Globe,
  ArrowRight,
  FileCode2,
  BarChart3,
  Check,
  X,
  Menu
} from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { prefetchRoute } from '../utils/routePreloader';

function InstaRepoLogo({ className = "w-7 h-7" }) {
  return (
    <div className={`relative ${className} shrink-0 flex items-center justify-center`}>
      <img
        src="/favicon.png"
        alt="InstaRepo Logo"
        className="w-full h-full object-contain rounded-lg"
      />
    </div>
  );
}

function Reveal({ children, className = '', delay = 0 }) {
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
    return false;
  });
  const ref = useRef(null);

  useEffect(() => {
    if (isVisible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`transition-[opacity,transform] duration-600 will-change-[opacity,transform] ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const ATS_DEMO_ROLES = [
  {
    id: 'product',
    title: 'Product Manager',
    company: 'Tech & SaaS',
    keywords: ['Product Strategy', 'Roadmap', 'User Research', 'SQL', 'A/B Testing', 'Agile', 'Cross-Functional', 'KPIs', 'PRDs', 'Go-to-Market'],
    initialMatched: ['Product Strategy', 'Roadmap', 'User Research', 'A/B Testing', 'Agile']
  },
  {
    id: 'fullstack',
    title: 'Software Engineer',
    company: 'Engineering',
    keywords: ['TypeScript', 'React', 'PostgreSQL', 'Docker', 'REST APIs', 'Python', 'CI/CD', 'AWS', 'System Design', 'Testing'],
    initialMatched: ['TypeScript', 'React', 'PostgreSQL', 'Python', 'CI/CD']
  },
  {
    id: 'analyst',
    title: 'Business & Data Analyst',
    company: 'Finance & Ops',
    keywords: ['SQL', 'Excel', 'Tableau', 'Financial Modeling', 'Forecasting', 'Python', 'Stakeholder Mgmt', 'Power BI', 'ETL', 'Reporting'],
    initialMatched: ['SQL', 'Excel', 'Tableau', 'Forecasting', 'Reporting']
  }
];

const FAQ_ITEMS = [
  {
    q: 'Can I generate both a resume and a web portfolio from one profile?',
    a: 'Yes. Upload a resume once or enter your details manually. From that single profile, InstaRepo generates ATS-ready PDFs, Word (.docx), raw LaTeX (.tex) source, and a responsive personal portfolio site.'
  },
  {
    q: 'How does the ATS keyword matcher evaluate a resume?',
    a: 'It parses skills and phrasing from your resume, compares them directly against your target job description, and surfaces exact matches alongside missing requirements you can add before applying.'
  },
  {
    q: 'Can I export editable Word (.docx) or LaTeX (.tex) files?',
    a: 'Yes. Every template exports vector print PDFs, formatted Microsoft Word (.docx) files, and clean LaTeX (.tex) source ready for Overleaf or local compilation.'
  },
  {
    q: 'How does the portfolio generator work?',
    a: 'Add your projects, case studies, or optionally sync a public GitHub profile to build a clean, customizable portfolio website you can export as standalone HTML/CSS.'
  },
  {
    q: 'Is my resume data kept private?',
    a: 'Yes. Your parsed career data is tied strictly to your authenticated account and is never sold or shared with third-party advertisers.'
  }
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isSignedIn } = useAuth();
  const { openSignIn, openSignUp } = useClerk();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Trigger Clerk modal popup only when explicitly redirected from a protected route (?sign_in=true / ?sign_up=true)
  useEffect(() => {
    const rawRedirect = searchParams.get('redirect');
    const safeRedirect =
      rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
        ? rawRedirect
        : '/dashboard';

    if (isSignedIn) {
      if (rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')) {
        navigate(rawRedirect, { replace: true });
      }
      return;
    }

    const redirectOpts = { forceRedirectUrl: safeRedirect, fallbackRedirectUrl: safeRedirect };
    if (searchParams.get('sign_in') === 'true' && typeof openSignIn === 'function') {
      openSignIn(redirectOpts);
    } else if (searchParams.get('sign_up') === 'true' && typeof openSignUp === 'function') {
      openSignUp(redirectOpts);
    }
  }, [searchParams, isSignedIn, openSignIn, openSignUp, navigate]);

  // Product Showcase state right in the Hero: 'demo' | 'parser' | 'ats' | 'portfolio'
  const [activeTab, setActiveTab] = useState('demo');

  // ATS Playground state
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(0);
  const currentRole = ATS_DEMO_ROLES[selectedRoleIndex];
  const [activeKeywords, setActiveKeywords] = useState(currentRole.initialMatched);

  const toggleKeyword = (kw) => {
    if (activeKeywords.includes(kw)) {
      setActiveKeywords(activeKeywords.filter((k) => k !== kw));
    } else {
      setActiveKeywords([...activeKeywords, kw]);
    }
  };

  const handleRoleChange = (idx) => {
    setSelectedRoleIndex(idx);
    setActiveKeywords(ATS_DEMO_ROLES[idx].initialMatched);
  };

  const atsScore = Math.round((activeKeywords.length / currentRole.keywords.length) * 100);

  return (
    <div className="min-h-screen bg-[#ffffff] dark:bg-[#0a0d14] text-[#0f1419] dark:text-[#e9edf3] selection:bg-[#1a4be0]/15 dark:selection:bg-[#5ab9fc]/25 selection:text-[#1a4be0] dark:selection:text-[#e9edf3] antialiased overflow-x-hidden">
      {/* Fixed Navigation Header (borderless translucent top surface) */}
      <header className="fixed top-0 inset-x-0 z-50 h-[72px] bg-[#ffffff]/90 dark:bg-[#0a0d14]/90 backdrop-blur-md">
        <div className="max-w-[1280px] h-full mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="sr-only focus:not-sr-only focus:absolute focus:left-5 focus:top-4 focus:px-3 focus:py-2 focus:rounded-lg focus:bg-[#1a4be0] dark:focus:bg-[#5ab9fc] focus:text-white dark:focus:text-[#0a0d14] focus:text-sm focus:font-medium"
          >
            Skip to content
          </a>

          {/* Left: Logo Wordmark */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0" title="InstaRepo Home">
            <InstaRepoLogo className="w-7 h-7" />
            <span className="text-[19px] font-medium tracking-[-0.02em] text-[#0f1419] dark:text-[#e9edf3]">
              InstaRepo
            </span>
          </Link>

          {/* Center: Clean 1-Word Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium text-[#525a69] dark:text-[#8891a1]">
            <a href="#features" className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors">
              Features
            </a>
            <a href="#ats-simulator" className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors">
              Simulator
            </a>
            <a href="#comparison" className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors">
              Compare
            </a>
            <a href="#faq" className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors">
              FAQs
            </a>
          </nav>

          {/* Right: Theme + Auth Controls */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <ThemeToggle />

            <SignedIn>
              <div className="flex items-center gap-3">
                <Link
                  to="/dashboard"
                  onMouseEnter={() => prefetchRoute('/dashboard')}
                  onFocus={() => prefetchRoute('/dashboard')}
                  className="taste-btn h-11 px-5 rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14] text-[15px] font-medium inline-flex items-center gap-2"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <UserButton afterSignOutUrl="/" />
              </div>
            </SignedIn>

            <SignedOut>
              <div className="flex items-center gap-2">
                <SignInButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                  <button
                    type="button"
                    className="taste-btn h-11 px-4 rounded-xl text-[15px] font-medium text-[#525a69] dark:text-[#8891a1] hover:text-[#0f1419] dark:hover:text-[#e9edf3] cursor-pointer"
                  >
                    Sign in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                  <button
                    type="button"
                    className="taste-btn h-11 px-5 rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14] text-[15px] font-medium inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </SignUpButton>
              </div>
            </SignedOut>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="h-11 w-11 rounded-xl bg-[#f4f6f9] dark:bg-[#131824] flex items-center justify-center text-[#0f1419] dark:text-[#e9edf3] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Full-Width Sheet */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-x-0 top-[72px] bottom-0 bg-[#ffffff] dark:bg-[#0a0d14] px-5 py-6 flex flex-col justify-between z-40 overflow-y-auto">
            <nav className="space-y-2">
              {[
                { href: '#features', label: 'Features' },
                { href: '#ats-simulator', label: 'Simulator' },
                { href: '#comparison', label: 'Compare' },
                { href: '#faq', label: 'FAQs' }
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="h-14 px-4 rounded-xl bg-[#f4f6f9] dark:bg-[#131824] flex items-center justify-between text-base font-medium text-[#0f1419] dark:text-[#e9edf3]"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#525a69] dark:text-[#8891a1]" />
                </a>
              ))}
            </nav>

            <div className="pt-6 flex flex-col gap-3">
              <SignedIn>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="h-12 w-full rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14] font-medium text-base flex items-center justify-center gap-2"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </SignedIn>
              <SignedOut>
                <SignInButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="h-12 w-full rounded-xl bg-[#f4f6f9] dark:bg-[#131824] text-[#0f1419] dark:text-[#e9edf3] font-medium text-base cursor-pointer"
                  >
                    Sign in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="h-12 w-full rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14] font-medium text-base cursor-pointer"
                  >
                    Get Started Free
                  </button>
                </SignUpButton>
              </SignedOut>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* --- HERO WITH LIVE DEMO AT THE STARTING OF THE PAGE --- */}
        <section className="pt-[112px] pb-16 lg:pt-[128px] lg:pb-24 min-h-[min(100svh,880px)] flex items-center">
          <div className="max-w-[1280px] w-full mx-auto px-5 sm:px-8 lg:px-12 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column (5 cols): Claim, Fact, Lead, Actions */}
            <div className="lg:col-span-5 space-y-6 animate-hero-rise">
              <p className="text-[13px] font-mono-code font-medium text-[#1a4be0] dark:text-[#5ab9fc]">
                14+ A4 resume styles · PDF, DOCX & LaTeX · Web portfolio
              </p>

              <h1 className="text-[32px] sm:text-[48px] lg:text-[58px] font-medium tracking-[-0.04em] leading-[1.06] text-[#0f1419] dark:text-[#e9edf3]">
                Build your resume and portfolio in minutes.
              </h1>

              <p className="text-[17px] sm:text-[18px] text-[#525a69] dark:text-[#8891a1] leading-[1.55] max-w-[42ch]">
                Upload an existing resume or enter your experience once to export single-page ATS PDFs, Word docs, raw LaTeX, and a live personal website.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                {isSignedIn ? (
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    onMouseEnter={() => prefetchRoute('/dashboard')}
                    onFocus={() => prefetchRoute('/dashboard')}
                    className="taste-btn h-11 px-6 rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14] text-base font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Open Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <SignUpButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                    <button
                      type="button"
                      className="taste-btn h-11 px-6 rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14] text-base font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Get Started Free</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </SignUpButton>
                )}

                <a
                  href="#features"
                  className="taste-btn h-11 px-6 rounded-xl bg-[#f4f6f9] dark:bg-[#131824] text-[#0f1419] dark:text-[#e9edf3] text-base font-medium inline-flex items-center justify-center gap-2"
                >
                  <span>Explore Features</span>
                </a>
              </div>
            </div>

            {/* Right Column (7 cols): Live Product Demo at the Starting of the Page */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-[#f4f6f9] dark:bg-[#131824] p-2 sm:p-3 overflow-hidden shadow-lg">
                {/* Inline Tab Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1 sm:px-2 pb-2.5">
                  <span className="text-[12px] font-mono-code text-[#525a69] dark:text-[#8891a1] truncate">
                    instarepo.me/dashboard
                  </span>
                  <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#ffffff] dark:bg-[#0a0d14] text-[12px] font-medium w-full sm:w-auto">
                    {[
                      { id: 'demo', label: 'Live Demo' },
                      { id: 'parser', label: 'Resume' },
                      { id: 'ats', label: 'ATS Match' },
                      { id: 'portfolio', label: 'Portfolio' }
                    ].map((tab) => {
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`h-7 px-3 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                            isActive
                              ? 'bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14]'
                              : 'text-[#525a69] dark:text-[#8891a1] hover:text-[#0f1419] dark:hover:text-[#e9edf3]'
                          }`}
                        >
                          {tab.id === 'demo' && (
                            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white dark:bg-[#0a0d14]' : 'bg-emerald-500'}`} />
                          )}
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Showcase Content Area */}
                <div className="rounded-xl overflow-hidden bg-[#0a0d14]">
                  {activeTab === 'demo' ? (
                    <img
                      src="/demo.gif"
                      alt="InstaRepo Resume Builder and Portfolio Generator Live Demo"
                      className="w-full h-auto object-cover object-top block"
                      loading="eager"
                    />
                  ) : (
                    <div className="p-4 sm:p-7 bg-[#ffffff] dark:bg-[#0a0d14] space-y-5 min-h-[260px] sm:min-h-[320px] flex flex-col justify-between">
                      {activeTab === 'parser' && (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-mono-code text-[#525a69] dark:text-[#8891a1]">
                            <span className="flex items-center gap-2 min-w-0">
                              <FileText className="w-4 h-4 shrink-0 text-[#1a4be0] dark:text-[#5ab9fc]" />
                              <span className="truncate">resume_2026.pdf · 42 KB</span>
                            </span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">Parsed in 840ms</span>
                          </div>
                          <div className="space-y-3 text-xs sm:text-sm font-mono-code">
                            <div className="p-3.5 rounded-xl bg-[#f4f6f9] dark:bg-[#131824] break-words">
                              <span className="text-[#525a69] dark:text-[#8891a1]">personal_info: </span>
                              <span className="text-[#0f1419] dark:text-[#e9edf3] font-medium">Alex Rivera · Senior Systems Engineer</span>
                            </div>
                            <div className="p-3.5 rounded-xl bg-[#f4f6f9] dark:bg-[#131824] space-y-1.5">
                              <div className="text-[#0f1419] dark:text-[#e9edf3] font-medium">Staff Backend Engineer @ Datadog</div>
                              <p className="text-[#525a69] dark:text-[#8891a1] text-[13px] sm:text-[14px] font-sans">
                                Built distributed telemetry ingestion processing 1.4M events/sec in Go & Kafka.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'ats' && (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-mono-code text-[#525a69] dark:text-[#8891a1]">
                            <span>Target: Senior Engineer @ Stripe</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">94% Match</span>
                          </div>
                          <div className="space-y-2.5 text-xs sm:text-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-[#f4f6f9] dark:bg-[#131824]">
                              <span className="font-mono-code font-medium text-[#0f1419] dark:text-[#e9edf3]">Kubernetes & Docker</span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-mono-code font-medium flex items-center gap-1.5">
                                <Check className="w-4 h-4 shrink-0" /> Exact match
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-[#f4f6f9] dark:bg-[#131824]">
                              <span className="font-mono-code font-medium text-[#0f1419] dark:text-[#e9edf3]">Terraform / IaC</span>
                              <span className="text-amber-600 dark:text-amber-400 font-mono-code text-[12px] sm:text-[13px] font-medium">Recommended</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'portfolio' && (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-mono-code text-[#525a69] dark:text-[#8891a1]">
                            <span>Personal Web Portfolio</span>
                            <span className="text-[#1a4be0] dark:text-[#5ab9fc] font-medium">Static Export Ready</span>
                          </div>
                          <div className="p-4 rounded-xl bg-[#f4f6f9] dark:bg-[#131824] space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                              <span className="font-medium text-[#0f1419] dark:text-[#e9edf3]">alexrivera.me</span>
                              <span className="font-mono-code text-[13px] text-[#525a69] dark:text-[#8891a1]">200+ themes</span>
                            </div>
                            <p className="text-[14px] sm:text-[15px] text-[#525a69] dark:text-[#8891a1] leading-relaxed">
                              Showcase work highlights, case studies, or optional GitHub projects with dark and light theme modes.
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] sm:text-[13px] font-mono-code text-[#525a69] dark:text-[#8891a1]">
                        <span>Single-page A4 & Portfolio Ready</span>
                        <button
                          type="button"
                          onClick={() => setActiveTab('demo')}
                          className="text-[#1a4be0] dark:text-[#5ab9fc] font-medium hover:underline cursor-pointer"
                        >
                          Back to Live Demo
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- FEATURES (2x2 GRID, SPACED WITHOUT DIVIDER LINES) --- */}
        <section id="features" className="py-16 lg:py-24">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
            <Reveal>
              <div className="max-w-2xl space-y-3">
                <p className="text-[13px] font-mono-code font-medium text-[#1a4be0] dark:text-[#5ab9fc]">
                  Core Tools
                </p>
                <h2 className="text-[30px] sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.1] text-[#0f1419] dark:text-[#e9edf3]">
                  Four tools built around one career profile.
                </h2>
                <p className="text-[17px] text-[#525a69] dark:text-[#8891a1] leading-relaxed">
                  Keep your experience, projects, and skills in sync without re-formatting documents for every application.
                </p>
              </div>
            </Reveal>

            <div className="grid md:grid-cols-2 gap-6">
              {[
                {
                  icon: FileText,
                  title: 'Build ATS-ready resumes',
                  desc: 'Upload a PDF or fill out structured sections once. Reorder sections live and export print-ready single-page A4 resumes.',
                  metaLeft: 'PDF & DOCX',
                  metaRight: '14+ Font Styles'
                },
                {
                  icon: Globe,
                  title: 'Generate personal web portfolios',
                  desc: 'Turn your experience, projects, case studies, or GitHub repositories into a responsive portfolio website exported as clean HTML.',
                  metaLeft: 'HTML & Optional GitHub Sync',
                  metaRight: '200+ Theme Combinations'
                },
                {
                  icon: BarChart3,
                  title: 'Check ATS keyword coverage',
                  desc: 'Paste any job description to see matched keywords, missing stack terms, and actionable edits before submitting.',
                  metaLeft: 'Keyword Analysis',
                  metaRight: 'Real-Time Score'
                },
                {
                  icon: FileCode2,
                  title: 'Export compilable LaTeX',
                  desc: 'Download raw .tex source files styled with clean standard packages ready for Overleaf or local pdflatex.',
                  metaLeft: 'Overleaf Ready',
                  metaRight: 'Clean .tex Source'
                }
              ].map((feature, idx) => (
                <Reveal key={feature.title} delay={idx * 70}>
                  <div className="taste-card h-full p-7 sm:p-8 rounded-2xl bg-[#f4f6f9] dark:bg-[#131824] flex flex-col justify-between gap-8">
                    <div className="space-y-4">
                      <div className="w-10 h-10 rounded-xl bg-[#ffffff] dark:bg-[#0a0d14] flex items-center justify-center text-[#1a4be0] dark:text-[#5ab9fc]">
                        <feature.icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#0f1419] dark:text-[#e9edf3]">
                        {feature.title}
                      </h3>
                      <p className="text-[16px] text-[#525a69] dark:text-[#8891a1] leading-relaxed">
                        {feature.desc}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] sm:text-[13px] font-mono-code">
                      <span className="text-[#525a69] dark:text-[#8891a1]">{feature.metaLeft}</span>
                      <span className="text-[#1a4be0] dark:text-[#5ab9fc] font-medium">{feature.metaRight}</span>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* --- INTERACTIVE ATS SIMULATOR --- */}
        <section id="ats-simulator" className="py-16 lg:py-24">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 space-y-10">
            <Reveal>
              <div className="max-w-2xl space-y-3">
                <p className="text-[13px] font-mono-code font-medium text-[#1a4be0] dark:text-[#5ab9fc]">
                  Interactive Check
                </p>
                <h2 className="text-[30px] sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.1] text-[#0f1419] dark:text-[#e9edf3]">
                  Test keyword coverage live.
                </h2>
                <p className="text-[17px] text-[#525a69] dark:text-[#8891a1] leading-relaxed">
                  Select a target role and toggle skills below to see how keyword matching shifts your score.
                </p>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <div className="rounded-2xl bg-[#f4f6f9] dark:bg-[#131824] p-6 sm:p-9 space-y-8">
              {/* Role Selector */}
              <div className="flex flex-wrap gap-2.5">
                {ATS_DEMO_ROLES.map((role, idx) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleRoleChange(idx)}
                    className={`taste-btn h-10 px-4 rounded-xl text-[14px] font-medium cursor-pointer ${
                      selectedRoleIndex === idx
                        ? 'bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14]'
                        : 'bg-[#ffffff] dark:bg-[#0a0d14] text-[#525a69] dark:text-[#8891a1] hover:text-[#0f1419] dark:hover:text-[#e9edf3]'
                    }`}
                  >
                    {role.title}
                  </button>
                ))}
              </div>

              <div className="grid md:grid-cols-12 gap-8 items-start">
                {/* Skill Chips */}
                <div className="md:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] sm:text-[13px] font-mono-code text-[#525a69] dark:text-[#8891a1]">
                    <span>Target Role Keywords ({currentRole.company})</span>
                    <span>Click chip to toggle</span>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {currentRole.keywords.map((kw) => {
                      const isMatched = activeKeywords.includes(kw);
                      return (
                        <button
                          key={kw}
                          type="button"
                          onClick={() => toggleKeyword(kw)}
                          className={`taste-btn h-10 px-3.5 rounded-xl text-[14px] font-mono-code inline-flex items-center gap-2 cursor-pointer ${
                            isMatched
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium'
                              : 'bg-[#ffffff] dark:bg-[#0a0d14] text-[#525a69] dark:text-[#8891a1]'
                          }`}
                        >
                          {isMatched ? (
                            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <X className="w-4 h-4 text-[#525a69] dark:text-[#8891a1]" />
                          )}
                          <span>{kw}</span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-[13px] font-mono-code text-[#525a69] dark:text-[#8891a1] pt-1">
                    {activeKeywords.length} of {currentRole.keywords.length} keywords matched
                  </p>
                </div>

                {/* Score Readout */}
                <div className="md:col-span-4 p-6 rounded-2xl bg-[#ffffff] dark:bg-[#0a0d14] space-y-4">
                  <span className="text-[13px] font-mono-code text-[#525a69] dark:text-[#8891a1] block">
                    ATS Match Score
                  </span>
                  <div className="text-5xl font-medium tracking-tight text-[#0f1419] dark:text-[#e9edf3]">
                    {atsScore}%
                  </div>
                  <div className="w-full bg-[#f4f6f9] dark:bg-[#131824] h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        atsScore >= 80 ? 'bg-emerald-500' : atsScore >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${atsScore}%` }}
                    />
                  </div>
                  <p className="text-[15px] text-[#525a69] dark:text-[#8891a1] leading-relaxed">
                    {atsScore >= 80
                      ? 'Strong keyword coverage aligned with this job description.'
                      : 'Add the missing terms above into your project descriptions to raise your match.'}
                  </p>
                </div>
              </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* --- FORMATS & COMPARISON --- */}
        <section id="comparison" className="py-16 lg:py-24">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
            {/* 3 Format Cards */}
            <div className="space-y-8">
              <Reveal>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-[13px] font-mono-code font-medium text-[#1a4be0] dark:text-[#5ab9fc]">
                      Output Formats
                    </p>
                    <h2 className="text-[30px] sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.1] text-[#0f1419] dark:text-[#e9edf3]">
                      Recruiter-safe resumes and web portfolios.
                    </h2>
                  </div>
                  <p className="text-[16px] text-[#525a69] dark:text-[#8891a1] max-w-md">
                    Structured for applicant tracking parsers and clean across mobile and desktop viewports.
                  </p>
                </div>
              </Reveal>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    name: 'Harvard Classic Resume',
                    badge: '1-Page A4',
                    desc: 'Strict single-column typography, clear section hierarchy, and compact high-density spacing.',
                    tags: ['PDF', 'LaTeX', 'DOCX']
                  },
                  {
                    name: 'Personal Web Portfolio',
                    badge: 'Responsive Web',
                    desc: 'Live project and career showcase built from your experience, work samples, and optional GitHub sync.',
                    tags: ['Web App', 'HTML/CSS', 'Live URL']
                  },
                  {
                    name: 'Minimalist Professional Resume',
                    badge: 'Custom Fonts',
                    desc: 'Choose from Inter, IBM Plex, EB Garamond, Source Serif 4, Merriweather, or mono font pairings.',
                    tags: ['PDF', 'DOCX', 'LaTeX']
                  }
                ].map((tpl, idx) => (
                  <Reveal key={tpl.name} delay={idx * 70}>
                    <div className="taste-card h-full p-6 rounded-2xl bg-[#f4f6f9] dark:bg-[#131824] flex flex-col justify-between gap-6">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-mono-code">
                          <span className="text-[#0f1419] dark:text-[#e9edf3] font-medium">{tpl.name}</span>
                          <span className="text-[#1a4be0] dark:text-[#5ab9fc]">{tpl.badge}</span>
                        </div>
                        <p className="text-[15px] text-[#525a69] dark:text-[#8891a1] leading-relaxed">
                          {tpl.desc}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 text-[13px] font-mono-code">
                        {tpl.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-lg bg-[#ffffff] dark:bg-[#0a0d14] text-[#525a69] dark:text-[#8891a1]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            {/* Platform Comparison Table (Clean Surface Cards & Subtle Alternating Rows) */}
            <Reveal delay={80}>
              <div className="space-y-6">
                <div className="space-y-2">
                  <h3 className="text-[24px] sm:text-[28px] font-medium tracking-[-0.02em] text-[#0f1419] dark:text-[#e9edf3]">
                    How InstaRepo compares
                  </h3>
                  <p className="text-[16px] text-[#525a69] dark:text-[#8891a1]">
                    Built specifically for both ATS resume exports and personal portfolio websites across every field.
                  </p>
                </div>

                <div className="overflow-x-auto rounded-2xl bg-[#f4f6f9] dark:bg-[#131824] p-2 sm:p-3">
                  <table className="w-full min-w-[640px] text-left text-[15px] border-collapse">
                    <thead className="text-[13px] font-mono-code text-[#525a69] dark:text-[#8891a1]">
                      <tr>
                        <th className="p-4 sm:p-5 font-medium">Capability</th>
                        <th className="p-4 sm:p-5 font-medium text-[#1a4be0] dark:text-[#5ab9fc] bg-[#ffffff] dark:bg-[#0a0d14] rounded-t-xl">
                          InstaRepo
                        </th>
                        <th className="p-4 sm:p-5 font-medium">Canva</th>
                        <th className="p-4 sm:p-5 font-medium">Overleaf</th>
                        <th className="p-4 sm:p-5 font-medium">MS Word</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['Resume & Web Portfolio', 'Yes, 1-Click', 'No', 'No', 'No'],
                        ['ATS Keyword Matcher', 'Yes, Real-Time', 'No', 'Manual', 'No'],
                        ['Compilable LaTeX (.tex)', 'Included', 'No', 'Yes', 'No'],
                        ['GitHub Repo & Star Sync', '1-Click Sync', 'No', 'No', 'No'],
                        ['ATS-Safe Vector PDF', 'Guaranteed', 'Risky tables', 'Clean', 'Inconsistent'],
                        ['Free Availability', 'Free', 'Freemium', 'Free', 'Paid']
                      ].map(([cap, insta, canva, overleaf, word], rowIdx) => (
                        <tr
                          key={cap}
                          className={rowIdx % 2 === 1 ? 'bg-[#ffffff]/50 dark:bg-[#0a0d14]/40' : ''}
                        >
                          <td className="p-4 sm:p-5 font-medium text-[#0f1419] dark:text-[#e9edf3]">{cap}</td>
                          <td className={`p-4 sm:p-5 font-mono-code text-[14px] font-medium text-emerald-600 dark:text-emerald-400 bg-[#ffffff] dark:bg-[#0a0d14] ${rowIdx === 5 ? 'rounded-b-xl' : ''}`}>
                            {insta}
                          </td>
                          <td className="p-4 sm:p-5 font-mono-code text-[14px] text-[#525a69] dark:text-[#8891a1]">{canva}</td>
                          <td className="p-4 sm:p-5 font-mono-code text-[14px] text-[#525a69] dark:text-[#8891a1]">{overleaf}</td>
                          <td className="p-4 sm:p-5 font-mono-code text-[14px] text-[#525a69] dark:text-[#8891a1]">{word}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* --- FAQ (OPEN CARDS WITHOUT DIVIDER LINES) --- */}
        <section id="faq" className="py-16 lg:py-24">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <Reveal className="lg:col-span-4 space-y-3">
              <p className="text-[13px] font-mono-code font-medium text-[#1a4be0] dark:text-[#5ab9fc]">
                Questions
              </p>
              <h2 className="text-[30px] sm:text-[38px] font-medium tracking-[-0.03em] leading-[1.1] text-[#0f1419] dark:text-[#e9edf3]">
                Frequently asked questions.
              </h2>
              <p className="text-[16px] text-[#525a69] dark:text-[#8891a1] leading-relaxed">
                Straight answers about exports, ATS parsing, and data privacy.
              </p>
            </Reveal>

            <div className="lg:col-span-8 grid gap-4">
              {FAQ_ITEMS.map((item, idx) => (
                <Reveal key={item.q} delay={idx * 50}>
                  <div className="p-6 rounded-2xl bg-[#f4f6f9] dark:bg-[#131824] space-y-2">
                    <h3 className="text-[18px] font-medium text-[#0f1419] dark:text-[#e9edf3]">
                      {item.q}
                    </h3>
                    <p className="text-[16px] text-[#525a69] dark:text-[#8891a1] leading-relaxed max-w-[62ch]">
                      {item.a}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* --- CLOSING STATEMENT & FOOTER --- */}
      <footer className="py-16 lg:py-20 bg-[#f4f6f9] dark:bg-[#131824]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 space-y-16">
          {/* Closing Call to Action */}
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-[32px] sm:text-[48px] font-medium tracking-[-0.03em] leading-[1.08] text-[#0f1419] dark:text-[#e9edf3]">
                Build your resume and portfolio today.
              </h2>
              <p className="text-[17px] text-[#525a69] dark:text-[#8891a1]">
                Free to use. Export clean LaTeX, test your ATS score, and ship your portfolio in minutes.
              </p>
            </div>

            <div>
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="taste-btn h-12 px-7 rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14] font-medium text-base inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <SignUpButton mode="modal" forceRedirectUrl="/dashboard" fallbackRedirectUrl="/dashboard">
                  <button
                    type="button"
                    className="taste-btn h-12 px-7 rounded-xl bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14] font-medium text-base inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Get Started Free</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </SignUpButton>
              )}
            </div>
          </div>
          </Reveal>

          {/* Bottom Attribution & Links */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-[14px] text-[#525a69] dark:text-[#8891a1]">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <div className="flex items-center gap-2">
                <InstaRepoLogo className="w-6 h-6" />
                <span className="font-medium text-[#0f1419] dark:text-[#e9edf3]">InstaRepo</span>
                <span>© {new Date().getFullYear()}</span>
              </div>
              <span className="hidden sm:inline opacity-40">·</span>
              <span>
                Developed by{" "}
                <a
                  href="https://gsaikowshik.is-a.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="taste-link font-medium text-[#0f1419] dark:text-[#e9edf3]"
                >
                  GANDIKOTA SAIKOWSHIK
                </a>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 font-medium">
              <Link to="/privacy" className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors">
                Privacy
              </Link>
              <Link to="/terms" className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors">
                Terms
              </Link>
              <SignedIn>
                <Link to="/dashboard/support" className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors">
                  Support
                </Link>
              </SignedIn>
              <SignedOut>
                <SignInButton
                  mode="modal"
                  forceRedirectUrl="/dashboard/support"
                  fallbackRedirectUrl="/dashboard/support"
                >
                  <button
                    type="button"
                    className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors cursor-pointer"
                  >
                    Support
                  </button>
                </SignInButton>
              </SignedOut>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
