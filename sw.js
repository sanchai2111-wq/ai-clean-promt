// AI CLEAN service worker: เก็บไฟล์แอพไว้ในเครื่องเพื่อใช้งานออฟไลน์
// เมื่อแก้ไขไฟล์ใด ๆ ให้เพิ่มเลขเวอร์ชันด้านล่าง เพื่อให้ผู้ใช้ได้ไฟล์ใหม่
const VERSION = "aiclean-v1.4.0";
const APP_SHELL = [
  "./", "./index.html", "./css/style.css",
  "./js/data.js", "./js/app.js", "./js/files.js", "./js/tools.js", "./js/formats.js", "./js/preview.js", "./js/main.js", "./js/vendor/jszip.min.js",
  "./manifest.webmanifest", "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== location.origin && !isFont) return;

  // หน้าเว็บ: ลองโหลดใหม่ก่อน ถ้าออฟไลน์ใช้ของที่เก็บไว้
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put("./index.html", copy)); return res; })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }
  // ไฟล์อื่นและฟอนต์: ใช้ของในเครื่องก่อน แล้วอัปเดตเบื้องหลัง
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
