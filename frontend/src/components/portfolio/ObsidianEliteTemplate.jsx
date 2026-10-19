import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  ExternalLink, 
  Sparkles, 
  Code, 
  Flame, 
  Award, 
  Briefcase, 
  GraduationCap, 
  Mail, 
  Upload, 
  Play, 
  ArrowUpRight, 
  Layers, 
  Check, 
  Cpu, 
  Shield 
} from 'lucide-react';
import { InteractiveTerminalWidget } from './InteractiveTerminalWidget';
import { InteractiveContactSection } from './InteractiveContactSection';
import { GithubIcon, LinkedinIcon } from './SocialIcons';

export const ObsidianEliteTemplate = ({ 
  data = {}, 
  onSelectFile, 
  AvatarComponent, 
  vibe = {},
  onUploadMedia 
}) => {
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
  const role = personal.title || personal.role || (name !== 'Portfolio' ? `${name}'s Systems` : 'Systems & Infrastructure Architect');

  // Flat skills list
  const flatSkills = skills.flatMap((s) => (Array.isArray(s.items) ? s.items : (typeof s === 'string' ? [s] : [])));

  // Cursor spotlight effect
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  // Scroll reveal observer
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('obsidian-revealed');
        }
      });
    }, { threshold: 0.1 });

    const elements = containerRef.current?.querySelectorAll('.obsidian-reveal');
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [projects, experiences, certifications, education, leadership]);

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`min-h-screen w-full ${vibe.appBackground || 'bg-[#050505]'} text-zinc-100 font-sans selection:bg-zinc-800 selection:text-white relative overflow-hidden`}
    >
      <style>{`
        .obsidian-reveal {
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1), transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .obsidian-revealed {
          opacity: 1;
          transform: translateY(0px);
        }
      `}</style>

      {/* Radial Mouse Spotlight Overlay */}
      <div 
        className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-300 opacity-70"
        style={{
          background: `radial-gradient(650px circle at ${mousePos.x}px ${mousePos.y}px, ${vibe.accentColor || '#ffffff'}18, transparent 80%)`
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-16 relative z-20">
        
        {/* 1. HERO SECTION */}
        <section className={`obsidian-reveal p-8 sm:p-12 rounded-3xl ${vibe.surfaceClass || 'bg-zinc-950/70'} ${vibe.borderClass || 'border border-white/[0.08]'} backdrop-blur-2xl shadow-2xl relative`}>
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
            
            <div className="space-y-5 flex-1 order-2 lg:order-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium tracking-widest uppercase bg-zinc-900 border border-zinc-800 text-zinc-400">
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: vibe.accentColor || '#10b981' }}></span>
                <span>SYSTEMS & CLOUD ARCHITECTURE</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
                {name}
              </h1>

              <p className="text-base sm:text-lg font-medium text-zinc-400 max-w-2xl leading-relaxed">
                {role}
              </p>

              <p className="text-xs sm:text-sm text-zinc-500 max-w-xl leading-relaxed border-l border-zinc-800 pl-4">
                {summary}
              </p>

              {/* Social Link Chips */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-3">
                {personal.email && (
                  <span className="px-3 py-1.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-zinc-300 font-mono text-xs">
                    {personal.email}
                  </span>
                )}
                {personal.location && (
                  <span className="px-3 py-1.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-zinc-400 font-mono text-xs">
                    📍 {personal.location}
                  </span>
                )}
                {(personal.github_url || personal.github) && (
                  <a
                    href={(personal.github_url || personal.github).startsWith('http') ? (personal.github_url || personal.github) : `https://${personal.github_url || personal.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-colors"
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
                    className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-colors"
                  >
                    <LinkedinIcon className="w-3.5 h-3.5 text-cyan-400" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3 h-3 text-zinc-500" />
                  </a>
                )}
              </div>
            </div>

            {/* Candidate Avatar */}
            <div className="order-1 lg:order-2 shrink-0 relative group">
              <div className="relative p-1 rounded-full bg-gradient-to-b from-zinc-700/50 to-zinc-900/50 border border-white/10 shadow-2xl">
                {AvatarComponent ? (
                  <AvatarComponent 
                    src={personal.photo_url} 
                    name={name} 
                    sizeClass="w-36 h-36 sm:w-44 sm:h-44 rounded-full object-cover" 
                    onSelectFile={onSelectFile}
                  />
                ) : (
                  <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-zinc-900 text-white font-extrabold flex items-center justify-center text-3xl font-mono border border-zinc-800">
                    {name.split(' ').map(n => n[0]).join('').slice(0, 2) || 'OB'}
                  </div>
                )}
              </div>
            </div>

          </div>
        </section>

        {/* 2. CORE SKILLS SPECTRUM */}
        {flatSkills.length > 0 && (
          <section className="obsidian-reveal space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2 text-zinc-400">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <h2 className="text-sm font-mono uppercase tracking-widest text-zinc-300">Technical Competencies</h2>
              </div>
              <span className="text-[10px] font-mono text-zinc-600">PRODUCTION READY</span>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-950/60 border border-white/[0.06] backdrop-blur-xl flex flex-wrap gap-2">
              {flatSkills.map((s, i) => (
                <span 
                  key={i} 
                  className="px-3 py-1.5 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800/80 text-xs font-mono transition-all cursor-default"
                >
                  {s}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* 3. FLAGSHIP PROJECTS (With Media/GIF Preview Frame + Upload Trigger) */}
        {projects.length > 0 && (
          <section id="projects" className="obsidian-reveal space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-mono uppercase tracking-widest text-zinc-300">Engineering Case Studies</h2>
              </div>
              <span className="text-[10px] font-mono text-zinc-600">SHOWCASE ARTIFACTS</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((proj, idx) => {
                const ghUrl = proj.githubUrl || proj.repo_url || proj.github;
                const demoUrl = proj.liveUrl || proj.live_url || proj.link || proj.demo_url;
                const mediaUrl = proj.image_url || proj.image || proj.preview_gif || proj.gif_url || proj.preview_url;

                return (
                  <div 
                    key={idx} 
                    className="p-6 rounded-2xl bg-zinc-950/70 border border-white/[0.08] hover:border-zinc-700/80 transition-all flex flex-col justify-between group space-y-4 shadow-xl"
                  >
                    <div className="space-y-4">
                      {/* Media / Demo GIF Preview Container */}
                      <div className="w-full h-48 sm:h-56 rounded-xl bg-zinc-900/70 border border-zinc-800 overflow-hidden relative group/media flex items-center justify-center">
                        {mediaUrl ? (
                          <img 
                            src={mediaUrl} 
                            alt={proj.title || proj.name} 
                            className="w-full h-full object-cover group-hover/media:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center text-center p-4 text-zinc-600 space-y-2">
                            <Layers className="w-8 h-8 opacity-40" />
                            <span className="text-xs font-mono">No Preview Image / GIF Uploaded</span>
                          </div>
                        )}

                        {/* On-card media upload button */}
                        {onUploadMedia && (
                          <button
                            type="button"
                            onClick={() => onUploadMedia('projects', idx)}
                            className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-zinc-950/90 hover:bg-black text-white text-[11px] font-mono border border-zinc-700 opacity-80 group-hover/media:opacity-100 transition-opacity flex items-center gap-1.5 cursor-pointer shadow-lg"
                            title="Upload project screenshot or demo GIF"
                          >
                            <Upload className="w-3 h-3 text-cyan-400" />
                            <span>{mediaUrl ? 'Update Media' : 'Upload GIF / Pic'}</span>
                          </button>
                        )}

                        {mediaUrl && (
                          <span className="absolute top-3 left-3 text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-950/80 text-emerald-400 border border-emerald-500/30">
                            LIVE ARTIFACT
                          </span>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                          {proj.title || proj.name || `Project #${idx + 1}`}
                        </h3>
                        <span className="text-xs font-mono text-zinc-600 shrink-0">
                          PROJ_{String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                        {proj.case_study || proj.description || 'Enterprise architecture and resilient cloud deployment.'}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {(proj.technologies || proj.tech_stack || proj.techStack || []).map((t, i) => (
                          <span key={i} className="px-2.5 py-0.5 rounded bg-zinc-900 border border-zinc-800/80 text-[11px] font-mono text-zinc-400">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Links */}
                    <div className="pt-4 border-t border-zinc-900 flex items-center gap-4 text-xs font-mono">
                      {ghUrl && (
                        <a 
                          href={ghUrl.startsWith('http') ? ghUrl : `https://${ghUrl}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
                        >
                          <GithubIcon className="w-3.5 h-3.5" />
                          <span>Code Repository</span>
                        </a>
                      )}
                      {demoUrl && (
                        <a 
                          href={demoUrl.startsWith('http') ? demoUrl : `https://${demoUrl}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Interactive Demo ↗</span>
                        </a>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. WORK EXPERIENCE */}
        {experiences.length > 0 && (
          <section id="experience" className="obsidian-reveal space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-400" />
                <h2 className="text-sm font-mono uppercase tracking-widest text-zinc-300">Professional Experience</h2>
              </div>
              <span className="text-[10px] font-mono text-zinc-600">CAREER ARCHITECTURE</span>
            </div>

            <div className="space-y-4">
              {experiences.map((exp, idx) => {
                const mediaUrl = exp.logo_url || exp.preview_url || exp.image_url;
                return (
                  <div key={idx} className="p-6 rounded-2xl bg-zinc-950/60 border border-white/[0.06] space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-900 pb-3">
                      <div className="flex items-center gap-3">
                        {mediaUrl && (
                          <img src={mediaUrl} alt={exp.company} className="w-8 h-8 rounded object-contain border border-zinc-800 p-0.5 bg-zinc-900" />
                        )}
                        <div>
                          <h3 className="font-bold text-white text-base">
                            {exp.role || exp.position || 'Software Engineer'}
                          </h3>
                          <p className="text-xs font-mono text-cyan-400">
                            {exp.company || exp.organization || 'Technology Company'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-zinc-500">
                          {exp.start_date || exp.startDate || '2022'} — {exp.end_date || exp.endDate || 'Present'}
                        </span>
                        {onUploadMedia && (
                          <button
                            type="button"
                            onClick={() => onUploadMedia('experiences', idx)}
                            className="text-[10px] font-mono text-zinc-500 hover:text-zinc-300 border border-zinc-800 px-2 py-0.5 rounded cursor-pointer"
                            title="Upload company logo / workplace preview"
                          >
                            + Media
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      {Array.isArray(exp.description) ? exp.description.join(' ') : exp.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 5. ACADEMIC FOUNDATIONS & DEGREES */}
        <section id="education" className="obsidian-reveal space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-mono uppercase tracking-widest text-zinc-300">Scholastic Pedigree</h2>
            </div>
            <span className="text-[10px] font-mono text-zinc-600">DEGREES & CREDENTIALS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(education.length > 0 ? education : [
              {
                degree: 'B.S. in Computer Science & Engineering',
                institution: 'University Institute of Technology',
                start_date: '2020',
                end_date: '2024',
                gpa: '3.9 / 4.0 (Dean\'s Honor List)',
                description: 'Specialization in Distributed Systems, Machine Learning Architectures & Algorithmic Complexity.'
              }
            ]).map((edu, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-zinc-950/60 border border-white/[0.06] space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-white text-base">
                      {edu.degree || edu.field || 'Computer Science Degree'}
                    </h3>
                    <p className="text-xs font-mono text-cyan-400">
                      {edu.institution || edu.school || 'University'}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-zinc-500">
                    {edu.start_date || edu.startDate || ''} {edu.start_date ? '—' : ''} {edu.end_date || edu.endDate || 'Graduated'}
                  </span>
                </div>
                {(edu.gpa || edu.score) && (
                  <span className="inline-block px-2.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-xs font-mono text-emerald-400">
                    GPA: {edu.gpa || edu.score}
                  </span>
                )}
                {edu.description && (
                  <p className="text-xs text-zinc-400 leading-relaxed pt-1">
                    {edu.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 6. LEADERSHIP & GUILD INITIATIVES */}
        <section id="leadership" className="obsidian-reveal space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-mono uppercase tracking-widest text-zinc-300">Leadership & Mentorship</h2>
            </div>
            <span className="text-[10px] font-mono text-zinc-600">COMMUNITY IMPACT</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(leadership.length > 0 ? leadership : [
              {
                role: 'Engineering Guild Lead & Technical Mentor',
                organization: 'Open-Source Developer Community',
                start_date: '2023',
                end_date: 'Present',
                description: 'Mentoring 40+ junior developers, spearheading architectural design reviews, and driving engineering excellence across agile pods.'
              }
            ]).map((lead, idx) => {
              const mediaUrl = lead.image_url || lead.badge_url;
              return (
                <div key={idx} className="p-6 rounded-2xl bg-zinc-950/60 border border-white/[0.06] space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-white text-base">
                        {lead.role || lead.title || 'Technical Leader'}
                      </h3>
                      <p className="text-xs font-mono text-emerald-400">
                        {lead.organization || lead.company || 'Guild Collective'}
                      </p>
                    </div>
                    {onUploadMedia && (
                      <button
                        type="button"
                        onClick={() => onUploadMedia('leadership', idx)}
                        className="text-[10px] font-mono text-zinc-500 hover:text-zinc-300 border border-zinc-800 px-2 py-0.5 rounded cursor-pointer"
                        title="Upload leadership photo or guild badge"
                      >
                        + Media
                      </button>
                    )}
                  </div>
                  {mediaUrl && (
                    <img src={mediaUrl} alt={lead.role} className="w-full h-32 object-cover rounded-lg border border-zinc-800 my-2" />
                  )}
                  {lead.description && (
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {lead.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. VERIFIED CERTIFICATIONS */}
        {certifications.length > 0 && (
          <section id="certifications" className="obsidian-reveal space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-mono uppercase tracking-widest text-zinc-300">Verified Credentials</h2>
              </div>
              <span className="text-[10px] font-mono text-zinc-600">HONORS</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {certifications.map((cert, idx) => {
                const certUrl = cert.link || cert.url || cert.credential_url;
                const badgeUrl = cert.image_url || cert.badge_url;
                return (
                  <div key={idx} className="p-5 rounded-2xl bg-zinc-950/60 border border-white/[0.06] space-y-2 flex flex-col justify-between">
                    <div className="space-y-1">
                      {badgeUrl && (
                        <img src={badgeUrl} alt={cert.name} className="w-10 h-10 object-contain rounded border border-zinc-800 p-1 mb-2 bg-zinc-900" />
                      )}
                      <h4 className="font-bold text-sm text-white">{cert.name || cert.title}</h4>
                      <p className="text-xs font-mono text-zinc-500">{cert.issuer || cert.organization || 'Issuing Authority'}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-zinc-900">
                      <span className="text-[10px] font-mono text-emerald-400">[VERIFIED]</span>
                      {onUploadMedia && (
                        <button
                          type="button"
                          onClick={() => onUploadMedia('certifications', idx)}
                          className="text-[10px] font-mono text-zinc-500 hover:text-zinc-300 underline cursor-pointer"
                        >
                          + Badge
                        </button>
                      )}
                      {certUrl && (
                        <a href={certUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-zinc-400 hover:text-white underline">
                          Credential ↗
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 8. EMBEDDED INTERACTIVE TERMINAL */}
        <section id="terminal" className="obsidian-reveal space-y-3">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-mono uppercase tracking-widest text-zinc-300">Interactive CLI Shell</h2>
          </div>
          <div className="rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl">
            <InteractiveTerminalWidget data={data} theme="obsidian" />
          </div>
        </section>

        {/* 9. INTERACTIVE CONTACT SECTION */}
        <section className="obsidian-reveal">
          <InteractiveContactSection personal={personal} variant="obsidian" />
        </section>

        {/* FOOTER */}
        <footer className="text-center py-6 text-xs font-mono text-zinc-600 border-t border-zinc-900">
          <span>{name.toUpperCase()} • ALL RIGHTS RESERVED • © 2026</span>
        </footer>

      </div>
    </div>
  );
};

