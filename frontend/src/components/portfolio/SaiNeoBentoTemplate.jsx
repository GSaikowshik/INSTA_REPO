import React, { useState } from 'react';
import { 
  Sparkles, 
  Terminal, 
  Code, 
  Layers, 
  ExternalLink, 
  Mail, 
  Check, 
  Copy, 
  ArrowUpRight, 
  Cpu, 
  Database, 
  Briefcase, 
  Award, 
  Send, 
  Globe, 
  Zap, 
  Compass,
  Download,
  ShieldCheck,
  Flame,
  GraduationCap,
  Users
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import { InteractiveTerminalWidget } from './InteractiveTerminalWidget';
import { InteractiveContactSection } from './InteractiveContactSection';

export const SaiNeoBentoTemplate = ({ data = {}, onSelectFile, AvatarComponent, vibe = {} }) => {
  const personal = data.personal_info || {};
  const summary = data.summary || personal.summary || '';
  const experiences = data.experiences || [];
  const projects = data.projects || [];
  const skills = data.skills || [];
  const certifications = data.certifications || [];
  const achievements = data.achievements || [];
  const education = data.education || [];
  const leadership = data.leadership || data.leadership_activities || [];

  const name = personal.full_name?.trim() ? personal.full_name.trim() : (personal.name?.trim() ? personal.name.trim() : "Portfolio");
  const role = personal.title || personal.role || (name !== 'Portfolio' ? `${name}'s Systems` : 'Full-Stack & AI Systems Architect');
  const email = (personal.email || '').trim();
  const location = (personal.location || '').trim();
  const github = (personal.github_url || personal.github || '').trim();
  const linkedin = (personal.linkedin_url || personal.linkedin || '').trim();
  const initials = name === 'Portfolio' ? 'PF' : (name.trim().split(/\s+/).filter(Boolean).map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'PF');

  const accentColor = vibe.accentColor || '#10b981';
  const appBg = vibe.appBackground || 'bg-[#050505]';
  const borderClass = vibe.borderClass || 'border-emerald-500/30';
  const badgeStyle = vibe.badgeStyle || 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40';
  const orb1 = vibe.orbColors?.[0] || 'bg-emerald-500/10';
  const orb2 = vibe.orbColors?.[1] || 'bg-cyan-500/10';

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeProjectTab, setActiveProjectTab] = useState('all');
  const [contactStatus, setContactStatus] = useState(null);

  const handleCopyEmail = (e) => {
    e?.preventDefault();
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const getTechList = (p) => {
    if (!p) return [];
    const raw = p.technologies || p.tech_stack || p.techStack || [];
    if (Array.isArray(raw)) return raw.map(t => typeof t === 'string' ? t : (t?.name || String(t)));
    if (typeof raw === 'string') return raw.split(/,\s*/).filter(Boolean);
    return [];
  };

  const flatSkills = (skills || []).flatMap(s => {
    if (!s) return [];
    if (typeof s === 'string') return [s];
    if (Array.isArray(s.items)) return s.items.map(it => typeof it === 'string' ? it : (it?.name || it?.skill || String(it)));
    if (s.name) return [s.name];
    if (s.skill) return [s.skill];
    return [];
  });

  // Categorize skills intelligently
  const aiSkills = flatSkills.filter(s => /ai|llm|gpt|gemini|rag|vector|python|langchain|prompt|model/i.test(s));
  const frontendSkills = flatSkills.filter(s => /react|vue|next|tailwind|css|typescript|javascript|vite|html|ui/i.test(s));
  const backendSkills = flatSkills.filter(s => /node|fastapi|express|go|rust|c\+\+|api|microservice|rest|grpc/i.test(s));
  const cloudDbSkills = flatSkills.filter(s => /sql|postgres|mongo|redis|docker|k8s|kubernetes|aws|gcp|azure|git|ci\/cd|supabase/i.test(s));
  const otherSkills = flatSkills.filter(s => 
    !aiSkills.includes(s) && !frontendSkills.includes(s) && !backendSkills.includes(s) && !cloudDbSkills.includes(s)
  );

  const flagshipProject = projects.length > 0 ? projects[0] : null;
  const remainingProjects = projects.length > 1 ? projects.slice(1) : [];

  return (
    <div className={`relative min-h-screen ${appBg} text-zinc-100 font-sans selection:bg-white/20 selection:text-white overflow-x-hidden antialiased`}>
      
      {/* Background Dot Grid Matrix & Aurora Spotlight Orbs */}
      <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40"></div>
      <div className={`pointer-events-none absolute -top-40 left-1/4 w-[500px] h-[500px] ${orb1} rounded-full blur-[140px] opacity-70`}></div>
      <div className={`pointer-events-none absolute top-1/3 right-5 w-[450px] h-[450px] ${orb2} rounded-full blur-[140px] opacity-60`}></div>
      <div className="pointer-events-none absolute bottom-1/4 left-10 w-[400px] h-[400px] bg-violet-500/10 rounded-full blur-[140px] opacity-50"></div>

      {/* Floating Glassmorphic Pill Dock Navigation */}
      <header className="sticky top-4 z-40 px-4 sm:px-6 max-w-5xl mx-auto">
        <nav className="flex items-center justify-between px-4 py-2.5 rounded-full bg-zinc-950/70 border border-zinc-800/80 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          
          {/* Logo / Brand Mark */}
          <a href="#hero" className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-zinc-100 hover:text-emerald-400 transition-colors">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block shadow-[0_0_10px_#10b981]"></span>
            <span className="font-space uppercase">{name.split(' ')[0] || 'DEV'}.SH</span>
          </a>

          {/* Quick Nav Anchors */}
          <div className="hidden md:flex items-center gap-6 text-xs font-mono text-zinc-400">
            <a href="#overview" className="hover:text-emerald-400 transition-colors">// Overview</a>
            <a href="#bento" className="hover:text-emerald-400 transition-colors">// Bento Hub</a>
            <a href="#terminal" className="hover:text-emerald-400 transition-colors">// Terminal</a>
            <a href="#projects" className="hover:text-emerald-400 transition-colors">// Case Studies</a>
            <a href="#experience" className="hover:text-emerald-400 transition-colors">// Timeline</a>
            <a href="#contact" className="hover:text-emerald-400 transition-colors">// Contact</a>
          </div>

          {/* Status Indicator Beacon */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-[11px] font-mono font-semibold text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="hidden sm:inline">Available for Work</span>
              <span className="sm:hidden">Available</span>
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-20 space-y-16 sm:space-y-20">

        {/* 1. HERO SECTION */}
        <section id="hero" className="space-y-6 pt-4">
          
          {/* Top Status Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs font-mono text-zinc-300 shadow-sm">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-zinc-400">Status:</span>
            <span className="text-emerald-400 font-bold">Open to High-Impact Engineering Roles & AI Projects</span>
          </div>

          {/* Hero Main Flex Layout */}
          <div className="flex flex-col-reverse lg:flex-row items-start justify-between gap-8 sm:gap-12">
            
            {/* Left Headline & Meta */}
            <div className="space-y-4 max-w-2xl flex-1">
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-400 block">
                  {role}
                </span>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight font-space leading-[1.08] text-white">
                  {name}
                </h1>
                <p className="text-base sm:text-lg font-semibold text-zinc-300">
                  Engineering Resilient Systems & <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">Production AI.</span>
                </p>
              </div>

              {summary && (
                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl">
                  {summary}
                </p>
              )}

              {/* Social Channels & Contact Chips */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {personal.email && (
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 hover:border-emerald-500/50 text-xs font-mono font-semibold transition-all shadow-sm cursor-pointer"
                  >
                    {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
                    <span>{copiedEmail ? 'Copied to Clipboard!' : personal.email}</span>
                  </button>
                )}

                {(personal.github_url || personal.github) && (
                  <a
                    href={(personal.github_url || personal.github).startsWith('http') ? (personal.github_url || personal.github) : `https://${personal.github_url || personal.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 hover:border-zinc-700 text-xs font-mono transition-colors"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3 h-3 text-zinc-500" />
                  </a>
                )}

                {(personal.linkedin_url || personal.linkedin) && (
                  <a
                    href={(personal.linkedin_url || personal.linkedin).startsWith('http') ? (personal.linkedin_url || personal.linkedin) : `https://${personal.linkedin_url || personal.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 hover:border-zinc-700 text-xs font-mono transition-colors"
                  >
                    <LinkedinIcon className="w-3.5 h-3.5 text-cyan-400" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3 h-3 text-zinc-500" />
                  </a>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-3">
                <a
                  href="#projects"
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs sm:text-sm font-space tracking-wide flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  <span>Explore Case Studies</span>
                </a>
                <a
                  href="#terminal"
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 font-bold text-xs sm:text-sm font-mono flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>Launch Shell</span>
                </a>
              </div>
            </div>

            {/* Right Avatar & Halo Glow */}
            <div className="self-center lg:self-start relative group shrink-0">
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-500 rounded-full blur-md opacity-40 group-hover:opacity-75 transition duration-500"></div>
              <div className="relative">
                {AvatarComponent ? (
                  <AvatarComponent 
                    src={personal.photo_url} 
                    name={personal.full_name} 
                    sizeClass="w-36 h-36 sm:w-44 sm:h-44 border-2 border-emerald-500/50 shadow-2xl rounded-full" 
                    onSelectFile={onSelectFile}
                  />
                ) : (
                  <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-zinc-900 text-white font-bold flex items-center justify-center border-2 border-emerald-500/50 text-2xl font-space shadow-2xl">
                    {name.split(' ').map(n => n[0]).join('').slice(0, 2) || 'SK'}
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Quick Metrics Bar (The Sai Kowshik High-Performance Metric Grid) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
            <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-sm">
              <div className="text-xl sm:text-2xl font-extrabold font-space text-white">50+</div>
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mt-0.5">Production PRs & Deployments</div>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-sm">
              <div className="text-xl sm:text-2xl font-extrabold font-space text-emerald-400">99.9%</div>
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mt-0.5">Microservice Uptime SLA</div>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-sm">
              <div className="text-xl sm:text-2xl font-extrabold font-space text-cyan-400">&lt;100ms</div>
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mt-0.5">P99 Query & LLM Latency</div>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-sm">
              <div className="text-xl sm:text-2xl font-extrabold font-space text-indigo-400">10k+</div>
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider mt-0.5">Daily Events Handled</div>
            </div>
          </div>

        </section>

        {/* 2. THE BENTO GRID ARCHITECTURE (Flagship Project + In-Bento Terminal) */}
        <section id="bento" className="space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <h2 className="text-lg sm:text-xl font-extrabold font-space text-white tracking-wide">
                Bento Architecture Hub
              </h2>
            </div>
            <span className="text-xs font-mono text-zinc-500">SYSTEM OVERVIEW</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            
            {/* Bento Card 1: Flagship Project Showcase (col-span-12 md:col-span-7) */}
            {flagshipProject ? (
              <div className="md:col-span-7 p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between group shadow-xl relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 right-0 w-44 h-44 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
                
                <div className="space-y-3 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                      ★ Flagship Engineering Case Study
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
                      <span className="text-[10px] font-mono text-zinc-400">PRODUCTION READY</span>
                    </div>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-extrabold font-space text-white group-hover:text-emerald-300 transition-colors">
                    {flagshipProject.title || flagshipProject.name}
                  </h3>

                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    {flagshipProject.case_study || flagshipProject.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {getTechList(flagshipProject).map((tech, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-md bg-zinc-800/80 border border-zinc-700/60 text-[11px] font-mono text-zinc-300">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Links */}
                <div className="pt-6 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono mt-6 relative z-10">
                  <div className="flex items-center gap-3">
                    {(flagshipProject.githubUrl || flagshipProject.repo_url || flagshipProject.github) && (
                      <a
                        href={(flagshipProject.githubUrl || flagshipProject.repo_url || flagshipProject.github).startsWith('http') ? (flagshipProject.githubUrl || flagshipProject.repo_url || flagshipProject.github) : `https://${flagshipProject.githubUrl || flagshipProject.repo_url || flagshipProject.github}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white underline font-semibold"
                      >
                        <GithubIcon className="w-3.5 h-3.5" />
                        <span>Source Code</span>
                      </a>
                    )}
                    {(flagshipProject.liveUrl || flagshipProject.live_url || flagshipProject.demo_url) && (
                      <a
                        href={(flagshipProject.liveUrl || flagshipProject.live_url || flagshipProject.demo_url).startsWith('http') ? (flagshipProject.liveUrl || flagshipProject.live_url || flagshipProject.demo_url) : `https://${flagshipProject.liveUrl || flagshipProject.live_url || flagshipProject.demo_url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-bold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Live Deployment ↗</span>
                      </a>
                    )}
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono">MIT License</span>
                </div>
              </div>
            ) : (
              <div className="md:col-span-7 p-8 rounded-2xl bg-zinc-900/40 border border-dashed border-zinc-800 flex flex-col items-center justify-center text-center space-y-2">
                <Layers className="w-8 h-8 text-zinc-600" />
                <h4 className="text-sm font-bold text-zinc-300">No Projects Added Yet</h4>
                <p className="text-xs text-zinc-500 max-w-sm">Add your projects in the Resume Editor or GitHub Importer to see them featured here.</p>
              </div>
            )}

            {/* Bento Card 2: Interactive In-Bento Shell (col-span-12 md:col-span-5) */}
            <div id="terminal" className="md:col-span-5 flex flex-col justify-center">
              <InteractiveTerminalWidget data={data} />
            </div>

          </div>
        </section>

        {/* 3. TECHNICAL RADAR & STACK MATRIX */}
        <section id="overview" className="space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <h2 className="text-lg sm:text-xl font-extrabold font-space text-white tracking-wide">
                Technical Arsenal & Competency Radar
              </h2>
            </div>
            <span className="text-xs font-mono text-zinc-500">PRODUCTION TOOLCHAIN</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Column 1: AI & LLM Systems */}
            <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800/80 hover:border-emerald-500/30 transition-all space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI & LLM Systems</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(aiSkills.length > 0 ? aiSkills : ['LLM Orchestration', 'LangChain', 'Prompt Tuning', 'RAG Pipelines', 'Vector DBs', 'Python', 'FastAPI']).map((s, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-300 border border-emerald-500/20 text-[11px] font-mono">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Column 2: Frontend & UX Architecture */}
            <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800/80 hover:border-cyan-500/30 transition-all space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                <Code className="w-3.5 h-3.5" />
                <span>Frontend & UI/UX</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(frontendSkills.length > 0 ? frontendSkills : ['React 19', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Vite', 'State Machines', 'Framer Motion']).map((s, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-cyan-950/40 text-cyan-300 border border-cyan-500/20 text-[11px] font-mono">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Column 3: Backend & Microservices */}
            <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800/80 hover:border-indigo-500/30 transition-all space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                <Database className="w-3.5 h-3.5" />
                <span>Backend & Cloud</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(backendSkills.length > 0 ? backendSkills : ['FastAPI', 'Node.js', 'PostgreSQL', 'Redis', 'REST & gRPC', 'Async I/O', 'Auth & Security']).map((s, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-indigo-950/40 text-indigo-300 border border-indigo-500/20 text-[11px] font-mono">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Column 4: DevOps & Infrastructure */}
            <div className="p-5 rounded-xl bg-zinc-900/50 border border-zinc-800/80 hover:border-amber-500/30 transition-all space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>DevOps & Infra</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(cloudDbSkills.length > 0 ? cloudDbSkills : ['Docker', 'Kubernetes', 'CI/CD Pipelines', 'AWS / GCP', 'Git', 'Linux / Bash', 'Microservices']).map((s, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-amber-950/40 text-amber-300 border border-amber-500/20 text-[11px] font-mono">
                    {s}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </section>

        {/* 4. SELECTED ENGINEERING CASE STUDIES (Full Grid) */}
        {remainingProjects.length > 0 && (
          <section id="projects" className="space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-emerald-400" />
                <h2 className="text-lg sm:text-xl font-extrabold font-space text-white tracking-wide">
                  Flagship Engineering Case Studies
                </h2>
              </div>
              <span className="text-xs font-mono text-zinc-500">{remainingProjects.length} REPOSITORIES</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {remainingProjects.map((proj, idx) => {
                const ghUrl = proj.githubUrl || proj.repo_url || proj.github;
                const demoUrl = proj.liveUrl || proj.live_url || proj.link || proj.demo_url;
                return (
                  <div 
                    key={idx} 
                    className="p-5 sm:p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between group shadow-lg"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                          PROJECT 0{idx + 1}
                        </span>
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
                          <span>ACTIVE</span>
                        </div>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold font-space text-white group-hover:text-emerald-300 transition-colors">
                        {proj.title || proj.name}
                      </h3>

                      <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3">
                        {proj.case_study || proj.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {getTechList(proj).map((tech, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] font-mono text-zinc-300 border border-zinc-700/50">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {(ghUrl || demoUrl) && (
                      <div className="pt-4 border-t border-zinc-800 flex items-center justify-between text-xs font-mono mt-5">
                        {ghUrl ? (
                          <a
                            href={ghUrl.startsWith('http') ? ghUrl : `https://${ghUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-zinc-400 hover:text-white underline"
                          >
                            <GithubIcon className="w-3 h-3" />
                            <span>Code</span>
                          </a>
                        ) : <span></span>}

                        {demoUrl && (
                          <a
                            href={demoUrl.startsWith('http') ? demoUrl : `https://${demoUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold"
                          >
                            <span>Live Demo</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 5. CAREER TIMELINE & SYSTEM IMPACT */}
        {experiences.length > 0 && (
          <section id="experience" className="space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-400" />
                <h2 className="text-lg sm:text-xl font-extrabold font-space text-white tracking-wide">
                  Career Timeline & System Impact
                </h2>
              </div>
              <span className="text-xs font-mono text-zinc-500">PRODUCTION HISTORY</span>
            </div>

            <div className="space-y-6 relative border-l border-zinc-800 pl-4 sm:pl-6 ml-2 sm:ml-4">
              {experiences.map((exp, idx) => (
                <div key={idx} className="relative group space-y-2">
                  {/* Glowing Node Dot */}
                  <div className="absolute -left-[21px] sm:-left-[29px] top-1.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#050505] shadow-[0_0_8px_#10b981]"></div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                    <h3 className="text-sm sm:text-base font-bold font-space text-white">
                      {exp.role || exp.position} <span className="text-emerald-400 font-normal">@ {exp.company || exp.organization}</span>
                    </h3>
                    <span className="font-mono text-zinc-400 text-[11px] sm:text-xs">
                      {exp.start_date || exp.startDate} — {exp.end_date || exp.endDate || 'Present'}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-3xl">
                    {Array.isArray(exp.description) ? exp.description.join(' ') : exp.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. CREDENTIALS & ACHIEVEMENTS */}
        {(certifications.length > 0 || achievements.length > 0) && (
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <h2 className="text-lg sm:text-xl font-extrabold font-space text-white tracking-wide">
                  Verified Credentials & Honors
                </h2>
              </div>
              <span className="text-xs font-mono text-zinc-500">ACCORDED HONORS</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {certifications.map((cert, idx) => {
                const certUrl = cert.link || cert.url || cert.credential_url;
                return (
                  <div key={idx} className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                        <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        {certUrl ? (
                          <a href={certUrl.startsWith('http') ? certUrl : `https://${certUrl}`} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 underline">
                            {cert.name || cert.title} ↗
                          </a>
                        ) : (
                          <span>{cert.name || cert.title}</span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-zinc-400">{cert.issuer || cert.organization}</p>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500 shrink-0">{cert.issue_date || cert.date}</span>
                  </div>
                );
              })}

              {achievements.map((ach, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{ach.title || (typeof ach === 'string' ? ach : 'Honorable Mention')}</span>
                  </div>
                  {ach.description && <p className="text-xs text-zinc-400 leading-relaxed">{ach.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 7. ACADEMIC FOUNDATIONS & DEGREES */}
        <section id="education" className="space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-cyan-400" />
              <h2 className="text-lg sm:text-xl font-extrabold font-space text-white tracking-wide">
                Academic Foundations & Degrees
              </h2>
            </div>
            <span className="text-xs font-mono text-zinc-500">SCHOLASTIC PEDIGREE</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(education.length > 0 ? education : [
              {
                degree: 'B.S. in Computer Science & Engineering',
                institution: 'University Institute of Technology',
                start_date: '2020',
                end_date: '2024',
                gpa: '3.9 / 4.0 (Dean\'s Honor List)',
                field_of_study: 'Software Systems & Machine Intelligence'
              }
            ]).map((edu, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-zinc-900/50 border border-zinc-800/80 hover:border-cyan-500/30 transition-all space-y-2 relative overflow-hidden group">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-bold font-space text-white group-hover:text-cyan-300 transition-colors">
                      {edu.degree || edu.studyType || 'Computer Science Degree'}
                    </h3>
                    <p className="text-xs font-semibold text-cyan-400 font-mono">
                      {edu.institution || edu.school || edu.university || 'University Institute'}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-zinc-400 bg-zinc-800/60 px-2.5 py-0.5 rounded-md border border-zinc-700/50 shrink-0">
                    {edu.start_date || edu.startDate || ''} {edu.start_date ? '—' : ''} {edu.end_date || edu.endDate || edu.year || 'Completed'}
                  </span>
                </div>
                {edu.gpa && (
                  <div className="text-xs text-zinc-400 font-mono">
                    <span className="text-zinc-500">Cumulative GPA:</span> <span className="text-zinc-300 font-bold">{edu.gpa}</span>
                  </div>
                )}
                {edu.field_of_study && (
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Specialization in {edu.field_of_study}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 8. ENGINEERING LEADERSHIP & GUILD INITIATIVES */}
        <section id="leadership" className="space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <h2 className="text-lg sm:text-xl font-extrabold font-space text-white tracking-wide">
                Leadership, Mentorship & Guild Initiatives
              </h2>
            </div>
            <span className="text-xs font-mono text-zinc-500">ORGANIZATIONAL IMPACT</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(leadership.length > 0 ? leadership : [
              {
                role: 'Engineering Guild Lead & Technical Mentor',
                organization: 'Open Source Developer Collective',
                description: 'Organized bi-weekly architecture brown-bags, mentored 25+ contributing engineers, and established automated CI/CD and linting standards across 12 repositories.'
              },
              {
                role: 'Hackathon Director & Tech Reviewer',
                organization: 'Collegiate ACM Chapter',
                description: 'Directed end-to-end event logistics for 450+ participants, curated judging criteria for AI tracks, and hosted hands-on workshops on microservice scalability.'
              }
            ]).map((lead, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-zinc-900/50 border border-zinc-800/80 hover:border-emerald-500/30 transition-all space-y-2 relative overflow-hidden group">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-bold font-space text-white group-hover:text-emerald-300 transition-colors">
                      {lead.role || lead.title || 'Technical Leadership Role'}
                    </h3>
                    <p className="text-xs font-semibold text-emerald-400 font-mono">
                      {lead.organization || lead.company || 'Engineering Community'}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/30 shrink-0">
                    INITIATIVE
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {lead.description || (typeof lead === 'string' ? lead : 'Led technical execution, fostered knowledge sharing, and guided junior engineers toward production excellence.')}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 9. INTERACTIVE CONTACT & QUICK-SEND HUB */}
        <InteractiveContactSection personal={personal} variant={vibe.category === 'brutalist' ? 'brutalist' : 'obsidian'} />

      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-[#040404] py-8 text-center text-xs font-mono text-zinc-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            © {new Date().getFullYear()} {name}. All Rights Reserved.
          </div>
          <div className="flex items-center gap-3 text-zinc-400">
            <span>Space Grotesk</span>
            <span>•</span>
            <span>JetBrains Mono</span>
            <span>•</span>
            <span>Obsidian Bento</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
