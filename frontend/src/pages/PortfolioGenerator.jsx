import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import Cropper from 'react-easy-crop';
import api, { getAuthHeaders } from '../api';

import { themeMatrix } from '../utils/themeMatrix';
import { portfolioVibesMatrix, getRandomVibe, getVibeById, getVibesByCategory } from '../utils/portfolioVibesMatrix';
import { SaiNeoBentoTemplate } from '../components/portfolio/SaiNeoBentoTemplate';
import { CyberTerminalTemplate } from '../components/portfolio/CyberTerminalTemplate';
import { AuroraGlassTemplate } from '../components/portfolio/AuroraGlassTemplate';
import { NeoBrutalistTemplate } from '../components/portfolio/NeoBrutalistTemplate';
import { ObsidianEliteTemplate } from '../components/portfolio/ObsidianEliteTemplate';
import { PortfolioIntroSplash } from '../components/portfolio/PortfolioIntroSplash';
import { generateStandalonePortfolioHtml } from '../utils/portfolioExporter';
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
  Copy,
  ChevronUp,
  ChevronDown,
  SlidersHorizontal
} from 'lucide-react';
import { ensureVisualWindow } from '../components/UniqueLoadingState';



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
  const [selectedTemplateType, setSelectedTemplateType] = useState('sai-neo-bento');
  const [selectedVibeId, setSelectedVibeId] = useState('bento-001');
  const [categoryFilter, setCategoryFilter] = useState('all'); // 'all' | 'bento' | 'cyber' | 'aurora' | 'brutalist' | 'obsidian'
  const [selectedThemeId, setSelectedThemeId] = useState('tokyo-minimal');
  const [portfolioTitle, setPortfolioTitle] = useState("Sai Neo-Bento Portfolio");
  const [currentPortfolioId, setCurrentPortfolioId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isOptionsCollapsed, setIsOptionsCollapsed] = useState(false);
  const [introSplashKey, setIntroSplashKey] = useState(0);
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
  const [activeMediaTarget, setActiveMediaTarget] = useState(null); // { section, index }
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const mediaFileInputRef = useRef(null);

  const fileInputRef = useRef(null);
  const currentVibe = getVibeById(selectedVibeId) || portfolioVibesMatrix[0];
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
                const savedTemplate = portRes.data.theme_config.templateType || portRes.data.theme_config.selectedTemplateType;
                if (savedTemplate) {
                  setSelectedTemplateType(savedTemplate);
                }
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
        let parsed = (response.data && response.data.parsed_data) ? response.data.parsed_data : {};

        // Always sync to saved details: if profile parsed_data is empty or missing experiences/projects/skills, query latest resume from /resumes
        const hasContent = (parsed.experiences && parsed.experiences.length > 0) ||
                          (parsed.experience && parsed.experience.length > 0) ||
                          (parsed.projects && parsed.projects.length > 0) ||
                          (parsed.skills && parsed.skills.length > 0);
        if (!hasContent) {
          try {
            const resumesRes = await api.get('/resumes', headers);
            if (resumesRes.data && Array.isArray(resumesRes.data) && resumesRes.data.length > 0) {
              const latest = resumesRes.data[0];
              if (latest.content) {
                const lc = latest.content;
                parsed = {
                  personal_info: { ...(lc.personal_info || {}), ...(parsed.personal_info || {}) },
                  summary: parsed.summary || lc.summary || lc.personal_info?.summary || '',
                  experiences: (parsed.experiences?.length ? parsed.experiences : (lc.experiences || lc.experience || [])),
                  education: (parsed.education?.length ? parsed.education : (lc.education || [])),
                  skills: (parsed.skills?.length ? parsed.skills : (lc.skills || [])),
                  projects: (parsed.projects?.length ? parsed.projects : (lc.projects || [])),
                  certifications: (parsed.certifications?.length ? parsed.certifications : (lc.certifications || [])),
                  achievements: (parsed.achievements?.length ? parsed.achievements : (lc.achievements || [])),
                  leadership: (parsed.leadership?.length ? parsed.leadership : (lc.leadership || [])),
                  additional_info: (parsed.additional_info?.length ? parsed.additional_info : (lc.additional_info || lc.additionalInfo || []))
                };
              }
            }
          } catch (resErr) {
            console.warn("Could not fallback to /resumes:", resErr);
          }
        }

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
      } catch (err) {
        console.error('Error fetching live portfolio profile data:', err);
      }
    };
    fetchLivePortfolioData();
  }, [portfolioIdParam]);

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

  const fetchGeneratePortfolio = async () => {
    setIsGenerating(true);
    setMessage({ type: '', text: '' });
    await ensureVisualWindow(async () => {
      try {
        const randomVibe = getRandomVibe(categoryFilter);
        setSelectedVibeId(randomVibe.id);
        setSelectedTemplateType(randomVibe.templateType);
        setPortfolioTitle(`${randomVibe.name} Showcase`);
        setIntroSplashKey(prev => prev + 1);
        setMessage({ 
          type: 'success', 
          text: `Switched to Vibe #${String(randomVibe.index).padStart(3, '0')}: "${randomVibe.name}" (${randomVibe.templateType.toUpperCase()})!` 
        });
      } catch (err) {
        console.error('Error selecting random vibe from 200 matrix:', err);
      }
    }, 220, 280);
    setIsGenerating(false);
  };

  const handleSaveTheme = async () => {
    setSavingTheme(true);
    setMessage({ type: '', text: '' });
    await ensureVisualWindow(async () => {
      try {
        const headers = await getAuthHeaders(getToken);
        // 1. Sync theme to profile
        await api.post('/portfolios/save-theme', {
          theme: currentTheme,
          templateType: selectedTemplateType
        }, headers).catch(() => null);

        // 2. Save/Update record in /portfolios DB
        const response = await api.post('/portfolios', {
          id: currentPortfolioId || undefined,
          title: portfolioTitle || "Untitled Portfolio",
          theme_config: {
            templateType: selectedTemplateType,
            selectedTemplateType: selectedTemplateType,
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
      }
    }, 220, 280);
    setSavingTheme(false);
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

  const handleCopyContactEmail = async (e) => {
    e.preventDefault();
    const data = masterPayload.data || {};
    const personal = data.personal_info || {};
    if (!personal.email) return;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(personal.email);
        setCopiedContactEmail(true);
        setTimeout(() => setCopiedContactEmail(false), 2500);
      }
    } catch (err) {
      console.warn('Clipboard copy failed:', err);
    }
  };

  const handleExport = () => {
    const htmlContent = generateStandalonePortfolioHtml({
      data: masterPayload.data || {},
      templateId: selectedTemplateType,
      themeConfig: currentTheme,
      vibeConfig: currentVibe
    });

    const filename = `${(portfolioTitle || 'Developer_Portfolio').replace(/[^a-zA-Z0-9_-]/g, '_')}.html`;
    const htmlBlob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const htmlUrl = URL.createObjectURL(htmlBlob);
    const htmlLink = document.createElement('a');
    htmlLink.href = htmlUrl;
    htmlLink.download = filename;
    document.body.appendChild(htmlLink);
    htmlLink.click();
    document.body.removeChild(htmlLink);
    URL.revokeObjectURL(htmlUrl);

    setMessage({ type: 'success', text: `Exported ${filename} (${selectedTemplateType.toUpperCase()}) with interactive terminal & dock navigation successfully!` });
  };

  const handleOpenPreviewInNewTab = () => {
    try {
      const htmlContent = generateStandalonePortfolioHtml({
        data: masterPayload.data || {},
        templateId: selectedTemplateType,
        themeConfig: currentTheme,
        vibeConfig: currentVibe
      });
      const htmlBlob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const htmlUrl = URL.createObjectURL(htmlBlob);
      window.open(htmlUrl, '_blank');
      setMessage({ type: 'info', text: 'Live portfolio preview opened in a new tab!' });
    } catch (err) {
      console.error('Failed to open preview in new tab:', err);
      setMessage({ type: 'error', text: 'Failed to launch live preview in new tab.' });
    }
  };

  const handleInitiateMediaUpload = (section, index) => {
    setActiveMediaTarget({ section, index });
    if (mediaFileInputRef.current) {
      mediaFileInputRef.current.value = '';
      mediaFileInputRef.current.click();
    }
  };

  const handleMediaFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeMediaTarget) return;

    setUploadingMedia(true);
    setMessage({ type: 'info', text: `Uploading preview media for ${activeMediaTarget.section}...` });

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('section', activeMediaTarget.section);
      if (activeMediaTarget.index !== undefined && activeMediaTarget.index !== null) {
        formData.append('item_index', activeMediaTarget.index.toString());
      }

      const authHeaders = await getAuthHeaders(getToken);
      const res = await api.post('/portfolios/upload-media', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(authHeaders.headers || {}),
        },
      });

      const mediaUrl = res.data?.url || res.data?.photo_url || res.data?.photoUrl;
      if (mediaUrl) {
        setMasterPayload((prev) => {
          const nextData = { ...(prev.data || {}) };
          const list = [...(nextData[activeMediaTarget.section] || [])];
          if (list[activeMediaTarget.index]) {
            const updatedItem = { ...list[activeMediaTarget.index] };
            if (activeMediaTarget.section === 'projects') {
              updatedItem.image_url = mediaUrl;
              updatedItem.preview_gif = mediaUrl;
            } else if (activeMediaTarget.section === 'certifications') {
              updatedItem.image_url = mediaUrl;
              updatedItem.badge_url = mediaUrl;
            } else if (activeMediaTarget.section === 'leadership') {
              updatedItem.image_url = mediaUrl;
              updatedItem.badge_url = mediaUrl;
            } else if (activeMediaTarget.section === 'experiences') {
              updatedItem.logo_url = mediaUrl;
              updatedItem.preview_url = mediaUrl;
            }
            list[activeMediaTarget.index] = updatedItem;
            nextData[activeMediaTarget.section] = list;
          }
          return { ...prev, data: nextData };
        });
        setMessage({ type: 'success', text: `Preview media uploaded for ${activeMediaTarget.section} item #${activeMediaTarget.index + 1}!` });
      }
    } catch (err) {
      console.error('Media upload error:', err);
      setMessage({ type: 'error', text: 'Failed to upload media. Please try again.' });
    } finally {
      setUploadingMedia(false);
      setActiveMediaTarget(null);
    }
  };

  const data = masterPayload.data || {};
  const personal = data.personal_info || {};
  const resolvedName = personal.full_name?.trim() ? personal.full_name.trim() : (personal.name?.trim() ? personal.name.trim() : "Portfolio");
  const resolvedRole = personal.title || personal.role || "Software Systems Architect";
  const summary = data.summary || personal.summary || '';
  const experiences = data.experiences || [];
  const projects = data.projects || [];
  const skills = data.skills || [];
  const certifications = data.certifications || [];
  const achievements = data.achievements || [];
  const education = data.education || [];
  const leadership = data.leadership || data.leadership_activities || [];
  const additionalInfo = data.additionalInfo || data.additional_info || [];

  return (
    <div className="space-y-6 text-zinc-900 dark:text-zinc-100 w-full max-w-full overflow-x-hidden transition-colors">
      {/* Dynamic Live Preview Frosted Blur Overlay with Candidate Name Display */}
      {isPreviewMode && (
        <>
          {/* Ambient Frosted Blur Overlay */}
          <div className="fixed inset-0 pointer-events-none z-40 bg-zinc-950/45 backdrop-blur-xs transition-all duration-300"></div>

          {/* Floating Glassmorphic Preview HUD Bar */}
          <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center justify-between gap-4 px-6 py-3 rounded-full bg-zinc-950/90 backdrop-blur-2xl border border-white/20 shadow-[0_12px_45px_rgba(0,0,0,0.7)] text-white max-w-4xl w-[92%] sm:w-auto transition-all animate-in fade-in slide-in-from-top-4 duration-300">
            
            {/* Candidate Identity with Pulse Glow */}
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5">
                <span className="text-xs sm:text-sm font-extrabold font-space tracking-tight text-white flex items-center gap-1.5">
                  <span>✨ Live Preview:</span>
                  <span className="text-emerald-400 underline decoration-emerald-500/50 underline-offset-4">
                    {resolvedName}
                  </span>
                </span>
                <span className="hidden sm:inline-block text-zinc-600">•</span>
                <span className="text-[11px] font-mono text-zinc-300 bg-zinc-800/80 px-2.5 py-0.5 rounded-full border border-zinc-700/60">
                  Vibe #{String(currentVibe.index).padStart(3, '0')} · {currentVibe.name}
                </span>
              </div>
            </div>

            {/* HUD Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenPreviewInNewTab}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-1.5 rounded-full text-xs font-bold font-mono flex items-center gap-1.5 transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95 shrink-0"
                title="Launch full standalone live preview in a new browser tab"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in New Tab ↗</span>
              </button>

              <button
                type="button"
                onClick={() => setIsPreviewMode(false)}
                className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 px-3.5 py-1.5 rounded-full text-xs font-bold font-mono flex items-center gap-1.5 transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-md shrink-0"
                title="Return to editing workspace"
              >
                <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                <span>Exit Preview</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Control Panel (High-Aesthetic 200 Vibes Engine with Expand/Collapse) */}
      {!isPreviewMode && (
        isOptionsCollapsed ? (
          /* Sleek Collapsed HUD Mode */
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 sm:px-5 border border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/90 backdrop-blur-xl rounded-2xl shadow-sm transition-all duration-300 w-full max-w-full">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <AvatarImage 
                src={personal.photo_url} 
                name={personal.full_name} 
                sizeClass="w-9 h-9 shrink-0" 
                onSelectFile={handleSelectFileToCrop}
              />
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="font-extrabold text-xs sm:text-sm text-zinc-900 dark:text-white shrink-0">
                  Vibe #{String(currentVibe.index).padStart(3, '0')}
                </span>
                <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-500/20 font-bold truncate max-w-[140px] sm:max-w-none">
                  {currentVibe.name}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={fetchGeneratePortfolio}
                disabled={isGenerating}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold h-9 px-3.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-transform active:scale-95"
              >
                {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
                <span className="hidden sm:inline">Roll Vibe</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPreviewMode(true);
                  setIntroSplashKey(prev => prev + 1);
                }}
                className="bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-indigo-500" />
                <span className="hidden sm:inline">Preview</span>
              </button>

              <button
                type="button"
                onClick={handleOpenPreviewInNewTab}
                className="bg-emerald-600 hover:bg-emerald-500 text-white h-9 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition-transform active:scale-95"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Live Tab ↗</span>
              </button>

              <button
                type="button"
                onClick={handleExport}
                className="bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-950 h-9 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export</span>
              </button>

              <button
                type="button"
                onClick={() => setIsOptionsCollapsed(false)}
                className="bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 h-9 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-zinc-200 dark:border-zinc-700 transition-colors"
                title="Expand full portfolio options"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500" />
                <span className="hidden md:inline">Expand Options</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          /* Full Expanded Control Panel */
          <div className="flex flex-col gap-5 p-4 sm:p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 rounded-2xl sm:rounded-3xl shadow-sm transition-all duration-300 w-full max-w-full">
            
            {/* Top Row: Identity, Naming & Minimize Button */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 w-full max-w-full overflow-hidden">
              
              {/* Left side: Avatar + Title/Subtitle + Vibe Tag */}
              <div className="flex items-center gap-3.5">
                <AvatarImage 
                  src={personal.photo_url} 
                  name={personal.full_name} 
                  sizeClass="w-12 h-12 sm:w-14 sm:h-14 shrink-0" 
                  onSelectFile={handleSelectFileToCrop}
                />
                <div className="min-w-0">
                  <h2 className="text-zinc-900 dark:text-white font-extrabold text-base sm:text-lg flex flex-wrap items-center gap-2">
                    <span>Portfolio Generator</span>
                    <span className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs px-2.5 py-0.5 rounded-full border border-emerald-500/30 font-mono font-bold">
                      Vibe #{String(currentVibe.index).padStart(3, '0')} / 200
                    </span>
                    <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs px-2.5 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-700 font-mono font-bold">
                      🎨 {currentVibe.name}
                    </span>
                  </h2>
                  <p className="text-zinc-500 dark:text-zinc-400 text-xs sm:text-sm mt-0.5 font-normal">
                    Choose from 200 themes with interactive terminal and direct contact features.
                  </p>
                </div>
              </div>

              {/* Right side: Portfolio Title Input + Primary "Save Portfolio" Button + Minimize Button */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                <input
                  type="text"
                  value={portfolioTitle}
                  onChange={(e) => setPortfolioTitle(e.target.value)}
                  placeholder="e.g. Dark Mode Vercel Clone"
                  className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-500 rounded-xl px-4 h-11 text-sm font-semibold text-zinc-900 dark:text-zinc-100 outline-none transition-all w-full md:w-64"
                />
                <button
                  type="button"
                  onClick={handleSaveTheme}
                  disabled={savingTheme || isSaved}
                  className={`h-11 px-5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all w-full sm:w-auto shrink-0 shadow-sm ${
                    isSaved 
                      ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30' 
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white border border-transparent disabled:opacity-50 hover:shadow-indigo-500/25'
                  }`}
                  title="Save portfolio configuration to database"
                >
                  {savingTheme ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isSaved ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Bookmark className="w-4 h-4 text-white" />
                  )}
                  <span>{!isSaved ? "Save Portfolio" : "✓ Saved"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsOptionsCollapsed(true)}
                  className="h-11 px-3 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-400 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  title="Minimize Options Panel"
                >
                  <ChevronUp className="w-4 h-4" />
                  <span className="hidden sm:inline">Minimize</span>
                </button>
              </div>

            </div>

            {/* Middle Row: Archetype Categories & Template Filter Tabs */}
            <div className="flex flex-col gap-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold tracking-wide flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Template Archetypes (200 Varied & Creative Designs):</span>
                </span>
                <span className="text-emerald-500 font-bold hidden sm:inline-block">
                  Active Style: #{String(currentVibe.index).padStart(3, '0')} · {currentVibe.name}
                </span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
                {[
                  { id: 'all', label: 'All 200 Templates', count: 200, icon: '🌟' },
                  { id: 'bento', label: 'Sai Neo-Bento', count: 40, icon: '⚡' },
                  { id: 'cyber', label: 'Cyber Terminal', count: 40, icon: '📟' },
                  { id: 'aurora', label: 'Aurora Celestial', count: 40, icon: '🌌' },
                  { id: 'brutalist', label: 'Neo-Brutalist Pop', count: 40, icon: '💥' },
                  { id: 'obsidian', label: 'Obsidian Elite', count: 40, icon: '🌑' },
                ].map(cat => {
                  const isActive = categoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategoryFilter(cat.id);
                        if (cat.id !== 'all' && currentVibe.category !== cat.id) {
                          const targetList = getVibesByCategory(cat.id);
                          if (targetList.length > 0) {
                            const firstVibe = targetList[0];
                            setSelectedVibeId(firstVibe.id);
                            setSelectedTemplateType(firstVibe.templateType);
                            setPortfolioTitle(`${firstVibe.name} Showcase`);
                            setIntroSplashKey(prev => prev + 1);
                          }
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 shadow-sm'
                          : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700/60'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.label}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                        isActive ? 'bg-zinc-800 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900' : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400'
                      }`}>
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <input 
              type="file" 
              ref={fileInputRef}
              accept="image/*"
              onChange={handleSelectFileToCrop}
              className="hidden" 
            />

            <input 
              type="file" 
              ref={mediaFileInputRef}
              accept="image/*,.gif"
              onChange={handleMediaFileSelected}
              className="hidden" 
            />

            {/* Bottom Row: Actions & Vibe Selector */}
            <div className="flex flex-wrap items-center gap-3 p-3 bg-zinc-50 dark:bg-zinc-950/80 rounded-xl border border-zinc-200 dark:border-zinc-800 w-full max-w-full overflow-hidden transition-colors">
              
              {/* Vibe Dropdown (Shows filtered templates or all 200) */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Palette className="w-4 h-4 text-emerald-500 shrink-0" />
                <select
                  value={selectedVibeId}
                  onChange={(e) => {
                    const val = e.target.value;
                    const found = getVibeById(val);
                    if (found) {
                      setSelectedVibeId(found.id);
                      setSelectedTemplateType(found.templateType);
                      setPortfolioTitle(`${found.name} Showcase`);
                      setIntroSplashKey(prev => prev + 1);
                    }
                  }}
                  className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm rounded-lg border border-emerald-500/40 h-10 px-3 outline-none font-bold cursor-pointer w-full sm:max-w-[280px] shadow-xs"
                  title="Select from 200 Unique Aesthetic Templates"
                >
                  {getVibesByCategory(categoryFilter).map((v) => (
                    <option key={v.id} value={v.id}>
                      #{String(v.index).padStart(3, '0')} {v.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* "Random Vibe" button */}
              <button
                type="button"
                onClick={fetchGeneratePortfolio}
                disabled={isGenerating}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold h-10 px-4 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all shadow-md hover:shadow-indigo-500/25 flex-1 sm:flex-initial"
                title="Roll a random vibe from 200 unique portfolio styles"
              >
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
                <span>Roll Random Vibe</span>
              </button>

              {/* "Avatar" (Upload) button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 h-10 px-3.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors flex-1 sm:flex-initial"
              >
                <Upload className="w-3.5 h-3.5 text-zinc-500" />
                <span>Avatar</span>
              </button>

              {/* "Dive-In Intro" button */}
              <button
                type="button"
                onClick={() => setIntroSplashKey(prev => prev + 1)}
                className="bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 h-10 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors flex-1 sm:flex-initial"
                title="Replay 2-second blurred dive-in intro"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-500" />
                <span>Dive-In Intro ↺</span>
              </button>

              {/* "Preview" button (Triggers frosted blur overlay with candidate name & dive-in) */}
              <button
                type="button"
                onClick={() => {
                  setIsPreviewMode(true);
                  setIntroSplashKey(prev => prev + 1);
                }}
                className="bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 h-10 px-3.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors flex-1 sm:flex-initial"
                title="Preview with 2-second blurred dive-in effect & candidate name"
              >
                <Eye className="w-3.5 h-3.5 text-indigo-500" />
                <span>Preview</span>
              </button>

              {/* "Live Preview (New Tab)" button */}
              <button
                type="button"
                onClick={handleOpenPreviewInNewTab}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-10 px-3.5 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all flex-1 sm:flex-initial"
                title="Open full standalone live portfolio in a brand new tab"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Live Preview (New Tab) ↗</span>
              </button>

              {/* "Export HTML" button */}
              <button
                type="button"
                onClick={handleExport}
                className="bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-950 border border-slate-900 h-10 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm w-full sm:w-auto sm:ml-auto transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export HTML</span>
              </button>

            </div>

          </div>
        )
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
            className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg shadow-2xl max-w-lg w-full p-6 space-y-5 text-slate-900 dark:text-zinc-100 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex justify-between items-center border-b border-gray-200 dark:border-zinc-800 pb-3">
              <h3 id="crop-modal-title" className="text-base font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Camera className="w-4 h-4 text-slate-700 dark:text-zinc-300" />
                <span>Crop Profile Avatar</span>
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setIsCropModalOpen(false);
                  setImageSrc(null);
                }} 
                aria-label="Close Crop Modal"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-xs font-mono font-bold p-1 rounded cursor-pointer"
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
              <label className="text-xs font-semibold text-slate-600 dark:text-zinc-400 flex justify-between">
                <span>Zoom Level</span>
                <span className="font-mono text-slate-500 dark:text-zinc-400">{zoom.toFixed(1)}x</span>
              </label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-gray-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setIsCropModalOpen(false);
                  setImageSrc(null);
                }}
                className="bg-white hover:bg-slate-50 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 border border-gray-300 dark:border-zinc-700 px-4 py-2 rounded text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveCroppedAvatar}
                disabled={savingCrop}
                className="bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white border border-slate-900 dark:border-indigo-600 px-4 py-2 rounded text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
              >
                {savingCrop ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5 text-emerald-400" />}
                <span>Save Avatar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DYNAMIC HIGH-AESTHETIC ARCHITECTURE & MATRIX RENDER SHELL */}
      <div className="w-full max-w-full overflow-hidden border border-zinc-200 dark:border-zinc-800 rounded-2xl relative min-h-0 min-w-0 shadow-xl bg-zinc-950 mt-6">
        
        {/* 2-Second Blurred Background Dive-In Intro Overlay */}
        <PortfolioIntroSplash
          key={introSplashKey}
          name={resolvedName}
          role={resolvedRole}
          accentColor={currentVibe.accentColor || '#10b981'}
        />

        {selectedTemplateType === 'cyber-terminal-pro' ? (
          <CyberTerminalTemplate data={masterPayload?.data || {}} onSelectFile={handleSelectFileToCrop} AvatarComponent={AvatarImage} vibe={currentVibe} onUploadMedia={handleInitiateMediaUpload} />
        ) : selectedTemplateType === 'aurora-glass-executive' ? (
          <AuroraGlassTemplate data={masterPayload?.data || {}} onSelectFile={handleSelectFileToCrop} AvatarComponent={AvatarImage} vibe={currentVibe} onUploadMedia={handleInitiateMediaUpload} />
        ) : selectedTemplateType === 'neo-brutalist' ? (
          <NeoBrutalistTemplate data={masterPayload?.data || {}} onSelectFile={handleSelectFileToCrop} AvatarComponent={AvatarImage} vibe={currentVibe} onUploadMedia={handleInitiateMediaUpload} />
        ) : selectedTemplateType === 'obsidian-elite' ? (
          <ObsidianEliteTemplate data={masterPayload?.data || {}} onSelectFile={handleSelectFileToCrop} AvatarComponent={AvatarImage} vibe={currentVibe} onUploadMedia={handleInitiateMediaUpload} />
        ) : selectedTemplateType === 'sai-neo-bento' ? (
          <SaiNeoBentoTemplate data={masterPayload?.data || {}} onSelectFile={handleSelectFileToCrop} AvatarComponent={AvatarImage} vibe={currentVibe} onUploadMedia={handleInitiateMediaUpload} />
        ) : (
          <div className="w-full max-h-[60vh] lg:max-h-none overflow-y-auto overflow-x-auto p-1 sm:p-2">
            <div className={`p-4 sm:p-12 transition-all duration-300 rounded-md min-h-[500px] w-full max-w-full ${currentTheme.appBackground} ${currentTheme.typography}`}>
              <div className="max-w-5xl mx-auto space-y-12">
          
          {/* 1. Hero Section */}
          <div className="py-12 sm:py-16 border-b border-current/15 flex flex-col sm:flex-row items-start justify-between gap-8">
            <div className="space-y-3 flex-1 order-2 sm:order-1">
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">{resolvedName}</h1>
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

          {/* 5. Education & Academic Foundations */}
          {(education.length > 0 ? education : [
            {
              degree: 'B.S. in Computer Science & Engineering',
              institution: 'University Institute of Technology',
              start_date: '2020',
              end_date: '2024',
              description: 'Focus on Distributed Systems, Cloud Architecture, and Machine Learning Systems.'
            }
          ]).length > 0 && (
            <div className="pb-8 border-b border-current/15 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Education & Academic Foundations</span>
              </h3>
              <div className="space-y-4">
                {(education.length > 0 ? education : [
                  {
                    degree: 'B.S. in Computer Science & Engineering',
                    institution: 'University Institute of Technology',
                    start_date: '2020',
                    end_date: '2024',
                    description: 'Focus on Distributed Systems, Cloud Architecture, and Machine Learning Systems.'
                  }
                ]).map((edu, idx) => (
                  <div key={idx} className="space-y-1 border-l-2 border-current/20 pl-4 ml-1">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>{edu.degree || edu.field || 'Degree'} — <span className="opacity-75">{edu.institution || edu.school || ''}</span></span>
                      <span className="text-[10px] opacity-60 font-mono">{edu.start_date || edu.startDate || ''} {edu.end_date || edu.endDate ? `- ${edu.end_date || edu.endDate}` : ''}</span>
                    </div>
                    {(edu.gpa || edu.score) && <p className="text-[11px] opacity-75 font-mono">GPA / Score: {edu.gpa || edu.score}</p>}
                    {edu.description && <p className="text-xs opacity-80 leading-relaxed">{edu.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. Leadership & Mentorship */}
          {(leadership.length > 0 ? leadership : [
            {
              role: 'Engineering Guild Lead & Technical Mentor',
              organization: 'Developer Ecosystem & Open-Source Community',
              start_date: '2023',
              end_date: 'Present',
              description: 'Mentoring 40+ junior developers, spearheading architectural design reviews, and driving engineering excellence across agile pods.'
            }
          ]).length > 0 && (
            <div className="pb-8 border-b border-current/15 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>Leadership & Mentorship</span>
              </h3>
              <div className="space-y-4">
                {(leadership.length > 0 ? leadership : [
                  {
                    role: 'Engineering Guild Lead & Technical Mentor',
                    organization: 'Developer Ecosystem & Open-Source Community',
                    start_date: '2023',
                    end_date: 'Present',
                    description: 'Mentoring 40+ junior developers, spearheading architectural design reviews, and driving engineering excellence across agile pods.'
                  }
                ]).map((item, idx) => (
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
        )}
      </div>
    </div>
  );
};

export default PortfolioGenerator;
