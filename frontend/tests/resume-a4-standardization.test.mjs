import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateLatex } from '../src/utils/latexGenerator.js';
import { buildDocxDocument } from '../src/utils/docxGenerator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..');
const srcDir = path.resolve(frontendDir, 'src');

test('A4 PAGE STANDARDIZATION: Container, Typography & Print Rules', async (t) => {
  const helpersPath = path.resolve(srcDir, 'components/templates/resumeHelpers.jsx');
  const helpers = fs.readFileSync(helpersPath, 'utf8');

  await t.test('Enforces exact A4 sheet dimensions, padding, and overflow clip', () => {
    assert.ok(
      helpers.includes(
        'resume-page w-[210mm] min-h-[297mm] max-h-[297mm] px-[12mm] py-[10mm] bg-white text-[#111111] overflow-hidden box-border'
      )
    );
    assert.ok(helpers.includes('text-[9.5pt] leading-[1.25]'));
    assert.ok(helpers.includes('RESUME_FONT_OPTIONS'));
    assert.ok(helpers.includes('IBM Plex Sans'));
    assert.ok(helpers.includes('Source Serif 4'));
    assert.ok(helpers.includes('EB Garamond'));
  });

  await t.test('Enforces header name, single-line contact bar with | dividers, and uniform section headings', () => {
    assert.ok(helpers.includes('text-[18pt] font-bold leading-[1.15] mb-[4px]'));
    assert.ok(helpers.includes('text-[9pt] leading-[1.2] mb-[10px]'));
    assert.ok(helpers.includes('>|</span>') || helpers.includes('aria-hidden="true">|</span>'));
    assert.ok(
      helpers.includes('text-[10.5pt] font-bold uppercase tracking-[0.04em] border-b')
    );
    assert.ok(helpers.includes('pb-[2px] mt-[9px] mb-[4px]'));
  });

  await t.test('Enforces exact Education, Skills, Work Experience, Leadership, Projects, and Certifications styles', () => {
    assert.ok(helpers.includes('text-[10pt] font-bold text-[#111111]'));
    assert.ok(helpers.includes('text-[9.5pt] italic text-[#111111]'));
    assert.ok(helpers.includes('space-y-[2px] text-[9.5pt] leading-[1.25]'));
    assert.ok(helpers.includes('list-disc pl-[14px] space-y-[2px] text-[9.5pt] leading-[1.25] mb-[4px]'));
    assert.ok(helpers.includes('Tech Stack:'));
    assert.ok(helpers.includes('grid grid-cols-2 gap-x-4 gap-y-[2px] text-[9.5pt] leading-[1.2] mt-[4px]'));
    assert.ok(helpers.includes('Positions of Responsibility'));
  });

  await t.test('All template components delegate to StandardA4ResumeSheet', () => {
    const templates = [
      'ClassicAtsTemplate.jsx',
      'AtsTemplateLibrary.jsx',
      'SignatureTemplate.jsx',
      'TemplateMinimal.jsx',
      'TemplateModern.jsx',
      'TemplateExecutive.jsx',
      'DefaultAtsTemplate.jsx',
      'ModernAtsTemplate.jsx',
    ];
    for (const file of templates) {
      const content = fs.readFileSync(path.resolve(srcDir, 'components/templates', file), 'utf8');
      assert.ok(
        content.includes('StandardA4ResumeSheet'),
        `${file} must use StandardA4ResumeSheet for consistent single-page A4 output`
      );
    }
  });

  await t.test('Global CSS & Preview Components enforce strict A4 @media print rules and .no-print chrome hiding', () => {
    const css = fs.readFileSync(path.resolve(srcDir, 'index.css'), 'utf8');
    assert.ok(css.includes('size: A4 portrait;'));
    assert.ok(css.includes('.resume-page {'));
    assert.ok(css.includes('padding: 10mm 12mm !important;'));
    assert.ok(!css.includes('transform: scale(0.95) !important;'), 'Legacy print scale workaround should be removed');

    const preview = fs.readFileSync(path.resolve(srcDir, 'components/ResumeLivePreview.jsx'), 'utf8');
    assert.ok(preview.includes('no-print'));
    assert.ok(preview.includes('.resume-page {'));
    assert.ok(preview.includes('padding: 10mm 12mm !important;'));

    const dashboard = fs.readFileSync(path.resolve(srcDir, 'pages/Dashboard.jsx'), 'utf8');
    assert.ok(dashboard.includes('no-print'));

    const layout = fs.readFileSync(path.resolve(srcDir, 'components/InstaRepoDashboardLayout.jsx'), 'utf8');
    assert.ok(layout.includes('no-print'));
  });
});

test('LATEX GENERATOR PARITY: Exact Match with Live A4 Preview & Edits', async (t) => {
  const sampleData = {
    personal_info: {
      full_name: 'Gandikota Saikowshik',
      phone: '+91 9876543210',
      email: 'sai@example.com',
      linkedin_url: 'https://linkedin.com/in/sai',
      github_url: 'https://github.com/sai',
      portfolio_url: 'https://gsaikowshik.is-a.dev/',
    },
    education: [
      {
        institution: 'NIT Warangal',
        location: 'Telangana, India',
        degree: 'B.Tech',
        studyType: 'Computer Science',
        gpa: '9.1/10',
        start_date: '2022',
        end_date: '2026',
      },
    ],
    skills: [
      { category: 'Languages', items: ['TypeScript', 'Python', 'Go'] },
      { category: 'Frameworks', items: ['React', 'FastAPI'] },
    ],
    experiences: [
      {
        role: 'Software Engineer Intern',
        company: 'Acme Cloud',
        location: 'Remote',
        start_date: 'May 2025',
        end_date: 'Aug 2025',
        bulletPoints: ['Reduced API latency by 45% across distributed nodes & queues.'],
      },
    ],
    projects: [
      {
        title: 'InstaRepo',
        githubUrl: 'https://github.com/GSaikowshik/INSTA_REPO',
        liveUrl: 'https://instarepo.me',
        date: '2026',
        techStack: ['React', 'FastAPI', 'PostgreSQL'],
        bulletPoints: ['Built real-time A4 resume builder and portfolio generator.'],
      },
    ],
    leadership: [
      {
        role: 'Technical Lead',
        organization: 'Developer Club',
        location: 'Campus',
        startDate: '2024',
        endDate: '2025',
        bulletPoints: ['Mentored 60+ students in open-source tooling.'],
      },
    ],
    certifications: [
      { name: 'AWS Solutions Architect', issuer: 'Amazon', link: 'https://aws.amazon.com/cert#1' },
      { name: 'CKAD', issuer: 'CNCF' },
    ],
    sectionOrder: ['education', 'skills', 'experience', 'projects', 'leadership', 'certifications'],
  };

  await t.test('Matches exact 10mm/12mm A4 geometry and renders all sections in exact order', () => {
    const tex = generateLatex(sampleData, 'template1', 'template-default');
    assert.ok(tex.includes('\\usepackage[top=10mm, bottom=10mm, left=12mm, right=12mm]{geometry}'));
    assert.ok(tex.includes('Gandikota Saikowshik'));
    assert.ok(tex.includes('\\href{tel:+919876543210}{+91 9876543210}'));
    assert.ok(tex.includes('{\\centering'));
    assert.ok(!tex.includes('\\begin{center}'), 'Must not use \\begin{center} vertical margin bloat');
    assert.ok(tex.includes('\\titlespacing*{\\section}{0pt}{6.75pt}{3pt}'));
    assert.ok(tex.includes('leftmargin=10.5pt, itemsep=1.5pt, parsep=0pt, topsep=1.5pt, partopsep=0pt'));
    assert.ok(tex.includes('\\textbf{NIT Warangal}} \\hfill Telangana, India'));
    assert.ok(tex.includes('\\textit{B.Tech · in Computer Science · GPA: 9.1/10} \\hfill 2022 – 2026'));
    assert.ok(tex.includes('\\textbf{Languages:} TypeScript, Python, Go'));
    assert.ok(tex.includes('\\textbf{Software Engineer Intern | Acme Cloud (Remote)}} \\hfill May 2025 – Aug 2025\\par'));
    assert.ok(tex.includes('nodes \\& queues'));
    assert.ok(tex.includes('\\textbf{InstaRepo}'));
    assert.ok(tex.includes('\\textbf{Tech Stack:} React, FastAPI, PostgreSQL\\par'));
    assert.ok(tex.includes('\\section*{Positions of Responsibility}'));
    assert.ok(tex.includes('\\textbf{Technical Lead | Developer Club (Campus)}}'));
    assert.ok(tex.includes('AWS Solutions Architect'));
    assert.ok(tex.includes('\\#1'));

    // Order verification matching sampleData.sectionOrder
    const eduIdx = tex.indexOf('\\section*{Education}');
    const skillsIdx = tex.indexOf('\\section*{Skills}');
    const expIdx = tex.indexOf('\\section*{Work Experience}');
    const projIdx = tex.indexOf('\\section*{Projects}');
    const leadIdx = tex.indexOf('\\section*{Positions of Responsibility}');
    const certIdx = tex.indexOf('\\section*{Certifications}');
    assert.ok(eduIdx < skillsIdx && skillsIdx < expIdx && expIdx < projIdx && projIdx < leadIdx && leadIdx < certIdx);
  });

  await t.test('DOCX generator matches exact A4 page size, 10mm/12mm margins, and packs cleanly', async () => {
    const doc = buildDocxDocument(sampleData, 'template1', 'template-default');
    assert.ok(doc, 'Document instance should be built');
    const docxMod = await import('../node_modules/docx/dist/index.mjs');
    const buf = await docxMod.Packer.toBuffer(doc);
    assert.ok(buf && buf.byteLength > 2000, 'Generated DOCX buffer must be valid');

    const docxSrc = fs.readFileSync(path.resolve(srcDir, 'utils/docxGenerator.js'), 'utf8');
    assert.ok(docxSrc.includes('A4_WIDTH_TWIPS = 11906'));
    assert.ok(docxSrc.includes('A4_HEIGHT_TWIPS = 16838'));
    assert.ok(docxSrc.includes('MARGIN_Y_TWIPS = 567'));
    assert.ok(docxSrc.includes('MARGIN_X_TWIPS = 680'));
    assert.ok(docxSrc.includes('CONTENT_WIDTH_TWIPS = A4_WIDTH_TWIPS - MARGIN_X_TWIPS * 2'));
    assert.ok(docxSrc.includes('Positions of Responsibility'));
  });

  await t.test('Respects template font families and custom font overrides', () => {
    const serifTex = generateLatex(sampleData, 'executive', 'template-default');
    assert.ok(serifTex.includes('\\usepackage{mathptmx}'));

    const monoTex = generateLatex(sampleData, 'template1', 'jetbrains-mono');
    assert.ok(monoTex.includes('\\usepackage{inconsolata}'));

    const updatedData = {
      ...sampleData,
      personal_info: { ...sampleData.personal_info, full_name: 'Updated Name' },
    };
    const updatedTex = generateLatex(updatedData, 'template1', 'template-default');
    assert.ok(updatedTex.includes('Updated Name'));
    assert.ok(!updatedTex.includes('Gandikota Saikowshik'));
  });
});

