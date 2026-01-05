const CACHE_NAME = "lifesync-v1";

const urlsToCache = [
  "index.html",
  "dashboard.html",
  "attendance.html",
  "calendar.html",
  "focus.html",
  "habits.html",
  "analytics.html",
  "assignments.html",
  "settings.html",
  "offline.html",

  "css/style.css",
  "css/dashboard.css",
  "css/attendance.css",
  "css/focus.css",
  "css/habits.css",
  "css/planner.css",
  "css/analytics.css",

  "js/auth.js",
  "js/analytics.js",
  "js/assignments.js",
  "js/dailyPlan.js",
  "js/attendance.js",
  "js/calendar.js",
  "js/dashboard.js",
  "js/focus.js",
  "js/habits.js",
  "js/settings.js",

  "libs/chart.min.js"
];

// Install Service Worker and cache all files
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(urlsToCache);
    })
  );
});

// Activate Service Worker and remove old caches
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
      )
    )
  );
});

// Fetch request: try network first, then cache, fallback to offline page
self.addEventListener("fetch", event => {
  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
      .then(response => response || caches.match("offline.html"))
  );
});
