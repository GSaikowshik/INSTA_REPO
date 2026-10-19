import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import api, { getAuthHeaders } from '../api';
import ResumeLivePreview, { templateOptions } from '../components/ResumeLivePreview';
import {
  Upload,
  Loader2,
  Save,
  Plus,
  Trash2,
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  Code2,
  Award,
  Trophy,
  Users,
  Info,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  ChevronUp,
  ChevronDown,
  Layers,
  FileText,
  Edit3,
} from 'lucide-react';
import GitHubRepoImporterModal, { GithubIcon } from '../components/dashboard/GitHubRepoImporterModal';
import AtsKeywordTracker from '../components/dashboard/AtsKeywordTracker';
import AiParsingModal from '../components/dashboard/AiParsingModal';

const defaultParsedData = {
  personal_info: {
    full_name: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    summary: '',
    github_url: '',
    linkedin_url: '',
    website_url: '',
  },
  experiences: [],
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  achievements: [],
  leadership: [],
  additional_info: [],
  additionalInfo: [],
};

const Dashboard = () => {
  const { getToken } = useAuth();
  const [profileData, setProfileData] = useState(defaultParsedData);
  const [resumeTitle, setResumeTitle] = useState("Software Engineer Resume 2026");
  const [currentResumeId, setCurrentResumeId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStep, setUploadStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState('template1');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [sectionOrder, setSectionOrder] = useState([
    'summary',
    'experience',
    'projects',
    'education',
    'certifications',
    'skills',
    'leadership',
    'achievements',
    'additionalInfo'
  ]);
  const [searchParams] = useSearchParams();
  const resumeIdParam = searchParams.get('id');

  const [mobileTab, setMobileTab] = useState('editor'); // 'editor' | 'preview'
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [pendingDraft, setPendingDraft] = useState(null);
  const isInitialLoad = useRef(true);

  const handleRestoreDraft = () => {
    if (!pendingDraft) return;
    if (pendingDraft.profileData) setProfileData(pendingDraft.profileData);
    if (pendingDraft.sectionOrder) setSectionOrder(pendingDraft.sectionOrder);
    if (pendingDraft.resumeTitle) setResumeTitle(pendingDraft.resumeTitle);
    setPendingDraft(null);
    setHasUnsavedChanges(true);
    setMessage({
      type: 'success',
      text: 'Local draft restored successfully! Click Save Changes to commit it to the database.',
    });
  };

  const handleDiscardDraft = () => {
    const draftKey = `instarepo_resume_draft_${currentResumeId || resumeIdParam || 'new'}`;
    try {
      localStorage.removeItem(draftKey);
    } catch (_) {}
    setPendingDraft(null);
  };

  const [isGithubModalOpen, setIsGithubModalOpen] = useState(false);

  const handleImportGithubProjects = (newProjects) => {
    if (!newProjects || newProjects.length === 0) return;
    setProfileData((prev) => ({
      ...prev,
      projects: [...(prev.projects || []), ...newProjects],
    }));
    setMessage({
      type: 'success',
      text: `Imported ${newProjects.length} project${newProjects.length !== 1 ? 's' : ''} from GitHub!`,
    });
  };

  const handleAddKeywordSkill = (keyword) => {
    setProfileData((prev) => {
      const existingSkills = [...(prev.skills || [])];
      if (existingSkills.length === 0) {
        existingSkills.push({ category: 'Technical Skills', items: [keyword] });
      } else {
        const firstCat = { ...existingSkills[0] };
        const rawItems = Array.isArray(firstCat.items)
          ? [...firstCat.items]
          : (typeof firstCat.items === 'string' ? firstCat.items.split(',').map((s) => s.trim()) : []);
        if (!rawItems.includes(keyword)) {
          rawItems.push(keyword);
          firstCat.items = rawItems;
          existingSkills[0] = firstCat;
        }
      }
      return { ...prev, skills: existingSkills };
    });
    setMessage({
      type: 'success',
      text: `Added "${keyword}" to your Skills!`,
    });
  };

  const handleAddProjectBlueprint = (project) => {
    if (!project) return;
    const bullets = Array.isArray(project.bullets) && project.bullets.length > 0
      ? project.bullets
      : (project.brief ? [project.brief] : ['Architected high-impact production system.']);

    const newProject = {
      title: project.title || 'Recommended Architecture Project',
      technologies: Array.isArray(project.technologies) ? project.technologies : (project.technologies ? [project.technologies] : []),
      bulletPoints: bullets,
      highlights: bullets,
      description: bullets,
      link: project.link || '',
      liveUrl: project.liveUrl || '',
      githubUrl: project.githubUrl || '',
      startDate: '2025',
      endDate: 'Present',
    };

    setProfileData((prev) => ({
      ...prev,
      projects: [newProject, ...(prev.projects || [])],
    }));

    setMessage({
      type: 'success',
      text: `Added recommended project "${project.title}" to your Projects!`,
    });
  };


  const moveSection = (target, direction) => {
    setSectionOrder((prevOrder) => {
      const idx = typeof target === 'number' ? target : prevOrder.indexOf(target);
      if (idx === -1) return prevOrder;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prevOrder.length) return prevOrder;
      const newOrder = [...prevOrder];
      const temp = newOrder[idx];
      newOrder[idx] = newOrder[targetIdx];
      newOrder[targetIdx] = temp;
      return newOrder;
    });
  };

  // Fetch current user profile or specific resume on mount
  const fetchProfile = async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders(getToken);

      if (resumeIdParam) {
        try {
          const res = await api.get(`/resumes/${resumeIdParam}`, headers);
          if (res.data) {
            setCurrentResumeId(res.data.id);
            setResumeTitle(res.data.title || "Untitled Resume");
            if (res.data.content) {
              const content = res.data.content;
              const mappedExperience = (content.experience || content.experiences || []).map(exp => {
                const rawBullets = exp.bulletPoints || exp.highlights || (Array.isArray(exp.description) ? exp.description : (exp.description ? exp.description.split('\n') : [])) || [];
                const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
                return {
                  ...exp,
                  bulletPoints: bullets,
                  highlights: bullets,
                  description: bullets,
                };
              });

              const loadedPersonal = {
                ...defaultParsedData.personal_info,
                ...(content.personal_info || {}),
              };
              const loadedSummary = loadedPersonal.summary || content.summary || loadedPersonal.bio || '';
              loadedPersonal.summary = loadedSummary;

              setProfileData({
                personal_info: loadedPersonal,
                summary: loadedSummary,
                experience: mappedExperience,
                experiences: mappedExperience,
                education: content.education || [],
                skills: content.skills || [],
                projects: (content.projects || []).map(proj => {
                  const rawBullets = proj.bulletPoints || proj.highlights || proj.bullet_points || (Array.isArray(proj.description) ? proj.description : (proj.description ? proj.description.split('\n') : [])) || [];
                  const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
                  return {
                    ...proj,
                    bulletPoints: bullets,
                    highlights: bullets,
                    description: bullets,
                  };
                }),
                certifications: (content.certifications || []).map(c => {
                  const link = c.credential_url || c.link || c.url || c.credentialUrl || '';
                  return {
                    ...c,
                    name: c.name || c.title || '',
                    title: c.name || c.title || '',
                    issuer: c.issuer || c.organization || '',
                    credential_url: link,
                    link,
                    url: link,
                    credentialUrl: link,
                  };
                }),
                achievements: (content.achievements || []).map(ach => {
                  const title = typeof ach === 'string' ? ach : (ach.title || ach.name || '');
                  const rawBullets = (typeof ach === 'object' && ach !== null)
                    ? (ach.bulletPoints || ach.highlights || ach.bullet_points || (Array.isArray(ach.description) ? ach.description : (ach.description ? String(ach.description).split('\n') : [])))
                    : [];
                  const bullets = Array.isArray(rawBullets) ? rawBullets : (rawBullets ? [rawBullets] : []);
                  return {
                    ...(typeof ach === 'object' ? ach : {}),
                    title,
                    bulletPoints: bullets,
                    highlights: bullets,
                    description: bullets,
                  };
                }),
                leadership: (content.leadership || []).map(lead => {
                  const rawBullets = lead.bulletPoints || lead.highlights || lead.bullet_points || (Array.isArray(lead.description) ? lead.description : (lead.description ? lead.description.split('\n') : [])) || [];
                  const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
                  return {
                    ...lead,
                    startDate: lead.startDate || lead.start_date || '',
                    start_date: lead.startDate || lead.start_date || '',
                    endDate: lead.endDate || lead.end_date || '',
                    end_date: lead.endDate || lead.end_date || '',
                    bulletPoints: bullets,
                    highlights: bullets,
                    description: bullets,
                  };
                }),
                additional_info: (Array.isArray(content.additional_info || content.additionalInfo) ? (content.additional_info || content.additionalInfo) : ((content.additional_info || content.additionalInfo) ? [content.additional_info || content.additionalInfo] : [])).map(item => {
                  const category = typeof item === 'object' ? (item.category || item.label || item.name || 'Additional Details') : 'Details';
                  const rawBullets = (typeof item === 'object' && item !== null)
                    ? (item.bulletPoints || item.highlights || item.bullet_points || (Array.isArray(item.details) ? item.details : (Array.isArray(item.description) ? item.description : ((item.details || item.description) ? String(item.details || item.description).split('\n') : []))))
                    : [String(item)];
                  const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
                  return {
                    ...(typeof item === 'object' ? item : {}),
                    category,
                    bulletPoints: bullets,
                    highlights: bullets,
                    details: bullets,
                    description: bullets,
                  };
                }),
              });
              if (content.sectionOrder && Array.isArray(content.sectionOrder) && content.sectionOrder.length > 0) {
                setSectionOrder(content.sectionOrder);
              }
              setLoading(false);
              return;
            }
          }
        } catch (e) {
          console.warn("Could not load resume by ID, falling back to profile:", e);
        }
      }

      let response;
      try {
        response = await api.get('/profile', headers);
      } catch (err) {
        if (err?.response?.status === 401) {
          try {
            const devRes = await api.post('/auth/dev-login');
            if (devRes?.data?.access_token) {
              localStorage.setItem('token', devRes.data.access_token);
              response = await api.get('/profile', {
                headers: { Authorization: `Bearer ${devRes.data.access_token}` }
              });
            } else {
              throw err;
            }
          } catch (_) {
            throw err;
          }
        } else {
          throw err;
        }
      }
      if (response && response.data && response.data.parsed_data) {
        const parsedData = response.data.parsed_data;
        const mappedExperience = (parsedData.experience || parsedData.experiences || []).map(exp => {
          const rawBullets = exp.bulletPoints || exp.highlights || (Array.isArray(exp.description) ? exp.description : (exp.description ? exp.description.split('\n') : [])) || [];
          const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
          return {
            ...exp,
            bulletPoints: bullets,
            highlights: bullets,
            description: bullets,
          };
        });

        const loadedPersonal = {
          ...defaultParsedData.personal_info,
          ...(parsedData.personal_info || {}),
        };
        const loadedSummary = loadedPersonal.summary || parsedData.summary || loadedPersonal.bio || '';
        loadedPersonal.summary = loadedSummary;

        setProfileData({
          personal_info: loadedPersonal,
          summary: loadedSummary,
          experience: mappedExperience,
          experiences: mappedExperience,
          education: parsedData.education || [],
          skills: parsedData.skills || [],
          projects: (parsedData.projects || []).map(proj => {
            const rawBullets = proj.bulletPoints || proj.highlights || proj.bullet_points || (Array.isArray(proj.description) ? proj.description : (proj.description ? proj.description.split('\n') : [])) || [];
            const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
            return {
              ...proj,
              bulletPoints: bullets,
              highlights: bullets,
              description: bullets,
            };
          }),
          certifications: (parsedData.certifications || []).map(c => {
            const link = c.credential_url || c.link || c.url || c.credentialUrl || '';
            return {
              ...c,
              name: c.name || c.title || '',
              title: c.name || c.title || '',
              issuer: c.issuer || c.organization || '',
              credential_url: link,
              link,
              url: link,
              credentialUrl: link,
            };
          }),
          achievements: (parsedData.achievements || []).map(ach => {
            const title = typeof ach === 'string' ? ach : (ach.title || ach.name || '');
            const rawBullets = (typeof ach === 'object' && ach !== null)
              ? (ach.bulletPoints || ach.highlights || ach.bullet_points || (Array.isArray(ach.description) ? ach.description : (ach.description ? String(ach.description).split('\n') : [])))
              : [];
            const bullets = Array.isArray(rawBullets) ? rawBullets : (rawBullets ? [rawBullets] : []);
            return {
              ...(typeof ach === 'object' ? ach : {}),
              title,
              bulletPoints: bullets,
              highlights: bullets,
              description: bullets,
            };
          }),
          leadership: (parsedData.leadership || []).map(lead => {
            const rawBullets = lead.bulletPoints || lead.highlights || lead.bullet_points || (Array.isArray(lead.description) ? lead.description : (lead.description ? lead.description.split('\n') : [])) || [];
            const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
            return {
              ...lead,
              startDate: lead.startDate || lead.start_date || '',
              start_date: lead.startDate || lead.start_date || '',
              endDate: lead.endDate || lead.end_date || '',
              end_date: lead.endDate || lead.end_date || '',
              bulletPoints: bullets,
              highlights: bullets,
              description: bullets,
            };
          }),
          additional_info: (Array.isArray(parsedData.additional_info || parsedData.additionalInfo) ? (parsedData.additional_info || parsedData.additionalInfo) : ((parsedData.additional_info || parsedData.additionalInfo) ? [parsedData.additional_info || parsedData.additionalInfo] : [])).map(item => {
            const category = typeof item === 'object' ? (item.category || item.label || item.name || 'Additional Details') : 'Details';
            const rawBullets = (typeof item === 'object' && item !== null)
              ? (item.bulletPoints || item.highlights || item.bullet_points || (Array.isArray(item.details) ? item.details : (Array.isArray(item.description) ? item.description : ((item.details || item.description) ? String(item.details || item.description).split('\n') : []))))
              : [String(item)];
            const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
            return {
              ...(typeof item === 'object' ? item : {}),
              category,
              bulletPoints: bullets,
              highlights: bullets,
              details: bullets,
              description: bullets,
            };
          }),
        });
        if (parsedData.sectionOrder && Array.isArray(parsedData.sectionOrder) && parsedData.sectionOrder.length > 0) {
          setSectionOrder(parsedData.sectionOrder);
        }
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.detail || 'Failed to load profile data.',
      });
    } finally {
      setLoading(false);
      isInitialLoad.current = false;
      // Check for available local draft
      try {
        const draftKey = `instarepo_resume_draft_${resumeIdParam || 'new'}`;
        const saved = localStorage.getItem(draftKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.profileData && parsed.savedAt && (Date.now() - parsed.savedAt < 7 * 86400000)) {
            setPendingDraft(parsed);
          }
        }
      } catch (e) {
        console.warn("Failed checking local draft:", e);
      }
    }
  };

  useEffect(() => {
    fetchProfile();
    // Safety watchdog to guarantee loading spinner never hangs indefinitely
    const watchdog = setTimeout(() => {
      setLoading(false);
    }, 3500);
    return () => clearTimeout(watchdog);
  }, [resumeIdParam]);

  // Debounced Autosave to localStorage
  useEffect(() => {
    if (isInitialLoad.current || loading) return;
    setHasUnsavedChanges(true);
    const draftKey = `instarepo_resume_draft_${currentResumeId || resumeIdParam || 'new'}`;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify({
          profileData,
          sectionOrder,
          resumeTitle,
          savedAt: Date.now()
        }));
      } catch (e) {
        console.warn("Autosave draft failed:", e);
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [profileData, sectionOrder, resumeTitle, currentResumeId, resumeIdParam, loading]);

  // Tab exit confirmation guard when unsaved changes exist
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);



  // Handle Resume Upload
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setMessage({ type: 'error', text: 'Please select a file to upload.' });
      return;
    }

    setUploading(true);
    setUploadProgress(15);
    setUploadStep(0);
    setMessage({ type: '', text: '' });

    const progressTimer = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev < 35) {
          setUploadStep(0);
          return prev + 5;
        } else if (prev < 68) {
          setUploadStep(1);
          return prev + 3;
        } else if (prev < 88) {
          setUploadStep(2);
          return prev + 2;
        } else if (prev < 96) {
          setUploadStep(3);
          return prev + 1;
        }
        return prev;
      });
    }, 700);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const authHeaders = await getAuthHeaders(getToken);
      let response;
      try {
        response = await api.post('/profile/upload-resume', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            ...(authHeaders.headers || {}),
          },
        });
      } catch (postErr) {
        if (postErr?.response?.status === 401) {
          try {
            const devRes = await api.post('/auth/dev-login');
            if (devRes?.data?.access_token) {
              localStorage.setItem('token', devRes.data.access_token);
              response = await api.post('/profile/upload-resume', formData, {
                headers: {
                  'Content-Type': 'multipart/form-data',
                  Authorization: `Bearer ${devRes.data.access_token}`,
                },
              });
            } else {
              throw postErr;
            }
          } catch (_) {
            throw postErr;
          }
        } else {
          throw postErr;
        }
      }

      if (response && response.data && response.data.parsed_data) {
        const parsedData = response.data.parsed_data;
        const mappedExperience = (parsedData.experience || parsedData.experiences || []).map(exp => {
          const rawBullets = exp.bulletPoints || exp.highlights || (Array.isArray(exp.description) ? exp.description : (exp.description ? exp.description.split('\n') : [])) || [];
          const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
          return {
            ...exp,
            bulletPoints: bullets,
            highlights: bullets,
            description: bullets,
          };
        });

        setProfileData({
          personal_info: parsedData.personal_info || defaultParsedData.personal_info,
          experience: mappedExperience,
          experiences: mappedExperience,
          education: parsedData.education || [],
          skills: parsedData.skills || [],
          projects: (parsedData.projects || []).map(proj => {
            const rawBullets = proj.bulletPoints || proj.highlights || proj.bullet_points || (Array.isArray(proj.description) ? proj.description : (proj.description ? proj.description.split('\n') : [])) || [];
            const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
            return {
              ...proj,
              bulletPoints: bullets,
              highlights: bullets,
              description: bullets,
            };
          }),
          certifications: (parsedData.certifications || []).map(c => {
            const link = c.credential_url || c.link || c.url || c.credentialUrl || '';
            return {
              ...c,
              name: c.name || c.title || '',
              title: c.name || c.title || '',
              issuer: c.issuer || c.organization || '',
              credential_url: link,
              link,
              url: link,
              credentialUrl: link,
            };
          }),
          achievements: (parsedData.achievements || []).map(ach => {
            const title = typeof ach === 'string' ? ach : (ach.title || ach.name || '');
            const rawBullets = (typeof ach === 'object' && ach !== null)
              ? (ach.bulletPoints || ach.highlights || ach.bullet_points || (Array.isArray(ach.description) ? ach.description : (ach.description ? String(ach.description).split('\n') : [])))
              : [];
            const bullets = Array.isArray(rawBullets) ? rawBullets : (rawBullets ? [rawBullets] : []);
            return {
              ...(typeof ach === 'object' ? ach : {}),
              title,
              bulletPoints: bullets,
              highlights: bullets,
              description: bullets,
            };
          }),
          leadership: (parsedData.leadership || []).map(lead => {
            const rawBullets = lead.bulletPoints || lead.highlights || lead.bullet_points || (Array.isArray(lead.description) ? lead.description : (lead.description ? lead.description.split('\n') : [])) || [];
            const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
            return {
              ...lead,
              startDate: lead.startDate || lead.start_date || '',
              start_date: lead.startDate || lead.start_date || '',
              endDate: lead.endDate || lead.end_date || '',
              end_date: lead.endDate || lead.end_date || '',
              bulletPoints: bullets,
              highlights: bullets,
              description: bullets,
            };
          }),
          additional_info: (Array.isArray(parsedData.additional_info || parsedData.additionalInfo) ? (parsedData.additional_info || parsedData.additionalInfo) : ((parsedData.additional_info || parsedData.additionalInfo) ? [parsedData.additional_info || parsedData.additionalInfo] : [])).map(item => {
            const category = typeof item === 'object' ? (item.category || item.label || item.name || 'Additional Details') : 'Details';
            const rawBullets = (typeof item === 'object' && item !== null)
              ? (item.bulletPoints || item.highlights || item.bullet_points || (Array.isArray(item.details) ? item.details : (Array.isArray(item.description) ? item.description : ((item.details || item.description) ? String(item.details || item.description).split('\n') : []))))
              : [String(item)];
            const bullets = Array.isArray(rawBullets) ? rawBullets : [rawBullets];
            return {
              ...(typeof item === 'object' ? item : {}),
              category,
              bulletPoints: bullets,
              highlights: bullets,
              details: bullets,
              description: bullets,
            };
          }),
        });
        if (parsedData.sectionOrder && Array.isArray(parsedData.sectionOrder) && parsedData.sectionOrder.length > 0) {
          setSectionOrder(parsedData.sectionOrder);
        }
        clearInterval(progressTimer);
        setUploadProgress(100);
        setUploadStep(3);
        setMessage({
          type: 'success',
          text: 'Resume processed & parsed successfully by AI!',
        });
        setSelectedFile(null);
      }
    } catch (err) {
      clearInterval(progressTimer);
      console.error('Error uploading resume:', err);
      const detail = err.response?.data?.detail;
      const errorMsg = typeof detail === 'string' ? detail : (Array.isArray(detail) ? detail.map(e => e.msg || JSON.stringify(e)).join(', ') : 'Failed to parse resume. Please ensure file is valid.');
      setMessage({
        type: 'error',
        text: errorMsg,
      });
    } finally {
      clearInterval(progressTimer);
      setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
      }, 500);
    }
  };

  const cleanNullPayload = (obj) => {
    if (obj === undefined) return null;
    if (obj === null) return null;
    if (Array.isArray(obj)) return obj.map(cleanNullPayload);
    if (typeof obj === 'object') {
      const cleaned = {};
      for (const key of Object.keys(obj)) {
        cleaned[key] = cleanNullPayload(obj[key]);
      }
      return cleaned;
    }
    return obj;
  };

  // Handle Save Resume
  const handleSaveProfile = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      // Normalize skills and technologies to clean string arrays before sending to backend
      const normalizedData = {
        ...profileData,
        sectionOrder,
        skills: (profileData.skills || []).map(sk => ({
          ...sk,
          items: Array.isArray(sk.items)
            ? sk.items
            : (typeof sk.items === 'string'
                ? sk.items.split(/[\n,]/).map(s => s.trim()).filter(Boolean)
                : [])
        })),
        projects: (profileData.projects || []).map(p => ({
          ...p,
          technologies: Array.isArray(p.technologies)
            ? p.technologies
            : (typeof p.technologies === 'string'
                ? p.technologies.split(',').map(s => s.trim()).filter(Boolean)
                : [])
        }))
      };

      const payloadData = cleanNullPayload(normalizedData);
      const headers = await getAuthHeaders(getToken);
      
      // 1. Sync to central user profile
      await api.put('/profile', {
        parsed_data: payloadData,
      }, headers).catch(() => null);

      // 2. Save/Update record in /resumes DB
      const resumeRes = await api.post('/resumes', {
        id: currentResumeId || undefined,
        title: resumeTitle || "Untitled Resume",
        content: payloadData,
      }, headers);

      if (resumeRes.data && resumeRes.data.id) {
        setCurrentResumeId(resumeRes.data.id);
      }

      const draftKey = `instarepo_resume_draft_${(resumeRes.data && resumeRes.data.id) || currentResumeId || resumeIdParam || 'new'}`;
      try {
        localStorage.removeItem(draftKey);
        localStorage.removeItem('instarepo_resume_draft_new');
      } catch (_) {}
      setHasUnsavedChanges(false);
      setPendingDraft(null);

      setMessage({
        type: 'success',
        text: `Resume "${resumeTitle || 'Untitled Resume'}" saved successfully!`,
      });
    } catch (err) {
      console.error('Error saving resume:', err);
      const detail = err.response?.data?.detail;
      const errorMsg = typeof detail === 'string' ? detail : (Array.isArray(detail) ? detail.map(e => e.msg || JSON.stringify(e)).join(', ') : 'Failed to save resume document.');
      setMessage({
        type: 'error',
        text: errorMsg,
      });
    } finally {
      setSaving(false);
    }
  };

  // State Mutators for Personal Info
  const updatePersonalInfo = (field, value) => {
    setProfileData((prev) => {
      const personal = { ...(prev.personal_info || {}), [field]: value };
      if (field === 'summary') {
        personal.bio = value;
        personal.summary = value;
      }
      if (field === 'full_name') {
        personal.name = value;
        personal.full_name = value;
      }
      return {
        ...prev,
        personal_info: personal,
        ...(field === 'summary' ? { summary: value } : {}),
        ...(field === 'full_name' ? { full_name: value, name: value } : {}),
      };
    });
  };

  // Array Card Helpers
  const addItem = (section, template) => {
    setProfileData((prev) => {
      const currentList = prev[section] || (section === 'experiences' ? prev.experience : (section === 'additional_info' ? prev.additionalInfo : [])) || [];
      const list = [...currentList, template];
      const next = { ...prev, [section]: list };
      if (section === 'experiences' || section === 'experience') {
        next.experiences = list;
        next.experience = list;
      }
      if (section === 'additional_info' || section === 'additionalInfo') {
        next.additional_info = list;
        next.additionalInfo = list;
      }
      return next;
    });
  };

  const updateItem = (section, index, field, value) => {
    setProfileData((prev) => {
      const currentList = prev[section] || (section === 'experiences' ? prev.experience : (section === 'additional_info' ? prev.additionalInfo : [])) || [];
      const list = [...currentList];
      const current = (typeof list[index] === 'object' && list[index] !== null)
        ? list[index]
        : { title: String(list[index] || ''), description: '' };
      
      const updatedItem = { ...current, [field]: value };
      if (field === 'start_date') updatedItem.startDate = value;
      if (field === 'startDate') updatedItem.start_date = value;
      if (field === 'end_date') updatedItem.endDate = value;
      if (field === 'endDate') updatedItem.end_date = value;
      if (field === 'githubUrl') updatedItem.repo_url = value;
      if (field === 'repo_url') updatedItem.githubUrl = value;
      if (field === 'liveUrl') updatedItem.live_url = value;
      if (field === 'live_url') updatedItem.liveUrl = value;
      if (field === 'technologies') updatedItem.techStack = value;
      if (field === 'techStack') updatedItem.technologies = value;
      if (field === 'credential_url' || field === 'link' || field === 'url' || field === 'credentialUrl') {
        updatedItem.credential_url = value;
        updatedItem.link = value;
        updatedItem.url = value;
        updatedItem.credentialUrl = value;
      }
      if (field === 'title' && updatedItem.name !== undefined) updatedItem.name = value;
      if (field === 'name' && updatedItem.title !== undefined) updatedItem.title = value;

      list[index] = updatedItem;
      const next = { ...prev, [section]: list };
      if (section === 'experiences' || section === 'experience') {
        next.experiences = list;
        next.experience = list;
      }
      if (section === 'additional_info' || section === 'additionalInfo') {
        next.additional_info = list;
        next.additionalInfo = list;
      }
      return next;
    });
  };

  const removeItem = (section, index) => {
    setProfileData((prev) => {
      const currentList = prev[section] || (section === 'experiences' ? prev.experience : (section === 'additional_info' ? prev.additionalInfo : [])) || [];
      const list = [...currentList];
      list.splice(index, 1);
      const next = { ...prev, [section]: list };
      if (section === 'experiences' || section === 'experience') {
        next.experiences = list;
        next.experience = list;
      }
      if (section === 'additional_info' || section === 'additionalInfo') {
        next.additional_info = list;
        next.additionalInfo = list;
      }
      return next;
    });
  };

  /* OBJECTIVE 2 & 3: Immutable Experience & Project Bullet Points CRUD Handlers */
  const addExperienceBullet = (expIndex) => {
    setProfileData((prev) => {
      const list = [...(prev.experiences || prev.experience || [])];
      const exp = { ...list[expIndex] };
      const rawBullets = (Array.isArray(exp.bulletPoints) && exp.bulletPoints.length > 0)
        ? exp.bulletPoints
        : (Array.isArray(exp.highlights) && exp.highlights.length > 0
            ? exp.highlights
            : (Array.isArray(exp.description) ? exp.description : (exp.description ? exp.description.split('\n') : [])));
      const bullets = [...rawBullets, ''];
      exp.bulletPoints = bullets;
      exp.highlights = bullets;
      exp.description = bullets;
      list[expIndex] = exp;
      return { ...prev, experiences: list, experience: list };
    });
  };

  const updateExperienceBullet = (expIndex, bulletIndex, value) => {
    setProfileData((prev) => {
      const list = [...(prev.experiences || prev.experience || [])];
      const exp = { ...list[expIndex] };
      const rawBullets = (Array.isArray(exp.bulletPoints) && exp.bulletPoints.length > 0)
        ? exp.bulletPoints
        : (Array.isArray(exp.highlights) && exp.highlights.length > 0
            ? exp.highlights
            : (Array.isArray(exp.description) ? exp.description : (exp.description ? exp.description.split('\n') : [])));
      const bullets = rawBullets.map((item, idx) => (idx === bulletIndex ? value : item));
      exp.bulletPoints = bullets;
      exp.highlights = bullets;
      exp.description = bullets;
      list[expIndex] = exp;
      return { ...prev, experiences: list, experience: list };
    });
  };

  const removeExperienceBullet = (expIndex, bulletIndex) => {
    setProfileData((prev) => {
      const list = [...(prev.experiences || prev.experience || [])];
      const exp = { ...list[expIndex] };
      const rawBullets = (Array.isArray(exp.bulletPoints) && exp.bulletPoints.length > 0)
        ? exp.bulletPoints
        : (Array.isArray(exp.highlights) && exp.highlights.length > 0
            ? exp.highlights
            : (Array.isArray(exp.description) ? exp.description : (exp.description ? exp.description.split('\n') : [])));
      const bullets = rawBullets.filter((_, idx) => idx !== bulletIndex);
      exp.bulletPoints = bullets;
      exp.highlights = bullets;
      exp.description = bullets;
      list[expIndex] = exp;
      return { ...prev, experiences: list, experience: list };
    });
  };

  const addProjectBullet = (projIndex) => {
    setProfileData((prev) => {
      const list = [...(prev.projects || [])];
      const proj = { ...list[projIndex] };
      const rawBullets = (Array.isArray(proj.bulletPoints) && proj.bulletPoints.length > 0)
        ? proj.bulletPoints
        : ((Array.isArray(proj.highlights) && proj.highlights.length > 0)
            ? proj.highlights
            : (Array.isArray(proj.bullet_points) && proj.bullet_points.length > 0
                ? proj.bullet_points
                : (proj.description ? (Array.isArray(proj.description) ? proj.description : proj.description.split('\n')) : [])));
      const bullets = [...rawBullets, ''];
      proj.bulletPoints = bullets;
      proj.highlights = bullets;
      proj.bullet_points = bullets;
      proj.description = bullets;
      list[projIndex] = proj;
      return { ...prev, projects: list };
    });
  };

  const updateProjectBullet = (projIndex, bulletIndex, value) => {
    setProfileData((prev) => {
      const list = [...(prev.projects || [])];
      const proj = { ...list[projIndex] };
      const rawBullets = (Array.isArray(proj.bulletPoints) && proj.bulletPoints.length > 0)
        ? proj.bulletPoints
        : ((Array.isArray(proj.highlights) && proj.highlights.length > 0)
            ? proj.highlights
            : (Array.isArray(proj.bullet_points) && proj.bullet_points.length > 0
                ? proj.bullet_points
                : (proj.description ? (Array.isArray(proj.description) ? proj.description : proj.description.split('\n')) : [])));
      const bullets = rawBullets.map((item, idx) => (idx === bulletIndex ? value : item));
      proj.bulletPoints = bullets;
      proj.highlights = bullets;
      proj.bullet_points = bullets;
      proj.description = bullets;
      list[projIndex] = proj;
      return { ...prev, projects: list };
    });
  };

  const removeProjectBullet = (projIndex, bulletIndex) => {
    setProfileData((prev) => {
      const list = [...(prev.projects || [])];
      const proj = { ...list[projIndex] };
      const rawBullets = (Array.isArray(proj.bulletPoints) && proj.bulletPoints.length > 0)
        ? proj.bulletPoints
        : ((Array.isArray(proj.highlights) && proj.highlights.length > 0)
            ? proj.highlights
            : (Array.isArray(proj.bullet_points) && proj.bullet_points.length > 0
                ? proj.bullet_points
                : (proj.description ? (Array.isArray(proj.description) ? proj.description : proj.description.split('\n')) : [])));
      const bullets = rawBullets.filter((_, idx) => idx !== bulletIndex);
      proj.bulletPoints = bullets;
      proj.highlights = bullets;
      proj.bullet_points = bullets;
      proj.description = bullets;
      list[projIndex] = proj;
      return { ...prev, projects: list };
    });
  };

  const addLeadershipBullet = (leadIndex) => {
    setProfileData((prev) => {
      const list = [...(prev.leadership || [])];
      const lead = { ...list[leadIndex] };
      const rawBullets = (Array.isArray(lead.bulletPoints) && lead.bulletPoints.length > 0)
        ? lead.bulletPoints
        : (Array.isArray(lead.highlights) && lead.highlights.length > 0
            ? lead.highlights
            : (Array.isArray(lead.description) ? lead.description : (lead.description ? lead.description.split('\n') : [])));
      const bullets = [...rawBullets, ''];
      lead.bulletPoints = bullets;
      lead.highlights = bullets;
      lead.description = bullets;
      list[leadIndex] = lead;
      return { ...prev, leadership: list };
    });
  };

  const updateLeadershipBullet = (leadIndex, bulletIndex, value) => {
    setProfileData((prev) => {
      const list = [...(prev.leadership || [])];
      const lead = { ...list[leadIndex] };
      const rawBullets = (Array.isArray(lead.bulletPoints) && lead.bulletPoints.length > 0)
        ? lead.bulletPoints
        : (Array.isArray(lead.highlights) && lead.highlights.length > 0
            ? lead.highlights
            : (Array.isArray(lead.description) ? lead.description : (lead.description ? lead.description.split('\n') : [])));
      const bullets = rawBullets.map((item, idx) => (idx === bulletIndex ? value : item));
      lead.bulletPoints = bullets;
      lead.highlights = bullets;
      lead.description = bullets;
      list[leadIndex] = lead;
      return { ...prev, leadership: list };
    });
  };

  const removeLeadershipBullet = (leadIndex, bulletIndex) => {
    setProfileData((prev) => {
      const list = [...(prev.leadership || [])];
      const lead = { ...list[leadIndex] };
      const rawBullets = (Array.isArray(lead.bulletPoints) && lead.bulletPoints.length > 0)
        ? lead.bulletPoints
        : (Array.isArray(lead.highlights) && lead.highlights.length > 0
            ? lead.highlights
            : (Array.isArray(lead.description) ? lead.description : (lead.description ? lead.description.split('\n') : [])));
      const bullets = rawBullets.filter((_, idx) => idx !== bulletIndex);
      lead.bulletPoints = bullets;
      lead.highlights = bullets;
      lead.description = bullets;
      list[leadIndex] = lead;
      return { ...prev, leadership: list };
    });
  };

  const addAchievementBullet = (achIndex) => {
    setProfileData((prev) => {
      const list = [...(prev.achievements || [])];
      const ach = { ...list[achIndex] };
      const rawBullets = (Array.isArray(ach.bulletPoints) && ach.bulletPoints.length > 0)
        ? ach.bulletPoints
        : (Array.isArray(ach.highlights) && ach.highlights.length > 0
            ? ach.highlights
            : (Array.isArray(ach.description) ? ach.description : (ach.description ? String(ach.description).split('\n') : [])));
      const bullets = [...rawBullets, ''];
      ach.bulletPoints = bullets;
      ach.highlights = bullets;
      ach.description = bullets;
      list[achIndex] = ach;
      return { ...prev, achievements: list };
    });
  };

  const updateAchievementBullet = (achIndex, bulletIndex, value) => {
    setProfileData((prev) => {
      const list = [...(prev.achievements || [])];
      const ach = { ...list[achIndex] };
      const rawBullets = (Array.isArray(ach.bulletPoints) && ach.bulletPoints.length > 0)
        ? ach.bulletPoints
        : (Array.isArray(ach.highlights) && ach.highlights.length > 0
            ? ach.highlights
            : (Array.isArray(ach.description) ? ach.description : (ach.description ? String(ach.description).split('\n') : [])));
      const bullets = rawBullets.map((item, idx) => (idx === bulletIndex ? value : item));
      ach.bulletPoints = bullets;
      ach.highlights = bullets;
      ach.description = bullets;
      list[achIndex] = ach;
      return { ...prev, achievements: list };
    });
  };

  const removeAchievementBullet = (achIndex, bulletIndex) => {
    setProfileData((prev) => {
      const list = [...(prev.achievements || [])];
      const ach = { ...list[achIndex] };
      const rawBullets = (Array.isArray(ach.bulletPoints) && ach.bulletPoints.length > 0)
        ? ach.bulletPoints
        : (Array.isArray(ach.highlights) && ach.highlights.length > 0
            ? ach.highlights
            : (Array.isArray(ach.description) ? ach.description : (ach.description ? String(ach.description).split('\n') : [])));
      const bullets = rawBullets.filter((_, idx) => idx !== bulletIndex);
      ach.bulletPoints = bullets;
      ach.highlights = bullets;
      ach.description = bullets;
      list[achIndex] = ach;
      return { ...prev, achievements: list };
    });
  };

  const addAdditionalInfoBullet = (infoIndex) => {
    setProfileData((prev) => {
      const list = [...(prev.additional_info || [])];
      const item = { ...list[infoIndex] };
      const rawBullets = (Array.isArray(item.bulletPoints) && item.bulletPoints.length > 0)
        ? item.bulletPoints
        : (Array.isArray(item.highlights) && item.highlights.length > 0
            ? item.highlights
            : (Array.isArray(item.details) ? item.details : (Array.isArray(item.description) ? item.description : ((item.details || item.description) ? String(item.details || item.description).split('\n') : []))));
      const bullets = [...rawBullets, ''];
      item.bulletPoints = bullets;
      item.highlights = bullets;
      item.details = bullets;
      item.description = bullets;
      list[infoIndex] = item;
      return { ...prev, additional_info: list, additionalInfo: list };
    });
  };

  const updateAdditionalInfoBullet = (infoIndex, bulletIndex, value) => {
    setProfileData((prev) => {
      const list = [...(prev.additional_info || prev.additionalInfo || [])];
      const item = { ...list[infoIndex] };
      const rawBullets = (Array.isArray(item.bulletPoints) && item.bulletPoints.length > 0)
        ? item.bulletPoints
        : (Array.isArray(item.highlights) && item.highlights.length > 0
            ? item.highlights
            : (Array.isArray(item.details) ? item.details : (Array.isArray(item.description) ? item.description : ((item.details || item.description) ? String(item.details || item.description).split('\n') : []))));
      const bullets = rawBullets.map((b, idx) => (idx === bulletIndex ? value : b));
      item.bulletPoints = bullets;
      item.highlights = bullets;
      item.details = bullets;
      item.description = bullets;
      list[infoIndex] = item;
      return { ...prev, additional_info: list, additionalInfo: list };
    });
  };

  const removeAdditionalInfoBullet = (infoIndex, bulletIndex) => {
    setProfileData((prev) => {
      const list = [...(prev.additional_info || prev.additionalInfo || [])];
      const item = { ...list[infoIndex] };
      const rawBullets = (Array.isArray(item.bulletPoints) && item.bulletPoints.length > 0)
        ? item.bulletPoints
        : (Array.isArray(item.highlights) && item.highlights.length > 0
            ? item.highlights
            : (Array.isArray(item.details) ? item.details : (Array.isArray(item.description) ? item.description : ((item.details || item.description) ? String(item.details || item.description).split('\n') : []))));
      const bullets = rawBullets.filter((_, idx) => idx !== bulletIndex);
      item.bulletPoints = bullets;
      item.highlights = bullets;
      item.details = bullets;
      item.description = bullets;
      list[infoIndex] = item;
      return { ...prev, additional_info: list, additionalInfo: list };
    });
  };

  if (loading) {
    return (
      <div className="min-h-[450px] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-zinc-600 dark:text-zinc-400">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-600 dark:text-indigo-400" />
          <p className="text-zinc-700 dark:text-zinc-300 text-sm font-semibold">Loading AI Resume Builder...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:h-[calc(100vh-8.5rem)] lg:overflow-hidden space-y-4 text-zinc-900 dark:text-zinc-100">
      {/* Dedicated AI Parsing Loading State Modal */}
      <AiParsingModal isOpen={uploading} fileName={selectedFile?.name} progress={uploadProgress} currentStep={uploadStep} />
      {/* Action Header & Global Notification */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-3 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white">AI Resume Builder</h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">Edit your parsed resume profile or upload a new file.</p>
        </div>

        <button
          type="button"
          onClick={handleSaveProfile}
          disabled={saving}
          className="px-3.5 py-1.5 bg-gray-900 hover:bg-gray-800 text-white rounded text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          {saving ? 'Saving...' : 'Save Changes'}
          {hasUnsavedChanges && !saving && (
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse ml-0.5" title="Unsaved changes pending save" />
          )}
        </button>
      </div>

      {/* Unsaved Local Draft Restoration Banner */}
      {pendingDraft && (
        <div className="p-3 rounded border border-amber-300 bg-amber-50 text-amber-900 flex items-center justify-between text-xs shadow-xs shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Unsaved Draft Detected:</strong> We found uncommitted changes saved on{' '}
              {new Date(pendingDraft.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
              ({new Date(pendingDraft.savedAt).toLocaleDateString()}).
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRestoreDraft}
              className="px-2.5 py-1 bg-amber-700 hover:bg-amber-800 text-white rounded text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Restore Draft
            </button>
            <button
              type="button"
              onClick={handleDiscardDraft}
              className="px-2 py-1 text-amber-800 hover:text-amber-950 text-[11px] font-medium transition-colors cursor-pointer"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Global Notification Banner */}
      {message.text && (
        <div
          className={`p-3 rounded border flex items-center justify-between text-xs shrink-0 ${
            message.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {message.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setMessage({ type: '', text: '' })}
            className="text-[11px] opacity-70 hover:opacity-100 underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mobile Segmented View Mode Toggle (<1024px) */}
      <div className="flex lg:hidden bg-zinc-200 dark:bg-zinc-800/80 p-1 rounded-xl border border-zinc-300 dark:border-zinc-700 shadow-2xs mb-2 shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab('editor')}
          className={`flex-1 py-2 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === 'editor'
              ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          <Edit3 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>Editor & Upload</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-2 text-xs font-bold rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === 'preview'
              ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          <Eye className="w-3.5 h-3.5 text-indigo-600" />
          <span>Live Preview</span>
        </button>
      </div>

      {/* 2-Column Split Screen Layout */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-5 relative items-start lg:items-stretch">
        {/* LEFT COLUMN: Upload Area & Modular Editor */}
        <div className={`w-full lg:w-1/2 h-auto lg:h-full lg:overflow-y-auto pr-0 lg:pr-3 pb-8 custom-scrollbar space-y-4 ${
          mobileTab === 'editor' ? 'block' : 'hidden lg:block'
        }`}>
          {/* Real-Time ATS Keyword Tracker Tray */}
          <AtsKeywordTracker 
            profileData={profileData} 
            onAddSkill={handleAddKeywordSkill} 
            onAddProject={handleAddProjectBlueprint} 
          />

          {/* Resume Upload Area */}
          <section className="bg-white dark:bg-zinc-900/60 rounded-xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm relative transition-colors">
            <div className="flex flex-col gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold uppercase tracking-wider mb-0.5">
                  <Sparkles className="w-3.5 h-3.5" /> AI Resume Ingestion
                </div>
                <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Upload Resume File</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-[11px] mt-0.5">
                  Upload your resume (PDF/JPEG/PNG/TXT) to extract data directly into the editor and live preview.
                </p>
              </div>

              <form onSubmit={handleUpload} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="file"
                    accept=".pdf,.jpeg,.jpg,.png,.txt"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                    className="hidden"
                    id="resume-file-input"
                  />
                  <label
                    htmlFor="resume-file-input"
                    className="w-full flex items-center justify-between bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600 rounded-lg px-3.5 py-2 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer transition-colors"
                  >
                    <span className="truncate max-w-[200px]">
                      {selectedFile ? selectedFile.name : 'Choose PDF, JPEG, PNG, or TXT file...'}
                    </span>
                    <span className="bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded px-2 py-0.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 shrink-0">
                      Browse
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={uploading || !selectedFile}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-4 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer shadow-2xs shrink-0"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Parsing...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      Parse
                    </>
                  )}
                </button>
              </form>
            </div>

            {uploading && (
              <div className="mt-3 p-2 rounded bg-blue-50 border border-blue-200 flex items-center gap-2 animate-pulse">
                <Loader2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-spin shrink-0" />
                <p className="text-[11px] font-medium text-blue-800">
                  Extracting profile data...
                </p>
              </div>
            )}
          </section>

          {/* Modular Profile Editor Cards */}
          <div className="space-y-4">
            {/* Resume Document Naming Banner */}
            <div className="bg-white dark:bg-zinc-900/60 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-1.5 transition-colors">
              <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                Resume Document Name
              </label>
              <input
                type="text"
                value={resumeTitle}
                onChange={(e) => setResumeTitle(e.target.value)}
                placeholder="e.g. Full Stack Resume - PDF, Software Engineer 2026"
                className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-300 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
              />
            </div>

            {/* Reorder Sections Control Panel */}
            <div className="bg-white dark:bg-zinc-900/60 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-2.5 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-900 dark:text-white">
                  <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Reorder Resume Sections</span>
                </div>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">Controls Live Preview & LaTeX Export</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                {sectionOrder.map((secKey, idx) => {
                  const meta = {
                    summary: 'Professional Summary',
                    experience: 'Work Experience',
                    projects: 'Projects',
                    education: 'Education',
                    certifications: 'Certifications',
                    skills: 'Technical Skills',
                    leadership: 'Leadership',
                    achievements: 'Achievements',
                    additionalInfo: 'Additional Info',
                  }[secKey] || secKey;

                  return (
                    <div
                      key={secKey}
                      className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200"
                    >
                      <span className="truncate font-medium text-[11px]">
                        <span className="text-zinc-400 dark:text-zinc-500 mr-1 font-mono text-[10px]">{idx + 1}.</span>
                        {meta}
                      </span>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveSection(idx, 'up')}
                          className="p-1.5 sm:p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700 disabled:opacity-20 disabled:hover:bg-transparent rounded text-zinc-600 dark:text-zinc-400 transition-colors cursor-pointer min-w-[28px] min-h-[28px] flex items-center justify-center focus-visible:ring-2 focus-visible:ring-blue-600 outline-none"
                          title="Move Up"
                          aria-label={`Move ${meta} section up`}
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === sectionOrder.length - 1}
                          onClick={() => moveSection(idx, 'down')}
                          className="p-1.5 sm:p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700 disabled:opacity-20 disabled:hover:bg-transparent rounded text-zinc-600 dark:text-zinc-400 transition-colors cursor-pointer min-w-[28px] min-h-[28px] flex items-center justify-center focus-visible:ring-2 focus-visible:ring-blue-600 outline-none"
                          title="Move Down"
                          aria-label={`Move ${meta} section down`}
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Modular Profile Editor</h2>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">Real-time updates</span>
            </div>

            {/* Personal Info Card */}
            <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-3.5 shadow-sm transition-colors">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-xs border-b border-zinc-200 dark:border-zinc-800 pb-2">
                <User className="w-4 h-4" />
                <span>Personal Information</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profileData.personal_info?.full_name || ''}
                    onChange={(e) => updatePersonalInfo('full_name', e.target.value)}
                    placeholder="e.g. Alex Morgan"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Professional Title</label>
                  <input
                    type="text"
                    value={profileData.personal_info?.title || ''}
                    onChange={(e) => updatePersonalInfo('title', e.target.value)}
                    placeholder="e.g. Senior Software Engineer"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Email</label>
                  <input
                    type="email"
                    value={profileData.personal_info?.email || ''}
                    onChange={(e) => updatePersonalInfo('email', e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Phone</label>
                  <input
                    type="text"
                    value={profileData.personal_info?.phone || ''}
                    onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                    placeholder="+1 (555) 019-2834"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Location</label>
                  <input
                    type="text"
                    value={profileData.personal_info?.location || ''}
                    onChange={(e) => updatePersonalInfo('location', e.target.value)}
                    placeholder="San Francisco, CA"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">GitHub URL</label>
                  <input
                    type="text"
                    value={profileData.personal_info?.github_url || ''}
                    onChange={(e) => updatePersonalInfo('github_url', e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">LinkedIn URL</label>
                  <input
                    type="text"
                    value={profileData.personal_info?.linkedin_url || ''}
                    onChange={(e) => updatePersonalInfo('linkedin_url', e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Website / Portfolio</label>
                  <input
                    type="text"
                    value={profileData.personal_info?.website_url || ''}
                    onChange={(e) => updatePersonalInfo('website_url', e.target.value)}
                    placeholder="https://alexmorgan.dev"
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Professional Summary</label>
                <textarea
                  rows={4}
                  value={profileData.personal_info?.summary ?? profileData.summary ?? ''}
                  onChange={(e) => updatePersonalInfo('summary', e.target.value)}
                  placeholder="Craft a concise professional summary highlighting key technical competencies and career achievements..."
                  className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg p-3 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 outline-none resize-y font-sans transition-colors"
                />
              </div>
            </div>

            {/* Technical Skills Editor Card */}
            <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-3.5 shadow-sm transition-colors">
              <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-xs">
                  <Wrench className="w-4 h-4" />
                  <span>Technical Skills ({profileData.skills?.length || 0} Categories)</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem('skills', {
                      category: 'Languages & Frameworks',
                      items: [],
                    })
                  }
                  className="px-2.5 py-1 bg-white border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Add Skill Category
                </button>
              </div>

              {profileData.skills?.map((sk, idx) => (
                <div key={idx} className="bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <input
                      type="text"
                      placeholder="Skill Category (e.g., Languages, Frameworks, Cloud)"
                      value={sk.category || ''}
                      onChange={(e) => updateItem('skills', idx, 'category', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 font-semibold outline-none flex-1 mr-2 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => removeItem('skills', idx)}
                      className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Enter skills separated by commas or newlines (e.g. Python, React, FastAPI)..."
                    value={Array.isArray(sk.items) ? sk.items.join(', ') : (sk.items || '')}
                    onChange={(e) => updateItem('skills', idx, 'items', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg p-2.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none resize-none font-sans transition-colors"
                  />
                </div>
              ))}
            </div>

            {/* OBJECTIVE 1: Work Experience with Explicit Dynamic Bullet Point CRUD UI */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-xs">
                  <Briefcase className="w-4 h-4" />
                  <span>Work Experience ({profileData.experiences?.length || 0})</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem('experiences', {
                      company: 'Company Name',
                      role: 'Software Engineer',
                      start_date: '2022',
                      end_date: 'Present',
                      description: ['Spearheaded microservice development', 'Optimized database queries'],
                      highlights: [],
                    })
                  }
                  className="px-2.5 py-1 bg-white border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Add Experience
                </button>
              </div>

              {profileData.experiences?.map((exp, idx) => (
                <div key={idx} className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-3 shadow-sm transition-colors">
                  <div className="flex justify-between items-center border-b border-zinc-200 dark:border-zinc-800 pb-2">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Experience #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeItem('experiences', idx)}
                      className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Company"
                      value={exp.company || ''}
                      onChange={(e) => updateItem('experiences', idx, 'company', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Role Title"
                      value={exp.role || ''}
                      onChange={(e) => updateItem('experiences', idx, 'role', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Start Date"
                      value={exp.start_date || ''}
                      onChange={(e) => updateItem('experiences', idx, 'start_date', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="End Date"
                      value={exp.end_date || ''}
                      onChange={(e) => updateItem('experiences', idx, 'end_date', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                  </div>

                  {/* Objective 1: Explicit Bullet Points List with Add/Remove/Update Handlers */}
                  <div className="space-y-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                        Bullet Points / Key Responsibilities
                      </label>
                      <button
                        type="button"
                        onClick={() => addExperienceBullet(idx)}
                        className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/40 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add Bullet Point
                      </button>
                    </div>

                    {(() => {
                      const bullets = (Array.isArray(exp.bulletPoints) && exp.bulletPoints.length > 0)
                        ? exp.bulletPoints
                        : (Array.isArray(exp.highlights) && exp.highlights.length > 0
                            ? exp.highlights
                            : (Array.isArray(exp.description)
                                ? exp.description
                                : (exp.description ? exp.description.split('\n') : [])));

                      if (bullets.length === 0) {
                        return (
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 italic">No bullet points added yet. Click "+ Add Bullet Point" to add lines.</p>
                        );
                      }

                      return (
                        <div className="space-y-1.5">
                          {bullets.map((bulletStr, bIdx) => (
                            <div key={bIdx} className="flex items-center gap-1.5">
                              <span className="text-blue-600 font-bold text-xs shrink-0">•</span>
                              <input
                                type="text"
                                placeholder={`Bullet point #${bIdx + 1}...`}
                                value={bulletStr}
                                onChange={(e) => updateExperienceBullet(idx, bIdx, e.target.value)}
                                className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors flex-1 font-sans"
                              />
                              <button
                                type="button"
                                onClick={() => removeExperienceBullet(idx, bIdx)}
                                className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer shrink-0"
                                title="Remove bullet point"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              ))}
            </div>

            {/* Education */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-xs">
                  <GraduationCap className="w-4 h-4" />
                  <span>Education ({profileData.education?.length || 0})</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem('education', {
                      institution: 'University',
                      degree: 'Bachelor of Science',
                      field_of_study: 'Computer Science',
                      start_date: '2019',
                      end_date: '2023',
                      gpa: '',
                    })
                  }
                  className="px-2.5 py-1 bg-white border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Add Item
                </button>
              </div>

              {profileData.education?.map((edu, idx) => (
                <div key={idx} className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-2.5 shadow-sm transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Education #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeItem('education', idx)}
                      className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Institution"
                      value={edu.institution || ''}
                      onChange={(e) => updateItem('education', idx, 'institution', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Degree"
                      value={edu.degree || ''}
                      onChange={(e) => updateItem('education', idx, 'degree', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Field of Study"
                      value={edu.field_of_study || ''}
                      onChange={(e) => updateItem('education', idx, 'field_of_study', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="GPA"
                      value={edu.gpa || ''}
                      onChange={(e) => updateItem('education', idx, 'gpa', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Start Date (e.g., 2019)"
                      value={edu.start_date || edu.startDate || ''}
                      onChange={(e) => updateItem('education', idx, 'start_date', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="End Date (e.g., 2023 or Present)"
                      value={edu.end_date || edu.endDate || ''}
                      onChange={(e) => updateItem('education', idx, 'end_date', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Key Projects */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-xs">
                  <Code2 className="w-4 h-4" />
                  <span>Projects ({profileData.projects?.length || 0})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsGithubModalOpen(true)}
                    className="px-2.5 py-1 bg-white border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                    title="Import repositories directly from GitHub"
                  >
                    <GithubIcon className="w-3.5 h-3.5 text-zinc-800 dark:text-zinc-200" />
                    <span>Import GitHub</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      addItem('projects', {
                        title: 'Project Title',
                        bulletPoints: [''],
                        highlights: [''],
                        bullet_points: [''],
                        description: [''],
                        technologies: [],
                        repo_url: '',
                        live_url: '',
                      })
                    }
                    className="px-2.5 py-1 bg-white border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Add Project
                  </button>
                </div>
              </div>

              {profileData.projects?.map((proj, idx) => (
                <div key={idx} className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-2.5 shadow-sm transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Project #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeItem('projects', idx)}
                      className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Project Title"
                      value={proj.title || proj.name || ''}
                      onChange={(e) => updateItem('projects', idx, 'title', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Technologies (comma separated)"
                      value={Array.isArray(proj.technologies) ? proj.technologies.join(', ') : (proj.technologies || '')}
                      onChange={(e) => updateItem('projects', idx, 'technologies', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                  </div>

                  {/* GitHub & Live Demo URL Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <input 
                      type="url" 
                      placeholder="GitHub URL (optional)" 
                      value={proj.githubUrl || proj.repo_url || ''}
                      onChange={(e) => updateItem('projects', idx, 'repo_url', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input 
                      type="url" 
                      placeholder="Live Demo URL (optional)" 
                      value={proj.liveUrl || proj.live_url || ''}
                      onChange={(e) => updateItem('projects', idx, 'live_url', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                  </div>

                  {/* Objective 3: Explicit Project Bullet Points List with Add/Remove/Update Handlers */}
                  <div className="space-y-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                        Project Highlights / Bullet Points
                      </label>
                      <button
                        type="button"
                        onClick={() => addProjectBullet(idx)}
                        className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/40 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add Bullet Point
                      </button>
                    </div>

                    {(() => {
                      const bullets = Array.isArray(proj.highlights) && proj.highlights.length > 0
                        ? proj.highlights
                        : (Array.isArray(proj.bullet_points) && proj.bullet_points.length > 0
                            ? proj.bullet_points
                            : (proj.description
                                ? (Array.isArray(proj.description) ? proj.description : proj.description.split('\n'))
                                : []));

                      if (bullets.length === 0) {
                        return (
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 italic">No bullet points added yet. Click "+ Add Bullet Point" to add lines.</p>
                        );
                      }

                      return (
                        <div className="space-y-1.5">
                          {bullets.map((bulletStr, bIdx) => (
                            <div key={bIdx} className="flex items-center gap-1.5">
                              <span className="text-blue-600 font-bold text-xs shrink-0">•</span>
                              <input
                                type="text"
                                placeholder={`Project highlight #${bIdx + 1}...`}
                                value={bulletStr}
                                onChange={(e) => updateProjectBullet(idx, bIdx, e.target.value)}
                                className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors flex-1 font-sans"
                              />
                              <button
                                type="button"
                                onClick={() => removeProjectBullet(idx, bIdx)}
                                className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer shrink-0"
                                title="Remove bullet point"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              ))}
            </div>

            {/* Certifications Section */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-xs">
                  <Award className="w-4 h-4" />
                  <span>Certifications ({profileData.certifications?.length || 0})</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem('certifications', {
                      name: 'AWS Certified Solutions Architect',
                      issuer: 'Amazon Web Services',
                      issue_date: '2024',
                      expiration_date: '2027',
                      credential_url: '',
                    })
                  }
                  className="px-2.5 py-1 bg-white border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Add Certification
                </button>
              </div>

              {profileData.certifications?.map((cert, idx) => (
                <div key={idx} className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-2.5 shadow-sm transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Certification #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeItem('certifications', idx)}
                      className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Certification Name (e.g. AWS Certified)"
                      value={cert.name || ''}
                      onChange={(e) => updateItem('certifications', idx, 'name', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Issuer (e.g. Amazon)"
                      value={cert.issuer || ''}
                      onChange={(e) => updateItem('certifications', idx, 'issuer', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Issue Date (issue_date)"
                      value={cert.issue_date || cert.date || ''}
                      onChange={(e) => updateItem('certifications', idx, 'issue_date', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Expiration Date (expiration_date)"
                      value={cert.expiration_date || ''}
                      onChange={(e) => updateItem('certifications', idx, 'expiration_date', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Credential URL (for verification)"
                    value={cert.credential_url || cert.link || cert.url || cert.credentialUrl || ''}
                    onChange={(e) => updateItem('certifications', idx, 'credential_url', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                  />
                </div>
              ))}
            </div>

            {/* Achievements & Awards Section */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-xs">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  <span>Achievements & Honors ({profileData.achievements?.length || 0})</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem('achievements', {
                      title: 'First Place - AI Hackathon',
                      bulletPoints: ['Built an end-to-end full-stack agentic platform and won 1st prize.'],
                      highlights: ['Built an end-to-end full-stack agentic platform and won 1st prize.'],
                      description: ['Built an end-to-end full-stack agentic platform and won 1st prize.'],
                    })
                  }
                  className="px-2.5 py-1 bg-white border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Add Achievement
                </button>
              </div>

              {profileData.achievements?.map((ach, idx) => (
                <div key={idx} className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-2.5 shadow-sm transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Achievement #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeItem('achievements', idx)}
                      className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <input
                      type="text"
                      placeholder="Achievement Title (e.g. First Place - AI Hackathon)"
                      value={typeof ach === 'string' ? ach : (ach.title || '')}
                      onChange={(e) => updateItem('achievements', idx, 'title', e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />

                    {/* Dynamic Bullet Point Management */}
                    <div className="space-y-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                          Bullet Points / Key Details
                        </label>
                        <button
                          type="button"
                          onClick={() => addAchievementBullet(idx)}
                          className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/40 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add Bullet Point
                        </button>
                      </div>

                      {(() => {
                        const bullets = (Array.isArray(ach.bulletPoints) && ach.bulletPoints.length > 0)
                          ? ach.bulletPoints
                          : (Array.isArray(ach.highlights) && ach.highlights.length > 0
                              ? ach.highlights
                              : (Array.isArray(ach.description)
                                  ? ach.description
                                  : (ach.description ? String(ach.description).split('\n') : [])));

                        if (bullets.length === 0) {
                          return (
                            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 italic">No bullet points added yet. Click "+ Add Bullet Point" to add lines.</p>
                          );
                        }

                        return (
                          <div className="space-y-1.5">
                            {bullets.map((bulletStr, bIdx) => (
                              <div key={bIdx} className="flex items-center gap-1.5">
                                <span className="text-blue-600 font-bold text-xs shrink-0">•</span>
                                <input
                                  type="text"
                                  placeholder={`Bullet point #${bIdx + 1}...`}
                                  value={bulletStr}
                                  onChange={(e) => updateAchievementBullet(idx, bIdx, e.target.value)}
                                  className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors flex-1 font-sans"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeAchievementBullet(idx, bIdx)}
                                  className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer shrink-0"
                                  title="Remove bullet point"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Leadership & Activities */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-xs">
                  <Users className="w-4 h-4" />
                  <span>Leadership & Activities ({profileData.leadership?.length || 0})</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem('leadership', {
                      role: 'Lead Developer / VP Student Body',
                      organization: 'Tech Community / Club',
                      startDate: '',
                      endDate: '',
                      bulletPoints: ['Led technical workshops and managed student developer teams.'],
                      highlights: ['Led technical workshops and managed student developer teams.'],
                      description: ['Led technical workshops and managed student developer teams.'],
                    })
                  }
                  className="px-2.5 py-1 bg-white border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Add Leadership
                </button>
              </div>

              {profileData.leadership?.map((lead, idx) => (
                <div key={idx} className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-2.5 shadow-sm transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Leadership #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeItem('leadership', idx)}
                      className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Role (e.g. President / Founder)"
                      value={lead.role || ''}
                      onChange={(e) => updateItem('leadership', idx, 'role', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="Organization (e.g. ACM Student Chapter)"
                      value={lead.organization || ''}
                      onChange={(e) => updateItem('leadership', idx, 'organization', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Start Date (e.g., Sep 2025)"
                      value={lead.startDate || lead.start_date || ''}
                      onChange={(e) => updateItem('leadership', idx, 'start_date', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                    <input
                      type="text"
                      placeholder="End Date (e.g., May 2026)"
                      value={lead.endDate || lead.end_date || ''}
                      onChange={(e) => updateItem('leadership', idx, 'end_date', e.target.value)}
                      className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                    />
                  </div>

                  {/* Dynamic Bullet Point Management */}
                  <div className="space-y-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                        Bullet Points / Key Contributions
                      </label>
                      <button
                        type="button"
                        onClick={() => addLeadershipBullet(idx)}
                        className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/40 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add Bullet Point
                      </button>
                    </div>

                    {(() => {
                      const bullets = (Array.isArray(lead.bulletPoints) && lead.bulletPoints.length > 0)
                        ? lead.bulletPoints
                        : (Array.isArray(lead.highlights) && lead.highlights.length > 0
                            ? lead.highlights
                            : (Array.isArray(lead.description)
                                ? lead.description
                                : (lead.description ? lead.description.split('\n') : [])));

                      if (bullets.length === 0) {
                        return (
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 italic">No bullet points added yet. Click "+ Add Bullet Point" to add lines.</p>
                        );
                      }

                      return (
                        <div className="space-y-1.5">
                          {bullets.map((bulletStr, bIdx) => (
                            <div key={bIdx} className="flex items-center gap-1.5">
                              <span className="text-blue-600 font-bold text-xs shrink-0">•</span>
                              <input
                                type="text"
                                placeholder={`Bullet point #${bIdx + 1}...`}
                                value={bulletStr}
                                onChange={(e) => updateLeadershipBullet(idx, bIdx, e.target.value)}
                                className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors flex-1 font-sans"
                              />
                              <button
                                type="button"
                                onClick={() => removeLeadershipBullet(idx, bIdx)}
                                className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer shrink-0"
                                title="Remove bullet point"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              ))}
            </div>

            {/* Additional Information */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-xs">
                  <Info className="w-4 h-4" />
                  <span>Additional Information ({Array.isArray(profileData.additional_info) ? profileData.additional_info.length : 1})</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem('additional_info', {
                      category: 'Languages & Interests',
                      bulletPoints: ['English (Native), Telugu (Native)', 'Competitive Programming, Open Source Contributing'],
                      highlights: ['English (Native), Telugu (Native)', 'Competitive Programming, Open Source Contributing'],
                      details: ['English (Native), Telugu (Native)', 'Competitive Programming, Open Source Contributing'],
                      description: ['English (Native), Telugu (Native)', 'Competitive Programming, Open Source Contributing'],
                    })
                  }
                  className="px-2.5 py-1 bg-white border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Add Info Block
                </button>
              </div>

              {Array.isArray(profileData.additional_info) ? (
                profileData.additional_info.map((infoItem, idx) => (
                  <div key={idx} className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-2.5 shadow-sm transition-colors">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Additional Info #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeItem('additional_info', idx)}
                        className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Category / Heading (e.g. Languages / Clearance)"
                        value={typeof infoItem === 'string' ? 'Details' : (infoItem.category || '')}
                        onChange={(e) => updateItem('additional_info', idx, 'category', e.target.value)}
                        className="w-full bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors"
                      />

                      {/* Dynamic Bullet Point Management */}
                      <div className="space-y-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                            Bullet Points / Detail Items
                          </label>
                          <button
                            type="button"
                            onClick={() => addAdditionalInfoBullet(idx)}
                            className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/40 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" /> Add Bullet Point
                          </button>
                        </div>

                        {(() => {
                          const bullets = (Array.isArray(infoItem.bulletPoints) && infoItem.bulletPoints.length > 0)
                            ? infoItem.bulletPoints
                            : (Array.isArray(infoItem.highlights) && infoItem.highlights.length > 0
                                ? infoItem.highlights
                                : (Array.isArray(infoItem.details)
                                    ? infoItem.details
                                    : (Array.isArray(infoItem.description)
                                        ? infoItem.description
                                        : ((infoItem.details || infoItem.description) ? String(infoItem.details || infoItem.description).split('\n') : []))));

                          if (bullets.length === 0) {
                            return (
                              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 italic">No bullet points added yet. Click "+ Add Bullet Point" to add lines.</p>
                            );
                          }

                          return (
                            <div className="space-y-1.5">
                              {bullets.map((bulletStr, bIdx) => (
                                <div key={bIdx} className="flex items-center gap-1.5">
                                  <span className="text-blue-600 font-bold text-xs shrink-0">•</span>
                                  <input
                                    type="text"
                                    placeholder={`Detail item #${bIdx + 1}...`}
                                    value={bulletStr}
                                    onChange={(e) => updateAdditionalInfoBullet(idx, bIdx, e.target.value)}
                                    className="bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-700 focus:bg-white dark:focus:bg-zinc-950 focus:border-indigo-600 dark:focus:border-indigo-400 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none transition-colors flex-1 font-sans"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => removeAdditionalInfoBullet(idx, bIdx)}
                                    className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-600 rounded transition-colors cursor-pointer shrink-0"
                                    title="Remove item"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                ))
              ) : null}
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: Real-Time Live Resume Preview */}
        <div className={`w-full lg:w-1/2 h-auto lg:h-full flex flex-col min-h-0 space-y-2 ${
          mobileTab === 'preview' ? 'block' : 'hidden lg:flex'
        }`}>
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">Live Resume Preview</h2>
            </div>

            {/* Template Selector Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 hidden sm:inline">Template:</span>
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 rounded px-2 py-1 outline-none focus:border-indigo-600 cursor-pointer shadow-2xs"
              >
                {templateOptions.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Template Container View */}
          <div className="rounded p-1 bg-zinc-100/70 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 shadow-sm min-w-0 flex-1 flex flex-col min-h-0 overflow-hidden">
            <ResumeLivePreview
              resumeData={{ ...profileData, sectionOrder }}
              selectedTemplate={selectedTemplate}
              onSelectTemplate={setSelectedTemplate}
            />
          </div>
        </div>
      </div>

      {/* Floating Sticky Save Bar (Enhancement 4.1) */}
      {hasUnsavedChanges && (
        <aside
          role="region"
          aria-label="Unsaved resume changes"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-zinc-900/95 dark:bg-zinc-800/95 text-white px-4 py-2.5 rounded-full shadow-2xl border border-zinc-700 dark:border-zinc-600 flex items-center gap-3 backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          <div className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-medium text-slate-200">Unsaved changes in draft</span>
          </div>
          <button
            type="button"
            onClick={handleSaveProfile}
            disabled={saving}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-full transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? 'Saving...' : 'Save Draft'}</span>
          </button>
        </aside>
      )}

      {/* GitHub Repository Importer Modal */}
      <GitHubRepoImporterModal
        isOpen={isGithubModalOpen}
        onClose={() => setIsGithubModalOpen(false)}
        onImport={handleImportGithubProjects}
        defaultUsername={profileData.personal_info?.github_url || ''}
      />
    </div>
  );
};

export default Dashboard;
