const CACHE_NAME = 'ghps-marched-v5';
const APP_SHELL = [
  './',
  './index.html',
  './dashboard.html',
  './AboutSchool.html',
  './admin.html',
  './ApaarModule.html',
  './Attendance.html',
  './BridgeCourse.html',
  './CceAssessmet.html',
  './CceConsolidatedReport.html',
  './CcePartB.html',
  './certificates.html',
  './custom_reports.html',
  './developer.html',
  './EggBananaDistribution.html',
  './Finance.html',
  './FlnAssessment.html',
  './GuestTeachers.html',
  './HeightWeightTracker.html',
  './incentives.html',
  './LbaAssessment.html',
  './Letters.html',
  './MdmManagement.html',
  './NewAdmission.html',
  './NewAdmissionList.html',
  './Preview.html',
  './RecycleBin.html',
  './SdmcManagement.html',
  './ShoeTracker.html',
  './snf.html',
  './StsCompare.html',
  './StsMasterList.html',
  './StsUnifiedCompare.html',
  './StudentList.html',
  './StudentUpdate.html',
  './tc.html',
  './TeacherAssessmentRegister.html',
  './teachers.html',
  './TextbookDistribution.html',
  './UdiseCompare.html',
  './UdiseDashboard.html',
  './UdiseReportView.html',
  './UdiseVerification.html',
  './UniformDistribution.html',
  './navbar.js',
  './supabase.js',
  './chart.umd.js',
  './manifest.json'
];

// Never cache dynamic backend APIs, auth flows, or cross-school data
function isDynamicApiRequest(req, url) {
  // Never cache authenticated requests
  if (req.headers.has('authorization')) return true;

  // Never cache Supabase REST, Auth, RPC, Edge Functions, or Realtime
  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();

  if (host.includes('supabase.co') || host.includes('supabase.in')) {
    const isPublicMedia = path.startsWith('/storage/v1/object/public/');
    return !isPublicMedia;
  }

  // Never cache Google Sheets / Apps Script live feeds
  if (
    host.includes('script.google.com') ||
    host.includes('sheets.googleapis.com') ||
    host.includes('docs.google.com')
  ) {
    return true;
  }

  // Never cache auth callback / password recovery URLs
  if (url.search.includes('type=recovery') || url.search.includes('code=')) {
    return true;
  }

  return false;
}

function isCdnStaticAsset(url) {
  const host = url.hostname.toLowerCase();
  return (
    host.includes('cdn.') ||
    host.includes('tailwindcss.com') ||
    host.includes('fonts.googleapis.com') ||
    host.includes('fonts.gstatic.com') ||
    host.includes('cdnjs.cloudflare.com') ||
    host.includes('unpkg.com')
  );
}

function isHtmlRequest(req, url) {
  return (
    req.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname.endsWith('.html') ||
    (req.headers.get('accept') || '').includes('text/html')
  );
}

function isCacheableResponse(res) {
  return res && res.status === 200 && (res.type === 'basic' || res.type === 'cors');
}

// Install Event: Resiliently pre-cache all app shell files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      console.log('[ServiceWorker] Caching app shell (v2)...');
      await Promise.allSettled(
        APP_SHELL.map(asset =>
          cache.add(asset).catch(err => {
            console.warn('[ServiceWorker] Failed to cache:', asset, err);
          })
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// Activate Event: Delete old caches (including any stale API cache from v1)
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keyList =>
      Promise.all(
        keyList.map(key => {
          if (key !== CACHE_NAME) {
            console.log('[ServiceWorker] Removing old cache:', key);
            return caches.delete(key);
          }
        })
      )
    ).then(() => self.clients.claim())
  );
});

// Optional message handler so logout flows can trigger cache clearing
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))))
    );
  } else if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Fetch Event
self.addEventListener('fetch', event => {
  const req = event.request;

  // Only handle http/https GET requests
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Bypass cache completely for live APIs, auth, and dynamic feeds
  if (isDynamicApiRequest(req, url)) return;

  // Network-First for HTML pages so users always receive fresh updates/security fixes
  if (isHtmlRequest(req, url) && url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then(networkResponse => {
          if (isCacheableResponse(networkResponse)) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match(req).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  // Stale-While-Revalidate for local static assets, CDN scripts/fonts, and public school logos
  const isSameOrigin = url.origin === self.location.origin;
  const isPublicLogo =
    url.hostname.toLowerCase().includes('supabase.co') &&
    url.pathname.toLowerCase().startsWith('/storage/v1/object/public/');

  if (isSameOrigin || isCdnStaticAsset(url) || isPublicLogo) {
    event.respondWith(
      caches.match(req).then(cachedResponse => {
        const fetchPromise = fetch(req)
          .then(networkResponse => {
            if (isCacheableResponse(networkResponse)) {
              const clone = networkResponse.clone();
              caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
            }
            return networkResponse;
          })
          .catch(() => cachedResponse || new Response('', { status: 408, statusText: 'Offline' }));

        return cachedResponse || fetchPromise;
      })
    );
  }
});
