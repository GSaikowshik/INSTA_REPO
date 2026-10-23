import React, { useState, useMemo } from 'react';
import { 
  Target, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Plus, 
  Sparkles, 
  Briefcase, 
  Layers, 
  Code2, 
  Copy, 
  Check, 
  Lightbulb, 
  ArrowRight,
  Zap,
  FolderGit2
} from 'lucide-react';

// Comprehensive Targeted Role Intelligence Matrix
const ROLE_INTELLIGENCE = {
  'Full Stack Developer': {
    category: 'Full-Stack & Web Systems',
    keywords: [
      'React', 'JavaScript', 'TypeScript', 'Node.js', 'Python', 'REST API',
      'PostgreSQL', 'Git', 'Docker', 'Tailwind CSS', 'Redux', 'CI/CD', 'GraphQL',
      'WebSockets', 'Next.js', 'Microservices', 'Jest', 'Redis', 'State Management'
    ],
    recommendedSkills: [
      'TypeScript', 'Next.js', 'PostgreSQL', 'Docker', 'CI/CD Pipelines', 
      'Tailwind CSS', 'GraphQL', 'Redis', 'Unit Testing (Jest/Playwright)'
    ],
    projects: [
      {
        title: 'Real-Time Collaborative Document Canvas',
        category: 'Distributed Full-Stack',
        architecture: 'React 19, TypeScript, FastAPI, WebSockets, Redis, PostgreSQL',
        technologies: ['React', 'TypeScript', 'FastAPI', 'WebSockets', 'Redis', 'PostgreSQL'],
        brief: 'Architected collaborative editing canvas with conflict-free replicated data types (CRDTs), optimistic UI mutations, and sub-30ms socket broadcast synchronization.',
        bullets: [
          'Engineered real-time collaboration engine using WebSockets and Redis Pub/Sub, supporting 500+ concurrent editors per room.',
          'Implemented CRDT operational transform algorithm to eliminate merge conflicts during concurrent offline-to-online reconciliation.',
          'Reduced API payload latency by 45% using gzip compressed binary message encoding and client-side optimistic caching.'
        ]
      },
      {
        title: 'High-Throughput SaaS Billing & Multi-Tenant Engine',
        category: 'Cloud SaaS Platform',
        architecture: 'Next.js, Node.js, Stripe API, Docker, PostgreSQL, Tailwind CSS',
        technologies: ['Next.js', 'Node.js', 'PostgreSQL', 'Docker', 'Stripe', 'Tailwind CSS'],
        brief: 'Built enterprise multi-tenant subscription engine with automated invoice generation, webhook idempotency guards, and seat-based entitlement tiering.',
        bullets: [
          'Designed secure multi-tenant schema with PostgreSQL row-level security (RLS) guaranteeing strict organizational isolation.',
          'Integrated resilient Stripe payment webhooks with automated exponential backoff and replay-attack protection.',
          'Achieved 99.98% platform availability and 100% test coverage across financial transaction mutation routes.'
        ]
      }
    ]
  },
  'AI / ML Systems Engineer': {
    category: 'Artificial Intelligence & Machine Learning',
    keywords: [
      'Python', 'PyTorch', 'TensorFlow', 'LLM', 'Gemini API', 'LangChain',
      'LlamaIndex', 'Vector Databases', 'pgvector', 'ChromaDB', 'RAG',
      'Fine-Tuning', 'Hugging Face', 'Docker', 'FastAPI', 'NumPy', 'Pandas',
      'Prompt Engineering', 'Embeddings', 'Model Evaluation'
    ],
    recommendedSkills: [
      'Python', 'PyTorch', 'RAG Architecture', 'pgvector / Vector Search',
      'LangChain / LlamaIndex', 'Gemini / Claude APIs', 'FastAPI Inference', 'Fine-Tuning'
    ],
    projects: [
      {
        title: 'Autonomous Multi-Agent RAG Knowledge Engine',
        category: 'Generative AI Systems',
        architecture: 'Python, FastAPI, pgvector, LangChain, Gemini 1.5 Pro, Docker',
        technologies: ['Python', 'FastAPI', 'pgvector', 'LangChain', 'Gemini API', 'Docker'],
        brief: 'Built an enterprise document intelligence pipeline with hybrid dense/sparse vector retrieval (BM25 + Cosine), semantic reranking, and sub-90ms p99 context assembly.',
        bullets: [
          'Engineered asynchronous document parser processing 10,000+ complex technical PDFs with hierarchical markdown chunking.',
          'Reduced hallucination rates by 42% through bidirectional citation verification and automated semantic consistency guards.',
          'Optimized vector similarity search with pgvector HNSW indexing, reducing retrieval latency from 450ms to 24ms.'
        ]
      },
      {
        title: 'Streaming LLM Inference Gateway with Guardrails',
        category: 'Production AI Infrastructure',
        architecture: 'Python, FastAPI, Redis, Docker, Prometheus, Pydantic',
        technologies: ['Python', 'FastAPI', 'Redis', 'Docker', 'Prometheus', 'LLM Guardrails'],
        brief: 'Developed high-concurrency LLM reverse proxy featuring token-bucket rate limiting, real-time PII redaction, and sub-15ms streaming overhead.',
        bullets: [
          'Constructed bidirectional Server-Sent Events (SSE) streaming proxy delivering tokens with sub-15ms first-chunk time-to-first-token (TTFT).',
          'Integrated regex & transformer-based guardrails to redact sensitive PII (credit cards, keys) before model ingestion.',
          'Instrumented Prometheus metrics tracking token burn rate, GPU utilization, and request latency anomalies in real time.'
        ]
      }
    ]
  },
  'Backend & Systems Engineer': {
    category: 'Distributed Systems & Cloud Backend',
    keywords: [
      'Python', 'FastAPI', 'Go', 'PostgreSQL', 'Docker', 'Redis', 'Kubernetes',
      'AWS', 'Microservices', 'SQLAlchemy', 'AsyncIO', 'CI/CD', 'REST API',
      'gRPC', 'Kafka', 'System Architecture', 'Database Optimization', 'OAuth2'
    ],
    recommendedSkills: [
      'Go or Python (FastAPI)', 'PostgreSQL Indexing & Optimization', 'Redis Caching',
      'Distributed Locks & Mutexes', 'Apache Kafka / RabbitMQ', 'Docker & Kubernetes', 'gRPC'
    ],
    projects: [
      {
        title: 'High-Concurrency Event-Driven Ledger Service',
        category: 'Distributed Backend',
        architecture: 'Go / Python, Kafka, PostgreSQL, Redis, Docker, gRPC',
        technologies: ['Go', 'FastAPI', 'Kafka', 'PostgreSQL', 'Redis', 'Docker'],
        brief: 'Engineered ACID-compliant financial ledger supporting double-entry bookkeeping with distributed Redis locks and 20,000+ transactions per second.',
        bullets: [
          'Designed idempotency key framework preventing duplicate financial transaction processing across distributed microservices.',
          'Implemented Kafka consumer group pipeline with dead-letter queue (DLQ) retry mechanisms handling 5M events daily.',
          'Optimized PostgreSQL query plans using composite indexing and connection pooling with PgBouncer, cutting p99 latency to 12ms.'
        ]
      },
      {
        title: 'Distributed Rate Limiter & API Gateway Proxy',
        category: 'Cloud Networking',
        architecture: 'Go / Python, Redis, Nginx, Docker, JWT Auth',
        technologies: ['Go', 'Redis', 'Docker', 'Nginx', 'Microservices'],
        brief: 'Constructed an edge reverse-proxy handling JWT authentication, sliding-window rate limiting, and dynamic traffic routing.',
        bullets: [
          'Implemented Redis sliding-window log algorithm preventing brute-force traffic spikes across 40+ downstream endpoints.',
          'Reduced authorization overhead by caching cryptographically verified JWT claims in in-memory LRU caches.',
          'Containerized deployment with multi-stage Docker builds achieving image sizes under 25MB and zero-downtime rolling updates.'
        ]
      }
    ]
  },
  'DevOps & Cloud SRE': {
    category: 'Cloud Infrastructure & Reliability',
    keywords: [
      'Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD', 'Linux',
      'GitHub Actions', 'Prometheus', 'Grafana', 'Nginx', 'Bash', 'Security',
      'Helm', 'ArgoCD', 'Ansible', 'CloudWatch', 'Infrastructure as Code', 'Site Reliability'
    ],
    recommendedSkills: [
      'Terraform (IaC)', 'Kubernetes (K8s / Helm)', 'AWS / GCP Cloud', 
      'GitHub Actions CI/CD', 'Prometheus & Grafana Alerting', 'Docker Container Hardening'
    ],
    projects: [
      {
        title: 'Multi-Region GitOps Kubernetes Continuous Delivery',
        category: 'Cloud & Infrastructure',
        architecture: 'Terraform, Kubernetes, ArgoCD, AWS EKS, GitHub Actions, Helm',
        technologies: ['Terraform', 'Kubernetes', 'ArgoCD', 'AWS', 'GitHub Actions', 'Helm'],
        brief: 'Automated multi-region infrastructure provisioning and continuous synchronization using Terraform and GitOps (ArgoCD) with zero-downtime canary rollouts.',
        bullets: [
          'Authored modular Terraform configurations provisioning highly available VPC, EKS clusters, and RDS multi-AZ replicas in 15 minutes.',
          'Implemented ArgoCD GitOps sync pipeline executing automated canary rollouts with automated rollback upon 5xx error spikes.',
          'Hardened cluster security by enforcing non-root container contexts, network policies, and automated vulnerability scans with Trivy.'
        ]
      },
      {
        title: 'Enterprise Observability & Chaos Resilience Suite',
        category: 'Site Reliability Engineering',
        architecture: 'Prometheus, Grafana, OpenTelemetry, Docker, Bash',
        technologies: ['Prometheus', 'Grafana', 'OpenTelemetry', 'Docker', 'Linux'],
        brief: 'Built distributed telemetry and chaos engineering framework monitoring SLA/SLO thresholds with automated incident alerting.',
        bullets: [
          'Consolidated logs, metrics, and distributed traces into unified Grafana dashboards covering 15+ microservices.',
          'Designed SLO alert rules firing high-priority PagerDuty alerts prior to customer-impacting SLA breaches.',
          'Executed scheduled chaos latency injection experiments validating automatic pod scaling and circuit breaker recovery.'
        ]
      }
    ]
  },
  'Frontend Engineer & Architect': {
    category: 'Frontend & UI/UX Systems',
    keywords: [
      'React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS',
      'Next.js', 'Redux', 'Vite', 'Performance Optimization', 'Jest', 'Responsive Design',
      'Web Vitals', 'Accessibility (a11y)', 'Component Architecture', 'State Management'
    ],
    recommendedSkills: [
      'React 19 & Next.js', 'TypeScript', 'Tailwind CSS', 'Core Web Vitals Optimization',
      'Accessibility (WCAG 2.1 AA)', 'Component Design Systems', 'Vitest / Cypress Testing'
    ],
    projects: [
      {
        title: 'Design System & Component Library with Sub-Second Web Vitals',
        category: 'Frontend Architecture',
        architecture: 'React, TypeScript, Tailwind CSS, Storybook, Vite, NPM',
        technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Storybook'],
        brief: 'Engineered an accessible, high-performance UI design system containing 45+ headless components adhering strictly to WCAG 2.1 AA standards.',
        bullets: [
          'Achieved 100/100 Google Lighthouse performance score by eliminating layout shifts and pruning unused CSS bundle chunks.',
          'Constructed accessible keyboard navigation hooks, ARIA live announcers, and focus trap primitives for modal/dialog suites.',
          'Packaged tree-shakeable ESM bundle published to private registry with interactive Storybook documentation.'
        ]
      },
      {
        title: 'High-Fidelity Real-Time Analytics Dashboard',
        category: 'Interactive Data Visualization',
        architecture: 'React, TypeScript, Canvas API, Tailwind CSS, WebSockets',
        technologies: ['React', 'TypeScript', 'Tailwind CSS', 'WebSockets', 'Canvas API'],
        brief: 'Developed high-frame-rate financial analytics telemetry dashboard rendering 50,000 live data points at 60 FPS without DOM thrashing.',
        bullets: [
          'Engineered custom HTML5 Canvas charting engine bypassing React DOM overhead for high-frequency financial ticker ticks.',
          'Implemented virtualized infinite scroll and web worker data aggregation to prevent UI thread freezing.',
          'Constructed dual dark/light theme engine with smooth transition tokens and zero flash of unstyled content (FOUC).'
        ]
      }
    ]
  },
  'Data Engineer': {
    category: 'Big Data & Data Pipelines',
    keywords: [
      'Python', 'SQL', 'Apache Spark', 'Kafka', 'PostgreSQL', 'Airflow',
      'BigQuery', 'dbt', 'Snowflake', 'ETL / ELT', 'Data Warehousing',
      'Pandas', 'Docker', 'AWS S3', 'Data Modeling', 'Data Quality'
    ],
    recommendedSkills: [
      'Apache Spark / PySpark', 'Advanced SQL & Data Modeling', 'Apache Airflow',
      'dbt (data build tool)', 'BigQuery / Snowflake', 'Kafka Streaming', 'Dataform'
    ],
    projects: [
      {
        title: 'Real-Time Streaming Lakehouse Ingestion Pipeline',
        category: 'Big Data Infrastructure',
        architecture: 'Python, Apache Spark, Kafka, BigQuery, dbt, Airflow',
        technologies: ['Python', 'Spark', 'Kafka', 'BigQuery', 'dbt', 'Airflow'],
        brief: 'Constructed an end-to-end Change-Data-Capture (CDC) streaming pipeline processing 15M daily events into a partitioned Medallion lakehouse.',
        bullets: [
          'Built Kafka and Spark Streaming ingestion pipeline reducing data freshness latency from 24 hours to under 30 seconds.',
          'Designed Medallion architecture (Bronze/Silver/Gold) with automated dbt data quality validation tests.',
          'Scheduled DAG orchestration in Apache Airflow with automatic slack alerts and self-healing backfill routines.'
        ]
      }
    ]
  },
  'Mobile App Engineer (Flutter / React Native)': {
    category: 'Mobile Applications',
    keywords: [
      'Flutter', 'Dart', 'React Native', 'TypeScript', 'Mobile UI', 'iOS',
      'Android', 'REST API', 'GraphQL', 'State Management (Riverpod/Redux)',
      'Offline Storage (SQLite/Hive)', 'App Store Deployment', 'Push Notifications'
    ],
    recommendedSkills: [
      'Flutter & Dart', 'React Native / Expo', 'Offline-First Sync', 
      'State Management (Riverpod / Bloc)', 'Biometrics & Security', 'App Store / Play Store CI'
    ],
    projects: [
      {
        title: 'Offline-First Cross-Platform Productivity App',
        category: 'Mobile Application',
        architecture: 'Flutter, Dart, SQLite, Riverpod, Firebase Cloud Messaging',
        technologies: ['Flutter', 'Dart', 'SQLite', 'Riverpod', 'REST API'],
        brief: 'Engineered cross-platform mobile application featuring local-first encrypted SQLite database, background bi-directional sync, and 60 FPS smooth animations.',
        bullets: [
          'Constructed offline-first synchronizer with local SQLite storage and conflict resolution upon network reconnect.',
          'Implemented biometric biometric authentication (FaceID/Fingerprint) with secure hardware keystore integration.',
          'Automated Fastlane deployment pipeline building signed APK and IPA binaries on every Git tag.'
        ]
      }
    ]
  },
  'Cybersecurity Analyst & DevSecOps': {
    category: 'Security & Vulnerability Assessment',
    keywords: [
      'Cybersecurity', 'Python', 'Linux', 'Network Security', 'OWASP Top 10',
      'Vulnerability Assessment', 'SIEM', 'Docker', 'Penetration Testing',
      'Identity & Access Management (IAM)', 'Cryptography', 'SOC2', 'Threat Modeling'
    ],
    recommendedSkills: [
      'OWASP Top 10 Mitigation', 'Vulnerability Scanning (SAST/DAST)', 'IAM & OAuth2 / OpenID',
      'Network Security & WireShark', 'Python Scripting', 'Compliance (SOC2 / ISO 27001)'
    ],
    projects: [
      {
        title: 'Automated Continuous DevSecOps Vulnerability Scanner',
        category: 'Application Security',
        architecture: 'Python, Docker, GitHub Actions, OWASP ZAP, Trivy, Slack API',
        technologies: ['Python', 'Docker', 'GitHub Actions', 'Security Scanning'],
        brief: 'Developed automated CI/CD security gate scanning source code, container images, and running endpoints for CVE vulnerabilities and secret leaks.',
        bullets: [
          'Engineered pre-commit and CI hooks detecting committed API secrets and credential leaks with 99.4% precision.',
          'Automated DAST dynamic application security testing with OWASP ZAP against staging microservice endpoints.',
          'Formulated remediation playbooks resolving 60+ critical dependencies and achieving SOC2 Type II compliance.'
        ]
      }
    ]
  }
};

const AtsKeywordTracker = ({ profileData = {}, onAddSkill, onAddProject, defaultExpanded = false }) => {
  const [selectedRole, setSelectedRole] = useState('Full Stack Developer');
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [customKeyword, setCustomKeyword] = useState('');
  const [extraKeywords, setExtraKeywords] = useState([]);
  const [copiedProjectTitle, setCopiedProjectTitle] = useState(null);
  const [activeTab, setActiveTab] = useState('keywords'); // 'keywords' | 'skills' | 'projects'

  // The active role name (either custom input if set, or selected preset)
  const activeRoleName = (customRoleInput.trim() || selectedRole).trim();

  // Dynamically resolve or generate role intelligence based on activeRoleName
  const currentRoleConfig = useMemo(() => {
    // 1. Direct exact match in predefined database
    if (ROLE_INTELLIGENCE[activeRoleName]) {
      return ROLE_INTELLIGENCE[activeRoleName];
    }

    // 2. Case-insensitive or substring match in presets
    const lower = activeRoleName.toLowerCase();
    const matchedPresetKey = Object.keys(ROLE_INTELLIGENCE).find(k => 
      k.toLowerCase() === lower || lower.includes(k.toLowerCase()) || k.toLowerCase().includes(lower)
    );
    if (matchedPresetKey) {
      return ROLE_INTELLIGENCE[matchedPresetKey];
    }

    // 3. Smart dynamic generator for custom typed job roles
    const dynamicKeywords = ['Git', 'Docker', 'REST API', 'CI/CD', 'Linux', 'Unit Testing', 'System Architecture'];
    const dynamicSkills = ['Git', 'Docker', 'CI/CD'];

    if (/ai|ml|learning|data|nlp|vision|llm|intelligence/i.test(lower)) {
      dynamicKeywords.push('Python', 'PyTorch', 'Vector Databases', 'RAG', 'Prompt Engineering', 'LangChain', 'FastAPI');
      dynamicSkills.push('Python', 'Vector Search', 'RAG Architecture', 'FastAPI');
    }
    if (/front|ui|ux|web|react|vue|angular/i.test(lower)) {
      dynamicKeywords.push('React', 'TypeScript', 'Tailwind CSS', 'Next.js', 'HTML5', 'CSS3', 'Web Vitals');
      dynamicSkills.push('React', 'TypeScript', 'Tailwind CSS', 'Performance Optimization');
    }
    if (/back|server|api|database|distributed|cloud|go|python|node/i.test(lower)) {
      dynamicKeywords.push('PostgreSQL', 'Redis', 'Microservices', 'FastAPI', 'Node.js', 'Go', 'Kafka');
      dynamicSkills.push('PostgreSQL', 'Redis Caching', 'Microservices Architecture');
    }
    if (/devops|sre|infra|cloud|aws|kubernetes/i.test(lower)) {
      dynamicKeywords.push('Kubernetes', 'Terraform', 'AWS', 'Prometheus', 'Grafana', 'GitHub Actions');
      dynamicSkills.push('Kubernetes', 'Terraform', 'AWS Cloud', 'Monitoring & Alerting');
    }
    if (/mobile|ios|android|flutter/i.test(lower)) {
      dynamicKeywords.push('Flutter', 'Dart', 'React Native', 'Mobile UI', 'Offline Sync', 'Push Notifications');
      dynamicSkills.push('Flutter / React Native', 'Mobile Architecture', 'Offline Caching');
    }
    if (/security|cyber|infosec|soc/i.test(lower)) {
      dynamicKeywords.push('Network Security', 'OWASP Top 10', 'Vulnerability Assessment', 'IAM', 'SOC2', 'Threat Modeling');
      dynamicSkills.push('OWASP Mitigation', 'Vulnerability Scanning', 'Identity & Access Management');
    }

    return {
      category: 'Custom Specialized Architecture',
      keywords: Array.from(new Set(dynamicKeywords)),
      recommendedSkills: Array.from(new Set(dynamicSkills)),
      projects: [
        {
          title: `Production ${activeRoleName} Core Platform`,
          category: 'High-Impact Architecture',
          architecture: `${dynamicKeywords.slice(0, 4).join(', ')}, PostgreSQL, Docker`,
          technologies: dynamicKeywords.slice(0, 5),
          brief: `Architected and launched an end-to-end ${activeRoleName} system featuring automated testing, scalable distributed design, and sub-second execution latency.`,
          bullets: [
            `Engineered scalable foundation using ${dynamicKeywords.slice(0, 3).join(', ')}, reducing operational overhead by 35%.`,
            `Constructed continuous integration pipeline with automated quality validation achieving 99.9% deployment reliability.`,
            `Documented clean architectural diagrams and implemented robust monitoring for real-time anomaly detection.`
          ]
        }
      ]
    };
  }, [activeRoleName]);

  // Compile entire resume text content into a single lowercase search corpus
  const resumeCorpus = useMemo(() => {
    const parts = [];

    // Personal & summary
    if (profileData.summary) parts.push(profileData.summary);
    if (profileData.personal_info?.summary) parts.push(profileData.personal_info.summary);
    if (profileData.personal_info?.title) parts.push(profileData.personal_info.title);

    // Experience
    (profileData.experience || profileData.experiences || []).forEach(exp => {
      if (exp.role) parts.push(exp.role);
      if (exp.company) parts.push(exp.company);
      const bullets = exp.bulletPoints || exp.highlights || exp.description || [];
      if (Array.isArray(bullets)) parts.push(bullets.join(' '));
      else if (typeof bullets === 'string') parts.push(bullets);
    });

    // Projects
    (profileData.projects || []).forEach(proj => {
      if (proj.title) parts.push(proj.title);
      const bullets = proj.bulletPoints || proj.highlights || proj.description || [];
      if (Array.isArray(bullets)) parts.push(bullets.join(' '));
      else if (typeof bullets === 'string') parts.push(bullets);
      if (Array.isArray(proj.technologies)) parts.push(proj.technologies.join(' '));
      else if (typeof proj.technologies === 'string') parts.push(proj.technologies);
    });

    // Skills
    (profileData.skills || []).forEach(sk => {
      if (sk.category) parts.push(sk.category);
      if (Array.isArray(sk.items)) parts.push(sk.items.join(' '));
      else if (typeof sk.items === 'string') parts.push(sk.items);
    });

    // Certifications
    (profileData.certifications || []).forEach(cert => {
      if (cert.name || cert.title) parts.push(cert.name || cert.title);
      if (cert.issuer) parts.push(cert.issuer);
    });

    return parts.join(' ').toLowerCase();
  }, [profileData]);

  // Combine preset keywords with user-added keywords
  const activeKeywords = useMemo(() => {
    const base = currentRoleConfig.keywords || [];
    return Array.from(new Set([...base, ...extraKeywords]));
  }, [currentRoleConfig, extraKeywords]);

  // Evaluate matching status for each keyword
  const { matchedKeywords, missingKeywords, matchPercentage } = useMemo(() => {
    if (activeKeywords.length === 0) {
      return { matchedKeywords: [], missingKeywords: [], matchPercentage: 0 };
    }

    const matched = [];
    const missing = [];

    activeKeywords.forEach(kw => {
      const lowerKw = kw.toLowerCase().trim();
      const escaped = lowerKw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^a-zA-Z0-9_#+])${escaped}([^a-zA-Z0-9_#+]|$)`, 'i');

      if (regex.test(resumeCorpus) || resumeCorpus.includes(lowerKw)) {
        matched.push(kw);
      } else {
        missing.push(kw);
      }
    });

    const percentage = Math.round((matched.length / activeKeywords.length) * 100);
    return { matchedKeywords: matched, missingKeywords: missing, matchPercentage: percentage };
  }, [activeKeywords, resumeCorpus]);

  // Evaluate which recommended skills are missing from user's current skills
  const missingRecommendedSkills = useMemo(() => {
    const existingSkillsFlat = (profileData.skills || []).flatMap(s => 
      Array.isArray(s.items) ? s.items.map(it => it.toLowerCase().trim()) : (typeof s.items === 'string' ? s.items.toLowerCase().split(/[\n,]/).map(t => t.trim()) : [])
    );
    return (currentRoleConfig.recommendedSkills || []).filter(skill => 
      !existingSkillsFlat.includes(skill.toLowerCase().trim())
    );
  }, [currentRoleConfig, profileData.skills]);

  const handleAddCustomKeyword = (e) => {
    e.preventDefault();
    if (!customKeyword.trim()) return;
    const kw = customKeyword.trim();
    if (!extraKeywords.includes(kw)) {
      setExtraKeywords(prev => [...prev, kw]);
    }
    setCustomKeyword('');
  };

  const handleCopyProject = (project) => {
    const text = `Project: ${project.title}\nArchitecture: ${project.architecture}\nBrief: ${project.brief}\n\nKey Deliverables:\n${(project.bullets || []).map(b => `• ${b}`).join('\n')}`;
    navigator.clipboard.writeText(text);
    setCopiedProjectTitle(project.title);
    setTimeout(() => setCopiedProjectTitle(null), 2500);
  };

  return (
    <div className="bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden transition-all">
      {/* Header Bar */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsExpanded(!isExpanded);
          }
        }}
        title={isExpanded ? "Click to collapse ATS keyword tracker" : "Click to expand ATS keyword tracker"}
        className="px-4 py-3 bg-zinc-900 dark:bg-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-900 text-white flex items-center justify-between cursor-pointer select-none transition-colors"
      >
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-bold tracking-tight">Real-Time ATS Keyword & Role Intelligence</span>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              matchPercentage >= 75
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : matchPercentage >= 50
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
            }`}
          >
            {matchPercentage}% ATS Match ({matchedKeywords.length}/{activeKeywords.length})
          </span>
          <span className="text-[10px] font-mono text-zinc-400 hidden sm:inline-block">
            Target: <span className="text-emerald-400 font-bold">{activeRoleName}</span>
          </span>
        </div>

        <div className="flex items-center gap-2 text-zinc-400">
          <span className="text-[11px] font-medium hidden sm:inline">
            {isExpanded ? 'Collapse' : 'Expand'}
          </span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 space-y-4 bg-zinc-50/70 dark:bg-zinc-950/40">
          
          {/* 1. TARGETED JOB ROLE BAR: Free text input + Quick Role Badges */}
          <div className="space-y-2.5 p-3 rounded-lg bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 shadow-2xs">
            <div className="flex flex-col sm:flex-row gap-2.5 items-start sm:items-center justify-between">
              <div className="flex items-center gap-2 w-full sm:flex-1">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 shrink-0 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Targeted Job Role:</span>
                </label>
                <input
                  type="text"
                  value={customRoleInput}
                  onChange={(e) => setCustomRoleInput(e.target.value)}
                  placeholder={`e.g. ${selectedRole} or custom role...`}
                  className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 font-semibold w-full outline-none transition-colors"
                />
              </div>

              {/* Add Custom Keyword to Tracker */}
              <form onSubmit={handleAddCustomKeyword} className="flex gap-1.5 w-full sm:w-auto shrink-0">
                <input
                  type="text"
                  placeholder="+ Keyword..."
                  value={customKeyword}
                  onChange={(e) => setCustomKeyword(e.target.value)}
                  className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:border-indigo-500 w-full sm:w-32 outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1 bg-zinc-800 dark:bg-zinc-700 hover:bg-zinc-900 dark:hover:bg-zinc-600 text-white rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-colors"
                >
                  Add
                </button>
              </form>
            </div>

            {/* Quick Popular Role Badges */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 shrink-0">
                Popular Roles:
              </span>
              {Object.keys(ROLE_INTELLIGENCE).map((role) => {
                const isActive = activeRoleName.toLowerCase() === role.toLowerCase();
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setSelectedRole(role);
                      setCustomRoleInput('');
                    }}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700/60'
                    }`}
                  >
                    {role}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. SUB-NAVIGATION TABS (Keywords | Recommended Skills | Recommended Projects in Brief) */}
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('keywords')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'keywords'
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                <span>ATS Keywords ({matchedKeywords.length}/{activeKeywords.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('skills')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'skills'
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>Recommended Skills {missingRecommendedSkills.length > 0 && `(${missingRecommendedSkills.length} missing)`}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'projects'
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <FolderGit2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Recommended Projects in Brief</span>
              </button>
            </div>
          </div>

          {/* TAB 1: ATS KEYWORDS */}
          {activeTab === 'keywords' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5 items-center">
                {matchedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shadow-2xs"
                    title="Matched in resume!"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    {kw}
                  </span>
                ))}

                {missingKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => onAddSkill && onAddSkill(kw)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 hover:border-indigo-500 dark:hover:border-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-all cursor-pointer group shadow-2xs outline-none"
                    title="Missing from resume. Click to insert into skills."
                    aria-label={`Add missing keyword ${kw} to skills`}
                  >
                    <Plus className="w-3 h-3 text-zinc-400 dark:text-zinc-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                    {kw}
                  </button>
                ))}
              </div>

              <p className="text-[10px] text-zinc-400 dark:text-zinc-500 italic">
                Live scanner monitors your resume summary, experience bullets, and skills. Click any missing chip to auto-insert it into your skills section.
              </p>
            </div>
          )}

          {/* TAB 2: RECOMMENDED SKILLS TO ADD */}
          {activeTab === 'skills' && (
            <div className="space-y-3">
              <div className="text-xs text-zinc-600 dark:text-zinc-400">
                Skills highly expected by ATS filters and recruiters for <strong className="text-zinc-900 dark:text-zinc-100">{activeRoleName}</strong>:
              </div>

              {missingRecommendedSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {missingRecommendedSkills.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => onAddSkill && onAddSkill(skill)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-all cursor-pointer shadow-2xs group"
                      title="Click to add to your resume skills"
                    >
                      <Plus className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 group-hover:scale-125 transition-transform" />
                      <span>{skill}</span>
                      <span className="text-[10px] uppercase font-mono text-amber-600/80 dark:text-amber-400/80 font-normal">Add</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Excellent! All core recommended skills for <strong>{activeRoleName}</strong> are already present in your resume.</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: RECOMMENDED PROJECTS IN BRIEF */}
          {activeTab === 'projects' && (
            <div className="space-y-3">
              <div className="text-xs text-zinc-600 dark:text-zinc-400">
                Recommended project types and architectural briefs tailored to <strong className="text-zinc-900 dark:text-zinc-100">{activeRoleName}</strong>:
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(currentRoleConfig.projects || []).map((project, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2.5 shadow-2xs hover:border-indigo-400 dark:hover:border-indigo-500/60 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                          {project.category}
                        </span>
                        <h4 className="text-xs font-extrabold text-zinc-900 dark:text-zinc-100">
                          {project.title}
                        </h4>
                      </div>
                      
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyProject(project)}
                          className="p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
                          title="Copy project brief & bullet points"
                        >
                          {copiedProjectTitle === project.title ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans">
                      {project.brief}
                    </p>

                    {/* Tech Stack Chips */}
                    <div className="flex flex-wrap gap-1 items-center pt-1">
                      {(project.technologies || []).map((tech, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Action: Add Project to Resume */}
                    <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => onAddProject && onAddProject(project)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer shadow-xs transition-all hover:scale-105 active:scale-95"
                        title="Add this recommended project blueprint directly to your resume"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to Resume Projects</span>
                      </button>

                      <span className="text-[10px] font-mono text-zinc-400">
                        {project.bullets?.length || 0} ATS Bullets
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default AtsKeywordTracker;
