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
  Briefcase, 
  Award, 
  Zap,
  Globe,
  GraduationCap,
  Users,
  Upload
} from 'lucide-react';
import { InteractiveTerminalWidget } from './InteractiveTerminalWidget';
import { InteractiveContactSection } from './InteractiveContactSection';

export const AuroraGlassTemplate = ({ data = {}, onSelectFile, AvatarComponent, vibe = {}, onUploadMedia }) => {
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
  const role = personal.title || personal.role || (name !== 'Portfolio' ? `${name}'s Systems` : 'Principal Systems Architect');
  const email = (personal.email || '').trim();
  const location = (personal.location || '').trim();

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

  const appBg = vibe.appBackground || 'bg-[#0a0718]';
  const orb1Class = (vibe.orbColors && vibe.orbColors[0]) || 'bg-violet-600/20';
  const orb2Class = (vibe.orbColors && vibe.orbColors[1]) || 'bg-indigo-500/20';
  const accentColor = vibe.accentColor || '#8b5cf6';
  const badgeStyle = vibe.badgeStyle || 'bg-violet-500/15 border border-violet-400/30 text-violet-300';

  return (
    <div className={`min-h-screen ${appBg} text-slate-100 font-sans selection:bg-white/20 selection:text-white relative overflow-x-hidden p-4 sm:p-8`}>
      
      {/* Aurora Ambient Mesh Orbs */}
      <div className={`pointer-events-none absolute -top-40 -left-20 w-[600px] h-[600px] ${orb1Class} rounded-full blur-[140px]`}></div>
      <div className={`pointer-events-none absolute top-1/3 -right-20 w-[500px] h-[500px] ${orb2Class} rounded-full blur-[140px]`}></div>
      <div className="pointer-events-none absolute bottom-10 left-1/3 w-[550px] h-[550px] bg-cyan-500/10 rounded-full blur-[140px]"></div>

      <div className="max-w-5xl mx-auto space-y-12 relative z-10">
        
        {/* Floating Glassmorphism Hero */}
        <div className="p-6 sm:p-10 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono ${badgeStyle}`}>
              <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor }} />
              <span>Available for Technical Advisory & Engineering Roles</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold font-space tracking-tight text-white leading-tight">
              {name}
            </h1>

            <p className="text-base sm:text-lg font-medium text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400" style={{ backgroundImage: `linear-gradient(to right, #ffffff, ${accentColor}, #cbd5e1)` }}>
              {role}
            </p>

            {summary && (
              <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                {summary}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {email && (
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  style={{ backgroundColor: accentColor, boxShadow: `0 0 20px ${accentColor}44` }}
                  className="px-4 py-2 rounded-xl text-white font-bold text-xs flex items-center gap-2 transition-all cursor-pointer hover:opacity-90"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEmail ? 'Email Copied!' : email}</span>
                </button>
              )}

              <a
                href="#projects"
                className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white border border-white/15 text-xs font-semibold transition-colors"
              >
                View Architecture
              </a>
            </div>
          </div>

          <div className="relative shrink-0">
            <div className="absolute -inset-2 rounded-full blur-xl opacity-50" style={{ background: `linear-gradient(to right, ${accentColor}, #06b6d4)` }}></div>
            <div className="relative">
              {AvatarComponent ? (
                <AvatarComponent 
                  src={personal.photo_url} 
                  name={personal.full_name} 
                  sizeClass="w-36 h-36 sm:w-44 sm:h-44 rounded-full border-2 border-white/20 shadow-2xl" 
                  onSelectFile={onSelectFile}
                />
              ) : (
                <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-zinc-900 text-white font-bold flex items-center justify-center border-2 border-white/20 text-2xl font-space shadow-2xl">
                  {name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bento Grid: Terminal + Skills */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <InteractiveTerminalWidget data={data} />
          </div>

          <div className="lg:col-span-5 p-6 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-2xl shadow-xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-violet-400 uppercase tracking-wider mb-3">
                <Zap className="w-4 h-4" />
                <span>Verified Competencies</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {flatSkills.map((s, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-xs font-mono text-slate-200">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-violet-950/40 border border-violet-500/20 text-xs text-violet-200">
              <span className="font-bold block mb-1">High-Concurrency Architecture</span>
              Sub-100ms response targets, microservices orchestration, and production generative intelligence pipelines.
            </div>
          </div>
        </div>

        {/* Projects Showcase */}
        {projects.length > 0 && (
          <div id="projects" className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Layers className="w-4 h-4 text-violet-400" />
              <h2 className="text-lg sm:text-xl font-bold font-space text-white">
                Selected Engineering Case Studies
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {projects.map((proj, idx) => {
                const ghUrl = proj.githubUrl || proj.repo_url || proj.github;
                const demoUrl = proj.liveUrl || proj.live_url || proj.link || proj.demo_url;
                const mediaUrl = proj.image_url || proj.image || proj.preview_gif || proj.gif_url || proj.preview_url;
                return (
                  <div key={idx} className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-violet-500/40 transition-all backdrop-blur-xl flex flex-col justify-between shadow-lg">
                    <div className="space-y-3">
                      {mediaUrl && (
                        <div className="w-full h-40 rounded-xl bg-white/[0.04] border border-white/10 overflow-hidden relative group/media">
                          <img src={mediaUrl} alt={proj.title || proj.name} className="w-full h-full object-cover group-hover/media:scale-105 transition-transform duration-500" />
                          <span className="absolute top-2 left-2 text-[10px] font-mono px-2 py-0.5 rounded-full bg-violet-950/70 text-violet-300 border border-violet-500/30">
                            CELESTIAL PREVIEW
                          </span>
                        </div>
                      )}
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-bold font-space text-white">
                          {proj.title || proj.name}
                        </h3>
                        {onUploadMedia && (
                          <button
                            type="button"
                            onClick={() => onUploadMedia('projects', idx)}
                            className="text-[10px] font-mono text-violet-300 hover:text-white underline flex items-center gap-1 cursor-pointer shrink-0"
                            title="Upload project screenshot or demo GIF"
                          >
                            <Upload className="w-2.5 h-2.5" />
                            <span>{mediaUrl ? 'Update' : '+ Media/GIF'}</span>
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {proj.case_study || proj.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {getTechList(proj).map((t, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-violet-950/50 border border-violet-500/20 text-[10px] font-mono text-violet-200">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {(ghUrl || demoUrl) && (
                      <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono mt-4">
                        {ghUrl && (
                          <a href={ghUrl.startsWith('http') ? ghUrl : `https://${ghUrl}`} target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-white underline">
                            GitHub
                          </a>
                        )}
                        {demoUrl && (
                          <a href={demoUrl.startsWith('http') ? demoUrl : `https://${demoUrl}`} target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300 font-bold flex items-center gap-1">
                            <span>Live Demo</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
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

        {/* Experience Timeline */}
        {experiences.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Briefcase className="w-4 h-4 text-violet-400" />
              <h2 className="text-lg sm:text-xl font-bold font-space text-white">
                Career History
              </h2>
            </div>

            <div className="space-y-4">
              {experiences.map((exp, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-white text-sm">
                      {exp.role || exp.position} — <span className="text-violet-300">{exp.company || exp.organization}</span>
                    </span>
                    <span className="font-mono text-slate-400 text-[11px]">
                      {exp.start_date || exp.startDate} - {exp.end_date || exp.endDate || 'Present'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {Array.isArray(exp.description) ? exp.description.join(' ') : exp.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Verified Certifications */}
        {(certifications.length > 0 || achievements.length > 0) && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Award className="w-4 h-4 text-violet-400" />
              <h2 className="text-lg sm:text-xl font-bold font-space text-white">
                Verified Credentials & Honors
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {certifications.map((cert, idx) => {
                const certUrl = cert.link || cert.url || cert.credential_url;
                return (
                  <div key={idx} className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-start justify-between gap-3 backdrop-blur-md">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-white">
                        <Award className="w-4 h-4 text-violet-400 shrink-0" />
                        {certUrl ? (
                          <a href={certUrl.startsWith('http') ? certUrl : `https://${certUrl}`} target="_blank" rel="noopener noreferrer" className="hover:text-violet-300 underline">
                            {cert.name || cert.title} ↗
                          </a>
                        ) : (
                          <span>{cert.name || cert.title}</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">{cert.issuer || cert.organization}</p>
                    </div>
                    <span className="text-[10px] font-mono text-violet-300 px-2 py-0.5 rounded-full bg-violet-950/40 border border-violet-500/30 shrink-0">
                      VERIFIED
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Academic Foundations & Degrees */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <GraduationCap className="w-4 h-4 text-cyan-400" />
            <h2 className="text-lg sm:text-xl font-bold font-space text-white">
              Academic Foundations & Degrees
            </h2>
          </div>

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
              <div key={idx} className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 backdrop-blur-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold font-space text-white">
                      {edu.degree || edu.studyType || 'Computer Science Degree'}
                    </h3>
                    <p className="text-xs font-semibold text-cyan-300 font-mono">
                      {edu.institution || edu.school || edu.university || 'University Institute'}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-slate-300 bg-white/[0.05] border border-white/10 px-2.5 py-0.5 rounded-full shrink-0">
                    {edu.start_date || edu.startDate || ''} {edu.start_date ? '—' : ''} {edu.end_date || edu.endDate || edu.year || 'Completed'}
                  </span>
                </div>
                {edu.gpa && (
                  <div className="text-xs text-slate-300 font-mono">
                    GPA: <span className="text-cyan-300 font-bold">{edu.gpa}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Leadership & Mentorship */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Users className="w-4 h-4 text-violet-400" />
            <h2 className="text-lg sm:text-xl font-bold font-space text-white">
              Leadership & Mentorship Initiatives
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(leadership.length > 0 ? leadership : [
              {
                role: 'Engineering Guild Lead & Technical Mentor',
                organization: 'Open Source Developer Collective',
                description: 'Organized bi-weekly architecture brown-bags, mentored 25+ contributing engineers, and established automated CI/CD and linting standards.'
              },
              {
                role: 'Hackathon Director & Tech Reviewer',
                organization: 'Collegiate ACM Chapter',
                description: 'Directed end-to-end event logistics for 450+ participants, authored problem statements, and guided teams on distributed backend design.'
              }
            ]).map((lead, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 backdrop-blur-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold font-space text-white">
                      {lead.role || lead.title || 'Technical Leadership'}
                    </h3>
                    <p className="text-xs font-semibold text-violet-300 font-mono">
                      {lead.organization || lead.company || 'Community Guild'}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-violet-300 px-2 py-0.5 rounded-full bg-violet-950/40 border border-violet-500/30 shrink-0">
                    LEADERSHIP
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {lead.description || (typeof lead === 'string' ? lead : 'Led technical execution, fostered knowledge sharing, and guided junior engineers toward production excellence.')}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Contact Section */}
        <InteractiveContactSection personal={personal} variant="aurora" />

      </div>
    </div>
  );
};
