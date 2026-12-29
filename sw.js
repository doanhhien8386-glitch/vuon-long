const CACHE = 'vuonlong-v25';

const ASSETS = [
  'index.html',
  'manifest.webmanifest',
  'assets/icon.svg',
  'assets/char-sheet.jpg',
  'assets/scene-vuon.jpg',
  'assets/scene-hospital.jpg',
  'assets/scene-sewing2.jpg',
  'assets/scene-rooftop.jpg',
  'assets/scene-benbac.jpg','assets/scene-demkhuya.jpg','assets/scene-phonglinh.jpg','assets/scene-bengoi.jpg','assets/scene-tramxe.jpg','assets/scene-ghehien.jpg','assets/scene-sanga.jpg','assets/scene-gacon.jpg','assets/scene-tieccuoi.jpg','assets/scene-ghexanh.jpg','assets/scene-banhtrang.jpg','assets/scene-baixe.jpg','assets/scene-tinnhan.jpg','assets/scene-hutieu.jpg','assets/scene-nuocgung.jpg',
  'assets/scene-day.jpg',
  'assets/scene-dusk.jpg',
  'assets/scene-evening.jpg',
  'assets/scene-night.jpg',
  'assets/scene-noon.jpg',
  'assets/scene-rain.jpg',
  'assets/scene-tet.jpg',
  'assets/scene-tetme.jpg',
  'assets/scene-bus.jpg',
  'assets/scene-office.jpg',
  'assets/scene-balcony.jpg',
  'assets/scene-citynight.jpg',
  'assets/scene-cafe.jpg',
  'assets/scene-counsel.jpg',
  'assets/scene-homecoming.jpg',
  'assets/scene-laptop.jpg',
  'assets/scene-river.jpg',
  'assets/scene-sewing.jpg',
  'assets/scene-market.jpg',
  'assets/scene-moon.jpg',
  'assets/scene-notebook.jpg',
  'assets/scene-bamboo.jpg',
  'assets/scene-stranger.jpg',
  'assets/scene-pantry.jpg',
  'assets/scene-soup.jpg',
  'assets/scene-morning.jpg',
  'assets/scene-cover.jpg',
  'assets/plant-dao-0.png',
  'assets/plant-dao-1.png',
  'assets/plant-dao-2.png',
  'assets/plant-dao-3.png',
  'assets/plant-dao-4.png',
  'assets/plant-khe-0.png',
  'assets/plant-khe-1.png',
  'assets/plant-khe-2.png',
  'assets/plant-khe-3.png',
  'assets/plant-khe-4.png',
  'assets/plant-lua-0.png',
  'assets/plant-lua-1.png',
  'assets/plant-lua-2.png',
  'assets/plant-lua-3.png',
  'assets/plant-lua-4.png',
  'assets/plant-mai-0.png',
  'assets/plant-mai-1.png',
  'assets/plant-mai-2.png',
  'assets/plant-mai-3.png',
  'assets/plant-mai-4.png',
  'assets/plant-rau-0.png',
  'assets/plant-rau-1.png',
  'assets/plant-rau-2.png',
  'assets/plant-rau-3.png',
  'assets/plant-rau-4.png',
  'assets/plant-sen-0.png',
  'assets/plant-sen-1.png',
  'assets/plant-sen-2.png',
  'assets/plant-sen-3.png',
  'assets/plant-sen-4.png',
  'assets/plant-tre-0.png',
  'assets/plant-tre-1.png',
  'assets/plant-tre-2.png',
  'assets/plant-tre-3.png',
  'assets/plant-tre-4.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(ASSETS.map((u) => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('index.html', copy)); }
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  // Tiếng: Safari/iPhone xin từng khúc (Range) và chỉ phát khi nhận đúng mã 206
  if (url.pathname.includes('/assets/ngu/')) return; // chuyện ngủ dài: để trình duyệt vừa tải vừa phát
  if (url.pathname.endsWith('.m4a')) { event.respondWith(audio(req, url)); return; }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => {
          if (req.mode === 'navigate') {
            return caches.match('index.html');
          }
          return Response.error();
        });
    })
  );
});

async function audio(req, url) {
  try {
    const key = url.origin + url.pathname;
    let full = await caches.match(key);
    if (!full) {
      const res = await fetch(key);
      if (res.status !== 200) return res;
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(key, copy)).catch(() => {});
      full = res;
    }
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
    if (!m || (!m[1] && !m[2])) return full;
    const buf = await full.arrayBuffer(), n = buf.byteLength;
    const start = m[1] ? Number(m[1]) : Math.max(0, n - Number(m[2]));
    const end = m[1] && m[2] ? Math.min(Number(m[2]), n - 1) : n - 1;
    if (start >= n || end < start) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
    return new Response(buf.slice(start, end + 1), { status: 206, headers: {
      'Content-Type': full.headers.get('Content-Type') || 'audio/mp4', 'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${end}/${n}`, 'Content-Length': String(end - start + 1) } });
  } catch (e) { return Response.error(); }
}
