var CACHE_NAME = "minibot-v18-cache-v1";
var ASSETS = [
"./",
"./index.html",
"./manifest.json",
"./icon-192.svg",
"./icon-512.svg"
];

self.addEventListener("install", function(event) {
event.waitUntil(
caches.open(CACHE_NAME).then(function(cache) {
return cache.addAll(ASSETS);
})
);
self.skipWaiting();
});

self.addEventListener("activate", function(event) {
event.waitUntil(
caches.keys().then(function(keys) {
return Promise.all(
keys.filter(function(k) { return k !== CACHE_NAME; })
.map(function(k) { return caches.delete(k); })
);
})
);
self.clients.claim();
});

self.addEventListener("fetch", function(event) {
if (event.request.method !== "GET") return;
var url = event.request.url;
if (url.indexOf("http") !== 0) return;

// API externes : réseau en priorité, sans casser le cache de l'app
if (
url.indexOf("open-meteo.com") !== -1 ||
url.indexOf("wikipedia.org") !== -1 ||
url.indexOf("wiktionary.org") !== -1 ||
url.indexOf("openlibrary.org") !== -1
) {
event.respondWith(fetch(event.request));
return;
}

event.respondWith(
caches.match(event.request).then(function(cached) {
return cached || fetch(event.request);
})
);
});