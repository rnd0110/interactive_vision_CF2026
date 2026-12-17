// 離線快取。更新 vendor/ 內的檔案時，請把 CACHE 版本號加一。
const CACHE = 'sync-vision-v2';
const FILES = [
  "./",
  "./index.html",
  "./vendor/fonts/051ed7d648cc.woff2",
  "./vendor/fonts/0779c79ca93f.woff2",
  "./vendor/fonts/0a4f05c8dd3c.woff2",
  "./vendor/fonts/0d1abcf735c1.woff2",
  "./vendor/fonts/0dad3b17fd9e.woff2",
  "./vendor/fonts/0e399c954f73.woff2",
  "./vendor/fonts/10d23f52a839.woff2",
  "./vendor/fonts/122f73e9f9bb.woff2",
  "./vendor/fonts/1e3ee905e427.woff2",
  "./vendor/fonts/2296d8326257.woff2",
  "./vendor/fonts/2765ac6a1dab.woff2",
  "./vendor/fonts/2784d205e853.woff2",
  "./vendor/fonts/29e4ae73d566.woff2",
  "./vendor/fonts/2a5b35e1c707.woff2",
  "./vendor/fonts/31a499267161.woff2",
  "./vendor/fonts/31b521cd649b.woff2",
  "./vendor/fonts/3a9083e945a9.woff2",
  "./vendor/fonts/3c6bd873a2a7.woff2",
  "./vendor/fonts/3de15c1001e9.woff2",
  "./vendor/fonts/3e5423cd9f35.woff2",
  "./vendor/fonts/412286677156.woff2",
  "./vendor/fonts/41a6b3717dd2.woff2",
  "./vendor/fonts/4ee319be68fe.woff2",
  "./vendor/fonts/500697a2c56b.woff2",
  "./vendor/fonts/6b64d122818a.woff2",
  "./vendor/fonts/6c9927966535.woff2",
  "./vendor/fonts/6efe7c9b2ea7.woff2",
  "./vendor/fonts/780ddbd9782a.woff2",
  "./vendor/fonts/7f1382204983.woff2",
  "./vendor/fonts/7ff5f921516a.woff2",
  "./vendor/fonts/8823e168957f.woff2",
  "./vendor/fonts/9016477ba715.woff2",
  "./vendor/fonts/922232289e6b.woff2",
  "./vendor/fonts/a389ba5cb3d6.woff2",
  "./vendor/fonts/aa037d5bc2bf.woff2",
  "./vendor/fonts/aa9034bb3e3c.woff2",
  "./vendor/fonts/afe324e58475.woff2",
  "./vendor/fonts/b2d2de4f784c.woff2",
  "./vendor/fonts/c7259a660a00.woff2",
  "./vendor/fonts/c77c70024466.woff2",
  "./vendor/fonts/c97125724768.woff2",
  "./vendor/fonts/d14592758186.woff2",
  "./vendor/fonts/ddfaef12a310.woff2",
  "./vendor/fonts/f1120031d85f.woff2",
  "./vendor/fonts/fbc5a8087bb4.woff2",
  "./vendor/fonts/fonts.css",
  "./vendor/mediapipe/vision_bundle.mjs",
  "./vendor/mediapipe/wasm/vision_wasm_internal.js",
  "./vendor/mediapipe/wasm/vision_wasm_internal.wasm",
  "./vendor/mediapipe/wasm/vision_wasm_nosimd_internal.js",
  "./vendor/mediapipe/wasm/vision_wasm_nosimd_internal.wasm",
  "./vendor/models/blaze_face_short_range.tflite",
  "./vendor/models/efficientdet_lite0.tflite",
  "./vendor/models/selfie_segmenter.tflite",
  "./vendor/tailwind.js"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('sync-vision-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;

  // 頁面本身：有網路時取最新版，離線時用快取
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request.url, { cache: 'no-cache' })
        .then((response) => {
          if (!response.ok) throw new Error(response.status);
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put('./index.html', copy)));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request)));
});
