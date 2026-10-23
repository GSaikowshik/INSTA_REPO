import React, { useState, useEffect } from 'react';
import { Sparkles, Cpu, Layers, Zap } from 'lucide-react';

const LOADING_MESSAGES = [
  'Loading workspace...',
  'Fetching your profile details...',
  'Preparing templates...',
  'Syncing saved changes...',
  'Almost ready...',
];

/**
 * UniqueLoadingState - Clean branded loading experience for InstaRepo.
 * 
 * @param {'fullscreen' | 'inline' | 'skeleton'} variant - Presentation mode
 * @param {string} sectionName - Optional title of the section being loaded
 * @param {string} customMessage - Optional custom status subtitle
 */
const UniqueLoadingState = ({
  variant = 'inline',
  sectionName = '',
  customMessage = '',
}) => {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  const activeMessage = customMessage || LOADING_MESSAGES[msgIndex];

  // SKELETON VARIANT: For instant visual layout stability during data hydration
  if (variant === 'skeleton') {
    return (
      <div className="w-full space-y-6 animate-pulse p-1 sm:p-2">
        {/* Header Bar Skeleton */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-zinc-800">
          <div className="space-y-2">
            <div className="h-7 w-48 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
            <div className="h-4 w-72 bg-zinc-100 dark:bg-zinc-850 rounded-md" />
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
            <div className="h-9 w-32 bg-indigo-500/20 rounded-xl" />
          </div>
        </div>

        {/* Bento Grid Skeleton Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2 h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200/60 dark:border-zinc-800/60 p-5 space-y-4">
            <div className="h-5 w-36 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
            <div className="space-y-2.5 pt-2">
              <div className="h-3.5 w-full bg-zinc-200/80 dark:bg-zinc-800/80 rounded" />
              <div className="h-3.5 w-5/6 bg-zinc-200/80 dark:bg-zinc-800/80 rounded" />
              <div className="h-3.5 w-4/6 bg-zinc-200/80 dark:bg-zinc-800/80 rounded" />
            </div>
            <div className="pt-4 flex gap-3">
              <div className="h-10 w-28 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
              <div className="h-10 w-28 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
            </div>
          </div>

          <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200/60 dark:border-zinc-800/60 p-5 space-y-4">
            <div className="h-5 w-28 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
            <div className="flex items-center justify-center h-32">
              <div className="w-20 h-20 rounded-full bg-indigo-500/10 border-2 border-indigo-500/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-indigo-500 animate-spin" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isFullscreen = variant === 'fullscreen';

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden transition-all duration-300 ${
        isFullscreen
          ? 'fixed inset-0 z-50 bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100'
          : 'w-full min-h-[420px] py-16 flex-1'
      }`}
    >
      {/* Background Ambient Radial Pulse */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-96 sm:h-96 bg-gradient-to-tr from-indigo-500/15 via-violet-500/10 to-transparent rounded-full blur-3xl pointer-events-none animate-pulse duration-1000" />

      {/* Main Core Orbital Engine */}
      <div className="relative flex items-center justify-center mb-8">
        {/* Outer Orbiting Gradient Ring */}
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 border-r-violet-400 animate-spin [animation-duration:2.4s] shadow-[0_0_24px_rgba(99,102,241,0.25)]" />

        {/* Counter-Rotating Inner Ring */}
        <div className="absolute w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-zinc-200 dark:border-zinc-800 border-b-indigo-400 border-l-violet-500 animate-spin [animation-duration:1.8s] [animation-direction:reverse]" />

        {/* Center Frosted Hub with InstaRepo Logo & Heartbeat */}
        <div className="absolute w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-zinc-200 dark:border-zinc-700/80 shadow-lg flex items-center justify-center group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 to-transparent pointer-events-none" />
          <img
            src="/favicon.png"
            alt="InstaRepo"
            className="w-6 h-6 sm:w-7 sm:h-7 object-contain drop-shadow-sm transform hover:scale-110 transition-transform duration-300"
          />
        </div>

        {/* Orbiting Satellite Particle */}
        <div className="absolute w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_10px_#6366f1] animate-ping opacity-75" />
      </div>

      {/* Section Badge & Header */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-sm px-4">
        {sectionName && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-indigo-50 dark:bg-zinc-800/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30 mb-3 shadow-2xs">
            <Layers className="w-3.5 h-3.5 text-indigo-500" />
            <span>{sectionName}</span>
          </div>
        )}

        <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
          <span>Preparing Workspace</span>
          <span className="flex gap-1 items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:0ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:150ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:300ms]" />
          </span>
        </h3>

        {/* Dynamic Telemetry Subtitle */}
        <p className="text-xs sm:text-sm font-mono text-zinc-500 dark:text-zinc-400 mt-2 transition-all duration-300 min-h-[20px]">
          {activeMessage}
        </p>

        {/* Shimmering Progress Track */}
        <div className="w-48 sm:w-56 h-1 bg-zinc-200 dark:bg-zinc-800 rounded-full mt-5 overflow-hidden relative">
          <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-400 w-1/3 rounded-full animate-[progressSweep_1.6s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  );
};

export const ensureVisualWindow = async (taskOrPromise, minMs = 200, maxMs = 300) => {
  const start = Date.now();
  let result;
  if (typeof taskOrPromise === 'function') {
    result = await taskOrPromise();
  } else {
    result = await taskOrPromise;
  }
  const elapsed = Date.now() - start;
  if (elapsed < minMs) {
    await new Promise((r) => setTimeout(r, minMs - elapsed));
  }
  return result;
};

export const CardSkeleton = ({ count = 2, className = "h-20" }) => (
  <div className="space-y-3 w-full">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className={`w-full rounded-xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200/60 dark:border-zinc-800/60 p-4 relative overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-zinc-200/50 dark:via-zinc-800/50 to-transparent animate-[shimmerWave_1.8s_infinite]" />
        <div className="space-y-2 relative z-10">
          <div className="h-4 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded" />
          <div className="h-3 w-1/2 bg-zinc-150 dark:bg-zinc-850 rounded" />
        </div>
      </div>
    ))}
  </div>
);

export default UniqueLoadingState;

