import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@clerk/clerk-react';
import api, { getAuthHeaders } from '../api';
import { getCachedItem, setCachedItem } from '../utils/workspaceCache';
import { Sparkles, Copy, Download, Check, Loader2, FileText } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import { ensureVisualWindow } from '../components/UniqueLoadingState';

const CoverLetterWriter = () => {
  const { getToken } = useAuth();
  const [profile, setProfile] = useState(null);
  const [companyName, setCompanyName] = useState('Acme Corporation');
  const [jobTitle, setJobTitle] = useState('Senior Full Stack Engineer');
  const [jobDescription, setJobDescription] = useState(
    'Seeking an experienced Full Stack Engineer with expertise in React, Node.js, and Python FastAPI. Responsible for building scalable SaaS features, high-performance REST APIs, and responsive user interfaces.'
  );
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [coverLetterText, setCoverLetterText] = useState('');

  const documentRef = useRef(null);

  useEffect(() => {
    // 1. Instant Cache Hydration
    const rawCached = getCachedItem('profile');
    const cached = rawCached?.parsed_data || rawCached;
    if (cached) {
      setProfile(cached);
      generateLetterText(cached, companyName, jobTitle, jobDescription);
    }

    const fetchProfile = async () => {
      try {
        const headers = await getAuthHeaders(getToken);
        const response = await api.get('/profile', headers);
        const resolvedData = response?.data?.parsed_data || response?.data;
        if (resolvedData && (resolvedData.personal_info || resolvedData.experiences || resolvedData.skills)) {
          setProfile(resolvedData);
          setCachedItem('profile', response.data);
          generateLetterText(resolvedData, companyName, jobTitle, jobDescription);
        } else if (!cached) {
          generateLetterText(null, companyName, jobTitle, jobDescription);
        }
      } catch (err) {
        console.error('Error loading profile for cover letter:', err);
        if (!cached) {
          generateLetterText(null, companyName, jobTitle, jobDescription);
        }
      }
    };
    fetchProfile();
  }, []);

  const generateLetterText = (profData, company, title, desc) => {
    const personal = profData?.personal_info || {};
    const name = personal.full_name || 'Alex Morgan';
    const email = personal.email || 'alex.morgan@example.com';
    const phone = personal.phone || '+1 (555) 019-2834';
    const location = personal.location || 'San Francisco, CA';
    const experiences = profData?.experiences || profData?.experience || [];
    const skillsList = profData?.skills?.flatMap((s) => (Array.isArray(s.items) ? s.items : [])) || [];
    const topSkills = skillsList.slice(0, 5).join(', ') || 'React, Node.js, Python, TypeScript, REST APIs';

    const recentRole = experiences[0]
      ? `${experiences[0].role} at ${experiences[0].company}`
      : 'Senior Software Engineer';

    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const letter = `${name}
${email} | ${phone} | ${location}

${today}

Hiring Manager
${company || 'Target Company'}

Dear Hiring Manager,

I am writing to express my strong interest in the ${title || 'Target Role'} position at ${company || 'your company'}. With a proven track record as a ${recentRole} and deep technical expertise in ${topSkills}, I am confident in my ability to immediately contribute to your engineering organization.

Throughout my career, I have specialized in architecting production-grade applications, building high-throughput APIs, and delivering responsive user interfaces. In my recent roles, I have spearheaded core software initiatives that improved system reliability and user engagement while maintaining high standards of code quality and automated testing.

${company || 'Your company'}'s focus on engineering excellence aligns perfectly with my professional background. Given the requirements outlined in your job description: "${desc.slice(0, 140)}...", I am particularly excited about the opportunity to leverage my skill set to solve complex engineering challenges and drive product innovation with your team.

Thank you for your time and consideration. I welcome the opportunity to discuss how my background and technical skills align with your hiring goals.

Sincerely,

${name}`;

    setCoverLetterText(letter);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);

    await ensureVisualWindow(async () => {
      try {
        const headers = await getAuthHeaders(getToken);
        const response = await api.post('/profile/generate-cover-letter', {
          companyName: companyName,
          jobTitle: jobTitle,
          jobDescription: jobDescription,
          resumeData: profile || {},
        }, headers);

        if (response.data && response.data.coverLetterText) {
          setCoverLetterText(response.data.coverLetterText);
        } else {
          generateLetterText(profile, companyName, jobTitle, jobDescription);
        }
      } catch (err) {
        console.error('Error generating AI cover letter, using fallback:', err);
        generateLetterText(profile, companyName, jobTitle, jobDescription);
      }
    }, 220, 280);

    setGenerating(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coverLetterText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy cover letter:', err);
    }
  };

  const handlePrint = useReactToPrint({
    contentRef: documentRef,
    documentTitle: `Cover_Letter_${companyName.replace(/\s+/g, '_')}`,
    pageStyle: `
      @page {
        size: letter portrait;
        margin: 20mm 25mm 20mm 25mm;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          background: white !important;
          color: #0f172a !important;
        }
        .no-print {
          display: none !important;
        }
        .cover-letter-paper {
          border: none !important;
          box-shadow: none !important;
          padding: 0 !important;
          width: 100% !important;
          font-size: 11pt !important;
          line-height: 1.6 !important;
        }
      }
    `,
  });

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full w-full max-w-full text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* Left Column (Input - 40% width) */}
      <div className="w-full lg:w-[40%] bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-xl p-4 sm:p-6 flex flex-col gap-4 transition-colors">
        <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-zinc-900 dark:text-white font-bold text-sm sm:text-base">Target Role Details</h2>
        </div>

        <form onSubmit={handleGenerate} className="flex flex-col gap-4">
          <div>
            <label htmlFor="cl-company" className="block text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5 cursor-pointer">
              Company Name
            </label>
            <input
              id="cl-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Acme Corporation"
              className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3.5 py-2 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
              required
            />
          </div>

          <div>
            <label htmlFor="cl-title" className="block text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5 cursor-pointer">
              Job Title
            </label>
            <input
              id="cl-title"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g. Senior Software Engineer"
              className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3.5 py-2 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
              required
            />
          </div>

          <div>
            <label htmlFor="cl-description" className="block text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5 cursor-pointer">
              Paste Job Description
            </label>
            <textarea
              id="cl-description"
              rows={8}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste key responsibilities and requirements from the job posting..."
              className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg p-3 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 outline-none resize-none transition-colors leading-relaxed"
              required
            />
          </div>

          <button
            type="submit"
            disabled={generating}
            className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-5 py-2.5 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50 shadow-md mt-2"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                Generating Cover Letter...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Tailored Cover Letter
              </>
            )}
          </button>
        </form>
      </div>

      {/* Right Column (Preview - 60% width) */}
      <div className="w-full lg:w-[60%] bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-xl p-4 sm:p-6 flex flex-col gap-4 overflow-y-auto min-h-0 min-w-0 transition-colors">
        {/* Top Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3 gap-2">
          <div>
            <h3 className="text-zinc-900 dark:text-white font-bold text-sm sm:text-base">Cover Letter Document</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Real-time preview formatted for export</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 sm:flex-initial justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Text'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 sm:flex-initial justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* Paper Document Preview Area */}
        <div className="bg-zinc-100/70 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 rounded-xl p-2 sm:p-6 flex justify-center overflow-y-auto overflow-x-auto max-h-[65vh] lg:max-h-[calc(100vh-200px)] min-h-[320px] min-w-0 w-full">
          <div
            ref={documentRef}
            className="w-full max-w-full lg:max-w-[210mm] bg-white border border-zinc-200 dark:border-zinc-700/60 shadow-md p-4 sm:p-12 text-[12px] sm:text-[13px] text-zinc-900 leading-relaxed font-sans whitespace-pre-wrap overflow-x-auto rounded-sm"
          >
            {coverLetterText}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoverLetterWriter;
