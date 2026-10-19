/**
 * Multi-Archetype Standalone Portfolio HTML Exporter
 * Generates production-ready, self-contained single-page portfolios with interactive terminals,
 * glassmorphic docks, Space Grotesk / JetBrains Mono typography, scroll reveal animations,
 * and a 2-second blurred dive-in intro splash effect across all 4 distinct aesthetic archetypes.
 */

// Helper to normalize data across templates
const normalizePortfolioData = (data = {}) => {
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
  const role = personal.title || personal.role || (name !== 'Portfolio' ? `${name}'s Systems` : 'Full-Stack & Systems Architect');
  const email = (personal.email || '').trim();
  const location = (personal.location || '').trim();
  const github = (personal.github_url || personal.github || '').trim();
  const linkedin = (personal.linkedin_url || personal.linkedin || '').trim();
  const photoUrl = personal.photo_url || personal.photoUrl || '';
  const initials = name === 'Portfolio' ? 'PF' : (name.trim().split(/\s+/).filter(Boolean).map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'PF');

  const flatSkills = skills.flatMap(s => {
    if (!s) return [];
    if (typeof s === 'string') return [s];
    if (Array.isArray(s.items)) return s.items.map(it => typeof it === 'string' ? it : (it?.name || it?.skill || String(it)));
    if (s.name) return [s.name];
    if (s.skill) return [s.skill];
    return [];
  });

  const getTechList = (p) => {
    if (!p) return [];
    const raw = p.technologies || p.tech_stack || p.techStack || [];
    if (Array.isArray(raw)) return raw.map(t => typeof t === 'string' ? t : (t?.name || String(t)));
    if (typeof raw === 'string') return raw.split(/,\s*/).filter(Boolean);
    return [];
  };

  const contactLines = [
    email ? `  Email    : ${email}` : null,
    github ? `  GitHub   : ${github}` : null,
    linkedin ? `  LinkedIn : ${linkedin}` : null,
    location ? `  Location : ${location}` : null,
    '  Status   : [ONLINE]'
  ].filter(Boolean).join('\n');

  const commandsData = {
    help: "Available Commands:\n  • help        - Display command menu\n  • about       - Developer summary & focus\n  • skills      - Core technical competencies\n  • projects    - Flagship engineering repositories\n  • experience  - Career timeline & systems log\n  • education   - Academic credentials & degrees\n  • leadership  - Engineering leadership & guild roles\n  • contact     - Communication channels\n  • sudo hire   - Run candidate hiring routine\n  • clear       - Wipe terminal output",
    about: "DEVELOPER PROFILE:\n  Name    : " + name + "\n  Role    : " + role + "\n  Summary : " + (summary ? summary.replace(/[\r\n]+/g, ' ') : "Software systems builder.") + "\n  Status  : Available for software engineering & AI architectures.",
    skills: "CORE TECHNICAL ARSENAL:\n" + (flatSkills.length > 0 ? flatSkills.map(s => "  [+] " + s).join("\n") : "  [+] No skills listed yet"),
    projects: "FLAGSHIP REPOSITORIES:\n" + (projects.length > 0 ? projects.map((p, i) => "  [" + (i + 1) + "] " + (p.title || p.name || 'Project') + "\n      Tech: " + getTechList(p).join(', ')).join("\n") : "  [+] No projects listed yet"),
    experience: "CAREER TIMELINE:\n" + (experiences.length > 0 ? experiences.map(e => "  • " + (e.role || 'Software Engineer') + " @ " + (e.company || 'Tech') + " (" + (e.start_date || '') + " - " + (e.end_date || 'Present') + ")").join("\n") : "  • Open to new engineering opportunities"),
    education: "ACADEMIC CREDENTIALS:\n" + (education.length > 0 ? education.map(e => "  🎓 " + (e.degree || e.studyType || 'Degree') + " @ " + (e.institution || 'University') + " (" + (e.start_date || '') + " - " + (e.end_date || e.year || 'Completed') + ")").join("\n") : "  🎓 No academic records added yet"),
    leadership: "LEADERSHIP INITIATIVES:\n" + (leadership.length > 0 ? leadership.map(l => "  ★ " + (l.role || 'Lead') + " @ " + (l.organization || 'Guild') + (l.description ? ` - ${l.description}` : '')).join("\n") : "  ★ No leadership entries added yet"),
    contact: "COMMUNICATION CHANNELS:\n" + contactLines,
    "sudo hire": "[AUTHENTICATION GRANTED]\n>>> Priority candidate acquisition script executed.\n>>> Candidate delivers clean code, sub-second latency, and zero regressions." + (email ? `\n>>> Contact email: ${email}` : '')
  };

  return {
    personal,
    summary,
    experiences,
    projects,
    skills,
    flatSkills,
    certifications,
    achievements,
    education,
    leadership,
    name,
    role,
    email,
    location,
    github,
    linkedin,
    photoUrl,
    initials,
    getTechList,
    commandsData,
    serializedCommands: JSON.stringify(commandsData)
  };
};

// 2-Second Blurred Background Dive-In Splash HTML
const generateIntroSplashHtml = (name, role, accent = '#10b981') => `
  <!-- 2-Second Blurred Background Dive-In Intro Overlay -->
  <div id="portfolio-intro-overlay" class="fixed inset-0 z-[9999] flex flex-col items-center justify-center p-6 text-center select-none bg-black/75 transition-all duration-700 ease-out cursor-pointer" style="backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);">
    <div class="max-w-md w-full space-y-5 transform transition-all duration-500 scale-100" id="intro-card">
      <div class="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/10 border border-white/20 text-3xl sm:text-4xl shadow-2xl mx-auto shadow-[0_0_40px_rgba(255,255,255,0.15)] animate-pulse">
        👋
      </div>
      <div class="space-y-2">
        <div class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-mono font-bold tracking-widest uppercase" style="color: ${accent};">
          <span>⚡ WELCOME TO CANDIDATE SPACE</span>
        </div>
        <h1 class="text-3xl sm:text-5xl font-extrabold font-space text-white tracking-tight leading-tight">
          Hi, I am <span style="color: ${accent};">${name}</span>
        </h1>
        <p class="text-sm sm:text-base font-medium text-zinc-300 font-mono">
          ${role}
        </p>
      </div>
      <div class="pt-3 max-w-xs mx-auto space-y-2">
        <div class="w-full h-1.5 bg-white/20 rounded-full overflow-hidden shadow-inner">
          <div id="intro-progress-bar" class="h-full rounded-full transition-all duration-[2000ms] ease-out" style="width: 0%; background-color: ${accent}; box-shadow: 0 0 15px ${accent};"></div>
        </div>
        <div class="flex items-center justify-between text-[11px] font-mono text-zinc-400">
          <span>Diving into portfolio...</span>
          <span class="text-zinc-500 hover:text-white underline cursor-pointer">Skip ✕</span>
        </div>
      </div>
    </div>
  </div>
`;

// 2-Second Blurred Background Dive-In Script
const generateIntroSplashScript = () => `
  (function() {
    function initIntro() {
      var overlay = document.getElementById('portfolio-intro-overlay');
      var bar = document.getElementById('intro-progress-bar');
      if (bar) {
        setTimeout(function() { bar.style.width = '100%'; }, 50);
      }
      function dismiss() {
        if (!overlay || overlay.dataset.dismissed) return;
        overlay.dataset.dismissed = 'true';
        overlay.style.opacity = '0';
        overlay.style.transform = 'scale(1.05)';
        overlay.style.pointerEvents = 'none';
        setTimeout(function() { overlay.style.display = 'none'; }, 700);
      }
      if (overlay) overlay.addEventListener('click', dismiss);
      setTimeout(dismiss, 2000);
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initIntro);
    } else {
      initIntro();
    }
  })();
`;

// 1. CYBER TERMINAL TEMPLATE EXPORTER
const generateCyberTerminalHtml = (d, vibe = {}) => {
  const accent = vibe.accentColor || '#10b981';
  const bg = vibe.appBackground ? vibe.appBackground.replace('bg-[', '').replace(']', '') : '#050907';
  
  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${d.name} // Telemetry Terminal</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700;800&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            mono: ['JetBrains Mono', 'monospace'],
            space: ['Space Grotesk', 'sans-serif']
          }
        }
      }
    }
  </script>
  <style>
    body { background-color: ${bg}; color: ${accent}; }
    .scanline {
      background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03));
      background-size: 100% 2px, 3px 100%;
      pointer-events: none;
    }
    .cyber-reveal {
      opacity: 0;
      transform: translateY(16px);
      transition: opacity 0.5s ease-out, transform 0.5s ease-out;
    }
    .cyber-revealed {
      opacity: 1;
      transform: translateY(0);
    }
  </style>
</head>
<body class="font-mono text-xs selection:bg-white/20 selection:text-white min-h-screen relative overflow-x-hidden p-4 sm:p-8">
  
  ${generateIntroSplashHtml(d.name, d.role, accent)}

  <div class="fixed inset-0 scanline z-40"></div>
  <div class="fixed inset-0 bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:20px_20px] opacity-30 pointer-events-none"></div>

  <div class="max-w-5xl mx-auto space-y-8 relative z-10">
    
    <!-- Window Bar -->
    <header class="cyber-reveal rounded-xl border border-zinc-800 bg-zinc-950/90 backdrop-blur-md overflow-hidden shadow-2xl" style="border-color: ${accent}40;">
      <div class="bg-zinc-900/80 px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="flex gap-1.5">
            <span class="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
            <span class="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
            <span class="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
          </div>
          <span class="text-zinc-400 font-bold tracking-wider text-[11px]">usr@cyber-core: ~/portfolio</span>
        </div>
        <div class="flex items-center gap-4 text-[10px] text-zinc-400">
          <span class="flex items-center gap-1 font-bold" style="color: ${accent};">
            <span class="w-2 h-2 rounded-full animate-ping inline-block" style="background-color: ${accent};"></span>
            ONLINE
          </span>
          <span>HOST: ${d.location}</span>
          <span>SYS: v2.4.0</span>
        </div>
      </div>

      <!-- Quick Profile Banner -->
      <div class="p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div class="space-y-3 max-w-2xl">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded bg-zinc-900 border text-xs" style="border-color: ${accent}40; color: ${accent};">
            <span>&gt;_</span>
            <span>SYSTEM ARCHITECTURE PROTOCOL</span>
          </div>
          <h1 class="text-3xl sm:text-5xl font-extrabold font-space text-white tracking-tight">
            ${d.name}
          </h1>
          <p class="text-sm font-semibold tracking-wide" style="color: ${accent};">
            ${d.role}
          </p>
          ${d.summary ? `<p class="text-xs text-zinc-400 leading-relaxed max-w-xl">${d.summary}</p>` : ''}
          <div class="flex flex-wrap items-center gap-3 pt-2">
            <button onclick="copyEmail('${d.email}')" class="px-3.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border text-zinc-200 text-xs font-bold transition-all cursor-pointer" style="border-color: ${accent}50;">
              📋 <span id="copy-email-btn">${d.email}</span>
            </button>
            ${d.github ? `<a href="${d.github.startsWith('http') ? d.github : 'https://' + d.github}" target="_blank" class="px-3.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs">GitHub ↗</a>` : ''}
            ${d.linkedin ? `<a href="${d.linkedin.startsWith('http') ? d.linkedin : 'https://' + d.linkedin}" target="_blank" class="px-3.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs">LinkedIn ↗</a>` : ''}
          </div>
        </div>

        <div class="relative shrink-0">
          <div class="w-32 h-32 sm:w-40 sm:h-40 rounded-xl overflow-hidden border-2 bg-zinc-900 flex items-center justify-center shadow-2xl" style="border-color: ${accent}60;">
            ${d.photoUrl ? `<img src="${d.photoUrl}" alt="${d.name}" class="w-full h-full object-cover" />` : `<div class="text-3xl font-bold font-space text-white">${d.initials}</div>`}
          </div>
        </div>
      </div>
    </header>

    <!-- Interactive Terminal Command Shell -->
    <section class="cyber-reveal rounded-xl border border-zinc-800 bg-zinc-950/95 overflow-hidden shadow-xl" style="border-color: ${accent}30;">
      <div class="bg-zinc-900/90 px-4 py-2 border-b border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400">
        <span>terminal_session.sh</span>
        <span>type 'help' for options</span>
      </div>
      <div id="term-output" class="p-4 sm:p-6 space-y-2 h-64 overflow-y-auto text-xs text-zinc-300 bg-zinc-950 font-mono">
        <p class="text-zinc-500">// Welcome to ${d.name}'s interactive shell session. Type 'help' or click suggestions below:</p>
        <p style="color: ${accent};">&gt; Initializing candidate telemetry stream... [READY]</p>
      </div>
      <div class="p-3 bg-zinc-900/60 border-t border-zinc-800 flex flex-wrap gap-2">
        ${['help', 'about', 'skills', 'projects', 'experience', 'education', 'leadership', 'contact', 'sudo hire'].map(cmd => `
          <button onclick="runCommand('${cmd}')" class="px-2.5 py-1 rounded bg-zinc-800/80 hover:bg-zinc-700 text-[11px] text-zinc-300 transition-colors cursor-pointer">
            ${cmd}
          </button>
        `).join('')}
      </div>
      <form onsubmit="handleTermInput(event)" class="flex items-center border-t border-zinc-800 bg-zinc-950 px-4 py-3">
        <span class="mr-2" style="color: ${accent};">&gt;</span>
        <input type="text" id="term-cmd-input" placeholder="Type a command (e.g. skills, projects, contact)..." class="flex-1 bg-transparent border-none outline-none text-xs text-white placeholder-zinc-600 font-mono" />
        <button type="submit" class="px-3 py-1 rounded text-xs font-bold transition-all" style="background-color: ${accent}; color: #000;">RUN</button>
      </form>
    </section>

    <!-- Flagship Engineering Projects -->
    <section class="cyber-reveal space-y-4">
      <div class="flex items-center gap-2 border-b border-zinc-800 pb-2">
        <span class="text-sm">⚡</span>
        <h2 class="text-lg font-bold font-space text-white uppercase tracking-wider">Engineering Repositories & Case Studies</h2>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${d.projects.map((p, idx) => {
          const media = p.image_url || p.image || p.preview_gif || p.gif_url || p.preview_url;
          const tech = d.getTechList(p);
          const gh = p.githubUrl || p.repo_url || p.github;
          const live = p.liveUrl || p.live_url || p.link || p.demo_url;
          return `
            <div class="cyber-reveal p-5 rounded-xl border border-zinc-800 bg-zinc-950/80 hover:border-zinc-600 transition-all flex flex-col justify-between space-y-4">
              <div class="space-y-3">
                ${media ? `
                  <div class="w-full h-44 rounded-lg bg-zinc-900 overflow-hidden border border-zinc-800 relative group">
                    <img src="${media}" alt="${p.title || p.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <span class="absolute top-2 left-2 text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-950/80 border text-zinc-300" style="border-color: ${accent}40;">PREVIEW_MEDIA</span>
                  </div>
                ` : ''}
                <div class="flex items-center justify-between">
                  <h3 class="text-base font-bold font-space text-white">${p.title || p.name || 'Project'}</h3>
                  <span class="text-[10px] text-zinc-500 font-mono">#0${idx + 1}</span>
                </div>
                <p class="text-xs text-zinc-400 leading-relaxed">${p.case_study || p.description || ''}</p>
                <div class="flex flex-wrap gap-1.5 pt-1">
                  ${tech.map(t => `<span class="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-300 font-mono">${t}</span>`).join('')}
                </div>
              </div>
              <div class="flex items-center justify-between pt-3 border-t border-zinc-800/80 text-xs font-mono">
                ${gh ? `<a href="${gh.startsWith('http') ? gh : 'https://' + gh}" target="_blank" class="text-zinc-400 hover:text-white underline">Source Code ↗</a>` : '<span></span>'}
                ${live ? `<a href="${live.startsWith('http') ? live : 'https://' + live}" target="_blank" class="font-bold underline" style="color: ${accent};">Live Deployment ↗</a>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>

    <!-- Career Timeline -->
    ${d.experiences.length > 0 ? `
      <section class="cyber-reveal space-y-4">
        <div class="flex items-center gap-2 border-b border-zinc-800 pb-2">
          <span class="text-sm">💼</span>
          <h2 class="text-lg font-bold font-space text-white uppercase tracking-wider">Career Timeline & Systems Log</h2>
        </div>
        <div class="space-y-3">
          ${d.experiences.map(e => `
            <div class="cyber-reveal p-4 rounded-xl border border-zinc-800 bg-zinc-950/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-bold text-white">${e.role || e.position} <span style="color: ${accent};">@ ${e.company || e.organization}</span></h3>
                <p class="text-xs text-zinc-400 mt-1">${Array.isArray(e.description) ? e.description.join(' ') : (e.description || '')}</p>
              </div>
              <span class="text-[11px] font-mono text-zinc-500 shrink-0">${e.start_date || ''} — ${e.end_date || 'Present'}</span>
            </div>
          `).join('')}
        </div>
      </section>
    ` : ''}

    <!-- Academic Foundations & Leadership -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <section class="cyber-reveal space-y-4">
        <div class="flex items-center gap-2 border-b border-zinc-800 pb-2">
          <span class="text-sm">🎓</span>
          <h2 class="text-sm font-bold font-space text-white uppercase tracking-wider">Academic Foundations</h2>
        </div>
        <div class="space-y-3">
          ${(d.education.length > 0 ? d.education : [{ degree: 'B.S. in Computer Science', institution: 'University', year: 'Completed' }]).map(edu => `
            <div class="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60 space-y-1">
              <h3 class="text-xs font-bold text-white">${edu.degree || edu.studyType}</h3>
              <p class="text-[11px]" style="color: ${accent};">${edu.institution || edu.school}</p>
              <p class="text-[10px] text-zinc-500 font-mono">${edu.start_date || ''} ${edu.start_date ? '—' : ''} ${edu.end_date || edu.year || 'Completed'}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="cyber-reveal space-y-4">
        <div class="flex items-center gap-2 border-b border-zinc-800 pb-2">
          <span class="text-sm">★</span>
          <h2 class="text-sm font-bold font-space text-white uppercase tracking-wider">Leadership & Community</h2>
        </div>
        <div class="space-y-3">
          ${(d.leadership.length > 0 ? d.leadership : [{ role: 'Engineering Guild Lead', organization: 'Open Source', description: 'Mentored engineers and guided system architectures.' }]).map(l => `
            <div class="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60 space-y-1">
              <h3 class="text-xs font-bold text-white">${l.role || l.title || 'Leadership'}</h3>
              <p class="text-[11px]" style="color: ${accent};">${l.organization || l.company || ''}</p>
              <p class="text-[11px] text-zinc-400">${l.description || (typeof l === 'string' ? l : '')}</p>
            </div>
          `).join('')}
        </div>
      </section>
    </div>

    <!-- Verified Credentials -->
    ${d.certifications.length > 0 ? `
      <section class="cyber-reveal space-y-4">
        <div class="flex items-center gap-2 border-b border-zinc-800 pb-2">
          <span class="text-sm">🎖</span>
          <h2 class="text-sm font-bold font-space text-white uppercase tracking-wider">Verified Credentials</h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          ${d.certifications.map(c => `
            <div class="p-3.5 rounded-lg border border-zinc-800 bg-zinc-950/60 flex items-center justify-between">
              <div>
                <p class="text-xs font-bold text-white">${c.name || c.title}</p>
                <p class="text-[10px] text-zinc-500">${c.issuer || c.organization || ''}</p>
              </div>
              <span class="text-[9px] font-mono px-2 py-0.5 rounded bg-zinc-900 border text-zinc-300" style="border-color: ${accent}40;">VERIFIED</span>
            </div>
          `).join('')}
        </div>
      </section>
    ` : ''}

    <!-- Interactive Contact Form -->
    <section class="cyber-reveal rounded-xl border border-zinc-800 bg-zinc-950/90 p-6 sm:p-8 space-y-4 shadow-2xl" style="border-color: ${accent}40;">
      <div class="space-y-1">
        <h2 class="text-lg font-bold font-space text-white">Initialize Communication Channel</h2>
        <p class="text-xs text-zinc-400">Direct transmission to ${d.name} (${d.email}).</p>
      </div>

      <div id="contact-status" class="hidden"></div>

      <form id="contact-form" onsubmit="handleContactSubmit(event)" class="space-y-4 pt-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-[11px] font-mono text-zinc-400 mb-1">YOUR NAME</label>
            <input type="text" id="sender-name" required placeholder="Alex Turner" class="w-full px-3 py-2 rounded bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none" style="border-color: ${accent}40;" />
          </div>
          <div>
            <label class="block text-[11px] font-mono text-zinc-400 mb-1">YOUR EMAIL</label>
            <input type="email" id="sender-email" required placeholder="alex@tech.co" class="w-full px-3 py-2 rounded bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none" style="border-color: ${accent}40;" />
          </div>
        </div>
        <div>
          <label class="block text-[11px] font-mono text-zinc-400 mb-1">PROJECT SCOPE / INQUIRY</label>
          <textarea id="sender-msg" rows="4" required placeholder="Hello ${d.name.split(' ')[0]}, we are looking for a Senior Architect to scale our systems..." class="w-full px-3 py-2 rounded bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none" style="border-color: ${accent}40;"></textarea>
        </div>
        <button type="submit" id="contact-submit-btn" class="w-full py-2.5 rounded font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg" style="background-color: ${accent}; color: #000;">
          🚀 Transmit Inquiry to ${d.name}
        </button>
      </form>
    </section>

    <!-- Footer -->
    <footer class="pt-8 pb-12 border-t border-zinc-800/80 text-center text-xs text-zinc-500 font-mono space-y-1">
      <p>© ${new Date().getFullYear()} ${d.name}. High-Throughput Production Systems Architecture.</p>
    </footer>

  </div>

  <script>
    ${generateIntroSplashScript()}

    var commands = ${d.serializedCommands};
    var termOutput = document.getElementById('term-output');

    function appendOutput(text, isCmd) {
      if (!termOutput) return;
      var p = document.createElement('p');
      p.className = isCmd ? 'font-bold mt-2' : 'text-zinc-300 leading-relaxed';
      if (isCmd) p.style.color = '${accent}';
      p.innerText = text;
      termOutput.appendChild(p);
      termOutput.scrollTop = termOutput.scrollHeight;
    }

    function runCommand(cmd) {
      var cleaned = (cmd || '').trim().toLowerCase();
      appendOutput('> ' + cmd, true);
      if (cleaned === 'clear') {
        termOutput.innerHTML = '';
        return;
      }
      if (commands[cleaned]) {
        appendOutput(commands[cleaned], false);
      } else {
        appendOutput("Command not recognized: '" + cmd + "'. Type 'help' to inspect command menu.", false);
      }
    }

    function handleTermInput(e) {
      e.preventDefault();
      var input = document.getElementById('term-cmd-input');
      if (!input || !input.value.trim()) return;
      runCommand(input.value);
      input.value = '';
    }

    function copyEmail(email) {
      navigator.clipboard.writeText(email);
      var btn = document.getElementById('copy-email-btn');
      if (btn) {
        var original = btn.innerText;
        btn.innerText = 'Copied to Clipboard!';
        setTimeout(function() { btn.innerText = original; }, 2000);
      }
    }

    function handleContactSubmit(e) {
      e.preventDefault();
      var nameVal = (document.getElementById('sender-name') || {}).value || '';
      var emailVal = (document.getElementById('sender-email') || {}).value || '';
      var msgVal = (document.getElementById('sender-msg') || {}).value || '';
      var statusEl = document.getElementById('contact-status');
      var btn = document.getElementById('contact-submit-btn');

      if (!emailVal.trim() || !msgVal.trim()) return;
      if (btn) { btn.disabled = true; btn.innerText = 'Transmitting Message...'; }
      if (statusEl) {
        statusEl.className = 'p-3 rounded text-xs font-mono bg-zinc-900 border text-zinc-300 block';
        statusEl.innerText = 'Transmitting inquiry to endpoint...';
      }

      fetch('https://formsubmit.co/ajax/' + encodeURIComponent('${d.email}'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ name: nameVal, email: emailVal, message: msgVal, _subject: 'Inquiry from ' + nameVal, _captcha: 'false' })
      })
      .then(function(res) { return res.json(); })
      .then(function() {
        if (statusEl) {
          statusEl.className = 'p-3 rounded text-xs font-mono bg-zinc-900 border text-emerald-300 border-emerald-500/50 block';
          statusEl.innerText = '✓ Message dispatched successfully to ${d.email}!';
        }
        document.getElementById('contact-form').reset();
      })
      .catch(function() {
        var subject = encodeURIComponent('Portfolio Inquiry from ' + (nameVal || 'Visitor'));
        var body = encodeURIComponent('Hello,\\n\\n' + msgVal + '\\n\\n---\\nSender: ' + nameVal + '\\nEmail: ' + emailVal);
        window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent('${d.email}') + '&su=' + subject + '&body=' + body, '_blank');
        if (statusEl) {
          statusEl.className = 'p-3 rounded text-xs font-mono bg-zinc-900 border text-cyan-300 border-cyan-500/50 block';
          statusEl.innerText = 'Opened Gmail Web composer addressed to ${d.email}.';
        }
      })
      .finally(function() {
        if (btn) { btn.disabled = false; btn.innerText = '🚀 Transmit Inquiry to ${d.name}'; }
      });
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('cyber-revealed');
          }
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.cyber-reveal').forEach(function(el) { observer.observe(el); });
    }
  </script>
</body>
</html>`;
};

// 2. AURORA CELESTIAL GLASS TEMPLATE EXPORTER
const generateAuroraGlassHtml = (d, vibe = {}) => {
  const accent = vibe.accentColor || '#8b5cf6';
  const bg = vibe.appBackground ? vibe.appBackground.replace('bg-[', '').replace(']', '') : '#03151f';

  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${d.name} // Celestial Portfolio</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { background-color: ${bg}; }
    .aurora-reveal {
      opacity: 0;
      transform: translateY(20px);
      transition: opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .aurora-revealed {
      opacity: 1;
      transform: translateY(0);
    }
  </style>
</head>
<body class="text-slate-100 font-sans selection:bg-white/20 selection:text-white min-h-screen relative overflow-x-hidden p-4 sm:p-8">
  
  ${generateIntroSplashHtml(d.name, d.role, accent)}

  <!-- Glowing Ambient Mesh Orbs -->
  <div class="pointer-events-none fixed -top-40 -left-20 w-[600px] h-[600px] rounded-full blur-[140px] opacity-60 z-0" style="background-color: ${accent}33;"></div>
  <div class="pointer-events-none fixed top-1/3 -right-20 w-[550px] h-[550px] rounded-full blur-[140px] opacity-50 z-0" style="background-color: #06b6d433;"></div>
  <div class="pointer-events-none fixed bottom-10 left-1/3 w-[500px] h-[500px] rounded-full blur-[140px] opacity-40 z-0" style="background-color: ${accent}22;"></div>

  <div class="max-w-5xl mx-auto space-y-12 relative z-10">
    
    <!-- Floating Glass Hero -->
    <header class="aurora-reveal p-8 sm:p-12 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col md:flex-row items-center justify-between gap-8">
      <div class="space-y-4 max-w-2xl">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono bg-white/[0.05] border border-white/15" style="color: ${accent};">
          <span>✨</span>
          <span>Available for Engineering Leadership & Architectures</span>
        </div>
        <h1 class="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
          ${d.name}
        </h1>
        <p class="text-lg font-medium bg-clip-text text-transparent" style="background-image: linear-gradient(to right, #ffffff, ${accent}, #67e8f9);">
          ${d.role}
        </p>
        ${d.summary ? `<p class="text-sm text-slate-300 leading-relaxed max-w-xl">${d.summary}</p>` : ''}
        <div class="flex flex-wrap items-center gap-3 pt-2">
          <button onclick="navigator.clipboard.writeText('${d.email}'); alert('Email copied!');" class="px-5 py-2.5 rounded-xl text-white font-bold text-xs shadow-lg transition-all cursor-pointer hover:opacity-90" style="background-color: ${accent};">
            📋 ${d.email}
          </button>
          <a href="#projects" class="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white border border-white/15 text-xs font-semibold">
            View Architecture ↗
          </a>
        </div>
      </div>
      <div class="relative shrink-0">
        <div class="absolute -inset-2 rounded-full blur-xl opacity-60" style="background: linear-gradient(to right, ${accent}, #06b6d4);"></div>
        <div class="w-36 h-36 sm:w-44 sm:h-44 rounded-full border-2 border-white/20 shadow-2xl relative overflow-hidden bg-zinc-900 flex items-center justify-center">
          ${d.photoUrl ? `<img src="${d.photoUrl}" alt="${d.name}" class="w-full h-full object-cover" />` : `<span class="text-3xl font-bold text-white">${d.initials}</span>`}
        </div>
      </div>
    </header>

    <!-- Skills Cloud Bento -->
    <section class="aurora-reveal p-6 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-2xl space-y-4">
      <div class="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider" style="color: ${accent};">
        <span>⚡ Verified Competencies</span>
      </div>
      <div class="flex flex-wrap gap-2">
        ${d.flatSkills.map(s => `<span class="px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-mono text-slate-200">${s}</span>`).join('')}
      </div>
    </section>

    <!-- Engineering Projects Grid -->
    <section id="projects" class="aurora-reveal space-y-6">
      <div class="flex items-center gap-2 border-b border-white/10 pb-3">
        <span class="text-base" style="color: ${accent};">◈</span>
        <h2 class="text-xl font-bold text-white">Selected Engineering Case Studies</h2>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${d.projects.map(p => {
          const media = p.image_url || p.image || p.preview_gif || p.gif_url || p.preview_url;
          const tech = d.getTechList(p);
          const gh = p.githubUrl || p.repo_url || p.github;
          const live = p.liveUrl || p.live_url || p.link || p.demo_url;
          return `
            <div class="aurora-reveal p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/25 transition-all backdrop-blur-xl flex flex-col justify-between space-y-4 shadow-lg">
              <div class="space-y-3">
                ${media ? `
                  <div class="w-full h-44 rounded-xl bg-white/[0.03] border border-white/10 overflow-hidden relative group">
                    <img src="${media}" alt="${p.title || p.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <span class="absolute top-2 left-2 text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-950/70 border border-white/15 text-slate-300">CELESTIAL PREVIEW</span>
                  </div>
                ` : ''}
                <h3 class="text-base font-bold text-white">${p.title || p.name}</h3>
                <p class="text-xs text-slate-300 leading-relaxed">${p.case_study || p.description || ''}</p>
                <div class="flex flex-wrap gap-1.5 pt-1">
                  ${tech.map(t => `<span class="px-2.5 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-[10px] font-mono text-slate-300">${t}</span>`).join('')}
                </div>
              </div>
              <div class="flex items-center justify-between pt-4 border-t border-white/10 text-xs font-mono">
                ${gh ? `<a href="${gh.startsWith('http') ? gh : 'https://' + gh}" target="_blank" class="text-slate-400 hover:text-white underline">GitHub ↗</a>` : '<span></span>'}
                ${live ? `<a href="${live.startsWith('http') ? live : 'https://' + live}" target="_blank" class="font-bold underline" style="color: ${accent};">Live Demo ↗</a>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>

    <!-- Career Timeline -->
    ${d.experiences.length > 0 ? `
      <section class="aurora-reveal space-y-4">
        <div class="flex items-center gap-2 border-b border-white/10 pb-3">
          <span class="text-base" style="color: ${accent};">◈</span>
          <h2 class="text-xl font-bold text-white">Career History</h2>
        </div>
        <div class="space-y-3">
          ${d.experiences.map(e => `
            <div class="p-5 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-bold text-white">${e.role || e.position} — <span style="color: ${accent};">${e.company || e.organization}</span></h3>
                <p class="text-xs text-slate-300 mt-1">${Array.isArray(e.description) ? e.description.join(' ') : (e.description || '')}</p>
              </div>
              <span class="text-xs font-mono text-slate-400 shrink-0">${e.start_date || ''} - ${e.end_date || 'Present'}</span>
            </div>
          `).join('')}
        </div>
      </section>
    ` : ''}

    <!-- Academic Degrees & Leadership -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <section class="aurora-reveal space-y-4">
        <div class="flex items-center gap-2 border-b border-white/10 pb-2">
          <span style="color: ${accent};">🎓</span>
          <h2 class="text-sm font-bold text-white uppercase tracking-wider">Academic Foundations</h2>
        </div>
        <div class="space-y-3">
          ${(d.education.length > 0 ? d.education : [{ degree: 'B.S. in Computer Science', institution: 'University', year: 'Completed' }]).map(edu => `
            <div class="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
              <h3 class="text-xs font-bold text-white">${edu.degree || edu.studyType}</h3>
              <p class="text-xs font-semibold" style="color: ${accent};">${edu.institution || edu.school}</p>
              <p class="text-[11px] text-slate-400 font-mono">${edu.start_date || ''} ${edu.start_date ? '—' : ''} ${edu.end_date || edu.year || 'Completed'}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="aurora-reveal space-y-4">
        <div class="flex items-center gap-2 border-b border-white/10 pb-2">
          <span style="color: ${accent};">👥</span>
          <h2 class="text-sm font-bold text-white uppercase tracking-wider">Leadership Initiatives</h2>
        </div>
        <div class="space-y-3">
          ${(d.leadership.length > 0 ? d.leadership : [{ role: 'Engineering Guild Lead', organization: 'Open Source', description: 'Mentored engineers and guided system architectures.' }]).map(l => `
            <div class="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
              <h3 class="text-xs font-bold text-white">${l.role || l.title || 'Leadership'}</h3>
              <p class="text-xs font-semibold" style="color: ${accent};">${l.organization || l.company || ''}</p>
              <p class="text-xs text-slate-300">${l.description || (typeof l === 'string' ? l : '')}</p>
            </div>
          `).join('')}
        </div>
      </section>
    </div>

    <!-- Contact Form -->
    <section class="aurora-reveal p-8 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-2xl space-y-4 shadow-2xl">
      <h2 class="text-xl font-bold text-white">Direct Advisory & Inquiry Portal</h2>
      <p class="text-xs text-slate-300">Submit an inquiry directly to ${d.email}.</p>
      <form onsubmit="event.preventDefault(); window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent('${d.email}'), '_blank');" class="space-y-4 pt-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="text" placeholder="Your Name" required class="px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-white placeholder-slate-400 outline-none" />
          <input type="email" placeholder="Your Email" required class="px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-white placeholder-slate-400 outline-none" />
        </div>
        <textarea rows="3" placeholder="Project or role scope..." required class="w-full px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-white placeholder-slate-400 outline-none"></textarea>
        <button type="submit" class="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wide text-white cursor-pointer shadow-lg" style="background-color: ${accent};">
          Transmit Message to ${d.name}
        </button>
      </form>
    </section>

    <!-- Footer -->
    <footer class="pt-8 pb-12 border-t border-white/10 text-center text-xs text-slate-400">
      <p>© ${new Date().getFullYear()} ${d.name}. Crafted with High-Aesthetic Principles.</p>
    </footer>

  </div>

  <script>
    ${generateIntroSplashScript()}

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) entry.target.classList.add('aurora-revealed');
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.aurora-reveal').forEach(function(el) { observer.observe(el); });
    }
  </script>
</body>
</html>`;
};

// 3. NEO-BRUTALIST TEMPLATE EXPORTER
const generateNeoBrutalistHtml = (d, vibe = {}) => {
  const accent = vibe.accentColor || '#facc15';
  const bg = vibe.appBackground ? vibe.appBackground.replace('bg-[', '').replace(']', '') : '#fef08a';

  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${d.name} // Neo-Brutalist Engineering</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700;800;900&family=JetBrains+Mono:wght@700;800&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { background-color: ${bg}; }
    .b-border { border: 4px solid #000; }
    .b-shadow { box-shadow: 6px 6px 0px #000; }
    .b-shadow-lg { box-shadow: 8px 8px 0px #000; }
    .b-card:hover { transform: translate(-2px, -2px); box-shadow: 8px 8px 0px #000; }
    @keyframes marquee { 0% { transform: translateX(0%); } 100% { transform: translateX(-50%); } }
    .marquee-track { display: flex; width: 200%; animation: marquee 25s linear infinite; }
    .brut-reveal {
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .brut-revealed {
      opacity: 1;
      transform: translateY(0);
    }
  </style>
</head>
<body class="text-black font-sans selection:bg-black selection:text-white min-h-screen relative overflow-x-hidden pb-16">
  
  ${generateIntroSplashHtml(d.name, d.role, accent)}

  <!-- Marquee Ticker Tape -->
  <div class="w-full bg-black text-white font-mono font-black text-xs sm:text-sm py-2.5 overflow-hidden border-b-4 border-black whitespace-nowrap z-30">
    <div class="marquee-track flex items-center gap-8">
      <span>⚡ ${d.role.toUpperCase()} ⚡</span>
      <span>•</span>
      <span>AVAILABLE FOR CONTRACT & FULL-TIME ENGINEERING ROLES</span>
      <span>•</span>
      <span>HIGH-THROUGHPUT CODE • SUB-SECOND LATENCY</span>
      <span>•</span>
      <span>⚡ ${d.role.toUpperCase()} ⚡</span>
      <span>•</span>
      <span>AVAILABLE FOR CONTRACT & FULL-TIME ENGINEERING ROLES</span>
      <span>•</span>
    </div>
  </div>

  <div class="max-w-5xl mx-auto px-4 sm:px-8 pt-8 space-y-12 relative z-10">
    
    <!-- Hero Box -->
    <header class="brut-reveal p-6 sm:p-10 rounded-2xl bg-white b-border b-shadow-lg flex flex-col md:flex-row items-center justify-between gap-8">
      <div class="space-y-4 max-w-2xl">
        <div class="inline-block px-3 py-1 bg-black text-white font-mono font-black text-xs uppercase tracking-wider">
          ★ PRODUCTION SYSTEMS READY
        </div>
        <h1 class="text-4xl sm:text-6xl font-black font-space tracking-tight text-black leading-none uppercase">
          ${d.name}
        </h1>
        <p class="text-base sm:text-lg font-bold font-mono text-black border-l-4 border-black pl-3">
          ${d.role}
        </p>
        ${d.summary ? `<p class="text-xs sm:text-sm text-black font-medium leading-relaxed">${d.summary}</p>` : ''}
        <div class="flex flex-wrap items-center gap-3 pt-2">
          <button onclick="navigator.clipboard.writeText('${d.email}'); alert('Email copied!');" class="px-5 py-2.5 bg-black text-white font-black text-xs b-border b-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all cursor-pointer">
            📋 ${d.email}
          </button>
          ${d.github ? `<a href="${d.github.startsWith('http') ? d.github : 'https://' + d.github}" target="_blank" class="px-4 py-2.5 bg-white text-black font-black text-xs b-border b-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">GitHub ↗</a>` : ''}
          ${d.linkedin ? `<a href="${d.linkedin.startsWith('http') ? d.linkedin : 'https://' + d.linkedin}" target="_blank" class="px-4 py-2.5 bg-white text-black font-black text-xs b-border b-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">LinkedIn ↗</a>` : ''}
        </div>
      </div>
      <div class="relative shrink-0">
        <div class="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl b-border b-shadow overflow-hidden bg-black flex items-center justify-center">
          ${d.photoUrl ? `<img src="${d.photoUrl}" alt="${d.name}" class="w-full h-full object-cover" />` : `<span class="text-4xl font-black text-white font-space">${d.initials}</span>`}
        </div>
      </div>
    </header>

    <!-- Skills Sticker Grid -->
    <section class="brut-reveal p-6 rounded-2xl bg-white b-border b-shadow space-y-4">
      <div class="flex items-center gap-2 font-mono font-black text-sm uppercase">
        <span class="w-3 h-3 bg-black inline-block"></span>
        <span>VERIFIED CORE COMPETENCIES</span>
      </div>
      <div class="flex flex-wrap gap-2">
        ${d.flatSkills.map(s => `<span class="px-3 py-1 bg-white text-black font-mono font-black text-xs b-border b-shadow hover:bg-black hover:text-white transition-colors cursor-default">${s}</span>`).join('')}
      </div>
    </section>

    <!-- Projects Grid -->
    <section class="brut-reveal space-y-6">
      <div class="flex items-center justify-between border-b-4 border-black pb-3">
        <h2 class="text-2xl font-black font-space uppercase">Flagship Engineering Repositories</h2>
        <span class="font-mono font-black text-xs px-2.5 py-1 bg-black text-white">CASE STUDIES</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${d.projects.map(p => {
          const media = p.image_url || p.image || p.preview_gif || p.gif_url || p.preview_url;
          const tech = d.getTechList(p);
          const gh = p.githubUrl || p.repo_url || p.github;
          const live = p.liveUrl || p.live_url || p.link || p.demo_url;
          return `
            <div class="brut-reveal p-6 rounded-2xl bg-white b-border b-shadow b-card transition-all flex flex-col justify-between space-y-4">
              <div class="space-y-3">
                ${media ? `
                  <div class="w-full h-44 rounded-xl b-border overflow-hidden bg-black relative">
                    <img src="${media}" alt="${p.title || p.name}" class="w-full h-full object-cover" />
                    <span class="absolute top-2 left-2 text-[10px] font-mono font-black px-2 py-0.5 bg-white text-black b-border">PREVIEW_ASSET</span>
                  </div>
                ` : ''}
                <h3 class="text-lg font-black font-space uppercase">${p.title || p.name}</h3>
                <p class="text-xs text-black font-medium leading-relaxed">${p.case_study || p.description || ''}</p>
                <div class="flex flex-wrap gap-1.5 pt-1">
                  ${tech.map(t => `<span class="px-2 py-0.5 rounded bg-zinc-100 text-black font-mono font-bold text-[10px] border border-black">${t}</span>`).join('')}
                </div>
              </div>
              <div class="flex items-center justify-between pt-4 border-t-2 border-black text-xs font-mono font-black">
                ${gh ? `<a href="${gh.startsWith('http') ? gh : 'https://' + gh}" target="_blank" class="hover:underline">GitHub ↗</a>` : '<span></span>'}
                ${live ? `<a href="${live.startsWith('http') ? live : 'https://' + live}" target="_blank" class="px-3 py-1 bg-black text-white hover:bg-zinc-800 transition-colors">Live Demo ↗</a>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>

    <!-- Career Timeline -->
    ${d.experiences.length > 0 ? `
      <section class="brut-reveal space-y-4">
        <div class="border-b-4 border-black pb-2">
          <h2 class="text-xl font-black font-space uppercase">Career Timeline</h2>
        </div>
        <div class="space-y-3">
          ${d.experiences.map(e => `
            <div class="p-5 rounded-2xl bg-white b-border b-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-black text-black">${e.role || e.position} <span class="text-zinc-600">@ ${e.company || e.organization}</span></h3>
                <p class="text-xs text-black font-medium mt-1">${Array.isArray(e.description) ? e.description.join(' ') : (e.description || '')}</p>
              </div>
              <span class="text-xs font-mono font-black text-black px-2.5 py-1 bg-zinc-100 border-2 border-black shrink-0">${e.start_date || ''} - ${e.end_date || 'Present'}</span>
            </div>
          `).join('')}
        </div>
      </section>
    ` : ''}

    <!-- Academic Foundations & Leadership -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <section class="brut-reveal space-y-4">
        <div class="border-b-4 border-black pb-2">
          <h2 class="text-sm font-black font-space uppercase">Academic Foundations</h2>
        </div>
        <div class="space-y-3">
          ${(d.education.length > 0 ? d.education : [{ degree: 'B.S. in Computer Science', institution: 'University', year: 'Completed' }]).map(edu => `
            <div class="p-4 rounded-xl bg-white b-border b-shadow space-y-1">
              <h3 class="text-xs font-black text-black uppercase">${edu.degree || edu.studyType}</h3>
              <p class="text-xs font-bold text-zinc-700">${edu.institution || edu.school}</p>
              <p class="text-[10px] font-mono font-bold text-black">${edu.start_date || ''} ${edu.start_date ? '—' : ''} ${edu.end_date || edu.year || 'Completed'}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="brut-reveal space-y-4">
        <div class="border-b-4 border-black pb-2">
          <h2 class="text-sm font-black font-space uppercase">Leadership Initiatives</h2>
        </div>
        <div class="space-y-3">
          ${(d.leadership.length > 0 ? d.leadership : [{ role: 'Engineering Guild Lead', organization: 'Open Source', description: 'Mentored engineers and guided system architectures.' }]).map(l => `
            <div class="p-4 rounded-xl bg-white b-border b-shadow space-y-1">
              <h3 class="text-xs font-black text-black uppercase">${l.role || l.title || 'Leadership'}</h3>
              <p class="text-xs font-bold text-zinc-700">${l.organization || l.company || ''}</p>
              <p class="text-xs font-medium text-black">${l.description || (typeof l === 'string' ? l : '')}</p>
            </div>
          `).join('')}
        </div>
      </section>
    </div>

    <!-- Contact Box -->
    <section class="brut-reveal p-6 sm:p-8 rounded-2xl bg-white b-border b-shadow-lg space-y-4">
      <h2 class="text-xl font-black font-space uppercase">Direct Inquiry Channel</h2>
      <p class="text-xs font-mono font-bold text-black">Transmit directly to ${d.email}.</p>
      <form onsubmit="event.preventDefault(); window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent('${d.email}'), '_blank');" class="space-y-4 pt-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="text" placeholder="YOUR NAME" required class="px-4 py-2.5 rounded-xl bg-white b-border text-xs text-black font-mono font-bold outline-none" />
          <input type="email" placeholder="YOUR EMAIL" required class="px-4 py-2.5 rounded-xl bg-white b-border text-xs text-black font-mono font-bold outline-none" />
        </div>
        <textarea rows="3" placeholder="PROJECT SCOPE / ROLE DETAILS..." required class="w-full px-4 py-2.5 rounded-xl bg-white b-border text-xs text-black font-mono font-bold outline-none"></textarea>
        <button type="submit" class="w-full py-3 rounded-xl bg-black text-white font-black font-mono text-xs uppercase b-border b-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all cursor-pointer">
          🚀 SEND MESSAGE TO ${d.name.toUpperCase()}
        </button>
      </form>
    </section>

    <!-- Footer -->
    <footer class="pt-8 border-t-4 border-black text-center text-xs font-mono font-black text-black">
      <p>© ${new Date().getFullYear()} ${d.name.toUpperCase()} • NO RUNTIME REGRESSIONS</p>
    </footer>

  </div>

  <script>
    ${generateIntroSplashScript()}

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) entry.target.classList.add('brut-revealed');
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.brut-reveal').forEach(function(el) { observer.observe(el); });
    }
  </script>
</body>
</html>`;
};

// 4. OBSIDIAN ELITE MONOLITH TEMPLATE EXPORTER
const generateObsidianEliteHtml = (d, vibe = {}) => {
  const accent = vibe.accentColor || '#ffffff';
  const bg = vibe.appBackground ? vibe.appBackground.replace('bg-[', '').replace(']', '') : '#060e1d';

  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${d.name} // Obsidian Monolith</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { background-color: ${bg}; }
    .obs-reveal {
      opacity: 0;
      transform: translateY(20px);
      transition: opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1), transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .obs-revealed {
      opacity: 1;
      transform: translateY(0);
    }
  </style>
</head>
<body class="text-zinc-100 font-sans selection:bg-zinc-800 selection:text-white min-h-screen relative overflow-x-hidden p-4 sm:p-8">
  
  ${generateIntroSplashHtml(d.name, d.role, accent)}

  <!-- Radial Mouse Spotlight Overlay -->
  <div id="spotlight" class="pointer-events-none fixed inset-0 z-10 transition-opacity duration-300 opacity-60"></div>

  <div class="max-w-5xl mx-auto space-y-12 relative z-20">
    
    <!-- Hero Box -->
    <header class="obs-reveal p-8 sm:p-12 rounded-3xl bg-zinc-950/70 border border-white/[0.08] backdrop-blur-2xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
      <div class="space-y-4 max-w-2xl">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium tracking-widest uppercase bg-zinc-900 border border-zinc-800 text-zinc-400">
          <span class="w-1.5 h-1.5 rounded-full animate-pulse" style="background-color: ${accent};"></span>
          <span>SYSTEMS & CLOUD ARCHITECTURE</span>
        </div>
        <h1 class="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
          ${d.name}
        </h1>
        <p class="text-base sm:text-lg font-medium text-zinc-400">
          ${d.role}
        </p>
        ${d.summary ? `<p class="text-xs sm:text-sm text-zinc-500 leading-relaxed max-w-xl border-l border-zinc-800 pl-4">${d.summary}</p>` : ''}
        <div class="flex flex-wrap items-center gap-3 pt-2">
          <button onclick="navigator.clipboard.writeText('${d.email}'); alert('Email copied!');" class="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-mono transition-all cursor-pointer hover:border-zinc-700">
            📋 ${d.email}
          </button>
          ${d.github ? `<a href="${d.github.startsWith('http') ? d.github : 'https://' + d.github}" target="_blank" class="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-mono hover:text-white">GitHub ↗</a>` : ''}
          ${d.linkedin ? `<a href="${d.linkedin.startsWith('http') ? d.linkedin : 'https://' + d.linkedin}" target="_blank" class="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-mono hover:text-white">LinkedIn ↗</a>` : ''}
        </div>
      </div>
      <div class="relative shrink-0">
        <div class="w-36 h-36 sm:w-44 sm:h-44 rounded-full border border-white/[0.12] bg-zinc-900 flex items-center justify-center overflow-hidden shadow-2xl">
          ${d.photoUrl ? `<img src="${d.photoUrl}" alt="${d.name}" class="w-full h-full object-cover" />` : `<span class="text-3xl font-bold text-white">${d.initials}</span>`}
        </div>
      </div>
    </header>

    <!-- Verified Skills -->
    <section class="obs-reveal p-6 rounded-3xl bg-zinc-950/60 border border-white/[0.08] backdrop-blur-xl space-y-4">
      <div class="text-xs font-mono font-medium tracking-widest uppercase text-zinc-500">
        // Technical Competencies
      </div>
      <div class="flex flex-wrap gap-2">
        ${d.flatSkills.map(s => `<span class="px-3 py-1.5 rounded-lg bg-zinc-900/80 border border-zinc-800 text-xs font-mono text-zinc-300">${s}</span>`).join('')}
      </div>
    </section>

    <!-- Projects Grid -->
    <section class="obs-reveal space-y-6">
      <div class="flex items-center justify-between border-b border-zinc-800 pb-3">
        <h2 class="text-lg font-bold tracking-tight text-white">Flagship Engineering Works</h2>
        <span class="text-xs font-mono text-zinc-500">// ARCHITECTURE</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${d.projects.map(p => {
          const media = p.image_url || p.image || p.preview_gif || p.gif_url || p.preview_url;
          const tech = d.getTechList(p);
          const gh = p.githubUrl || p.repo_url || p.github;
          const live = p.liveUrl || p.live_url || p.link || p.demo_url;
          return `
            <div class="obs-reveal p-6 rounded-2xl bg-zinc-950/70 border border-white/[0.08] hover:border-white/[0.18] transition-all flex flex-col justify-between space-y-4 shadow-xl">
              <div class="space-y-3">
                ${media ? `
                  <div class="w-full h-44 rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden relative">
                    <img src="${media}" alt="${p.title || p.name}" class="w-full h-full object-cover" />
                    <span class="absolute top-2 left-2 text-[10px] font-mono px-2 py-0.5 rounded-md bg-zinc-950/80 text-zinc-400 border border-zinc-800">MEDIA</span>
                  </div>
                ` : ''}
                <h3 class="text-base font-bold text-white">${p.title || p.name}</h3>
                <p class="text-xs text-zinc-400 leading-relaxed">${p.case_study || p.description || ''}</p>
                <div class="flex flex-wrap gap-1.5 pt-1">
                  ${tech.map(t => `<span class="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800/80 text-[10px] font-mono text-zinc-400">${t}</span>`).join('')}
                </div>
              </div>
              <div class="flex items-center justify-between pt-4 border-t border-zinc-800/80 text-xs font-mono">
                ${gh ? `<a href="${gh.startsWith('http') ? gh : 'https://' + gh}" target="_blank" class="text-zinc-500 hover:text-white underline">Codebase ↗</a>` : '<span></span>'}
                ${live ? `<a href="${live.startsWith('http') ? live : 'https://' + live}" target="_blank" class="text-white hover:underline font-bold" style="color: ${accent};">Explore Live ↗</a>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>

    <!-- Career Timeline -->
    ${d.experiences.length > 0 ? `
      <section class="obs-reveal space-y-4">
        <div class="border-b border-zinc-800 pb-3">
          <h2 class="text-lg font-bold tracking-tight text-white">Career Systems Experience</h2>
        </div>
        <div class="space-y-3">
          ${d.experiences.map(e => `
            <div class="p-5 rounded-2xl bg-zinc-950/60 border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-bold text-white">${e.role || e.position} — <span class="text-zinc-400">${e.company || e.organization}</span></h3>
                <p class="text-xs text-zinc-400 mt-1">${Array.isArray(e.description) ? e.description.join(' ') : (e.description || '')}</p>
              </div>
              <span class="text-xs font-mono text-zinc-500 shrink-0">${e.start_date || ''} - ${e.end_date || 'Present'}</span>
            </div>
          `).join('')}
        </div>
      </section>
    ` : ''}

    <!-- Academic Foundations & Leadership -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <section class="obs-reveal space-y-4">
        <div class="border-b border-zinc-800 pb-2">
          <h2 class="text-sm font-bold text-white uppercase tracking-wider">Academic Foundations</h2>
        </div>
        <div class="space-y-3">
          ${(d.education.length > 0 ? d.education : [{ degree: 'B.S. in Computer Science', institution: 'University', year: 'Completed' }]).map(edu => `
            <div class="p-4 rounded-xl bg-zinc-950/60 border border-white/[0.08] space-y-1">
              <h3 class="text-xs font-bold text-white">${edu.degree || edu.studyType}</h3>
              <p class="text-xs text-zinc-400">${edu.institution || edu.school}</p>
              <p class="text-[10px] text-zinc-500 font-mono">${edu.start_date || ''} ${edu.start_date ? '—' : ''} ${edu.end_date || edu.year || 'Completed'}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="obs-reveal space-y-4">
        <div class="border-b border-zinc-800 pb-2">
          <h2 class="text-sm font-bold text-white uppercase tracking-wider">Leadership & Community</h2>
        </div>
        <div class="space-y-3">
          ${(d.leadership.length > 0 ? d.leadership : [{ role: 'Engineering Guild Lead', organization: 'Open Source', description: 'Mentored engineers and guided system architectures.' }]).map(l => `
            <div class="p-4 rounded-xl bg-zinc-950/60 border border-white/[0.08] space-y-1">
              <h3 class="text-xs font-bold text-white">${l.role || l.title || 'Leadership'}</h3>
              <p class="text-xs text-zinc-400">${l.organization || l.company || ''}</p>
              <p class="text-xs text-zinc-400">${l.description || (typeof l === 'string' ? l : '')}</p>
            </div>
          `).join('')}
        </div>
      </section>
    </div>

    <!-- Contact Form -->
    <section class="obs-reveal p-8 rounded-3xl bg-zinc-950/70 border border-white/[0.08] space-y-4">
      <h2 class="text-lg font-bold text-white">Direct Communication Channel</h2>
      <p class="text-xs text-zinc-400">Direct transmission to ${d.email}.</p>
      <form onsubmit="event.preventDefault(); window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent('${d.email}'), '_blank');" class="space-y-4 pt-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="text" placeholder="Your Name" required class="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 outline-none" />
          <input type="email" placeholder="Your Email" required class="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 outline-none" />
        </div>
        <textarea rows="3" placeholder="Inquiry or project details..." required class="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 outline-none"></textarea>
        <button type="submit" class="w-full py-3 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider cursor-pointer hover:bg-zinc-200 transition-colors">
          Transmit Inquiry to ${d.name}
        </button>
      </form>
    </section>

    <!-- Footer -->
    <footer class="pt-8 pb-12 border-t border-zinc-800/80 text-center text-xs text-zinc-500 font-mono">
      <p>© ${new Date().getFullYear()} ${d.name}. Tokyo Stealth Cupertino Architecture.</p>
    </footer>

  </div>

  <script>
    ${generateIntroSplashScript()}

    var spotlight = document.getElementById('spotlight');
    window.addEventListener('mousemove', function(e) {
      if (spotlight) {
        spotlight.style.background = 'radial-gradient(650px circle at ' + e.clientX + 'px ' + e.clientY + 'px, ${accent}15, transparent 80%)';
      }
    });

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) entry.target.classList.add('obs-revealed');
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.obs-reveal').forEach(function(el) { observer.observe(el); });
    }
  </script>
</body>
</html>`;
};

// Main Export Dispatcher
export const generateStandalonePortfolioHtml = ({ data = {}, templateId = 'sai-neo-bento', themeConfig = {}, vibeConfig = {} }) => {
  const common = normalizePortfolioData(data);
  const effectiveType = templateId || (vibeConfig && vibeConfig.templateType) || (vibeConfig && vibeConfig.category) || 'sai-neo-bento';

  if (effectiveType === 'cyber-terminal-pro' || effectiveType === 'cyber' || (vibeConfig && vibeConfig.category === 'cyber')) {
    return generateCyberTerminalHtml(common, vibeConfig);
  }
  if (effectiveType === 'aurora-glass-executive' || effectiveType === 'aurora' || (vibeConfig && vibeConfig.category === 'aurora')) {
    return generateAuroraGlassHtml(common, vibeConfig);
  }
  if (effectiveType === 'neo-brutalist' || effectiveType === 'brutalist' || (vibeConfig && vibeConfig.category === 'brutalist')) {
    return generateNeoBrutalistHtml(common, vibeConfig);
  }
  if (effectiveType === 'obsidian-elite' || effectiveType === 'obsidian' || (vibeConfig && vibeConfig.category === 'obsidian')) {
    return generateObsidianEliteHtml(common, vibeConfig);
  }
  
  // Default to cyber terminal pro if not specified
  return generateCyberTerminalHtml(common, vibeConfig);
};

export default generateStandalonePortfolioHtml;
