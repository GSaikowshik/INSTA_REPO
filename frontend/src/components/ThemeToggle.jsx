import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle = ({ className = '', showLabel = false }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`taste-btn inline-flex items-center justify-center gap-2 h-10 px-2.5 rounded-xl cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#1a4be0]/50 dark:focus:ring-[#5ab9fc]/50 ${
        isDark
          ? 'bg-[#131824] hover:bg-[#1a2234] text-amber-400 border border-[#e9edf3]/12'
          : 'bg-[#f4f6f9] hover:bg-[#e8ecf2] text-[#0f1419] border border-[#0f1419]/12'
      } ${className}`}
    >
      <div className="relative w-5 h-5 flex items-center justify-center">
        {isDark ? (
          <Sun className="w-4 h-4 text-amber-400" />
        ) : (
          <Moon className="w-4 h-4 text-[#1a4be0]" />
        )}
      </div>
      {showLabel && (
        <span className="text-xs font-medium capitalize">
          {isDark ? 'Light' : 'Dark'}
        </span>
      )}
    </button>
  );
};

export default ThemeToggle;

