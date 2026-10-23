/**
 * Route Preloader & Chunk Cache for InstaRepo
 * 
 * Provides proactive chunk prefetching on link hover/focus and idle preloading
 * across all 10 core application sections.
 */

// Dynamic chunk loader registry for all 10 core sections
export const routeLoaders = {
  '/': () => import('../pages/LandingPage'),
  '/auth': () => import('../pages/Auth'),
  '/login': () => import('../pages/Auth'),
  '/signup': () => import('../pages/Auth'),
  '/dashboard': () => import('../pages/DashboardOverview'),
  '/dashboard/resume': () => import('../pages/Dashboard'),
  '/dashboard/portfolio': () => import('../pages/PortfolioGenerator'),
  '/dashboard/cover-letter': () => import('../pages/CoverLetterWriter'),
  '/dashboard/ats': () => import('../pages/AtsScoreEvaluator'),
  '/dashboard/profile': () => import('../pages/Profile'),
  '/dashboard/settings': () => import('../pages/Settings'),
  '/dashboard/support': () => import('../pages/Support'),
  '/privacy': () => import('../pages/PrivacyPolicy'),
  '/terms': () => import('../pages/TermsConditions'),
};

const prefetchedRoutes = new Set();

/**
 * Prefetch a single route chunk by path.
 * Safe to call repeatedly; each chunk is only imported once.
 * 
 * @param {string} path - Target route path e.g. '/dashboard/resume'
 */
export const prefetchRoute = (path) => {
  if (!path) return;
  const cleanPath = path.split('?')[0].replace(/\/$/, '') || '/';
  
  if (prefetchedRoutes.has(cleanPath)) return;
  
  const loader = routeLoaders[cleanPath];
  if (typeof loader === 'function') {
    prefetchedRoutes.add(cleanPath);
    loader()
      .then(() => {
        // Chunk successfully warm in memory cache
      })
      .catch((err) => {
        // Non-blocking catch; allow on-demand retry on actual navigation
        prefetchedRoutes.delete(cleanPath);
        console.debug(`Prefetching route chunk ${cleanPath} deferred:`, err?.message || err);
      });
  }
};

/**
 * Idle-prefetches all dashboard workspace sections sequentially.
 * Uses requestIdleCallback with setTimeout fallback so CPU stays 100% responsive.
 */
export const preloadAllDashboardRoutes = () => {
  const dashboardRoutes = [
    '/dashboard',
    '/dashboard/resume',
    '/dashboard/portfolio',
    '/dashboard/ats',
    '/dashboard/cover-letter',
    '/dashboard/profile',
    '/dashboard/settings',
    '/dashboard/support',
  ];

  let index = 0;

  const scheduleNext = () => {
    if (index >= dashboardRoutes.length) return;
    const nextRoute = dashboardRoutes[index++];
    
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      window.requestIdleCallback(() => {
        prefetchRoute(nextRoute);
        scheduleNext();
      }, { timeout: 1200 });
    } else {
      setTimeout(() => {
        prefetchRoute(nextRoute);
        scheduleNext();
      }, 150);
    }
  };

  // Give the active route initial priority before launching background queue
  setTimeout(scheduleNext, 250);
};

export default {
  prefetchRoute,
  preloadAllDashboardRoutes,
  routeLoaders,
};

