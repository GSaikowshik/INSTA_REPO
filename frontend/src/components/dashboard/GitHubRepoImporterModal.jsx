import React, { useState, useEffect } from 'react';
import { Star, GitFork, Loader2, X, Check, ExternalLink } from 'lucide-react';

export const GithubIcon = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const GitHubRepoImporterModal = ({ isOpen, onClose, onImport, defaultUsername = '' }) => {
  const [username, setUsername] = useState(defaultUsername);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Extract username if full URL is passed
  useEffect(() => {
    if (defaultUsername) {
      const cleaned = defaultUsername.replace(/^https?:\/\/(www\.)?github\.com\//, '').replace(/\/$/, '').trim();
      setUsername(cleaned);
    }
  }, [defaultUsername]);

  // Escape key and body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const fetchRepos = async (e) => {
    if (e) e.preventDefault();
    if (!username.trim()) {
      setError('Please enter a GitHub username.');
      return;
    }

    setLoading(true);
    setError('');
    setSelectedIds(new Set());

    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username.trim())}/repos?sort=updated&per_page=20`);
      if (!res.ok) {
        if (res.status === 404) throw new Error(`GitHub user "${username}" was not found.`);
        if (res.status === 403) throw new Error('GitHub API rate limit exceeded. Please try again later.');
        throw new Error('Failed to fetch repositories.');
      }
      const data = await res.json();
      const validRepos = Array.isArray(data) ? data.filter(r => !r.fork) : [];
      setRepos(validRepos);
      if (validRepos.length === 0) {
        setError('No public original repositories found for this user.');
      }
    } catch (err) {
      setError(err.message || 'Error fetching repositories.');
      setRepos([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === repos.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(repos.map(r => r.id)));
    }
  };

  const handleConfirmImport = () => {
    const chosen = repos.filter(r => selectedIds.has(r.id)).map(r => {
      const formattedTitle = r.name
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, char => char.toUpperCase());

      const desc = r.description || `Full-stack application engineered with ${r.language || 'modern web technologies'}.`;
      const bullets = [
        desc,
        `Built and maintained open-source repository featuring ${r.language || 'modern stack'} with ${r.stargazers_count} stars and clean architecture.`
      ];

      return {
        title: formattedTitle,
        description: bullets,
        bulletPoints: bullets,
        highlights: bullets,
        technologies: [r.language].filter(Boolean),
        repo_url: r.html_url,
        live_url: r.homepage || '',
      };
    });

    onImport(chosen);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div 
        role="dialog"
        aria-modal="true"
        aria-labelledby="github-modal-title"
        className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 transition-colors"
      >
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900 dark:bg-zinc-950 text-white">
          <div className="flex items-center gap-2">
            <GithubIcon className="w-5 h-5 text-indigo-400" />
            <h2 id="github-modal-title" className="text-sm font-bold tracking-tight">Import Projects from GitHub</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-white rounded transition-colors cursor-pointer"
            aria-label="Close GitHub import modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-3.5 sm:p-4 bg-zinc-50 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800">
          <form onSubmit={fetchRepos} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1 min-w-0">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-400 dark:text-zinc-500 text-xs font-mono">
                github.com/
              </span>
              <input
                type="text"
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-24 pr-3 py-2 sm:py-1.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-hidden focus:border-indigo-600 shadow-2xs"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-3.5 py-2 sm:py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shrink-0 shadow-2xs"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GithubIcon className="w-3.5 h-3.5" />}
              Fetch Repos
            </button>
          </form>

          {error && (
            <p className="text-rose-600 dark:text-rose-400 text-xs mt-2 font-medium">{error}</p>
          )}
        </div>

        {/* Repositories List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 custom-scrollbar min-h-[220px] bg-white dark:bg-zinc-900">
          {loading ? (
            <div className="h-48 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-500 text-xs gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600 dark:text-indigo-400" />
              <span>Fetching repositories from GitHub...</span>
            </div>
          ) : repos.length > 0 ? (
            <>
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 pb-1">
                <span>Select repositories to add to your resume ({selectedIds.size} selected):</span>
                <button
                  type="button"
                  onClick={selectAll}
                  className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-semibold cursor-pointer underline text-[11px]"
                >
                  {selectedIds.size === repos.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>

              {repos.map((repo) => {
                const isSelected = selectedIds.has(repo.id);
                return (
                  <div
                    key={repo.id}
                    onClick={() => toggleSelect(repo.id)}
                    className={`p-3 rounded-lg border transition-all cursor-pointer flex items-start gap-3 select-none ${
                      isSelected
                        ? 'border-indigo-500 dark:border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30 shadow-xs'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(repo.id)}
                      className="mt-1 w-3.5 h-3.5 text-indigo-600 rounded border-zinc-300 dark:border-zinc-700 focus:ring-indigo-500 cursor-pointer shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate flex items-center gap-1.5">
                          {repo.name}
                          {repo.language && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200/50 dark:border-zinc-700">
                              {repo.language}
                            </span>
                          )}
                        </h4>
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 shrink-0"
                          title="Open repo in new tab"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2">
                        {repo.description || 'No description provided.'}
                      </p>

                      <div className="flex items-center gap-3 mt-2 text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">
                        <span className="flex items-center gap-0.5">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" /> {repo.stargazers_count}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <GitFork className="w-3 h-3 text-zinc-400 dark:text-zinc-500" /> {repo.forks_count}
                        </span>
                        {repo.homepage && (
                          <span className="text-indigo-600 dark:text-indigo-400 truncate max-w-[200px]">
                            Live: {repo.homepage}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-500 text-xs text-center p-4">
              <GithubIcon className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mb-2" />
              <p className="font-medium text-zinc-700 dark:text-zinc-300">No repositories loaded yet</p>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">Enter a GitHub username above and click Fetch Repos</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 flex items-center justify-between">
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            {selectedIds.size} repo{selectedIds.size !== 1 ? 's' : ''} selected
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmImport}
              disabled={selectedIds.size === 0}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
            >
              <Check className="w-3.5 h-3.5" />
              Add Selected ({selectedIds.size})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GitHubRepoImporterModal;
