(function(){
 'use strict';
 var C=WORLD_CORE,selected='japan',priceTimer;
 var planets=['水星','金星','地球','火星','木星','土星','天王星','海王星'],fossils=['あたま','せぼねとあばら','しっぽ','うしろあし','まえあし','こし'];
 var themes={japan:{name:'日本のガチャ',icon:'🗾',index:0},planet:{name:'惑星のガチャ',icon:'🪐',index:1},fossil:{name:'化石のガチャ',icon:'🦴',index:2},kanji:{name:'漢字のガチャ',icon:'字'},zodiac:{name:'干支のガチャ',icon:'🐲'}};
 function el(tag,cls,text){var e=document.createElement(tag);e.className=cls||'';if(text!==undefined)e.textContent=text;return e;}
 function button(text,fn,cls){var b=el('button',cls,text);b.type='button';b.onclick=fn;return b;}
 function list(series){if(series==='kanji'||series==='zodiac')return C[series].map(function(row,i){
   return {id:series+'-'+(i+1),name:row[0],reading:row[1],icon:row[2],rare:series==='kanji'&&row[0]==='楽'};
 });return series==='japan'?JAPAN_MAP.map(function(p){return{id:p.id,name:p.name,reading:p.reading};}):(series==='planet'?planets:fossils).map(function(name,i){return{id:series+'-'+(i+1),name:name,index:i};});}
 function owned(s,id){return(id.indexOf('jp-')===0?s.owned:s.exhibits).indexOf(id)>=0;}
 function sprite(item,series){var p=el('div','exhibit-art '+series);if(series==='japan'){var pref=JAPAN_MAP.find(function(v){return v.id===item.id;}),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path'),points=[].concat.apply([],pref.rings),xs=points.map(function(p){return p[0];}),ys=points.map(function(p){return p[1];}),x=Math.min.apply(null,xs),y=Math.min.apply(null,ys),w=Math.max.apply(null,xs)-x,h=Math.max.apply(null,ys)-y;svg.setAttribute('viewBox',[x-5,y-5,w+10,h+10].join(' '));path.setAttribute('d',pref.rings.map(function(r){return'M'+r.map(function(p){return p.join(',');}).join('L')+'Z';}).join(''));path.setAttribute('fill','#71c5a0');path.setAttribute('stroke','#f4dc99');path.setAttribute('stroke-width','1');svg.appendChild(path);p.appendChild(svg);}else if(series==='kanji'||series==='zodiac'){
   if(item.rare)p.classList.add('rare-exhibit');
   if(item.icon)p.appendChild(el('span','zodiac-icon',item.icon));
   p.appendChild(el('strong','',item.name));
 }else{var cols=series==='planet'?4:3,rows=2;p.style.backgroundImage='url(museum-'+(series==='planet'?'planets':'fossils')+'.webp)';p.style.backgroundSize=cols*100+'% '+rows*100+'%';p.style.backgroundPosition=(item.index%cols)/(cols-1)*100+'% '+Math.floor(item.index/cols)*100+'%';}p.setAttribute('role','img');p.setAttribute('aria-label',item.name);return p;}
 function tabs(container,fn){var nav=el('nav','museum-tabs');nav.setAttribute('aria-label','展示の種類');Object.keys(themes).forEach(function(key){var b=button(themes[key].icon+' '+themes[key].name.replace('ガチャ',container.id==='collection-body'?'展示':'ガチャ'),function(){selected=key;fn();});b.dataset.series=key;b.setAttribute('aria-pressed',selected===key?'true':'false');nav.appendChild(b);});var next=el('span','gacha-coming-soon','＋ 新しい台は準備中');nav.appendChild(next);container.appendChild(nav);}
 function itemFor(id){var series=id.indexOf('jp-')===0?'japan':id.split('-')[0];return {series:series,item:list(series).find(function(i){return i.id===id;})};}
 function animated(){return !PREF.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches;}
 function burst(host,opening,rare){
   if(!animated()||!host.animate)return;
   var sky=el('div','gacha-particles');sky.setAttribute('aria-hidden','true');host.appendChild(sky);
   for(let i=0;i<(opening?16:28);i++){
     let piece=el('i','',i%4===0?'✦':'');sky.appendChild(piece);
     let angle=i*2.4, speed=(opening?85:135)+(i%6)*14;
     let vx=Math.sin(angle)*speed,vy=-Math.abs(Math.cos(angle))*speed-45;
     piece.style.color=rare?['#ffcf3a','#fffbd5'][i%2]:['#fff199','#ff8388','#59d9ce','#ffcd4c','#b396ff'][i%5];
     if(i%4)piece.style.background='currentColor';
     const frames=[];
     for(let j=0;j<=12;j++){
       let t=j/12;
       frames.push({transform:'translate('+vx*t+'px,'+(vy*t+210*t*t)+'px) rotate('+(t*500+i*27)+'deg)',opacity:Math.min(1,4*(1-t))});
     }
     piece.animate(frames,{duration:opening?630:1120,delay:i%4*25,fill:'both'});
   }
   setTimeout(()=>sky.remove(),1300);
 }
 function tumble(stage){
   if(!animated()){stage.classList.add('quiet-crank');return;}
   const drum=el('div','gacha-drum');drum.setAttribute('aria-hidden','true');stage.appendChild(drum);
   for(let i=0;i<8;i++){
     const ball=el('i','');drum.appendChild(ball);
     ball.style.setProperty('--cap',['#ff6480','#64d8f4','#f8c65c','#91df98','#b68cfa'][i%5]);
     const frames=[];
     for(let j=0;j<=36;j++){
       let a=i*.786+j*.32,r=29+8*Math.sin(j+i*2);
       frames.push({left:(50+r*Math.cos(a))+'%',top:(54+27*Math.sin(a)+6*Math.cos(i+j))+'%',transform:'translate(-50%,-50%) rotate('+(a*100)+'deg)'});
     }
     if(ball.animate)ball.animate(frames,{duration:1780,easing:'ease-in-out',fill:'both'});
   }
   setTimeout(()=>drum.remove(),1880);
 }
 function crack(stage,capsule){
   if(!animated())return;
   burst(stage,true,false);
   for(const sign of [-1,1]){
     const half=el('i','shell-piece');half.setAttribute('aria-hidden','true');stage.appendChild(half);
     half.style.clipPath=sign<0?'inset(0 0 50% 0)':'inset(50% 0 0 0)';
     if(half.animate)half.animate([{opacity:1,transform:'scale(1)'},{opacity:1,transform:'translate('+sign*28+'px,-65px) rotate('+sign*40+'deg)'},{opacity:0,transform:'translate('+sign*105+'px,'+(sign*72-30)+'px) rotate('+sign*120+'deg)'}],{duration:555,fill:'both'});
   }
   capsule.style.visibility='hidden';
 }
 function reveal(container,result){var info=itemFor(result.id);if(!info.item)return;var card=el('section','capsule-reveal');card.appendChild(el('span','discovery-kicker',info.item.rare?'✦ レア発見！ ✦':'あたらしい はっけん！'));card.appendChild(sprite(info.item,info.series));card.appendChild(el('h2','',info.item.name));if(info.item.reading)card.appendChild(el('p','',info.item.reading));card.appendChild(el('p','','ミュージアムに保存しました'));card.appendChild(button('展示を見に行く',function(){show('collection');},'museum-primary'));card.appendChild(button('台にもどる',shop));container.replaceChildren(card);container.scrollTop=0;if(!animated())card.classList.add('quiet-crank');burst(card,false,info.item.rare);}
 function preview(parent,series,target,trySpin){
   const pane=el('dialog','look-pair'),status=el('strong','','みほん　・　おなじ かたちは どれ？');
   const example=sprite(target,series),row=el('div','look-picks');
   status.setAttribute('role','status');
   pane.append(status,example,row,el('small','','れんしゅうだよ。星も もちものも かわらないよ。'),button('とじる',()=>pane.close()));
   const alt=list(series).find(x=>x.id!==target.id);
   (Math.random()<.5?[alt,target]:[target,alt]).forEach(item=>{
     const pick=button('',()=>{
       const ok=item.id===target.id;
       status.textContent=ok?'ぴったり！ '+target.name:'ふちを よく みよう';
       pick.disabled=true;sfx(ok?'yay':'pop');
       if(ok){
          row.querySelectorAll('button').forEach(x=>x.disabled=true);
          if(trySpin)pane.append(button('みほんを みにいく →',()=>{pane.close();show('collection')},'museum-primary'));
        }
     });
     pick.setAttribute('aria-label',item.name);pick.appendChild(sprite(item,series));row.append(pick);
   });
   if(trySpin&&animated())example.animate([{transform:'scale(.2) rotate(-25deg)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:560});
   parent.append(pane);pane.onclose=()=>pane.remove();pane.showModal();
 }
 function shop(){StudioSound.preload(['roll','open']);clearTimeout(priceTimer);var b=document.getElementById('shop-body');b.innerHTML='';b.classList.add('gacha-room');var s;try{s=C.read(localStorage);}catch(e){b.appendChild(el('p','',e.message));return;}var price=C.capsuleCost(s);b.appendChild(el('h1','','はっけん ガチャポン'));const wallet=el('div','star-pouch');
 wallet.append(el('i','plush music'),el('b','gacha-wallet','ほしの ふくろ ★'+s.stars+'　／　１かい ★'+price));
 if(s.stars<price){
   wallet.append(el('strong','','あと ★'+(price-s.stars)),button('冒険へ　１章 ★５',()=>show('journey')),button('いろまぜへ　初回 ★２',()=>show('mix')));
 }

 b.append(wallet,el('small','gacha-policy','つぎは ★'+(price+5)+'　よる０じに ★20 にもどるよ'));tabs(b,shop);var stage=el('div','gacha-stage theme-'+selected),machine=el('div','gacha-machine');if(themes[selected].index!==undefined)machine.style.backgroundPosition=themes[selected].index*50+'% 50%';
 else{machine.classList.add('gacha-extra-machine');machine.style.backgroundPosition=(selected==='kanji'?'0%':'100%')+' 50%';}stage.appendChild(machine);var handle=button('↻',turn,'gacha-handle');handle.setAttribute('aria-label','ハンドルを回す');stage.appendChild(handle);b.appendChild(stage);
  if(s.stars<price||!s.owned.length){
    stage.append(button('★０　おためし',()=>preview(b,selected,list(selected)[selected==='planet'?5:0],true),'free-preview'));
  }
  var items=list(selected),count=items.filter(function(i){return owned(s,i.id);}).length,complete=count===items.length;var text=el('p','gacha-status',themes[selected].name+'　'+count+' / '+items.length+' 発見');text.setAttribute('role','status');b.appendChild(text);b.appendChild(el('small','gacha-policy','未入手のものから１つ。重複なし・現金は使いません。'+(selected==='kanji'?'「楽」は未入手で通常の字が残っている間は2%。最後の１字なら確定。':'')+''));var spin=button(complete?'この台はコンプリート！':'★'+price+'でハンドルを回す',turn,'museum-primary gacha-spin');spin.disabled=complete||s.stars<price;handle.disabled=spin.disabled;b.appendChild(spin);b.appendChild(button('ミュージアムへ',function(){show('collection');}));if(s.lastCapsule)b.appendChild(button('前回のカプセルを見る',function(){reveal(b,s.lastCapsule);}));
  b.appendChild(el('small','gacha-policy','全台共通で、回すたびに次は★5アップ。午前0時に★20へ戻ります。'));
  var localBusy=false,midnight=new Date();
  midnight.setHours(24,0,0,0);
  priceTimer=setTimeout(function(){if(!localBusy&&cur==='shop'&&b.contains(stage))shop();},Math.max(0,midnight.getTime()-Date.now()));

  function turn(){if(localBusy)return;localBusy=true;var result;try{if(C.capsuleCost(C.read(localStorage))!==price){shop();return;}result=C.capsule(localStorage,selected,'capsule:'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),undefined,price);}catch(e){localBusy=false;text.textContent=e.message;return;}
   PLAY_STARS.refresh();b.querySelectorAll('button').forEach(function(btn){btn.disabled=true;});b.querySelectorAll('.gacha-wallet')[0].textContent='★ '+C.read(localStorage).stars;stage.classList.add('spinning');tumble(stage);StudioSound.sound('roll');text.textContent='カラカラ… カプセルが出てくるよ！';var capsule=button('✦',function(){capsule.disabled=true;stage.classList.add('capsule-opening');skip.disabled=true;crack(stage,capsule);StudioSound.sound('open');sfx('yay');setTimeout(function(){if(b.contains(stage)&&cur==='shop')reveal(b,result);},animated()?570:0);},'gacha-capsule');capsule.disabled=true;capsule.setAttribute('aria-label','カプセルを開ける');stage.appendChild(capsule);var done=false;function ready(){if(done)return;done=true;if(!document.body.contains(stage)||cur!=='shop')return;StudioSound.leave();stage.classList.remove('spinning');stage.classList.add('capsule-ready');sfx('drop');capsule.disabled=false;text.textContent='カプセルをタップして開けよう！';}
   var skip=button('演出をスキップ',function(){ready();reveal(b,result);},'gacha-skip');stage.appendChild(skip);setTimeout(ready,animated()?1870:0);
  }
 }
 function collection(drawMap,playMap){var b=document.getElementById('collection-body');b.innerHTML='';b.classList.add('museum-room');var s;try{s=C.read(localStorage);}catch(e){b.appendChild(el('p','',e.message));return;}b.appendChild(el('h1','','はっけん ミュージアム'));b.appendChild(el('p','museum-welcome','見つけたものが、自分だけの展示になる。'));tabs(b,function(){collection(drawMap,playMap);});var items=list(selected),found=items.filter(function(i){return owned(s,i.id);});b.appendChild(el('p','museum-count',found.length+' / '+items.length+' 展示品'));const sample=found[0]||items[selected==='planet'?5:0];
 const shelf=el('div','star-pouch');shelf.append(sprite(sample,selected),el('strong','',(found.length?'じぶんの てんじ':'きょうの みほん')+'　'+sample.name),
 button('くらべる',()=>preview(b,selected,sample)),button('ガチャポンへ',()=>show('shop')));
 const clue=items.find(t=>!owned(s,t.id));
 if(clue&&found.length){
   const next=button('つぎの みほん',()=>preview(b,selected,clue),'next-sample');
   next.prepend(sprite(clue,selected));shelf.append(next);
 }
 b.append(shelf);
 var stage=el('section','museum-showcase '+selected);b.appendChild(stage);
  if(selected==='japan'){var map=el('div','collection-map');stage.appendChild(map);var actions=el('div','museum-pref-actions'),select=el('select'),caption=el('p','museum-pref-note','地図の県を選んで、はずして何度でも遊べます。');select.setAttribute('aria-label','遊ぶ都道府県を選ぶ');found.forEach(function(item){var o=el('option','',item.name+'（'+item.reading+'）');o.value=item.id;select.appendChild(o);});function choose(id){var pref=items.find(function(p){return p.id===id;});actions.innerHTML='';if(!pref||!owned(s,id)){actions.appendChild(el('p','','まだ手に入れていない県です'));return;}select.value=id;actions.appendChild(el('strong','',pref.name));actions.appendChild(el('span','',pref.reading));var replay=button(s.placed.indexOf(id)>=0?'はずして遊ぶ':'この県で遊ぶ',function(){try{C.update(localStorage,function(s){s.placed=s.placed.filter(function(p){return p!==id;});});playMap(id);}catch(e){caption.textContent=e.message;}},'museum-primary');replay.dataset.replayPref=id;actions.appendChild(replay);}drawMap(map,null,false,id=>{
      if(!found.length&&id===sample.id){preview(b,selected,sample);return}
      choose(id);
    });
    if(!found.length){
      const demo=map.querySelector('[data-pref="'+sample.id+'"]');
      if(demo){demo.setAttribute('fill','#ffd271');demo.setAttribute('stroke','#975407');demo.setAttribute('stroke-width','2.7')}
      caption.textContent='きいろは みほん。'+sample.name+' を おして くらべよう';
    }stage.appendChild(caption);if(found.length){stage.appendChild(select);stage.appendChild(actions);select.onchange=function(){choose(select.value);};choose(found[0].id);}if(found.length)b.appendChild(button('手に入れた県でパズル',function(){playMap();},'museum-primary'));}
  else if(selected==='planet'){stage.appendChild(el('div','museum-sun','☀'));var orbit=el('div','planet-orbit');stage.appendChild(orbit);items.forEach(function(item){var tile=el('div','orbit-planet'+(owned(s,item.id)?' found':' missing'));if(owned(s,item.id))tile.appendChild(sprite(item,selected));else tile.appendChild(el('span','','？'));tile.appendChild(el('small','',owned(s,item.id)?item.name:'未発見'));orbit.appendChild(tile);});stage.appendChild(el('small','model-note','太陽からの順。大きさ・距離は模式的な表示です。'));}
  else if(selected==='kanji'||selected==='zodiac'){stage.appendChild(el('h2','',selected==='kanji'?'漢字の展示':'十二支の展示'));if(selected==='zodiac')stage.appendChild(el('p','museum-count','子から亥まで、十二支を集めよう。'));}
  else{stage.appendChild(el('h2','',found.length===6?'恐竜の展示が完成！':'恐竜の化石展示'));if(found.length===6){var full=el('img','complete-skeleton');full.width=1536;full.height=1024;full.src='museum-skeleton.webp';full.alt='６部位がそろった恐竜の全身骨格展示';stage.appendChild(full);}var skeleton=el('div','fossil-assembly');stage.appendChild(skeleton);items.forEach(function(item){var part=el('div','fossil-part part-'+item.index+(owned(s,item.id)?' found':' missing'));part.appendChild(owned(s,item.id)?sprite(item,'fossil'):el('span','','？'));part.appendChild(el('small','',item.name));skeleton.appendChild(part);});stage.appendChild(el('small','model-note','６つの部位を集める展示模型です。画像は模式的なイラストです。'));}
  if(s.featured){var favorite=itemFor(s.featured);if(favorite.item&&owned(s,s.featured)){var spot=el('div','museum-featured');spot.appendChild(el('strong','','きょうの主役'));spot.appendChild(sprite(favorite.item,favorite.series));spot.appendChild(el('span','',favorite.item.name));b.appendChild(spot);}}
  var grid=el('div','exhibit-grid');b.appendChild(grid);found.forEach(function(item){var tile=button('',function(){try{C.update(localStorage,function(s){s.featured=item.id;});collection(drawMap,playMap);}catch(e){tile.title=e.message;}},'exhibit-plinth');tile.appendChild(sprite(item,selected));tile.appendChild(el('strong','',item.name));tile.appendChild(el('small','',item.reading||'タップで主役の展示へ'));grid.appendChild(tile);});if(!found.length)b.appendChild(el('p','museum-empty','まだ空の展示室。最初のカプセルを開けよう。'));b.appendChild(button('ガチャポンへ',function(){show('shop');},'museum-primary'));b.scrollTop=0;
 }
 function challenge(container,id,onChoose){var info=itemFor(id);if(!info.item)return;var target=sprite(info.item,info.series);const detail=info.series!=='japan';
 target.classList.add('silhouette-target');
 target.setAttribute('aria-label','おてほん');
 if(detail){
   target.classList.add('rb-zoom');
   const frame=el('div','rb-lens');frame.appendChild(target);container.appendChild(frame);
 }else container.appendChild(target);
 container.appendChild(el('p','',detail?'おおきく みたよ。おなじ ものは どれ？':'おなじ かたちは どれ？'));var choices=list(info.series).filter(function(i){return i.id!==id;}).sort(function(){return Math.random()-.5;}).slice(0,2);choices.push(info.item);choices.sort(function(){return Math.random()-.5;});var row=el('div','exhibit-challenge');container.appendChild(row);choices.forEach(function(item){var b=button('',function(){onChoose(item.id===id,item.name);},'exhibit-choice');b.dataset.correct=String(item.id===id);b.appendChild(sprite(item,info.series));b.appendChild(el('strong','',item.name));row.appendChild(b);});}
 window.MUSEUM={challenge:challenge,shop:shop,collection:collection,items:list,select:function(key){if(themes[key])selected=key;},sprite:sprite};
})();
