/* Original small instruments for the pads, the sound shelf and the timing editor. */
window.PadTable=(()=>{
 'use strict';
 const faces=[
  '<ellipse cx="52" cy="85" rx="34" ry="6" fill="#473252" opacity=".13"/><path d="M13 34V69Q52 98 91 69V34" fill="#ff8174"/><path d="M17 44L30 76 40 48 51 80 65 48 75 75 87 43" fill="none" stroke="#ffebb3" stroke-width="6"/><ellipse cx="52" cy="34" rx="39" ry="14" fill="#ffe794"/><ellipse cx="52" cy="32" rx="31" ry="8" stroke="none" fill="#fff8e6"/><path d="M23 9L46 31M81 9 60 31" fill="none" stroke-width="6"/><circle cx="46" cy="31" r="8" fill="#e85470"/><circle cx="60" cy="31" r="8" fill="#68d2cb"/>',
  '<path d="M43 24V15A9 9 0 1 1 61 15V24" fill="none" stroke-width="8"/><circle cx="52" cy="74" r="13" fill="#e8894a"/><path d="M14 71Q26 59 26 44A26 26 0 0 1 78 44Q78 60 90 71C92 82 12 82 14 71Z" fill="#ffd86a"/><path d="M26 66H78M37 39Q39 31 46 30" stroke="#fffbe1" stroke-width="6"/><path d="M9 33L15 38M8 52H15M95 33 89 38M96 52H89" fill="none" stroke-width="5"/>',
  '<path d="M35 35L26 37Q16 40 24 52L48 79Q55 90 68 87Q84 83 87 65L91 53Q93 46 86 44Q83 44 79 50L78 54 65 19C62 12 54 15 55 21L56 25 51 16C46 10 39 14 41 21L43 25 38 20C32 15 26 21 30 27Z" fill="#f0aa6b"/><g transform="translate(13 1) rotate(6 36 50)"><path d="M24 37L17 30Q11 25 7 31Q5 35 11 41L14 46C7 40 1 48 7 55L28 80Q39 92 56 85Q68 79 69 63L70 46Q70 38 63 39Q59 39 57 46L55 51 38 19C34 13 26 16 29 23L32 30 26 22C20 16 14 22 18 28Z" fill="#ffcf97"/><path d="M14 46L27 59M24 37L35 50M32 30L44 45M55 51Q46 54 45 65" stroke="#aa6040" fill="none" stroke-width="3"/></g><path d="M14 9L20 16M71 6 67 12M90 17 81 22" stroke="#c84d42" stroke-width="5"/>',
  '<rect x="32" y="7" width="40" height="54" rx="20" fill="#caabfa"/><path d="M17 40A35 32 0 0 0 87 40M52 73V86M35 86H69" fill="none" stroke-width="6"/><path d="M39 24H47M39 33H47M57 24H65M57 33H65" stroke="white"/>'
 ];
 // Ink marks sit on the instrument itself. A chord can light several pads at
 // once without scaling their surfaces or replacing the icons between taps.
 const strike=[
   'M6 19L15 23M34 5L37 12M52 4V12M70 5L67 12M98 19L89 23',
   'M15 18Q4 22 4 34M89 18Q100 22 100 34M22 12L17 7M82 12L87 7',
   'M9 26L3 20M27 12L25 4M79 14L85 5M91 34L100 31',
   'M20 24Q11 33 20 42M11 17Q-2 33 11 49M84 24Q93 33 84 42M93 17Q106 33 93 49'
 ];
 faces.splice(3,0,...["<path fill=\"#ffbd62\" d=\"m11 49 57-24 25 15-3 21-56 24-23-15z\"/><path d=\"m12 49 23 15 57-24M35 64v21M45 67l31-13M34 17l19 25\"/><circle cx=\"29\" cy=\"14\" r=\"9\" fill=\"#e6624b\"/>","<g fill=\"#7be3ff\"><circle cx=\"42\" cy=\"54\" r=\"31\"/><circle cx=\"78\" cy=\"22\" r=\"14\"/></g><path stroke=\"white\" stroke-width=\"7\" d=\"M22 51q3-12 15-15M73 19l3-2\"/>","<circle cx=\"52\" cy=\"48\" r=\"41\" fill=\"#663b88\"/><circle cx=\"52\" cy=\"48\" r=\"31\" fill=\"#fff2c3\"/><circle cx=\"52\" cy=\"48\" r=\"10\" fill=\"#ff6e76\"/><path d=\"m15 85 24-25m50 25L66 60\" stroke-width=\"8\"/>","<path stroke=\"#443156\" stroke-width=\"14\" d=\"M70 75H18L52 15 86 75\"/><path stroke=\"#f7f4ff\" stroke-width=\"6\" d=\"M70 75H18L52 15 86 75\"/><path d=\"m60 54 36-16\" stroke-width=\"6\"/>","<path stroke-width=\"9\" stroke=\"#383359\" d=\"M48 80C-41 54 121 27 82 59S-2 53 61 29 54 86 23 46 95 8 69 22\"/><path d=\"M30 80h45l8 9H22z\" fill=\"#f66b84\"/><circle cx=\"64\" cy=\"17\" r=\"12\" fill=\"#ffe497\"/>","<g transform=\"rotate(30 52 48)\"><rect x=\"45\" y=\"45\" width=\"14\" height=\"46\" rx=\"7\" fill=\"#f9b96c\"/><ellipse cx=\"52\" cy=\"33\" rx=\"24\" ry=\"30\" fill=\"#5dd5aa\"/><path fill=\"#ffe781\" d=\"m28 33 12-9 12 9 12-9 12 9-3 11-9-7-12 9-12-9-9 7z\"/></g>","<path fill=\"#ffe065\" d=\"M12 54 7 35 30 45Q28 13 58 11 85 9 84 42L98 50 82 56Q78 83 48 82 20 82 12 54Z\"/><path fill=\"#ffa348\" d=\"M23 46q29-4 34 14-22 14-34-14Z\"/><circle cx=\"64\" cy=\"34\" r=\"4\" fill=\"#39283a\"/>"]);
 strike.splice(3,0,...Array(7).fill('M9 26L3 20M27 12L25 4M79 14L85 5M91 34L100 31'));
 function icon(i,live=false){return '<svg aria-hidden="true" class="pd-art" viewBox="0 0 104 96" fill="none" stroke="#412852" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+faces[i]+(live?'<path class="hitInk164" d="'+strike[i]+'" stroke="#fffdf5" stroke-width="5"/>':'')+'</svg>'}
 // Use contact time even if the main thread processed several contacts together.
 // Older WebKit can report Unix timestamps instead of DOMHighResTimeStamp.
 function hitTime(stamp){
   const now=performance.now(),t=stamp>1e12?stamp-performance.timeOrigin:stamp;
   return Number.isFinite(t)&&t>0&&t<=now+5?t:now
 }
 function editor(steps,gaps,pictures,accept,engine){
   const {d,row,msg}=Fine.panel('おとの あいだを かえよう');
   const tip='▶ で ふたつだけ　　まるを みぎへ うごかすと ゆっくり';
   d.classList.add('interval161');msg.textContent=tip;
   let preview=gaps.slice(),drag=null;
   // The two strips use the same clock, so length and simultaneity remain
   // comparable when the child moves just one interval. No animation loop.
   const paper=document.createElement('div');paper.className='timeMap164';row.before(paper);
   const bands=[gaps,preview].map((_,i)=>{
     const line=document.createElement('div');line.className='timeBand164';
     line.innerHTML='<strong>'+(i?'いま':'まえ')+'</strong><span class="timeLine164"></span><output></output>';
     paper.append(line);
     const track=line.querySelector('span');
     const notes=steps.map((n,k)=>{
       const dot=document.createElement('i');dot.dataset.face=pictures[k];dot.setAttribute('aria-hidden','true');
       dot.textContent=String(n+1);track.append(dot);return dot
     });
     return {line,notes,track,out:line.querySelector('output')}
   });
   function showTime(){
     const starts=[gaps,preview].map(arr=>{
       let t=0;return arr.map(x=>t+=x)
     });
     const limit=Math.max(300,starts[0].at(-1),starts[1].at(-1));
     bands.forEach(({line,track,notes,out},i)=>{
       const ts=starts[i],duration=ts.at(-1);
       track.style.setProperty('--width',100*duration/limit+'%');
       out.textContent=(duration/1000).toFixed(2)+'秒';
       line.setAttribute('aria-label',(i?'いま':'まえ')+'。'+ts.map((t,j)=>steps[j]+1+'ばん '+(t/1000)+'秒').join('、'));
       // A vertical column of symbols is one simultaneous attack, never a fake gap.
       const together=ts.map(t=>ts.filter(mark=>mark===t).length);
       for(let k=0;k<notes.length;k++){
         const x=ts[k]/limit;
         notes[k].style.left=100*x+'%';
         const n=together[k],near=ts.some((t,j)=>k!==j&&Math.abs(t-ts[k])<limit*.085);
         notes[k].classList.toggle('dense164',near);
         notes[k].style.top=(n>1?(k-ts.indexOf(ts[k])+.5)/n:near?(k%2?.73:.27):.5)*100+'%';
         notes[k].classList.toggle('same164',n>=3)
       }
     })
   }
   showTime();
   function finish(cancel){
     if(!drag)return;
     const {i,was,node,id,redraw}=drag;drag=null;
     if(cancel){preview[i]=was;redraw();showTime()}
     if(node.hasPointerCapture?.(id))node.releasePointerCapture(id);
     node.classList.remove('sliding163');window.removeEventListener('resize',resetDrag);
     msg.textContent=cancel?tip:'「まえ」と「いま」を くらべてみよう'
   }
   function resetDrag(){finish(true)}
   const lines=[],pairs=[],faces=steps.map(()=>[]);
   for(let i=1;i<steps.length;i++){
     const line=document.createElement('div');line.className='pair161';row.append(line);
     const art=n=>'<span class="pair-note">'+icon(pictures[n])+'<b>'+String(steps[n]+1)+'</b></span>';
     line.innerHTML=art(i-1)+'<div class="between"><strong><span></span><small></small></strong><i><em><span class="beatFill164"></span></em></i></div>'+art(i);
     const notes=line.querySelectorAll('.pair-note');
     faces[i-1].push(notes[0]);faces[i].push(notes[1]);
     const short=line.querySelector('strong span'),exact=line.querySelector('small'),meter=line.querySelector('em');
     const hear=Playroom.btn(line,'▶',()=>play(1,i));
     hear.className='hearPair164';hear.setAttribute('aria-pressed','false');
     hear.setAttribute('aria-label',(steps[i-1]+1)+'ばん と '+(steps[i]+1)+'ばん だけ きく');
     line.prepend(hear);pairs[i]={line,hear,notes,bar:meter.firstElementChild};
     const rail=line.querySelector('.between'),track=rail.querySelector('i');
     rail.setAttribute('role','slider');rail.tabIndex=0;
     rail.setAttribute('aria-label',i+'つめの あと。つぎまでの じかん');
     rail.setAttribute('aria-valuemin','0');rail.setAttribute('aria-valuemax','6000');
     track.style.setProperty('--old-gap',gaps[i]/60+'%');
     const minus=Playroom.btn(line,'−',()=>change(-100)),plus=Playroom.btn(line,'＋',()=>change(100));
     minus.setAttribute('aria-label',i+'つめの あとを 0.1びょう みじかく');
     plus.setAttribute('aria-label',i+'つめの あとを 0.1びょう ながく');
     function draw(){
       const gap=preview[i];
       short.textContent=!gap?'いっしょに':gap<250?'すぐ':gap<600?'すこし':gap<1100?'ゆっくり':'たっぷり';
       exact.textContent=gap?gap/1000+'秒':'';
       meter.style.width=(preview[i]/60)+'%';
       rail.setAttribute('aria-valuenow',preview[i]);
       rail.setAttribute('aria-valuetext',gap?short.textContent+' '+gap/1000+' びょう':short.textContent);
       rail.dataset.way=preview[i]===gaps[i]?'':preview[i]>gaps[i]?'→':'←';
       line.classList.toggle('changed162',preview[i]!==gaps[i]);
       minus.disabled=preview[i]<=0;plus.disabled=preview[i]>=6000;
     }
     function change(ms){if(drag)return;stop();preview[i]=Math.max(0,Math.min(6000,preview[i]+ms));draw();showTime();msg.textContent='「まえ」と「いま」を くらべてみよう'}
     rail.onkeydown=e=>{
       const n={ArrowLeft:-50,ArrowRight:50,ArrowUp:50,ArrowDown:-50,Home:-6000,End:6000}[e.key];
       if(n!=null){e.preventDefault();change(n)}
     };
     function move(e){
       if(drag?.id!==e.pointerId||drag.node!==rail)return;
       const {left,width,offset}=drag;
       const x=Math.max(0,Math.min(width,e.clientX-left-offset));
       const value=Math.round(x/width*120)*50;
       const next=Math.abs(x-gaps[i]*width/6000)<3?gaps[i]:value;
       if(preview[i]!==next){preview[i]=next;draw();showTime()}
     }
     rail.onpointerdown=e=>{
       if(e.button!==0||!e.isPrimary||drag)return;
       const {left,width}=track.getBoundingClientRect();if(width<10)return;
       stop();const delta=e.clientX-left-width*preview[i]/6000;
       drag={node:rail,id:e.pointerId,i,left,width,offset:Math.abs(delta)<16?delta:0,was:preview[i],redraw:draw};
       rail.setPointerCapture(e.pointerId);rail.classList.add('sliding163');
       window.addEventListener('resize',resetDrag);
       msg.textContent='← みじかく　　ながく →';move(e)
     };
     rail.onpointermove=move;
     rail.onpointerup=e=>{if(e.pointerId===drag?.id){move(e);finish(false)}};
     rail.onlostpointercapture=rail.onpointercancel=e=>{if(e.pointerId===drag?.id)resetDrag()};
     lines.push(draw);draw()
   }
   const foot=document.createElement('div');foot.className='pad-foot';row.append(foot);
   let current=null,bus=null,timers=[],runningPair=0,meters=[];
   const compare=['まえ','いま'].map((name,i)=>{
     const b=Playroom.btn(foot,'▶ '+name,()=>play(i));
     b.className='hear162';b.setAttribute('aria-pressed','false');return b
   });
   Playroom.btn(foot,'↶ もとどおり',()=>{stop();preview=gaps.slice();lines.forEach(fn=>fn());showTime()});
   Playroom.btn(foot,'✓ きめる',()=>{stop();accept(preview);d.close()}).className='accept';
   function stop(){
     resetDrag();timers.forEach(clearTimeout);timers=[];
     bus?.disconnect();bus=null;
     for(const a of meters)a.cancel();meters.length=0;
     for(const b of bands){b.line.classList.remove('watch164');for(const n of b.notes)n.classList.remove('on164')}
     for(const group of faces)for(const node of group)node.classList.remove('hit162');
     if(runningPair){
       const {line,hear}=pairs[runningPair];line.classList.remove('audition164');
       hear.setAttribute('aria-pressed','false');hear.textContent='▶';runningPair=0;
     }
     if(current!==null){
       const b=compare[current];b.textContent=current?'▶ いま':'▶ まえ';b.setAttribute('aria-pressed','false');
       current=null
     }
     msg.textContent=tip
   }
   function play(index,pair=0){
     if(drag)return;
     const same=current===index&&pair===runningPair;
     stop();if(same||document.hidden||cur!=='sampler')return;
     bands[index].line.classList.add('watch164');
     current=index;runningPair=pair;
     if(pair){
       const {line,hear}=pairs[pair];line.classList.add('audition164');
       hear.setAttribute('aria-pressed','true');hear.textContent='■'
     }else{
       compare[index].setAttribute('aria-pressed','true');compare[index].textContent='■ とめる'
     }
     const timing=index?preview:gaps;
     const positions=pair?[pair-1,pair]:steps.map((_,k)=>k);
     const clips=positions.map(k=>engine?.pads?.[steps[k]]);
     let offset=0,end=0;
     const times=positions.map((k,n)=>offset+=n?timing[k]:0);
     // Schedule percussion once, on a disposable bus. Never fetch or re-record a clip here.
     if(engine&&musicEnabled()&&clips.every(c=>!c?.blob||c.buffer)){
       try{
         const context=ac();
         if(context.state==='running'){
           bus=engine.mixer(context);
           const start=context.currentTime+.035;
           positions.forEach((k,i)=>engine.scheduleHit(steps[k],context,bus,start+times[i]/1000))
         }
       }catch{bus?.disconnect();bus=null}
     }
     msg.textContent=(pair?'ふたつの あいだ':index?'いま':'まえ')+(bus?(pair?'':' の リズム'):'　ひかりで くらべよう');
     // The edited distance is directly visible on its own rail. A quieter mode
     // keeps both lit endpoints but omits all moving indicators.
     const travel=index&&!document.body.matches('.motion-off,.calm')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
     times.forEach((ms,i)=>{
       const delay=ms+(bus?35:0);
       const k=positions[i],icons=pair?[pairs[pair].notes[i]]:faces[k];
       const lit=on=>{bands[index].notes[k].classList.toggle('on164',on);icons.forEach(node=>node.classList.toggle('hit162',on))};
       if(travel&&i>0&&timing[k]>=175&&pairs[k].bar.animate){
         meters.push(pairs[k].bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
          {duration:timing[k],delay:delay-timing[k],fill:'forwards',easing:'linear'}));
       }
       const until=times.slice(i+1).find(next=>next>ms);
       const length=until==null?230:Math.max(70,Math.min(230,until-ms-20));
       timers.push(setTimeout(()=>{if(!d.open||document.hidden||cur!=='sampler')stop();else lit(true)},delay),
         setTimeout(()=>lit(false),delay+length));
       end=Math.max(end,delay+(bus?Math.max(650,(clips[i]?.buffer?.duration||0)*1000+50):300))
     });
     timers.push(setTimeout(stop,end))
   }
   function hide(){if(document.hidden)stop()}
   document.addEventListener('visibilitychange',hide);
   window.addEventListener('pagehide',stop);
   d.addEventListener('cancel',stop);
   d.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){e.preventDefault();resetDrag()}});
   window.addEventListener('blur',stop);
   d.addEventListener('close',()=>{
     stop();document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',stop);window.removeEventListener('blur',stop)
   },{once:true})
 }
 return {icon,editor,hitTime}
})();
