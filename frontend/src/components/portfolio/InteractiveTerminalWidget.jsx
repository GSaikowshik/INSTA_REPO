import React, { useState, useRef, useEffect } from 'react';
import { Terminal, Send, Sparkles, CornerDownLeft, Check, Copy } from 'lucide-react';

export const InteractiveTerminalWidget = ({ data = {}, currentTheme = {} }) => {
  const personal = data.personal_info || {};
  const skills = data.skills || [];
  const projects = data.projects || [];
  const experiences = data.experiences || [];
  const education = data.education || [];
  const leadership = data.leadership || data.leadership_activities || [];

  const name = personal.full_name || 'Sai Kowshik';
  const role = personal.title || 'Full-Stack & AI Systems Engineer';
  const email = personal.email || 'developer@instarepo.dev';
  const github = personal.github_url || personal.github || 'github.com/developer';

  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState([
    {
      type: 'system',
      content: `Welcome to ${name}'s Interactive Portfolio Shell (v2.4.0-release)\nType 'help' to inspect available system commands or click the quick commands below.`
    }
  ]);
  const bottomRef = useRef(null);

  const flatSkills = (skills || []).flatMap(s => {
    if (!s) return [];
    if (typeof s === 'string') return [s];
    if (Array.isArray(s.items)) return s.items.map(it => typeof it === 'string' ? it : (it?.name || it?.skill || String(it)));
    if (s.name) return [s.name];
    if (s.skill) return [s.skill];
    return [];
  });

  const getTechList = (p) => {
    const raw = p?.technologies || p?.tech_stack;
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'string') return raw.split(',').map(s => s.trim()).filter(Boolean);
    return [];
  };

  const handleCommand = (rawCmd) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    let responseContent = '';
    let responseType = 'output';

    switch (cmd) {
      case 'help':
        responseContent = `Available Commands:
  • help        - Display this command dictionary
  • about       - View developer background & architecture philosophy
  • skills      - Dump verified technical competencies & toolchain
  • projects    - List flagship software engineering case studies
  • experience  - Print career timeline & system impact records
  • education   - Display academic degrees & university credentials
  • leadership  - Print engineering leadership, guild roles & mentoring
  • contact     - Display communication endpoints & social profiles
  • sudo hire   - Run prioritized direct candidate recruitment script
  • clear       - Wipe terminal buffer output`;
        break;

      case 'about':
      case 'bio':
        responseContent = `DEVELOPER PROFILE:
  Name    : ${name}
  Role    : ${role}
  Summary : ${personal.summary || data.summary || 'Senior engineer specializing in full-stack architecture, high-concurrency microservices, and LLM-driven generative intelligence.'}
  Status  : Available for high-impact software engineering roles & AI consulting.`;
        break;

      case 'skills':
      case 'stack':
        responseContent = `CORE TECHNICAL ARSENAL:
${flatSkills.length > 0 
  ? flatSkills.map(s => `  [+] ${s}`).join('\n')
  : '  [+] React, TypeScript, Tailwind CSS, Vite\n  [+] Python, FastAPI, Node.js, Next.js\n  [+] PostgreSQL, Redis, Vector Databases\n  [+] Docker, Kubernetes, AWS, GCP, CI/CD\n  [+] LLM Orchestration, LangChain, RAG Systems'}`;
        break;

      case 'projects':
      case 'work':
        if (projects.length > 0) {
          responseContent = `FLAGSHIP REPOSITORIES & CASE STUDIES:\n` +
            projects.map((p, i) => {
              const pTitle = p.title || p.name || `Project 0${i + 1}`;
              const tech = getTechList(p).join(', ') || 'Full-Stack';
              const link = p.liveUrl || p.live_url || p.githubUrl || p.github || '';
              return `  [${i + 1}] ${pTitle.toUpperCase()}
      Tech: ${tech}
      Desc: ${p.case_study || p.description || 'High-performance production system.'}
      Link: ${link || 'https://github.com'}`;
            }).join('\n\n');
        } else {
          responseContent = `FLAGSHIP PROJECTS:
  [1] INSTAREPO AI PLATFORM
      Tech: FastAPI, React, PostgreSQL, LLM Pipelines
      Desc: Real-time dual ATS evaluation and automated developer portfolio generation engine.
  [2] DISTRIBUTED VECTOR RETRIEVAL PIPELINE
      Tech: Python, Qdrant, Redis, Docker
      Desc: Sub-40ms semantic retrieval across 5M+ technical embeddings.`;
        }
        break;

      case 'experience':
      case 'timeline':
        if (experiences.length > 0) {
          responseContent = `CAREER LOG:
` + experiences.map(exp => `  • ${exp.role || 'Software Engineer'} @ ${exp.company || 'Tech Corp'} (${exp.start_date || '2023'} - ${exp.end_date || 'Present'})
    ${Array.isArray(exp.description) ? exp.description.join(' ') : (exp.description || 'Architected scalable services and improved delivery throughput.')}`).join('\n\n');
        } else {
          responseContent = `CAREER LOG:
  • Senior Full-Stack & AI Engineer @ High-Scale SaaS (2023 - Present)
    Architected resilient microservices and reduced end-to-end response latency by 45%.
  • Software Systems Engineer @ Core Systems Lab (2021 - 2023)
    Designed real-time event streaming pipelines handling millions of daily events.`;
        }
        break;

      case 'education':
      case 'edu':
      case 'academic':
        if (education.length > 0) {
          responseContent = `ACADEMIC BACKGROUND & DEGREES:\n` +
            education.map(e => `  🎓 ${e.degree || e.studyType || 'Bachelor of Science in Computer Science'}
      Institution : ${e.institution || e.school || e.university || 'University Institute'}
      Duration    : ${e.start_date || e.startDate || ''} - ${e.end_date || e.endDate || e.year || 'Completed'}
      ${e.gpa ? `GPA         : ${e.gpa}` : ''}`).join('\n\n');
        } else {
          responseContent = `ACADEMIC BACKGROUND:
  🎓 Bachelor of Science in Computer Science & Engineering
      Institution : University Institute of Technology
      Duration    : 2020 - 2024
      Focus       : Distributed Systems, Artificial Intelligence, High-Concurrency Architectures`;
        }
        break;

      case 'leadership':
      case 'lead':
      case 'mentoring':
        if (leadership.length > 0) {
          responseContent = `LEADERSHIP & MENTORSHIP INITIATIVES:\n` +
            leadership.map(l => `  ★ ${l.role || l.title || 'Technical Lead'} @ ${l.organization || 'Engineering Community'}
      ${l.description || 'Led cross-functional sprint deliveries and mentored junior developers.'}`).join('\n\n');
        } else {
          responseContent = `LEADERSHIP & MENTORSHIP INITIATIVES:
  ★ Engineering Guild Lead & Open Source Maintainer
      Spearheaded technical architecture workshops, mentored 25+ contributing engineers, and established CI/CD quality standards.
  ★ Technical Hackathon Judge & Mentor
      Guided teams on scalable backend architecture, API resilience, and LLM agent design.`;
        }
        break;

      case 'contact':
      case 'email':
        responseContent = `COMMUNICATION CHANNELS:
  Email    : ${email}
  GitHub   : ${github.startsWith('http') ? github : 'https://' + github}
  LinkedIn : ${personal.linkedin_url || personal.linkedin || 'https://linkedin.com'}
  Location : ${personal.location || 'Global / Remote'}
  Ping     : Echoing socket connection... [ONLINE]`;
        break;

      case 'sudo hire':
      case 'hire':
        responseContent = `[AUTHENTICATION GRANTED]
>>> Executing priority candidate acquisition protocol...
>>> Congratulations! You've discovered the developer who delivers clean code, sub-second latency, and zero production regressions.
>>> Dispatching greeting email to ${email}...
>>> Next step: Click 'Get In Touch' or email directly at ${email}.`;
        break;

      case 'clear':
        setHistory([]);
        setInputVal('');
        return;

      default:
        responseContent = `command not found: "${rawCmd}". Type 'help' to see valid commands.`;
        responseType = 'error';
        break;
    }

    setHistory(prev => [
      ...prev,
      { type: 'command', content: rawCmd },
      { type: responseType, content: responseContent }
    ]);
    setInputVal('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    handleCommand(inputVal);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  return (
    <div className="w-full bg-[#090d16]/95 border border-emerald-500/30 rounded-xl overflow-hidden shadow-[0_0_35px_rgba(16,185,129,0.12)] font-mono text-xs flex flex-col h-[340px] sm:h-[380px] backdrop-blur-md">
      {/* Title Bar */}
      <div className="bg-zinc-950/80 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between select-none">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block"></span>
          </div>
          <span className="text-zinc-400 text-[11px] font-bold tracking-wider ml-2 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>guest@{name.toLowerCase().replace(/\s+/g, '')}: ~ (zsh)</span>
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-zinc-500">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>LIVE</span>
        </div>
      </div>

      {/* Output Console */}
      <div className="flex-1 p-3.5 sm:p-4 overflow-y-auto space-y-2.5 custom-scrollbar text-zinc-200 leading-relaxed font-mono-code text-[11px] sm:text-xs">
        {history.map((item, idx) => {
          if (item.type === 'system') {
            return (
              <div key={idx} className="text-emerald-400/90 whitespace-pre-wrap pb-1 border-b border-zinc-800/60">
                {item.content}
              </div>
            );
          }
          if (item.type === 'command') {
            return (
              <div key={idx} className="flex items-center gap-2 text-zinc-300 font-semibold pt-1">
                <span className="text-emerald-400">➜</span>
                <span className="text-cyan-400">~</span>
                <span className="text-white">{item.content}</span>
              </div>
            );
          }
          if (item.type === 'error') {
            return (
              <div key={idx} className="text-rose-400 pl-4 whitespace-pre-wrap">
                {item.content}
              </div>
            );
          }
          return (
            <div key={idx} className="text-zinc-300 pl-4 whitespace-pre-wrap leading-relaxed">
              {item.content}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Quick Command Suggestions */}
      <div className="px-3 py-2 bg-zinc-950/70 border-t border-zinc-800/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <span className="text-[10px] uppercase font-bold text-zinc-500 shrink-0 mr-1 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-400" /> Quick:
        </span>
        {['help', 'about', 'skills', 'projects', 'experience', 'education', 'leadership', 'contact', 'sudo hire', 'clear'].map(cmd => (
          <button
            key={cmd}
            type="button"
            onClick={() => handleCommand(cmd)}
            className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-zinc-900 hover:bg-emerald-950/70 text-zinc-300 hover:text-emerald-300 border border-zinc-800 hover:border-emerald-500/50 transition-all shrink-0 cursor-pointer"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Command Input Form */}
      <form onSubmit={handleSubmit} className="p-2 sm:p-2.5 bg-black/80 border-t border-zinc-800/90 flex items-center gap-2">
        <span className="text-emerald-400 font-bold pl-2 select-none">➜</span>
        <span className="text-cyan-400 font-bold select-none text-[11px]">~</span>
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Type command ('help', 'projects', 'skills')..."
          className="flex-1 bg-transparent border-none text-emerald-300 focus:outline-none font-mono text-[11px] sm:text-xs placeholder:text-zinc-600"
        />
        <button
          type="submit"
          disabled={!inputVal.trim()}
          className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-[10px] transition-all disabled:opacity-30 flex items-center gap-1 cursor-pointer shrink-0"
        >
          <span>Run</span>
          <CornerDownLeft className="w-3 h-3" />
        </button>
      </form>
    </div>
  );
};

