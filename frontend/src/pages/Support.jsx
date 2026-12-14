import React, { useState, useEffect } from 'react';
import { useUser, useAuth } from '@clerk/clerk-react';
import api, { getAuthHeaders } from '../api';
import { 
  HelpCircle, 
  Mail, 
  ChevronDown, 
  ChevronUp, 
  MessageSquare, 
  ExternalLink, 
  Send, 
  Check 
} from 'lucide-react';

const faqs = [
  {
    question: "How do I export my AI Portfolio?",
    answer: "Navigate to the Portfolio Generator tab in your workspace sidebar. Click on any theme preset to customize your visual style, then click the 'Export Portfolio HTML' button at the top-right toolbar to download a self-contained, publication-ready HTML file."
  },
  {
    question: "How does the ATS Resume Evaluator work?",
    answer: "Our ATS Score Evaluator uses Google Gemini AI to analyze your structured profile against industry job descriptions. It scores keywords, quantifies engineering impact, checks formatting standards, and delivers actionable recommendations to boost your match rate."
  },
  {
    question: "How do I update or edit my parsed resume data?",
    answer: "Go to the AI Resume Builder section in your sidebar. You can either upload a fresh resume PDF/image to re-parse, or directly edit your personal info, experience, skills, projects, and certifications in the interactive form fields."
  },
  {
    question: "Is my resume and portfolio data kept private?",
    answer: "Yes. Every profile and portfolio record is strictly locked to your authenticated user account ID in PostgreSQL. Cross-tenant data sharing is blocked by database constraints."
  }
];

const Support = () => {
  const { user } = useUser();
  const { getToken } = useAuth();

  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [messageText, setMessageText] = useState('');
  const [subjectText, setSubjectText] = useState('InstaRepo Support & Feature Request');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [sentNotice, setSentNotice] = useState(false);

  // Extract primary email from Clerk user object
  const clerkEmail = user?.primaryEmailAddress?.emailAddress;
  const clerkName = user?.fullName || user?.firstName;

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const headers = await getAuthHeaders(getToken);
        const [meRes, profileRes] = await Promise.all([
          api.get('/auth/me', headers).catch(() => null),
          api.get('/profile', headers).catch(() => null)
        ]);

        if (meRes?.data) {
          if (meRes.data.email) setUserEmail(meRes.data.email);
          if (meRes.data.name) setUserName(meRes.data.name);
        }
        if (profileRes?.data?.parsed_data?.personal_info) {
          const personal = profileRes.data.parsed_data.personal_info;
          if (personal.email && !userEmail) setUserEmail(personal.email);
          if (personal.full_name && !userName) setUserName(personal.full_name);
        }
      } catch (err) {
        console.error('Error fetching support user data:', err);
      }
    };
    fetchUserData();
  }, []);

  const toggleFaq = (index) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  // Prioritize primary Clerk email address, then DB email
  const senderEmail = clerkEmail || userEmail || 'user@instarepo.dev';
  const senderName = clerkName || userName || 'Authenticated User';

  const fullSubject = `${subjectText} [From: ${senderEmail}]`;
  const fullBody = `Sender Email: ${senderEmail}\nSender Name: ${senderName}\n\nSupport Message:\n${messageText || 'Hello Support Team,\n\nI need assistance with my InstaRepo account.'}`;

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=saikowshikgandikota@gmail.com&su=${encodeURIComponent(fullSubject)}&body=${encodeURIComponent(fullBody)}`;
  const mailtoUrl = `mailto:saikowshikgandikota@gmail.com?subject=${encodeURIComponent(fullSubject)}&body=${encodeURIComponent(fullBody)}`;

  const handleSend = () => {
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto text-zinc-900 dark:text-zinc-100 font-sans transition-colors w-full">
      
      {/* Header Toolbar */}
      <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 sm:p-6 shadow-sm flex items-center justify-between transition-colors">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Help & Support</span>
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-xs sm:text-sm mt-1">
            Get assistance with InstaRepo tools, export options, and workspace management.
          </p>
        </div>
      </div>

      {/* Notification Toast */}
      {sentNotice && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/60 p-3.5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Opening mail client for {senderEmail}...</span>
        </div>
      )}

      {/* Contact Us Card */}
      <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 sm:p-6 shadow-sm space-y-5 transition-colors">
        <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Contact Support</h2>
          </div>
          <span className="text-xs font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 px-2.5 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-700 max-w-full truncate">
            From: {senderEmail}
          </span>
        </div>

        <div className="space-y-4 text-xs sm:text-sm">
          {/* User / Sender Info Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-zinc-50 dark:bg-zinc-950/60 p-3.5 sm:p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300">
            <div className="min-w-0">
              <span className="font-semibold text-zinc-500 dark:text-zinc-400 block text-xs">From (Authenticated User Email):</span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100 font-mono text-xs break-all">{senderEmail}</span>
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-zinc-500 dark:text-zinc-400 block text-xs">To (Developer & Product Support):</span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100 font-mono text-xs break-all">saikowshikgandikota@gmail.com</span>
            </div>
          </div>

          {/* Subject Line */}
          <div className="space-y-1.5">
            <label className="font-semibold text-zinc-700 dark:text-zinc-300 block">Subject</label>
            <input
              type="text"
              value={subjectText}
              onChange={(e) => setSubjectText(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3.5 py-2.5 text-zinc-900 dark:text-zinc-100 outline-none focus:border-indigo-600 dark:focus:border-indigo-400 font-medium transition-colors"
            />
          </div>

          {/* Message Area */}
          <div className="space-y-1.5">
            <label className="font-semibold text-zinc-700 dark:text-zinc-300 block">Your Support Message / Query</label>
            <textarea
              rows={4}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Describe what issue or question you have..."
              className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3.5 py-2.5 text-zinc-900 dark:text-zinc-100 outline-none focus:border-indigo-600 dark:focus:border-indigo-400 font-medium resize-y transition-colors"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Messages are sent directly from your authenticated email account (<strong>{senderEmail}</strong>).
            </p>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
              <a
                href={mailtoUrl}
                onClick={handleSend}
                className="flex-1 sm:flex-initial justify-center px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Mail className="w-4 h-4 text-zinc-600 dark:text-zinc-400 shrink-0" />
                <span>Default Mail App</span>
              </a>

              <a
                href={gmailComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleSend}
                className="flex-1 sm:flex-initial justify-center px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>Send via Gmail</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80 ml-0.5 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions Section */}
      <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 sm:p-6 shadow-sm space-y-4 transition-colors">
        <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div 
              key={index}
              className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => toggleFaq(index)}
                className="w-full bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 p-4 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 transition-colors cursor-pointer"
              >
                <span>{faq.question}</span>
                {openFaqIndex === index ? (
                  <ChevronUp className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
                )}
              </button>

              {openFaqIndex === index && (
                <div className="p-4 bg-white dark:bg-zinc-900/90 border-t border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Support;
