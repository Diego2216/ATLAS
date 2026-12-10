'use strict';
// Network-only worker: no private response caching and no background polling.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin||!url.pathname.startsWith('/mobile/'))return;
 event.respondWith(fetch(event.request,{cache:'no-store'}));
});
