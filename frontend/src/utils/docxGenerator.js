import {
  Document,
  Paragraph,
  TextRun,
  Packer,
  BorderStyle,
  AlignmentType,
  TabStopType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  LineRuleType,
  ExternalHyperlink,
} from 'docx';
import {
  TEMPLATE_STYLE_MAP,
  DOCX_FONT_NAME_MAP,
  normalizeUrl,
  extractBullets,
  formatDateRange,
  normalizeResumeData,
} from '../components/templates/resumeDataUtils.js';

const A4_WIDTH_TWIPS = 11906;   // 210mm
const A4_HEIGHT_TWIPS = 16838;  // 297mm
const MARGIN_Y_TWIPS = 567;     // 10mm
const MARGIN_X_TWIPS = 680;     // 12mm
const CONTENT_WIDTH_TWIPS = A4_WIDTH_TWIPS - MARGIN_X_TWIPS * 2; // 10546 twips (186mm)

const NO_CELL_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

const NO_TABLE_BORDERS = {
  ...NO_CELL_BORDERS,
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

/**
 * Builds a structured Word Document matching StandardA4ResumeSheet geometry, font, and spacing.
 */
export function buildDocxDocument(data = {}, templateId = 'template1', fontId = 'template-default') {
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
  const accentHex = templateStyle.hex || '111111';
  const bodyHex = '111111';
  const activeFont =
    (fontId && fontId !== 'template-default' && DOCX_FONT_NAME_MAP[fontId]) ||
    templateStyle.fontName ||
    'Calibri';

  const makeRun = (text, opts = {}) =>
    new TextRun({
      text,
      font: activeFont,
      color: opts.color || bodyHex,
      size: opts.size ?? 19, // 9.5pt default
      bold: Boolean(opts.bold),
      italics: Boolean(opts.italics),
    });

  const makeLink = (label, href, size = 19, bold = false) => {
    const clean = href.startsWith('mailto:') || href.startsWith('tel:') ? href : normalizeUrl(href);
    if (!clean) return makeRun(label, { size, bold });
    return new ExternalHyperlink({
      link: clean,
      children: [makeRun(label, { size, bold })],
    });
  };

  const makeBullet = (text) =>
    new Paragraph({
      bullet: { level: 0 },
      indent: { left: 260, hanging: 140 },
      spacing: { before: 0, after: 30, line: 300, lineRule: LineRuleType.AUTO },
      children: [makeRun(text, { size: 19 })],
    });

  const makeSectionHeading = (title) =>
    new Paragraph({
      keepNext: true,
      spacing: { before: 135, after: 60, line: 280, lineRule: LineRuleType.AUTO },
      border: {
        bottom: {
          color: accentHex,
          space: 2,
          style: BorderStyle.SINGLE,
          size: 6,
        },
      },
      children: [
        makeRun(title.toUpperCase(), {
          bold: true,
          size: 21, // 10.5pt
          color: accentHex,
        }),
      ],
    });

  const makeSplitHeader = (leftChildren, rightText, beforeTwips = 30) =>
    new Paragraph({
      keepNext: true,
      tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH_TWIPS }],
      spacing: { before: beforeTwips, after: 30, line: 290, lineRule: LineRuleType.AUTO },
      children: [
        ...leftChildren,
        ...(rightText ? [makeRun(`\t${rightText}`, { size: 19 })] : []),
      ],
    });

  const children = [];

  // --- CANDIDATE NAME ---
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 60, line: 276, lineRule: LineRuleType.AUTO },
      children: [
        makeRun(personal.full_name || personal.name || 'Your Name', {
          bold: true,
          size: 36, // 18pt
          color: accentHex,
        }),
      ],
    })
  );

  // --- CONTACT BAR ---
  const contactItems = [];
  if (personal.phone) {
    contactItems.push({
      label: personal.phone,
      href: `tel:${String(personal.phone).replace(/[^0-9+]/g, '')}`,
    });
  }
  if (personal.email) {
    contactItems.push({ label: personal.email, href: `mailto:${personal.email}` });
  }
  if (personal.linkedin_url) {
    contactItems.push({ label: 'LinkedIn', href: personal.linkedin_url });
  }
  if (personal.github_url) {
    contactItems.push({ label: 'GitHub', href: personal.github_url });
  }
  const portfolioHref = personal.portfolio_url || personal.website_url || personal.website;
  if (portfolioHref) {
    contactItems.push({ label: 'Portfolio', href: portfolioHref });
  }
  if (personal.location) {
    contactItems.push({ label: personal.location });
  }

  if (contactItems.length > 0) {
    const contactRuns = [];
    contactItems.forEach((item, idx) => {
      if (idx > 0) contactRuns.push(makeRun(' | ', { size: 18 }));
      contactRuns.push(item.href ? makeLink(item.label, item.href, 18) : makeRun(item.label, { size: 18 }));
    });
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 150, line: 288, lineRule: LineRuleType.AUTO },
        children: contactRuns,
      })
    );
  }

  const renderSummary = () => {
    if (!summaryText) return;
    children.push(makeSectionHeading('Summary'));
    children.push(
      new Paragraph({
        spacing: { before: 0, after: 30, line: 300, lineRule: LineRuleType.AUTO },
        children: [makeRun(summaryText, { size: 19 })],
      })
    );
  };

  const renderEducation = () => {
    if (!eduList || eduList.length === 0) return;
    children.push(makeSectionHeading('Education'));
    eduList.forEach((edu, idx) => {
      const institution = edu.institution || edu.school || '';
      const location = edu.location || '';
      const degreeBase = (edu.degree || edu.area || '').trim();
      const studyType = (edu.studyType || edu.branch || '').trim();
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

      children.push(
        new Paragraph({
          keepNext: true,
          tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH_TWIPS }],
          spacing: { before: idx > 0 ? 60 : 0, after: 0, line: 295, lineRule: LineRuleType.AUTO },
          children: [
            makeRun(institution, { bold: true, size: 20 }),
            ...(location ? [makeRun(`\t${location}`, { size: 19 })] : []),
          ],
        })
      );

      if (degreeLine || dateStr) {
        children.push(
          new Paragraph({
            tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH_TWIPS }],
            spacing: { before: 0, after: 0, line: 295, lineRule: LineRuleType.AUTO },
            children: [
              makeRun(degreeLine, { italics: true, size: 19 }),
              ...(dateStr ? [makeRun(`\t${dateStr}`, { size: 19 })] : []),
            ],
          })
        );
      }
    });
  };

  const renderSkills = () => {
    if (!skillList || skillList.length === 0) return;
    children.push(makeSectionHeading('Skills'));
    skillList.forEach((skill, idx) => {
      const rawItems = skill.items || skill.keywords;
      const formatted = Array.isArray(rawItems)
        ? rawItems.filter(Boolean).join(', ')
        : rawItems || '';
      children.push(
        new Paragraph({
          spacing: { before: idx > 0 ? 30 : 0, after: 0, line: 300, lineRule: LineRuleType.AUTO },
          children: [
            makeRun(`${skill.category || skill.name || 'Skills'}: `, { bold: true, size: 19 }),
            makeRun(formatted, { size: 19 }),
          ],
        })
      );
    });
  };

  const renderExperience = () => {
    if (!expList || expList.length === 0) return;
    children.push(makeSectionHeading('Work Experience'));
    expList.forEach((exp, idx) => {
      const role = (exp.role || exp.position || '').trim();
      const company = (exp.company || exp.organization || '').trim();
      const location = exp.location ? ` (${exp.location.trim()})` : '';
      const leftHeader = [role, company ? `${company}${location}` : ''].filter(Boolean).join(' | ');
      const dateStr = formatDateRange(
        exp.start_date || exp.startDate,
        exp.end_date || exp.endDate,
        exp.date
      );
      children.push(
        makeSplitHeader([makeRun(leftHeader, { bold: true, size: 20 })], dateStr, idx === 0 ? 30 : 75)
      );
      extractBullets(exp).forEach((line) => children.push(makeBullet(line)));
    });
  };

  const renderProjects = () => {
    if (!projList || projList.length === 0) return;
    children.push(makeSectionHeading('Projects'));
    projList.forEach((proj, idx) => {
      const title = proj.title || proj.name || '';
      const repoUrl = proj.githubUrl || proj.repo_url || proj.github || proj.url;
      const demoUrl = proj.liveUrl || proj.live_url || proj.link || proj.demo_url || proj.website;
      const dateStr = formatDateRange(
        proj.start_date || proj.startDate,
        proj.end_date || proj.endDate,
        proj.date || proj.year
      );
      const rawTech = proj.techStack || proj.technologies;
      const techStr = Array.isArray(rawTech) ? rawTech.filter(Boolean).join(', ') : rawTech || '';

      const leftRuns = [makeRun(title, { bold: true, size: 20 })];
      if (repoUrl) {
        leftRuns.push(makeRun(' | ', { bold: true, size: 20 }));
        leftRuns.push(makeLink('GitHub', repoUrl, 20, false));
      }
      if (demoUrl) {
        leftRuns.push(makeRun(' | ', { bold: true, size: 20 }));
        leftRuns.push(makeLink('Live Link', demoUrl, 20, false));
      }

      children.push(makeSplitHeader(leftRuns, dateStr, idx === 0 ? 30 : 75));

      if (techStr) {
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 30, line: 288, lineRule: LineRuleType.AUTO },
            children: [
              makeRun('Tech Stack: ', { bold: true, size: 19 }),
              makeRun(techStr, { size: 19 }),
            ],
          })
        );
      }

      extractBullets(proj).forEach((line) => children.push(makeBullet(line)));
    });
  };

  const renderLeadership = () => {
    if (!leadershipList || leadershipList.length === 0) return;
    children.push(makeSectionHeading('Positions of Responsibility'));
    leadershipList.forEach((item, idx) => {
      const role = (item.role || item.title || item.position || '').trim();
      const org = (item.organization || item.company || item.institution || item.label || '').trim();
      const location = item.location ? ` (${item.location.trim()})` : '';
      const leftHeader = [role, org ? `${org}${location}` : ''].filter(Boolean).join(' | ');
      const dateStr = formatDateRange(
        item.startDate || item.start_date,
        item.endDate || item.end_date,
        item.date
      );
      children.push(
        makeSplitHeader([makeRun(leftHeader, { bold: true, size: 20 })], dateStr, idx === 0 ? 30 : 75)
      );
      extractBullets(item).forEach((line) => children.push(makeBullet(line)));
    });
  };

  const renderCertifications = () => {
    if (!certList || certList.length === 0) return;
    children.push(makeSectionHeading('Certifications'));

    const buildCertCell = (cert) => {
      if (!cert) {
        return new TableCell({
          width: { size: Math.floor(CONTENT_WIDTH_TWIPS / 2), type: WidthType.DXA },
          borders: NO_CELL_BORDERS,
          margins: { top: 20, bottom: 20, left: 0, right: 60 },
          children: [new Paragraph({ children: [] })],
        });
      }
      const cLink = cert.link || cert.url || cert.credentialUrl || cert.credential_url;
      const title = cert.name || cert.title || '';
      const issuer = cert.issuer ? ` — ${cert.issuer}` : '';
      return new TableCell({
        width: { size: Math.floor(CONTENT_WIDTH_TWIPS / 2), type: WidthType.DXA },
        borders: NO_CELL_BORDERS,
        margins: { top: 20, bottom: 20, left: 0, right: 80 },
        children: [
          new Paragraph({
            spacing: { before: 0, after: 0, line: 288, lineRule: LineRuleType.AUTO },
            children: [
              cLink ? makeLink(title, cLink, 19, true) : makeRun(title, { bold: true, size: 19 }),
              ...(issuer ? [makeRun(issuer, { size: 19 })] : []),
            ],
          }),
        ],
      });
    };

    const rows = [];
    for (let i = 0; i < certList.length; i += 2) {
      rows.push(
        new TableRow({
          children: [buildCertCell(certList[i]), buildCertCell(certList[i + 1] || null)],
        })
      );
    }

    children.push(
      new Table({
        width: { size: CONTENT_WIDTH_TWIPS, type: WidthType.DXA },
        borders: NO_TABLE_BORDERS,
        rows,
      })
    );
  };

  const renderAchievements = () => {
    if (!Array.isArray(achievementsList) || achievementsList.length === 0) return;
    children.push(makeSectionHeading('Achievements'));
    achievementsList.forEach((ach) => {
      if (typeof ach === 'string') {
        children.push(makeBullet(ach));
        return;
      }
      const title = ach?.title || ach?.name || '';
      const bullets = extractBullets(ach);
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          indent: { left: 260, hanging: 140 },
          spacing: { before: 0, after: 30, line: 300, lineRule: LineRuleType.AUTO },
          children: [
            ...(title ? [makeRun(`${title}${bullets.length > 0 ? ': ' : ''}`, { bold: true, size: 19 })] : []),
            ...(bullets.length > 0 ? [makeRun(bullets.join(' · '), { size: 19 })] : []),
          ],
        })
      );
    });
  };

  const renderAdditionalInfo = () => {
    const hasArray = Array.isArray(additionalInfoList) && additionalInfoList.length > 0;
    const hasObject =
      !Array.isArray(additionalInfoList) &&
      additionalInfoList &&
      typeof additionalInfoList === 'object' &&
      Object.keys(additionalInfoList).length > 0;
    if (!hasArray && !hasObject) return;

    children.push(makeSectionHeading('Additional Information'));
    if (hasArray) {
      additionalInfoList.forEach((item, idx) => {
        if (typeof item !== 'object' || item === null) {
          children.push(
            new Paragraph({
              spacing: { before: idx > 0 ? 30 : 0, after: 0, line: 300, lineRule: LineRuleType.AUTO },
              children: [makeRun(String(item), { size: 19 })],
            })
          );
          return;
        }
        const label = item.category || item.label || item.name || item.title || '';
        const bullets = extractBullets(item);
        children.push(
          new Paragraph({
            spacing: { before: idx > 0 ? 30 : 0, after: 0, line: 300, lineRule: LineRuleType.AUTO },
            children: [
              ...(label ? [makeRun(`${label}: `, { bold: true, size: 19 })] : []),
              makeRun(bullets.join(', '), { size: 19 }),
            ],
          })
        );
      });
    } else {
      Object.entries(additionalInfoList).forEach(([key, val], idx) => {
        const formatted = Array.isArray(val) ? val.join(', ') : val;
        children.push(
          new Paragraph({
            spacing: { before: idx > 0 ? 30 : 0, after: 0, line: 300, lineRule: LineRuleType.AUTO },
            children: [
              makeRun(`${key}: `, { bold: true, size: 19 }),
              makeRun(String(formatted), { size: 19 }),
            ],
          })
        );
      });
    }
  };

  sectionOrder.forEach((secKey) => {
    switch (secKey) {
      case 'summary':
        renderSummary();
        break;
      case 'education':
        renderEducation();
        break;
      case 'skills':
        renderSkills();
        break;
      case 'experience':
      case 'experiences':
        renderExperience();
        break;
      case 'projects':
        renderProjects();
        break;
      case 'leadership':
      case 'leadership_activities':
        renderLeadership();
        break;
      case 'certifications':
        renderCertifications();
        break;
      case 'achievements':
        renderAchievements();
        break;
      case 'additionalInfo':
      case 'additional_info':
        renderAdditionalInfo();
        break;
      default:
        break;
    }
  });

  return new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: A4_WIDTH_TWIPS,
              height: A4_HEIGHT_TWIPS,
            },
            margin: {
              top: MARGIN_Y_TWIPS,
              bottom: MARGIN_Y_TWIPS,
              left: MARGIN_X_TWIPS,
              right: MARGIN_X_TWIPS,
            },
          },
        },
        children,
      },
    ],
  });
}

/**
 * Generates and triggers download of an exact single-page A4 Word (.docx) resume file.
 */
export async function exportToDocx(data = {}, templateId = 'template1', fontId = 'template-default') {
  try {
    const personal = data?.personal_info || data?.basics || {};
    const doc = buildDocxDocument(data, templateId, fontId);
    const blob = await Packer.toBlob(doc);
    const baseName = (personal.full_name || personal.name || 'Resume').replace(/\s+/g, '_');
    const fileSaver = await import('file-saver');
    const saveAs = fileSaver.saveAs || fileSaver.default?.saveAs || fileSaver.default;
    saveAs(blob, `${baseName}_Resume.docx`);
  } catch (error) {
    console.error('DOCX Export Error:', error);
    alert('Failed to export DOCX: ' + error.message);
  }
}
