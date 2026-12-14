import React, { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import api, { getAuthHeaders } from '../api';
import { compressImageToWebP } from '../utils/imageCompressor';
import UniqueLoadingState from '../components/UniqueLoadingState';
import { 
  User as UserIcon, 
  Mail, 
  Globe, 
  Code2, 
  Camera, 
  Save, 
  Loader2, 
  Check, 
  AlertTriangle,
  Briefcase,
  FileText
} from 'lucide-react';

const getInitials = (name) => {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const Profile = () => {
  const { getToken } = useAuth();
  const { user } = useUser();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [imgError, setImgError] = useState(false);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const fetchProfileData = async () => {
      setIsLoading(true);
      try {
        const headers = await getAuthHeaders(getToken);
        const [meRes, profileRes] = await Promise.all([
          api.get('/auth/me', headers).catch(() => null),
          api.get('/profile', headers).catch(() => null)
        ]);

        let dbName = '';
        let dbEmail = '';
        let dbPhoto = '';

        if (meRes?.data) {
          if (meRes.data.email) dbEmail = meRes.data.email;
          if (meRes.data.name) dbName = meRes.data.name;
        }

        if (profileRes?.data?.parsed_data?.personal_info) {
          const personal = profileRes.data.parsed_data.personal_info;
          if (personal.full_name) dbName = personal.full_name;
          if (personal.email) dbEmail = personal.email;
          if (personal.title) setTitle(personal.title);
          if (personal.summary) setBio(personal.summary);
          if (personal.github_url) setGithubUrl(personal.github_url);
          if (personal.linkedin_url) setLinkedinUrl(personal.linkedin_url);
          if (personal.website_url) setWebsiteUrl(personal.website_url);
          if (personal.photo_url) dbPhoto = personal.photo_url;
        }

        // Set default values using Clerk data if the database profile doesn't exist yet
        const defaultName = dbName || user?.fullName || (user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : '');
        const defaultEmail = dbEmail || user?.primaryEmailAddress?.emailAddress || '';
        const defaultPhoto = dbPhoto || user?.imageUrl || '';

        setFullName(defaultName);
        setEmail(defaultEmail);
        setPhotoUrl(defaultPhoto);
      } catch (err) {
        console.error('Error fetching profile management data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfileData();
  }, [user]);

  const validateForm = () => {
    const errors = {};
    if (!fullName.trim()) {
      errors.fullName = 'Full name is required.';
    }
    if (email && email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds 10MB limit.');
        return;
      }
      try {
        const { dataUrl } = await compressImageToWebP(file, 400, 0.82);
        setImgError(false);
        setPhotoUrl(dataUrl);
      } catch (err) {
        console.warn('WebP compression fallback:', err);
        const reader = new FileReader();
        reader.onloadend = () => {
          setImgError(false);
          setPhotoUrl(reader.result);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleSaveProfile = async (e) => {
    if (e) e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const headers = await getAuthHeaders(getToken);

      // 1. Send PUT to /users/me
      const cleanEmail = email && email.trim() ? email.trim() : undefined;
      const userPayload = {
        name: fullName,
        title: title,
        bio: bio,
        github_url: githubUrl,
        linkedin_url: linkedinUrl,
        website_url: websiteUrl,
        photo_url: photoUrl
      };
      if (cleanEmail) {
        userPayload.email = cleanEmail;
      }

      await api.put('/users/me', userPayload, headers);

      // 2. Also fetch existing profile structure & sync to /profile
      const profileRes = await api.get('/profile', headers).catch(() => null);
      if (profileRes?.data?.parsed_data) {
        const existingData = profileRes.data.parsed_data;
        const updatedParsedData = {
          ...existingData,
          personal_info: {
            ...existingData.personal_info,
            full_name: fullName,
            email: cleanEmail || existingData.personal_info?.email || '',
            title: title,
            summary: bio,
            github_url: githubUrl,
            linkedin_url: linkedinUrl,
            website_url: websiteUrl,
            photo_url: photoUrl
          }
        };

        await api.put('/profile', { parsed_data: updatedParsedData }, headers);
      }

      setMessage({ type: 'success', text: 'Profile database updated successfully!' });
    } catch (err) {
      console.error('Error saving profile:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.detail || 'Failed to save profile changes.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const initials = getInitials(fullName || email);

  return (
    <div className="space-y-6 max-w-4xl mx-auto text-zinc-900 dark:text-zinc-100 font-sans transition-colors w-full">
      
      {/* Header Toolbar */}
      <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Profile Management Hub</span>
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-xs sm:text-sm mt-1 font-normal">
            Configure your developer identity, bio, avatar, and social portfolio URLs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveProfile}
          disabled={isSaving || isLoading}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-5 rounded-lg text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50 transition-colors shrink-0"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Profile</span>
            </>
          )}
        </button>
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

      {isLoading ? (
        <UniqueLoadingState variant="skeleton" sectionName="Profile Settings" />
      ) : (
        <form onSubmit={handleSaveProfile} noValidate className="space-y-6 text-xs sm:text-sm">
          
          {/* Avatar Section */}
          <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row items-center gap-5 sm:gap-6 transition-colors">
            <div className="relative group shrink-0">
              {(photoUrl || user?.imageUrl) && !imgError ? (
                <img 
                  src={photoUrl || user?.imageUrl} 
                  alt={fullName || user?.fullName || 'Avatar'} 
                  onError={() => setImgError(true)}
                  className="w-20 h-20 rounded-full object-cover border-2 border-zinc-300 dark:border-zinc-700 shadow-md"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-indigo-600 dark:bg-indigo-700 text-white font-bold text-xl flex items-center justify-center border-2 border-zinc-300 dark:border-zinc-700 shadow-md">
                  {initials}
                </div>
              )}
              
              <label 
                htmlFor="avatar-upload" 
                className="absolute bottom-0 right-0 p-1.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-full text-zinc-700 dark:text-zinc-300 cursor-pointer shadow-xs transition-colors"
                title="Change Photo"
              >
                <Camera className="w-3.5 h-3.5" />
                <input 
                  id="avatar-upload" 
                  type="file" 
                  accept="image/*" 
                  onChange={handlePhotoUpload} 
                  className="hidden" 
                />
              </label>
            </div>

            <div className="space-y-1 text-center sm:text-left">
              <h2 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">Developer Avatar Photo</h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs font-normal leading-relaxed">
                Upload a professional headshot or photo (PNG, JPG max 2MB). If no custom photo is provided, dynamic initials (<strong>{initials}</strong>) will be rendered.
              </p>
              <div className="pt-2 flex flex-wrap justify-center sm:justify-start gap-2.5">
                <label 
                  htmlFor="avatar-upload"
                  className="px-3.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-semibold rounded-lg text-xs cursor-pointer border border-zinc-300 dark:border-zinc-700 transition-colors"
                >
                  Upload Photo
                </label>
                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoUrl('')}
                    className="px-3.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 font-semibold rounded-lg text-xs cursor-pointer transition-colors"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Basic Information Form Card */}
          <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 sm:p-6 shadow-sm space-y-4 transition-colors">
            <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3 flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">Basic Information</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label htmlFor="profile-full-name" className="font-semibold text-zinc-700 dark:text-zinc-300 block cursor-pointer">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="profile-full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (fieldErrors.fullName) setFieldErrors(prev => ({ ...prev, fullName: null }));
                  }}
                  placeholder="e.g. Alex Smith"
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={fieldErrors.fullName ? "full-name-error" : undefined}
                  className={`w-full bg-zinc-50 dark:bg-zinc-950/70 border ${
                    fieldErrors.fullName ? 'border-rose-500 focus:ring-rose-500' : 'border-zinc-300 dark:border-zinc-700 focus:border-indigo-600 dark:focus:border-indigo-400'
                  } rounded-lg px-3.5 py-2.5 text-zinc-900 dark:text-zinc-100 outline-none font-medium transition-colors`}
                />
                {fieldErrors.fullName && (
                  <span id="full-name-error" role="alert" className="text-rose-500 dark:text-rose-400 text-xs font-medium mt-1 block">
                    {fieldErrors.fullName}
                  </span>
                )}
              </div>

              {/* Professional Title */}
              <div className="space-y-1.5">
                <label htmlFor="profile-title" className="font-semibold text-zinc-700 dark:text-zinc-300 block cursor-pointer">
                  Professional Title
                </label>
                <div className="relative">
                  <input
                    id="profile-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. AI & Full-Stack Developer"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3.5 py-2.5 text-zinc-900 dark:text-zinc-100 outline-none focus:border-indigo-600 dark:focus:border-indigo-400 font-medium pl-10 transition-colors"
                  />
                  <Briefcase className="w-4 h-4 text-zinc-400 dark:text-zinc-500 absolute left-3.5 top-3" />
                </div>
              </div>
            </div>

            {/* Short Bio / Summary */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <label htmlFor="profile-bio" className="font-semibold text-zinc-700 dark:text-zinc-300 block cursor-pointer">
                  Short Bio / Professional Summary
                </label>
                <span className={`text-xs font-mono ${bio.length > 300 ? 'text-rose-500 font-bold' : 'text-zinc-400 dark:text-zinc-500'}`}>
                  {bio.length}/300
                </span>
              </div>
              <textarea
                id="profile-bio"
                rows={3}
                maxLength={300}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Passionate engineer building distributed systems, LLM pipelines, and modern web applications..."
                className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3.5 py-2.5 text-zinc-900 dark:text-zinc-100 outline-none focus:border-indigo-600 dark:focus:border-indigo-400 font-medium resize-y transition-colors"
              />
            </div>
          </div>

          {/* Social & Links Form Card */}
          <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm space-y-4 transition-colors">
            <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3 flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">Social & Portfolio Links</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* GitHub URL */}
              <div className="space-y-1.5">
                <label htmlFor="profile-github" className="font-semibold text-zinc-700 dark:text-zinc-300 block cursor-pointer">
                  GitHub Profile
                </label>
                <div className="relative">
                  <input
                    id="profile-github"
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3.5 py-2.5 text-zinc-900 dark:text-zinc-100 outline-none focus:border-indigo-600 dark:focus:border-indigo-400 font-medium pl-10 font-mono transition-colors"
                  />
                  <Code2 className="w-4 h-4 text-zinc-400 dark:text-zinc-500 absolute left-3.5 top-3" />
                </div>
              </div>

              {/* LinkedIn URL */}
              <div className="space-y-1.5">
                <label htmlFor="profile-linkedin" className="font-semibold text-zinc-700 dark:text-zinc-300 block cursor-pointer">
                  LinkedIn Profile
                </label>
                <div className="relative">
                  <input
                    id="profile-linkedin"
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3.5 py-2.5 text-zinc-900 dark:text-zinc-100 outline-none focus:border-indigo-600 dark:focus:border-indigo-400 font-medium pl-10 font-mono transition-colors"
                  />
                  <Globe className="w-4 h-4 text-zinc-400 dark:text-zinc-500 absolute left-3.5 top-3" />
                </div>
              </div>

              {/* Personal Website URL */}
              <div className="space-y-1.5">
                <label htmlFor="profile-website" className="font-semibold text-zinc-700 dark:text-zinc-300 block cursor-pointer">
                  Personal Website / Portfolio
                </label>
                <div className="relative">
                  <input
                    id="profile-website"
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yourportfolio.dev"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3.5 py-2.5 text-zinc-900 dark:text-zinc-100 outline-none focus:border-indigo-600 dark:focus:border-indigo-400 font-medium pl-10 font-mono transition-colors"
                  />
                  <Globe className="w-4 h-4 text-zinc-400 dark:text-zinc-500 absolute left-3.5 top-3" />
                </div>
              </div>
            </div>
          </div>

          {/* Action Bar / Save Button */}
          <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 sticky bottom-4 z-10 transition-colors backdrop-blur-md">
            <p className="text-zinc-500 dark:text-zinc-400 text-xs font-normal">
              Click <strong>Save Profile</strong> to persist your updated identity to PostgreSQL.
            </p>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full sm:w-auto justify-center bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-6 rounded-lg text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50 transition-colors shrink-0"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Profile</span>
                </>
              )}
            </button>
          </div>

        </form>
      )}

    </div>
  );
};

export default Profile;
