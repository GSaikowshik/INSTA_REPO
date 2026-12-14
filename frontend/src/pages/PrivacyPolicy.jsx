import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SignedIn, SignedOut, SignInButton } from '@clerk/clerk-react';
import { Shield, ArrowLeft, Mail } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

const PrivacyPolicy = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#ffffff] dark:bg-[#0a0d14] text-[#0f1419] dark:text-[#e9edf3]">
      {/* Fixed Header */}
      <header className="h-[72px] border-b border-[#0f1419]/12 dark:border-[#e9edf3]/12 bg-[#ffffff] dark:bg-[#0a0d14] sticky top-0 z-50">
        <div className="max-w-[1280px] h-full mx-auto px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/favicon.png" alt="InstaRepo Logo" className="w-7 h-7 rounded-lg object-contain" />
            <span className="font-medium text-[19px] tracking-[-0.02em] text-[#0f1419] dark:text-[#e9edf3]">InstaRepo</span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              to="/"
              className="taste-btn h-10 px-4 rounded-xl border border-[#0f1419]/12 dark:border-[#e9edf3]/12 bg-[#f4f6f9] dark:bg-[#131824] text-sm font-medium text-[#0f1419] dark:text-[#e9edf3] inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="max-w-3xl space-y-10">
          <div className="border-b border-[#0f1419]/12 dark:border-[#e9edf3]/12 pb-8 space-y-3">
            <div className="inline-flex items-center gap-2 text-[13px] font-mono-code font-medium text-[#1a4be0] dark:text-[#5ab9fc]">
              <Shield className="w-4 h-4" />
              <span>Legal Documentation</span>
            </div>
            <h1 className="text-[32px] sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.1] text-[#0f1419] dark:text-[#e9edf3]">
              Privacy Policy
            </h1>
            <p className="text-[14px] text-[#525a69] dark:text-[#8891a1] font-mono-code">
              Last Updated: August 2026 · Effective Immediately
            </p>
          </div>

          <article className="space-y-8 text-[16px] text-[#525a69] dark:text-[#8891a1] leading-relaxed">
            <section className="space-y-2.5">
              <h2 className="text-[20px] font-medium text-[#0f1419] dark:text-[#e9edf3]">1. Overview & Commitment</h2>
              <p>
                At <strong className="font-medium text-[#0f1419] dark:text-[#e9edf3]">InstaRepo</strong>, we prioritize the confidentiality and integrity of your career data.
                This Privacy Policy details how we collect, process, and protect your personal information when you use our resume builder, portfolio generator, ATS evaluator, and cover letter tools.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-[20px] font-medium text-[#0f1419] dark:text-[#e9edf3]">2. Information We Collect</h2>
              <p>We collect only essential data required to construct and render your career profile:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong className="font-medium text-[#0f1419] dark:text-[#e9edf3]">Account Credentials:</strong> Email address and hashed authentication details.</li>
                <li><strong className="font-medium text-[#0f1419] dark:text-[#e9edf3]">Parsed Resume Content:</strong> Contact info, work experience, education history, technical skills, projects, and certifications extracted from uploaded PDFs or images.</li>
                <li><strong className="font-medium text-[#0f1419] dark:text-[#e9edf3]">Generated Portfolio Configurations:</strong> Selected visual themes, layout presets, and custom portfolio settings.</li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-[20px] font-medium text-[#0f1419] dark:text-[#e9edf3]">3. How We Use Your Information</h2>
              <p>Your data is processed strictly for the following functional purposes:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Generating tailored vector ATS resume exports and single-file HTML portfolio repositories.</li>
                <li>Running automated keyword matching and score evaluations against user-submitted job descriptions.</li>
                <li>Drafting tailored cover letters and engineering summaries.</li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-[20px] font-medium text-[#0f1419] dark:text-[#e9edf3]">4. Data Security & Isolation</h2>
              <p>
                Every user profile and parsed resume record is strictly bound to your authenticated account ID in PostgreSQL.
                We enforce multi-tenant database isolation, ensuring your data is never exposed or shared with third-party advertisers.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-[20px] font-medium text-[#0f1419] dark:text-[#e9edf3]">5. Contact Information</h2>
              <p>
                If you have any questions regarding this Privacy Policy or wish to request data deletion, contact our team directly:
              </p>
              <div className="bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/12 dark:border-[#e9edf3]/12 rounded-xl p-4 text-[14px] font-mono-code text-[#0f1419] dark:text-[#e9edf3] inline-flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#1a4be0] dark:text-[#5ab9fc]" />
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=saikowshikgandikota@gmail.com&su=InstaRepo%20Privacy%20Inquiry"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="taste-link font-medium"
                >
                  saikowshikgandikota@gmail.com
                </a>
              </div>
            </section>
          </article>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#0f1419]/12 dark:border-[#e9edf3]/12 bg-[#ffffff] dark:bg-[#0a0d14] mt-auto">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[14px] text-[#525a69] dark:text-[#8891a1]">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-center md:text-left">
            <span className="font-medium text-[#0f1419] dark:text-[#e9edf3]">InstaRepo</span>
            <span className="hidden md:inline opacity-40">·</span>
            <span>
              &copy; {new Date().getFullYear()} Developed by{" "}
              <a
                href="https://gsaikowshik.is-a.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="taste-link text-[#1a4be0] dark:text-[#5ab9fc] font-medium"
              >
                GANDIKOTA SAIKOWSHIK
              </a>
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-6 font-medium">
            <Link to="/terms" className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors">
              Terms of Service
            </Link>
            <SignedIn>
              <Link to="/dashboard/support" className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors">
                Support
              </Link>
            </SignedIn>
            <SignedOut>
              <SignInButton
                mode="modal"
                forceRedirectUrl="/dashboard/support"
                fallbackRedirectUrl="/dashboard/support"
              >
                <button
                  type="button"
                  className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors cursor-pointer"
                >
                  Support
                </button>
              </SignInButton>
            </SignedOut>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PrivacyPolicy;
