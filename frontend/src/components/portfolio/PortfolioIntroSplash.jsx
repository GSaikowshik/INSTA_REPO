import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Zap } from 'lucide-react';

export const PortfolioIntroSplash = ({ name = 'Portfolio', role = 'Software Systems Architect', accentColor = '#10b981', onComplete }) => {
  const [stage, setStage] = useState('entering'); // 'entering' | 'visible' | 'exiting' | 'done'

  useEffect(() => {
    // Start progress
    const enterTimer = setTimeout(() => {
      setStage('visible');
    }, 50);

    // After 2.0s begin smooth exit
    const exitTimer = setTimeout(() => {
      setStage('exiting');
    }, 2000);

    // After fade completes (2.7s) hide completely
    const doneTimer = setTimeout(() => {
      setStage('done');
      if (onComplete) onComplete();
    }, 2700);

    return () => {
      clearTimeout(enterTimer);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  if (stage === 'done') return null;

  const handleSkip = () => {
    setStage('exiting');
    setTimeout(() => {
      setStage('done');
      if (onComplete) onComplete();
    }, 400);
  };

  const isExiting = stage === 'exiting';

  return (
    <div 
      onClick={handleSkip}
      className={`absolute inset-0 z-50 flex flex-col items-center justify-center p-6 text-center select-none cursor-pointer transition-all duration-700 ease-out ${
        isExiting 
          ? 'opacity-0 scale-105 pointer-events-none' 
          : 'opacity-100 scale-100 backdrop-blur-2xl bg-black/75'
      }`}
      style={{
        backdropFilter: isExiting ? 'blur(0px)' : 'blur(24px)',
        WebkitBackdropFilter: isExiting ? 'blur(0px)' : 'blur(24px)',
      }}
      title="Click to dive in immediately"
    >
      <style>{`
        @keyframes fillDiveBar {
          from { width: 0%; }
          to { width: 100%; }
        }
        .animate-dive-bar {
          animation: fillDiveBar 2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      <div className="max-w-md w-full space-y-5 transform transition-all duration-500">
        
        {/* Animated Greeting Badge */}
        <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/10 border border-white/20 text-3xl sm:text-4xl shadow-2xl mx-auto shadow-[0_0_40px_rgba(255,255,255,0.15)] animate-pulse">
          👋
        </div>

        {/* Headline */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-mono font-bold tracking-widest uppercase text-emerald-400" style={{ color: accentColor }}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>WELCOME TO CANDIDATE SPACE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold font-space text-white tracking-tight leading-tight">
            Hi, I am <span style={{ color: accentColor }}>{name}</span>
          </h1>

          <p className="text-sm sm:text-base font-medium text-zinc-300 font-mono max-w-sm mx-auto">
            {role}
          </p>
        </div>

        {/* 2-Second Dive Progress Bar */}
        <div className="pt-3 max-w-xs mx-auto space-y-2">
          <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden shadow-inner">
            <div 
              className="h-full rounded-full animate-dive-bar"
              style={{ backgroundColor: accentColor, boxShadow: `0 0 15px ${accentColor}` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>Diving into portfolio...</span>
            </span>
            <span className="text-zinc-500 hover:text-white underline cursor-pointer">
              Skip ✕
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PortfolioIntroSplash;

