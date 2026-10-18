import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import Cropper from 'react-easy-crop';
import api, { getAuthHeaders } from '../api';

import { themeMatrix } from '../utils/themeMatrix';
import { 
  Sparkles, 
  Upload, 
  RefreshCw, 
  Loader2, 
  User, 
  Check, 
  ExternalLink, 
  Code, 
  Terminal, 
  Layers, 
  FileText,
  Eye,
  EyeOff,
  Download,
  Briefcase,
  GraduationCap,
  Wrench,
  Globe,
  Mail,
  Palette,
  Bookmark,
  Award,
  Trophy,
  Camera,
  Send,
  Copy
} from 'lucide-react';



/* --- DYNAMIC FRONTEND URL RESOLUTION UTILITY --- */
const getFullImageUrl = (url) => {
  if (!url) return null;
  // Bypass absolute URLs AND Base64 data strings AND frontend public assets
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:image') || url.startsWith('blob:')) {
    return url;
  }
  if (url.startsWith('/uploads') || url.startsWith('uploads')) {
    const rawBackendUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    const backendUrl = rawBackendUrl.replace(/\/api\/v1\/?$/, '').replace(/\/+$/, '');
    return `${backendUrl}${url.startsWith('/') ? url : '/' + url}`;
  }
  return url;
};

/* --- CANVAS CROPPER EXTRACTION HELPER --- */
const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  const sourceWidth = pixelCrop?.width || image.width;
  const sourceHeight = pixelCrop?.height || image.height;
  const sourceX = pixelCrop?.x || 0;
  const sourceY = pixelCrop?.y || 0;

  // Cap avatar dimensions to max 400x400 to prevent multi-megabyte database payloads
  const maxDim = 400;
  let targetWidth = sourceWidth;
  let targetHeight = sourceHeight;

  if (targetWidth > maxDim || targetHeight > maxDim) {
    if (targetWidth > targetHeight) {
      targetHeight = Math.round((targetHeight * maxDim) / targetWidth);
      targetWidth = maxDim;
    } else {
      targetWidth = Math.round((targetWidth * maxDim) / targetHeight);
      targetHeight = maxDim;
    }
  }

  canvas.width = targetWidth;
  canvas.height = targetHeight;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    targetWidth,
    targetHeight
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        canvas.toBlob((jpegBlob) => resolve(jpegBlob), 'image/jpeg', 0.85);
      }
    }, 'image/webp', 0.85);
  });
};

const getInitials = (name) => {
  if (!name) return "U"; // Fallback to "U" for Unknown/User
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/* --- UPSCALED AVATAR IMAGE WITH HOVER DROPZONE & ERROR FALLBACK --- */
const AvatarImage = ({ src, name, sizeClass = "w-32 h-32 md:w-40 md:h-40 border-4 border-current/20 shadow-xl", onSelectFile }) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const initials = getInitials(name);
  const resolvedUrl = getFullImageUrl(src);

  const avatarContent = (!resolvedUrl || hasError) ? (
    <div className={`${sizeClass} rounded-full bg-slate-900 text-white font-bold flex items-center justify-center border-4 border-current/20 shadow-xl text-lg tracking-wider shrink-0`}>
      {initials}
    </div>
  ) : (
    <img 
      key={resolvedUrl}
      src={resolvedUrl} 
      alt={name || "Candidate Avatar"} 
      onError={() => setHasError(true)}
      className={`${sizeClass} rounded-full object-cover border-4 border-current/20 shadow-xl shrink-0`}
    />
  );

  if (onSelectFile) {
    return (
      <label className="relative group cursor-pointer inline-block shrink-0" title="Click to upload & crop profile photo">
        <input 
          type="file" 
          accept="image/*" 
          onChange={onSelectFile} 
          className="hidden" 
        />
        {avatarContent}
        {/* Hover Dropzone Overlay */}
        <div className={`absolute inset-0 rounded-full bg-slate-900/70 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-xs font-bold tracking-wider text-center p-2 backdrop-blur-[2px]`}>
          <Camera className="w-6 h-6 mb-1" />
          <span>Change Photo</span>
        </div>
      </label>
    );
  }

  return avatarContent;
};

/* --- CERTIFICATIONS SUB-COMPONENT --- */
const CertificationsSection = ({ data }) => {
  const list = Array.isArray(data) ? data : [];
  if (!list.length) return null;

  return (
    <div className="pb-8 border-b border-current/15 space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-1.5">
        <Award className="w-3.5 h-3.5 text-amber-500" />
        <span>Certifications & Industry Credentials</span>
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((cert, idx) => {
          const certUrl = cert.link || cert.url || cert.credential_url || cert.credentialUrl;
          const certName = cert.name || cert.title || 'Certification';
          return (
            <div key={cert.id || idx} className="space-y-1 py-1">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold">
                  {certUrl ? (
                    <a
                      href={certUrl.startsWith('http') ? certUrl : `https://${certUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline inline-flex items-center gap-1"
                    >
                      <span>{certName}</span>
                      <ExternalLink className="w-3 h-3 opacity-75 inline" />
                    </a>
                  ) : (
                    <span className="text-current">{certName}</span>
                  )}
                </h4>
                <span className="text-[10px] font-mono opacity-60">{cert.issue_date || cert.date}</span>
              </div>
              <p className="text-xs opacity-75 font-medium">{cert.issuer || cert.organization}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* --- ACHIEVEMENTS SUB-COMPONENT --- */
const AchievementsSection = ({ data }) => {
  const list = Array.isArray(data) ? data : [];
  if (!list.length) return null;

  return (
    <div className="pb-8 border-b border-current/15 space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-1.5">
        <Trophy className="w-3.5 h-3.5 text-yellow-500" />
        <span>Key Honors & Notable Achievements</span>
      </h3>
      <div className="space-y-3">
        {list.map((ach, idx) => (
          <div key={ach.id || idx} className="flex items-start gap-2.5 text-xs">
            <span className="text-emerald-500 font-bold mt-0.5">•</span>
            <div className="space-y-0.5">
              <h4 className="font-bold opacity-95">{ach.title || (typeof ach === 'string' ? ach : '')}</h4>
              {ach.description && <p className="opacity-75 leading-relaxed">{ach.description}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* --- MASTER MAIN PORTFOLIO GENERATOR --- */
const PortfolioGenerator = () => {
  const { getToken } = useAuth();
  const [searchParams] = useSearchParams();
  const portfolioIdParam = searchParams.get('id');

  const [masterPayload, setMasterPayload] = useState({
    theme: {
      layout: 'editorial',
      palette: 'slate',
      fontFamily: 'sans',
      heroStyle: 'split-avatar'
    },
    data: {
      personal_info: {},
      experiences: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
      achievements: []
    }
  });
  const [selectedThemeId, setSelectedThemeId] = useState('tokyo-minimal');
  const [portfolioTitle, setPortfolioTitle] = useState("Tokyo Minimalist Suite");
  const [currentPortfolioId, setCurrentPortfolioId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isSaved, setIsSaved] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isSendingContact, setIsSendingContact] = useState(false);
  const [contactFeedback, setContactFeedback] = useState(null);
  const [copiedContactEmail, setCopiedContactEmail] = useState(false);

  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [savingCrop, setSavingCrop] = useState(false);

  const fileInputRef = useRef(null);
  const currentTheme = themeMatrix.find(t => t.id === selectedThemeId) || themeMatrix[0];

  /* OBJECTIVE 2: Connect Portfolio Generator to Live PostgreSQL Profile Data & Saved Portfolios */
  useEffect(() => {
    const fetchLivePortfolioData = async () => {
      try {
        const headers = await getAuthHeaders(getToken);

        if (portfolioIdParam) {
          try {
            const portRes = await api.get(`/portfolios/${portfolioIdParam}`, headers);
            if (portRes.data) {
              setCurrentPortfolioId(portRes.data.id);
              setPortfolioTitle(portRes.data.title || "Untitled Portfolio");
              if (portRes.data.theme_config) {
                const savedId = portRes.data.theme_config.themeId || portRes.data.theme_config.selectedThemeId || portRes.data.theme_config.theme?.id;
                if (savedId && themeMatrix.some(t => t.id === savedId)) {
                  setSelectedThemeId(savedId);
                }
              }
              if (portRes.data.content && Object.keys(portRes.data.content).length > 0) {
                setMasterPayload(prev => ({
                  ...prev,
                  data: portRes.data.content
                }));
                return;
              }
            }
          } catch (e) {
            console.warn("Could not load portfolio by ID, falling back to profile:", e);
          }
        }

        const response = await api.get(`/profile?t=${Date.now()}`, headers);
        if (response.data && response.data.parsed_data) {
          const parsed = response.data.parsed_data;
          const personalInfo = parsed.personal_info || {};
          if (!personalInfo.summary && parsed.summary) {
            personalInfo.summary = parsed.summary;
          }
          setMasterPayload((prev) => ({
            ...prev,
            data: {
              personal_info: personalInfo,
              summary: parsed.summary || personalInfo.summary || '',
              experiences: parsed.experiences || parsed.experience || parsed.work_experience || [],
              education: parsed.education || [],
              skills: parsed.skills || [],
              projects: parsed.projects || [],
              certifications: (parsed.certifications || []).map(c => {
                const link = c.link || c.url || c.credential_url || c.credentialUrl || '';
                return {
                  ...c,
                  name: c.name || c.title || 'Certification',
                  title: c.name || c.title || 'Certification',
                  issuer: c.issuer || c.organization || '',
                  link,
                  url: link,
                  credential_url: link,
                  credentialUrl: link,
                };
              }),
              achievements: parsed.achievements || [],
              leadership: parsed.leadership || parsed.leadership_activities || [],
              additionalInfo: parsed.additional_info || parsed.additionalInfo || [],
            }
          }));
        }
      } catch (err) {
        console.error('Error fetching live portfolio profile data:', err);
      }
    };
    fetchLivePortfolioData();
  }, [portfolioIdParam, getToken]);

  // Escape key and body scroll lock for crop modal
  useEffect(() => {
    if (!isCropModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsCropModalOpen(false);
        setImageSrc(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isCropModalOpen]);

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleSelectFileToCrop = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      setImageSrc(reader.result);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setIsCropModalOpen(true);
    });
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveCroppedAvatar = async () => {
    if (!imageSrc) return;
    setSavingCrop(true);
    setMessage({ type: '', text: '' });

    try {
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
      const formData = new FormData();
      formData.append('file', croppedBlob, 'avatar_cropped.webp');

      const authHeaders = await getAuthHeaders(getToken);
      const response = await api.post('/portfolios/upload-photo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(authHeaders.headers || {}),
        },
      });

      const uploadedUrl = response.data?.photo_url || response.data?.photoUrl;

      if (uploadedUrl) {
        setMasterPayload((prev) => ({
          ...prev,
          data: {
            ...(prev.data || {}),
            personal_info: {
              ...((prev.data && prev.data.personal_info) || {}),
              photo_url: uploadedUrl,
              photoUrl: uploadedUrl,
            }
          }
        }));
        setIsCropModalOpen(false);
        setImageSrc(null);
        setMessage({ type: 'success', text: 'Profile picture updated successfully!' });
      }
    } catch (err) {
      console.error('Crop avatar upload error:', err);
      setMessage({ type: 'error', text: 'Failed to save cropped avatar.' });
    } finally {
      setSavingCrop(false);
    }
  };

  const fetchGeneratePortfolio = () => {
    setIsGenerating(true);
    setMessage({ type: '', text: '' });
    try {
      const randomTheme = themeMatrix[Math.floor(Math.random() * themeMatrix.length)];
      setSelectedThemeId(randomTheme.id);
      setMessage({ 
        type: 'success', 
        text: `Switched Vibe to "${randomTheme.name}" theme preset (${themeMatrix.length} Themes Available)` 
      });
    } catch (err) {
      console.error('Error selecting random vibe theme:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveTheme = async () => {
    setSavingTheme(true);
    setMessage({ type: '', text: '' });
    try {
      const headers = await getAuthHeaders(getToken);
      // 1. Sync theme to profile
      await api.post('/portfolios/save-theme', {
        theme: currentTheme
      }, headers).catch(() => null);

      // 2. Save/Update record in /portfolios DB
      const response = await api.post('/portfolios', {
        id: currentPortfolioId || undefined,
        title: portfolioTitle || "Untitled Portfolio",
        theme_config: {
          themeId: selectedThemeId,
          theme: currentTheme
        },
        content: masterPayload.data
      }, headers);

      if (response.data && response.data.id) {
        setCurrentPortfolioId(response.data.id);
        setIsSaved(true);
        setMessage({ type: 'success', text: `Portfolio "${portfolioTitle || 'Untitled Portfolio'}" saved successfully!` });
        setTimeout(() => {
          setIsSaved(false);
        }, 3000);
      }
    } catch (err) {
      console.error('Error saving portfolio:', err);
      setMessage({ type: 'error', text: 'Failed to save portfolio configuration.' });
    } finally {
      setSavingTheme(false);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    const data = masterPayload.data || {};
    const personal = data.personal_info || {};
    const targetEmail = (personal.email || '').trim();

    if (!targetEmail) {
      setContactFeedback({ type: 'error', text: 'No recipient email address is configured for this portfolio.' });
      return;
    }

    const name = contactForm.name.trim();
    const email = contactForm.email.trim();
    const message = contactForm.message.trim();

    setIsSendingContact(true);
    setContactFeedback({ type: 'info', text: 'Sending your message...' });

    try {
      // 1. Direct AJAX Delivery via FormSubmit
      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: name || 'Portfolio Visitor',
          email: email,
          message: message,
          _subject: `New Portfolio Message from ${name || email}`,
          _template: 'table',
          _captcha: 'false'
        })
      });

      const resData = await response.json().catch(() => ({}));

      if (response.ok && (resData.success === 'true' || resData.success === true || resData.message)) {
        setContactFeedback({
          type: 'success',
          text: `Message sent successfully to ${targetEmail}! You can expect a response soon.`
        });
        setContactForm({ name: '', email: '', message: '' });
      } else {
        // Fallback: Open Gmail Web Compose
        const subject = encodeURIComponent(`Portfolio Inquiry from ${name || 'Visitor'}`);
        const body = encodeURIComponent(`Hello,\n\n${message}\n\n---\nSender Name: ${name}\nSender Email: ${email}`);
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${targetEmail}&su=${subject}&body=${body}`;
        window.open(gmailUrl, '_blank');
        setContactFeedback({
          type: 'success',
          text: `Opened Gmail Web composer with your message for ${targetEmail}.`
        });
      }
    } catch (err) {
      console.warn('FormSubmit network error, opening Gmail fallback:', err);
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name || 'Visitor'}`);
      const body = encodeURIComponent(`Hello,\n\n${message}\n\n---\nSender Name: ${name}\nSender Email: ${email}`);
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${targetEmail}&su=${subject}&body=${body}`;
      window.open(gmailUrl, '_blank');
      setContactFeedback({
        type: 'info',
        text: `Opened Gmail Web composer in a new tab for ${targetEmail}.`
      });
    } finally {
      setIsSendingContact(false);
    }
  };

  const handleCopyContactEmail = (e) => {
    e.preventDefault();
    const data = masterPayload.data || {};
    const personal = data.personal_info || {};
    if (!personal.email) return;

    navigator.clipboard.writeText(personal.email);
    setCopiedContactEmail(true);
    setTimeout(() => setCopiedContactEmail(false), 2500);
  };

  const handleExport = () => {
    const data = masterPayload.data || {};
    const personal = data.personal_info || {};
    const summary = data.summary || personal.summary || '';
    const experiences = data.experiences || [];
    const projects = data.projects || [];
    const skills = data.skills || [];
    const certifications = data.certifications || [];
    const achievements = data.achievements || [];
    const leadership = data.leadership || data.leadership_activities || [];
    const additionalInfo = data.additionalInfo || data.additional_info || [];

    const rawPhotoUrl = personal.photo_url || personal.photoUrl || '';
    const photoUrl = getFullImageUrl(rawPhotoUrl);
    const name = personal.full_name || 'Developer';
    const initials = name.trim().split(/\s+/).filter(Boolean).map(p => p[0]).join('').slice(0, 2).toUpperCase() || 'D';

    const avatarHtml = photoUrl ? `
      <img src="${photoUrl}" alt="${name}" class="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover border-4 border-current/20 shadow-xl shrink-0" onError="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
      <div class="w-32 h-32 md:w-40 md:h-40 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center border-4 border-current/20 text-lg tracking-wider shrink-0 shadow-xl" style="display: none;">${initials}</div>
    ` : `
      <div class="w-32 h-32 md:w-40 md:h-40 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center border-4 border-current/20 text-lg tracking-wider shrink-0 shadow-xl">${initials}</div>
    `;

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${name} - Developer Portfolio</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="${currentTheme.appBackground} ${currentTheme.typography} p-6 sm:p-12 min-h-screen">
  <div class="max-w-5xl mx-auto space-y-12">
    
    <!-- Hero Section -->
    <div class="py-12 sm:py-16 border-b border-current/15 flex flex-col sm:flex-row items-start justify-between gap-8">
      <div class="space-y-3 flex-1 order-2 sm:order-1">
        ${name !== 'Developer' ? `<h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">${name}</h1>` : ''}
        ${personal.title ? `<p class="text-sm font-semibold uppercase tracking-widest opacity-80 mt-1">${personal.title}</p>` : ''}
        ${summary ? `<p class="text-xs opacity-85 leading-relaxed pt-3 max-w-2xl">${summary}</p>` : ''}
        <div class="flex flex-wrap items-center gap-4 text-xs opacity-75 pt-2">
          ${personal.email ? `<span>${personal.email}</span>` : ''}
          ${personal.location ? `<span>• ${personal.location}</span>` : ''}
          ${personal.github_url || personal.github ? `<a href="${(personal.github_url || personal.github).startsWith('http') ? (personal.github_url || personal.github) : 'https://' + (personal.github_url || personal.github)}" target="_blank" rel="noopener noreferrer" class="font-semibold underline">GitHub ↗</a>` : ''}
          ${personal.linkedin_url || personal.linkedin ? `<a href="${(personal.linkedin_url || personal.linkedin).startsWith('http') ? (personal.linkedin_url || personal.linkedin) : 'https://' + (personal.linkedin_url || personal.linkedin)}" target="_blank" rel="noopener noreferrer" class="font-semibold underline">LinkedIn ↗</a>` : ''}
        </div>
      </div>
      <div class="order-1 sm:order-2 self-center sm:self-start mb-6 sm:mb-0">
        ${avatarHtml}
      </div>
    </div>

    <!-- Skills Matrix -->
    ${skills && skills.length > 0 && skills.flatMap(s => (Array.isArray(s.items) ? s.items : (typeof s === 'string' ? [s] : []))).length > 0 ? `
    <div class="pb-8 border-b border-current/15 space-y-4">
      <h3 class="text-xs font-bold uppercase tracking-widest opacity-70">Core Technical Skills</h3>
      <div class="flex gap-2 flex-wrap">
        ${skills.flatMap(s => (Array.isArray(s.items) ? s.items : (typeof s === 'string' ? [s] : []))).map(skill => `<span class="${currentTheme.accentChip}">${skill}</span>`).join('')}
      </div>
    </div>
    ` : ''}

    <!-- Experience Timeline -->
    ${experiences && experiences.length > 0 ? `
    <div class="pb-8 border-b border-current/15 space-y-6">
      <h3 class="text-xs font-bold uppercase tracking-widest opacity-70">Professional Experience</h3>
      <div class="space-y-6">
        ${experiences.map(exp => {
          const descStr = Array.isArray(exp.description) ? exp.description.join(' ') : (exp.description || '');
          return `
          <div class="space-y-1.5 border-l-2 border-current/20 pl-4 ml-1">
            <div class="flex justify-between items-center text-xs font-bold">
              <span>${exp.role || exp.position || 'Role'} — <span class="opacity-75">${exp.company || exp.organization || ''}</span></span>
              <span class="text-[10px] opacity-60 font-mono">${exp.start_date || exp.startDate || ''} - ${exp.end_date || exp.endDate || 'Present'}</span>
            </div>
            <p class="text-xs opacity-80 leading-relaxed">${descStr}</p>
          </div>
        `}).join('')}
      </div>
    </div>
    ` : ''}

    <!-- Projects Grid -->
    ${projects && projects.length > 0 ? `
    <div class="space-y-6 pb-8 border-b border-current/15">
      <h3 class="text-xs font-bold uppercase tracking-widest opacity-70">Selected Engineering Case Studies</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${projects.map(proj => {
          const ghUrl = proj.githubUrl || proj.repo_url || proj.github;
          const demoUrl = proj.liveUrl || proj.live_url || proj.link || proj.demo_url;
          return `
          <div class="${currentTheme.cardStyle} flex flex-col h-full">
            <div class="flex-grow space-y-2">
              <h4 class="font-bold text-sm">${proj.title || proj.name || 'Project'}</h4>
              <div class="flex gap-1.5 flex-wrap">
                ${(proj.technologies || proj.tech_stack || proj.techStack || []).map(t => `<span class="${currentTheme.accentChip}">${t}</span>`).join('')}
              </div>
              <p class="text-xs opacity-85 leading-relaxed">${proj.case_study || proj.description || ''}</p>
            </div>
            ${(ghUrl || demoUrl) ? `
            <div class="mt-auto pt-4 border-t border-current/10 flex items-center gap-3 text-xs">
              ${ghUrl ? `<a href="${ghUrl.startsWith('http') ? ghUrl : 'https://' + ghUrl}" target="_blank" rel="noopener noreferrer" class="font-bold underline text-xs hover:opacity-80">Code / GitHub ↗</a>` : ''}
              ${ghUrl && demoUrl ? `<span class="opacity-40">•</span>` : ''}
              ${demoUrl ? `<a href="${demoUrl.startsWith('http') ? demoUrl : 'https://' + demoUrl}" target="_blank" rel="noopener noreferrer" class="font-bold underline text-xs hover:opacity-80">Live Demo ↗</a>` : ''}
            </div>` : ''}
          </div>
        `}).join('')}
      </div>
    </div>
    ` : ''}

    <!-- Leadership & Activities -->
    ${leadership && leadership.length > 0 ? `
    <div class="pb-8 border-b border-current/15 space-y-6">
      <h3 class="text-xs font-bold uppercase tracking-widest opacity-70">Leadership & Activities</h3>
      <div class="space-y-4">
        ${leadership.map(item => `
          <div class="space-y-1 border-l-2 border-current/20 pl-4 ml-1">
            <div class="flex justify-between items-center text-xs font-bold">
              <span>${item.role || item.title || 'Leader'} — <span class="opacity-75">${item.organization || item.company || ''}</span></span>
              <span class="text-[10px] opacity-60 font-mono">${item.start_date || item.startDate || ''} ${item.end_date || item.endDate ? `- ${item.end_date || item.endDate}` : ''}</span>
            </div>
            ${item.description ? `<p class="text-xs opacity-80 leading-relaxed">${item.description}</p>` : ''}
          </div>
        `).join('')}
      </div>
    </div>
    ` : ''}

    <!-- Certifications Section -->
    ${certifications && certifications.length > 0 ? `
    <div class="pb-8 border-b border-current/15 space-y-4">
      <h3 class="text-xs font-bold uppercase tracking-widest opacity-70">Certifications & Industry Credentials</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${certifications.map(cert => {
          const certUrl = cert.link || cert.url || cert.credential_url || cert.credentialUrl;
          const certName = cert.name || cert.title || 'Certification';
          const certLinkHtml = certUrl 
            ? `<a href="${certUrl.startsWith('http') ? certUrl : 'https://' + certUrl}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:underline">${certName} ↗</a>` 
            : certName;
          return `
          <div class="space-y-1 py-1">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold">${certLinkHtml}</h4>
              <span class="text-[10px] font-mono opacity-60">${cert.issue_date || cert.date || ''}</span>
            </div>
            <p class="text-xs opacity-75 font-medium">${cert.issuer || cert.organization || ''}</p>
          </div>
        `}).join('')}
      </div>
    </div>
    ` : ''}

    <!-- Achievements Section -->
    ${achievements && achievements.length > 0 ? `
    <div class="pb-8 border-b border-current/15 space-y-4">
      <h3 class="text-xs font-bold uppercase tracking-widest opacity-70">Key Honors & Notable Achievements</h3>
      <div class="space-y-3">
        ${achievements.map(ach => `
          <div class="flex items-start gap-2.5 text-xs">
            <span class="text-emerald-500 font-bold font-mono mt-0.5">•</span>
            <div class="space-y-0.5">
              <h4 class="font-bold opacity-95">${ach.title || (typeof ach === 'string' ? ach : '')}</h4>
              ${ach.description ? `<p class="opacity-75 leading-relaxed">${ach.description}</p>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
    ` : ''}

    <!-- Additional Information -->
    ${additionalInfo && additionalInfo.length > 0 ? `
    <div class="pb-8 border-b border-current/15 space-y-4">
      <h3 class="text-xs font-bold uppercase tracking-widest opacity-70">Additional Information</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${additionalInfo.map(info => `
          <div class="space-y-1">
            <h4 class="text-xs font-bold">${typeof info === 'string' ? 'Details' : (info.category || info.label || 'Category')}</h4>
            <p class="text-xs opacity-80 leading-relaxed">${typeof info === 'string' ? info : (info.details || info.value || info.description || '')}</p>
          </div>
        `).join('')}
      </div>
    </div>
    ` : ''}

    <!-- Contact Me Section -->
    <div class="pb-12 space-y-6">
      <div class="space-y-1.5">
        <h3 class="text-xs font-bold uppercase tracking-widest opacity-70">Get In Touch</h3>
        <p class="text-xs opacity-75 leading-relaxed">
          Currently open for new opportunities, collaborations, and engineering roles. Send me a message and I'll get back to you!
        </p>
      </div>

      <div class="${currentTheme.cardStyle} max-w-xl">
        <form onsubmit="event.preventDefault(); const n=(this.name.value||'').trim(); const e=(this.email.value||'').trim(); const m=(this.message.value||'').trim(); const sub=encodeURIComponent('Portfolio Inquiry from ' + (n || 'Visitor')); const body=encodeURIComponent('Hello,\\n\\n' + m + '\\n\\n---\\nSender Name: ' + n + '\\nSender Email: ' + e); const dest='${personal.email || ''}'; if (!dest) { alert('No recipient email configured.'); return; } window.location.href='mailto:' + dest + '?subject=' + sub + '&body=' + body;" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div class="space-y-1">
              <label class="text-[11px] font-bold opacity-80 block">Your Name</label>
              <input type="text" name="name" required placeholder="e.g. Alex Morgan" class="w-full bg-black/5 border border-current/20 rounded-md px-3 py-2 text-xs text-current outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:opacity-50" />
            </div>
            <div class="space-y-1">
              <label class="text-[11px] font-bold opacity-80 block">Your Email</label>
              <input type="email" name="email" required placeholder="alex@company.com" class="w-full bg-black/5 border border-current/20 rounded-md px-3 py-2 text-xs text-current outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:opacity-50" />
            </div>
          </div>

          <div class="space-y-1">
            <label class="text-[11px] font-bold opacity-80 block">Message</label>
            <textarea name="message" rows="4" required placeholder="Hi! I came across your portfolio and would love to discuss..." class="w-full bg-black/5 border border-current/20 rounded-md px-3 py-2 text-xs text-current outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-y placeholder:opacity-50"></textarea>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button type="submit" class="${currentTheme.accentChip} font-bold px-4 py-2 text-xs rounded-md cursor-pointer shadow-sm hover:opacity-90">
              Send Message
            </button>
            ${personal.email ? `<a href="mailto:${personal.email}" class="text-xs font-semibold opacity-75 hover:opacity-100 hover:underline">Or email directly: ${personal.email}</a>` : ''}
          </div>
        </form>
      </div>
    </div>

  </div>
</body>
</html>`;

    const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
    const htmlUrl = URL.createObjectURL(htmlBlob);
    const htmlLink = document.createElement('a');
    htmlLink.href = htmlUrl;
    htmlLink.download = 'My_Portfolio.html';
    document.body.appendChild(htmlLink);
    htmlLink.click();
    document.body.removeChild(htmlLink);
    URL.revokeObjectURL(htmlUrl);

    setMessage({ type: 'success', text: `Exported My_Portfolio.html (${currentTheme.name}) successfully!` });
  };

  const data = masterPayload.data || {};
  const personal = data.personal_info || {};
  const summary = data.summary || personal.summary || '';
  const experiences = data.experiences || [];
  const projects = data.projects || [];
  const skills = data.skills || [];
  const certifications = data.certifications || [];
  const achievements = data.achievements || [];
  const leadership = data.leadership || data.leadership_activities || [];
  const additionalInfo = data.additionalInfo || data.additional_info || [];

  return (
    <div className={`space-y-6 bg-slate-50 min-h-[calc(100vh-80px)] ${isPreviewMode ? 'p-0 sm:p-4' : 'p-6'}`}>
      {/* Exit Live Preview Overlay */}
      {isPreviewMode && (
        <button
          type="button"
          onClick={() => setIsPreviewMode(false)}
          className="fixed top-4 right-4 z-50 bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 shadow-xl cursor-pointer"
        >
          <EyeOff className="w-4 h-4 text-rose-400" />
          <span>Exit Live Preview</span>
        </button>
      )}

      {/* Control Panel (2-Row Flexbox Layout) */}
      {!isPreviewMode && (
        <div className="flex flex-col gap-4 p-4 border border-zinc-200 bg-white rounded-lg shadow-sm">
          
          {/* Top Row (Identity & Naming) */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 w-full max-w-full overflow-hidden">
            
            {/* Left side: Avatar + Title/Subtitle */}
            <div className="flex items-center gap-3">
              <AvatarImage 
                src={personal.photo_url} 
                name={personal.full_name} 
                sizeClass="w-12 h-12 shrink-0" 
                onSelectFile={handleSelectFileToCrop}
              />
              <div className="min-w-0">
                <h2 className="text-zinc-900 font-bold text-sm sm:text-base flex flex-wrap items-center gap-2">
                  <span>Tailwind Theme Matrix</span>
                  <span className="bg-zinc-100 text-zinc-700 text-xs px-2 py-0.5 rounded border border-zinc-200 font-mono font-medium">
                    {currentTheme.name} ({themeMatrix.length} Themes)
                  </span>
                </h2>
                <p className="text-zinc-500 text-xs mt-0.5">
                  Click avatar or upload custom profile photo
                </p>
              </div>
            </div>

            {/* Right side: Portfolio Title Input + Primary "Save Portfolio" Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
              <input
                type="text"
                value={portfolioTitle}
                onChange={(e) => setPortfolioTitle(e.target.value)}
                placeholder="e.g. Dark Mode Vercel Clone"
                className="bg-zinc-50 border border-zinc-200 focus:bg-white focus:border-zinc-900 rounded-md px-3 h-10 text-xs font-semibold text-zinc-900 outline-none transition-colors w-full md:w-64"
              />
              <button
                type="button"
                onClick={handleSaveTheme}
                disabled={savingTheme || isSaved}
                className={`h-10 px-4 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors w-full sm:w-auto shrink-0 ${
                  isSaved 
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300' 
                    : 'bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-900 disabled:opacity-50 shadow-sm'
                }`}
                title="Save portfolio configuration to database"
              >
                {savingTheme ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isSaved ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5 text-zinc-300" />
                )}
                <span>{!isSaved ? "Save Portfolio" : "✓ Saved"}</span>
              </button>
            </div>

          </div>

          <input 
            type="file" 
            ref={fileInputRef}
            accept="image/*"
            onChange={handleSelectFileToCrop}
            className="hidden" 
          />

          {/* Bottom Row (Toolbar & Actions in Strict Order) */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 p-2.5 bg-zinc-50 rounded-md border border-zinc-200 w-full max-w-full overflow-hidden">
            
            {/* 1. Theme Dropdown (Select) */}
            <div className="flex items-center gap-1.5 w-full sm:w-auto">
              <Palette className="w-4 h-4 text-zinc-600 shrink-0" />
              <select
                value={selectedThemeId}
                onChange={(e) => setSelectedThemeId(e.target.value)}
                className="bg-white text-zinc-900 text-xs rounded-md border border-zinc-200 h-9 px-2.5 outline-none font-semibold cursor-pointer w-full sm:max-w-[200px]"
              >
                {themeMatrix.map((t) => (
                  <option key={t.id} value={t.id}>🎨 {t.name}</option>
                ))}
              </select>
            </div>

            {/* 2. "Random Vibe" button */}
            <button
              type="button"
              onClick={fetchGeneratePortfolio}
              disabled={isGenerating}
              className="bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-200 h-9 px-3.5 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors flex-1 sm:flex-initial"
            >
              {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-500" />}
              <span>Random Vibe</span>
            </button>

            {/* 3. "Avatar" (Upload) button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-200 h-9 px-3 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors flex-1 sm:flex-initial"
            >
              <Upload className="w-3.5 h-3.5 text-zinc-500" />
              <span>Avatar</span>
            </button>

            {/* 4. "Preview" button */}
            <button
              type="button"
              onClick={() => setIsPreviewMode(true)}
              className="bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-200 h-9 px-3.5 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors flex-1 sm:flex-initial"
            >
              <Eye className="w-3.5 h-3.5 text-zinc-600" />
              <span>Preview</span>
            </button>

            {/* 5. "Export HTML" button (Distinct bg-zinc-900) */}
            <button
              type="button"
              onClick={handleExport}
              className="bg-zinc-900 hover:bg-zinc-800 text-white border border-slate-900 h-9 px-3.5 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer shadow-sm w-full sm:w-auto sm:ml-auto transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export HTML</span>
            </button>

          </div>

        </div>
      )}

      {/* Notification Toast */}
      {!isPreviewMode && message.text && (
        <div className={`p-3 rounded text-xs font-medium border flex items-center gap-2 ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          {message.type === 'success' ? <Check className="w-4 h-4 text-emerald-600" /> : null}
          <span>{message.text}</span>
        </div>
      )}

      {/* CROP MODAL OVERLAY */}
      {isCropModalOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsCropModalOpen(false);
              setImageSrc(null);
            }
          }}
        >
          <div 
            role="dialog"
            aria-modal="true"
            aria-labelledby="crop-modal-title"
            className="bg-white border border-gray-200 rounded-lg shadow-2xl max-w-lg w-full p-6 space-y-5 text-slate-900 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex justify-between items-center border-b border-gray-200 pb-3">
              <h3 id="crop-modal-title" className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Camera className="w-4 h-4 text-slate-700" />
                <span>Crop Profile Avatar</span>
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setIsCropModalOpen(false);
                  setImageSrc(null);
                }} 
                aria-label="Close Crop Modal"
                className="text-slate-400 hover:text-slate-600 text-xs font-mono font-bold p-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="relative w-full h-72 bg-slate-900 rounded-md overflow-hidden shadow-inner">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 flex justify-between">
                <span>Zoom Level</span>
                <span className="font-mono text-slate-500">{zoom.toFixed(1)}x</span>
              </label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  setIsCropModalOpen(false);
                  setImageSrc(null);
                }}
                className="bg-white hover:bg-slate-50 text-slate-700 border border-gray-300 px-4 py-2 rounded text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveCroppedAvatar}
                disabled={savingCrop}
                className="bg-slate-900 hover:bg-slate-800 text-white border border-slate-900 px-4 py-2 rounded text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
              >
                {savingCrop ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5 text-emerald-400" />}
                <span>Save Avatar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DYNAMIC TAILWIND MATRIX RENDER SHELL */}
      <div className="w-full max-w-full overflow-hidden border border-slate-200 rounded-lg relative min-h-0 min-w-0 shadow-sm bg-white mt-6">
        <div className="w-full max-h-[60vh] lg:max-h-none overflow-y-auto overflow-x-auto p-1 sm:p-2">
          <div className={`p-4 sm:p-12 transition-all duration-300 rounded-md min-h-[500px] w-full max-w-full ${currentTheme.appBackground} ${currentTheme.typography}`}>
            <div className="max-w-5xl mx-auto space-y-12">
          
          {/* 1. Hero Section */}
          <div className="py-12 sm:py-16 border-b border-current/15 flex flex-col sm:flex-row items-start justify-between gap-8">
            <div className="space-y-3 flex-1 order-2 sm:order-1">
              {personal.full_name && <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">{personal.full_name}</h1>}
              {personal.title && <p className="text-sm font-semibold uppercase tracking-widest opacity-80 mt-1">{personal.title}</p>}
              {summary && <p className="text-xs opacity-85 leading-relaxed pt-3 max-w-2xl">{summary}</p>}
              <div className="flex flex-wrap items-center gap-4 text-xs opacity-75 pt-2">
                {personal.email && <span>{personal.email}</span>}
                {personal.location && <span>• {personal.location}</span>}
                {(personal.github_url || personal.github) && (
                  <a
                    href={(personal.github_url || personal.github).startsWith('http') ? (personal.github_url || personal.github) : `https://${personal.github_url || personal.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold hover:opacity-80 underline"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3 opacity-75 inline" />
                  </a>
                )}
                {(personal.linkedin_url || personal.linkedin) && (
                  <a
                    href={(personal.linkedin_url || personal.linkedin).startsWith('http') ? (personal.linkedin_url || personal.linkedin) : `https://${personal.linkedin_url || personal.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold hover:opacity-80 underline"
                  >
                    <span>LinkedIn</span>
                    <ExternalLink className="w-3 h-3 opacity-75 inline" />
                  </a>
                )}
              </div>
            </div>
            <div className="order-1 sm:order-2 self-center sm:self-start mb-6 sm:mb-0">
              <AvatarImage 
                src={personal.photo_url} 
                name={personal.full_name} 
                sizeClass="w-32 h-32 md:w-40 md:h-40 border-4 border-current/20 shadow-xl" 
                onSelectFile={handleSelectFileToCrop}
              />
            </div>
          </div>

          {/* 2. Skills Matrix */}
          {skills && skills.length > 0 && skills.flatMap((s) => (Array.isArray(s.items) ? s.items : (typeof s === 'string' ? [s] : []))).length > 0 && (
            <div className="pb-8 border-b border-current/15 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                <span>Core Skills & Technical Competencies</span>
              </h3>
              <div className="flex gap-2 flex-wrap">
                {skills.flatMap((s) => (Array.isArray(s.items) ? s.items : (typeof s === 'string' ? [s] : []))).map((skill, i) => (
                  <span key={i} className={currentTheme.accentChip}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 3. Work Experience */}
          {experiences && experiences.length > 0 && (
            <div className="pb-8 border-b border-current/15 space-y-6">
              <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                <span>Professional Experience</span>
              </h3>
              <div className="space-y-6">
                {experiences.map((exp, idx) => (
                  <div key={idx} className="space-y-1.5 border-l-2 border-current/20 pl-4 ml-1">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>{exp.role || exp.position || 'Role'} — <span className="opacity-75">{exp.company || exp.organization || ''}</span></span>
                      <span className="text-[10px] opacity-60 font-mono">{exp.start_date || exp.startDate || ''} - {exp.end_date || exp.endDate || 'Present'}</span>
                    </div>
                    <p className="text-xs opacity-80 leading-relaxed">
                      {Array.isArray(exp.description) ? exp.description.join(' ') : exp.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Projects Section */}
          {projects && projects.length > 0 && (
            <div className="pb-8 border-b border-current/15 space-y-6">
              <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5" />
                <span>Selected Engineering Case Studies</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {projects.map((proj, idx) => {
                  const ghUrl = proj.githubUrl || proj.repo_url || proj.github;
                  const demoUrl = proj.liveUrl || proj.live_url || proj.link || proj.demo_url;
                  return (
                    <div key={idx} className={`${currentTheme.cardStyle} flex flex-col h-full`}>
                      <div className="flex-grow space-y-2">
                        <h4 className="font-bold text-sm">{proj.title || proj.name || 'Project'}</h4>
                        <div className="flex gap-1.5 flex-wrap">
                          {(proj.technologies || proj.tech_stack || proj.techStack || []).map((t, i) => (
                            <span key={i} className={currentTheme.accentChip}>{t}</span>
                          ))}
                        </div>
                        <p className="text-xs opacity-85 leading-relaxed">{proj.case_study || proj.description}</p>
                      </div>

                      {(ghUrl || demoUrl) && (
                        <div className="mt-auto pt-4 border-t border-current/10 flex items-center gap-3 text-xs">
                          {ghUrl && (
                            <a
                              href={ghUrl.startsWith('http') ? ghUrl : `https://${ghUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-xs hover:opacity-80 underline"
                            >
                              <Code className="w-3 h-3" />
                              <span>Code / GitHub</span>
                            </a>
                          )}
                          {ghUrl && demoUrl && <span className="opacity-40">•</span>}
                          {demoUrl && (
                            <a
                              href={demoUrl.startsWith('http') ? demoUrl : `https://${demoUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-xs hover:opacity-80 underline"
                            >
                              <ExternalLink className="w-3 h-3 text-current opacity-80" />
                              <span>Live Demo</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Leadership & Activities */}
          {leadership && leadership.length > 0 && (
            <div className="pb-8 border-b border-current/15 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>Leadership & Activities</span>
              </h3>
              <div className="space-y-4">
                {leadership.map((item, idx) => (
                  <div key={idx} className="space-y-1 border-l-2 border-current/20 pl-4 ml-1">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>{item.role || item.title || 'Leader'} — <span className="opacity-75">{item.organization || item.company || ''}</span></span>
                      <span className="text-[10px] opacity-60 font-mono">{item.start_date || item.startDate || ''} {item.end_date || item.endDate ? `- ${item.end_date || item.endDate}` : ''}</span>
                    </div>
                    {item.description && <p className="text-xs opacity-80 leading-relaxed">{item.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. Certifications Section */}
          {certifications && certifications.length > 0 && (
            <CertificationsSection data={certifications} />
          )}

          {/* 7. Achievements Section */}
          {achievements && achievements.length > 0 && (
            <AchievementsSection data={achievements} />
          )}

          {/* 8. Additional Information */}
          {additionalInfo && additionalInfo.length > 0 && (
            <div className="pb-8 border-b border-current/15 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>Additional Information</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {additionalInfo.map((info, idx) => (
                  <div key={idx} className="space-y-1">
                    <h4 className="text-xs font-bold">{typeof info === 'string' ? 'Details' : (info.category || info.label || 'Category')}</h4>
                    <p className="text-xs opacity-80 leading-relaxed">{typeof info === 'string' ? info : (info.details || info.value || info.description || '')}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. Contact Me Section */}
          <div className="pb-12 space-y-6">
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-500" />
                <span>Get In Touch</span>
              </h3>
              <p className="text-xs opacity-75 leading-relaxed">
                Currently open for new opportunities, collaborations, and engineering roles. Send me a message and I'll get back to you!
              </p>
            </div>

            <div className={`${currentTheme.cardStyle} max-w-xl`}>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                {contactFeedback && (
                  <div className={`p-3 rounded-md text-xs font-medium flex items-start gap-2.5 ${
                    contactFeedback.type === 'success' 
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' 
                      : contactFeedback.type === 'error'
                      ? 'bg-rose-50 border border-rose-200 text-rose-800'
                      : 'bg-blue-50 border border-blue-200 text-blue-800'
                  }`}>
                    {contactFeedback.type === 'success' ? (
                      <Check className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                    ) : contactFeedback.type === 'error' ? (
                      <Mail className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                    ) : (
                      <Loader2 className="w-4 h-4 shrink-0 text-blue-600 animate-spin mt-0.5" />
                    )}
                    <span className="leading-relaxed">{contactFeedback.text}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold opacity-80 block">Your Name</label>
                    <input 
                      type="text" 
                      name="name" 
                      value={contactForm.name}
                      onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                      required 
                      placeholder="e.g. Alex Morgan"
                      className="w-full bg-black/5 dark:bg-white/5 border border-current/20 rounded-md px-3 py-2 text-xs text-current outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:opacity-50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold opacity-80 block">Your Email</label>
                    <input 
                      type="email" 
                      name="email" 
                      value={contactForm.email}
                      onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                      required 
                      placeholder="alex@company.com"
                      className="w-full bg-black/5 dark:bg-white/5 border border-current/20 rounded-md px-3 py-2 text-xs text-current outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:opacity-50"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold opacity-80 block">Message</label>
                  <textarea 
                    name="message" 
                    value={contactForm.message}
                    onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                    rows={4} 
                    required 
                    placeholder="Hi! I came across your portfolio and would love to discuss..."
                    className="w-full bg-black/5 dark:bg-white/5 border border-current/20 rounded-md px-3 py-2 text-xs text-current outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-y placeholder:opacity-50"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <button 
                      type="submit"
                      disabled={isSendingContact}
                      className={`${currentTheme.accentChip} font-bold px-4 py-2 text-xs rounded-md flex items-center gap-2 cursor-pointer shadow-sm hover:opacity-90 transition-opacity disabled:opacity-50`}
                    >
                      {isSendingContact ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      <span>{isSendingContact ? "Sending..." : "Send Message"}</span>
                    </button>

                    {personal.email && (
                      <a
                        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${personal.email}&su=${encodeURIComponent(`Portfolio Inquiry from ${contactForm.name || 'Visitor'}`)}&body=${encodeURIComponent(`Hello,\n\n${contactForm.message}\n\n---\nSender: ${contactForm.name}\nEmail: ${contactForm.email}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium opacity-75 hover:opacity-100 hover:underline px-2.5 py-1.5 rounded border border-current/20 flex items-center gap-1.5"
                        title="Open directly in Gmail in browser tab"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Send via Gmail</span>
                      </a>
                    )}
                  </div>

                  {personal.email && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyContactEmail}
                        className="text-xs font-semibold opacity-75 hover:opacity-100 hover:underline flex items-center gap-1.5 cursor-pointer bg-transparent border-none p-0"
                        title="Copy email to clipboard"
                      >
                        {copiedContactEmail ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 opacity-70" />
                        )}
                        <span>{copiedContactEmail ? "Copied Email!" : personal.email}</span>
                      </button>
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
    </div>
    </div>
  );
};

export default PortfolioGenerator;
