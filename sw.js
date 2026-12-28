/* あそびのくに offline cache */
var CACHE = 'asobi-v161-play' + self.registration.scope;
var ASSETS = [
  './fieldbook.css','./fieldbook.js','./footprints.css','./footprints.js', './tinker.css','./tinker.js', './curator.css', './curator.js', './paint-lab.css', './paint-lab.js', './tile-trace.js','./tile-trace.css', './number-walk.js','./number-walk.css', './star-counter.js','./star-counter.css', './key-stage.css', './key-stage.js', './pitch-room.js', './pitch-room.css', './music-room.css', './pad-table.js', './pad-table.css',
  './numbers160.css','./workshop.css','./workshop.js','./letters.css','./letters.js',
  './play-lab.js','./play-lab.css',
  './garden-toys.webp','./garden.js','./garden.css','./trail-lands.webp','./kana-son.mp4',
  './playroom.css','./playroom.js','./play-toys.webp','./music-toys.webp','./kana-pair.mp4','./words-one.webp','./words-two.webp',
  './audio/book-v1.bin','./rush-art/toy0.webp','./rush-art/toy1.webp','./rush-art/toy10.webp','./rush-art/toy11.webp','./rush-art/toy12.webp','./rush-art/toy13.webp','./rush-art/toy14.webp','./rush-art/toy15.webp','./rush-art/toy2.webp','./rush-art/toy3.webp','./rush-art/toy4.webp','./rush-art/toy5.webp','./rush-art/toy6.webp','./rush-art/toy7.webp','./rush-art/toy8.webp','./rush-art/toy9.webp',
  './rush-art/book-apple.webp','./rush-art/book-bite.webp','./rush-art/book-core.webp','./rush-art/book-glasses.webp','./rush-art/book-hen.webp','./rush-art/book-house.webp','./rush-art/book-mittens.webp','./rush-art/book-parasol.webp','./rush-art/book-wings.webp',
  './rush-book.js','./rush-book.css','./rush-art/five.mp4','./rush-art/window.webp',
  './rush-art/book-bud.webp','./rush-art/book-cake.webp','./rush-art/book-chick.webp','./rush-art/book-egg.webp','./rush-art/book-flower.webp','./rush-art/book-nest.webp','./rush-art/book-rocket.webp','./rush-art/book-ruby.webp','./rush-art/book-sprout.webp',
  './koro.js','./koro.css','./koro-worlds.webp','./koro-smile.webp',
  './songbook-v1.webp','./duet-v1.webp','./charms-v1.webp',
  './vistas-v1.webp',
  './',
  './index.html',
  './audio/capsule-roll.mp3', './audio/capsule-open.mp3',
  './audio/paint-drop.mp3', './audio/paint-rub.mp3', './audio/paint-wash.mp3', './audio/paint-score.mp3',
  './spark-demo1.mp4',
  './spark-forest.webp','./spark-timber.webp','./spark-glade.webp','./spark-sky.webp',
  './studio158.css','./studio158.js','./studio157.css','./studio157.js','./sky.svg','./touch.js','./islands.js','./islands.css','./island.webp','./touch.css','./discovery.css','./discovery.js','./spark.js', './spark.css', './travel-world.js', './journey.js', './journey.css', './play-icons.js', './wet-paint.js', './atelier.js', './atelier.css', './world-core.js',
  './play-stars.js',
  './clock-game.js',
  './clock-game.css',
  './clock-workshop.webp',
  './rush-experience.css',
  './audio/trail-v1.bin','./audio/friends-v1.bin','./mode-coach.js','./audio/coach-v1.bin','./voice-coach.js','./audio/zunda-v1.bin','./rush-studio.js','./rush-meadow.webp','./audio/rush-pick.mp3','./audio/rush-try.mp3','./audio/rush-beat.mp3','./audio/rush-enter.mp3','./audio/rush-win.mp3','./audio/rush-five.mp3',
  './minigame-preview.html',
  './number-art.js',
  './quest.js',
  './museum.js',
  './museum.css',
  './museum-room.webp',
  './museum-skeleton.webp',
  './capsule.js','./motion.js','./bakery.css','./bakery.js','./bakery-counter.js','./polish.js','./polish.css','./audio/counter-v1.bin','./audio/bakery-fx.wav','./play-guide.js','./audio/guide-v1.bin','./audio/bakery-v1.bin',
  './museum-planets.webp',
  './museum-fossils.webp',
  './quest.css',
  './japan-map.js',
  './redesign.css',
  './redesign.js',
  './play-next.js','./play-next.css','./studio.js','./studio-kana-dictionary.json','./studio-kana-dictionary-LICENSE.txt','./studio-card-sparkle.webp','./studio-card-filigree.webp',
  './backup.js',
  './manifest.webmanifest',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './home-world.webp',
  './home-mode-icons-v1.png',
  './mode-math.webp',
  './mode-motion.webp',
  './mode-learning.webp',
  './mode-creative.webp',
  './piano-stage-art.webp',
  './audio/piano/C3.mp3',
  './audio/piano/Ds3.mp3',
  './audio/piano/Fs3.mp3',
  './audio/piano/A3.mp3',
  './audio/piano/C4.mp3',
  './audio/piano/Ds4.mp3',
  './audio/piano/Fs4.mp3',
  './audio/piano/A4.mp3',
  './audio/piano/C5.mp3',
  './kanji-studio-art.webp',
  './coloring-atlas-v1.png',
  './rush-world.webp',
  './rush-world-candy.webp',
  './rush-world-space.webp',
  './rush-animals.webp',
  './rush-objects-a.webp',
  './rush-objects-b.webp',
  './rush-props.webp',
  './rush-success.png',
  './rush-paper.png',
  './rush-bin.png',
  './mofu-wars/',
  './mofu-wars/index.html',
  './mofu-wars/redesign.css',
  './mofu-wars/battle-worlds.webp',
  './mofu-wars/battle-worlds-2.webp',
  './mofu-wars/battle-impact-v12.webp',
  './mofu-wars/battle-bases-v13.webp',
  './mofu-wars/mofu-new-heroes.webp',
  './mofu-wars/mofu-war-v5-hero.webp',
  './mofu-wars/mofu-base-v5.webp',
  './mofu-wars/mofu-gacha-v5.webp',
  './mofu-wars/mofu-sprite-mofu.webp',
  './mofu-wars/mofu-sprite-tama.webp',
  './mofu-wars/mofu-sprite-usa.webp',
  './mofu-wars/mofu-sprite-buta.webp',
  './mofu-wars/mofu-sprite-nezu.webp',
  './mofu-wars/mofu-sprite-hachi.webp',
  './mofu-wars/mofu-sprite-hebi.webp',
  './mofu-wars/mofu-sprite-doron.webp',
  './mofu-wars/mofu-sprite-kyojin.webp',
  './mofu-wars/mofu-sprite-dragon.webp',
  './mofu-wars/mofu-sprite-oni.webp',
  './mofu-wars/mofu-sprite-majin.webp',
  './mofu-wars/mofu-sprite-gearboss.webp',
  './mofu-wars/mofu-sprite-whale.webp',
  './mofu-wars/mofu-sprite-ryu.webp',
  './mofu-wars/mofu-sprite-uni.webp',
  './mofu-wars/mofu-sprite-lion.webp',
  './mofu-wars/mofu-sprite-majo.webp',
  './mofu-wars/mofu-sprite-hoshi.webp',
  './mofu-wars/mofu-sprite-niji.webp',
  './mofu-wars/mofu-sprite-fenix.webp',
  './mofu-wars/mofu-sprite-lumina.webp',
  './mofu-wars/mofu-sprite-sol.webp',
  './mofu-wars/mofu-sprite-tanuki.webp',
  './mofu-wars/mofu-sprite-haku.webp',
  './mofu-wars/mofu-sprite-komet.webp',
  './mofu-wars/mofu-sprite-tako.webp',
  './mofu-wars/mofu-sprite-same.webp',
  './mofu-wars/mofu-sprite-robo.webp',
  './mofu-wars/mofu-sprite-fuku.webp',
  './mofu-wars/mofu-sprite-panda.webp',
  './mofu-wars/mofu-sprite-hari.webp',
  './mofu-wars/mofu-sprite-kame.webp',
  './mofu-wars/mofu-sprite-kuma.webp',
  './mofu-wars/mofu-sprite-tori.webp',
  './mofu-wars/mofu-sprite-kaeru.webp',
  './mofu-wars/mofu-sprite-pen.webp',
  './mofu-wars/mofu-sprite-kitsu.webp',
  './mofu-wars/mofu-sprite-risu.webp',
  './mofu-wars/mofu-sprite-kapu.webp',
  './mofu-wars/mofu-sprite-luna.webp',
  './mofu-wars/mofu-sprite-mogu.webp',
  './mofu-wars/mofu-sprite-goat.webp',
  './mofu-wars/mofu-sprite-otter.webp',
  './mofu-wars/mofu-sprite-koala.webp',
  './mofu-wars/mofu-sprite-shika.webp',
  './mofu-wars/mofu-sprite-hamu.webp',
  './mofu-wars/mofu-sprite-kani.webp',
  './mofu-wars/mofu-sprite-obake.webp',
  './mofu-wars/mofu-sprite-karasu.webp',
  './mofu-wars/mofu-sprite-dokuro.webp',
  './mofu-wars/mofu-sprite-gaki.webp',
  './mofu-wars/mofu-sprite-drill.webp',
  './mofu-wars/mofu-sprite-haguru.webp',
  './mofu-wars/mofu-sprite-batto.webp',
  './mofu-wars/mofu-sprite-shell.webp',
  './mofu-wars/mofu-sprite-moon.webp',
  './mofu-wars/mofu-sprite-coral.webp',
  './mofu-wars/mofu-sprite-jelly.webp',
  './mofu-wars/mofu-sprite-abyss.webp',
  './mofu-wars/manifest.webmanifest',
  './mofu-wars/sw.js',
  './rush-art/apple.webp',
  './rush-art/baby-chick.webp',
  './rush-art/ball.webp',
  './rush-art/balloon.webp',
  './rush-art/basket.webp',
  './rush-art/bear.webp',
  './rush-art/box.webp',
  './rush-art/butterfly.webp',
  './rush-art/cake.webp',
  './rush-art/candle.webp',
  './rush-art/car.webp',
  './rush-art/cat.webp',
  './rush-art/chest.webp',
  './rush-art/chick.webp',
  './rush-art/child.webp',
  './rush-art/cow.webp',
  './rush-art/dog.webp',
  './rush-art/egg.webp',
  './rush-art/elephant.webp',
  './rush-art/fish.webp',
  './rush-art/flag.webp',
  './rush-art/flower.webp',
  './rush-art/fly.webp',
  './rush-art/frog.webp',
  './rush-art/hole.webp',
  './rush-art/lion.webp',
  './rush-art/mole.webp',
  './rush-art/net.webp',
  './rush-art/panda.webp',
  './rush-art/pig.webp',
  './rush-art/rabbit.webp',
  './rush-art/rocket.webp',
  './rush-art/sprout.webp',
  './rush-art/star.webp',
  './rush-art/umbrella.webp',
  './rush-art/key.webp',
  './rush-art/drum.webp',
  './rush-art/bell.webp',
  './rush-art/crown.webp',
  './rush-art/wand.webp',
  './audio/playlist.json',
  './audio/きらきらぼし.mp3',
  './audio/よろこびのうた.mp3',
  './audio/かえるのうた.mp3',
  './audio/メリーさんのひつじ.mp3',
  './audio/エリーゼのために.mp3',
  './audio/トルコこうしんきょく.mp3',
  './audio/パターン1.mp3',
  './audio/パターン2.mp3',
  './audio/パターン3.mp3',
  './audio/パターン4.mp3',
  './audio/パターン5.mp3'
];
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ASSETS.map(function(u){return new Request(encodeURI(u),{cache:'reload'});})); })

  );
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('asobi-') === 0 && k !== CACHE && k.endsWith(self.registration.scope); })
        .map(function (k) { return caches.delete(k); })).then(async function(){
          const old='asobi-v123-song-garden-20261216';
          if(keys.includes(old) && await (await caches.open(old)).match(self.registration.scope))await caches.delete(old);
        });
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  // A completed installation is an atomic snapshot. The PC may be off even on Wi-Fi.
  if(url.origin!==self.location.origin)return;
  e.respondWith(caches.open(CACHE).then(async function(cache){
    var hit=await cache.match(e.request,{ignoreSearch:true});
    // Safari requests small byte ranges before playing inline video.
    const range=e.request.headers.get('Range');
    if(hit && range && url.pathname.endsWith('.mp4')){
      const parts=/^bytes=(\d+)-(\d*)$/i.exec(range);
      if(parts){
        const blob=await hit.blob(),start=Number(parts[1]),end=Math.min(parts[2]?Number(parts[2]):blob.size-1,blob.size-1);
        if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
        return new Response(blob.slice(start,end+1),{status:206,headers:{
          'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(end-start+1),
          'Content-Range':'bytes '+start+'-'+end+'/'+blob.size}});
      }
    }
    if(hit)return hit;
    try{return await fetch(e.request);}
    catch(err){return new Response('',{status:504,statusText:'Offline'});}
  }));
});
// Verify this exact cache, rather than treating network access as offline readiness.
self.addEventListener('message',function(e){
  if(e.data?.type==='ACTIVATE_UPDATE'){e.waitUntil(self.skipWaiting());return}
  if(e.data?.type!=='CHECK_OFFLINE'||!e.ports[0])return;
  e.waitUntil(caches.open(CACHE).then(c=>c.keys()).then(keys=>{
    const urls=new Set(keys.map(k=>k.url));
    const ready=ASSETS.every(u=>urls.has(new URL(encodeURI(u),self.registration.scope).href));
    e.ports[0].postMessage({ready,version:'2026.12.28-v161'});
  }).catch(()=>e.ports[0].postMessage({ready:false})));

});
