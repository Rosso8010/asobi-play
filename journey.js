/* Local calendar day, reproducible puzzles, no account. */
(function(root){
  'use strict';
  const kinds=['mix','ear','keisan','abc','hiragana','katakana','kanji'];
  const titles=['いろまぜ','おとあて','けいさん','ABC','ひらがな','カタカナ','かんじ'];
  const grades=['やさしい','ふつう','むずかしい','おまかせ'];
  const skies=['#94dedb','#91ccfc','#b1e1ae','#ffe09b','#a1dff7','#bdc4fd','#ffc699','#ffe1f2','#b8b6f3','#ffda83'];
  const saveKey='asobi-journey-v1';
  function calendar(date=new Date()){
    return [date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
  }
  function rng(key){
    let s=2166136261;for(const ch of key)s=Math.imul(s^ch.charCodeAt(0),16777619);
    return n=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return Math.floor(s/4294967296*n);};
  }
  function shuffle(a,r){
    const b=a.slice();for(let i=b.length-1;i>0;i--){const j=r(i+1);[b[j],b[i]]=[b[i],b[j]];}
    return b;
  }
  // One-based chapter boundaries. Familiar tasks stay in the mix as the ceiling rises.
  function course(page,i){
    const rank=[3,6,10,16,23,30,39,50,60,75,88,100].findIndex(end=>page<end);
    const slot=[0,5,8,3,1,9,4,7,2,6][(i+page)%10];
    const easy=[10,10,10,7,6,5,4,3,2,2,2,2][rank];
    const d=slot<easy?0:slot>=10-Math.max(0,rank-7)?2:1;
    return {d,tier:Math.min(rank,[2,7,11][d])};
  }
  function soundLevel(tier,d){
    const white=[0,2,4,5,7,9,11],tri=[0,4,7];
    if(tier==null)return {pool:[tri,white.slice(0,5),white][d],length:d+1,copy:d===0};
    return {pool:tier===0?[0,7]:tier<=3?tri:tier<=5?white.slice(0,5):white,
      length:tier<3?1:tier<8?2:3,copy:tier<2};
  }
  function paintLevel(tier,d){
    if(tier==null)return {level:d,pass:[82,89,94][d]};
    return {level:tier<3?0:tier<6?1:tier<10?2:3,
      pass:[75,78,82,82,84,86,86,88,90,92,92,94][tier],pair:true};
  }
  function plan(date,grade,page=0){
    const key=grade<0?'trip-'+page:date+'-'+grade,r=rng(key);
    const list=shuffle(kinds,r);
    const more=shuffle(kinds.filter(k=>k!==list[6]),r);
    return list.concat(more.slice(0,3)).map((kind,i)=>({kind,seed:key+'-'+i,
      ...(grade<0?course(page,i):{d:grade===3?(i<3?0:i<6?1:2):grade})}));
  }
  // Old saves have only trip[]. A flag never doubles as a completed stage.
  function progress(trip,flags){
    const later=new Set(Array.isArray(flags)?flags.filter(n=>Number.isInteger(n)&&n>=0&&n<trip.length&&!trip[n]):[]);
    const frontier=trip.findIndex((done,i)=>!done&&!later.has(i));
    const next=frontier<0?trip.findIndex(done=>!done):frontier;
    return {later:[...later].filter(i=>frontier<0||i<frontier).sort((a,b)=>a-b),next,frontier};
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={calendar,plan,progress,soundLevel,paintLevel};return;}
  const screen=document.querySelector('#scr-journey');
  const find=s=>screen.querySelector(s),make=(act,label,extra='')=>`<button data-j="${act}" ${extra}>${label}</button>`;
  let lastMove=null;
  let flat157=false;
  let state,date,grade=0,page=0,at,route,task,finished=false,serial=0,sound,badSave=false;
  const tabKey='asobi-trail-tab-v1';
  function rememberTab(){
    try{localStorage.setItem(tabKey,JSON.stringify({grade,date}));}catch(_){}
  }
  function openJourney(){
    read();grade=3;page=0;
    try{
      const last=JSON.parse(localStorage.getItem(tabKey));
      if(last?.grade===-1){grade=-1;page=Math.floor(Math.max(0,progress(state.trip,state.later).next)/10);}
      else if(last?.date===date&&[0,1,2,3].includes(last.grade))grade=last.grade;
    }catch(_){}
    Atelier.expireTrays(date);loadHero();map();
  }
  function memoryKey(){return grade<0?'asobi-trip-photo-v1':'asobi-day-photo-v1-'+grade}
  function rememberCard(value){
    try{localStorage.setItem(memoryKey(),JSON.stringify({date,value:String(value).slice(0,12)}))}catch{}
  }
  function lastCard(){
    try{
      const photo=JSON.parse(localStorage.getItem(memoryKey()));
      if(!photo||(grade>=0&&photo.date!==date))return '';
      const c=photo.value;
      const tile=/^#[a-f0-9]{6}$/i.test(c)?'<i style="background:'+c+'"></i>':/^[ぁ-んァ-ヶ一-龠a-zA-Z0-9ー♪−+×÷ ]{1,12}$/.test(c)?c:'';
      return tile?'<span class="memory158">まえの１まい '+tile+'</span>':''
    }catch{return ''}
  }
  const depart=task=>'しゅっぱつ →<small>１　'+titles[kinds.indexOf(task.kind)]+'</small>';
  function resumeLabel(task,number){
    const tray=task.kind==='mix'&&Atelier.pendingTray(task.seed);
    return lastCard()+'<span class="resume-name">'+(tray?'おさらの つづき':'つづきから')+' →<small>'+number+'　'+titles[kinds.indexOf(task.kind)]+'</small></span>';
  }
  const length=()=>grade<0?1000:10;
  const completed=()=>grade<0?state.trip:state.daily[grade];
  const count=()=>completed().filter(Boolean).length;
  const icon=k=>document.querySelector('.home-card[data-go="'+k+'"] .big').innerHTML;
  const nameKey='asobi-star-name-v1';
  function starName(){
    try{return localStorage.getItem(nameKey)||'ほしのこ';}catch(_){return 'ほしのこ';}
  }
  function showNames(){
    document.querySelectorAll('[data-star-name]').forEach(el=>el.textContent=starName());
  }
  const heroKey='asobi-journey-hero-v1';
  let avatar='',heroVersion=0,travelFrame=0;
  const reduced=()=>PREF.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const usable=s=>typeof s==='string'&&/^data:image\/(png|jpeg|webp);base64,/i.test(s);
  const portrait=()=>avatar?'<img alt="じぶんの絵" draggable="false" src="'+avatar+'">':TravelArt.star;
  const hero=()=>'<span class="trip-hero" aria-label="'+(avatar?'じぶんの絵':'ほしのこ')+'">'+portrait()+'</span>';
  function heroId(){try{return localStorage.getItem(heroKey)||'';}catch(_){return '';}}
  async function thumbnail(row){
    // Recompose only visible layers, keeping the paper transparent. No source changes.
    const c=document.createElement('canvas');c.width=400;c.height=300;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    const draw=async(src,opacity)=>{
      if(!usable(src))throw Error('unsupported picture');
      const img=new Image();img.src=src;await img.decode();
      ctx.globalAlpha=opacity;ctx.drawImage(img,0,0,400,300);
    };
    if(row.payload?.format===1&&Array.isArray(row.payload.layers)){
      for(const l of row.payload.layers)if(l.visible&&l.opacity>0)await draw(l.image,l.opacity);
    }else await draw(row.img,1);
    const alpha=ctx.getImageData(0,0,400,300).data;
    let x1=400,y1=300,x2=-1,y2=-1;
    for(let y=0;y<300;y++)for(let x=0;x<400;x++){
      if(alpha[(y*400+x)*4+3]<6)continue;
      x1=Math.min(x,x1);x2=Math.max(x,x2);y1=Math.min(y,y1);y2=Math.max(y,y2);
    }
    if(x2<0)throw Error('empty picture');
    const out=document.createElement('canvas');out.width=out.height=240;
    const w=x2-x1+1,h=y2-y1+1,k=225/Math.max(w,h);
    out.getContext('2d').drawImage(c,x1,y1,w,h,(240-w*k)/2,(240-h*k)/2,w*k,h*k);
    return out.toDataURL('image/png');
  }
  function repaintHero(){
    showNames();
    screen.querySelectorAll('.trip-hero').forEach(el=>{
      el.innerHTML=portrait();TravelArt.react(el,el.dataset.mood||'watch');
    });
  }
  async function loadHero(){
    const ticket=++heroVersion,id=heroId();avatar='';repaintHero();
    if(!id)return;
    try{
      const row=await ARTSAVE.get(id);
      if(!row||row.kind!=='free')throw Error('not found');
      const picture=await thumbnail(row);
      if(ticket===heroVersion){avatar=picture;repaintHero();}
    }catch(_){if(ticket===heroVersion){avatar='';repaintHero();}}
  }
  async function picker(nameOnly=false){
    if(document.querySelector('.hero-picker[open]'))return;
    document.querySelector('.hero-picker:not([open])')?.remove();
    const dialog=document.createElement('dialog');dialog.className='hero-picker';
    dialog.setAttribute('aria-label','大冒険の主人公');
    dialog.innerHTML='<header><h2><span class="name-guide164" aria-hidden="true">'+hero()+'</span>だれと 冒険する？</h2><button aria-label="とじる">×</button></header>'+
      '<form class="star-form"><label>なまえ <input type="text" maxlength="12" autocomplete="off" enterkeyhint="done" placeholder="ほしのこ"></label><button>きめる</button></form>'+
      '<div class="name-options"><button>きらり</button><button>そら</button><button>ぽぽ</button><button>ほしのこ</button></div>'+
      '<button class="hero-default">'+TravelArt.star+'<span>すがたを 星の子に もどす</span></button>'+
      '<p role="status">えを よみこんでいます…</p><div class="hero-grid"></div>';
    document.body.appendChild(dialog);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.querySelector('header button').onclick=()=>dialog.close();
    const msg=dialog.querySelector('p'),grid=dialog.querySelector('.hero-grid');
    const input=dialog.querySelector('input');
    const currentName=starName();
    // Use a placeholder so a first tap can start a new name without selecting text.
    input.value=currentName==='ほしのこ'?'':currentName;
    KanaPad.attach(input,dialog,{after:input.form,clear:true,compact:true});
    dialog.querySelectorAll('.name-options button').forEach(b=>b.onclick=()=>{
      input.value=b.textContent;
      input.setSelectionRange(input.value.length,input.value.length);
      input.dispatchEvent(new Event('input',{bubbles:true}));
    });
    let composing=false;
    input.addEventListener('compositionstart',()=>{composing=true;});
    input.addEventListener('compositionend',()=>{composing=false;});
    function saveName(){
      const name=input.value.trim();
      try{
        if(!name||name==='ほしのこ')localStorage.removeItem(nameKey);
        else localStorage.setItem(nameKey,name);
      }catch(_){msg.textContent='ほぞん できませんでした';return false;}
      showNames();return true;
    }
    dialog.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      if(!composing&&saveName()){sfx('pop');dialog.close();}
    };
    let selection=0;
    async function select(row){
      const stamp=++selection;
      let picture='';
      if(row){
        try{picture=await thumbnail(row);}
        catch(_){if(stamp===selection)msg.textContent='絵が からか よみこめないよ。ほかの 絵を えらんでね';return;}
      }
      if(!dialog.open||stamp!==selection||!saveName())return;
      try{
        if(row)localStorage.setItem(heroKey,row.id);else localStorage.removeItem(heroKey);
      }catch(_){msg.textContent='ほぞん できませんでした';return;}
      ++heroVersion;avatar=picture;repaintHero();sfx('pop');dialog.close();
    }
    const reset=dialog.querySelector('.hero-default');
    if(nameOnly===true){
      dialog.querySelector('h2').textContent='ほしのこの なまえは？';
      reset.remove();grid.remove();msg.textContent='';dialog.showModal();return;
    }
    const decor=document.createElement('button');decor.className='open-dresser';decor.textContent='✦ ぼうけんの かざり　いろ・絵・おと';
    reset.before(decor);decor.onclick=()=>{if(saveName()){dialog.close();wardrobe();}};
    dialog.classList.add("with-gallery");
    reset.onclick=()=>select(null);dialog.showModal();
    try{
      const rows=(await ARTSAVE.all()).filter(w=>w.kind==='free'&&usable(w.img));
      if(!dialog.open)return;
      const current=heroId();
      reset.setAttribute('aria-pressed',String(!rows.some(w=>w.id===current)));
      msg.textContent=rows.length?'おえかきで ほぞんした 絵を えらんでね':'「おえかき」で 絵を かいて「ほぞん」すると、ここで えらべるよ。';
      for(const row of rows){
        const b=document.createElement('button'),img=document.createElement('img'),label=document.createElement('span');
        img.loading='lazy';img.alt='';img.src=row.img;
        label.textContent=row.title||'おえかき';
        b.append(img,label);b.setAttribute('aria-pressed',String(row.id===current));b.onclick=()=>select(row);grid.appendChild(b);
      }
    }catch(_){msg.textContent='絵が よみこめませんでした。ほしのこで あそべるよ。';}
  }
  document.getElementById('set-traveler').addEventListener('click',()=>picker());
  let resizeTrip;
  function tripMap(celebration){
    screen.classList.toggle('quiet-traveler',reduced());
    const points=TravelWorld.course(page),width=points[9].x+50;
    const {next,frontier}=progress(state.trip,state.later);
    const base=page*10,spot=next<0?9:Math.max(0,Math.min(9,next-base));
    const travel=celebration?celebration.first&&next===at+1&&at>=base&&at<base+9:
      next>base&&next<base+10&&!!state.trip[next-1];
    const here=points[spot],origin=travel?points[spot-1]:here;
    const road=points.map(({x,y},i)=>{
      if(!i)return 'M0 84 Q20 '+y+' '+x+' '+y;
      const prev=points[i-1],mid=(x+prev.x)/2;
      return 'C'+mid+' '+prev.y+' '+mid+' '+y+' '+x+' '+y;
    }).join(' ')+' Q'+(width-12)+' '+points[9].y+' '+width+' 42';
    const land=TravelWorld.worlds[page%20];
    const preview=next>=0&&page!==Math.floor(next/10);
    const nodes=route.map(({kind,d},i)=>{
      const id=base+i,done=completed()[id],flagged=state.later.includes(id),locked=frontier>=0&&id>frontier&&!done;
      const label=locked?'？':titles[kinds.indexOf(kind)];
      const {x,y}=points[i];
      return make('start',`<strong>${done?'✓ ':flagged?'⚑ ':''}${id+1}</strong>${locked?'<em>？</em>':icon(kind)}<b>${locked?'おたのしみ':label+'　'+grades[d]}</b>`,
        `class="trail-node route-stop ${done?'won':flagged?'flagged':locked?'mist':'next'}" data-task="${i}" style="left:${x/width*100}%;top:${y}%" ${locked?'disabled':''} aria-label="ステージ ${id+1} ${label} ${done?'クリア':flagged?'あとで':locked?'まだ ひみつ':grades[d]}"`);
    }).join('');
    const options=Array.from({length:100},(_,i)=>'<option value="'+i+'" '+(page===i?'selected':'')+'>第 '+(i+1)+' 章　'+TravelWorld.title(i)+'</option>').join('');
    const prizeCard=celebration?.gift;
    const gift=prizeCard==null?'':make('souvenir',TravelWorld.medal(prizeCard)+'<span>きねんひん！<br>'+TravelWorld.treasure(prizeCard).name+'</span>','class="souvenir" data-chapter="'+prizeCard+'"');
    const banner=celebration?`<div class="trip-prize journey-win" role="status"><strong>${celebration.title}</strong>${celebration.prize?' ★ ＋5':''}${make('map','地図へ')}</div>${gift}`:'';
    screen.innerHTML=nav(true)+`<div class="journey-body trip-body">
      <div class="journey-switch">${make('daily','デイリークエスト','aria-pressed="false"')}${make('trip','大冒険','aria-pressed="true"')}</div>
      <div class="trip-map trail-map" style="--road:#${land[6]};--earth:#${land[5]}">
        ${TravelWorld.view(page)}
        <div class="trip-scroll" tabindex="0" aria-label="左右に うごかせる 大冒険の地図">
          <div class="trip-track" style="width:${width}%">
            <svg class="trip-road" viewBox="0 0 ${width} 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="${road}" stroke="#54342445" stroke-width="55"/>
              <path d="${road}" stroke="var(--road)" stroke-width="45"/>
              <path d="${road}" stroke="#83673677" stroke-width="5" stroke-dasharray="4 15"/>
            </svg>
            ${nodes}<div class="traveler" ${preview?'hidden':''} style="left:${origin.x/width*100}%;top:${origin.y}%">${hero()}</div>
          </div>
        </div>
        <div class="trip-heading">${make('back','‹','aria-label="まえの章" '+(page===0?'disabled':''))}
          <select aria-label="章をえらぶ">${options}</select>
          ${make('forward','›','aria-label="つぎの章" '+(page===99?'disabled':''))}</div>
        ${banner}
      </div>
      <div class="trip-footer">${make('hero',hero()+'<span data-star-name></span> ✎','class="hero-button" aria-label="主人公をえらぶ"')}
       ${state.later.length?make('flags','⚑ あとで '+state.later.length,'class="flags"'):''}
       <span class="position-tip"><i class="prize-shadow ${stamps(page)===10?'found':''}" aria-hidden="true">${TravelWorld.medal(page,stamps(page)!==10)}</i> この章　あと ${state.trip.slice(base,base+10).filter(x=>!x).length}もん　↔</span>
       ${make('resume',preview?'ステージ '+(next+1)+' へ':next<0?'もういちど':frontier<0?'はたを えらぶ':celebration?'つぎへ →':next===0?depart(route[0]):resumeLabel(route[next%10],next+1),'class="travel-go"')}
      </div>
      <div class="travel-warning" role="status">${badSave?'きろくを ほぞんできませんでした':''}</div>
    </div>`;
    showNames();
    TravelArt.react(find('.traveler .trip-hero'),celebration&&!celebration.flag?'joy':'watch');
    decorate();
    if(prizeCard!=null)discovery(find('.trip-map'),prizeCard);
    const select=find('.trip-heading select');
    select.onchange=()=>{page=Number(select.value);map();};
    const scroller=find('.trip-scroll'),player=find('.traveler');
    const place=(t)=>{
      // Same cubic curve as the illustrated path.
      const x=origin.x+(here.x-origin.x)*(1.5*t-1.5*t*t+t*t*t);
      const y=origin.y+(here.y-origin.y)*t*t*(3-2*t);
      player.style.left=x/width*100+'%';player.style.top=y+'%';
      scroller.scrollLeft=(x-50)*scroller.clientWidth/100;
      scroller.dataset.center=x;
    };
    const finish=()=>{cancelAnimationFrame(travelFrame);place(1);player.classList.remove('walking');};
    place(0);
    if(travel&&!reduced()){
      const time=performance.now();player.classList.add('walking');
      const walk=now=>{
        const t=Math.min(1,Math.max(0,(now-time-180)/1200));
        place((1-Math.cos(t*Math.PI))/2);
        if(t<1)travelFrame=requestAnimationFrame(walk);else finish();
      };
      travelFrame=requestAnimationFrame(walk);
    }else finish();
    const interrupt=()=>{if(player.classList.contains('walking'))finish();};
    scroller.addEventListener('pointerdown',interrupt);
    scroller.addEventListener('wheel',e=>{
      interrupt();
      if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.ctrlKey){e.preventDefault();scroller.scrollLeft+=e.deltaY;}
    },{passive:false});
    let dragging=null;
    scroller.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&!e.target.closest('button')){
        dragging={x:e.clientX,left:scroller.scrollLeft};scroller.setPointerCapture(e.pointerId);
      }
    });
    scroller.addEventListener('pointermove',e=>{if(dragging)scroller.scrollLeft=dragging.left+dragging.x-e.clientX;});
    scroller.addEventListener('lostpointercapture',()=>dragging=null);
    const fitArt=()=>{
      const ratio=scroller.clientHeight*1000/(540*scroller.clientWidth);
      if(!Number.isFinite(ratio))return;
      find('.trip-view').style.setProperty('--fx',Math.min(1.38,ratio));
      find('.trip-view').style.setProperty('--fy',Math.min(1.38,ratio)/Math.max(.55,ratio));
    };
    fitArt();
    let was=scroller.clientWidth;
    scroller.addEventListener('scroll',()=>{if(scroller.clientWidth===was)scroller.dataset.center=50+100*scroller.scrollLeft/was;});
    if(window.ResizeObserver){
      resizeTrip=new ResizeObserver(()=>{
        fitArt();
        const size=scroller.clientWidth;
        if(size&&size!==was){was=size;scroller.scrollLeft=(Number(scroller.dataset.center)-50)*was/100;}
      });resizeTrip.observe(scroller);
    }
  }
  // Freeze old answers at the frontier, then introduce unseen characters by stroke count.
  function kanjiRoad(old,trip){
    const keys=Object.keys(KANJI_MEANINGS).filter(k=>k.length===1&&KANJI_MEANINGS[k].reading&&KANJI_STROKES[k]);
    const road={},uses=Object.fromEntries(keys.map(k=>[k,0]));
    const frontier=progress(trip,old.later).next;
    for(let p=0;p<100;p++)plan('',-1,p).forEach(({kind,d,tier,seed},i)=>{
      if(kind!=='kanji')return;
      const n=p*10+i,cap=[3,6,20][d],strokes=k=>KANJI_STROKES[k].length;
      const pool=keys.filter(k=>strokes(k)<=cap),r=rng(seed);
      let k=old.road?.[n];
      if(!keys.includes(k)){
        if(tier<=1||trip[n]||n===frontier||old.later?.includes?.(n))k=pool[r(pool.length)];
        else{
          const limit=d===1&&tier>=4?Math.min(16,tier*2):cap;
          const candidates=keys.filter(c=>strokes(c)<=limit);
          const least=Math.min(...candidates.map(c=>uses[c]));
          const batch=candidates.filter(c=>uses[c]===least);
          k=batch[r(batch.length)];
        }
      }
      road[n]=k;uses[k]++;
    });
    return road;
  }
  let savedRoad,roadSignature;
  // Different imported answers can have the same key count. Keep the exact source signature.
  function roadKey(old){return JSON.stringify(old.road||[old.trip||[],old.later||[]])}
  function read(){
    date=calendar();let old={};
    try{old=JSON.parse(localStorage.getItem(saveKey))||{};}catch(_){}
    const safe=(x,n)=>Array.from({length:n},(_,i)=>x?.[i]===true);
    const trip=safe(old.trip,1000);
    // Snapshot daily difficulty separately from newly acquired skills.
    const high={ear:old.high?.ear===true,mix:old.high?.mix===true};
    const today=date===old.date&&old.todayLevel?old.todayLevel:high;
    const signature=roadKey(old);
    if(!savedRoad||signature!==roadSignature){savedRoad=kanjiRoad(old,trip);roadSignature=signature}
    state={date,trip,road:savedRoad,high,todayLevel:{ear:today.ear===true,mix:today.mix===true},moves:{...old.moves},later:progress(trip,old.later).later,daily:grades.map((_,i)=>safe(date===old.date?old.daily?.[i]:null,10))};
  }
  function save(){
    badSave=false;
    try{localStorage.setItem(saveKey,JSON.stringify(state));roadSignature=roadKey(state)}catch(_){badSave=true;}
  }
  function postpone(){
    if(finished||grade>=0)return;
    if(!badSave)read();
    if(state.trip[at])return map();
    if(!state.later.includes(at))state.later.push(at);
    if(lastMove)state.moves[at]=lastMove;
    save();
    const {next,frontier}=progress(state.trip,state.later);
    page=Math.floor(next/10);
    map({first:true,flag:true,title:frontier<0?'はたから えらべるよ':(at+1)+' は あとで。つぎは '+(next+1)+'！'});
  }
  // The story has no blocking layer and never awards points. The book replays the same scene.
  const keepsakeKey='asobi-keepsakes-v1';
  const validColor=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
  const validTune=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=24);
  const noteName=n=>['ド','ド♯','レ','レ♯','ミ','ファ','ファ♯','ソ','ソ♯','ラ','ラ♯','シ'][n%12]+(3+Math.floor(n/12));
  function accessories(){
    let v;try{v=JSON.parse(localStorage.getItem(keepsakeKey));}catch(_){}
    return {color:validColor(v?.color)?v.color:'',art:typeof v?.art==='string'?v.art:'',notes:validTune(v?.notes)?v.notes:null};
  }
  async function decorate(){
    const track=find('.trip-track'),id=accessories().art;
    if(!track)return;
    track.querySelectorAll('.my-landmark').forEach(e=>e.remove());
    if(!id)return;
    try{
      const row=await ARTSAVE.get(id);
      if(!row||row.kind!=='free'||row.deletedAt)return;
      const src=await thumbnail(row);
      if(!track.isConnected||id!==accessories().art)return;
      const route=TravelWorld.course(page),width=route[9].x+50;
      for(const pt of route){
        const img=new Image();img.alt='';img.src=src;img.className='my-landmark';img.draggable=false;
        img.style.left=(pt.x+32)/width*100+'%';img.style.bottom=pt.y>53?'50%':'7%';track.prepend(img);
      }
    }catch(_){}
  }
  async function wardrobe(tune=null){
    if(document.querySelector('.keepsakes[open]'))return;
    const v=accessories();
    if(validTune(tune))v.notes=tune;
    let colors=[];
    try{colors=JSON.parse(localStorage.getItem('asobi-mix-book-v1'));}catch(_){}
    colors=(Array.isArray(colors)?colors:[]).filter(validColor).slice(0,12);
    if(v.color&&!colors.includes(v.color))colors.unshift(v.color);
    const dlg=document.createElement('dialog');dlg.className='hero-picker keepsakes';
    dlg.setAttribute('aria-label','ぼうけんの かざり');
    dlg.innerHTML='<header><h2>ぼうけんの かざり</h2><button aria-label="とじる">×</button></header>'+
      '<div class="costume"><span></span><div><h3>星の子の マフラー</h3><small>「いろまぜ」の いろちょうから えらぼう</small></div></div>'+
      '<div class="my-colors"><button>なし</button>'+colors.map((c,i)=>'<button aria-label="いろ '+(i+1)+'" style="--wool:'+c+'"></button>').join('')+'</div>'+
      '<h3>たからものの おと</h3><small>ピアノステージの「たからもの」で ３おん ひこう</small><div class="tune"><button></button><button>もとの おと</button></div>'+
      '<h3>ちずに かざる 絵</h3><small>「おえかき」で ほぞんした 絵を えらぼう</small><div class="my-art"><button>なし</button></div>'+
      '<footer><button>ぜんぶ もどす</button><button>これに する</button></footer><p role="status"></p>';
    document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal();
    const q=s=>dlg.querySelector(s),buttons=Array.from(dlg.querySelectorAll('.my-colors button')),art=[q('.my-art button')];
    function reflect(){
      q('.costume span').innerHTML=TravelArt.friend('joy',v.color);
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',(colors[i-1]||'')===v.color));
      art.forEach(b=>b.setAttribute('aria-pressed',(b.dataset.art||'')===v.art));
      q('.tune button').textContent='♪ '+(v.notes?v.notes.map(noteName).join('・'):'いつもの おと')+'　きく';
    }
    buttons.forEach((b,i)=>b.onclick=()=>{v.color=colors[i-1]||'';reflect();});
    q('header button').onclick=()=>dlg.close();
    q('.tune button').onclick=()=>{treasureSound(0,v.notes);if(!PREF.sound)q('p').textContent='せっていで おとを つけてね';};
    q('.tune button:last-child').onclick=()=>{v.notes=null;reflect();};
    art[0].onclick=()=>{v.art='';reflect();};
    q('footer button').onclick=()=>{v.color=v.art='';v.notes=null;reflect();};
    q('footer button:last-child').onclick=()=>{
      try{localStorage.setItem(keepsakeKey,JSON.stringify(v));}catch(_){q('p').textContent='ほぞん できませんでした';return;}
      dlg.close();repaintHero();decorate();sfx('pop');
    };
    reflect();if(tune)q('.tune button').focus();
    try{
      for(const row of await ARTSAVE.all()){
        if(!dlg.open)return;
        if(row.kind!=='free'||!usable(row.img)||row.deletedAt)continue;
        const b=document.createElement('button'),img=new Image();
        img.loading='lazy';img.alt=row.title||'おえかき';img.src=row.img;
        b.dataset.art=row.id;b.append(img);q('.my-art').append(b);art.push(b);
        b.onclick=()=>{v.art=String(row.id);reflect();};
      }
      reflect();
    }catch(_){q('p').textContent='絵を よみこめませんでした';}
  }
  function treasureSound(id,notes,volume=1){
    if(!PREF.sound)return;
    try{
      const c=ac(),now=c.currentTime;
      const tune=notes||[[12,16,19],[19,24,23],[5,12,17],[14,21,24],[12,17,21]][id%5];
      tune.forEach((k,i)=>{
        const f=130.8128*2**(k/12),start=now+.08+i*.21;
        tone(f,0,.45,'triangle',.12*volume,start);
        tone(f*2,0,.32,'sine',.045*volume,start);
      });
    }catch(_){}
  }
  function landscape(id){
    const k=id%20,r=Math.floor(k/4),edges=[0,204,408,613,817,1053];
    const cut=[Math.round(k%4*373.5)+3,edges[r]+3,367,edges[r+1]-edges[r]-6].join(' ');
    return '<svg class="panorama" aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="'+cut+'"><image width="1494" height="1053" href="./vistas-v1.webp"/></svg>';
  }
  let stopDiscovery=()=>{};
  function discovery(host,id,replay=false){
    stopDiscovery();
    const scene=document.createElement('div'),kind=TravelWorld.worlds[id%20][7];
    const calm=reduced(),outfit=accessories();
    scene.className='discovery '+kind+(calm?' still':'')+(replay?' encore':'');
    scene.setAttribute('aria-hidden','true');
    scene.innerHTML=landscape(id)+'<canvas class="treasure-stage"></canvas>'+
      (avatar?'<span class="actor">'+portrait()+'</span>':'')+
      '<span class="find-prize">'+TravelWorld.medal(id)+'</span>';
    if(replay)host.querySelector(".album-window").after(scene);else host.appendChild(scene);
    let shown=false,dismiss;
    function reveal(){
      if(shown)return;
      shown=true;scene.classList.add('revealed');
      if(screen.classList.contains('active')&&(replay?host.closest('dialog[open]'):!screen.querySelector('dialog[open]')))treasureSound(id,outfit.notes,!replay&&PREF.speech ? .25 :1);
    }
    const cancel=PlayMotion.chest(scene,outfit.color,reveal,calm);
    function close(){
      cancel();clearTimeout(dismiss);scene.remove();stopDiscovery=()=>{};
    }
    stopDiscovery=close;
    if(!replay){
      scene.addEventListener('click',close,{once:true});
      dismiss=setTimeout(close,calm?3250:4750);
    }
  }
  const stamps=chapter=>state.trip.slice(chapter*10,chapter*10+10).filter(Boolean).length;
  function album(selected){
    stopDiscovery();
    const dlg=document.createElement('dialog');
    dlg.className='trip-album';dlg.setAttribute('aria-label','ぼうけん ずかん');
    screen.append(dlg);dlg.onclose=()=>{if(dlg.querySelector(".discovery"))stopDiscovery();dlg.remove()};
    const total=Array.from({length:100},(_,i)=>stamps(i)).filter(n=>n===10).length;
    const button=(action,label,attr='')=>'<button data-book="'+action+'" '+attr+'>'+label+'</button>';
    let startPage=Math.floor((selected??page)/10)*10;
    function render(id){
      stopDiscovery();
      const detail=Number.isInteger(id);
      if(detail)startPage=Math.floor(id/10)*10;
      dlg.innerHTML='<header><h2>ぼうけん ずかん</h2><b>'+total+' / 100</b>'+button('close','とじる')+'</header>';
      if(detail){
        const info=TravelWorld.treasure(id),count=stamps(id),won=count===10;
        const color=TravelWorld.worlds[id%20][1];
        dlg.insertAdjacentHTML('beforeend','<section class="album-detail" style="--scene:#'+color+'"><b>第 '+(id+1)+' 章　'+info.title+'</b>'+
          '<div class="album-window">'+landscape(id)+'<div class="album-gift '+(won?'':'mystery')+'">'+TravelWorld.medal(id)+'</div></div>'+
          '<h2>'+(won?info.name:'あと '+(10-count)+' もん')+'</h2><p>'+(won?info.story:'この しょうを クリアすると きねんひんが もらえるよ。')+'</p></section>'+
          '<footer>'+button('list','‹ いちらん')+(won?button('replay','♪ もういちど'):'')+button('map','この しょうへ','class="travel-go"')+'</footer>');
      }else{
        const cards=Array.from({length:10},(_,k)=>{
          const id=startPage+k,n=stamps(id),won=n===10,info=TravelWorld.treasure(id);
          return button(id,'<small>第 '+(id+1)+' 章</small>'+TravelWorld.medal(id)+'<b>'+(won?info.name:n+' / 10')+'</b>',
            'class="album-card '+(won?'earned':'mystery')+'" aria-label="第 '+(id+1)+'章 '+info.title+' '+(won?info.name:n+'もん クリア')+'"');
        }).join('');
        dlg.insertAdjacentHTML('beforeend','<footer>'+button('prev','‹','aria-label="まえの 10しょう" '+(startPage===0?'disabled':''))+
          '<select aria-label="ずかんの ページ">'+Array.from({length:10},(_,i)=>'<option value="'+i*10+'" '+(startPage===i*10?'selected':'')+'>'+(i*10+1)+' 〜 '+(i*10+10)+' 章</option>').join('')+'</select>'+
          button('next','›','aria-label="つぎの 10しょう" '+(startPage===90?'disabled':''))+'</footer><div class="album-grid">'+cards+'</div>');
        dlg.querySelector('select').onchange=e=>{startPage=Number(e.target.value);render();};
      }
      dlg.scrollTop=0;
      dlg.onclick=e=>{
        const b=e.target.closest('[data-book]');if(!b||b.disabled)return;
        const action=b.dataset.book;
        if(action==='close'){dlg.close();return;}
        if(action==='replay'&&detail&&stamps(id)===10){
          const box=dlg.querySelector('.album-detail');
          box.classList.add('playing');discovery(box,id,true);return;
        }
        if(action==='map'){dlg.close();page=id;map();return;}
        if(action==='list')render();
        else if(action==='prev'||action==='next'){startPage+=action==='prev'?-10:10;render();}
        else render(Number(action));
        dlg.querySelector('[data-book=close]').focus({preventScroll:true});
      };
    }
    render(selected);dlg.showModal();
  }
  function openFlags(){
    const ids=state.later;
    if(!ids.length)return;
    const dlg=document.createElement('dialog');
    dlg.className='flag-book';dlg.setAttribute('aria-labelledby','flag-title');
    dlg.innerHTML='<header><h2 id="flag-title">⚑ あとで あそぶ</h2><button autofocus>とじる</button></header>'+
      '<div class="flag-pages"></div><div class="flag-grid"></div>';
    screen.append(dlg);
    dlg.onclose=()=>dlg.remove();dlg.querySelector('header button').onclick=()=>dlg.close();
    const pages=dlg.querySelector('.flag-pages'),grid=dlg.querySelector('.flag-grid');
    function render(offset){
      const end=Math.min(ids.length,offset+10);
      pages.innerHTML='<button aria-label="まえの はた" '+(offset?'':'disabled')+'>‹</button><b aria-live="polite">'+
        (offset+1)+' 〜 '+end+' / '+ids.length+'</b><button aria-label="つぎの はた" '+(end===ids.length?'disabled':'')+'>›</button>';
      pages.hidden=ids.length<=10;
      pages.firstChild.onclick=()=>render(offset-10);pages.lastChild.onclick=()=>render(offset+10);
      grid.replaceChildren();
      for(const id of ids.slice(offset,end)){
        const chapter=Math.floor(id/10),q=plan(date,-1,chapter)[id%10],b=document.createElement('button');
        b.innerHTML=icon(q.kind)+'<span><small>第'+(chapter+1)+'章　'+grades[q.d]+'</small><br>'+(id+1)+'　'+titles[kinds.indexOf(q.kind)]+(q.kind==='mix'&&Atelier.pendingTray(q.seed)?'<br>おさらの つづき':'')+'</span>';
        b.onclick=()=>{dlg.close();page=chapter;route=plan(date,-1,page);start(id%10);};
        grid.append(b);
      }
      grid.scrollTop=0;
    }
    render(0);dlg.showModal();
  }
  let trailOwl;
  let putBack;
  function stop(){
    putBack?.();putBack=null;
    screen.ownerDocument.querySelector('dialog.field161[open]')?.close();
    trailOwl?.rest();trailOwl=null;
    stopDiscovery();
    cancelAnimationFrame(travelFrame);resizeTrip?.disconnect();resizeTrip=null;
    if(window.CONF?.clear)CONF.clear();
    serial++;if(sound){sound.disconnect();sound=null;}
    RushStudio.stop();
    StudioSound.leave();
  }
  function nav(onMap){
    return `<div class="topbar">${make('home','⌂ ホーム')}<strong>冒険</strong>${onMap&&grade<0?make('album','<span aria-hidden="true">✦</span> ずかん','class="book-link" aria-label="ぼうけん ずかん"'):''}${!onMap?hero():''}${onMap?'':make('map','地図へ')}${!onMap&&grade<0&&!state.trip[at]?make('later','⚑ あとで','class="flags" aria-label="あとで あそぶ。つぎへ すすむ"'):''}<span class="trail-total">👣 ${count()} / ${length()}</span></div>`;
  }
  function map(celebration){
    stop();if(!badSave||date!==calendar())read();finished=false;
    rememberTab();route=plan(date,grade,page);
    if(grade<0){tripMap(celebration);return;}
    const now=completed().findIndex(v=>!v);
    const ship=make('mover',hero()+'<span aria-hidden="true">↗</span>'+(now>=0?'<small class="step167">'+(now+1)+'へ</small>':''),'class="mover164" aria-label="つぎへ。すきな あそびに はこんでも いいよ"');
    const clear=count();
    const task=route[now],steps=['いろを まぜる','おとを きく','かずを かんがえる','ABCを えらぶ','ひらがなを えらぶ','カタカナを えらぶ','かんじを えらぶ'];
    const cardFor=(i,prefix)=>icon(route[i].kind)+'<span><small>'+prefix+'</small>'+steps[kinds.indexOf(route[i].kind)]+'</span>';
    const nextStop='';
    const group=i=>i<3?0:i<6?1:2;
    const focus=grade===3&&!flat157;
    const routeHTML=route.map(({kind,d},i)=>{
      const id=i,done=completed()[id],label=titles[kinds.indexOf(kind)];
      return make('start',`<span class="trail-flag">${done?'⚑ ':''}${id+1}</span>${id===now?'<span class="guide166" aria-hidden="true">'+hero()+'</span>':''}${i===2||i===5?'<i class="tea-break" aria-label="ここで ひとやすみ">🍵</i>':''}${icon(kind)}<b>${label}</b>${grade!==3?'':'<small>'+grades[d]+'</small>'}`,
        `data-task="${i}" data-sky="${i<3?'あさ':i<6?'ひる':'ゆう'}" class="trail-node ${focus&&group(i)===group(now)?'near157':''} ${done?'won':id===now?'next':''}" aria-label="${id+1} ${label} ${grades[d]} ${done?'クリア':''}"`);
    });
    screen.style.setProperty('--sky',skies[grade]);
    screen.innerHTML=nav(true)+`<div class="journey-body ${focus?'daily-path':''}">
      <div class="journey-switch">${make('daily','デイリークエスト','aria-pressed="true"')}${make('trip','大冒険','aria-pressed="false"')}</div>
      <div class="trail-pick">${[3,0,1,2].map(d=>make('grade',grades[d]+'　'+state.daily[d].filter(Boolean).length+'/10','data-grade="'+d+'" aria-pressed="'+(grade===d)+'"')).join('')}</div>
      ${focus?FieldBook.walk(routeHTML,now):`<div class="trail-map">
       <svg class="hills" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><circle cx="860" cy="42" r="69" fill="#ffe897"/><path d="M0 200Q130 15 280 140T590 125T910 130L1000 76V400H0" fill="#fff" opacity=".52"/><path d="M0 224L165 85L380 285L590 75L742 219L878 98L1000 190V400H0" fill="#567a99" opacity=".24"/><path d="M0 240Q170 180 370 260T765 223T1000 221V400H0" fill="#8bcf9e"/><path d="M0 312Q170 225 355 325T732 288T1000 348V400H0" fill="#54ad96"/><path d="M110 105H870Q986 105 986 200T870 295H110" stroke="#fff5c9" fill="none" stroke-width="25" stroke-linecap="round" stroke-dasharray="3 33"/></svg>
       <div class="trail-nodes">${routeHTML.join('')}</div>
      </div>`}
      <div class="trail-footer">${ship}<b>${clear===10?'この地図を クリア！':date.split('-').slice(1).join('/')+'　きょうの 10もん'}</b>${nextStop}
      ${grade===3?make('layout157',flat157?'みち':'いちらん','class="layout157"'):''}
      ${make('resume',now<0?'もういちど':cardFor(now,(now+1)+'　'+(count()||Atelier.pendingTray(route[now].seed)?'つづきから':'しゅっぱつ')+' →'),'class="travel-go one166"')}</div>
      <div class="travel-warning" role="status">${badSave?'きろくを ほぞんできませんでした':''}</div>
    </div>`;
    const body=find('.journey-body'),dock=find('.next-stop163');
    Feel.rewind(body);
    putBack=Feel.carry(body,'.mover164,.next-stop163',()=>{
      const actor=find('.mover164 .trip-hero').cloneNode(true);
      actor.classList.add('travel-flight');actor.setAttribute('aria-hidden','true');
      body.classList.add('carrying164');body.append(actor);
      const aim=e=>e&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.journey-body .trail-node:not(:disabled)');
      let marked;
      Feel.playTouch('lift');
      const preview=target=>{
        if(marked===target)return;
        marked?.classList.remove('stop164');marked=target;
        if(marked){
          const i=Number(marked.dataset.task);
          marked.classList.add('stop164');
          if(dock)dock.innerHTML=cardFor(i,(i+1)+'　'+grades[route[i].d]);
          Feel.playTouch('tick')
        }else if(dock)dock.innerHTML=cardFor(now,'つぎの あそび')
      };
      return {
        move(e){
          actor.style.transform='translate3d('+(e.clientX-31)+'px,'+(e.clientY-73)+'px,0)';
          preview(aim(e))
        },
        stop(e){
          const target=aim(e);
          preview(null);actor.remove();body.classList.remove('carrying164');
          if(target&&body.contains(target)){Feel.playTouch('place');target.click()}
        }
      }
    });
  }
  function react(mood){
    TravelArt.react(find('.topbar .trip-hero'),mood);
  }
  // Generate each problem once. Reuse the same word and equation on the review side.
  function arithmetic(tier,d,r){
      const max=tier==null?[5,20,75][d]:[4,9,9,9,10,12,15,20,25,35,50,75][tier];
      const a=r(max)+1,b=r(tier<=1?max+1-a:max)+1,op=d===2?r(tier<10?2:3):d?r(2):0;
      const left=op===2?a%9+1:Math.max(a,b),right=op===2?b%9+1:Math.min(a,b);
      const n=[left+right,left-right,left*right][op],opts=new Set([n]);
      while(opts.size<(tier===0?2:3+d))opts.add(tier<=1?r(max+1)+1:Math.max(0,n+r(13)-6));
      return {left,right,op,n,opts}
  }
  function spell(task,d,tier,v,r,roadLetter){
    const {kind}=task;
    let list,correct,cue,ask,say;
    if(kind==='kanji'){
      const words=Object.keys(KANJI_MEANINGS).filter(k=>k.length===1&&KANJI_MEANINGS[k].reading);
      list=words.filter(k=>KANJI_STROKES[k]?.length<=[3,6,20][d]);
      const original=list[r(list.length)];
      correct=roadLetter||original;
      const m=KANJI_MEANINGS[correct];
      task.card=FieldBook.postcard(kind,correct+'　'+kanjiSample(correct,m).word,m.sentence.replace('['+correct+']',correct));
      ask=m.sentence.replace('['+correct+']','□');
      const sample=kanjiSample(correct,m);say=sample.sentence;cue=(d<2?m.symbol+' ':'')+sample.word;
      if(tier<=1){
        ask='おなじ かんじは？';
        say=WORLD_CORE.kanji.find(([ch])=>ch===correct)?.[1]||say;
        cue=correct+'　'+say;
      }
    }else if(kind==='abc'){
      list=Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
      const words='Apple Bear Cat Dog Egg Fish Grape Hat Ice Juice King Lion Moon Nose Orange Panda Queen Rabbit Star Tiger Umbrella Violin Whale Xylophone Yacht Zebra'.split(' ');
      const k=r(list.length);correct=list[k];const word=k===8?'Ice cream':words[k];
      task.card=FieldBook.postcard(kind,word,correct+'　'+correct.toLowerCase());
      cue=d===0?correct:d===1?correct.toLowerCase():'＿'+word.slice(1);
      ask=['おなじ もじは？','おおもじに すると？','きいて はじめの もじを えらぼう'][d];say=d===2?word:correct;
    }else{
      const words='あめ いす うみ えき おに かさ きつね くま けむり こま さかな しか すいか せみ そら たこ ちず つき てがみ とら なす にじ ぬの ねこ のり はな ひつじ ふね へび ほし まめ みかん むし めがね もも やま ゆき よる らくだ りんご るす れもん ろうそく わに'.split(' ');
      const kata=w=>Array.from(w,x=>String.fromCharCode(x.charCodeAt(0)+96)).join('');
      list=words.map(w=>kind==='katakana'?kata(w[0]):w[0]);const k=r(list.length);correct=list[k];
      say=words[k];const spelling=kind==='katakana'?kata(say):say;
      task.card=FieldBook.postcard(kind,spelling,kind==='katakana'?say:kata(say));
      const pos=d===2?1:0;
      if(pos){correct=spelling[1];if(!list.includes(correct))list.push(correct);}
      cue=d===0?spelling:spelling.slice(0,pos)+'□'+spelling.slice(pos+1);
      ask=d===0?'はじめの もじは？':'きいて □に はいる もじを えらぼう';
    }
    const choices=[correct,...shuffle(list.filter(c=>c!==correct),r).slice(0,tier===0?1:v>0?4:d+2)];
    return {correct,cue,ask,say,choices}
  }
  function start(i,v=0,short=null){
    let retried=false,usedHelp=false;
    if(grade>=0&&date!==calendar()){map();return;}
    stop();finished=false;at=page*10+i;task=route[i];
    const {kind,seed}=task,r=rng(seed),key='trip-'+kind;
    lastMove=null;
    let {d,tier}=task;
    const auto=grade===3&&!v;
    const offer=auto&&d===2;
    if(auto&&state.date===date)save();
    const land=grade<0?page%20:(i+Number(date.split('-')[2]))%20;
    task.land=land;
    delete task.answerCount;delete task.challenge;delete task.card;
    if(!v)PlayLevel.reset(key);
    if(kind!=='mix'&&v){
      d=v<0?0:Math.min(2,d+1);
      tier=v<0?0:kind==='keisan'?(d===1?4:11):undefined;
    }
    if(kind!=='mix')PlayLevel.on(key,amount=>start(i,amount));
    screen.innerHTML=nav(false)+`<div class="journey-body"><div class="trail-mission"><b>${grade<0?'大冒険':'デイリー'}　${at+1} / ${length()}</b><b class="trail-task-name">${titles[kinds.indexOf(kind)]} ・ ${grades[d]}</b></div>
    <section class="trail-question"></section><div class="trail-note" role="status"></div></div>`;
    find('.trail-total').insertAdjacentHTML('beforebegin',PlayLevel.button(key));
    const memo=grade<0&&state.later.includes(at)&&state.moves[at];
    if(memo&&(kind==='mix'||kind==='ear')){
      const rem=document.createElement('span');rem.className='past-move';rem.textContent='⚑ まえは ';
      if(kind==='mix'&&/^#[0-9a-f]{6}$/i.test(memo)){
        const chip=document.createElement('i');chip.style.backgroundColor=memo;rem.append(chip)
      }else if(kind==='ear'&&typeof memo==='string')rem.append(document.createTextNode('♪ '+memo.slice(0,6)));
      if(rem.childNodes.length>1)find('.trail-mission b').after(rem)
    }
    react('watch');
    const box=find('.trail-question'),msg=text=>find('.trail-note').textContent=text;
    // Keep attempts with this question, including a mixer resumed from the map.
    Garden.land(find('.journey-body'),land,grade<0?TravelWorld.title(page):TravelWorld.worlds[land][0],kind);
    const subject={keisan:'Math',abc:'Abc',hiragana:'Hira',katakana:'Kata',kanji:'Kanji',ear:'Ear',mix:'Mix'}[kind];
    const praiseFor=normal=>retried?'yay'+subject+'Again':usedHelp?'yay'+subject+'Help':normal;
    const onHint=text=>{usedHelp=true;react('idea');msg(text);};
    const addHints=list=>{
      const button=document.createElement('button');
      button.type='button';button.className='trail-coach';button.textContent='★ ヒント';
      Coach.buttonStep(button,list,onHint);
      box.appendChild(button);
    };
    let canRead=PREF.speech&&PREF.volume>0&&!!window.speechSynthesis;
    let silentHelp;
    const unreadable=()=>queueMicrotask(()=>{
      if(!canRead||!box.isConnected||finished||cur!=='journey')return;
      canRead=false;find('[data-j=hear]')?.remove();
      silentHelp?.();
      if(kind==='abc'&&d===2)box.querySelector('h2').textContent='えを みて はじめの もじを えらぼう';
      if(kind==='kanji')box.querySelector('.read-sample')?.remove();
      react('idea');msg('えや もじを てがかりに しよう');
    });
    const choose=(q,cue,choices,answer,praise,pronounce,lang='ja-JP')=>{
      box.innerHTML='<h2>'+q+'</h2><div class="trail-cue">'+cue+'</div><div class="trail-answers">'+shuffle(choices,r).map((v,i)=>make('answer',v,'class="trial"')).join('')+'</div>'+(pronounce&&canRead?make('hear','♪ きく'):'');
      if(pronounce&&canRead){
        const play=()=>{
          react('listen');
          if(PREF.speech&&PREF.volume>0&&window.speechSynthesis)RushStudio.say(pronounce,lang,.8,{unavailable:unreadable});
          else unreadable();
        };
        find('[data-j=hear]').onclick=play;
        if(kind!=='kanji'&&d>0)play();
      }
      box.querySelectorAll('.trial').forEach(b=>b.onclick=()=>{
        if(b.textContent===String(answer)){rememberCard(answer);win(praiseFor(praise))}
        else{
          retried=true;RushStudio.stop();b.disabled=true;react('think');sfx('pop');
          if(kind==='keisan')msg(Number(b.textContent)<answer?'もうすこし おおきい かずだよ':'もうすこし ちいさい かずだよ');
          else if(kind==='kanji')msg(tier<=1||!canRead?'せんの かたちを くらべよう':'「きく」で よみかたを きいてみよう');
          else if(d===0)msg(kind==='abc'?'おてほんと かたちを くらべよう':'いちばん ひだりの もじを みよう');
          else msg(canRead?'「きく」で おとを たしかめよう':'えや もじを もういちど みよう');
        }
      });
    };
    if(kind==='keisan'){
      const {left,right,op,n,opts}=arithmetic(tier,d,r);
      task.answerCount=n;
      const inverse=op===2?n+' ÷ '+right+' ＝ '+left:op===1?n+' ＋ '+right+' ＝ '+left:n+' − '+right+' ＝ '+left;
      task.card=FieldBook.postcard(kind,left+[' ＋ ',' − ',' × '][op]+right+' ＝ '+n,inverse,null,{left,right,op,n});
      const dots=tier<=1?'<div class="count-dots" aria-hidden="true">'+('●'.repeat(left))+' <span>'+('●'.repeat(right))+'</span></div>':'';
      choose('こたえは いくつ？',dots+left+' '+['＋','−','×'][op]+' '+right+' ＝ ？',[...opts],n,dots?'yayDots':['yayAdd','yaySub','yayMul'][op]);
      if(!dots)Playroom.btn(box,'えで かぞえる',()=>{usedHelp=true;Garden.math(left,right,op)}).className='garden-help';
      addHints(dots?ModeCoach.hints('dots'):Coach.hints({a:left,b:right,m:['add','sub','mul'][op]}));
      return;
    }
    if(kind==='ear'){
      const soundSpec=soundLevel(task.tier,task.d);
      if(offer&&short===null)short=!state.todayLevel.ear;
      if(auto&&d===1&&!state.todayLevel.ear)soundSpec.pool=[0,4,7];
      const {pool,length:size,copy}=short?{...soundSpec,length:2}:v<0?{...soundSpec,copy:true}:v>0?{...soundSpec,length:grade===3&&d===2&&!state.todayLevel.ear?3:soundSpec.length+1,copy:false}:soundSpec;
      let split=v<0;
      const seq=Array.from({length:size},()=>pool[r(pool.length)]);let n=0;
      box.classList.add('trail-ear');
      box.innerHTML='<h2></h2><div class="echo-road"><canvas class="echo-owl" aria-hidden="true"></canvas><div class="echo-slots"></div></div><div class="pitch-tools">'+make('listen',earAudio()?'♪ きく':'▷ めで まねる','class="travel-go"')+make('part','１おんずつ')+make('tips','★ きくコツ','class="trail-coach"')+make('aid','おてほん')+'</div>'+Atelier.keyboard(pool,false,'data-tone');
      const owl=PlayMotion.owl(box.querySelector('.echo-owl'));
      const buttons=[...box.querySelectorAll('[data-tone]')];
      const key=k=>buttons.find(b=>+b.dataset.tone===k);
      const label=k=>key(k).dataset.syllable;
      // Strategy hints never expose the sequence. The model remains an explicit choice.
      const tips=find('[data-j=tips]');
      let demonstrated=false;
      function setTips(){
        const group=copy?'follow':size===1?'oneTone':n?'continueTone':'melody';
        const clues=ModeCoach.hints(group);
        if(copy&&size===1)clues[1]=ModeCoach.hints('oneTone')[0];
        tips.textContent=earAudio()?'★ きくコツ':'★ ヒント';
        Coach.buttonStep(tips,clues,onHint);
      }
      setTips();
      if(offer){
        const two=Playroom.btn(box.querySelector('.pitch-tools'),short?'３おん に チャレンジ':'２おん から',()=>start(i,0,!short));
        two.className='garden-help';
      }
      const part=find('[data-j=part]'),listen=find('[data-j=listen]');
      function slots(mood=1){
        box.querySelector('h2').textContent=!earAudio()?'めで まねよう':split||copy?'ひかった けんばんを おそう':size===1?'おなじ おとを おそう':'きこえた じゅんに おそう';
        if(mood===1)owl.wait();
        box.querySelector('.echo-slots').innerHTML=seq.map((k,j)=>'<b class="'+(j<n?'ok':j===n?'now':'')+'">'+(j<n?'✓ '+label(k):j+1)+'</b>').join('');
        find('.trail-task-name').textContent='おとあて　'+size+'おんの もんだい'+(split?' ／ いまは １おんずつ':'');
        part.hidden=size===1;
        part.textContent=split?'まとめて':'１おんずつ';
        part.setAttribute('aria-pressed',String(split));
      }
      slots(0);
      const keysOn=()=>{
        const other=pool[(pool.indexOf(seq[n])+1)%pool.length];
        buttons.forEach(b=>{b.disabled=split&&![other,seq[n]].includes(+b.dataset.tone);
          b.classList.toggle('pair-choice',split&&!b.disabled);
          b.classList.toggle('sung',(split||copy&&size===1)&&b===key(seq[n]));});
      };
      function reveal(){
        demonstrated=true;tips.disabled=false;react('idea');keysOn();
        key(seq[n]).classList.add('sung');
        msg((split?[seq[n]]:seq.slice(n)).map(label).join(' → '));
      }
      buttons.forEach(b=>b.disabled=true);
      find('[data-j=aid]').onclick=()=>{stop();reveal()};
      async function play(miss){
        if(finished||n>=size)return;
        stop();react('listen');tips.disabled=true;const token=serial;
        slots(0);
        buttons.forEach(b=>{b.disabled=true;b.classList.remove('sung','pair-choice')});
        if(!earAudio())return reveal();
        const notes=miss!=null?[miss,seq[n]]:split?[seq[n]]:seq.slice(n);
        try{
          const c=ac();await c.resume();if(token!==serial)return;
          if(c.state!=='running')return reveal();
          sound=c.createGain();sound.connect(Feel.output(c));
          const startAt=c.currentTime+.05;
          trailOwl=owl;owl.sing(c,startAt,.63,notes.length);
          notes.forEach((k,j)=>{
            Atelier.instrument(c,sound,k,'keys',startAt+.63*j);
            if(split||copy||miss!=null){
              setTimeout(()=>{if(token===serial)key(k).classList.add('sung')},50+j*630);
              if(notes.length>1)setTimeout(()=>{if(token===serial)key(k).classList.remove('sung')},565+j*630);
            }
          });
          msg(miss!=null?'きみの おと → おてほん　くらべよう':'よく きいてね');
          setTimeout(()=>{
            if(token!==serial)return;
            tips.disabled=false;keysOn();slots();
            msg(split?(n+1)+'つめ　'+label(seq[n])+' を おそう':copy?notes.slice(miss!=null?1:0).map(label).join(' → '):n?(n+1)+'つめから おそう':size+'つの おとを おそう');
          },notes.length*630+60);
        }catch(_){if(token===serial)reveal()}
      }
      listen.onclick=()=>play();
      const assist=on=>{
        split=on;if(on)usedHelp=true;
        const button=find('[data-pace=trip-ear]');
        if(v<=0&&button){PlayLevel.sync('trip-ear',on?-1:0);button.textContent=on?'やさしく':'むずかしさ'}
        slots();play()
      };
      part.onclick=()=>assist(!split);
      PlayLevel.on('trip-ear',amount=>{
        if(amount>0||v>0)return start(i,amount);
        assist(amount<0);
      });
      if(split)assist(true);
      buttons.forEach(b=>b.onclick=()=>{
        const k=+b.dataset.tone;lastMove=label(k);
        RushStudio.stop();
        if(k!==seq[n]){retried=true;react('think');play(k);return;}
        b.classList.remove('sung');
        n++;slots(n===size?2:1);
        if(n===size){
          if(size>=2&&!copy)task.challenge={kind:'ear',ready:!demonstrated&&!split&&!retried&&!usedHelp};
          box.querySelectorAll('button').forEach(x=>x.disabled=true);
          task.card=FieldBook.postcard(kind,seq.map(label).join(' → '),seq.map(k=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][k%12]).join(' → '));
          rememberCard('♪ '+seq.map(label).join(''));win(demonstrated?'yayCopy':praiseFor(size>1?'yayEcho':copy?'yayCopy':'yayEar'));return;
        }
        setTips();
        if(!earAudio()){reveal();return}
        if(split){play();return;}
        react('idea');msg(seq.slice(0,n).map(label).join(' → ')+'　つぎは？');
      });return;
    }
    if(kind==='mix'){
      const mission=paintLevel(tier,d);
      mission.offer=offer;
      mission.gentle=offer&&!state.todayLevel.mix;
      if(auto&&!state.todayLevel.mix&&d<2)mission.pass=[75,82][d];
      mission.index=r(tier===0?3:Atelier.kit.recipes[mission.level].length);
      const body=find('.journey-body');
      body.className='atelier journey-studio';
      box.remove();find('.trail-note').remove();
      const host=document.createElement('div');host.className='trip-paint';body.append(host);
      Atelier.journeyMix(host,{...mission,seed,onPaint:color=>{lastMove=color},
        react(mood){
          if(mood==='idea')usedHelp=true;
          if(mood==='think')retried=true;
          react(mood);
        },
        win(pct,color){task.card=FieldBook.postcard(kind,'つくった いろ',pct+'％ にているよ',color);rememberCard(color);if(d>0)task.challenge={kind:'mix',ready:pct>=85&&!usedHelp};return win(pct===100?'yayExact':praiseFor('yayMix'),pct+'%！',true);}
      });return;
    }
    const cards=spell(task,d,tier,v,r,grade<0&&!v?state.road[at]:'');
    let {correct,cue,ask,say,choices}=cards;
    const silentWord=!canRead&&d>0&&(kind==='hiragana'||kind==='katakana');
    if(silentWord)ask=kind==='katakana'?'ひらがなを カタカナに しよう':'カタカナを ひらがなに しよう';
    if(!canRead&&d===2&&kind==='abc')ask='えを みて はじめの もじを えらぼう';
    if(v<0){ask='おなじ もじは？';cue=correct;}
    let praise,clues;
    if(kind==='kanji'){
      const match=tier<=1;
      praise=match?'yayShape':'yayRead';
      clues=ModeCoach.hints(match?'shape':'kanjiRead');
    }else if(kind==='abc'){
      praise=['yayAbc','yayUpper','yayInitial'][d];
      clues=ModeCoach.hints(['abcMatch','upper','initial'][d]);
    }else{
      const script=kind==='hiragana'?'hira':'kata';
      praise=kind==='hiragana'?'yayHira':'yayKata';
      clues=d===0?ModeCoach.hints(script):[
        ...ModeCoach.hints(d===1?'firstSound':'secondSound'),...ModeCoach.hints(script+'Sound')
      ];
      if(v<0)clues=Coach.lines('detail');
    }
    choose(ask,cue,choices,correct,praise,say,kind==='abc'?'en-US':'ja-JP');
    if(kind==='hiragana'||kind==='katakana'){
      const cueBox=box.querySelector('.trail-cue');
      // Pair the missing sound with the same column in the other script.
      // Even a device with speechSynthesis may have no offline voice.
      if(d>0&&v>=0){
        const pos=cue.indexOf('□'),tiles=document.createElement('span');
        tiles.className='sound-tiles';
        const cells=[...cue].map(ch=>{
          const tile=document.createElement('span');tile.textContent=ch;
          if(ch==='□')tile.className='sound-gap';
          tiles.append(tile);return tile;
        });
        cueBox.replaceChildren(tiles);
        Garden.word(cueBox,say,silentWord?1:d);
        const opposite=kind==='katakana'?say:[...say].map(c=>String.fromCharCode(c.charCodeAt(0)+96)).join('');
        const revealWord=()=>{
          usedHelp=true;
          cells.forEach((tile,i)=>{
            const small=document.createElement('b');small.textContent=opposite[i];tile.prepend(small);
          });
          box.querySelector('h2').textContent=kind==='katakana'?'ひらがなを カタカナに しよう':'カタカナを ひらがなに しよう';
          react('idea');
        };
        if(silentWord&&!cueBox.querySelector('.garden-word'))revealWord();
        else{
          if(silentWord)box.querySelector('h2').textContent='えを みて □に はいる もじを えらぼう';
          silentHelp=()=>{if(hint.isConnected){hint.remove();revealWord()}};
          const hint=Playroom.btn(box,'ことばの ヒント',silentHelp);
          hint.className='garden-help';
        }
        clues=[{text:'□は '+(pos+1)+'もじめ。おなじ おとの もじを さがそう'},...(silentWord?[]:clues)];
      }else Garden.word(cueBox,say,d);
    }
    if(d===2&&kind==='abc')clues=[{text:'さいしょの もじは '+say[0].toLowerCase()+'。おおもじは どれかな？'},...(canRead?clues:[])];
    if(kind==='kanji'&&tier<=1&&canRead){
      const m=KANJI_MEANINGS[correct];
      const sample=kanjiSample(correct,m).sentence;
      Playroom.btn(box,'♪ '+m.symbol+' '+sample,()=>RushStudio.say(sample,'ja-JP',.8,{unavailable:unreadable})).className='garden-help read-sample';
    }
    if(kind==='kanji'&&d===2){
      const symbol=KANJI_MEANINGS[correct].symbol;
      const showPic=Playroom.btn(box,'えの ヒント',()=>{showPic.textContent=symbol;usedHelp=true});
      showPic.className='garden-help';
    }
    if(kind==='abc'){
      const pic=Playroom.wordPic(correct.charCodeAt(0)-65);
      box.querySelector('.trail-cue').prepend(pic);
    }
    addHints(clues);
  }
  function win(praise,detail='',hold=false){
    if(finished)return;finished=true;stop();
    if(grade>=0&&calendar()!==date){map();return;}
    if(!badSave)read();
    if(task.challenge)state.high[task.challenge.kind]=task.challenge.ready;
    const marks=completed(),first=!marks[at];marks[at]=true;
    if(grade<0){delete state.moves[at];state.later=state.later.filter(id=>id!==at)}
    save();
    const full=marks.every(Boolean),chapter=marks.slice(page*10,page*10+10).every(Boolean);
    const next=grade<0?progress(marks,state.later).next:marks.findIndex(v=>!v);
    find('[data-j=later]')?.remove();find('[data-pace]')?.remove();
    if(grade<0)find('.trail-total').textContent='👣 '+count()+' / '+length();
    const title=full?(grade<0?'大冒険 かんせい！':'きょうの 10もん クリア！'):chapter?'第 '+(page+1)+' 章 クリア！':'ステージ '+(at+1)+' クリア！';
    const gift=grade<0&&first&&chapter&&!badSave?page:null;
    const prize=first&&chapter&&!badSave&&PLAY_STARS.earn('journey',grade<0?'island-'+page:date+'-'+grade,5);
    react('joy');if(gift==null)sfx('yay');
    const scene=task.land,stones=task.answerCount;
    const showResult=()=>{
      if(grade<0){
        if(first&&next>=0)page=Math.floor(next/10);
        map({first,title:detail+' '+title,prize,gift});
      }
      else screen.innerHTML=nav(false)+`<div class="journey-body"><section class="journey-win">
        ${hero()}<h1>${detail} ${title}</h1>
        <p>${badSave?'きろくを ほぞんできませんでした':prize?'★ ５こ ゲット！':'👣 '+count()+' / '+length()}</p>
        <div>${(at===2||at===5)&&!chapter?make('home','🍵 やすむ')+make('map','えらぶ'):make('map','地図をみる')}${next<0?'':make('resume','つぎへ →','class="travel-go"')}</div></section></div>`;
      if(grade>=0){
        TravelArt.react(find('.journey-win .trip-hero'),'joy');
        if((at===2||at===5)&&!chapter){
          const deck=document.createElement('div');deck.className='sun-steps';
          deck.innerHTML='<i></i><i></i><i></i><strong>'+(at===2?'☀ おひる':'☀ ゆうがた')+'の みちへ</strong>';
          const peek=document.createElement('div');
          peek.className='peek157';peek.innerHTML=icon(route[next].kind)+'<b>つぎは '+titles[kinds.indexOf(route[next].kind)]+'</b>';
          const card=find('.journey-win');card.classList.add('break157');card.querySelector('p').after(peek);
          deck.querySelector('strong').textContent=next<3?'あさの みちへ':next<6?'☀ おひるの みちへ':'☀ ゆうがたの みちへ';
          find('.journey-win h1').before(deck);
        }
      }
      if(task.card){
        if(grade<0){
          if(gift==null)FieldBook.draw(find('.trip-prize'),task.card)
        }else{
          const strip=document.createElement('div');strip.className='trail-proof';
          find('.journey-win p').after(strip);FieldBook.draw(strip,task.card)
        }
      }
      if(grade>=0)FieldBook.stamp(find('.journey-win'),at,marks,grade===3?'':grades[grade]);
      // Map navigation cancels old audio. Start the cheer after it, even on treasure stages.
      if(!hold)ModeCoach.praise(praise);
      if(!hold&&gift==null&&!task.card&&!reduced())Garden.reward(screen,scene,stones);
      if(!PREF.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches)CONF.burst(innerWidth*.22,innerHeight*.3,16);
    };
    // The mixer stays open for the score. Celebrate immediately and only once.
    if(hold){ModeCoach.praise(praise);return showResult;}
    showResult();
  }
  screen.addEventListener('click',e=>{
    const b=e.target.closest('[data-j]');if(!b||b.disabled)return;
    const a=b.dataset.j;
    switch(a){
      case 'home':show('home');return;
      case 'hero':picker();break;
      case 'layout157':flat157=!flat157;map();break;
      case 'map':map();break;
      case 'later':postpone();break;
      case 'flags':openFlags();break;
      case 'album':album();break;
      case 'souvenir':album(Number(b.dataset.chapter));break;
      case 'daily':grade=3;page=0;map();break;
      case 'trip':grade=-1;page=Math.max(0,Math.floor(progress(state.trip,state.later).next/10));map();break;
      case 'grade':grade=+b.dataset.grade;page=0;map();break;
      case 'back':page=Math.max(0,page-1);map();break;
      case 'forward':page=Math.min(99,page+1);map();break;
      case 'start':start(+b.dataset.task);break;
      case 'mover':
      case 'resume':{
        const {next,frontier}=progress(state.trip,state.later);
        if(grade<0&&frontier<0&&next>=0){openFlags();break;}
        const dest=Math.max(0,grade<0?next:completed().findIndex(v=>!v));
        page=Math.floor(dest/10);route=plan(date,grade,page);start(dest%10);break;
      }
    }
  });
  root.Journey={wardrobe,scarf:()=>accessories().color,picker,showNames,enter:openJourney,leave:stop};
})(typeof window==='undefined'?globalThis:window);
// A child's temporary choice is separate from the saved family settings.
if(typeof window!=="undefined")window.PlayLevel=(()=>{
  const values=Object.create(null),changes=Object.create(null);
  let activeSheet=null;
  const options=['ちょっと やさしく','いつもどおり','もっと むずかしく'];
  const trace=['おおきめに なぞれる。もじあわせは ゆっくり','いつもの はばと はやさ','ほそく なぞる。もじあわせは はやめ'];
  const paint=['おなじ おさらで、もくひょうを 10ポイント さげる（60%まで）','おだいの もくひょう','いまの いろを もっと そっくりに'];
  const copy={
    abc:trace,hiragana:trace,katakana:trace,kanji:trace,
    ear:['けんばんが ひかる おてほんつき','コースの とおり','おてほんの ひかりなし。はやめに きく'],
    mix:paint, 'trip-mix':paint,
    keisan:['えの ヒントつきで ２たく','えらんだ コースの とおり','こたえの こうほが ふえる'],
    calc:['５までの たしざん','いろいろな けいさん','おおきな かずの けいさん'],
    kazu:['１〜５の ブロックで つくる','いろいろな もんだい','４この ブロックで ぴったり'],
    koro:['ボールを ゆっくり うごかす','いつもの はやさ','ボールを はやく うごかす'],
    piano:['ゆっくり。リズムに ゆとりを もたせる','きょくの はやさ','テンポを あげて リズムも ぴったりに'],
    spark:['てがかりつき。花は １本ゆびでも OK','じぶんで ためす','もうひとつ くふうして みよう'],
    rush:['やさしい あそびを あつめる','ぜんぶの あそび','てごたえの ある あそびを あつめる'],
    'trip-ear':['１おんずつ。ひかる ２けん で れんしゅう','この ステージの おと','おとを ひとつ ふやす'],
    'trip-keisan':['ちいさな かずで ２たく','この ステージの けいさん','おおきな かずにも ちょうせん'],
    letters:['おてほんを みて ２たく','この ステージの もじ','おてほんを へらして ５たく']
  };
  const value=id=>values[id]||0;
  const label=id=>['やさしく','むずかしさ','むずかしく'][value(id)+1];
  const button=id=>'<button type="button" class="pace-button" data-pace="'+id+'" aria-label="むずかしさを えらぶ">'+label(id)+'</button>';
  function open(id){
    const travel=id.startsWith('trip-'),items=copy[id]||copy.letters;
    const dialog=document.createElement('dialog');dialog.className='pace-sheet';
    dialog.setAttribute('aria-label','むずかしさを えらぶ');
    const note=id==='trip-ear'?'ひとつずつ なら、つづきから できるよ':id==='kazu'||id==='calc'?'つぎの「もんだい」から かわるよ':id==='rush'?'つぎの あそびから かわるよ':travel&&id!=='trip-mix'?'この １もんを えらびなおすよ':id==='mix'||id==='trip-mix'?'まぜた いろは そのままだよ':id==='keisan'?'やさしく → この しきで ヒント。ほかは つぎから':id==='ear'?'つぎに おとを きくときに かわるよ':'あとから もどせるよ';
    dialog.innerHTML='<header>'+TravelArt.friend('think')+'<h2>どれで あそぶ？</h2><button class="pace-close">とじる</button></header>'+
      '<p>'+note+'</p>'+options.map((text,i)=>'<button data-step="'+(i-1)+'" aria-pressed="'+(i-1===value(id))+'"><i>'+['−','●','＋'][i]+'</i><span>'+text+'<small>'+items[i]+'</small></span></button>').join('');
    document.body.append(dialog);activeSheet=dialog;
    const opened=performance.now();
    dialog.onclose=()=>{dialog.remove();if(id==='piano'&&window.PIANO?.resumePace)PIANO.resumePace(performance.now()-opened);};
    dialog.querySelector('.pace-close').onclick=()=>dialog.close();
    dialog.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
      const v=Number(b.dataset.step);if(v!==value(id)&&id==='piano')dialog.onclose=()=>{dialog.remove();window.PIANO?.resumePace?.(0)};dialog.close();if(v===value(id))return;
      values[id]=v;
      document.querySelectorAll('[data-pace="'+id+'"]').forEach(el=>el.textContent=label(id));
      changes[id]?.(v);
    });
    dialog.showModal();dialog.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-pace]');if(b&&!b.disabled)open(b.dataset.pace);
  });
  // Use the original button actions, including their existing confirmation and disabled states.
  function tidy(id,bar){
    const letters=['hiragana','katakana','kanji','abc'].includes(id);
    if(!letters&&id!=='kazu'&&id!=='koro')return;
    const selector=letters?'[id$="-tab-game"],[id$="-tab-trace"],[id$="-prev"],.mode-help':
      id==='koro'?'#kr-reset,#kr-fresh,#kr-clear,.mode-help':'#kz-clear,#kz-pack,.mode-help';
    const items=Array.from(bar.querySelectorAll(selector));
    items.forEach(b=>b.classList.add('more-action'));
    bar.classList.add('tidy-tools');
    const more=document.createElement('button');
    more.className='more-tools';more.textContent=letters?'あそび ▾':'ほか ▾';bar.append(more);
    more.onclick=()=>{
      const dialog=document.createElement('dialog');dialog.className='pace-sheet more-sheet';activeSheet=dialog;
      dialog.innerHTML='<header>'+TravelArt.friend('idea')+'<h2>なにを する？</h2><button class="pace-close">とじる</button></header>';
      dialog.querySelector('button').onclick=()=>dialog.close();
      for(const b of items){
        if(b.classList.contains('hidden'))continue;
        const option=document.createElement('button');option.disabled=b.disabled;
        option.textContent=(b.classList.contains('sel')?'✓ ':'')+b.textContent;
        option.onclick=()=>{
          if(b.id==='kz-clear'){
            const {d,row,msg}=Fine.panel('ブロックを しまう？');
            msg.textContent='いまの かたちを かたづけるよ。ひとつ もどすで もどせるよ';
            Playroom.btn(row,'このまま あそぶ',()=>d.close());
            Playroom.btn(row,'しまう',()=>{d.close();b.dispatchEvent(new Event('confirmed-clear'))});
            dialog.close();return;
          }
          dialog.close();b.click();
        };
        dialog.append(option);
      }
      document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();
    };
  }
  function attach(id,bar){
    if(!bar||!copy[id]||['rush','mix','ear','spark'].includes(id)||bar.querySelector('[data-pace]'))return;
    tidy(id,bar);
    const anchor=bar.querySelector('.homebtn')||bar.firstElementChild;
    anchor?.insertAdjacentHTML('afterend',button(id));
  }
  return {value,button,attach,sync(id,n){values[id]=n;},paused:()=>!!activeSheet?.open,on(id,fn){changes[id]=fn;},reset(id){delete values[id];}};
})();
