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
  Image as ImageIcon,
  Play, 
  Zap, 
  Star, 
  Check, 
  ArrowUpRight 
} from 'lucide-react';
import { InteractiveTerminalWidget } from './InteractiveTerminalWidget';
import { InteractiveContactSection } from './InteractiveContactSection';
import { GithubIcon, LinkedinIcon } from './SocialIcons';

export const NeoBrutalistTemplate = ({ 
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
  const role = personal.title || personal.role || (name !== 'Portfolio' ? `${name}'s Systems` : 'Full-Stack & Systems Engineer');

  // Flat skills list
  const flatSkills = skills.flatMap((s) => (Array.isArray(s.items) ? s.items : (typeof s === 'string' ? [s] : [])));

  // Scroll reveal trigger
  const containerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('brutalist-revealed');
        }
      });
    }, { threshold: 0.1 });

    const elements = containerRef.current?.querySelectorAll('.brutalist-reveal');
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [projects, experiences, certifications, education, leadership]);

  return (
    <div 
      ref={containerRef}
      className={`min-h-screen w-full ${vibe.appBackground || 'bg-[#fef08a]'} text-black font-sans selection:bg-black selection:text-yellow-300 relative overflow-hidden`}
    >
      <style>{`
        .brutalist-shadow {
          box-shadow: 6px 6px 0px #000;
        }
        .brutalist-shadow-lg {
          box-shadow: 8px 8px 0px #000;
        }
        .brutalist-shadow-sm {
          box-shadow: 4px 4px 0px #000;
        }
        .brutalist-card:hover {
          transform: translate(-2px, -2px);
          box-shadow: 8px 8px 0px #000;
        }
        .brutalist-reveal {
          opacity: 0;
          transform: translateY(24px) scale(0.98);
          transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .brutalist-revealed {
          opacity: 1;
          transform: translateY(0px) scale(1);
        }
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: flex;
          width: 200%;
          animation: marquee 25s linear infinite;
        }
      `}</style>

      {/* TOP MARQUEE TICKER TAPE */}
      <div className="w-full bg-black text-white font-mono font-black text-xs sm:text-sm py-2.5 overflow-hidden border-b-4 border-black whitespace-nowrap z-30">
        <div className="animate-marquee flex items-center gap-8">
          <span>⚡ {role.toUpperCase()} ⚡</span>
          <span>•</span>
          <span>AVAILABLE FOR CONTRACT & FULL-TIME ENGINEERING ROLES</span>
          <span>•</span>
          <span>🚀 HIGH PERFORMANCE PRODUCTION CODE</span>
          <span>•</span>
          <span>AUTHENTIC BRUTALIST ARCHITECTURE</span>
          <span>•</span>
          <span>⚡ {role.toUpperCase()} ⚡</span>
          <span>•</span>
          <span>AVAILABLE FOR CONTRACT & FULL-TIME ENGINEERING ROLES</span>
          <span>•</span>
          <span>🚀 HIGH PERFORMANCE PRODUCTION CODE</span>
          <span>•</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-12">
        
        {/* 1. HERO SECTION */}
        <section className="brutalist-reveal bg-white border-4 border-black brutalist-shadow-lg p-6 sm:p-10 rounded-2xl relative">
          
          {/* Sticker badge */}
          <div className="absolute -top-4 -right-2 sm:-right-4 bg-[#ccff00] text-black font-black text-xs sm:text-sm uppercase px-4 py-1.5 border-3 border-black brutalist-shadow-sm rotate-2 flex items-center gap-1.5">
            <Zap className="w-4 h-4 fill-black" />
            <span>PORTFOLIO // VERIFIED BUILDER</span>
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 flex-1 order-2 lg:order-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-[#ff007f] text-white text-xs font-black uppercase px-3 py-1 border-2 border-black -rotate-1">
                <Flame className="w-3.5 h-3.5 fill-white" />
                <span>Verified Builder & Systems Hacker</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight leading-none text-black">
                {name}
              </h1>

              <div className="inline-block bg-[#00ffff] text-black font-mono font-bold text-sm sm:text-base px-3 py-1 border-2 border-black shadow-[3px_3px_0px_#000]">
                {role}
              </div>

              <p className="text-sm sm:text-base font-medium leading-relaxed max-w-2xl text-zinc-900 border-l-4 border-black pl-4">
                {summary}
              </p>

              {/* Social & Contact Pills */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-3">
                {personal.email && (
                  <span className="bg-yellow-200 border-2 border-black px-3 py-1 font-mono text-xs font-bold shadow-[2px_2px_0px_#000]">
                    ✉️ {personal.email}
                  </span>
                )}
                {personal.location && (
                  <span className="bg-emerald-200 border-2 border-black px-3 py-1 font-mono text-xs font-bold shadow-[2px_2px_0px_#000]">
                    📍 {personal.location}
                  </span>
                )}
                {(personal.github_url || personal.github) && (
                  <a
                    href={(personal.github_url || personal.github).startsWith('http') ? (personal.github_url || personal.github) : `https://${personal.github_url || personal.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white hover:bg-zinc-100 border-2 border-black px-3 py-1 font-bold text-xs flex items-center gap-1 shadow-[2px_2px_0px_#000] active:translate-x-0.5 active:translate-y-0.5"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
                {(personal.linkedin_url || personal.linkedin) && (
                  <a
                    href={(personal.linkedin_url || personal.linkedin).startsWith('http') ? (personal.linkedin_url || personal.linkedin) : `https://${personal.linkedin_url || personal.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#00ffff] hover:bg-cyan-300 border-2 border-black px-3 py-1 font-bold text-xs flex items-center gap-1 shadow-[2px_2px_0px_#000] active:translate-x-0.5 active:translate-y-0.5"
                  >
                    <LinkedinIcon className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            {/* Avatar block with thick brutalist border */}
            <div className="order-1 lg:order-2 shrink-0 relative group">
              <div className="relative border-4 border-black rounded-2xl overflow-hidden bg-white brutalist-shadow">
                {AvatarComponent ? (
                  <AvatarComponent 
                    src={personal.photo_url} 
                    name={name} 
                    sizeClass="w-36 h-36 sm:w-44 sm:h-44 object-cover" 
                    onSelectFile={onSelectFile}
                  />
                ) : (
                  <div className="w-36 h-36 sm:w-44 sm:h-44 bg-yellow-300 text-black font-black flex items-center justify-center text-3xl font-mono">
                    {name.split(' ').map(n => n[0]).join('').slice(0, 2) || 'BR'}
                  </div>
                )}
              </div>
              <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] font-mono font-bold px-2.5 py-0.5 rounded border border-white whitespace-nowrap">
                DEV_PORTRAIT
              </span>
            </div>
          </div>
        </section>

        {/* 2. CORE SKILLS MATRIX */}
        {flatSkills.length > 0 && (
          <section className="brutalist-reveal space-y-4">
            <div className="flex items-center gap-3">
              <span className="bg-black text-white px-3 py-1 font-black text-sm uppercase border-2 border-black">
                01. TECH WEAPONRY
              </span>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">Core Competencies & Stack</h2>
            </div>

            <div className="bg-white border-4 border-black brutalist-shadow p-6 rounded-2xl flex flex-wrap gap-2.5">
              {flatSkills.map((skill, i) => {
                const colors = ['bg-[#fef08a]', 'bg-[#bbf7d0]', 'bg-[#fed7aa]', 'bg-[#bae6fd]', 'bg-[#fbcfe8]', 'bg-[#ddd6fe]'];
                const bg = colors[i % colors.length];
                return (
                  <span 
                    key={i} 
                    className={`${bg} text-black font-mono font-black text-xs sm:text-sm px-3.5 py-1.5 border-2 border-black brutalist-shadow-sm hover:rotate-1 hover:scale-105 transition-transform cursor-default`}
                  >
                    {skill}
                  </span>
                );
              })}
            </div>
          </section>
        )}

        {/* 3. FLAGSHIP PROJECTS (With Preview Image/GIF frame + Upload Trigger) */}
        {projects.length > 0 && (
          <section id="projects" className="brutalist-reveal space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="bg-[#ff007f] text-white px-3 py-1 font-black text-sm uppercase border-2 border-black">
                  02. SHIPMENTS
                </span>
                <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">Flagship Projects & Demos</h2>
              </div>
              <span className="text-xs font-mono font-bold bg-white border-2 border-black px-2 py-1 shadow-[2px_2px_0px_#000]">
                {projects.length} CASE STUDIES
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((proj, idx) => {
                const ghUrl = proj.githubUrl || proj.repo_url || proj.github;
                const demoUrl = proj.liveUrl || proj.live_url || proj.link || proj.demo_url;
                const mediaUrl = proj.image_url || proj.image || proj.preview_gif || proj.gif_url || proj.preview_url;

                return (
                  <div 
                    key={idx} 
                    className="bg-white border-4 border-black brutalist-shadow p-5 sm:p-6 rounded-2xl flex flex-col justify-between brutalist-card transition-all relative group"
                  >
                    <div className="space-y-3">
                      
                      {/* Media / GIF Preview Frame */}
                      <div className="w-full h-44 sm:h-52 bg-zinc-100 border-3 border-black rounded-xl overflow-hidden relative group/media flex items-center justify-center">
                        {mediaUrl ? (
                          <img 
                            src={mediaUrl} 
                            alt={proj.title || proj.name} 
                            className="w-full h-full object-cover group-hover/media:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center p-4 text-center space-y-2">
                            <Code className="w-8 h-8 text-zinc-400" />
                            <span className="text-xs font-mono font-bold text-zinc-500">
                              Preview Image / GIF Not Uploaded
                            </span>
                          </div>
                        )}

                        {/* Upload trigger button on card */}
                        {onUploadMedia && (
                          <button
                            type="button"
                            onClick={() => onUploadMedia('projects', idx)}
                            className="absolute bottom-2 right-2 bg-black hover:bg-zinc-800 text-white text-[11px] font-mono font-bold px-3 py-1.5 rounded-lg border-2 border-white shadow-[2px_2px_0px_#000] flex items-center gap-1.5 opacity-90 group-hover/media:opacity-100 transition-opacity cursor-pointer"
                            title="Upload Screenshot or Animated Demo GIF for this project"
                          >
                            <Upload className="w-3 h-3 text-yellow-300" />
                            <span>{mediaUrl ? 'Change GIF/Pic' : 'Upload GIF/Pic'}</span>
                          </button>
                        )}

                        {mediaUrl && (
                          <span className="absolute top-2 left-2 bg-[#ccff00] text-black text-[10px] font-mono font-black px-2 py-0.5 border border-black shadow-[1px_1px_0px_#000]">
                            PREVIEW_ONLINE
                          </span>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-black text-lg sm:text-xl uppercase tracking-tight text-black">
                          {proj.title || proj.name || `Project #${idx + 1}`}
                        </h3>
                        <span className="bg-yellow-300 border-2 border-black font-mono font-bold text-xs px-2 py-0.5 shrink-0">
                          PROJ_{idx + 1}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm font-medium leading-relaxed text-zinc-800">
                        {proj.case_study || proj.description || 'Enterprise architecture and production-scale implementation.'}
                      </p>

                      {/* Tech stack */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(proj.technologies || proj.tech_stack || proj.techStack || []).map((t, i) => (
                          <span key={i} className="bg-zinc-100 border border-black font-mono font-bold text-[10px] px-2 py-0.5 text-black">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Links */}
                    <div className="pt-4 mt-4 border-t-2 border-black flex items-center gap-3">
                      {ghUrl && (
                        <a
                          href={ghUrl.startsWith('http') ? ghUrl : `https://${ghUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-black hover:bg-zinc-800 text-white font-bold text-xs uppercase px-3 py-2 border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1.5 active:translate-x-0.5 active:translate-y-0.5"
                        >
                          <GithubIcon className="w-3.5 h-3.5" />
                          <span>Source Code</span>
                        </a>
                      )}
                      {demoUrl && (
                        <a
                          href={demoUrl.startsWith('http') ? demoUrl : `https://${demoUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#00ffff] hover:bg-cyan-300 text-black font-black text-xs uppercase px-3 py-2 border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1.5 active:translate-x-0.5 active:translate-y-0.5"
                        >
                          <Play className="w-3.5 h-3.5 fill-black" />
                          <span>Live Demo ↗</span>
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
          <section id="experience" className="brutalist-reveal space-y-4">
            <div className="flex items-center gap-3">
              <span className="bg-[#00ffff] text-black px-3 py-1 font-black text-sm uppercase border-2 border-black">
                03. TRACK RECORD
              </span>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">Work Experience</h2>
            </div>

            <div className="space-y-4">
              {experiences.map((exp, idx) => {
                const mediaUrl = exp.logo_url || exp.preview_url || exp.image_url;
                return (
                  <div key={idx} className="bg-white border-4 border-black brutalist-shadow p-6 rounded-2xl space-y-2 relative">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-black pb-2">
                      <div className="flex items-center gap-3">
                        {mediaUrl && (
                          <img src={mediaUrl} alt={exp.company} className="w-8 h-8 object-contain border-2 border-black p-0.5 bg-zinc-50" />
                        )}
                        <div>
                          <h3 className="font-black text-base sm:text-lg uppercase">
                            {exp.role || exp.position || 'Engineering Role'}
                          </h3>
                          <span className="text-xs font-mono font-bold text-zinc-700 bg-yellow-200 px-2 py-0.5 border border-black">
                            {exp.company || exp.organization || 'Tech Company'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs bg-zinc-100 border-2 border-black px-2.5 py-1">
                          {exp.start_date || exp.startDate || '2022'} - {exp.end_date || exp.endDate || 'Present'}
                        </span>
                        {onUploadMedia && (
                          <button
                            type="button"
                            onClick={() => onUploadMedia('experiences', idx)}
                            className="bg-black text-white hover:bg-zinc-800 text-[10px] font-mono px-2 py-1 rounded border border-black cursor-pointer"
                            title="Upload logo / workplace preview"
                          >
                            + Photo/Logo
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm font-medium leading-relaxed text-zinc-900 pt-1">
                      {Array.isArray(exp.description) ? exp.description.join(' ') : exp.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 5. ACADEMIC FOUNDATIONS & DEGREES */}
        <section id="education" className="brutalist-reveal space-y-4">
          <div className="flex items-center gap-3">
            <span className="bg-[#ccff00] text-black px-3 py-1 font-black text-sm uppercase border-2 border-black">
              04. PEDIGREE
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">Academic Foundations</h2>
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
              <div key={idx} className="bg-white border-4 border-black brutalist-shadow p-5 rounded-2xl space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-black text-base uppercase text-black">
                      {edu.degree || edu.field || 'Computer Science Degree'}
                    </h3>
                    <p className="font-mono text-xs font-bold text-zinc-700 bg-cyan-200 inline-block px-2 py-0.5 border border-black mt-1">
                      {edu.institution || edu.school || 'University'}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold bg-black text-white px-2 py-1 shrink-0">
                    {edu.start_date || edu.startDate || ''} {edu.start_date ? '—' : ''} {edu.end_date || edu.endDate || 'Graduated'}
                  </span>
                </div>
                {(edu.gpa || edu.score) && (
                  <div className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 border border-black px-2 py-0.5 inline-block">
                    GPA / Score: {edu.gpa || edu.score}
                  </div>
                )}
                {edu.description && (
                  <p className="text-xs font-medium text-zinc-800 leading-relaxed pt-1">
                    {edu.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 6. LEADERSHIP & GUILD INITIATIVES */}
        <section id="leadership" className="brutalist-reveal space-y-4">
          <div className="flex items-center gap-3">
            <span className="bg-[#ff007f] text-white px-3 py-1 font-black text-sm uppercase border-2 border-black">
              05. LEADERSHIP
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">Leadership & Guild Impact</h2>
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
                <div key={idx} className="bg-white border-4 border-black brutalist-shadow p-5 rounded-2xl space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-black text-base uppercase text-black">
                        {lead.role || lead.title || 'Technical Leader'}
                      </h3>
                      <p className="font-mono text-xs font-bold text-zinc-700 bg-yellow-200 inline-block px-2 py-0.5 border border-black mt-1">
                        {lead.organization || lead.company || 'Community Collective'}
                      </p>
                    </div>
                    {onUploadMedia && (
                      <button
                        type="button"
                        onClick={() => onUploadMedia('leadership', idx)}
                        className="bg-black text-white text-[10px] font-mono px-2 py-1 rounded border border-black"
                        title="Upload event / team badge"
                      >
                        + Photo/Badge
                      </button>
                    )}
                  </div>
                  {mediaUrl && (
                    <img src={mediaUrl} alt={lead.role} className="w-full h-32 object-cover border-2 border-black rounded-lg" />
                  )}
                  {lead.description && (
                    <p className="text-xs font-medium text-zinc-800 leading-relaxed">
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
          <section id="certifications" className="brutalist-reveal space-y-4">
            <div className="flex items-center gap-3">
              <span className="bg-yellow-300 text-black px-3 py-1 font-black text-sm uppercase border-2 border-black">
                06. HONORS
              </span>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">Verified Certifications</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {certifications.map((cert, idx) => {
                const certUrl = cert.link || cert.url || cert.credential_url;
                const badgeUrl = cert.image_url || cert.badge_url;
                return (
                  <div key={idx} className="bg-white border-4 border-black brutalist-shadow p-4 rounded-xl space-y-2 flex flex-col justify-between">
                    <div className="space-y-1">
                      {badgeUrl && (
                        <img src={badgeUrl} alt={cert.name || cert.title} className="w-12 h-12 object-contain border border-black p-1 bg-zinc-50 mb-1" />
                      )}
                      <h4 className="font-black text-sm uppercase">
                        {cert.name || cert.title}
                      </h4>
                      <p className="text-xs font-mono font-bold text-zinc-600">
                        {cert.issuer || cert.organization || 'Issuing Authority'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-black">
                      <span className="bg-[#ccff00] text-black font-mono font-bold text-[10px] px-1.5 py-0.5 border border-black">
                        [VERIFIED]
                      </span>
                      {onUploadMedia && (
                        <button
                          type="button"
                          onClick={() => onUploadMedia('certifications', idx)}
                          className="text-[10px] font-mono text-zinc-600 hover:text-black underline cursor-pointer"
                        >
                          + Badge
                        </button>
                      )}
                      {certUrl && (
                        <a href={certUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-xs underline">
                          View ↗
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
        <section id="terminal" className="brutalist-reveal space-y-3">
          <div className="flex items-center gap-3">
            <span className="bg-black text-white px-3 py-1 font-black text-sm uppercase border-2 border-black">
              07. LIVE CLI
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">Interactive Terminal Shell</h2>
          </div>
          <div className="border-4 border-black brutalist-shadow rounded-2xl overflow-hidden">
            <InteractiveTerminalWidget data={data} theme="neo-brutalist" />
          </div>
        </section>

        {/* 9. INTERACTIVE CONTACT SECTION */}
        <section className="brutalist-reveal">
          <InteractiveContactSection personal={personal} variant="brutalist" />
        </section>

        {/* FOOTER */}
        <footer className="text-center py-6 font-mono font-bold text-xs text-black border-t-4 border-black">
          <span>⚡ {name.toUpperCase()} • PORTFOLIO & CODE SHOWCASE • © 2026</span>
        </footer>

      </div>
    </div>
  );
};

