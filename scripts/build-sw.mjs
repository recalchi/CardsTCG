import {readdir,readFile,writeFile} from 'node:fs/promises';
const version=JSON.parse(await readFile('package.json','utf8')).version;
const assets=(await readdir('dist/assets')).map(f=>`/assets/${f}`);
const audio=(await readdir('public/audio')).filter(f=>/\.(mp3|wav)$/.test(f)).map(f=>`/audio/${f}`);
const precache=[...audio,'/','/manifest.webmanifest','/icon.svg','/icons/icon-192.png','/icons/icon-512.png','/icons/apple-touch-icon.png','/card-back.jpg','/yugioh-logo.png',...assets,...['cards','images','summaries','relations','banlist','catalog-meta','recipes','catalog-audit','market-snapshot'].map(x=>`/data/${x}.json`)];
const source=`const CACHE='duel-atlas-${version}', ART=CACHE+'-art';
const PRECACHE=${JSON.stringify(precache)};
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(PRECACHE)));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('duel-atlas-')&&k!==CACHE&&k!==ART).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 const image=url.pathname.startsWith('/art/')||url.pathname.startsWith('/cards/');
 const known=PRECACHE.includes(url.pathname)||event.request.mode==='navigate';
 if(!image&&!known)return;
 event.respondWith((async()=>{
  const cache=await caches.open(image?ART:CACHE);
  const key=event.request.mode==='navigate'?'/':event.request;
  if(url.pathname.startsWith('/audio/')){
   let full=await cache.match(url.pathname);
   if(!full){full=await fetch(url.pathname);if(full.ok)await cache.put(url.pathname,full.clone());}
   const range=event.request.headers.get('range');
   if(!range)return full;
   const bytes=await full.arrayBuffer(),length=bytes.byteLength;
   const parts=/^bytes=([0-9]*)-([0-9]*)$/.exec(range);
   if(!parts)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
   const start=parts[1]?Number(parts[1]):Math.max(0,length-Number(parts[2]));
   const end=parts[1]&&parts[2]?Math.min(Number(parts[2]),length-1):length-1;
   if(start>end||start>=length)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
   return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':full.headers.get('Content-Type')||'audio/mpeg','Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+length,'Content-Length':String(end-start+1)}});
  }

  if(image||url.pathname.startsWith('/assets/')){const hit=await cache.match(key);if(hit)return hit;}
  try{
   const response=await fetch(event.request);
   if(response.ok){await cache.put(key,response.clone());if(image){const keys=await cache.keys();while(keys.length>160)await cache.delete(keys.shift());}}
   return response;
  }catch(error){const hit=await cache.match(key);if(hit)return hit;throw error;}
 })());
});`;
await writeFile('dist/sw.js',source);
console.log(`PWA worker generated: ${precache.length} public assets; no account requests cached`);
