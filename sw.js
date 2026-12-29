const CACHE='passovia-v15';
const PRECACHE=["/", "/index.html", "/manifest.webmanifest", "/icon.svg", "/assets/heic2any.min.js", "/assets/jspdf.umd.min.js", "/assets/lame.min.js", "/assets/mp4-muxer.min.js", "/assets/mp4box.all.min.js", "/assets/pdf-lib-encrypt.min.js", "/assets/pdf-lib.min.js", "/assets/pdf.min.js", "/assets/pdf.worker.min.js", "/assets/qrcode.js", "/assets/tesseract-core-lstm.wasm.js", "/assets/tesseract-core-simd-lstm.wasm.js", "/assets/tesseract-worker.min.js", "/assets/tesseract.min.js", "/assets/woff2-compress.js", "/assets/woff2-decompress.js", "/compress-image-to-20kb/", "/compress-image-to-50kb/", "/compress-image-to-100kb/", "/compress-image-to-200kb/", "/compress-image-to-500kb/", "/passport-photo-35x45mm/", "/passport-photo-under-50kb/", "/signature-resize-300x100/", "/signature-under-20kb/", "/reduce-pdf-to-500kb/", "/reduce-pdf-to-1mb/", "/reduce-pdf-to-2mb/", "/pdf-to-word/", "/word-to-pdf/", "/heic-to-jpg/", "/ocr-image-to-text/", "/pdf-password-protect/", "/unlock-pdf/", "/video-compressor-to-16mb/", "/background-remover/", "/cv-builder/", "/cover-letter-builder/", "/certificate-maker/", "/invoice-generator/", "/logo-maker/", "/favicon-generator/", "/subtitle-editor/", "/font-converter-ttf-to-woff2/", "/qr-menu-maker/", "/business-card-maker/", "/meme-maker/", "/pdf-to-powerpoint/", "/compress-video-to-any-size/","/video-caption-maker/"];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await Promise.allSettled(['/','/index.html','/manifest.webmanifest','/icon.svg'].map(url=>cache.add(url)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message',e=>{
  if(e.data&&e.data.type==='PRECACHE_ALL'){
    e.waitUntil((async()=>{
      const cache=await caches.open(CACHE);
      const results=await Promise.allSettled(PRECACHE.map(url=>cache.add(url)));
      const ok=results.filter(r=>r.status==='fulfilled').length;
      const clients=await self.clients.matchAll({includeUncontrolled:true});
      clients.forEach(c=>c.postMessage({type:'PRECACHE_DONE',ok:ok,total:PRECACHE.length}));
    })());
  }
});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin) return;
  if(url.pathname.startsWith('/assets/')){
    e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{
      const copy=res.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); return res;
    })));
    return;
  }
  e.respondWith(fetch(e.request).then(res=>{
    const copy=res.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); return res;
  }).catch(async()=>{
    const hit=await caches.match(e.request,{ignoreSearch:true});
    return hit||caches.match('/index.html');
  }));
});
