const CACHE_NAME = 'ghps-marched-v1';
const APP_SHELL = [
  './',
  './index.html',
  './dashboard.html',
  './StudentList.html',
  './Attendance.html',
  './ShoeTracker.html',
  './admin.html',
  './snf.html',
  './MdmManagement.html',
  './EggBananaDistribution.html',
  './TextbookDistribution.html',
  './UniformDistribution.html',
  './Finance.html',
  './certificates.html',
  './RecycleBin.html',
  './UdiseDashboard.html',
  './UdiseVerification.html',
  './UdiseCompare.html',
  './StsMasterList.html',
  './StsCompare.html',
  './StsUnifiedCompare.html',
  './TeacherAssessmentRegister.html',
  './CceAssessmet.html',
  './CceConsolidatedReport.html',
  './CcePartB.html',
  './LbaAssessment.html',
  './FlnAssessment.html',
  './BridgeCourse.html',
  './teachers.html',
  './GuestTeachers.html',
  './SdmcManagement.html',
  './AboutSchool.html',
  './custom_reports.html',
  './navbar.js',
  './manifest.json'
];

// Install Event: Pre-cache Core App Shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[ServiceWorker] Caching app shell...');
      return cache.addAll(APP_SHELL).catch(err => {
        console.warn('[ServiceWorker] Some shell resources failed to cache:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate Event: Clean up outdated caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keyList => {
      return Promise.all(
        keyList.map(key => {
          if (key !== CACHE_NAME) {
            console.log('[ServiceWorker] Removing old cache:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event: Stale-While-Revalidate / Cache-First for static assets, Network-First for dynamic data
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  // Skip chrome-extension & non-GET requests
  if (req.method !== 'GET' || url.protocol.startsWith('chrome-extension')) {
    return;
  }

  // Handle CDN scripts/styles (Tailwind, FontAwesome, Google Fonts, Supabase)
  if (url.origin.includes('cdn') || url.origin.includes('fonts') || url.origin.includes('cdnjs') || url.origin.includes('unpkg')) {
    event.respondWith(
      caches.match(req).then(cachedResponse => {
        if (cachedResponse) {
          // Fetch update in background (Stale-While-Revalidate)
          fetch(req).then(networkResponse => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then(cache => cache.put(req, networkResponse));
            }
          }).catch(() => {});
          return cachedResponse;
        }
        return fetch(req).then(networkResponse => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
          }
          return networkResponse;
        }).catch(() => new Response('', { status: 408, statusText: 'Offline' }));
      })
    );
    return;
  }

  // Handle local HTML/JS/CSS assets
  event.respondWith(
    caches.match(req).then(cachedResponse => {
      const fetchPromise = fetch(req).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
        }
        return networkResponse;
      }).catch(() => {
        return cachedResponse;
      });

      return cachedResponse || fetchPromise;
    })
  );
});
