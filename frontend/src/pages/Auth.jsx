import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { LogIn, UserPlus, Mail, Lock, AlertCircle, CheckCircle2, Loader2, Zap, Eye, EyeOff } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleDevLogin = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const response = await api.post('/auth/dev-login');
      if (response.data && response.data.access_token) {
        localStorage.setItem('token', response.data.access_token);
        setSuccess('Authenticated with Test Developer Account! Redirecting...');
        setTimeout(() => {
          navigate('/dashboard');
        }, 500);
      }
    } catch (err) {
      console.error('Dev login error:', err);
      setError('Failed to log in with dev account.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isLogin) {
        // FastAPI OAuth2PasswordRequestForm expects form URL encoded parameters: username & password
        const params = new URLSearchParams();
        params.append('username', email.trim());
        params.append('password', password);

        const response = await api.post('/auth/login', params, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        });

        if (response.data && response.data.access_token) {
          localStorage.setItem('token', response.data.access_token);
          setSuccess('Login successful! Redirecting...');
          setTimeout(() => {
            navigate('/dashboard');
          }, 600);
        }
      } else {
        // Register user
        await api.post('/auth/register', {
          email: email.trim(),
          password: password,
        });

        setSuccess('Account created successfully! Logging you in...');

        // Auto login after registration
        const params = new URLSearchParams();
        params.append('username', email.trim());
        params.append('password', password);

        const loginResp = await api.post('/auth/login', params, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        });

        if (loginResp.data && loginResp.data.access_token) {
          localStorage.setItem('token', loginResp.data.access_token);
          setTimeout(() => {
            navigate('/dashboard');
          }, 800);
        }
      }
    } catch (err) {
      const msg =
        err.response?.data?.detail ||
        (isLogin ? 'Login failed. Please check your credentials.' : 'Registration failed. Try a different email.');
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 flex flex-col justify-center items-center p-4 font-sans relative selection:bg-indigo-500/30 selection:text-indigo-600 dark:selection:text-indigo-200 transition-colors">
      {/* Top Bar Floating Controls */}
      <div className="fixed top-5 right-5 z-20">
        <ThemeToggle />
      </div>

      {/* Background glow matching Landing Page */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-indigo-500/10 via-violet-500/5 to-transparent blur-3xl opacity-60" />
      </div>

      {/* Brand Header */}
      <div className="relative z-10 flex items-center gap-3 mb-6">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 group-hover:scale-105 transition-transform duration-300 shrink-0 flex items-center justify-center">
            <img
              src="/favicon.png"
              alt="InstaRepo Logo"
              className="w-full h-full object-contain rounded-xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.15)]"
            />
          </div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              InstaRepo
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-indigo-50 dark:bg-zinc-800/90 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/20">
              Auth
            </span>
          </div>
        </Link>
      </div>

      {/* Main Auth Card */}
      <div className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-950/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-3xl p-7 sm:p-9 shadow-xl dark:shadow-[0_16px_40px_-10px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-colors">
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            {isLogin ? 'Sign In' : 'Create Account'}
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm font-normal mt-1.5 leading-relaxed">
            {isLogin ? 'Access your AI resume profile and portfolios' : 'Build interactive portfolio repos in seconds'}
          </p>
        </div>

        {/* 1-Click Test Developer Account (Top Primary for local testing) */}
        <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-950 dark:text-amber-200/90 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-1.5 text-amber-700 dark:text-amber-400 font-bold text-sm tracking-wide">
            <Zap className="w-4 h-4 fill-amber-500 text-amber-500 shrink-0" />
            <span>1-Click Test Developer Login</span>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-3">
            Bypasses Clerk production mode restrictions when running on localhost. Directly opens your full workspace.
          </p>
          <button
            type="button"
            onClick={handleDevLogin}
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 font-bold text-zinc-950 text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm hover:shadow-md disabled:opacity-50 hover:scale-[1.01]"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4 fill-current" />}
            Log In as Test Developer (1-Click)
          </button>
        </div>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-200 dark:border-zinc-800" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white dark:bg-zinc-950 px-3 text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider">
              Or with email credentials
            </span>
          </div>
        </div>

        {/* Mode Toggle Tabs */}
        <div className="flex bg-zinc-100 dark:bg-zinc-900/90 p-1.5 rounded-2xl mb-6 border border-zinc-200 dark:border-zinc-800/80">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setError('');
              setSuccess('');
            }}
            className={`flex-1 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isLogin
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700/60 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <LogIn className="w-4 h-4" /> Login
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setError('');
              setSuccess('');
            }}
            className={`flex-1 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              !isLogin
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700/60 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <UserPlus className="w-4 h-4" /> Register
          </button>
        </div>

        {/* Notification Feedback */}
        {error && (
          <div className="mb-5 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-3 text-rose-700 dark:text-rose-300 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-3 text-emerald-700 dark:text-emerald-300 text-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-email" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 tracking-wide mb-1.5 cursor-pointer">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 rounded-xl py-2.5 pl-11 pr-4 text-zinc-900 dark:text-zinc-100 text-sm placeholder-zinc-400 dark:placeholder-zinc-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 tracking-wide mb-1.5 cursor-pointer">
              Password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 rounded-xl py-2.5 pl-11 pr-11 text-zinc-900 dark:text-zinc-100 text-sm placeholder-zinc-400 dark:placeholder-zinc-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg cursor-pointer"
                aria-label={showPassword ? "Hide password" : "Show password"}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3 py-3 px-5 rounded-xl bg-zinc-900 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-200 font-bold text-white dark:text-zinc-950 text-sm sm:text-base flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md hover:shadow-lg hover:scale-[1.01]"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {isLogin ? 'Signing In...' : 'Creating Account...'}
              </>
            ) : (
              <>
                {isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                {isLogin ? 'Sign In to Dashboard' : 'Register Now'}
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-zinc-800/80 text-center">
          <Link to="/" className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-zinc-200 transition-colors inline-flex items-center gap-2 font-semibold">
            <span>&larr;</span> Back to InstaRepo Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Auth;
