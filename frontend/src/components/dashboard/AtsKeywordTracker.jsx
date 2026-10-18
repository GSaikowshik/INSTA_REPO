import React, { useState, useMemo } from 'react';
import { Target, CheckCircle2, ChevronDown, ChevronUp, Plus } from 'lucide-react';

const ROLE_PRESETS = {
  'Full Stack Developer': [
    'React', 'JavaScript', 'TypeScript', 'Node.js', 'Python', 'REST API',
    'PostgreSQL', 'Git', 'Docker', 'Tailwind CSS', 'Redux', 'CI/CD', 'GraphQL'
  ],
  'Backend Engineer (Python / Cloud)': [
    'Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Redis', 'Kubernetes',
    'AWS', 'Microservices', 'SQLAlchemy', 'AsyncIO', 'CI/CD', 'REST API'
  ],
  'Frontend Engineer': [
    'React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS',
    'Next.js', 'Redux', 'Vite', 'Performance Optimization', 'Jest', 'Responsive Design'
  ],
  'DevOps & Cloud Engineer': [
    'Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD', 'Linux',
    'GitHub Actions', 'Prometheus', 'Grafana', 'Nginx', 'Bash', 'Security'
  ],
  'AI / ML Engineer': [
    'Python', 'PyTorch', 'TensorFlow', 'LLM', 'Gemini', 'LangChain',
    'Docker', 'NumPy', 'Pandas', 'Vector Databases', 'Fine-Tuning', 'Hugging Face'
  ]
};

const AtsKeywordTracker = ({ profileData = {}, onAddSkill }) => {
  const [selectedRole, setSelectedRole] = useState('Full Stack Developer');
  const [isExpanded, setIsExpanded] = useState(true);
  const [customKeyword, setCustomKeyword] = useState('');
  const [extraKeywords, setExtraKeywords] = useState([]);

  // Compile entire resume text content into a single lowercase search corpus
  const resumeCorpus = useMemo(() => {
    const parts = [];

    // Personal & summary
    if (profileData.summary) parts.push(profileData.summary);
    if (profileData.personal_info?.summary) parts.push(profileData.personal_info.summary);
    if (profileData.personal_info?.title) parts.push(profileData.personal_info.title);

    // Experience
    (profileData.experience || profileData.experiences || []).forEach(exp => {
      if (exp.role) parts.push(exp.role);
      if (exp.company) parts.push(exp.company);
      const bullets = exp.bulletPoints || exp.highlights || exp.description || [];
      if (Array.isArray(bullets)) parts.push(bullets.join(' '));
      else if (typeof bullets === 'string') parts.push(bullets);
    });

    // Projects
    (profileData.projects || []).forEach(proj => {
      if (proj.title) parts.push(proj.title);
      const bullets = proj.bulletPoints || proj.highlights || proj.description || [];
      if (Array.isArray(bullets)) parts.push(bullets.join(' '));
      else if (typeof bullets === 'string') parts.push(bullets);
      if (Array.isArray(proj.technologies)) parts.push(proj.technologies.join(' '));
      else if (typeof proj.technologies === 'string') parts.push(proj.technologies);
    });

    // Skills
    (profileData.skills || []).forEach(sk => {
      if (sk.category) parts.push(sk.category);
      if (Array.isArray(sk.items)) parts.push(sk.items.join(' '));
      else if (typeof sk.items === 'string') parts.push(sk.items);
    });

    // Certifications
    (profileData.certifications || []).forEach(cert => {
      if (cert.name || cert.title) parts.push(cert.name || cert.title);
      if (cert.issuer) parts.push(cert.issuer);
    });

    return parts.join(' ').toLowerCase();
  }, [profileData]);

  // Combine preset keywords with user-added keywords
  const activeKeywords = useMemo(() => {
    const preset = ROLE_PRESETS[selectedRole] || [];
    return Array.from(new Set([...preset, ...extraKeywords]));
  }, [selectedRole, extraKeywords]);

  // Evaluate matching status for each keyword
  const { matchedKeywords, missingKeywords, matchPercentage } = useMemo(() => {
    if (activeKeywords.length === 0) {
      return { matchedKeywords: [], missingKeywords: [], matchPercentage: 0 };
    }

    const matched = [];
    const missing = [];

    activeKeywords.forEach(kw => {
      // Regex boundary check or subword search for acronyms/multi-words
      const lowerKw = kw.toLowerCase().trim();
      const escaped = lowerKw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-zA-Z0-9_#+])${escaped}([^a-zA-Z0-9_#+]|$)`, 'i');

      if (regex.test(resumeCorpus) || resumeCorpus.includes(lowerKw)) {
        matched.push(kw);
      } else {
        missing.push(kw);
      }
    });

    const percentage = Math.round((matched.length / activeKeywords.length) * 100);
    return { matchedKeywords: matched, missingKeywords: missing, matchPercentage: percentage };
  }, [activeKeywords, resumeCorpus]);

  const handleAddCustomKeyword = (e) => {
    e.preventDefault();
    if (!customKeyword.trim()) return;
    const kw = customKeyword.trim();
    if (!extraKeywords.includes(kw)) {
      setExtraKeywords(prev => [...prev, kw]);
    }
    setCustomKeyword('');
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-2xs overflow-hidden transition-all">
      {/* Header Bar */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="px-3.5 py-2.5 bg-slate-900 text-white flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold tracking-tight">Real-Time ATS Keyword Tracker</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              matchPercentage >= 75
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : matchPercentage >= 50
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
            }`}
          >
            {matchPercentage}% Match ({matchedKeywords.length}/{activeKeywords.length})
          </span>
        </div>

        <div className="flex items-center gap-2 text-gray-400">
          <span className="text-[11px] font-medium hidden sm:inline">
            {isExpanded ? 'Hide' : 'Expand'}
          </span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </div>
      </div>

      {isExpanded && (
        <div className="p-3.5 space-y-3 bg-slate-50/50">
          {/* Target Role Selector & Add Keyword */}
          <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label className="text-[11px] font-semibold text-gray-600 shrink-0">
                Target Role:
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="bg-white border border-gray-300 rounded px-2 py-1 text-xs text-gray-800 focus:outline-hidden focus:border-indigo-600 font-medium"
              >
                {Object.keys(ROLE_PRESETS).map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>

            <form onSubmit={handleAddCustomKeyword} className="flex gap-1.5 w-full sm:w-auto">
              <input
                type="text"
                placeholder="Add custom keyword..."
                value={customKeyword}
                onChange={(e) => setCustomKeyword(e.target.value)}
                className="bg-white border border-gray-300 rounded px-2 py-1 text-xs text-gray-800 focus:outline-hidden focus:border-indigo-600 w-full sm:w-44"
              />
              <button
                type="submit"
                className="px-2.5 py-1 bg-gray-800 hover:bg-gray-900 text-white rounded text-xs font-semibold shrink-0 cursor-pointer transition-colors"
              >
                Add
              </button>
            </form>
          </div>

          {/* Keyword Chips */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5 items-center">
              {matchedKeywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-2xs"
                  title="Matched in resume!"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {kw}
                </span>
              ))}

              {missingKeywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => onAddSkill && onAddSkill(kw)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-gray-300 hover:border-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 transition-all cursor-pointer group shadow-2xs focus-visible:ring-2 focus-visible:ring-indigo-500 outline-none"
                  title="Missing from resume. Click to insert into skills."
                  aria-label={`Add missing keyword ${kw} to skills`}
                >
                  <Plus className="w-3 h-3 text-gray-400 group-hover:text-indigo-600" />
                  {kw}
                </button>
              ))}
            </div>

            <p className="text-[10px] text-gray-400 italic">
              Live scanner scans resume summary, experience bullets, and skills. Click any missing grey chip to auto-insert it into your skills.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AtsKeywordTracker;
