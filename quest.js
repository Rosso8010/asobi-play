(function(){
 'use strict';
 var C=WORLD_CORE,clocks={brain:C.clock(),rush:C.clock(),adventure:C.clock(),quest:C.clock()},run=null,active=false,engine=null,paused=false,won=false,ready=false,screen,body,bar,overlay,timer=null,buddy=null,works=[],initializing=false,menuRequested=false,sessionStart=Date.now(),pausedAt=0;
 function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
 function btn(text,fn,cls){var b=el('button',cls||'',text);b.type='button';b.addEventListener('click',fn);return b;}
 function state(){return C.read(localStorage);}
 function parent(){try{return state().parent;}catch(e){return{range:'mixed',ops:['add','sub','mul','div'],brain:2,priority:true,hint:'step',mob:true,session:10,lock:true};}}
 function notify(text){var e=document.getElementById('quest-message');if(e)e.textContent=text;}
 const resumeKey='asobi-quest-run-v1';
 let seed=0;
 function random(){
   if(!active||!run?.continuous)return Math.random();
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   return seed/4294967296;
 }
 function persist(){
   if(!run?.continuous)return;
   try{localStorage.setItem(resumeKey,JSON.stringify(run));return true}catch{return false}
 }
 function homeEntry(){
   if(document.querySelector('.quest-modal'))return;
   let saved;
   try{saved=JSON.parse(localStorage.getItem(resumeKey))}catch{}
   const all=catalogue(),find=t=>all.find(x=>x.key===t?.key),game=find(saved?.route?.[0]);
   if(!saved?.continuous||!game||typeof saved.id!=='string'||!Number.isSafeInteger(saved.round)||saved.round<0)return beginRush();
   const solved=saved.lastAward===saved.id+':'+saved.round;
   heading('ひらめきラッシュ','');updateBar();bar.querySelector('.quest-progress').textContent='つづきから';
   const d=modal('どこから あそぶ？',solved?'つぎの もんだいへ':game.name+' を はじめから');
   d.box.classList.add('rush-continue');
   const picture=el('div','rb-icon');
   picture.innerHTML=solved?TravelArt.friend('joy'):RushBook.badge(all.indexOf(game));d.box.prepend(picture);
   d.box.append(btn((saved.round+(solved?2:1))+'もんめから',()=>{
      d.close();sessionStart=Date.now();stopTimers();
      run={...saved,route:[game],index:0,bag:Array.isArray(saved.bag)?saved.bag.map(find).filter(Boolean):[]};
      if(solved){active=true;paused=false;advance()}else launch()
   },'quest-primary'),btn('あたらしく',()=>{d.close();beginRush()}),btn('ホームへ',()=>{d.close();show('home')}));
 }
 function record(kind){if(!active||!run||won)return;try{C.update(localStorage,function(s){var key=run.route[run.index].kind,st=s.stats[key]||{tries:0,hints:0,clears:0};st[kind]=(st[kind]||0)+1;s.stats[key]=st;});}catch(e){notify(e.message);}}
 function stopTimers(){clearGesture?.();if(timer){clearTimeout(timer);timer=null;}Object.keys(clocks).forEach(function(k){clocks[k].reset();});}
 function heading(title,copy){body.classList.remove('rush-celebrate','rush-menu');body.innerHTML='';body.scrollTop=0;body.appendChild(el('h1','',title));if(copy)body.appendChild(el('p','quest-instruction',copy));}
 function scene(){var s=el('div','quest-scene');body.appendChild(s);if(buddy){var im=el('img','quest-buddy');im.src=buddy.img;im.alt=buddy.title;im.draggable=false;s.appendChild(im);}if(parent().mob){works.filter(function(w){return !buddy||w.id!==buddy.id;}).slice(0,2).forEach(function(w,i){var im=el('img','quest-mob mob-'+i);im.src=w.img;im.alt='観客 '+w.title;s.appendChild(im);});}return s;}
 function controls(){var row=el('div','quest-actions');body.appendChild(row);return row;}
 function updateBar(){document.querySelectorAll('.rush-options').forEach(x=>{x.hidden=!active||!run?.continuous;x.title='つぎへ・５こで ひとやすみ'});document.querySelectorAll('.quest-skip').forEach(function(b){b.disabled=!active||!run||!run.continuous;});var s;try{s=state();}catch(e){notify(e.message);s={stars:'?'};}bar.querySelector('.quest-progress').textContent=active&&run?((run.continuous?(run.round+1)+' もんめ':'STAGE '+(run.index+1)+' / '+run.route.length)):'冒険を選ぶ';bar.querySelector('.quest-wallet').textContent='★ '+s.stars;}
 function addMsg(){var m=el('p','quest-feedback');m.id='quest-message';m.setAttribute('role','status');body.appendChild(m);}
 function stats(){try{var s=state(),text=Object.keys(s.stats).map(function(k){var r=s.stats[k];return k+'：クリア '+(r.clears||0)+'／試行 '+(r.tries||0)+'／ヒント '+(r.hints||0);}).join('\n');return text||'まだ記録はありません';}catch(e){return e.message;}}
 function modal(title,text){var ov=el('div','quest-modal'),box=el('section','quest-modal-box');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',title);box.appendChild(el('h2','',title));if(text)box.appendChild(el('p','',text));ov.appendChild(box);document.body.appendChild(ov);var previous=document.activeElement;function close(){document.removeEventListener('keydown',trap);ov.remove();if(previous&&previous.focus)previous.focus();}function trap(e){if(e.key==='Tab'){var all=Array.from(box.querySelectorAll('button,input,select'));if(e.shiftKey&&document.activeElement===all[0]){e.preventDefault();all[all.length-1].focus();}else if(!e.shiftKey&&document.activeElement===all[all.length-1]){e.preventDefault();all[0].focus();}}}document.addEventListener('keydown',trap);setTimeout(function(){var b=box.querySelector('button,input,select');if(b)b.focus();},0);return{box:box,close:close};}
 const speedKey='asobi-rush-manual';
 function manual(){try{return localStorage.getItem(speedKey)==='1'}catch{return false}}
 function paceText(){return manual()?'じぶんで つぎへ':'じどうで つぎへ'}
 function setupSpeed(box){
   const b=btn(paceText(),()=>{
     try{localStorage.setItem(speedKey,manual()?'0':'1')}catch{return}
     b.textContent=paceText();b.setAttribute('aria-pressed',manual());
     document.querySelectorAll('.rush-options').forEach(x=>x.textContent=manual()?'じぶんで ▾':'じどう ▾');
   },'rush-break-toggle');
   b.setAttribute('aria-pressed',manual());box.appendChild(b);
 }
 const restKey='asobi-rush-break-v1';
 function restChoice(){try{return localStorage.getItem(restKey)??(localStorage.getItem(speedKey)==='0'?'0':'first')}catch{return 'first'}}
 function rests(){return restChoice()!=='0'}
 function setupBreak(b){
   function refresh(){b.textContent=restChoice()==='first'?'はじめの ５こで ひとやすみ':rests()?'✓ ５こで ひとやすみ':'５こで ひとやすみ　オフ';b.setAttribute('aria-pressed',String(rests()));}
   b.onclick=()=>{try{localStorage.setItem(restKey,rests()?'0':'5');}catch(_){notify('ほぞん できませんでした');}refresh();};
   refresh();
 }
 window.addEventListener('DOMContentLoaded',()=>setupBreak(document.getElementById('rush-break')));
 function intermission(){
   const d=modal('５こ あそんだね！','ほしは そのまま。つづける？');
   overlay=d;paused=true;pausedAt=Date.now();
   d.box.classList.add('rush-rest');
   d.box.insertAdjacentHTML('afterbegin',TravelArt.friend('joy')+'<strong>★ ★ ★ ★ ★</strong>');
   function exit(again){
      d.close();overlay=null;paused=false;sessionStart+=Date.now()-pausedAt;
      if(again)advance();else leaveRun();
   }
   const movie=body.querySelector('.rb-movie');if(movie){d.box.prepend(movie);movie.play().catch(()=>movie.remove())}
   d.box.appendChild(btn('▶ つぎへ',()=>exit(true),'quest-primary'));
   const t=run.route[run.index],index=catalogue().findIndex(x=>x.key===t.key);
   if(index>=0){
     const again=btn('↻ もういちど　'+(t.name||t.label||'この あそび'),()=>{
       d.close();overlay=null;paused=false;sessionStart+=Date.now()-pausedAt;replay()
     },'again157');
     const art=el('span','rb-icon');art.innerHTML=RushBook.badge(index);again.prepend(art);d.box.append(again)
   }
   d.box.appendChild(btn('⌂ きょうは おしまい',()=>exit(false)));
 }
 function pause(){if(!active||paused)return;paused=true;pausedAt=Date.now();Object.keys(clocks).forEach(function(k){clocks[k].pause();});RushStudio.stop();RushStudio.quiet();var d=modal('一時停止','再開すると、止めたところから続きます。');overlay=d;if(run&&run.continuous){
   if(run.discovery){const card=el('div','run-photo');card.innerHTML='<span class="rb-icon">'+RushBook.badge(catalogue().findIndex(t=>t.key===run.discoveryKey))+'</span>';card.append(document.createTextNode('できた！ '+run.discovery));d.box.append(card)}
   d.box.insertAdjacentHTML('beforeend',PlayLevel.button('rush'));var rest=btn('',function(){},'rush-break-toggle');setupSpeed(d.box);setupBreak(rest);d.box.appendChild(rest);}d.box.appendChild(btn('▶ 再開',function(){d.close();overlay=null;sessionStart+=Date.now()-pausedAt;paused=false;Object.keys(clocks).forEach(function(k){clocks[k].resume();});if(run&&!won)gesture(run.route[run.index],true);}));if(run)d.box.appendChild(btn('ゲームを えらぶ',function(){d.close();overlay=null;paused=false;active=false;engine=null;stopTimers();document.body.classList.remove('quest-playing');window.QUEST.menu('library');}));
 d.box.appendChild(btn('ホームへ',function(){d.close();overlay=null;paused=false;leaveRun();}));}
 function back(){if(!active){show('home');return;}pause();if(overlay){var p=overlay.box.querySelector('p');p.textContent=run?.continuous&&persist()?(won?'つぎの もんだいから あそべるよ':'ホームに もどっても この もんだいの はじめから あそべるよ'):'ここで さいかい できるよ';}}
 function leaveRun(){persist();active=false;engine=null;stopTimers();document.body.classList.remove('quest-playing');show('home');}
 function finish(explanation,hold=0){if(!active||!run||won)return;won=true;var token=run.id+':'+(run.continuous?run.round:run.index);try{var s=C.reward(localStorage,token,1,run.route[run.index].kind);if(run.continuous&&run.lastAward!==token)run.clears=(run.clears||0)+1;run.lastAward=token;run.discovery=run.route[run.index].name;run.discoveryKey=run.route[run.index].key;persist();
   const present=()=>{stopTimers();renderResult(explanation,s.stars)};
   if(hold){updateLegacyBars();clocks.quest.setTimeout(present,hold)}else present();
 }catch(e){won=false;notify('星を保存できません。'+e.message);var b=btn('保存を再試行',function(){b.remove();finish(explanation);});body.appendChild(b);}}
 function renderResult(explanation,stars){document.body.classList.remove('quest-playing');engine=null;show('quest');heading(run.continuous?'できた！':'クリア！ ★＋１',run.continuous?'':explanation||'ナイスプレイ！');const result=scene();result.classList.add('result-scene');
 if(window.flower167){const strip=window.flower167;window.flower167=null;
   const block=el('div','pattern167','１こ かえると どうなる？');block.append(strip);result.after(block);result.classList.add('bloom167')
 }
 if(run.continuous||['rush','brain','adventure'].includes(run.route[run.index].kind)){
   body.classList.add('rush-celebrate');
   if(!buddy)result.insertAdjacentHTML('beforeend',TravelArt.friend('joy'));
   if(run.continuous)result.appendChild(el('strong','rush-award','★ ＋１'));
 }
 var mapSuccess=run.route[run.index].kind==='map',pref=mapSuccess&&JAPAN_MAP.find(function(p){return p.id===run.task.pref;});if(pref){body.querySelector('.result-scene').classList.add('map-result-scene');var card=el('section','map-success-card');card.dataset.pref=pref.id;card.appendChild(el('span','map-success-badge','ぴったり！'));card.appendChild(MUSEUM.sprite({id:pref.id,name:pref.name},'japan'));card.appendChild(el('strong','map-success-name',pref.name));card.appendChild(el('span','map-success-reading',pref.reading));card.appendChild(btn('🔊 もういちど',function(){if(window.speak)speak(pref.reading,'ja-JP',.85);}));body.appendChild(card);if(window.sfx)sfx('yay');if(window.CONF){var rect=card.getBoundingClientRect();CONF.burst(rect.left+rect.width/2,rect.top+rect.height/2,65);}if(window.speak)speak(pref.reading,'ja-JP',.85);}if(!mapSuccess&&body.classList.contains('rush-celebrate')){
   const five=run.continuous&&run.clears%5===0;
   if(five&&!PREF.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     const clip=el('video','rb-movie');clip.muted=true;clip.playsInline=true;
     clip.src='rush-art/five.mp4';clip.setAttribute('aria-hidden','true');
     result.prepend(clip);clip.play().catch(()=>clip.remove());
   }
   RushStudio.cue(five?'five':'win');
   const task=run.route[run.index],idx=task.kind==='rush'?({51:0,40:1,37:2,49:3,9:4,16:6,19:6,30:11,46:11})[task.index]:task.kind==='brain'?(task.index===6?5:10):task.kind==='adventure'&&task.index===0?9:task.kind==='find'?8:undefined;
   const line=idx!=null&&!five&&Math.random()<.72?{text:['ぜんぶ きえたね！','うまれたよ！','とんだね！','さいたね！','ぴったり 10！','ついたね！','ペアだね！','のってるね！','よく みつけたね！','ほうせき ゲット！','ひらめいたね！','よく きけたね！'][idx],keys:['^yay'+idx]}:Coach.praise({quick:run.continuous&&!(five&&rests()),five});
   if(run.continuous)body.querySelector('h1').textContent=line.text;
   Coach.speak(line);
 }
 body.appendChild(el('p','quest-earned',run.continuous?('ほしが '+stars+'こ に なったよ！'):'スペシャルスター：'+stars));var row=controls();if(run.continuous){if(rests()&&run.clears%5===0&&(run.clears===5||restChoice()==='5')){updateBar();intermission();return;}const countdown=el('div','rush-next-count',manual()?'えらんでね':'つぎの あそびへ');body.appendChild(countdown);row.appendChild(btn('つぎへ ▶',advance,'quest-primary'));row.appendChild(btn('もういちど',replay));row.appendChild(btn('おやすみ',pause));addMsg();updateBar();let stopped=manual();
 const freeze=()=>{stopped=true;countdown.textContent='えらんでね';};
 row.addEventListener('pointerdown',freeze,{once:true});
 row.addEventListener('focusin',freeze,{once:true});
 if(!stopped)clocks.quest.setTimeout(()=>{if(!stopped&&!manual()&&row.isConnected)advance()},mapSuccess?3400:run.clears%5===0?2400:1450);return;}if(run.route.length===1){row.appendChild(btn('もういちど',replay));row.appendChild(btn('ゲームを えらぶ',()=>window.QUEST.menu('library')))}if(run.index+1<run.route.length){row.appendChild(btn('次へ ▶',function(){run.index++;run.step=0;run.task=null;persist();launch();},'quest-primary'));}else{row.appendChild(btn('クリアボーナス ★＋２',function(){try{C.reward(localStorage,run.id+':complete',2);localStorage.removeItem('asobi-quest-run-v1');run=null;active=false;show('quest');lobby();}catch(e){notify(e.message);}},'quest-primary'));}row.appendChild(btn('おやすみ',pause));addMsg();updateBar();}
 const seenMoves=new Set();
 function gesture(task,again=false){
   document.querySelectorAll('.first-gesture').forEach(n=>n.remove());
   const i=task.index;
   const drag=task.kind==='map'||task.kind==='rush'&&[38,41,42,43,50,51,52,53,54].includes(i);
   const seq=task.kind==='rush'&&([8,10,18,58].includes(i)||/じゅんに/.test(document.getElementById('rush-instr').textContent))||task.kind==='adventure'&&i===1;
   const mode=drag?'slide':seq?'order':'tap',key='asobi-first-gesture-'+mode;
   if(!again&&seenMoves.has(mode))return;
   try{if(!again&&localStorage.getItem(key))return}catch{}
   const host=document.querySelector('.screen.active .quest-bar');if(!host)return;
   const n=el('div','first-gesture '+mode);
   n.innerHTML='<svg viewBox="0 0 96 48" aria-hidden="true">'+(seq?'<text x="6" y="20" fill="#145956" font-size="20">① ② ③</text>':drag?'<path d="M21 15H80l-9-8m9 8-9 8" fill="none" stroke="#18736a" stroke-width="4"/>':'<circle cx="43" cy="13" r="11" fill="#f4ab38"/>')+
    '<g transform="translate('+(drag||seq?9:34)+' 4)"><path d="M8 27V11a4 4 0 0 1 8 0v9q19 0 16 11l-4 10H11L1 30q-3-9 7-3" fill="#ffdaa5" stroke="#76412e" stroke-width="2"/></g></svg>'+
    (seq?'じゅんに':drag?'ひく':'おす');
   host.querySelector('.quest-progress').after(n);
   seenMoves.add(mode);try{localStorage.setItem(key,'1')}catch{}
   const skip=()=>{n.remove();document.removeEventListener('pointerdown',skip,true);if(clearGesture===skip)clearGesture=null};clearGesture=skip;
   document.addEventListener('pointerdown',skip,true);
   clocks.quest.setTimeout(skip,3400);
 }
 let clearGesture=null;
 function launch(){if(!run||run.index>=run.route.length){lobby();return;}stopTimers();active=true;won=false;paused=false;var task=run.route[run.index];engine=task.kind;
 if(run.seedRound!==run.round){run.seedRound=run.round;run.taskPace=PlayLevel.value('rush');run.seed=Math.random()*4294967296>>>0;run.difficulty=PlayLevel.value('rush')===0?parent().brain:2+PlayLevel.value('rush');persist()}
 seed=run.seed;RushBook.remember(task);document.body.classList.add('quest-playing');var minutes=parent().session;if(minutes>0){clocks.quest.setTimeout(function(){if(!active)return;sessionStart=Date.now();pause();if(overlay)overlay.box.querySelector('p').textContent='設定した利用時間の目安になりました。再開するか、コース選択へ戻るか選べます。';},Math.max(1000,minutes*60000-(Date.now()-sessionStart)));}if(['brain','rush','adventure'].indexOf(engine)>=0){show(engine);seed=run.seed;var module=engine==='brain'?BRAIN:engine==='rush'?RUSH:ADVENTURE;module.questStart(task.index||0,run.difficulty);updateLegacyBars();gesture(task);return;}show('quest');renderTask();gesture(task);}
 function start(route,label,continuous){
 // The museum and direct previews can start here before the rush lobby is ever opened.
 // Do not create or save a run until the user still wants it and the whole route is ready.
 if(!window.checkPlayParts('quest',()=>start(route,label,continuous)))return;
 if(route.some(function(t){return t.kind==='stop'||t.kind==='traffic'||t.kind==='adventure'&&t.index===3;})){beginRush();return;}sessionStart=Date.now();stopTimers();run={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),route:route,index:0,step:0,label:label,continuous:!!continuous,round:0,bag:[],started:Date.now(),lastAward:null};persist();launch();}
 function guide(text){if(window.speak)speak(text,'ja-JP',.9);}
 function catalogue(){var a=[];RUSH.questGames().forEach(function(name,i){a.push({kind:'rush',index:i,name:name,key:'rush:'+i});});BRAIN.questGames().forEach(function(game,i){a.push({kind:'brain',index:i,name:game.n,key:'brain:'+i});});['ジュエル・ハンター','まほうのおつかい','スカイ・チェンジ'].forEach(function(name,i){a.push({kind:'adventure',index:i,name:name,key:'adventure:'+i});});a.push({kind:'math',name:'宝箱のカギ',key:'math:0'});try{if(state().owned.length)a.push({kind:'map',name:'ピース・アトラス',key:'map:0'});if(state().exhibits.length)a.push({kind:'find',name:'てんじひん さがし',key:'find:0'});}catch(ignore){}return a;}
 function rushPool(){
   const all=catalogue(),pace=PlayLevel.value('rush');
   if(!pace)return all;
   return all.filter(t=>t.kind==='brain'||(t.kind==='rush'?
     (pace<0?RUSH.taskLevel(t.index)===1||[3,9,31,47].includes(t.index):RUSH.taskLevel(t.index)>=2||[0,1,2,8,11,16,24,32,36,40,44,49,51,59,62].includes(t.index)):
     pace>0||t.kind==='adventure'));
 }
 function beginRush(){var all=C.shuffled(rushPool()),first;
    let intro=false;
    try{intro=!localStorage.getItem('asobi-rush-intro-v1')&&!localStorage.getItem('asobi-rush')}catch{}
    const j=intro?all.findIndex(t=>t.kind==='rush'&&t.index===49):-1;
    first=j<0?all.pop():all.splice(j,1)[0];
    try{localStorage.setItem('asobi-rush-intro-v1','1')}catch{}
    start([first],'ひらめきラッシュ',true);run.bag=all;persist();
    if(intro){
      const opts=document.querySelector('.screen.active .rush-options');
      if(opts){
        opts.textContent='すすみかた・休けい ▾';
        opts.classList.add('intro-pace');
        const end=()=>{opts.classList.remove('intro-pace');opts.textContent=manual()?'じぶんで ▾':'じどう ▾'};
        opts.addEventListener('click',end,{once:true});setTimeout(end,6500);
      }
    }
 }
 function replay(){
   const t=run.route[run.index];
   if(run.continuous){run.round++;run.task=null;persist();launch();}
   else start([t],run.label);
 }
 function advance(){if(!run||!run.continuous||!active||paused)return;stopTimers();var all=rushPool(),allowed=all.map(function(t){return t.key;});if(!Array.isArray(run.bag)||(run.pace||0)!==PlayLevel.value('rush'))run.bag=[];run.pace=PlayLevel.value('rush');run.bag=run.bag.filter(function(t){return t&&allowed.indexOf(t.key)>=0;});if(!run.bag.length)run.bag=C.shuffled(all);var next=run.bag.pop();if(next.key===run.route[0].key&&run.bag.length){run.bag.unshift(next);next=run.bag.pop();}run.round++;run.route=[next];run.index=0;run.step=0;run.task=null;persist();launch();}
 function lobby(){if(!ready)return;document.body.classList.remove('quest-playing');active=false;engine=null;stopTimers();heading('ひらめきラッシュ','何が来るかはお楽しみ。つぎつぎ遊ぼう！');body.appendChild(btn('▶ ランダムでスタート',beginRush,'quest-primary'));body.appendChild(btn('ゲームを選ぶ・プレビュー',library));var row=el('div','quest-buddy-select');body.appendChild(row);row.appendChild(el('strong','','相棒'));var select=el('select');select.setAttribute('aria-label','相棒を選択');var none=el('option','','相棒なし');none.value='';select.appendChild(none);works.filter(function(w){return w.payload&&w.payload.card;}).forEach(function(w){var o=el('option','',w.title);o.value=w.id;select.appendChild(o);});select.value=state().buddy||'';select.onchange=function(){C.update(localStorage,function(s){s.buddy=select.value||null;});buddy=works.find(function(w){return w.id===select.value;})||null;};row.appendChild(select);addMsg();updateBar();}
 function library(){
   heading('どれで あそぶ？','すきな あそびを ひとつ えらぼう');
   body.classList.add('rush-menu');updateBar();
   bar.querySelector('.quest-progress').textContent='ゲームえらび';
   const tabs=el('nav','rush-tabs');body.appendChild(tabs);
   const grid=el('div','quest-library');body.appendChild(grid);
   const groups=[['かず','apple',0,15],['もじ','chest',15,23],['いろ・かたち','balloon',23,27],['いきもの','cat',27,33],['うごかす','rocket',33,45],['おと・リズム','bell',45,48],['くらし・きまり','sprout',48,65],['ひらめき','wand',65,81],['ぼうけん','crown',81,87]];
   groups.forEach(([label,icon,from,to],i)=>{
     const b=btn(label,()=>{
       Array.from(tabs.children).forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
       Array.from(grid.children).forEach((item,n)=>item.hidden=n<from||n>=to);
       body.scrollTop=0;
     });
     const img=el('img','');img.alt='';img.src='rush-art/'+icon+'.webp';b.prepend(img);tabs.appendChild(b);
   });
   RushBook.library(grid,catalogue(),start);
   tabs.firstChild.click();
   body.appendChild(btn('おまかせで あそぶ',beginRush,'quest-primary'));}
 function renderTask(){var k=run.route[run.index].kind;if(k==='math')math();else if(k==='map')mapGame();else if(k==='find')findGame();updateBar();}
 function math(){if(!run.task){run.task=C.question(parent());run.task.hints=0;persist();}var q=run.task;heading('たからばこの カギは どれ？','');var chest=scene();chest.classList.add('math-scene');chest.appendChild(el('div','treasure-chest','🔒'));chest.appendChild(el('strong','treasure-riddle',q.a+' '+q.sym+' '+q.b+' = ?'));var row=controls(),answers=[q.ans],d=1;while(answers.length<4){var n=q.ans+(answers.length%2?d:-d);if(n>=0&&answers.indexOf(n)<0)answers.push(n);d++;}answers.sort(function(){return Math.random()-.5;}).forEach(function(a){row.appendChild(btn(String(a),function(){record('tries');if(a===q.ans)finish('カギが開いた！宝箱の星を発見！');else notify('別の考え方を試そう。ヒントでは、数を分けて操作できます。');},'quest-number rb-key'));});var hint=btn('ヒント：考え方を操作する',function(){q.hints++;record('hints');persist();hintMath(q,hint);Coach.speak(Coach.hints(q)[0]);});body.appendChild(hint);addMsg();if(parent().hint==='practice'){record('hints');hintMath(q,hint);}}
 function hintMath(q,b,container){var target=container||body;if(target.querySelector('.quest-math-hint'))return;var box=el('div','quest-math-hint'),step=0;target.appendChild(box);function render(){box.innerHTML='';var text=q.m==='add'?'２桁の数を「十のまとまり」と「残り」に分けてみよう。':q.m==='sub'?'引く数を、十と一に分けてみよう。':q.m==='mul'?'かけられる数を十と一に分け、同じ回数ずつ使います。':'わる数を何回集めると元の数になるか、まとまりを作ろう。';box.appendChild(el('p','',text));if(q.m==='div'){box.appendChild(el('p','',q.b+'ずつ、まとまりを追加できます。'));var group=el('div','quest-groups');for(var i=0;i<step;i++)group.appendChild(el('span','',String(q.b)));box.appendChild(group);box.appendChild(el('p','','まとまり '+step+'個 ／ 合計 '+(step*q.b)));box.appendChild(btn('まとまりを１つ追加',function(){if(step<q.ans){step++;render();}}));box.appendChild(btn('１つ戻す',function(){step=Math.max(0,step-1);render();}));}else{var a=q.m==='sub'?q.b:q.a,tens=Math.floor(a/10)*10,ones=a%10;box.appendChild(el('p','',a+' ＝ '+tens+' ＋ '+ones));box.appendChild(btn(step?'十の部分を確認済み ✓':'十の部分を先に計算する',function(){step=1;render();}));if(step){var partial=q.m==='add'?tens+q.b:q.m==='sub'?q.a-tens:tens*q.b;box.appendChild(el('p','','途中まで：'+partial+'。残りの '+ones+' を'+(q.m==='add'?'足す':q.m==='sub'?'引く':q.b+'回分、足す')+'と？'));}}}render();if(b)b.disabled=true;}
 function findGame(){var items=state().exhibits;if(!items.length){heading('展示品を見つけよう','最初のカプセルを開けると、この遊びにも登場します。');body.appendChild(btn('ガチャポンへ',function(){leaveRun();show('shop');}));return;}if(!run.task){run.task={id:items[Math.floor(Math.random()*items.length)]};persist();}heading('ミュージアムで さがそう','');MUSEUM.challenge(body,run.task.id,function(correct,name){record('tries');if(correct)finish(name+'を発見！');else notify('いろや かたちを くらべよう。もういちど ためせるよ。');});addMsg();}
 function mapGame(){var s;try{s=state();}catch(e){heading('読み込めません',e.message);return;}var owned=JAPAN_MAP.filter(function(p){return s.owned.indexOf(p.id)>=0;});if(!owned.length){heading('日本のカプセルを開けよう','ガチャで手に入れた県を地図パズルに使えます。');body.appendChild(btn('ガチャへ',function(){leaveRun();show('shop');}));return;}if(!run.task){var requested=run.route[run.index].pref;run.task={pref:owned.some(function(p){return p.id===requested;})?requested:owned[Math.floor(Math.random()*owned.length)].id};persist();}var target=JAPAN_MAP.find(function(p){return p.id===run.task.pref;});heading(target.name+'（'+target.reading+'）をはめよう！','ピースを近くまでドラッグ。またはピースを選んで、地図の場所をタップ。');var board=el('div','quest-map-board');body.appendChild(board);drawMap(board,target,true,function(){finish(target.name+'の形と場所を確かめられたね。');});addMsg();}
 function svg(tag){return document.createElementNS('http://www.w3.org/2000/svg',tag);}
 function pathData(p){return p.rings.map(function(r){return'M'+r.map(function(pt){return pt.join(',');}).join('L')+'Z';}).join('');}
 function bounds(p){var a=[].concat.apply([],p.rings),xs=a.map(function(p){return p[0];}),ys=a.map(function(p){return p[1];});return{x:Math.min.apply(null,xs),y:Math.min.apply(null,ys),w:Math.max.apply(null,xs)-Math.min.apply(null,xs),h:Math.max.apply(null,ys)-Math.min.apply(null,ys)};}
 // Preserve source coordinates. Only the Okinawa inset is repositioned for the atlas.
 const atlasBox='0 0 960 1050';
 function atlasPref(p){
   if(!p||p.code!==47)return p;
   return {...p,rings:p.rings.map(r=>r.map(([x,y])=>[x+740,y+155]))};
 }
 // Cache immutable geography only. No SVG nodes, handlers, or collection progress.
 const coastData=new Map();
 function coast(p){
   let shape=coastData.get(p.id);
   if(!shape){
     const home=atlasPref(p),box=bounds(home);
     shape={d:pathData(home),box:{x:box.x,y:box.y,width:box.w,height:box.h}};
     coastData.set(p.id,shape)
   }
   return shape
 }
 function drawMap(container,target,play,onDone){
 target=atlasPref(target);
 var v=svg('svg');v.setAttribute('viewBox',atlasBox);v.setAttribute('aria-label','都道府県パズル。沖縄は右下の別枠');container.appendChild(v);var st=state();JAPAN_MAP.forEach(function(p){var shape=coast(p),path=svg('path');path.coastBox=shape.box;path.setAttribute('d',shape.d);path.dataset.pref=p.id;path.setAttribute('fill',play&&target?.id===p.id?'#edf0eb':st.placed.indexOf(p.id)>=0?'#71b8a1':st.owned.indexOf(p.id)>=0?'#dbece2':'#edf0eb');path.setAttribute('stroke','#8ba59c');path.setAttribute('stroke-width','1.2');var title=svg('title');title.textContent=p.name;path.appendChild(title);v.appendChild(path);if(!play){path.setAttribute('tabindex','0');path.setAttribute('role','button');path.setAttribute('aria-label',p.name+'（'+p.reading+'）');path.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();path.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});}if(!play)path.addEventListener('click',function(){var msg=container.querySelector('p');if(msg)msg.textContent=p.name+'（'+p.reading+'）';if(onDone)onDone(p.id);});});
 var frame=svg('rect'),label=svg('text');
 for(const [k,val] of Object.entries({x:626,y:736,width:295,height:204,rx:27,fill:'#fffdf6',stroke:'#ae9560','stroke-width':3,'stroke-dasharray':'10 6','pointer-events':'none'}))frame.setAttribute(k,val);
 v.prepend(frame);
 label.setAttribute('x','774');label.setAttribute('y','787');label.setAttribute('font-size','35');label.setAttribute('font-weight','700');
 label.setAttribute('text-anchor','middle');label.setAttribute('fill','#215364');label.setAttribute('pointer-events','none');
 label.textContent='沖縄（別枠）';v.appendChild(label);
 if(!play)return;var b=bounds(target),shape=svg('g'),path=svg('path');path.setAttribute('d',pathData(target));path.setAttribute('fill','#f0bf61');path.setAttribute('stroke','#87601f');path.setAttribute('stroke-width','2');const handle=svg('circle');handle.setAttribute('r','55');handle.setAttribute('cx',b.x+b.w/2);handle.setAttribute('cy',b.y+b.h/2);handle.setAttribute('fill','#ffa45e44');handle.setAttribute('stroke','#c27221');handle.setAttribute('stroke-dasharray','6 5');shape.appendChild(handle);shape.appendChild(path);v.appendChild(shape);var tx=46-b.x,ty=140-b.y,drag=null,done=false,selected=false;function render(){shape.setAttribute('transform','translate('+tx+','+ty+')');}render();shape.style.touchAction='none';shape.setAttribute('tabindex','0');shape.setAttribute('role','button');shape.setAttribute('aria-label',target.name+'のピースを選ぶ');shape.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();selected=true;notify('地図の場所をタップして置こう。');}});function point(e){var pt=v.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(v.getScreenCTM().inverse());}function complete(){if(done)return;done=true;tx=ty=0;handle.remove();render();try{C.update(localStorage,function(s){if(s.placed.indexOf(target.id)<0)s.placed.push(target.id);});onDone();}catch(e){done=false;notify(e.message);}}shape.addEventListener('pointerdown',function(e){if(paused||drag||done)return;e.preventDefault();selected=true;var p=point(e);drag={id:e.pointerId,x:p.x,y:p.y,tx:tx,ty:ty};shape.setPointerCapture(e.pointerId);});shape.addEventListener('pointermove',function(e){if(!drag||drag.id!==e.pointerId||paused)return;var p=point(e);tx=drag.tx+p.x-drag.x;ty=drag.ty+p.y-drag.y;render();});function end(e){if(!drag||e.pointerId!==drag.id)return;drag=null;if(Math.hypot(tx,ty)<Math.max(38,Math.min(70,Math.max(b.w,b.h)*.4)))complete();else notify('もっと近くへ。ピースを選び、元の場所をタップしてもOK。');}shape.addEventListener('pointerup',end);function cancel(e){if(!drag||drag.id!==e.pointerId)return;tx=drag.tx;ty=drag.ty;drag=null;selected=false;render()}shape.addEventListener('pointercancel',cancel);shape.addEventListener('lostpointercapture',cancel);v.addEventListener('click',function(e){if(!selected||drag||done||paused||shape.contains(e.target))return;var p=point(e),inBox=p.x>=b.x-20&&p.x<=b.x+b.w+20&&p.y>=b.y-20&&p.y<=b.y+b.h+20;if(e.target.dataset.pref===target.id||(!e.target.dataset.pref&&inBox))complete();else notify('形と位置をもう一度見よう。');});var help=btn('ヒント：場所を確認',function(){record('hints');var p=v.querySelector('[data-pref="'+target.id+'"]');p.setAttribute('fill','#f4d79b');p.setAttribute('stroke-width','4');});container.appendChild(help);
 // Keep small islands legible, and the draggable handle large enough in both orientations.
 v.classList.add('atlas160');
 const sizeGrip=()=>{
   const scale=v.getScreenCTM()?.a||.3;
   handle.setAttribute('r',Math.max(38,24/scale));
 };
 sizeGrip();
 shape.addEventListener('pointerdown',()=>{if(drag)shape.classList.add('gripped')});
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
   shape.addEventListener(type,()=>{if(!drag)shape.classList.remove('gripped')});
 }
 var magnify=btn('＋ おおきく',function(){
    var enlarged=v.dataset.enlarged==='yes';
    v.dataset.enlarged=enlarged?'no':'yes';
    const w=Math.max(380,b.w+64),h=Math.max(400,b.h+64);
    v.setAttribute('viewBox',enlarged?atlasBox:[b.x+b.w/2-w/2,b.y+b.h/2-h/2,w,h].join(' '));
    sizeGrip();
    magnify.textContent=enlarged?'＋ おおきく':'ぜんたい';
    selected=true;
    notify(enlarged?'ぜんたいに もどしたよ。はめる ばしょを タップ！':'おおきく したよ。はめる ばしょを タップ！');
 });
 container.appendChild(magnify);}
 function shop(){MUSEUM.shop();}
 function collection(){MUSEUM.collection(drawMap,function(pref){var task={kind:'map'};if(typeof pref==='string')task.pref=pref;start([task],'日本パズル');});}
 function parentPanel(){var d=modal('保護者設定','ゲームの難しさ・遊ぶ時間・クリア履歴を管理できます。'),p=parent();function select(label,items,value){var l=el('label','parent-field',label),s=el('select');items.forEach(function(a){var o=el('option','',a[1]);o.value=a[0];s.appendChild(o);});s.value=String(value);l.appendChild(s);d.box.appendChild(l);return s;}var warmup=select('５までの足し算練習（足し算あり・２桁同士を除く）',[['true','はじめてを表示'],['false','設定した範囲のみ']],p.warmup!==false),signed=select('マイナスの練習（−10〜10）',[['true','表示する'],['false','表示しない']],p.signed!==false),range=select('計算の数の範囲',[['auto','自動（けいさんの＋と−は２桁同士、ほかは２桁と１桁）'],['small','１桁同士'],['mixed','片方が２桁・片方が１桁'],['double','２桁同士（割り算も２桁÷２桁、余りなし）']],p.range==='mixed'&&(p.autoDigits||p.warmup===undefined)?'auto':p.range),brain=select('図形・記憶の難易度',[['1','１：基本'],['2','２：標準'],['3','３：発展']],p.brain);var ops=el('fieldset');ops.appendChild(el('legend','','出題する四則演算'));var checkboxes=[];[['add','足し算'],['sub','引き算'],['mul','掛け算'],['div','割り算']].forEach(function(a){var l=el('label'),input=el('input');input.type='checkbox';input.value=a[0];input.checked=p.ops.indexOf(a[0])>=0;checkboxes.push(input);l.appendChild(input);l.appendChild(document.createTextNode(a[1]));ops.appendChild(l);});d.box.appendChild(ops);var priority={value:String(p.priority)},mob=select('観客キャラクター',[['true','表示する'],['false','表示しない']],p.mob),hint=select('計算のヒント',[['step','必要なときにヒント'],['practice','ヒントを最初から表示']],p.hint),session=select('利用時間の目安',[['5','５分'],['10','10分'],['15','15分'],['0','表示なし']],p.session),lock=select('計算の難易度',[['true','保護者設定に固定'],['false','子どもの画面でも変更できる']],p.lock);var msg=el('p');msg.setAttribute('role','status');d.box.appendChild(msg);d.box.appendChild(btn('設定を保存',function(){var list=checkboxes.filter(function(x){return x.checked;}).map(function(x){return x.value;});if(!list.length){msg.textContent='演算を１つ以上選んでください';return;}try{C.update(localStorage,function(s){s.parent={warmup:warmup.value==='true',signed:signed.value==='true',autoDigits:range.value==='auto',range:range.value==='auto'?'mixed':range.value,ops:list,brain:Number(brain.value),priority:priority.value==='true',mob:mob.value==='true',hint:hint.value,session:Number(session.value),lock:lock.value==='true'};});if(window.KS&&KS.parentChanged)KS.parentChanged();d.close();}catch(e){msg.textContent=e.message;}},'quest-primary'));d.box.appendChild(btn('キャンセル',d.close));Atelier.wordOptions(d.box);d.box.appendChild(el('h3','','プレイ履歴'));var reset=btn('クリア履歴を最初からにする',function(){var confirmBox=modal('クリア履歴をリセット','本体のクリア数・ハイスコア・途中のラッシュを初期化します。星・ガチャの景品・作品・録音・保護者設定は残します。先に作品バックアップを書き出します。');var include=el('input');include.type='checkbox';include.id='reset-mofu';var opt=el('label','parent-field','もふもふ大合戦のクリア履歴も消す（次回起動時）');opt.prepend(include);confirmBox.box.appendChild(opt);var stateMsg=el('p');confirmBox.box.appendChild(stateMsg);confirmBox.box.appendChild(btn('キャンセル',confirmBox.close));var execute=btn('バックアップして履歴をリセット',function(){execute.disabled=true;ASOBI_BACKUP.exportAll().then(function(ok){if(!ok)throw Error('バックアップを書き出せなかったため、履歴は変更していません');C.resetHistory(localStorage,include.checked);stopTimers();active=false;run=null;var reload=btn('開き直して完了',function(){location.reload();});confirmBox.box.appendChild(reload);stateMsg.textContent='履歴を初期化しました。開き直すと反映されます。';execute.remove();}).catch(function(e){stateMsg.textContent=e.message;execute.disabled=false;});});confirmBox.box.appendChild(execute);});reset.dataset.action='reset-history';d.box.appendChild(reset);d.box.appendChild(el('pre','parent-stats',stats()));d.box.appendChild(el('p','parent-note','星はすべての遊びで共通です。パスや誤答で星は減りません。履歴を消しても作品と景品は残ります。'));}
 function updateLegacyBars(){document.querySelectorAll('.quest-skip').forEach(function(b){b.disabled=!active||!run||!run.continuous;});document.querySelectorAll('.quest-legacy-bar').forEach(function(bar){var old=bar.querySelector('.quest-legacy-buddy');if(old)old.remove();if(buddy){var im=el('img','quest-legacy-buddy');im.src=buddy.img;im.alt='相棒 '+buddy.title;bar.appendChild(im);}});document.querySelectorAll('.quest-legacy-bar .quest-progress').forEach(function(e){e.textContent=(run.continuous?(run.round+1)+' もんめ':'STAGE '+(run.index+1)+' / '+run.route.length);});document.querySelectorAll('.quest-legacy-bar .quest-wallet').forEach(function(e){try{e.textContent='★ '+state().stars;}catch(ignore){}});}
 function header(){var b=el('div','quest-bar');b.appendChild(btn('↩ もどる',back));b.appendChild(el('strong','quest-progress','コース選択'));b.appendChild(el('span','quest-wallet','★ ０'));b.appendChild(btn('⏭ パス',function(){if(run&&run.continuous)advance();},'quest-skip'));b.insertAdjacentHTML('beforeend',PlayLevel.button('rush'));b.appendChild(btn(manual()?'じぶんで ▾':'じどう ▾',pause,'rush-options'));b.appendChild(btn('おやすみ',pause));return b;}
 function init(){if(initializing)return;initializing=true;['quest','shop','collection'].forEach(function(id){var s=el('div','screen quest-screen');s.id='scr-'+id;if(id==='quest'){screen=s;bar=header();s.appendChild(bar);body=el('main','quest-body');body.id='quest-body';s.appendChild(body);}else{var h=el('div','topbar');h.appendChild(btn('🏠 ホーム',function(){show('home');},'homebtn'));h.appendChild(el('strong','',id==='shop'?'ガチャポン':'ミュージアム'));s.appendChild(h);var content=el('main','quest-body');content.id=id+'-body';s.appendChild(content);}document.body.appendChild(s);});
  hooks.quest={enter:function(){ready=true;if(!active)ARTSAVE.all().then(function(a){if(active||window.cur!=='quest')return;works=a;try{var id=state().buddy;buddy=a.find(function(w){return w.id===id;})||null;}catch(ignore){}if(menuRequested){const target=menuRequested;menuRequested=false;if(target==='library')library();else lobby();}else homeEntry();}).catch(function(){if(active||window.cur!=='quest')return;works=[];homeEntry();});},leave:function(){if(!active)stopTimers();}};hooks.shop={enter:shop,leave:MUSEUM.leaveShop};hooks.collection={enter:collection,leave:MUSEUM.leaveCollection};
  ['brain','rush','adventure'].forEach(function(k){var b=header();if(k==='brain'){b.appendChild(btn('ヒント',function(){BRAIN.questHint();}));}b.classList.add('quest-legacy-bar');document.getElementById('scr-'+k).prepend(b);});
  var adventure=document.querySelector('.home-card[data-go=adventure]');adventure.dataset.go='quest';adventure.querySelector('.card-name').textContent='ひらめきラッシュ';adventure.querySelector('.card-sub').textContent='押したらすぐ！ミニゲームラッシュ';document.querySelector('.home-card[data-go=brain]').remove();document.querySelector('.home-card[data-go=rush]').remove();['shop','collection'].forEach(function(k){var b=btn('',function(){show(k);},'home-card');b.dataset.go=k;b.style.setProperty('--tile',k==='shop'?'#d7a35a':'#75aeb7');b.appendChild(el('span','big',k==='shop'?'🎰':'🏛'));b.appendChild(el('span','card-name',k==='shop'?'ガチャポン':'ミュージアム'));b.appendChild(el('span','card-sub',k==='shop'?'にほん・ほし・かせき など５しゅるい':'発見したものを飾ろう'));document.querySelector('.home-grid').appendChild(b);});
  var settings=document.querySelector('#settings-ovl .settings-actions'),parentButton=btn('🔒 保護者設定（２秒長押し）',function(){}),hold=null;parentButton.addEventListener('pointerdown',function(e){parentButton.setPointerCapture(e.pointerId);hold=setTimeout(function(){hold=null;parentPanel();},2000);});['pointerup','pointercancel','lostpointercapture'].forEach(function(ev){parentButton.addEventListener(ev,function(){if(hold){clearTimeout(hold);hold=null;}});});parentButton.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.repeat){hold=setTimeout(function(){hold=null;parentPanel();},2000);}});parentButton.addEventListener('keyup',function(){if(hold){clearTimeout(hold);hold=null;}});settings.before(parentButton);
  document.addEventListener('visibilitychange',function(){if(document.hidden&&active)pause();});window.addEventListener('storage',function(e){if(e.key==='asobi-world-v1'){if(window.cur==='shop')shop();if(window.cur==='collection')collection();}});
 }
 window.QUEST={random,pace:()=>active&&run?.continuous?(run.taskPace??0):PlayLevel.value('rush'),variant(create){
   if(!run?.continuous)return create();
   if(run.variantRound!==run.round){run.variant=create();run.variantRound=run.round;persist()}
   return run.variant
 },partner:()=>buddy,catalogue:catalogue,beginRush:beginRush,advance:advance,menu:function(page){menuRequested=page==='library'?'library':true;active=false;stopTimers();show('quest');},runInfo:function(){return run?{continuous:run.continuous,round:run.round,game:run.route[run.index],bag:run.bag}:null;},renderMathHint:function(q,container){hintMath(q,null,container);},parent:parent,clocks:clocks,active:function(k){return active&&(!k||engine===k);},paused:function(){return paused;},finish:finish,record:record,pause:pause,parentPanel:parentPanel,render:renderTask,start:start,buy:function(id){return C.buy(localStorage,id,5);},state:state,lobby:lobby,enter:function(){show('quest');},screenChanging:function(name){if(active&&['quest','brain','rush','adventure'].indexOf(name)<0){active=false;engine=null;stopTimers();document.body.classList.remove('quest-playing');}},hintText:function(text){record('hints');notify(text);},init:init};
 window.addEventListener('DOMContentLoaded',init);
})();
