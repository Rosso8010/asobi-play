(function(){
 'use strict';
 var C=WORLD_CORE,selected='japan',priceTimer,arrival;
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
 function tabs(container,fn){var nav=el('nav','museum-tabs');nav.setAttribute('aria-label','展示の種類');Object.keys(themes).forEach(function(key){var b=button(themes[key].icon+' '+themes[key].name.replace('ガチャ',container.id==='collection-body'?'展示':'ガチャ'),function(){selected=key;fn();});b.dataset.series=key;b.setAttribute('aria-pressed',selected===key?'true':'false');nav.appendChild(b);});container.appendChild(nav);}
 function itemFor(id){var series=id.indexOf('jp-')===0?'japan':id.split('-')[0];return {series:series,item:list(series).find(function(i){return i.id===id;})};}
 function animated(){return !PREF.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches;}
 function burst(host,rare){
   if(!animated()||!host.animate)return;
   var sky=el('div','gacha-particles');sky.setAttribute('aria-hidden','true');host.appendChild(sky);
   for(let i=0;i<28;i++){
     let piece=el('i','',i%4===0?'✦':'');sky.appendChild(piece);
     let angle=i*2.4, speed=135+(i%6)*14;
     let vx=Math.sin(angle)*speed,vy=-Math.abs(Math.cos(angle))*speed-45;
     piece.style.color=rare?['#ffcf3a','#fffbd5'][i%2]:['#fff199','#ff8388','#59d9ce','#ffcd4c','#b396ff'][i%5];
     if(i%4)piece.style.background='currentColor';
     const frames=[];
     for(let j=0;j<=12;j++){
       let t=j/12;
       frames.push({transform:'translate('+vx*t+'px,'+(vy*t+210*t*t)+'px) rotate('+(t*500+i*27)+'deg)',opacity:Math.min(1,4*(1-t))});
     }
     piece.animate(frames,{duration:1120,delay:i%4*25,fill:'both'});
   }
   setTimeout(()=>sky.remove(),1300);
 }
 function reveal(container,result){var info=itemFor(result.id);if(!info.item)return;var card=el('section','capsule-reveal');card.appendChild(el('span','discovery-kicker',info.item.rare?'✦ レア発見！ ✦':'あたらしい はっけん！'));card.appendChild(Fine.shelf(sprite(info.item,info.series)));card.appendChild(el('h2','',info.item.name));if(info.item.reading)card.appendChild(el('p','',info.item.reading));card.appendChild(el('p','','ミュージアムに保存しました'));card.appendChild(button('展示を見に行く',function(){selected=info.series;arrival=result.id;show('collection');},'museum-primary'));card.appendChild(button('台にもどる',shop));container.replaceChildren(card);container.scrollTop=0;if(!animated())card.classList.add('quiet-crank');burst(card,info.item.rare);}
 function dayIndex(){
   const d=new Date();
   return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
 }
 function dailySample(series,offset=0){
   const items=list(series);
   return items[(dayIndex()+offset)%items.length];
 }
 function feature(item,series){
   if(series==='japan'){
     const points=JAPAN_MAP.find(p=>p.id===item.id).rings.flat();
     const size=k=>Math.max(...points.map(v=>v[k]))-Math.min(...points.map(v=>v[k]));
     return size(0)>size(1)*1.2?'よこに ながいね':size(1)>size(0)*1.2?'たてに ながいね':'たてと よこの ながさが にているね';
   }
   if(series==='planet')return 'たいようから '+(item.index+1)+'ばんめだよ';
   if(series==='fossil')return ['くちの かたちを みよう','ほねが ならんでいるね','さきが ほそいね','うしろの あしだね','まえの あしだね','からだを ささえるよ'][item.index];
   return (series==='kanji'?'よみかたは ':'じゅうにしの ')+item.reading;
 }
 function preview(parent,series,target,trySpin){
   const pane=el('dialog','look-pair'),status=el('strong','','みほん　・　おなじ かたちは どれ？');
   const example=sprite(target,series),row=el('div','look-picks');
   status.setAttribute('role','status');
   if(trySpin)pane.append(el('strong','sample-ribbon','☆ おためし ・ みほん'));pane.append(status,example,row,el('small','','れんしゅうだよ。星も もちものも かわらないよ。'),button('とじる',()=>pane.close()));
   const options=list(series).filter(x=>x.id!==target.id);
   const matchKey='asobi-look-'+series;
   let wins=0;
   try{wins=Number(localStorage.getItem(matchKey))||0}catch{}
   const profile=item=>{
     if(series==='japan'){
       const p=JAPAN_MAP.find(p=>p.id===item.id).rings.flat();
       const extent=i=>Math.max(...p.map(x=>x[i]))-Math.min(...p.map(x=>x[i]));
       return Math.log(extent(0)/extent(1));
     }
     if(series==='kanji')return KANJI_STROKES[item.name]?.length||1;
     if(series==='planet')return [1,2,2,1,4,5,3,3][item.index];
     return options.indexOf(item);
   };
   if(['japan','kanji','planet'].includes(series)){
     const pivot=profile(target);
     options.sort((a,b)=>Math.abs(profile(a)-pivot)-Math.abs(profile(b)-pivot));
     if(wins<3)options.reverse();
   }
   const alt=options[(dayIndex()+wins)%Math.min(options.length,wins<3?3:2)];
   (Math.random()<.5?[alt,target]:[target,alt]).forEach(item=>{
     const pick=button('',()=>{
       const ok=item.id===target.id;
       status.textContent=ok?'ぴったり！ '+target.name:'ふちを よく みよう';
       pick.disabled=true;sfx(ok?'yay':'pop');
       if(ok){
          row.querySelectorAll('button').forEach(x=>x.disabled=true);
          try{localStorage.setItem(matchKey,String(wins+1))}catch{}
          let clue=feature(target,series);
          if(series==='japan'){
            const yesterday=dailySample(series,-1),past=target.id===yesterday.id;
            const other=past?dailySample(series):yesterday;
            let state;try{state=C.read(localStorage)}catch{}
            example.remove();row.replaceChildren();row.classList.add('pref-compare');
            for(const [x,label] of [[target,past?'きのう':'えらんだ かたち'],[other,past?'きょう':'きのう']]){
              const frame=el('div',state&&owned(state,x.id)?'in-book':'sample-only');
              frame.append(el('small','',label),sprite(x,series),el('strong','',x.reading||x.name));row.append(frame);
            }
            clue=(past?'きょう':'きのう')+'の かたちより '+(profile(target)>profile(other)?'よこに ひろいね':'たてに ながいね');
          }
          if(series!=='japan'){
            row.replaceChildren();row.classList.add('pref-compare');
            for(const x of [target,alt]){
              const frame=el('div','sample-only');
              frame.append(el('small','',x===target?'みほん':'もう ひとつ'),sprite(x,series),el('strong','',x.reading||x.name));row.append(frame)
            }
            example.remove()
          }
          status.textContent+='　'+clue;
          speak((target.reading||target.name)+'。'+clue,'ja-JP',.85);
          if(trySpin)pane.append(button('みほんを みにいく →',()=>{pane.close();show('collection')},'museum-primary'));
        }
     });
     pick.setAttribute('aria-label',item.name);pick.appendChild(sprite(item,series));row.append(pick);
   });
   if(trySpin&&animated())example.animate([{transform:'scale(.2) rotate(-25deg)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:560});
   parent.append(pane);pane.onclose=()=>pane.remove();pane.showModal();
 }
 let machine=null;
 function leaveShop(){
   clearTimeout(priceTimer);
   if(machine)machine.stop();
   machine=null;
   StudioSound.leave();
   document.querySelector('#shop-body .look-pair[open]')?.close();
 }
 function shop(){
   leaveShop();StudioSound.preload(['roll','open']);
   const b=document.getElementById('shop-body');
   b.replaceChildren();b.scrollTop=0;b.classList.add('gacha-room');
   let s;
   try{s=C.read(localStorage)}catch(e){b.appendChild(el('p','',e.message));return}
   const series=selected,items=list(series),price=C.capsuleCost(s);
   const count=items.filter(i=>owned(s,i.id)).length,complete=count===items.length,canBuy=!complete&&s.stars>=price;
   const header=el('div','crank-heading'),wallet=el('strong','gacha-wallet','★ '+s.stars);
   const label=el('h1','','はっけん ガチャポン');
   header.append(label,wallet);b.append(header);tabs(b,shop);
   const scene=el('div','crank-scene'),stage=el('div','gacha-stage theme-'+series),panel=el('div','crank-panel');
   const canvas=el('canvas','gacha-machine');
   canvas.setAttribute('aria-hidden','true');
   stage.append(canvas);scene.append(stage,panel);b.append(scene);
   const player=machine=CapsuleArt.create(canvas,series);
   const palette=CapsuleArt.themes[series];
   b.style.setProperty('--accent',palette[2]);b.style.setProperty('--enamel',palette[0]);
   const handle=button('',()=>turn(true),'gacha-handle');
   handle.setAttribute('aria-label','ハンドルを おためしで 回す。ほしは へらないよ');
   stage.append(handle);
   const title=el('h2','',themes[series].name),target=el('div','crank-title');
   target.append(title,el('strong','',count+' / '+items.length));
   const meter=el('div','crank-meter'),ink=el('div');ink.style.width=count/items.length*100+'%';meter.append(ink);
   const text=el('p','gacha-status',complete?'ぜんぶ あつめたよ！':canBuy?'ハンドルは おためし ★0':'あと ★'+(price-s.stars)+' で まわせるよ');
   text.setAttribute('role','status');
   const spin=button(complete?'コンプリート！':'★'+price+'で あつめる ›',confirmPrize,'gacha-spin');
   spin.disabled=!canBuy;
   const free=button('ためしに まわす　★0',()=>turn(true),'free-preview');
   const note=el('div','crank-copy','☆ ほしは へらない ・ 📦 もちものに はいらない');
   const controls=el('div','crank-controls');if(canBuy)controls.append(spin,free,note);
   else{controls.append(free,note,spin);free.classList.add('try-first')}
   if(!canBuy&&!complete){
     const earn=el('div','crank-earn');
     const todo=Atelier.kit.recipes.flatMap((row,l)=>row.map((r,i)=>({r,l,i}))).find(({l,i})=>!s.awards.includes('play:mix:'+l+'-'+i));
     if(todo)earn.append(button(todo.r.name+'を つくる　★２',()=>{Atelier.mix.request(todo.l,todo.i);show('mix')}));
     else earn.append(button('おとあてで あそぶ',()=>show('ear')));
     earn.append(button('冒険へ',()=>show('journey')));
     controls.append(earn);
   }
   if(!complete){
     const stars=el('progress','star-progress');
     stars.max=price;stars.value=Math.min(price,s.stars);
     stars.setAttribute('aria-label','ガチャに つかえる ほし '+s.stars+' / '+price);
     text.append(stars);
   }
   panel.append(target,meter,text,controls);
   const links=el('div','crank-links');
   links.append(button('ミュージアムへ →',()=>show('collection')));
   if(s.lastCapsule)links.append(button('前回のカプセルを見る',()=>{leaveShop();reveal(b,s.lastCapsule)}));
   panel.append(links);
   b.append(el('small','gacha-policy','まだ もっていないものが でるよ。まわすと つぎは ★'+(price+5)+'。よる０じに ★20 に もどるよ。'+(series==='kanji'?'「楽」は 通常の字が残っている間は２％、最後の１字なら確定。':'')));
   let busy=false;
   const midnight=new Date();midnight.setHours(24,0,0,0);
   const alive=()=>machine===player&&cur==='shop'&&b.contains(stage);
   priceTimer=setTimeout(()=>{if(!busy&&alive())shop()},Math.max(0,midnight-Date.now()));
   function confirmPrize(){
     if(!canBuy||busy||!alive())return;
     const {d,row,msg}=Fine.panel(themes[series].name);
     d.classList.add('prize-dialog');
     const amount=el('div','balance-preview','★ '+s.stars+'　→　★ '+(s.stars-price));
     row.before(amount);
     function confirmPick(item){
       row.replaceChildren();
       if(item){
         const display=el('div','star-pouch my-piece show158');
         display.append(sprite(item,series),el('b','','てんじの みほん'));row.append(display);
         buttonRow('↶ えらびなおす',choose)
       }
       const prize=el('strong','prize-title',item?(item.reading||item.name):'おまかせで １こ');
       row.append(prize);
       buttonRow('やめる',()=>d.close());
       const yes=buttonRow('★'+price+' つかう',()=>{yes.disabled=true;d.close();turn(false,item?.id)});
       yes.className='prize-yes';msg.textContent='もちものに はいるよ';
     }
     function buttonRow(label,action){return Playroom.btn(row,label,action)}
     function choose(){
       row.replaceChildren();row.classList.add('prize-list');
       msg.textContent='ほしいものを １つ えらぼう';
       for(const item of items)if(!owned(s,item.id)){
         const b=buttonRow(item.reading||item.name,()=>{row.classList.remove('prize-list');confirmPick(item)});
         b.prepend(sprite(item,series))
       }
     }
     buttonRow('★ じぶんで えらぶ',choose);
     buttonRow('？ おまかせ',()=>confirmPick(null));
     msg.textContent='どちらも ★'+price+'　まだ ほしは へらないよ';
   }
   function turn(trial,choice){
     if(busy||!alive()||(!trial&&!canBuy))return;
     busy=true;
     let result;
     if(!trial){
       try{
         if(C.capsuleCost(C.read(localStorage))!==price){shop();return}
         result=C.capsule(localStorage,series,'capsule:'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),undefined,price,choice);
       }catch(err){busy=false;text.textContent=err.message;return}
       wallet.textContent='★ '+C.read(localStorage).stars;
       PLAY_STARS.refresh();
     }
     b.querySelectorAll('button').forEach(btn=>btn.disabled=true);
     panel.style.minHeight=panel.offsetHeight+'px';
     canvas.classList.add('gacha-drum');
     stage.classList.add('spinning');
     text.textContent='カラカラ… どれが でるかな？';
     const capsule=button('',open,'gacha-capsule');
     capsule.setAttribute('aria-label','カプセルを開ける');capsule.disabled=true;capsule.hidden=true;
     const skip=button('演出をスキップ',finish,'gacha-skip');
     const guide=el('div','crank-guide',trial?'おためし　★０':'もうすぐ でるよ');
     controls.replaceChildren(guide,skip);links.hidden=true;
     stage.append(capsule);
     if(animated())StudioSound.sound('roll');
     player.roll(()=>{
       if(!alive())return;
       StudioSound.leave();sfx('drop');
       stage.classList.remove('spinning');stage.classList.add('capsule-ready');
       text.textContent='カプセルを おしてね！';
       capsule.hidden=false;capsule.disabled=false;
       guide.replaceChildren(button('あける！',open,'open-prize'));
     });
     function open(){
       if(capsule.disabled||!alive())return;
       capsule.disabled=true;skip.disabled=true;guide.textContent='✦　✦　✦';text.textContent='なにが でるかな？';
       stage.classList.remove('capsule-ready');
       StudioSound.sound('open');player.open(finish);
     }
     function finish(){
       if(!alive())return;
       player.stop();machine=null;clearTimeout(priceTimer);StudioSound.leave();sfx('yay');
       if(trial){
         shop();preview(b,series,dailySample(series),true);
       }else reveal(b,result);
     }
   }
 }
 function placeSample(sample,s){
   const {row,msg,d}=Fine.panel((owned(s,sample.id)?'じぶんの けん':'きょうの みほん')+'　'+sample.reading);
   const target=JAPAN_MAP.find(x=>x.id===sample.id);
   // One land neighbour per prefecture, or a nearby region across the water.
   const nearby=[2,3,2,3,3,4,6,9,10,11,13,8,14,13,16,17,18,17,20,19,23,23,24,25,26,27,28,27,30,29,32,31,34,35,34,37,36,39,38,41,42,41,40,45,46,45,46];
   const other=JAPAN_MAP.find(p=>p.code===nearby[target.code-1]);
   const big=sprite(sample,'japan');big.classList.add('pref-big');row.before(big);
   const map=el('div','pref-mini');row.append(map);
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');map.append(svg);
   const candidates=target.code%2?[target,other]:[other,target];
   const marks=[];
   function pick(p){
     if(p!==target){msg.textContent='ふちの でこぼこを みくらべよう';sfx('pop');return}
     for(const m of marks){m.b.disabled=true;m.path.setAttribute('fill',m.p===target?'#238c74':'#f5be5d');m.b.textContent=m.p.name+'　'+m.p.reading}
     const r=big.getBoundingClientRect(),v=marks.find(x=>x.p===target).path.getBoundingClientRect();
     if(!PREF.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches)big.animate?.([{transform:'none'},{transform:'translate('+(v.x+v.width/2-r.x-r.width/2)+'px,'+(v.y+v.height/2-r.y-r.height/2)+'px) scale('+Math.max(.12,v.height/r.height)+')'}],{duration:680,easing:'ease-in-out'});
     msg.textContent='ぴったり！ '+([1,47].includes(target.code)?'うみの むこうは ':'おとなりは ')+other.reading;
     sfx('yay')
   }
   candidates.forEach((p,i)=>{
     const path=sprite(p,'japan').querySelector('path');path.setAttribute('fill',i?'#eed5a5':'#c1e2f6');path.setAttribute('stroke','#345871');
     svg.append(path);
     const b=button((i?'② ':'① ')+p.name,()=>pick(p));row.append(b);b.prepend(sprite(p,'japan'));
     path.onclick=()=>{if(!b.disabled)pick(p)};marks.push({b,path,p})
   });
   const box=svg.getBBox();svg.setAttribute('viewBox',[box.x-5,box.y-5,box.width+10,box.height+10].join(' '));
   msg.textContent='ちずか したの かたちを おしてね'
 }
 function collection(drawMap,playMap){var b=document.getElementById('collection-body');b.innerHTML='';b.classList.add('museum-room');var s;try{s=C.read(localStorage);}catch(e){b.appendChild(el('p','',e.message));return;}b.appendChild(el('h1','','はっけん ミュージアム'));b.appendChild(el('p','museum-welcome','あつめた ものを かざろう！'));tabs(b,function(){collection(drawMap,playMap);});var items=list(selected),found=items.filter(function(i){return owned(s,i.id);});b.appendChild(el('p','museum-count','▣ '+found.length+' / '+items.length+' 展示品'));const focus=arrival;arrival=null;const sample=found.find(i=>i.id===focus)||found[0]||dailySample(selected);
 const shelf=el('div','star-pouch '+(found.length?'my-piece':'sample-piece'));shelf.append(sprite(sample,selected),el('strong','',(found.length?'じぶんの てんじ':'きょうの みほん')+'　'+sample.name),
 button('くらべる',()=>preview(b,selected,sample)),button('きのう',()=>preview(b,selected,dailySample(selected,-1))),button('ガチャポンへ',()=>show('shop')));
 if(selected==='japan')shelf.append(button('かたちを はめる',()=>placeSample(dailySample('japan'),s)));
 if(found.length)shelf.append(button('きょうの みほん',()=>preview(b,selected,dailySample(selected))));
 const clue=items.find(t=>!owned(s,t.id));
 if(clue&&found.length){
   const next=button('みほん　'+clue.name,()=>preview(b,selected,clue),'next-sample');
   next.prepend(sprite(clue,selected));shelf.append(next);
 }
 b.append(shelf);
 var stage=el('section','museum-showcase '+selected);b.appendChild(stage);
  if(selected==='japan'){var map=el('div','collection-map');stage.appendChild(map);var actions=el('div','museum-pref-actions'),select=el('select'),caption=el('p','museum-pref-note','地図の県を選んで、はずして何度でも遊べます。');select.setAttribute('aria-label','遊ぶ都道府県を選ぶ');found.forEach(function(item){var o=el('option','',item.name+'（'+item.reading+'）');o.value=item.id;select.appendChild(o);});function choose(id){var pref=items.find(function(p){return p.id===id;});actions.innerHTML='';if(!pref||!owned(s,id)){actions.appendChild(el('p','','まだ手に入れていない県です'));return;}select.value=id;actions.appendChild(el('strong','',pref.name));actions.appendChild(el('span','',pref.reading));var replay=button(s.placed.indexOf(id)>=0?'はずして遊ぶ':'この県で遊ぶ',function(){try{C.update(localStorage,function(s){s.placed=s.placed.filter(function(p){return p!==id;});});playMap(id);}catch(e){caption.textContent=e.message;}},'museum-primary');replay.dataset.replayPref=id;actions.appendChild(replay);}drawMap(map,null,false,id=>{
      if(!found.length&&id===sample.id){preview(b,selected,sample);return}
      choose(id);
    });
    Fine.map(map,found,id=>{const item=items.find(i=>i.id===id);if(owned(s,id)){choose(id);actions.scrollIntoView({block:'nearest'})}else preview(b,selected,item)});
    if(!found.length){
      const demo=map.querySelector('[data-pref="'+sample.id+'"]');
      if(demo){demo.setAttribute('fill','#ffd271');demo.setAttribute('stroke','#975407');demo.setAttribute('stroke-width','2.7')}
      caption.textContent='きいろは みほん。'+sample.name+' を おして くらべよう';
    }stage.appendChild(caption);if(found.length){stage.appendChild(select);stage.appendChild(actions);select.onchange=function(){choose(select.value);};choose(sample.id);}if(found.length)b.appendChild(button('手に入れた県でパズル',function(){playMap();},'museum-primary'));}
  else if(selected==='planet'){stage.appendChild(el('div','museum-sun','☀'));var orbit=el('div','planet-orbit');stage.appendChild(orbit);items.forEach(function(item){var tile=el('div','orbit-planet'+(owned(s,item.id)?' found':' missing'));if(owned(s,item.id))tile.appendChild(sprite(item,selected));else tile.appendChild(el('span','','？'));tile.appendChild(el('small','',owned(s,item.id)?item.name:'未発見'));orbit.appendChild(tile);});stage.appendChild(el('small','model-note','太陽からの順。大きさ・距離は模式的な表示です。'));}
  else if(selected==='kanji'||selected==='zodiac'){stage.appendChild(el('h2','',selected==='kanji'?'漢字の展示':'十二支の展示'));if(selected==='zodiac')stage.appendChild(el('p','museum-count','子から亥まで、十二支を集めよう。'));}
  else{stage.appendChild(el('h2','',found.length===6?'恐竜の展示が完成！':'恐竜の化石展示'));if(found.length===6){var full=el('img','complete-skeleton');full.width=1536;full.height=1024;full.src='museum-skeleton.webp';full.alt='６部位がそろった恐竜の全身骨格展示';stage.appendChild(full);}var skeleton=el('div','fossil-assembly');stage.appendChild(skeleton);items.forEach(function(item){var part=el('div','fossil-part part-'+item.index+(owned(s,item.id)?' found':' missing'));part.appendChild(owned(s,item.id)?sprite(item,'fossil'):el('span','','？'));part.appendChild(el('small','',item.name));skeleton.appendChild(part);});stage.appendChild(el('small','model-note','６つの部位を集める展示模型です。画像は模式的なイラストです。'));}
  if(s.featured){var favorite=itemFor(s.featured);if(favorite.item&&owned(s,s.featured)){var spot=el('div','museum-featured');spot.appendChild(el('strong','','きょうの主役'));spot.appendChild(sprite(favorite.item,favorite.series));spot.appendChild(el('span','',favorite.item.name));b.appendChild(spot);}}
  var grid=el('div','exhibit-grid');b.appendChild(grid);found.forEach(function(item){var tile=button('',function(){try{C.update(localStorage,function(s){s.featured=item.id;});collection(drawMap,playMap);}catch(e){tile.title=e.message;}},'exhibit-plinth');if(item.id===focus){tile.classList.add('arrived');tile.append(el('small','','★ ここだよ'));requestAnimationFrame(()=>{if(tile.isConnected){tile.scrollIntoView({block:'center'});tile.focus({preventScroll:true})}})}tile.appendChild(sprite(item,selected));tile.appendChild(el('strong','',item.name));tile.appendChild(el('small','',item.reading||'タップで主役の展示へ'));grid.appendChild(tile);});if(!found.length)b.appendChild(el('p','museum-empty','まだ空の展示室。最初のカプセルを開けよう。'));b.appendChild(button('ガチャポンへ',function(){show('shop');},'museum-primary'));b.scrollTop=0;
 }
 function challenge(container,id,onChoose){var info=itemFor(id);if(!info.item)return;var target=sprite(info.item,info.series);const detail=info.series!=='japan';
 target.classList.add('silhouette-target');
 target.setAttribute('aria-label','おてほん');
 if(detail){
   target.classList.add('rb-zoom');
   const frame=el('div','rb-lens');frame.appendChild(target);container.appendChild(frame);
 }else container.appendChild(target);
 container.appendChild(el('p','',detail?'おおきく みたよ。おなじ ものは どれ？':'おなじ かたちは どれ？'));var choices=list(info.series).filter(function(i){return i.id!==id;}).sort(function(){return QUEST.random()-.5;}).slice(0,2);choices.push(info.item);choices.sort(function(){return QUEST.random()-.5;});var row=el('div','exhibit-challenge');container.appendChild(row);choices.forEach(function(item){var b=button('',function(){onChoose(item.id===id,item.name);},'exhibit-choice');b.dataset.correct=String(item.id===id);b.appendChild(sprite(item,info.series));b.appendChild(el('strong','',item.name));row.appendChild(b);});}
 window.MUSEUM={leaveShop,challenge:challenge,shop:shop,collection:collection,items:list,select:function(key){if(themes[key])selected=key;},sprite:sprite};
})();
