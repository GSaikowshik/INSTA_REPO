export const TEMPLATE_STYLE_MAP = {
  template1: { hex: '111111', rgb: '17, 17, 17', fontName: 'Calibri', serif: false },
  template2: { hex: '1E3A8A', rgb: '30, 58, 138', fontName: 'Calibri', serif: false },
  template3: { hex: '111111', rgb: '17, 17, 17', fontName: 'Calibri', serif: false },
  template4: { hex: '0F172A', rgb: '15, 23, 42', fontName: 'Calibri', serif: false },
  template5: { hex: '065F46', rgb: '6, 95, 70', fontName: 'Calibri', serif: false },
  template6: { hex: '1E293B', rgb: '30, 41, 59', fontName: 'Calibri', serif: false },
  template7: { hex: '111111', rgb: '17, 17, 17', fontName: 'Georgia', serif: true },
  template8: { hex: '7F1D1D', rgb: '127, 29, 29', fontName: 'Calibri', serif: false },
  template9: { hex: '111111', rgb: '17, 17, 17', fontName: 'Georgia', serif: true },
  template10: { hex: '334155', rgb: '51, 65, 85', fontName: 'Calibri', serif: false },
  template11: { hex: '111111', rgb: '17, 17, 17', fontName: 'Georgia', serif: true },
  minimal: { hex: '111111', rgb: '17, 17, 17', fontName: 'Calibri', serif: false },
  'modern-split': { hex: '0F172A', rgb: '15, 23, 42', fontName: 'Calibri', serif: false },
  modern: { hex: '0F172A', rgb: '15, 23, 42', fontName: 'Calibri', serif: false },
  executive: { hex: '111111', rgb: '17, 17, 17', fontName: 'Georgia', serif: true },
};

export const SERIF_FONT_IDS = new Set([
  'source-serif',
  'georgia',
  'garamond',
  'baskerville',
  'merriweather',
]);

export const DOCX_FONT_NAME_MAP = {
  inter: 'Inter',
  'ibm-plex': 'IBM Plex Sans',
  'source-sans': 'Source Sans 3',
  'dm-sans': 'DM Sans',
  calibri: 'Calibri',
  'source-serif': 'Source Serif 4',
  georgia: 'Georgia',
  garamond: 'EB Garamond',
  baskerville: 'Libre Baskerville',
  merriweather: 'Merriweather',
  'jetbrains-mono': 'Consolas',
};

export const normalizeUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  return trimmed.startsWith('http://') || trimmed.startsWith('https://')
    ? trimmed
    : `https://${trimmed}`;
};

export const extractBullets = (item) => {
  if (!item || typeof item !== 'object') return [];
  const raw =
    (Array.isArray(item.bulletPoints) && item.bulletPoints.length > 0 && item.bulletPoints) ||
    (Array.isArray(item.highlights) && item.highlights.length > 0 && item.highlights) ||
    (Array.isArray(item.bullet_points) && item.bullet_points.length > 0 && item.bullet_points) ||
    (Array.isArray(item.details) && item.details.length > 0 && item.details) ||
    (Array.isArray(item.description)
      ? item.description
      : typeof item.description === 'string' && item.description.trim()
        ? item.description.split('\n')
        : typeof item.details === 'string' && item.details.trim()
          ? item.details.split('\n')
          : []);

  return raw.map((line) => (typeof line === 'string' ? line.trim() : '')).filter(Boolean);
};

export const formatDateRange = (start, end, fallbackSingle = '') => {
  const s = (start || '').trim();
  const e = (end || '').trim();
  if (s && e) return `${s} – ${e}`;
  if (s) return `${s} – Present`;
  if (e) return e;
  return (fallbackSingle || '').trim();
};

export const normalizeResumeData = (data = {}) => {
  const personal = data.personal_info || data.basics || {};
  const expList =
    data.experiences ||
    data.experience ||
    data.work_experience ||
    data.workExperience ||
    data.technical_experience ||
    data.work ||
    [];
  const eduList = data.education || [];
  const projList = data.projects || [];
  const certList = data.certifications || [];
  const skillList = data.skills || [];
  const summaryText = personal.summary || personal.bio || data.summary || '';
  const leadershipList =
    data.leadership ||
    data.leadership_activities ||
    data.positionsOfResponsibility ||
    data.positions_of_responsibility ||
    [];
  const achievementsList = data.achievements || [];
  const additionalInfoList = data.additional_info || data.additionalInfo || [];

  const sectionOrder = data.sectionOrder || [
    'summary',
    'education',
    'skills',
    'experience',
    'projects',
    'leadership',
    'certifications',
    'achievements',
    'additionalInfo',
  ];

  return {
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
  };
};
