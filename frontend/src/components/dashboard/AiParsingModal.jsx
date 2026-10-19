import React, { useState, useEffect } from 'react';
import { Sparkles, FileText, Cpu, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';

const PARSING_STEPS = [
  {
    title: 'Document Ingestion & OCR',
    desc: 'Reading document text buffers, fonts, and layout coordinates',
    icon: FileText
  },
  {
    title: 'Gemini 2.5 Flash Analysis',
    desc: 'Extracting roles, dates, project impact, and tech stack',
    icon: Sparkles
  },
  {
    title: 'ATS Normalization & Taxonomy',
    desc: 'Standardizing skill keywords and quantified metrics',
    icon: Cpu
  },
  {
    title: 'Compiling Resume Matrix',
    desc: 'Generating structured schema for instant live preview',
    icon: CheckCircle2
  }
];

const PARSING_TIPS = [
  "Gemini 2.5 Flash extracts quantified achievements to boost your ATS match rate.",
  "Your document structure is preserved into 9 modular sections ready for instant editing.",
  "InstaRepo compiles dual outputs: Overleaf LaTeX source and interactive web portfolios.",
  "Pro Tip: Customizing skills to match job descriptions increases interview callbacks by 3.2x."
];

export default function AiParsingModal({ isOpen, fileName, progress = 0, currentStep = 0 }) {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % PARSING_TIPS.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#111215] border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-[0_24px_70px_rgba(0,0,0,0.35)] dark:shadow-[0_24px_70px_rgba(0,0,0,0.8)] overflow-hidden transition-all duration-300">
        
        {/* Top Glowing Shimmer Line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-pulse" />

        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Header with pulsating AI avatar */}
          <div className="flex items-start gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 dark:from-indigo-500/30 dark:to-purple-500/30 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-6 h-6 animate-spin text-indigo-600 dark:text-indigo-400" style={{ animationDuration: '4s' }} />
              </div>
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-indigo-500" />
              </span>
            </div>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60">
                  AI Multi-Stage Engine
                </span>
                <span className="text-xs font-mono font-semibold text-zinc-500 dark:text-zinc-400">
                  {Math.round(progress)}%
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
                Parsing Resume Document
              </h3>
              {fileName && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate font-mono">
                  {fileName}
                </p>
              )}
            </div>
          </div>

          {/* Progress Bar Container */}
          <div className="space-y-2">
            <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-zinc-200/60 dark:border-zinc-700/60">
              <div
                className="h-full bg-gradient-to-r from-indigo-600 via-violet-500 to-purple-500 rounded-full transition-all duration-500 ease-out shadow-[0_0_12px_rgba(99,102,241,0.5)]"
                style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
              <span>Deep Ingestion</span>
              <span>Gemini 2.5 Flash</span>
              <span>Vector Output</span>
            </div>
          </div>

          {/* Step-by-Step Execution Sequence */}
          <div className="space-y-2.5 pt-1">
            {PARSING_STEPS.map((step, idx) => {
              const isPast = idx < currentStep;
              const isCurrent = idx === currentStep;
              const isFuture = idx > currentStep;
              const StepIcon = step.icon;

              return (
                <div
                  key={idx}
                  className={`flex items-start gap-3 p-3 rounded-xl border transition-all duration-300 ${
                    isCurrent
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/80 shadow-xs'
                      : isPast
                      ? 'bg-zinc-50/60 dark:bg-zinc-900/30 border-zinc-200/50 dark:border-zinc-800/40 opacity-80'
                      : 'bg-transparent border-transparent opacity-40'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isPast ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-spin" />
                    ) : (
                      <StepIcon className="w-4 h-4 text-zinc-400 dark:text-zinc-600" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className={`text-xs font-bold ${
                        isCurrent 
                          ? 'text-indigo-950 dark:text-indigo-200' 
                          : isPast 
                          ? 'text-zinc-800 dark:text-zinc-200 line-through decoration-zinc-400/60' 
                          : 'text-zinc-500 dark:text-zinc-500'
                      }`}>
                        {step.title}
                      </p>
                      {isCurrent && (
                        <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-bold animate-pulse">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug mt-0.5">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Rotating AI Insight Ticker Footer */}
          <div className="rounded-xl p-3 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800 flex items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-300">
            <span className="text-amber-500 text-sm shrink-0">💡</span>
            <p className="text-[11px] leading-relaxed transition-opacity duration-300">
              {PARSING_TIPS[tipIndex]}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

