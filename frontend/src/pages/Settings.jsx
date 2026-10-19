import React, { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import api, { getAuthHeaders } from '../api';
import { 
  User, 
  Mail, 
  Save, 
  AlertTriangle, 
  Trash2, 
  Check, 
  Loader2, 
  ShieldAlert, 
  Settings as SettingsIcon 
} from 'lucide-react';

const Settings = () => {
  const { getToken } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Custom Form Validation State
  const [fieldErrors, setFieldErrors] = useState({});

  // Danger Zone Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  useEffect(() => {
    const fetchUserData = async () => {
      setIsLoading(true);
      try {
        const headers = await getAuthHeaders(getToken);
        const [meRes, profileRes] = await Promise.all([
          api.get('/auth/me', headers).catch(() => null),
          api.get('/profile', headers).catch(() => null)
        ]);

        if (meRes?.data) {
          setEmail(meRes.data.email || '');
          if (meRes.data.name) {
            setFullName(meRes.data.name);
          }
        }
        if (profileRes?.data?.parsed_data?.personal_info) {
          const personal = profileRes.data.parsed_data.personal_info;
          if (personal.full_name && !fullName) {
            setFullName(personal.full_name);
          }
          if (personal.email && !email) {
            setEmail(personal.email);
          }
        }
      } catch (err) {
        console.error('Error loading settings data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const validateForm = () => {
    const errors = {};
    if (!fullName.trim()) {
      errors.fullName = 'Full name is required.';
    }
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const headers = await getAuthHeaders(getToken);
      const response = await api.put('/users/me', {
        name: fullName,
        email: email
      }, headers);

      if (response.data) {
        setMessage({ type: 'success', text: 'Account settings updated successfully!' });
      }
    } catch (err) {
      console.error('Error updating settings:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.detail || 'Failed to update account settings.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmationText.trim().toUpperCase() === 'DELETE') {
      alert('Account deletion requested.');
      localStorage.removeItem('token');
      window.location.href = '/';
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4 sm:p-6 text-zinc-900 dark:text-zinc-100 font-sans transition-colors">
      
      {/* Header Toolbar */}
      <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 sm:p-6 shadow-sm flex items-center justify-between transition-colors">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Account & Workspace Settings</span>
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-xs sm:text-sm mt-1">
            Manage your authenticated profile credentials and security preferences.
          </p>
        </div>
      </div>

      {/* Notification Toast */}
      {message.text && (
        <div className={`p-3.5 rounded-xl text-xs sm:text-sm font-medium border flex items-center gap-2.5 transition-colors ${
          message.type === 'success' 
            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800/60' 
            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border-rose-200 dark:border-rose-800/60'
        }`}>
          {message.type === 'success' ? (
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Profile Information Form Card */}
      <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm space-y-5 transition-colors">
        <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3 flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Profile Information</h2>
        </div>

        {isLoading ? (
          <div className="py-8 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-500 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600 dark:text-indigo-400" />
            <span className="text-xs">Loading account settings...</span>
          </div>
        ) : (
          <form onSubmit={handleSaveChanges} noValidate className="space-y-4 text-xs sm:text-sm">
            {/* Full Name Input */}
            <div className="space-y-1.5">
              <label className="font-semibold text-zinc-700 dark:text-zinc-300 block">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (fieldErrors.fullName) setFieldErrors(prev => ({ ...prev, fullName: null }));
                  }}
                  placeholder="e.g. Alex Smith"
                  className={`w-full bg-zinc-50 dark:bg-zinc-950/70 border ${
                    fieldErrors.fullName ? 'border-rose-500' : 'border-zinc-300 dark:border-zinc-700'
                  } rounded-lg px-3.5 py-2.5 text-zinc-900 dark:text-zinc-100 outline-none focus:border-indigo-600 dark:focus:border-indigo-400 font-medium pl-10 transition-colors`}
                />
                <User className="w-4 h-4 text-zinc-400 dark:text-zinc-500 absolute left-3.5 top-3" />
              </div>
              {fieldErrors.fullName && (
                <span className="text-rose-500 dark:text-rose-400 text-xs font-medium mt-1 block">
                  {fieldErrors.fullName}
                </span>
              )}
            </div>

            {/* Email Address Input */}
            <div className="space-y-1.5">
              <label className="font-semibold text-zinc-700 dark:text-zinc-300 block">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: null }));
                  }}
                  placeholder="user@example.com"
                  className={`w-full bg-zinc-50 dark:bg-zinc-950/70 border ${
                    fieldErrors.email ? 'border-rose-500' : 'border-zinc-300 dark:border-zinc-700'
                  } rounded-lg px-3.5 py-2.5 text-zinc-900 dark:text-zinc-100 outline-none focus:border-indigo-600 dark:focus:border-indigo-400 font-medium pl-10 font-mono transition-colors`}
                />
                <Mail className="w-4 h-4 text-zinc-400 dark:text-zinc-500 absolute left-3.5 top-3" />
              </div>
              {fieldErrors.email && (
                <span className="text-rose-500 dark:text-rose-400 text-xs font-medium mt-1 block">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            {/* Save Button */}
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-6 rounded-lg text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50 transition-colors"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Danger Zone Section */}
      <div className="bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-xl p-6 shadow-sm space-y-4 transition-colors">
        <div className="border-b border-rose-200 dark:border-rose-900/50 pb-3 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          <h2 className="text-sm font-bold text-rose-950 dark:text-rose-200">Danger Zone</h2>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h3 className="text-xs sm:text-sm font-bold text-rose-900 dark:text-rose-300">Delete Account</h3>
            <p className="text-xs text-rose-700 dark:text-rose-400">
              Permanently purge your account, saved resume data, and generated portfolios. This action cannot be undone.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Account</span>
          </button>
        </div>
      </div>

      {/* Account Deletion Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 transition-colors">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">Confirm Account Deletion</h3>
            </div>
            
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Are you sure you want to permanently delete your account? Type <strong className="text-rose-600 dark:text-rose-400 font-mono">DELETE</strong> below to confirm.
            </p>

            <input
              type="text"
              value={deleteConfirmationText}
              onChange={(e) => setDeleteConfirmationText(e.target.value)}
              placeholder="Type DELETE"
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-rose-600 dark:text-rose-400 outline-none focus:border-rose-600 transition-colors"
            />

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setDeleteConfirmationText('');
                }}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmationText.trim().toUpperCase() !== 'DELETE'}
                onClick={handleDeleteAccount}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold disabled:opacity-50 cursor-pointer shadow-sm transition-colors"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Settings;
