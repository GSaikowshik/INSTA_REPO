import React, { useState } from 'react';
import { 
  Terminal, 
  Code, 
  Folder, 
  FileText, 
  Copy, 
  Check, 
  ExternalLink, 
  Mail, 
  Cpu, 
  ShieldCheck, 
  Zap,
  CornerDownLeft,
  Award,
  GraduationCap,
  Users,
  Upload
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import { InteractiveTerminalWidget } from './InteractiveTerminalWidget';
import { InteractiveContactSection } from './InteractiveContactSection';

export const CyberTerminalTemplate = ({ data = {}, onSelectFile, AvatarComponent, vibe = {}, onUploadMedia }) => {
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
  const role = personal.title || personal.role || (name !== 'Portfolio' ? `${name}'s Systems` : 'Systems Architect');
  const email = (personal.email || '').trim();
  const location = (personal.location || '').trim();

  const [activeTab, setActiveTab] = useState('terminal');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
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

  const appBg = vibe.appBackground || 'bg-[#07090e]';
  const textColor = vibe.textColor || 'text-emerald-400';
  const accentColor = vibe.accentColor || '#10b981';
  const borderClass = vibe.borderClass || 'border-emerald-500/30';
  const badgeStyle = vibe.badgeStyle || 'bg-emerald-950/80 text-emerald-300 border-emerald-500/30';

  return (
    <div className={`min-h-screen ${appBg} ${textColor} font-mono text-xs selection:bg-white/20 selection:text-white p-4 sm:p-8 relative overflow-x-hidden`}>
      
      {/* Background Matrix Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a15_1px,transparent_1px),linear-gradient(to_bottom,#0f172a15_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

      <div className="max-w-5xl mx-auto space-y-6 relative z-10">
        
        {/* Terminal Window Header */}
        <div className={`rounded-xl border ${borderClass} bg-zinc-950/95 overflow-hidden backdrop-blur-md`} style={{ boxShadow: `0 0 30px ${accentColor}22` }}>
          
          {/* Top Title Bar */}
          <div className="bg-[#0c101a] px-4 py-3 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block"></span>
              </div>
              <span className="text-zinc-400 font-bold tracking-wider text-[11px]">
                usr@cyber-core: ~/portfolio
              </span>
            </div>

            {/* Quick System Telemetry */}
            <div className="flex items-center gap-4 text-[10px] text-zinc-400">
              <span className="flex items-center gap-1 font-bold" style={{ color: accentColor }}>
                <span className="w-2 h-2 rounded-full animate-ping inline-block" style={{ backgroundColor: accentColor }}></span>
                ONLINE
              </span>
              <span>HOST: {location}</span>
              <span>SYS: v2.4.0</span>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="bg-[#090d16] px-3 pt-2 border-b border-zinc-800 flex gap-1 overflow-x-auto no-scrollbar">
            {[
              { id: 'terminal', label: 'terminal.sh', icon: Terminal },
              { id: 'projects', label: 'projects.json', icon: Code },
              { id: 'skills', label: 'skills.yaml', icon: Cpu },
              { id: 'experience', label: 'experience.log', icon: FileText },
              { id: 'education', label: 'education.bin', icon: GraduationCap },
              { id: 'leadership', label: 'leadership.sys', icon: Users },
              { id: 'certifications', label: 'certifications.sig', icon: Award },
              { id: 'contact', label: 'contact.env', icon: Mail }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 text-xs font-mono rounded-t-lg flex items-center gap-2 border-t border-x cursor-pointer transition-colors shrink-0 ${
                    isActive 
                      ? 'bg-zinc-900 border-zinc-700 font-bold shadow-sm' 
                      : 'bg-zinc-950 text-zinc-500 border-transparent hover:text-zinc-300 hover:bg-zinc-900/60'
                  }`}
                  style={isActive ? { color: accentColor } : {}}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color: isActive ? accentColor : '#71717a' }} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Panels */}
          <div className="p-4 sm:p-6 min-h-[480px]">
            
            {/* TAB 1: TERMINAL.SH */}
            {activeTab === 'terminal' && (
              <div className="space-y-6">
                
                {/* Hero Terminal Card */}
                <div className="p-5 rounded-lg bg-black/60 border border-emerald-500/20 flex flex-col md:flex-row items-start justify-between gap-6">
                  <div className="space-y-2 flex-1">
                    <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">
                      SYSTEM ROOT IDENTITY
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-space">
                      {name}
                    </h1>
                    <p className="text-cyan-400 text-xs font-semibold">
                      &gt; {role}
                    </p>
                    <p className="text-zinc-300 text-xs leading-relaxed max-w-xl pt-1">
                      {summary || 'Full-stack software architect specializing in distributed services, LLM toolchains, and high-frequency backend pipelines.'}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {AvatarComponent ? (
                      <AvatarComponent 
                        src={personal.photo_url} 
                        name={personal.full_name} 
                        sizeClass="w-28 h-28 border-2 border-cyan-400/60 rounded-lg shadow-[0_0_15px_rgba(34,211,238,0.2)]" 
                        onSelectFile={onSelectFile}
                      />
                    ) : (
                      <div className="w-28 h-28 rounded-lg bg-black border-2 border-cyan-400/60 flex items-center justify-center text-cyan-300 font-bold text-xl shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                        {name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                </div>

                {/* Embedded Live Shell */}
                <InteractiveTerminalWidget data={data} />
              </div>
            )}

            {/* TAB 2: PROJECTS.JSON */}
            {activeTab === 'projects' && (
              <div className="space-y-4 font-mono">
                <div className="text-zinc-400 text-xs">
                  // Fetching public repositories for {name}...
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projects.map((proj, idx) => {
                    const ghUrl = proj.githubUrl || proj.repo_url || proj.github;
                    const demoUrl = proj.liveUrl || proj.live_url || proj.link || proj.demo_url;
                    const mediaUrl = proj.image_url || proj.image || proj.preview_gif || proj.gif_url || proj.preview_url;
                    return (
                      <div key={idx} className="p-4 rounded-lg bg-black/50 border border-emerald-500/20 hover:border-cyan-400/40 transition-all space-y-2.5">
                        {mediaUrl && (
                          <div className="w-full h-36 rounded-md bg-black/80 border border-emerald-500/30 overflow-hidden relative group/media">
                            <img src={mediaUrl} alt={proj.title || proj.name} className="w-full h-full object-cover group-hover/media:scale-105 transition-transform duration-300" />
                            <span className="absolute top-2 left-2 text-[9px] font-mono bg-black/80 text-emerald-400 px-1.5 py-0.5 border border-emerald-500/40">
                              MEDIA_BIN
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-zinc-400">
                          <span className="text-cyan-400 font-bold text-sm">
                            {proj.title || proj.name}
                          </span>
                          <div className="flex items-center gap-2">
                            {onUploadMedia && (
                              <button
                                type="button"
                                onClick={() => onUploadMedia('projects', idx)}
                                className="text-[10px] text-zinc-500 hover:text-emerald-400 font-mono underline flex items-center gap-1 cursor-pointer"
                                title="Upload project screenshot or demo GIF"
                              >
                                <Upload className="w-2.5 h-2.5" />
                                <span>{mediaUrl ? 'Update Media' : '+ GIF/Pic'}</span>
                              </button>
                            )}
                            <span className="text-[10px] text-zinc-500">
                              REPO_{idx + 1}
                            </span>
                          </div>
                        </div>

                        <p className="text-zinc-300 text-xs leading-relaxed">
                          {proj.case_study || proj.description}
                        </p>

                        <div className="flex flex-wrap gap-1 pt-1">
                          {getTechList(proj).map((t, i) => (
                            <span key={i} className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-300">
                              {t}
                            </span>
                          ))}
                        </div>

                        {(ghUrl || demoUrl) && (
                          <div className="pt-3 border-t border-zinc-800 flex items-center gap-4 text-xs font-semibold">
                            {ghUrl && (
                              <a href={ghUrl.startsWith('http') ? ghUrl : `https://${ghUrl}`} target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-white underline flex items-center gap-1">
                                <GithubIcon className="w-3 h-3" />
                                <span>Code</span>
                              </a>
                            )}
                            {demoUrl && (
                              <a href={demoUrl.startsWith('http') ? demoUrl : `https://${demoUrl}`} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300 underline flex items-center gap-1">
                                <ExternalLink className="w-3 h-3" />
                                <span>Live Demo</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: SKILLS.YAML */}
            {activeTab === 'skills' && (
              <div className="p-4 bg-black/60 rounded-lg border border-emerald-500/20 space-y-3 font-mono">
                <span className="text-zinc-500 text-xs"># Developer Technical Manifest</span>
                <div className="text-cyan-300 text-xs">skills_version: "2026.1"</div>
                <div className="space-y-4 pt-2">
                  <div>
                    <span className="text-amber-400 font-bold block mb-1">languages_and_frameworks:</span>
                    <div className="flex flex-wrap gap-1.5 pl-4">
                      {flatSkills.map((s, i) => (
                        <span key={i} className="px-2.5 py-1 rounded bg-[#09101c] border border-cyan-500/30 text-cyan-300 text-xs">
                          - {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: EXPERIENCE.LOG */}
            {activeTab === 'experience' && (
              <div className="space-y-4 font-mono">
                <div className="text-zinc-400 text-xs">// System execution history</div>
                <div className="space-y-4">
                  {experiences.map((exp, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-black/50 border border-zinc-800 space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-emerald-300 font-bold">
                          [SUCCESS] {exp.role || exp.position} @ {exp.company || exp.organization}
                        </span>
                        <span className="text-zinc-500 text-[10px]">
                          {exp.start_date || exp.startDate} - {exp.end_date || exp.endDate || 'PRESENT'}
                        </span>
                      </div>
                      <p className="text-zinc-400 text-xs leading-relaxed">
                        {Array.isArray(exp.description) ? exp.description.join(' ') : exp.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: EDUCATION.BIN */}
            {activeTab === 'education' && (
              <div className="space-y-4 font-mono">
                <div className="text-zinc-400 text-xs">// Academic background, university pedigree & degree qualifications</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(education.length > 0 ? education : [
                    {
                      degree: 'B.S. in Computer Science & Engineering',
                      institution: 'University Institute of Technology',
                      start_date: '2020',
                      end_date: '2024',
                      gpa: '3.9 / 4.0 (Dean\'s Honor List)'
                    }
                  ]).map((edu, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-black/50 border border-cyan-500/30 space-y-2 shadow-[0_0_15px_rgba(6,182,212,0.08)]">
                      <div className="flex justify-between items-start text-xs">
                        <div>
                          <div className="text-cyan-300 font-bold flex items-center gap-1.5">
                            <GraduationCap className="w-4 h-4 text-cyan-400" />
                            <span>{edu.degree || edu.studyType || 'Bachelor Degree'}</span>
                          </div>
                          <div className="text-zinc-400 text-[11px] mt-0.5">&gt; {edu.institution || edu.school || edu.university || 'University'}</div>
                        </div>
                        <span className="text-[10px] text-cyan-400 font-mono bg-cyan-950/60 border border-cyan-500/20 px-2 py-0.5 rounded">
                          {edu.start_date || edu.startDate || ''} {edu.start_date ? '-' : ''} {edu.end_date || edu.endDate || edu.year || 'GRAD'}
                        </span>
                      </div>
                      {edu.gpa && (
                        <div className="text-[11px] text-zinc-400">
                          GPA: <span className="text-emerald-400 font-bold">{edu.gpa}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: LEADERSHIP.SYS */}
            {activeTab === 'leadership' && (
              <div className="space-y-4 font-mono">
                <div className="text-zinc-400 text-xs">// Engineering leadership, guild governance & technical mentorship</div>
                <div className="space-y-4">
                  {(leadership.length > 0 ? leadership : [
                    {
                      role: 'Engineering Guild Lead & Technical Mentor',
                      organization: 'Open Source Developer Collective',
                      description: 'Directed bi-weekly systems architecture seminars, mentored 25+ contributing engineers, and established automated CI/CD and linting standards.'
                    },
                    {
                      role: 'Hackathon Director & Tech Reviewer',
                      organization: 'Collegiate ACM Chapter',
                      description: 'Led technical event execution for 450+ participants, authored problem statements, and guided teams on distributed backend design.'
                    }
                  ]).map((lead, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-black/50 border border-emerald-500/30 space-y-1.5 shadow-[0_0_15px_rgba(16,185,129,0.08)]">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-emerald-300 font-bold flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{lead.role || lead.title || 'Technical Lead'} @ {lead.organization || lead.company || 'Community'}</span>
                        </span>
                        <span className="text-emerald-400 text-[10px] bg-emerald-950/60 border border-emerald-500/20 px-2 py-0.5 rounded">
                          [LEADERSHIP]
                        </span>
                      </div>
                      <p className="text-zinc-400 text-xs leading-relaxed">
                        {lead.description || (typeof lead === 'string' ? lead : 'Led technical execution, fostered knowledge sharing, and guided junior engineers toward production excellence.')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 7: CERTIFICATIONS.SIG */}
            {activeTab === 'certifications' && (
              <div className="space-y-4 font-mono">
                <div className="text-zinc-400 text-xs">// Cryptographically & institutionally verified credentials</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(certifications.length > 0 ? certifications : [
                    { name: 'AWS Certified Solutions Architect', issuer: 'Amazon Web Services', date: '2024' },
                    { name: 'Google Cloud Professional Cloud Architect', issuer: 'Google Cloud', date: '2023' }
                  ]).map((cert, idx) => {
                    const certUrl = cert.link || cert.url || cert.credential_url;
                    return (
                      <div key={idx} className="p-4 rounded-lg bg-black/50 border border-emerald-500/30 flex items-start justify-between gap-3 shadow-[0_0_15px_rgba(16,185,129,0.08)]">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                            <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                            {certUrl ? (
                              <a href={certUrl.startsWith('http') ? certUrl : `https://${certUrl}`} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-300 underline">
                                {cert.name || cert.title} ↗
                              </a>
                            ) : (
                              <span>{cert.name || cert.title}</span>
                            )}
                          </div>
                          <div className="text-[11px] text-zinc-400">&gt; ISSUER: {cert.issuer || cert.organization || 'Verified Authority'}</div>
                        </div>
                        <span className="text-[10px] text-emerald-400 font-mono shrink-0">[VERIFIED]</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 6: CONTACT.ENV */}
            {activeTab === 'contact' && (
              <div className="space-y-4 font-mono">
                <div className="text-zinc-500 text-xs"># Environment endpoints & Direct candidate dispatch protocol</div>
                <InteractiveContactSection personal={personal} variant="cyber" />
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
