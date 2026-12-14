import {
  TEMPLATE_STYLE_MAP,
  SERIF_FONT_IDS,
  normalizeUrl,
  extractBullets,
  formatDateRange,
  normalizeResumeData,
} from '../components/templates/resumeDataUtils.js';

/**
 * Safely escapes special LaTeX reserved characters to prevent compilation errors.
 */
export function escapeLatex(str) {
  if (str === null || str === undefined) return '';
  const text = typeof str === 'string' ? str : String(str);
  return text.replace(/[\\&%$#_{}~^]/g, (match) => {
    switch (match) {
      case '\\':
        return '\\textbackslash{}';
      case '&':
        return '\\&';
      case '%':
        return '\\%';
      case '$':
        return '\\$';
      case '#':
        return '\\#';
      case '_':
        return '\\_';
      case '{':
        return '\\{';
      case '}':
        return '\\}';
      case '~':
        return '\\textasciitilde{}';
      case '^':
        return '\\textasciicircum{}';
      default:
        return match;
    }
  });
}

function escapeLatexUrl(url) {
  const normalized = normalizeUrl(url);
  if (!normalized) return '';
  return normalized.replace(/[%#]/g, (ch) => `\\${ch}`);
}

/**
 * Generates an exact single-page A4 LaTeX document matching StandardA4ResumeSheet spacing (1px = 0.75pt).
 */
export function generateLatex(data = {}, templateId = 'template1', fontId = 'template-default') {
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

  const templateStyle = TEMPLATE_STYLE_MAP[templateId] || TEMPLATE_STYLE_MAP.template1;
  const useMono = fontId === 'jetbrains-mono';
  const useSerif =
    fontId && fontId !== 'template-default'
      ? SERIF_FONT_IDS.has(fontId)
      : templateStyle.serif;

  const fontSetup = useMono
    ? `\\usepackage{inconsolata}
\\renewcommand{\\familydefault}{\\ttdefault}`
    : useSerif
      ? `\\usepackage{mathptmx}`
      : `\\usepackage[scaled=0.95]{helvet}
\\renewcommand{\\familydefault}{\\sfdefault}`;

  const name = escapeLatex(personal.full_name || personal.name || 'Your Name');

  // Build centered single-line Contact Bar matching preview order & labels
  const contactParts = [];
  if (personal.phone) {
    const cleanTel = String(personal.phone).replace(/[^0-9+]/g, '');
    contactParts.push(`\\href{tel:${cleanTel}}{${escapeLatex(personal.phone)}}`);
  }
  if (personal.email) {
    contactParts.push(`\\href{mailto:${escapeLatex(personal.email)}}{${escapeLatex(personal.email)}}`);
  }
  if (personal.linkedin_url) {
    contactParts.push(`\\href{${escapeLatexUrl(personal.linkedin_url)}}{LinkedIn}`);
  }
  if (personal.github_url) {
    contactParts.push(`\\href{${escapeLatexUrl(personal.github_url)}}{GitHub}`);
  }
  const portfolioHref = personal.portfolio_url || personal.website_url || personal.website;
  if (portfolioHref) {
    contactParts.push(`\\href{${escapeLatexUrl(portfolioHref)}}{Portfolio}`);
  }
  if (personal.location) {
    contactParts.push(escapeLatex(personal.location));
  }
  const contactLine = contactParts.join(' $|$ ');

  let latex = `\\documentclass[a4paper,10pt]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage[top=10mm, bottom=10mm, left=12mm, right=12mm]{geometry}
\\usepackage[hidelinks]{hyperref}
\\usepackage{enumitem}
\\usepackage{titlesec}
\\usepackage{xcolor}
${fontSetup}

\\definecolor{accent}{RGB}{${templateStyle.rgb}}
\\definecolor{bodyink}{RGB}{17, 17, 17}

% Exact A4 typography & spacing matching live preview (1px = 0.75pt)
\\titleformat{\\section}{\\fontsize{10.5}{12.5}\\selectfont\\bfseries\\color{accent}\\uppercase}{}{0em}{}[\\vspace{1.5pt}\\color{accent}\\titlerule]
\\titlespacing*{\\section}{0pt}{6.75pt}{3pt}
\\pagestyle{empty}
\\setlength{\\parindent}{0pt}
\\setlength{\\parskip}{0pt}
\\setlist[itemize]{leftmargin=10.5pt, itemsep=1.5pt, parsep=0pt, topsep=1.5pt, partopsep=0pt}

\\begin{document}
\\color{bodyink}
\\fontsize{9.5}{11.875}\\selectfont

% --- HEADER & CONTACT BAR ---
{\\centering
  {\\fontsize{18}{20.7}\\selectfont\\bfseries\\color{accent} ${name}}\\par
  ${contactLine ? `\\vspace{3pt}{\\fontsize{9}{10.8}\\selectfont ${contactLine}}\\par` : ''}
}
\\vspace{4pt}
`;

  const renderBulletsTex = (bullets) => {
    if (!bullets || bullets.length === 0) return '';
    return `\\begin{itemize}
${bullets.map((pt) => `  \\item ${escapeLatex(pt)}`).join('\n')}
\\end{itemize}
`;
  };

  const renderSummaryTex = () => {
    if (!summaryText) return '';
    return `\\section*{Summary}
${escapeLatex(summaryText)}\\par
`;
  };

  const renderEducationTex = () => {
    if (!eduList || eduList.length === 0) return '';
    const entries = eduList
      .map((edu, idx) => {
        const institution = escapeLatex(edu.institution || edu.school || '');
        const location = escapeLatex(edu.location || '');
        const degreeBase = (edu.degree || edu.area || '').trim();
        const studyType = (edu.studyType || edu.branch || '').trim();
        const degreeParts = [
          degreeBase,
          studyType ? `${degreeBase ? 'in ' : ''}${studyType}` : '',
          edu.gpa ? `GPA: ${edu.gpa}` : '',
        ]
          .filter(Boolean)
          .join(' · ');
        const degreeLine = escapeLatex(degreeParts);
        const dateStr = escapeLatex(
          formatDateRange(
            edu.start_date || edu.startDate,
            edu.end_date || edu.endDate,
            edu.date || edu.year
          )
        );

        let block = idx > 0 ? `\\vspace{3pt}\n` : '';
        block += `{\\fontsize{10}{12}\\selectfont\\textbf{${institution}}}${location ? ` \\hfill ${location}` : ''}\\par\n`;
        if (degreeLine || dateStr) {
          block += `\\textit{${degreeLine}}${dateStr ? ` \\hfill ${dateStr}` : ''}\\par\n`;
        }
        return block;
      })
      .join('');

    return `\\section*{Education}
${entries}`;
  };

  const renderSkillsTex = () => {
    if (!skillList || skillList.length === 0) return '';
    const rows = skillList
      .map((skill, idx) => {
        const category = escapeLatex(skill.category || skill.name || 'Skills');
        const rawItems = skill.items || skill.keywords;
        const formatted = escapeLatex(
          Array.isArray(rawItems) ? rawItems.filter(Boolean).join(', ') : rawItems || ''
        );
        return `${idx > 0 ? '\\vspace{1.5pt}\n' : ''}\\textbf{${category}:} ${formatted}\\par\n`;
      })
      .join('');

    return `\\section*{Skills}
${rows}`;
  };

  const renderExperienceTex = () => {
    if (!expList || expList.length === 0) return '';
    const blocks = expList.map((exp, idx) => {
      const role = (exp.role || exp.position || '').trim();
      const company = (exp.company || exp.organization || '').trim();
      const location = exp.location ? ` (${exp.location.trim()})` : '';
      const leftHeader = escapeLatex(
        [role, company ? `${company}${location}` : ''].filter(Boolean).join(' | ')
      );
      const dateStr = escapeLatex(
        formatDateRange(exp.start_date || exp.startDate, exp.end_date || exp.endDate, exp.date)
      );
      const bullets = extractBullets(exp);

      let block = `\\vspace{${idx === 0 ? '1.5pt' : '3pt'}}
{\\fontsize{10}{12}\\selectfont\\textbf{${leftHeader}}}${dateStr ? ` \\hfill ${dateStr}` : ''}\\par
`;
      block += renderBulletsTex(bullets);
      return block;
    });

    return `\\section*{Work Experience}
${blocks.join('')}`;
  };

  const renderProjectsTex = () => {
    if (!projList || projList.length === 0) return '';
    const blocks = projList.map((proj, idx) => {
      const title = escapeLatex(proj.title || proj.name || '');
      const repoUrl = proj.githubUrl || proj.repo_url || proj.github || proj.url;
      const demoUrl = proj.liveUrl || proj.live_url || proj.link || proj.demo_url || proj.website;
      const dateStr = escapeLatex(
        formatDateRange(
          proj.start_date || proj.startDate,
          proj.end_date || proj.endDate,
          proj.date || proj.year
        )
      );
      const rawTech = proj.techStack || proj.technologies;
      const techStr = escapeLatex(
        Array.isArray(rawTech) ? rawTech.filter(Boolean).join(', ') : rawTech || ''
      );
      const bullets = extractBullets(proj);

      let headerLeft = `{\\fontsize{10}{12}\\selectfont\\textbf{${title}}`;
      if (repoUrl) {
        headerLeft += ` $|$ {\\normalfont\\href{${escapeLatexUrl(repoUrl)}}{GitHub}}`;
      }
      if (demoUrl) {
        headerLeft += ` $|$ {\\normalfont\\href{${escapeLatexUrl(demoUrl)}}{Live Link}}`;
      }
      headerLeft += '}';

      let block = `\\vspace{${idx === 0 ? '1.5pt' : '3pt'}}
${headerLeft}${dateStr ? ` \\hfill ${dateStr}` : ''}\\par
`;
      if (techStr) {
        block += `\\vspace{1.5pt}\\textbf{Tech Stack:} ${techStr}\\par
`;
      }
      block += renderBulletsTex(bullets);
      return block;
    });

    return `\\section*{Projects}
${blocks.join('')}`;
  };

  const renderLeadershipTex = () => {
    if (!leadershipList || leadershipList.length === 0) return '';
    const blocks = leadershipList.map((item, idx) => {
      const role = (item.role || item.title || item.position || '').trim();
      const org = (item.organization || item.company || item.institution || item.label || '').trim();
      const location = item.location ? ` (${item.location.trim()})` : '';
      const leftHeader = escapeLatex(
        [role, org ? `${org}${location}` : ''].filter(Boolean).join(' | ')
      );
      const dateStr = escapeLatex(
        formatDateRange(item.startDate || item.start_date, item.endDate || item.end_date, item.date)
      );
      const bullets = extractBullets(item);

      let block = `\\vspace{${idx === 0 ? '1.5pt' : '3pt'}}
{\\fontsize{10}{12}\\selectfont\\textbf{${leftHeader}}}${dateStr ? ` \\hfill ${dateStr}` : ''}\\par
`;
      block += renderBulletsTex(bullets);
      return block;
    });

    return `\\section*{Positions of Responsibility}
${blocks.join('')}`;
  };

  const renderCertificationsTex = () => {
    if (!certList || certList.length === 0) return '';
    const formatCertCell = (c) => {
      const cLink = c.link || c.url || c.credentialUrl || c.credential_url;
      const title = escapeLatex(c.name || c.title || '');
      const issuer = c.issuer ? ` --- ${escapeLatex(c.issuer)}` : '';
      const linked = cLink ? `\\href{${escapeLatexUrl(cLink)}}{${title}}` : title;
      return `\\textbf{${linked}}${issuer}`;
    };

    const rows = [];
    for (let i = 0; i < certList.length; i += 2) {
      const left = formatCertCell(certList[i]);
      const right = certList[i + 1] ? formatCertCell(certList[i + 1]) : '';
      rows.push(`  ${left} & ${right} \\\\`);
    }

    return `\\section*{Certifications}
\\renewcommand{\\arraystretch}{1.1}
\\begin{tabular*}{\\textwidth}{@{}p{0.48\\textwidth}@{\\hspace{0.04\\textwidth}}p{0.48\\textwidth}@{}}
${rows.join('\n')}
\\end{tabular*}\\par
`;
  };

  const renderAchievementsTex = () => {
    if (!Array.isArray(achievementsList) || achievementsList.length === 0) return '';
    const items = achievementsList
      .map((ach) => {
        if (typeof ach === 'string') return `  \\item ${escapeLatex(ach)}`;
        const title = escapeLatex(ach?.title || ach?.name || '');
        const bullets = extractBullets(ach).map((b) => escapeLatex(b));
        const head = title ? `\\textbf{${title}${bullets.length > 0 ? ': ' : ''}}` : '';
        return `  \\item ${head}${bullets.join(' · ')}`;
      })
      .join('\n');

    return `\\section*{Achievements}
\\begin{itemize}
${items}
\\end{itemize}
`;
  };

  const renderAdditionalInfoTex = () => {
    const hasArray = Array.isArray(additionalInfoList) && additionalInfoList.length > 0;
    const hasObject =
      !Array.isArray(additionalInfoList) &&
      additionalInfoList &&
      typeof additionalInfoList === 'object' &&
      Object.keys(additionalInfoList).length > 0;
    if (!hasArray && !hasObject) return '';

    const rows = hasArray
      ? additionalInfoList.map((item, idx) => {
          const prefix = idx > 0 ? '\\vspace{1.5pt}\n' : '';
          if (typeof item !== 'object' || item === null) return `${prefix}${escapeLatex(String(item))}\\par\n`;
          const label = escapeLatex(item.category || item.label || item.name || item.title || '');
          const bullets = extractBullets(item).map((b) => escapeLatex(b));
          return `${prefix}${label ? `\\textbf{${label}:} ` : ''}${bullets.join(', ')}\\par\n`;
        })
      : Object.entries(additionalInfoList).map(([key, val], idx) => {
          const prefix = idx > 0 ? '\\vspace{1.5pt}\n' : '';
          const formatted = Array.isArray(val) ? val.join(', ') : val;
          return `${prefix}\\textbf{${escapeLatex(key)}:} ${escapeLatex(formatted)}\\par\n`;
        });

    return `\\section*{Additional Information}
${rows.join('')}`;
  };

  sectionOrder.forEach((secKey) => {
    switch (secKey) {
      case 'summary':
        latex += renderSummaryTex();
        break;
      case 'education':
        latex += renderEducationTex();
        break;
      case 'skills':
        latex += renderSkillsTex();
        break;
      case 'experience':
      case 'experiences':
        latex += renderExperienceTex();
        break;
      case 'projects':
        latex += renderProjectsTex();
        break;
      case 'leadership':
      case 'leadership_activities':
        latex += renderLeadershipTex();
        break;
      case 'certifications':
        latex += renderCertificationsTex();
        break;
      case 'achievements':
        latex += renderAchievementsTex();
        break;
      case 'additionalInfo':
      case 'additional_info':
        latex += renderAdditionalInfoTex();
        break;
      default:
        break;
    }
  });

  latex += `\\end{document}
`;

  return latex;
}
