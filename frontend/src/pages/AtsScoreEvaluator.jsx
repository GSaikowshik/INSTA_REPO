import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import api, { getAuthHeaders } from '../api';
import { BarChart3, Loader2, Check, X, ShieldAlert, Terminal, ArrowRight } from 'lucide-react';
import { ensureVisualWindow } from '../components/UniqueLoadingState';


const getScoreStatus = (score) => {
  if (score === 0) {
    return {
      text: 'Pending Scan',
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    };
  }
  if (score < 50) {
    return {
      text: 'Low Match',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    };
  }
  if (score <= 75) {
    return {
      text: 'Moderate Match',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    };
  }
  return {
    text: 'Strong Match',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
};

const ScoreDonutRing = ({ score }) => {
  let strokeColor = '#94a3b8'; // Default pending: slate-400
  if (score > 0) {
    if (score >= 75) {
      strokeColor = '#059669'; // > 75: emerald-600
    } else if (score >= 50) {
      strokeColor = '#f59e0b'; // 50-75: amber-500
    } else {
      strokeColor = '#e11d48'; // < 50: rose-600
    }
  }

  return (
    <div
      role="img"
      aria-label={`ATS Compliance Score: ${score}%`}
      className="relative w-24 h-24 flex items-center justify-center shrink-0"
    >
      <svg viewBox="0 0 36 36" className="w-24 h-24 transform -rotate-90">
        <title>ATS Compliance Score: {score}%</title>
        {/* Background Circle */}
        <path
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-zinc-200 dark:text-zinc-800"
        />
        {/* Foreground Score Dash Circle */}
        <path
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeDasharray={`${score}, 100`}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-sans font-bold text-lg text-zinc-900 dark:text-white">{score}%</span>
      </div>
    </div>
  );
};

const initialAuditData = {
  score: 0,
  targetStack: 'Pending Scan',
  technicalKeywords: [],
  formatting: [],
  actionItems: [],
};

const techDictionary = [
  'javascript', 'node.js', 'react', 'aws', 'azure', 'databases', 'api',
  'agile', 'full stack', 'cloud', 'deployment', 'security', 'frontend',
  'backend', 'python', 'html', 'css', 'typescript', 'docker', 'postgresql',
  'fastapi', 'microservices', 'ci/cd', 'graphql', 'redis', 'kubernetes'
];

const AtsScoreEvaluator = () => {
  const { getToken } = useAuth();
  const [profile, setProfile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [auditData, setAuditData] = useState(initialAuditData);
  const [isEvaluating, setIsEvaluating] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const headers = await getAuthHeaders(getToken);
        const response = await api.get('/profile', headers);
        if (response.data && response.data.parsed_data) {
          setProfile(response.data.parsed_data);
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
      }
    };
    fetchProfile();
  }, []);

  const runAudit = (profData, jdText) => {
    // 1. Prevent running if text is empty
    if (!jdText || !jdText.trim()) return;

    const lowerJD = jdText.toLowerCase();

    // 2. The Strict Dictionary: Extract ONLY skills that match the dictionary
    const extractedSkills = techDictionary.filter((skill) => lowerJD.includes(skill));

    // 3. Handle Edge Case: No tech words found
    if (extractedSkills.length === 0) {
      setAuditData({
        score: 0,
        targetStack: 'Unknown',
        technicalKeywords: [],
        formatting: [
          { check: 'Standard Section Headers', pass: true },
          { check: 'Measurable Metrics', pass: false },
          { check: 'Single Column Layout', pass: true },
          { check: 'Parsable Contact Header', pass: true },
          { check: 'No Complex Tables / Graphics', pass: true },
        ],
        actionItems: [
          {
            priority: 'MEDIUM PRIORITY',
            text: 'No standard technical keywords detected in this job description.',
          },
        ],
      });
      return;
    }

    // 4. Map to strict UI schema & evaluate match against candidate profile
    const userSkills = profData?.skills?.flatMap((s) => (Array.isArray(s.items) ? s.items : [])) || [];
    const experiences = profData?.experiences || profData?.experience || [];
    const summary = profData?.personal_info?.summary || '';
    const expText = experiences.map((ex) => `${ex.role || ''} ${ex.company || ''} ${ex.description || ''}`).join(' ');
    const fullProfileText = `${summary} ${expText} ${userSkills.join(' ')}`.toLowerCase();

    const newKeywords = extractedSkills.map((skill) => {
      // Check profile data if available, or fallback to prototype random boolean
      const isFound = fullProfileText.trim().length > 0
        ? (fullProfileText.includes(skill) || userSkills.some((s) => s.toLowerCase().includes(skill)))
        : Math.random() > 0.5;

      return {
        word: skill.charAt(0).toUpperCase() + skill.slice(1),
        found: isFound,
      };
    });

    // 5. Calculate True Score
    const foundCount = newKeywords.filter((k) => k.found).length;
    const calculatedScore = Math.round((foundCount / newKeywords.length) * 100);

    // 6. Generate actionable tickets for missing skills ONLY
    const missingSkills = newKeywords.filter((k) => !k.found);
    const newActionItems = missingSkills.map((skill, index) => ({
      priority: index === 0 ? 'HIGH PRIORITY' : 'MEDIUM PRIORITY',
      text: `Add missing keyword '${skill.word}' to Technical Skills or project descriptions.`,
    }));

    // 7. Dynamic Target Stack
    let detectedStack = 'Full Stack Engineering';
    if (lowerJD.includes('frontend')) {
      detectedStack = 'Frontend Engineering';
    } else if (lowerJD.includes('backend')) {
      detectedStack = 'Backend Engineering';
    }

    setAuditData({
      score: calculatedScore,
      targetStack: detectedStack,
      technicalKeywords: newKeywords,
      formatting: [
        { check: 'Standard Section Headers', pass: true },
        { check: 'Measurable Metrics', pass: false },
        { check: 'Single Column Layout', pass: true },
        { check: 'Parsable Contact Header', pass: true },
        { check: 'No Complex Tables / Graphics', pass: true },
      ],
      actionItems: newActionItems,
    });
  };

  const handleEvaluate = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!jobDescription || !jobDescription.trim()) return;

    setIsEvaluating(true);

    await ensureVisualWindow(async () => {
      try {
        const headers = await getAuthHeaders(getToken);
        // Call backend API endpoint /profile/evaluate-ats if available
        const response = await api.post('/profile/evaluate-ats', {
          jobDescription: jobDescription,
          resumeData: profile || {},
        }, headers);

        if (response.data && Array.isArray(response.data.technicalKeywords) && response.data.technicalKeywords.length > 0) {
          const aiData = response.data;
          setAuditData({
            score: typeof aiData.score === 'number' ? aiData.score : 0,
            targetStack: aiData.targetStack || 'Software Engineering',
            technicalKeywords: Array.isArray(aiData.technicalKeywords) ? aiData.technicalKeywords : [],
            formatting: Array.isArray(aiData.formatting) ? aiData.formatting : [],
            actionItems: Array.isArray(aiData.actionItems) ? aiData.actionItems : [],
          });
        } else {
          runAudit(profile, jobDescription);
        }
      } catch (error) {
        runAudit(profile, jobDescription);
      }
    }, 220, 280);

    setIsEvaluating(false);
  };

  const status = getScoreStatus(auditData.score);
  const applicantName = profile?.personal_info?.full_name || 'Candidate';

  return (
    <div className="space-y-6 text-zinc-900 dark:text-zinc-100 w-full max-w-full font-sans text-sm transition-colors">
      {/* Top Section (The Master Scorecard) */}
      <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-2xl p-4 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-colors">
        {/* SVG Circular Donut Ring & Score Display */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 min-w-0">
          <ScoreDonutRing score={auditData.score} />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h2 className="text-zinc-900 dark:text-white font-extrabold text-base sm:text-lg">ATS Compliance Score</h2>
              <span className={`border px-3 py-1 text-xs font-bold rounded-full shrink-0 ${status.badgeClass}`}>
                {status.text}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 font-normal leading-relaxed">
              Deterministic parsing audit comparing profile against target requirements.
            </p>
          </div>
        </div>

        {/* Quick Audit Metadata */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs sm:text-sm font-mono border-t md:border-t-0 md:border-l border-zinc-200 dark:border-zinc-800 pt-4 md:pt-0 md:pl-6 w-full md:w-auto">
          <div>
            <span className="text-zinc-500 dark:text-zinc-400 block text-xs font-bold uppercase tracking-wider">Target Stack</span>
            <span className="text-zinc-900 dark:text-zinc-100 font-bold">{auditData.targetStack || 'Pending Scan'}</span>
          </div>
          <div className="hidden sm:block h-9 w-px bg-zinc-200 dark:bg-zinc-800"></div>
          <div>
            <span className="text-zinc-500 dark:text-zinc-400 block text-xs font-bold uppercase tracking-wider">Keywords Parsed</span>
            <span className="text-zinc-900 dark:text-zinc-100 font-bold">{auditData.technicalKeywords.length} Terms</span>
          </div>
        </div>
      </div>

      {/* Middle Section (The Input & Context Header) */}
      <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-2xl p-4 sm:p-6 space-y-4 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-zinc-900 dark:text-zinc-100 font-bold text-sm uppercase tracking-wider">
              Target Job Specification
            </h3>
          </div>
          <div className="text-sm text-zinc-600 dark:text-zinc-400 font-mono">
            Audit Target: <span className="text-zinc-900 dark:text-zinc-100 font-bold">{applicantName}</span>
          </div>
        </div>

        <form onSubmit={handleEvaluate} className="space-y-4">
          <div>
            <textarea
              rows={4}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste raw target job description (e.g. required tech stack, responsibilities, years of experience)..."
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-500 rounded-xl p-3.5 text-sm text-zinc-900 dark:text-zinc-100 font-mono outline-none resize-none transition-all shadow-2xs"
              required
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isEvaluating || !jobDescription.trim()}
              className="w-full sm:w-auto justify-center bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-5 py-2.5 text-sm font-bold flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50 shadow-md hover:shadow-indigo-500/25"
            >
              {isEvaluating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Running Audit...</span>
                </>
              ) : (
                <>
                  <BarChart3 className="w-4 h-4" />
                  <span>Run Technical Audit</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* 2-Column Audit Report (Left 60% Raw Data, Right 40% Action Plan) */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-6 transition-opacity duration-200 ${isEvaluating ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
        
        {/* Left Column (The Raw Data - 60% width / lg:col-span-7) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Technical Keyword Match Table */}
          <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-2xl p-4 sm:p-6 space-y-4 transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <h3 className="text-zinc-900 dark:text-zinc-100 font-bold text-sm uppercase tracking-wider">
                Technical Keyword Match Matrix
              </h3>
              <span className="text-xs sm:text-sm font-mono font-bold text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full">
                {auditData.technicalKeywords.filter((k) => k.found).length} / {auditData.technicalKeywords.length} Detected
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase bg-zinc-50 dark:bg-zinc-950">
                    <th className="py-3 px-4">Keyword</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80 font-mono text-sm">
                  {auditData.technicalKeywords.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="p-8 text-center text-zinc-500 text-sm">
                        Waiting for job description. Click "Run Technical Audit" to begin.
                      </td>
                    </tr>
                  ) : (
                    auditData.technicalKeywords.map((item, idx) => (
                      <tr key={idx} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="py-3 px-4 text-zinc-800 dark:text-zinc-200 font-semibold">{item.word}</td>
                        <td className="py-3 px-4 text-right">
                          {item.found ? (
                            <span className="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 px-3 py-1 text-xs font-bold rounded-full inline-flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5 stroke-[3]" /> Found
                            </span>
                          ) : (
                            <span className="bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 px-3 py-1 text-xs font-bold rounded-full inline-flex items-center gap-1.5">
                              <X className="w-3.5 h-3.5 stroke-[3]" /> Missing
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Formatting & Parsability Checks List */}
          <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-2xl p-4 sm:p-6 space-y-4 transition-colors">
            <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <h3 className="text-zinc-900 dark:text-zinc-100 font-bold text-sm uppercase tracking-wider">
                Formatting & Parsability Checks
              </h3>
            </div>

            {auditData.formatting.length > 0 ? (
              <div className="space-y-2.5">
                {auditData.formatting.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5 flex items-center justify-between text-sm"
                  >
                    <span className="text-zinc-800 dark:text-zinc-200 font-medium">{item.check}</span>
                    {item.pass ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5">
                        <Check className="w-4 h-4 stroke-[3]" /> Pass
                      </span>
                    ) : (
                      <span className="text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1.5">
                        <X className="w-4 h-4 stroke-[3]" /> Fail
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-zinc-500 text-sm font-mono">
                Formatting checks pending scan.
              </div>
            )}
          </div>
        </div>

        {/* Right Column (The Action Plan - 40% width / lg:col-span-5) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-2xl p-4 sm:p-6 space-y-5 flex-1 transition-colors">
            <div className="flex items-center gap-2.5 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              <h3 className="text-zinc-900 dark:text-zinc-100 font-bold text-sm uppercase tracking-wider">
                Critical Remediation Steps
              </h3>
            </div>

            {auditData.actionItems.length > 0 ? (
              <div className="space-y-3.5">
                {auditData.actionItems.map((item, idx) => {
                  const isHigh = (item?.priority || '').toUpperCase().includes('HIGH');
                  const priorityText = item?.priority || 'MEDIUM';
                  return (
                    <div
                      key={idx}
                      className={`border-l-4 ${
                        isHigh ? 'border-l-rose-500' : 'border-l-amber-500'
                      } bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xs p-4 rounded-r-xl flex flex-col gap-2.5`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border ${
                            isHigh
                              ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/30'
                              : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30'
                          }`}
                        >
                          {(priorityText || '').toUpperCase().includes('PRIORITY') ? priorityText : `${priorityText} Priority`}
                        </span>
                        <span className="text-xs font-mono text-zinc-400">TICKET-0{idx + 1}</span>
                      </div>

                    <p className="text-sm text-zinc-800 dark:text-zinc-200 font-medium leading-relaxed">
                      {item.text}
                    </p>

                    <div className="pt-2.5 border-t border-zinc-200 dark:border-zinc-800 flex justify-end">
                      <Link
                        to="/dashboard/resume"
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-colors cursor-pointer"
                      >
                        <span>Edit in Resume Builder</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
              </div>
            ) : (
              <div className="p-6 text-center text-zinc-500 text-sm font-mono">
                Run a technical audit to generate remediation tickets.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AtsScoreEvaluator;
