import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SignedIn, SignedOut, SignInButton } from '@clerk/clerk-react';
import { FileText, ArrowLeft, Mail } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

const TermsConditions = () => {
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
              <FileText className="w-4 h-4" />
              <span>Legal Documentation</span>
            </div>
            <h1 className="text-[32px] sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.1] text-[#0f1419] dark:text-[#e9edf3]">
              Terms of Service
            </h1>
            <p className="text-[14px] text-[#525a69] dark:text-[#8891a1] font-mono-code">
              Last Updated: August 2026 · Effective Immediately
            </p>
          </div>

          <article className="space-y-8 text-[16px] text-[#525a69] dark:text-[#8891a1] leading-relaxed">
            <section className="space-y-2.5">
              <h2 className="text-[20px] font-medium text-[#0f1419] dark:text-[#e9edf3]">1. Acceptance of Terms</h2>
              <p>
                By accessing or using the <strong className="font-medium text-[#0f1419] dark:text-[#e9edf3]">InstaRepo</strong> platform, website, or API services, you agree to be bound by these Terms of Service.
                If you do not agree to all terms, you may not access or use our services.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-[20px] font-medium text-[#0f1419] dark:text-[#e9edf3]">2. User Responsibilities & Ownership</h2>
              <p>
                You retain 100% full ownership rights to all original resume content, project data, and media assets uploaded to InstaRepo.
                You represent and warrant that you possess all necessary rights and permissions to submit such data.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-[20px] font-medium text-[#0f1419] dark:text-[#e9edf3]">3. Service Availability</h2>
              <p>
                InstaRepo services are provided on an "as-is" and "as-available" basis.
                While we aim for high uptime and reliability, we do not guarantee uninterrupted access during system maintenance or upstream provider updates.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-[20px] font-medium text-[#0f1419] dark:text-[#e9edf3]">4. Limitation of Liability</h2>
              <p>
                In no event shall InstaRepo, its developers, or affiliates be liable for any indirect, incidental, or consequential damages resulting from your reliance on generated resumes, portfolio repositories, or automated ATS score outputs.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-[20px] font-medium text-[#0f1419] dark:text-[#e9edf3]">5. Contact Information</h2>
              <p>
                If you have any questions regarding these Terms of Service, reach out to our team at:
              </p>
              <div className="bg-[#f4f6f9] dark:bg-[#131824] border border-[#0f1419]/12 dark:border-[#e9edf3]/12 rounded-xl p-4 text-[14px] font-mono-code text-[#0f1419] dark:text-[#e9edf3] inline-flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#1a4be0] dark:text-[#5ab9fc]" />
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=saikowshikgandikota@gmail.com&su=InstaRepo%20Terms%20Inquiry"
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
            <Link to="/privacy" className="taste-link hover:text-[#0f1419] dark:hover:text-[#e9edf3] transition-colors">
              Privacy Policy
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

export default TermsConditions;
