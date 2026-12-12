/* Crosswind offline copy (sw.js): made by the Pages build from its template - do not edit */
/* build 1.0.2-af0aae591ee94511: a cache-first copy of the game's 69 files, each checked against its sha256 */
'use strict';
(function crosswindServiceWorker(BUILD, FILES) {
  const SCOPE = new URL('./', self.location.href);
  const PREFIX = 'crosswind:' + SCOPE.pathname + ':';
  const CACHE = PREFIX + BUILD;
  const INDEX = new URL('index.html', SCOPE).href;
  const INDEX_PATH = new URL(INDEX).pathname;
  const MSG_SKIP_WAITING = 'crosswind-skip-waiting';
  const MSG_BUILD = 'crosswind-build';
  const hex = (buf) => Array.from(new Uint8Array(buf), (b) => (b < 16 ? '0' : '') + b.toString(16)).join('');
  const sha256 = async (bytes) => hex(await crypto.subtle.digest('SHA-256', bytes));
  const ownOld = (name) => typeof name === 'string' && name.startsWith(PREFIX) && name !== CACHE;
  const LANDS = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'range', 'base', 'test'];
  const rank = (f) => { const m = /^art-([a-z0-9]+)-/.exec(f); if (!m) return 0; if (m[1] === 'shared') return 2; const i = LANDS.indexOf(m[1]); return i < 0 ? 1 : 3 + i; };
  const ORDER = FILES.slice().sort((a, b) => rank(a[0]) - rank(b[0]) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const AT_ONCE = 4;

  self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
      const fresh = !(await caches.has(CACHE));
      const cache = await caches.open(CACHE);
      try {
        const one = async ([file, want]) => {
          const url = new URL(file, SCOPE).href;
          const res = await fetch(new Request(url, { cache: 'no-cache', credentials: 'same-origin' }));
          if (!res.ok) throw new Error('offline copy: ' + file + ' answered HTTP ' + res.status);
          const got = await sha256(await res.clone().arrayBuffer());
          if (got !== want) throw new Error('offline copy: ' + file + ' is not the file of build ' + BUILD + ' (sha256 ' + got.slice(0, 12) + '..., expected ' + want.slice(0, 12) + '...)');
          await cache.put(url, res.redirected ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers }) : res);
        };
        let next = 0, failed = null;
        const worker = async () => {
          while (!failed && next < ORDER.length) {
            const item = ORDER[next++];
            try { await one(item); } catch (e) { if (!failed) failed = e; }
          }
        };
        await Promise.all(Array.from({ length: Math.min(AT_ONCE, ORDER.length) }, worker));
        if (failed) throw failed;
      } catch (e) {
        if (fresh) await caches.delete(CACHE);
        throw e;
      }
    })());
  });

  self.addEventListener('message', (event) => {
    const m = event && event.data;
    if (!m || typeof m !== 'object') return;
    if (m.type === MSG_SKIP_WAITING) {
      const p = self.skipWaiting();
      if (event.waitUntil) event.waitUntil(p);
    } else if (m.type === MSG_BUILD) {
      const reply = { type: MSG_BUILD, build: BUILD };
      const port = event.ports && event.ports[0];
      if (port) port.postMessage(reply);
      else if (event.source && typeof event.source.postMessage === 'function') event.source.postMessage(reply);
    }
  });

  self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
      const names = await caches.keys();
      await Promise.all(names.filter(ownOld).map((n) => caches.delete(n)));
      await self.clients.claim();
    })());
  });

  self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET' || (req.cache === 'only-if-cached' && req.mode !== 'same-origin')) return;
    const url = new URL(req.url);
    if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const nav = req.mode === 'navigate';
      const page = nav && (url.pathname === SCOPE.pathname || url.pathname === INDEX_PATH);
      const hit = await cache.match(page ? INDEX : req, { ignoreSearch: page });
      if (hit) return hit;
      try {
        return await fetch(req);
      } catch (e) {
        const fallback = nav ? await cache.match(INDEX) : null;
        if (fallback) return fallback;
        throw e;
      }
    })());
  });
})("1.0.2-af0aae591ee94511", [
  ["apple-touch-icon.png","81daa0855cedac0fffcb566e1b0a06e5fcb3927a73f593a4d4a78b98ccece9e9"],
  ["art-bark-256.js","6c7d1edd7e196751aa451dfe07530ed9c7a008a4d25d0b5e400fb34df23c12c7"],
  ["art-bark-512.js","134e0ef5c702f843e499cb49af44d0c754cac87453e3dac1829198243cae87fc"],
  ["art-base-1024.js","c13c956c1c2f9bfe08c9728c4ffeca7ff6b2f4d7447c1dd6432e0c66ec8e2b5a"],
  ["art-base-256.js","15d05d0463fa5b9b9ce16356ce69ad68fc088ecf043cb0e43ea551e145f27f8a"],
  ["art-base-512.js","d564b533fc958b0db6b90f78f63829b3f061d44f0ee91fc7aae032a67527d50a"],
  ["art-base-models.js","2a4f95a4de932576467e82f728d5f699c242e5661001417e1a185c82ceacfca8"],
  ["art-cloth-256.js","06d27792bc48bbd18836a023389fea5580dcf1d1f3891ecf03aa560a6b8ced93"],
  ["art-cloth-512.js","2793258ac35ef8a705904822d570cabad6c98e1823a0087baa2397f1bc218fca"],
  ["art-gear-256.js","1cee05a3474e05b5c1884cb0a2842baf99acadf0c9f7bb434f51acaf6d8471e4"],
  ["art-gear-512.js","f80c0856a6c062b579212a75268a4809f253f94b3a13c03dd341a69a447fb495"],
  ["art-ground-1024.js","e8b6c184f4b00c8a9e05cd6a40ce87511a6245087f6673ce623eac290ca4bfda"],
  ["art-ground-256.js","ec876c697a7353985b98b00260325fa083a8461791ff2936045df4f4af1c5a3d"],
  ["art-ground-512.js","0e96ff7cad3b19a23be672d2de91c25d21998c498704070ca9a5ff69588c017b"],
  ["art-kit-1024.js","8b76c6fa3cbae85c055ed22fccdf7e47a3de5bfa9b0e30f1ade3c9d9830eafb0"],
  ["art-kit-256.js","cb835974e3dfecddf6e8c66d91f80271d901e9f67bfcec0ce966e8f7ad5a072d"],
  ["art-kit-512.js","ed9224470430df7b4ccf6fd394194e7556f722e73846acd5fd15c919acaa899b"],
  ["art-m1-1024.js","77a5a072f5647d57dd8061795e5a5c0223a1e1f03dfd38c9728f6c764704e9c7"],
  ["art-m1-256.js","4b3c18eb2eb0f73b64e6cf13aeaa51f6034816c926f8f34d85cd8d9306f71264"],
  ["art-m1-512.js","0356f9196619467460110cbaee6bbbc2831995636b9fc775b60ad8c02ce8392d"],
  ["art-m2-1024.js","55cdd8305ba1582675ae49fd3470f0774721eb68e012fb71c2b68bbe926e197b"],
  ["art-m2-256.js","040863afa745f844cd94c72f1a88ca81c0c54aa0c5ad85fc904b180a6babc998"],
  ["art-m2-512.js","d2721ca0915ee9abb0fed25c70b1aed002462348556a1ef1277a34bf0dab8390"],
  ["art-m3-1024.js","a818b7b988a98a20cbd74326054e59603fb0adaa3ad1f32ace2396314d555bb2"],
  ["art-m3-256.js","cac3baf5ff0854da2811adccd25bfce2ec864a1c345e609af4c99a14a3a3f251"],
  ["art-m3-512.js","9b3e9503882f621b1c3bebb5bbcbe8886e0d5d2e1aca55218ddd5972cf6a9ef0"],
  ["art-m3-models.js","c7a07e9843194e79fd033760d597ed99c9480694671cd69af9f37b5195d6977a"],
  ["art-m4-1024.js","0aeec64330facd67ea7727c7fc38f8d633618dcb2ae00bbaaf889a975cecf0e1"],
  ["art-m4-256.js","a63aaa1bcac7f3386c37585d270279b2044d388bf67e40958039a9bcdd7bd74c"],
  ["art-m4-512.js","41d5ffdee901006ee903d1ca4c70c1c826ba1a47cf80981a1358dd4cac070e4c"],
  ["art-m4-models.js","4f5211720e8550ebe459bf37d9d418bb9e757d7664795065adcec4fa8a10d392"],
  ["art-m5-1024.js","9a7408f820fe954451ecb7970a0cbe86c83983e2936dd82b79d5defa8127f7f6"],
  ["art-m5-256.js","43ddc5a6836f416df940fff5fb8de4de2f13b87b59f3c3f03b6b333d6983f12a"],
  ["art-m5-512.js","26a77606c627a94af6299781f007adc2f5ba628bbdad43b4a1c12624c99d4b2c"],
  ["art-m6-1024.js","3d5f317d1b33ecc3f577a8d8b89be9f1d3e7da67cc82bf860d6ea8a87f16a9d2"],
  ["art-m6-256.js","92946c47630a871e43137da95b865d05800adf621e91e037cddf18e78059ef3f"],
  ["art-m6-512.js","e39f58340474fc4e58e1077a7bd0f69e11629143099f7907d0f14168add34501"],
  ["art-m7-1024.js","553ba91dc07e735232b55defaf2013db62eac8248898718f4d92372511ee5aea"],
  ["art-m7-256.js","7e18aea1d8e0eec2d761d016b7cdb8e3988588bade4d21929520d1b9b4057446"],
  ["art-m7-512.js","e4503e6caa81900b5f023b4d8bd87af90dab483dafd1acc348121f06c83b258f"],
  ["art-m8-1024.js","96de77424eed01b432dd578c469186ac4650eb7c94ae2279d512493b9a910f7a"],
  ["art-m8-256.js","0bd15d8f7dbd8e476dddf5a5ddaea7ba6c9e2157352b6bc9fbab4b2bf955b64d"],
  ["art-m8-512.js","7befdd0a508d7b0fe63c9978b1144ad505455e0331baab2e95e66ffd9bc7a2dc"],
  ["art-models-1.js","6d678fc94f0e81be719c3658ff1f9a0cdd3f3a6c36976b4f4ad25d48eccf97f0"],
  ["art-people-1024.js","2ca4b24cb16c5f8bb4a568b05dbab9be43f726964cad707a95d2006c2700555d"],
  ["art-people-512.js","101429a0e876b45d3233ae53cc95391a0685f75a956bc3395dc4d6d9daf1ed7c"],
  ["art-range-1024.js","2a656df923d468d9eb79a15fed252d74699d768dfcbd5e03ca19d9aec1ed1237"],
  ["art-range-256.js","c8626c34c4f584c8c13fff41175e4b9de744414eb3fedf85d7fc548ba32875ab"],
  ["art-range-512.js","f6318d1b46114d1f32500b5124be198b8e9c460c3745d6aa3a0745ad154a717e"],
  ["art-shared-1024-1.js","dc09220681633d483434e4a0bc70b4e28fa7714036c098a6d2afab9ef98009cb"],
  ["art-shared-1024-2.js","e977bb49ec557f44beb5b340343dab69d10a0e6f0df127c7c43994d967820b86"],
  ["art-shared-1024-3.js","14ab5452a0412d44af14f89f7de3891e304be4638779bebc358c1f03ef84fe94"],
  ["art-shared-256.js","e4aaec439dca32a0afb9a900c10a9c20f3df8ae021864324ad7721333fcb3acf"],
  ["art-shared-512.js","e070f91e037c1a17b1d40462da41d13deda3f2dcb570d945f69eb1f12d90e6c9"],
  ["art-shared-models.js","a3d70c3ade039ecd5268c7f22990a86af761d9c874f0b076b2d7ab7e1d153634"],
  ["art-skin-1024.js","cab3ae703d6d92dfe8d33d953a12bfaf80d6ab803528088714c4d006e4403c4a"],
  ["art-skin-2048.js","6a8390abe3853e9ef6845e2e664b44e4a4875a19baef19f9dd38ade5e55baf41"],
  ["art-skin-512.js","a03289bceedc3c9f6ca0736040d448c568ffdc71ca3563ed27f049369605523f"],
  ["art-sky-1024.js","31d6c0bfb362cdddcb72641b25bcc030772960c67f7c74aaa7320b5b4d570e13"],
  ["art-sky-256.js","9aae31610cb5fc6925ca776a155b551242bcdd035125ca786755fa7bd8c5d086"],
  ["art-sky-512.js","96db3943c8c39bb9739da425b0c5ba5e9f1d3e84114638e758c8049870f660bb"],
  ["favicon.png","277111273b64a11f20286dc0a770ebccaed802dee863e126d31c1dac5ee8b63a"],
  ["game.css","677ff2e079c53611330251386b60c228fe6f0ca082a3cdaad1fe958726ae953e"],
  ["game.js","fa0cde108d998e28d98211388ed0039b7d3d9b44b81b72ca9075e0889206acf3"],
  ["icon-192.png","5fa57658c01a90fa27849d806e0836675ff4c2ff89178d4256169b76b46dc58a"],
  ["icon-512.png","698758733584508a6fbb4c4c7cde0fb4eecba4907444866fe9f1d008ae8c1d08"],
  ["index.html","23391171694ee6128a1be5446f31c4257cc5775ebe598c7d2cdad4b689507fbd"],
  ["manifest.webmanifest","2b6bb568696ff5cab6f5a44b12410fb5bcbbcaee54f99154efac542317dd293c"],
  ["three.LICENSE.txt","852e0e8699169bf9f6fdc6bda3e682d078dcbc738b5d33e74df594721bff271d"]
]);
