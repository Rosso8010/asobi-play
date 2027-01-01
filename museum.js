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
 const outlines=new Map();
 function sprite(item,series){var p=el('div','exhibit-art '+series);
 if(series==='zodiac'&&window.Curator){
   p.innerHTML=Curator.animal(Number(item.id.split('-')[1])-1);p.appendChild(el('strong','',item.name));return p
 }
 if(series==='japan'&&outlines.has(item.id))return outlines.get(item.id).cloneNode(true);
 if(series==='japan'){var pref=JAPAN_MAP.find(function(v){return v.id===item.id;}),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path'),points=[].concat.apply([],pref.rings),xs=points.map(function(p){return p[0];}),ys=points.map(function(p){return p[1];}),x=Math.min.apply(null,xs),y=Math.min.apply(null,ys),w=Math.max.apply(null,xs)-x,h=Math.max.apply(null,ys)-y;svg.setAttribute('viewBox',[x-5,y-5,w+10,h+10].join(' '));path.setAttribute('d',pref.rings.map(function(r){return'M'+r.map(function(p){return p.join(',');}).join('L')+'Z';}).join(''));path.setAttribute('fill','#71c5a0');path.setAttribute('stroke','#f4dc99');path.setAttribute('stroke-width','1');svg.appendChild(path);p.appendChild(svg);outlines.set(item.id,p.cloneNode(true));}else if(series==='kanji'||series==='zodiac'){
   if(item.rare)p.classList.add('rare-exhibit');
   if(item.icon)p.appendChild(el('span','zodiac-icon',item.icon));
   p.appendChild(el('strong','',item.name));
 }else{var cols=series==='planet'?4:3,rows=2;p.style.backgroundImage='url(museum-'+(series==='planet'?'planets':'fossils')+'.webp)';p.style.backgroundSize=cols*100+'% '+rows*100+'%';p.style.backgroundPosition=(item.index%cols)/(cols-1)*100+'% '+Math.floor(item.index/cols)*100+'%';}p.setAttribute('role','img');p.setAttribute('aria-label',item.name);return p;}
 function tabs(container,fn){var nav=el('nav','museum-tabs');nav.setAttribute('aria-label','展示の種類');Object.keys(themes).forEach(function(key){var b=button(themes[key].icon+' '+themes[key].name.replace('ガチャ',container.id==='collection-body'?'展示':'ガチャ'),function(){selected=key;fn();});b.dataset.series=key;b.setAttribute('aria-pressed',selected===key?'true':'false');nav.appendChild(b);});container.appendChild(nav);}
 function itemFor(id){var series=id.indexOf('jp-')===0?'japan':id.split('-')[0];return {series:series,item:list(series).find(function(i){return i.id===id;})};}
 function animated(){return !PREF.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches;}
 function reveal(container,result,again=false){
   const {item,series}=itemFor(result.id);if(!item)return;
   const card=el('section','capsule-reveal found161'),stand=Fine.shelf(sprite(item,series));
   const area=el('div','found-label'),heading=el('h2','',item.name);
   const read=Curator.reading(item);
   stand.lastElementChild.textContent={japan:'にほん ちず',planet:'たいようけい',fossil:'きょうりゅう',kanji:'かんじ',zodiac:'えと'}[series];
   area.append(el('span','discovery-kicker',again?'まえの カプセル':'てんじに なかまいり！'));
   if(read&&read!==item.name)heading.prepend(el('small','',read));
   const note=el('p','',{
      japan:'ちずの どこに はまるかな？',
      planet:'たいようから なんばんめ？',
      fossil:'からだの どこに つくかな？',
      kanji:'ひとつずつ せんを みよう',
      zodiac:'つぎは なんの どうぶつかな？'
   }[series]);
   const visit=button('てんじを みる',()=>{selected=series;arrival=result.id;show('collection')},'museum-primary');
   visit.insertAdjacentHTML('afterbegin','<svg width="31" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M2 11L16 3L30 11V13H2Z M3 26H29V29H3Z" fill="currentColor"/><path d="M7 15V24M16 15V24M25 15V24" stroke-width="4" stroke="currentColor"/><circle cx="16" cy="9" r="2" fill="#ffdd78"/></svg>');
   area.append(heading,note,visit,button('ガチャポンに もどる',shop));
   card.append(stand,area);
   container.replaceChildren(card);container.scrollTop=0;
   if(!animated()||again)card.classList.add('quiet-crank');
   else if(stand.animate){
     // A quiet, short sparkle along the outside edges keeps both the specimen and controls clear.
     for(let i=0;i<6;i++){
       const speck=el('i','case-glint','✦');speck.setAttribute('aria-hidden','true');
       speck.style.cssText='top:'+(15+30*(i>>1))+'%;'+(i%2?'left':'right')+':-11%';
       stand.append(speck);
       const a=speck.animate([{opacity:0,transform:'translateY(10px) scale(.6)'},{opacity:1,offset:.25},{opacity:0,transform:'translateY(-12px) scale(1)'}],{duration:580,delay:i*35,fill:'both'});
       a.onfinish=a.oncancel=()=>speck.remove()
     }
   }
 }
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
 const chosenSamples={};
 let sampleFocus=null;
 // A freely reversible observation game. No clock, purchases, or changes to ownership.
 function preview(parent,series,target,trySpin){
   const pane=el('dialog','look-pair fielder161');
   const status=el('strong'),example=sprite(target,series),row=el('div','look-picks');
   const noun={japan:'ちずの かたち',planet:'わくせい',fossil:'ほね',kanji:'かんじ',zodiac:'どうぶつ'}[series];
   const question='おなじ '+noun+'は どれ？';
   status.setAttribute('role','status');status.textContent=question;
   pane.setAttribute('aria-label',question);
   const targetName=Curator.reading(target);
   const header=el('div','lookhead161'),control=el('div','lens161'),foot=el('div','lookfoot161');
   const sample=el('b','sample-ribbon',trySpin?'みほん':'かんさつしつ');
   const close=button('とじる',()=>pane.close());
   header.append(sample,status,close);
   pane.append(header,example,row,control,foot);
   const help=el('small','how164','おすか、みほんに かさねてみよう');
   const puzzle=el('div','target164');
   puzzle.setAttribute('aria-hidden','true');
   puzzle.innerHTML='<svg viewBox="0 0 56 56"><path d="M7 34v9q0 5 5 5h32q5 0 5-5v-9M28 6v27M17 23l11 11 11-11" stroke-width="6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
   pane.append(puzzle);foot.append(help);
   const outline=()=>example.querySelector('.trace164')?.remove();
   function imprint(art){
     outline();if(series!=='japan'||covered)return;
     const line=art.querySelector('svg')?.cloneNode(true);
     if(!line)return;
     line.classList.add('trace164');line.setAttribute('aria-hidden','true');
     example.append(line)
   }
   const cancelDrop=Feel.carry(row,'button',b=>{
     if(solved||!b.isConnected)return null;
     outline();
     const art=b.querySelector('.exhibit-art'),ghost=art.cloneNode(true);
     ghost.classList.add('flying164');ghost.setAttribute('aria-hidden','true');
     const rect=example.getBoundingClientRect(),a=art.getBoundingClientRect();
     const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
     ghost.style.setProperty('--size164',Math.min(130,a.width)+'px');
     b.classList.add('empty164');pane.classList.add('holding164');pane.append(ghost);
     Feel.playTouch('lift');
     const inside=e=>e.clientX>=rect.left-10&&e.clientX<=rect.right+10&&e.clientY>=rect.top-10&&e.clientY<=rect.bottom+10;
     let over=false;
     return {
       move(e){
         const next=inside(e);
         if(next!==over){
           over=next;pane.classList.toggle('aligned164',over);
           if(over){Feel.playTouch('tick');imprint(art)}else outline()
         }
         const x=over?cx:e.clientX,y=over?cy:Math.max(60,e.clientY-56);
         ghost.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
       },
       stop(e){
         ghost.remove();outline();b.classList.remove('empty164');
         pane.classList.remove('holding164','aligned164');
         if(e&&inside(e)&&pane.open&&b.isConnected)b.click();
         else if(e)Feel.playTouch('back')
       }
     }
   });
   const options=list(series).filter(x=>x.id!==target.id);
   const matchKey='asobi-look-'+series;
   let wins=0;
   try{wins=Math.max(0,Math.trunc(Number(localStorage.getItem(matchKey))||0));if(!Number.isFinite(wins))wins=0}catch{}
   const profiles=new Map();
   const profile=item=>{
     if(profiles.has(item.id))return profiles.get(item.id);
     let score=0;
     if(series==='japan'){
       const p=JAPAN_MAP.find(p=>p.id===item.id).rings.flat();
       const extent=i=>Math.max(...p.map(x=>x[i]))-Math.min(...p.map(x=>x[i]));
       score=Math.log(extent(0)/extent(1));
     }else if(series==='kanji')score=KANJI_STROKES[item.name]?.length||1;
     else if(series==='planet')score=[1,2,2,1,4,5,3,3][item.index];
     profiles.set(item.id,score);return score
   };
   if(['japan','kanji','planet'].includes(series)){
     const pivot=profile(target);
     options.sort((a,b)=>Math.abs(profile(a)-pivot)-Math.abs(profile(b)-pivot));
     if(wins<3)options.reverse();
   }
   const alt=options[(dayIndex()+wins)%Math.min(options.length,wins<3?3:2)];
   let count=2,covered=false,solved=false,other=alt;
   const veil=el('div','veil161');
   veil.setAttribute('aria-hidden','true');
   veil.innerHTML='<svg viewBox="0 0 128 128"><rect x="9" y="9" width="110" height="110" rx="18" fill="none" stroke="#9fbeb8" stroke-dasharray="6 6" stroke-width="3"/><path d="M61 22Q64 18 67 22L79 45 105 49Q110 51 105 57L87 75 91 102Q91 107 85 105L64 93 42 105Q36 108 37 100L41 75 21 55Q18 49 25 49L49 45Z" fill="#ffd568"/><path d="M54 58Q55 47 65 48Q80 49 73 62L64 70V74M64 83V84" stroke="#3c3768" fill="none" stroke-width="6.5" stroke-linecap="round"/></svg>';
   pane.append(veil);
   const cover=button('',()=>{
     cancelDrop();outline();covered=!covered;status.textContent=question;help.textContent=covered?'おなじ かたちを おぼえたかな？':'おすか、みほんに かさねてみよう';refresh();sfx('pop')
   },'cover161');
   const scale=button('',()=>{
      cancelDrop();outline();count=count===2?4:2;paint();sfx('drop')
   },'scale161');
   control.append(cover,scale);
   function refresh(){
     pane.classList.toggle('covered',covered);
     example.setAttribute('aria-hidden',String(covered));
     cover.setAttribute('aria-pressed',String(covered));
     cover.textContent=covered?'◉ みほんを みる':'◌ かくしてみる';
     scale.setAttribute('aria-pressed',String(count===4));
     scale.textContent=count===4?'▥ ２つに もどす':'▦ ４つで ためす';
   }
   function compare(){
      solved=true;
      try{localStorage.setItem(matchKey,String(wins+1))}catch{}
      cancelDrop();example.remove();control.remove();veil.remove();puzzle.remove();row.replaceChildren();
      row.className='look-picks pref-compare';
      pane.classList.add('found161');
      let state;try{state=C.read(localStorage)}catch{}
      for(const [x,label] of [[target,'みほん'],[other,'くらべたよ']]){
         const frame=el('div',state&&owned(state,x.id)?'in-book':'sample-only');
         frame.append(el('small','',label),sprite(x,series),el('strong','',Curator.reading(x)));row.append(frame);
      }
      let clue=feature(target,series);
      if(series==='japan'){
         const diff=profile(target)-profile(other);
         clue=Math.abs(diff)<.06?'たてと よこの わりあいが にているね':'もう ひとつより '+(diff>0?'よこに ひろいね':'たてに ながいね');
      }else if(series==='kanji'){
         const n=profile(target),m=profile(other);
         clue=n===m?'おなじ '+n+'かく だね':n+'かく と '+m+'かく。'+Math.abs(n-m)+'かく ちがうね';
      }
      status.textContent='ぴったり！ '+targetName;
      try{const key='asobi-observe167-'+series,old=JSON.parse(localStorage.getItem(key)||'[]');localStorage.setItem(key,JSON.stringify([...new Set([...old,target.id])]))}catch{}
      if(!Feel.still()&&!PREF.calm)row.firstChild.animate?.([{transform:'scale(.94)'},{transform:'scale(1.02)',offset:.6},{transform:'none'}],{duration:200,easing:'ease-out'});
      foot.replaceChildren(el('strong','',clue));
      speak(targetName+'。'+clue,'ja-JP',.85);
      const next=trySpin?button('みほんを みにいく →',()=>{
        sampleFocus=target.id;pane.close();show('collection')
      },'museum-primary'):button('べつの かたちを くらべる →',()=>{
        pane.close();preview(parent,series,other)
      },'museum-primary');
      foot.append(next);
      if(!trySpin)foot.append(button('てんじを みる',()=>{sampleFocus=target.id;selected=series;pane.close();show('collection')}));
      close.focus({preventScroll:true})
   }
   function paint(){
      other=alt;status.textContent=question;help.textContent=covered?'おなじ かたちを おぼえたかな？':'おすか、みほんに かさねてみよう';
      pane.classList.toggle('four161',count===4);
      const items=[target,alt];
      if(count===4){
        const rest=options.filter(x=>x.id!==alt.id);
        const first=(dayIndex()+wins)%rest.length;
        items.push(rest[first],rest[(first+1)%rest.length]);
      }
      row.replaceChildren();
      for(let i=items.length-1;i>0;i--){
         const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]
      }
      for(const item of items){
        const pick=button('',()=>{
          if(solved)return;
          if(item.id===target.id){sfx('yay');compare();return}
          other=item;
          // Keep the chosen comparison accessible, without removing a possible answer.
          [...row.children].forEach(b=>b.classList.toggle('tried',b===pick));
          imprint(pick);
          if(series==='japan'&&!covered){
            status.textContent='どこが ちがうかな？';
            help.textContent='てんせんと みほんを くらべよう'
          }else{
            status.textContent=covered?'みほんも みられるよ':feature(target,series);
            help.textContent='もうひとつも ためそう'
          }
          Feel.playTouch('back')
        });
        pick.setAttribute('aria-label',Curator.reading(item));pick.appendChild(sprite(item,series));row.append(pick)
      }
      refresh()
   }
   paint();
   parent.append(pane);pane.onclose=()=>{cancelDrop();pane.remove()};pane.showModal();
 }
 let machine=null,releaseCrank=null;
 function leaveShop(){
   if(releaseCrank){releaseCrank();releaseCrank=null}
   clearTimeout(priceTimer);
   if(machine)machine.stop();
   machine=null;
   StudioSound.leave();
   document.querySelector('#shop-body .look-pair[open]')?.close();
 }
 function leaveCabinet(){leaveShop();document.getElementById('shop-body').replaceChildren()}
 function shop(){
   leaveShop();StudioSound.preload(['roll','open']);
   const b=document.getElementById('shop-body');
   b.replaceChildren();Feel.rewind(b);b.classList.add('gacha-room');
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
   // The handle and the large yellow button always play with a free specimen.
   const text=el('p','gacha-status');
   text.setAttribute('role','status');
   const spin=button(complete?'ぜんぶ かざったよ！':'★'+price+'で あつめる ›',confirmPrize,'gacha-spin');
   spin.disabled=!canBuy;
   const free=button('まわして　かたちさがし',()=>turn(true),'free-preview');
   free.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><path d="M7 17a14 14 0 1 1 1 11M2 14l5 6 7-6" stroke="#0c6359" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="21" cy="20" r="9" fill="white"/><path d="M12 20a9 9 0 0 1 18 0" fill="#eb5c58"/></svg>');
   let demo=items.find(x=>x.id===chosenSamples[series])||dailySample(series);
   const note=el('div','crank-copy',feature(demo,series)+'　★０で あそべるよ');
   const look166=button('',()=>preview(b,series,demo),'focus166');
   function change166(){
     look166.replaceChildren(sprite(demo,series),el('span','',feature(demo,series)),el('b','','くらべる ›'))
   }
   change166();stage.append(look166);
   const deck=Curator.specimens({items,series,demo,sprite,has:x=>owned(s,x.id),select:x=>{
     demo=x;chosenSamples[series]=x.id;change166();note.textContent=feature(x,series);
     free.setAttribute('aria-label','ほしを つかわずに まわす　'+demo.name+' の かたちさがし')
   }});
   const controls=el('div','crank-controls');
   try{const seen=JSON.parse(localStorage.getItem('asobi-observe167-'+series)||'[]');if(seen.length)note.textContent='みくらべた かたち　'+seen.length+'こ　★０で あそべるよ'}catch{}
   controls.append(deck,free,note);
   const links=el('div','crank-links');
   links.append(button('てんじを みる　'+count+' / '+items.length,()=>show('collection')),spin);
   panel.append(text,controls,links);
   const foot=el('div','gacha-policy');
   if(s.lastCapsule)foot.append(button('まえの カプセル',()=>{leaveShop();reveal(b,s.lastCapsule,true)}));
   foot.append(el('small','',complete?'どの みほんでも あそべるよ':'あつめるときだけ ★'+price+'。つぎは ★'+(price+5)+' で、よる０じに ★20 に もどるよ。'+(series==='kanji'?'「楽」を おまかせで ひくのは 通常の字があるとき ２％、最後の１字なら確定。':'')));
   b.append(foot);
   let busy=false;
   const midnight=new Date();midnight.setHours(24,0,0,0);
   const alive=()=>machine===player&&cur==='shop'&&b.contains(stage);
   priceTimer=setTimeout(()=>{if(!busy&&alive())shop()},Math.max(0,midnight-Date.now()));
   // The crank itself always starts the free shape game. A drag never enters
   // the separate collection confirmation, even if released over it.
   let winding=false;
   releaseCrank=Feel.carry(stage,'.gacha-handle',(button,x,y)=>{
     if(!alive()||busy)return null;
     const rect=handle.getBoundingClientRect();
     const radius=rect.width*.5,cx=rect.left+radius,cy=rect.top+rect.height*.5;
     const center=Math.hypot(x-cx,y-cy)<radius*.37;
     let last=Math.atan2(y-cy,x-cx),amount=0,teeth=0,side=0,inBounds=true;
     winding=true;stage.classList.add('winding164');
     Feel.playTouch('lift');
     const move=e=>{
       const dx=e.clientX-cx,dy=e.clientY-cy,dist=Math.hypot(dx,dy);
       const inside=dist<radius*2.15;
       if(!inside){
         if(inBounds){amount=0;teeth=0;stage.classList.remove('latched164');player.crank(0)}
         inBounds=false;return
       }
       if(center){
         const sx=e.clientX-x,sy=e.clientY-y;
         if(!side)side=Math.abs(sx)>=Math.abs(sy)?1:2;
         amount=(side===1?sx:sy)/Math.max(30,radius*.94)
       }else if(dist>radius*.24){
         const a=Math.atan2(dy,dx);
         if(inBounds)amount+=Math.atan2(Math.sin(a-last),Math.cos(a-last))/(Math.PI*.5);
         last=a
       }
       inBounds=true;
       amount=Math.max(-1.45,Math.min(1.45,amount));
       // Let a little finger drift back after reaching the notch.
       const progress=Math.min(1,Math.abs(amount)/.84);
       const n=teeth===5&&progress>.82?5:Math.floor(progress*5);
       if(n!==teeth){
         if(n>teeth)Feel.playTouch(n===5?'place':'tick');
         teeth=n;stage.classList.toggle('latched164',n===5)
       }
       player.crank(Math.sign(amount)*(teeth===5?1:progress))
     };
     return {move,stop(e){
       if(e&&alive())move(e);
       stage.classList.remove('winding164','latched164');winding=false;
       if(!alive()||busy)return;
       if(e&&inBounds&&teeth===5)turn(true,null,Math.sign(amount));
       else{player.crank(0);Feel.playTouch('back')}
     }}
   });
   function confirmPrize(){
     if(!canBuy||busy||winding||!alive())return;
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
   function turn(trial,choice,direction=0){
     if(busy||winding||!alive()||(!trial&&!canBuy))return;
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
     },direction);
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
         shop();preview(b,series,demo,true);
       }else reveal(b,result);
     }
   }
 }
 function placeSample(sample,s){
   const {row,msg,d}=Fine.panel((owned(s,sample.id)?'じぶんの てんじ':'みほん')+'　'+sample.reading);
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
 // This button outlives the entire room. A closure created inside collection()
 // also kept the first map, exhibit and their listeners alive on every visit.
 function openCapsules(){show('shop')}
 function leaveCollection(){document.getElementById('collection-body').replaceChildren()}
 function collection(drawMap,playMap){var b=document.getElementById('collection-body');b.innerHTML='';b.classList.add('museum-room');var s;try{s=C.read(localStorage);}catch(e){b.appendChild(el('p','',e.message));return;}b.appendChild(el('h1','','はっけん ミュージアム'));b.appendChild(el('p','museum-welcome','あつめた ものを かざろう！'));tabs(b,function(){collection(drawMap,playMap);});var items=list(selected),found=items.filter(function(i){return owned(s,i.id);});b.appendChild(el('p','museum-count','▣ '+found.length+' / '+items.length+' 展示品'));const focus=arrival;arrival=null;const sample=items.find(i=>i.id===sampleFocus)||found.find(i=>i.id===focus)||found.find(i=>i.id===s.featured)||found[0]||dailySample(selected);
 const shelf=el('div','star-pouch '+(found.length?'my-piece':'sample-piece'));
 const chosen=el('strong','',(owned(s,sample.id)?'じぶんの てんじ　':sampleFocus?'みほん　':'きょうの みほん　')+sample.name);
 const compare=button('くらべる',()=>preview(b,selected,activePiece));
 const showAll=button('みほんを えらぶ',()=>Curator.catalog({series:selected,items,sprite,has:x=>owned(s,x.id),demo:activePiece,days:[dailySample(selected,-1),dailySample(selected)],select:x=>{
   focusPiece(x);
   if(selected==='japan'&&owned(s,x.id))choose(x.id);
   if(selected!=='japan')stage.selectExhibit(x);
   preview(b,selected,x);
 }}),'open-specimens');
 let activePiece=sample;
 shelf.append(sprite(sample,selected),chosen,compare,showAll);
 if(selected==='japan')shelf.append(button('かたちを はめる',()=>placeSample(activePiece,s),'place-pref'));
 b.append(shelf);
 b.classList.toggle('atlas160',selected==='japan');
 if(sampleFocus){
   const visitor=items.find(i=>i.id===sampleFocus);sampleFocus=null;
   if(visitor){
     const memory=el('div','visitor160');
     shelf.hidden=true;
     memory.append(sprite(visitor,selected),el('strong','','さっきの みほん　'+visitor.name),el('span','',feature(visitor,selected)),button('もういちど',()=>preview(b,selected,visitor)),button('てんじに もどる',()=>{memory.remove();shelf.hidden=false}));
     shelf.before(memory);
   }
 }
 var stage=el('section','museum-showcase '+selected);b.appendChild(stage);
  let choose;
  if(selected==='japan'){var map=el('div','collection-map');stage.appendChild(map);var actions=el('div','museum-pref-actions'),select=el('select'),caption=el('p','museum-pref-note','しるしの ついた けんも、もういちど あそべるよ。');select.setAttribute('aria-label','遊ぶ都道府県を選ぶ');found.forEach(function(item){var o=el('option','',item.name+'（'+item.reading+'）');o.value=item.id;select.appendChild(o);});choose=function(id){var pref=items.find(function(p){return p.id===id;});if(pref)focusPiece(pref);actions.innerHTML='';if(!pref||!owned(s,id)){actions.appendChild(el('p','','まだ手に入れていない県です'));return;}select.value=id;actions.appendChild(el('strong','',pref.name));actions.appendChild(el('span','',pref.reading));var replay=button(s.placed.indexOf(id)>=0?'もういちど はめる':'この県で遊ぶ',function(){try{playMap(id);}catch(e){caption.textContent=e.message;}},'museum-primary');replay.dataset.replayPref=id;actions.appendChild(replay);};drawMap(map,null,false,id=>{
      if(!owned(s,id)){preview(b,selected,items.find(p=>p.id===id));return}
      choose(id);
    });
    Fine.map(map,found,id=>{const item=items.find(i=>i.id===id);if(owned(s,id)){choose(id);actions.scrollIntoView({block:'nearest'})}else preview(b,selected,item)});
    const svg=map.querySelector('svg');
    if(svg){
      const demoPref=JAPAN_MAP.find(p=>p.id===sample.id);
      const edges=[1,7,14,23,30,35,39,46,47];
      const region=edges.findIndex(n=>demoPref.code<=n);
      const group=stage.querySelector('.regions157');
      const zoom=stage.querySelector('.area-open');
      const target=group?.children[region];
      if(target&&zoom){
        zoom.textContent='⌖ '+sample.name+'を さがす';
        zoom.onclick=()=>zoom.dataset.focus?Curator.region(zoom,group):target.click();
        target.classList.add('marked160');target.prepend(el('span','region-pin164','⌖'));
      }
      for(const pref of JAPAN_MAP){
        const shape=svg.querySelector('[data-pref="'+pref.id+'"]');
        if(!shape)continue;
        if(pref.id===sample.id)shape.classList.add('sample164');
        if(owned(s,pref.id))continue;
        const i=edges.findIndex(n=>pref.code<=n);
        shape.style.fill=['#b5d9ef','#a6e2dc','#e2c8f5','#a2ddbe','#f7d099','#f8bdb0','#f2b9db','#dae69b','#a4d8df'][i];
      }
    }
    if(!found.length){
      caption.textContent='なぞって なまえを みよう';
    }stage.appendChild(caption);if(found.length){stage.appendChild(select);stage.appendChild(actions);select.onchange=function(){choose(select.value);};if(owned(s,sample.id))choose(sample.id);else{select.prepend(new Option('じぶんの けんを えらぶ','',true,true));}}if(found.length)b.appendChild(button('手に入れた県でパズル',function(){playMap();},'museum-primary'));}
  else Curator.gallery({stage,series:selected,items,sprite,sample,has:x=>owned(s,x.id),onFocus:focusPiece});
  function focusPiece(item){
    activePiece=item;
    const art=sprite(item,selected);shelf.firstElementChild.replaceWith(art);
    chosen.textContent=(owned(s,item.id)?'じぶんの てんじ　':'みほん　')+item.name;
    if(selected==='japan'){
      Curator.labelRegion(stage,item);
      if(!owned(s,item.id)){actions.replaceChildren();if(select)select.selectedIndex=-1}
    }
  }
  if(s.featured){var favorite=itemFor(s.featured);if(favorite.item&&owned(s,s.featured)){var spot=el('div','museum-featured');spot.appendChild(el('strong','','きょうの主役'));spot.appendChild(sprite(favorite.item,favorite.series));spot.appendChild(el('span','',favorite.item.name));b.appendChild(spot);}}
  if(found.length){
   Curator.shelves(b,found,focus||s.featured,item=>{
     const tile=button('',()=>{
       try{
         C.update(localStorage,s=>{s.featured=item.id});
         collection(drawMap,playMap)
       }catch(e){tile.title=e.message}
     },'exhibit-plinth');
     if(item.id===focus){
       tile.classList.add('arrived');tile.append(el('small','','★ ここだよ'));
       requestAnimationFrame(()=>{if(tile.isConnected){tile.scrollIntoView({block:'center'});tile.focus({preventScroll:true})}})
     }
     if(item.id===s.featured)tile.setAttribute('aria-pressed','true');
     tile.dataset.artifact=item.id;
     tile.append(sprite(item,selected),el('strong','',item.name),el('small','',item.reading||'タップで主役の展示へ'));
     return tile
   })
 }else b.appendChild(el('p','museum-empty','みほんで あそべるよ。あつめた ものも ここに かざれるよ。'));
 // A small navigation link stays next to Home, separate from the large discovery actions.
 const bar=b.parentElement.querySelector('.topbar');
 if(bar&&!bar.querySelector('.back-to-samples163')){
   const back=button('ガチャポンへ',openCapsules,'homebtn back-to-samples163');
   back.style.marginInlineStart='auto';bar.appendChild(back)
 }
 Feel.rewind(b);
 }
 function challenge(container,id,onChoose){var info=itemFor(id);if(!info.item)return;var target=sprite(info.item,info.series);const detail=info.series!=='japan';
 target.classList.add('silhouette-target');
 target.setAttribute('aria-label','おてほん');
 if(detail){
   target.classList.add('rb-zoom');
   const frame=el('div','rb-lens');frame.appendChild(target);container.appendChild(frame);
 }else container.appendChild(target);
 container.appendChild(el('p','',detail?'おおきく みたよ。おなじ ものは どれ？':'おなじ かたちは どれ？'));var choices=list(info.series).filter(function(i){return i.id!==id;}).sort(function(){return QUEST.random()-.5;}).slice(0,2);choices.push(info.item);choices.sort(function(){return QUEST.random()-.5;});var row=el('div','exhibit-challenge');container.appendChild(row);choices.forEach(function(item){var b=button('',function(){onChoose(item.id===id,item.name);},'exhibit-choice');b.dataset.correct=String(item.id===id);b.appendChild(sprite(item,info.series));b.appendChild(el('strong','',item.name));row.appendChild(b);});}
 window.MUSEUM={leaveCollection,leaveShop:leaveCabinet,challenge:challenge,shop:shop,collection:collection,items:list,select:function(key){if(themes[key])selected=key;},sprite:sprite};
})();
