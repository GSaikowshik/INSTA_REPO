import React from 'react';
import {
  normalizeUrl,
  extractBullets,
  formatDateRange,
  normalizeResumeData,
} from './resumeDataUtils';

export { normalizeUrl, extractBullets, formatDateRange, normalizeResumeData };

export const RESUME_FONT_OPTIONS = [
  { id: 'template-default', label: 'Template Default', family: '' },
  { id: 'inter', label: 'Inter (Modern Sans)', family: '"Inter", "Calibri", "Arial", sans-serif' },
  { id: 'ibm-plex', label: 'IBM Plex Sans', family: '"IBM Plex Sans", "Arial", sans-serif' },
  { id: 'source-sans', label: 'Source Sans 3', family: '"Source Sans 3", "Arial", sans-serif' },
  { id: 'dm-sans', label: 'DM Sans', family: '"DM Sans", "Arial", sans-serif' },
  { id: 'calibri', label: 'Calibri / Arial Classic', family: '"Calibri", "Arial", sans-serif' },
  { id: 'source-serif', label: 'Source Serif 4', family: '"Source Serif 4", "Georgia", serif' },
  { id: 'georgia', label: 'Georgia / Times Serif', family: '"Georgia", "Times New Roman", Times, serif' },
  { id: 'garamond', label: 'EB Garamond (Academic)', family: '"EB Garamond", "Georgia", serif' },
  { id: 'baskerville', label: 'Libre Baskerville', family: '"Libre Baskerville", "Georgia", serif' },
  { id: 'merriweather', label: 'Merriweather', family: '"Merriweather", "Georgia", serif' },
  { id: 'jetbrains-mono', label: 'IBM Plex Mono (Tech)', family: '"IBM Plex Mono", "JetBrains Mono", monospace' },
];

export const StandardA4ResumeSheet = ({
  data = {},
  serif = false,
  fontFamily: customFontFamily = '',
  headingFontFamily = '',
  fontOverride = '',
  accentTextClass = 'text-[#111111]',
  headingBorderClass = 'border-black',
  headerAlign = 'text-center',
  fontClass = '',
}) => {
  const {
    personal,
    expList,
    eduList,
    projList,
    certList,
    skillList,
    summaryText,
    leadershipList,
    achievementsList,
    additionalInfoList,
    sectionOrder,
  } = normalizeResumeData(data);

  const defaultFontFamily = serif
    ? '"Georgia", "Times New Roman", Times, serif'
    : '"Inter", "Calibri", "Arial", sans-serif';

  const resolvedFontFamily = fontOverride || customFontFamily || defaultFontFamily;
  const resolvedHeadingFont = fontOverride || headingFontFamily || resolvedFontFamily;
  const headingStyle = { fontFamily: resolvedHeadingFont };

  const headingClass = `text-[10.5pt] font-bold uppercase tracking-[0.04em] border-b ${headingBorderClass} pb-[2px] mt-[9px] mb-[4px] ${accentTextClass}`;

  const contactItems = [];
  if (personal.phone) {
    contactItems.push({
      key: 'phone',
      label: personal.phone,
      href: `tel:${personal.phone.replace(/[^0-9+]/g, '')}`,
    });
  }
  if (personal.email) {
    contactItems.push({
      key: 'email',
      label: personal.email,
      href: `mailto:${personal.email}`,
    });
  }
  if (personal.linkedin_url) {
    contactItems.push({
      key: 'linkedin',
      label: 'LinkedIn',
      href: normalizeUrl(personal.linkedin_url),
      external: true,
    });
  }
  if (personal.github_url) {
    contactItems.push({
      key: 'github',
      label: 'GitHub',
      href: normalizeUrl(personal.github_url),
      external: true,
    });
  }
  const portfolioHref = personal.portfolio_url || personal.website_url || personal.website;
  if (portfolioHref) {
    contactItems.push({
      key: 'portfolio',
      label: 'Portfolio',
      href: normalizeUrl(portfolioHref),
      external: true,
    });
  }
  if (personal.location) {
    contactItems.push({
      key: 'location',
      label: personal.location,
    });
  }

  const alignJustify =
    headerAlign === 'text-left'
      ? 'justify-start'
      : headerAlign === 'text-right'
        ? 'justify-end'
        : 'justify-center';

  const renderSummary = () => {
    if (!summaryText) return null;
    return (
      <section>
        <h2 className={headingClass} style={headingStyle}>Summary</h2>
        <p className="text-[9.5pt] leading-[1.25] text-[#111111]">{summaryText}</p>
      </section>
    );
  };

  const renderEducation = () => {
    if (!eduList || eduList.length === 0) return null;
    return (
      <section>
        <h2 className={headingClass} style={headingStyle}>Education</h2>
        <div className="space-y-[4px]">
          {eduList.map((edu, i) => {
            const institution = edu.institution || edu.school || '';
            const location = edu.location || '';
            const degreeBase = edu.degree || edu.area || '';
            const studyType = edu.studyType || edu.branch || '';
            const degreeLine = [
              degreeBase,
              studyType ? `${degreeBase ? 'in ' : ''}${studyType}` : '',
              edu.gpa ? `GPA: ${edu.gpa}` : '',
            ]
              .filter(Boolean)
              .join(' · ');
            const dateStr = formatDateRange(
              edu.start_date || edu.startDate,
              edu.end_date || edu.endDate,
              edu.date || edu.year
            );
            return (
              <div key={i}>
                <div className="flex justify-between items-baseline">
                  <span className="text-[10pt] font-bold text-[#111111]">{institution}</span>
                  {location && <span className="text-[9.5pt] text-[#111111]">{location}</span>}
                </div>
                {(degreeLine || dateStr) && (
                  <div className="flex justify-between items-baseline">
                    <span className="text-[9.5pt] italic text-[#111111]">{degreeLine}</span>
                    {dateStr && <span className="text-[9.5pt] text-[#111111]">{dateStr}</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  const renderSkills = () => {
    if (!skillList || skillList.length === 0) return null;
    return (
      <section>
        <h2 className={headingClass} style={headingStyle}>Skills</h2>
        <div className="space-y-[2px] text-[9.5pt] leading-[1.25]">
          {skillList.map((skill, i) => {
            const rawItems = skill.items || skill.keywords;
            const formatted = Array.isArray(rawItems)
              ? rawItems.filter(Boolean).join(', ')
              : rawItems || '';
            return (
              <div key={i}>
                <span className="font-bold">{skill.category || skill.name}: </span>
                <span>{formatted}</span>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  const renderExperience = () => {
    if (!expList || expList.length === 0) return null;
    return (
      <section>
        <h2 className={headingClass} style={headingStyle}>Work Experience</h2>
        {expList.map((exp, i) => {
          const role = exp.role || exp.position || '';
          const company = exp.company || exp.organization || '';
          const location = exp.location ? ` (${exp.location})` : '';
          const leftHeader = [role, company ? `${company}${location}` : '']
            .filter(Boolean)
            .join(' | ');
          const dateStr = formatDateRange(
            exp.start_date || exp.startDate,
            exp.end_date || exp.endDate,
            exp.date
          );
          const bullets = extractBullets(exp);

          return (
            <div key={i}>
              <div className="flex justify-between items-baseline mt-[6px] mb-[2px]">
                <span className="text-[10pt] font-bold text-[#111111]">{leftHeader}</span>
                {dateStr && <span className="text-[9.5pt] text-[#111111] shrink-0 ml-2">{dateStr}</span>}
              </div>
              {bullets.length > 0 && (
                <ul className="list-disc pl-[14px] space-y-[2px] text-[9.5pt] leading-[1.25] mb-[4px]">
                  {bullets.map((line, j) => (
                    <li key={j}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>
    );
  };

  const renderProjects = () => {
    if (!projList || projList.length === 0) return null;
    return (
      <section>
        <h2 className={headingClass} style={headingStyle}>Projects</h2>
        {projList.map((proj, i) => {
          const title = proj.title || proj.name || '';
          const repoUrl = proj.githubUrl || proj.repo_url || proj.github || proj.url;
          const demoUrl = proj.liveUrl || proj.live_url || proj.link || proj.demo_url || proj.website;
          const dateStr = formatDateRange(
            proj.start_date || proj.startDate,
            proj.end_date || proj.endDate,
            proj.date || proj.year
          );
          const rawTech = proj.techStack || proj.technologies;
          const techStr = Array.isArray(rawTech)
            ? rawTech.filter(Boolean).join(', ')
            : rawTech || '';
          const bullets = extractBullets(proj);

          return (
            <div key={i}>
              <div className="flex justify-between items-baseline mt-[6px] mb-[2px]">
                <span className="text-[10pt] font-bold text-[#111111]">
                  {title}
                  {repoUrl && (
                    <>
                      {' | '}
                      <a
                        href={normalizeUrl(repoUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-normal text-[#111111] no-underline hover:underline"
                      >
                        GitHub
                      </a>
                    </>
                  )}
                  {demoUrl && (
                    <>
                      {' | '}
                      <a
                        href={normalizeUrl(demoUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-normal text-[#111111] no-underline hover:underline"
                      >
                        Live Link
                      </a>
                    </>
                  )}
                </span>
                {dateStr && <span className="text-[9.5pt] text-[#111111] shrink-0 ml-2">{dateStr}</span>}
              </div>
              {techStr && (
                <div className="text-[9.5pt] leading-[1.2] mb-[2px]">
                  <span className="font-bold">Tech Stack:</span> {techStr}
                </div>
              )}
              {bullets.length > 0 && (
                <ul className="list-disc pl-[14px] space-y-[2px] text-[9.5pt] leading-[1.25] mb-[4px]">
                  {bullets.map((line, j) => (
                    <li key={j}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>
    );
  };

  const renderLeadership = () => {
    if (!leadershipList || leadershipList.length === 0) return null;
    return (
      <section>
        <h2 className={headingClass} style={headingStyle}>Positions of Responsibility</h2>
        {leadershipList.map((item, i) => {
          const role = item.role || item.title || item.position || '';
          const org = item.organization || item.company || item.institution || item.label || '';
          const location = item.location ? ` (${item.location})` : '';
          const leftHeader = [role, org ? `${org}${location}` : '']
            .filter(Boolean)
            .join(' | ');
          const dateStr = formatDateRange(
            item.startDate || item.start_date,
            item.endDate || item.end_date,
            item.date
          );
          const bullets = extractBullets(item);

          return (
            <div key={i}>
              <div className="flex justify-between items-baseline mt-[6px] mb-[2px]">
                <span className="text-[10pt] font-bold text-[#111111]">{leftHeader}</span>
                {dateStr && <span className="text-[9.5pt] text-[#111111] shrink-0 ml-2">{dateStr}</span>}
              </div>
              {bullets.length > 0 && (
                <ul className="list-disc pl-[14px] space-y-[2px] text-[9.5pt] leading-[1.25] mb-[4px]">
                  {bullets.map((line, j) => (
                    <li key={j}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>
    );
  };

  const renderCertifications = () => {
    if (!certList || certList.length === 0) return null;
    return (
      <section>
        <h2 className={headingClass} style={headingStyle}>Certifications</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-[2px] text-[9.5pt] leading-[1.2] mt-[4px]">
          {certList.map((c, i) => {
            const cLink = c.link || c.url || c.credentialUrl || c.credential_url;
            const title = c.name || c.title || '';
            const issuer = c.issuer ? ` — ${c.issuer}` : '';
            return (
              <div key={i} className="truncate">
                <span className="font-bold">
                  {cLink ? (
                    <a
                      href={normalizeUrl(cLink)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#111111] no-underline hover:underline"
                    >
                      {title}
                    </a>
                  ) : (
                    title
                  )}
                </span>
                {issuer && <span>{issuer}</span>}
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  const renderAchievements = () => {
    if (!Array.isArray(achievementsList) || achievementsList.length === 0) return null;
    return (
      <section>
        <h2 className={headingClass} style={headingStyle}>Achievements</h2>
        <ul className="list-disc pl-[14px] space-y-[2px] text-[9.5pt] leading-[1.25] mb-[4px]">
          {achievementsList.map((ach, i) => {
            if (typeof ach === 'string') return <li key={i}>{ach}</li>;
            const title = ach?.title || ach?.name || '';
            const bullets = extractBullets(ach);
            return (
              <li key={i}>
                {title && <span className="font-bold">{title}{bullets.length > 0 ? ': ' : ''}</span>}
                {bullets.join(' · ')}
              </li>
            );
          })}
        </ul>
      </section>
    );
  };

  const renderAdditionalInfo = () => {
    const hasArray = Array.isArray(additionalInfoList) && additionalInfoList.length > 0;
    const hasObject =
      !Array.isArray(additionalInfoList) &&
      additionalInfoList &&
      typeof additionalInfoList === 'object' &&
      Object.keys(additionalInfoList).length > 0;
    if (!hasArray && !hasObject) return null;

    return (
      <section>
        <h2 className={headingClass} style={headingStyle}>Additional Information</h2>
        <div className="space-y-[2px] text-[9.5pt] leading-[1.25]">
          {hasArray
            ? additionalInfoList.map((item, idx) => {
                if (typeof item !== 'object' || item === null) {
                  return <div key={idx}>{String(item)}</div>;
                }
                const label = item.category || item.label || item.name || item.title || '';
                const bullets = extractBullets(item);
                return (
                  <div key={idx}>
                    {label && <span className="font-bold">{label}: </span>}
                    <span>{bullets.join(', ')}</span>
                  </div>
                );
              })
            : Object.entries(additionalInfoList).map(([key, val], idx) => (
                <div key={idx}>
                  <span className="font-bold">{key}: </span>
                  <span>{Array.isArray(val) ? val.join(', ') : val}</span>
                </div>
              ))}
        </div>
      </section>
    );
  };

  return (
    <div
      className={`resume-page w-[210mm] min-h-[297mm] max-h-[297mm] px-[12mm] py-[10mm] bg-white text-[#111111] overflow-hidden box-border mx-auto text-[9.5pt] leading-[1.25] break-words ${fontClass}`}
      style={{ fontFamily: resolvedFontFamily }}
    >
      {/* Header & Contact Bar */}
      <div className={headerAlign}>
        <h1
          className={`text-[18pt] font-bold leading-[1.15] mb-[4px] ${accentTextClass}`}
          style={headingStyle}
        >
          {personal.full_name || personal.name || 'Your Name'}
        </h1>
        {contactItems.length > 0 && (
          <div className={`flex flex-wrap items-center ${alignJustify} gap-x-[5px] text-[9pt] leading-[1.2] mb-[10px] text-[#111111]`}>
            {contactItems.map((item, idx) => (
              <React.Fragment key={item.key}>
                {idx > 0 && <span aria-hidden="true">|</span>}
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="text-[#111111] no-underline hover:underline"
                  >
                    {item.label}
                  </a>
                ) : (
                  <span>{item.label}</span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      {/* Dynamic Ordered Sections */}
      {sectionOrder.map((secKey) => {
        switch (secKey) {
          case 'summary':
            return <React.Fragment key="summary">{renderSummary()}</React.Fragment>;
          case 'education':
            return <React.Fragment key="education">{renderEducation()}</React.Fragment>;
          case 'skills':
            return <React.Fragment key="skills">{renderSkills()}</React.Fragment>;
          case 'experience':
          case 'experiences':
            return <React.Fragment key="experience">{renderExperience()}</React.Fragment>;
          case 'projects':
            return <React.Fragment key="projects">{renderProjects()}</React.Fragment>;
          case 'leadership':
          case 'leadership_activities':
            return <React.Fragment key="leadership">{renderLeadership()}</React.Fragment>;
          case 'certifications':
            return <React.Fragment key="certifications">{renderCertifications()}</React.Fragment>;
          case 'achievements':
            return <React.Fragment key="achievements">{renderAchievements()}</React.Fragment>;
          case 'additionalInfo':
          case 'additional_info':
            return <React.Fragment key="additionalInfo">{renderAdditionalInfo()}</React.Fragment>;
          default:
            return null;
        }
      })}
    </div>
  );
};
