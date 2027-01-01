/* あそびのくに — drawing and listening workshops. No network or microphone. */
(function (root) {
  'use strict';
  const names=['あか','きいろ','あお','しろ','くろ','おうど','べに','むらさき','あおみどり'];
  const bases=[[239,64,77],[255,218,43],[46,119,228],[255,255,255],[38,39,60]];
  const pigments=[...bases,[202,138,38],[204,35,116],[103,57,167],[0,163,139]];
  const cleanTray=()=>pigments.map(()=>0);
  const secondary=[[255,137,36],[60,177,98],[140,80,187]];
  const zero=()=>[0,0,0,0,0];
  const sum=a=>a.reduce((v,n)=>v+n,0);
  // Piecewise triangular RYB palette. Equal primaries give a warm neutral.
  // Split into neutral, a two-pigment secondary and the remaining pure pigment.
  function paint(c) {
    if (!sum(c))return bases[3];
    if(c.length>5){
      const core=c.slice(0,5), mass=sum(core), tones=paint(core);
      return tones.map((v,k)=>Math.round((v*mass+c.slice(5).reduce((n,m,i)=>n+m*pigments[5+i][k],0))/sum(c)));
    }
    const neutral=Math.min(...c.slice(0,3)), rest=c.slice(0,3).map(n=>n-neutral);
    const pair=rest[0]&&rest[1]?0:rest[1]&&rest[2]?1:2;
    const a=pair,b=(pair+1)%3, both=Math.min(rest[a],rest[b]);
    rest[a]-=both;rest[b]-=both;
    return [0,1,2].map(k=>Math.round((neutral*3*[126,91,79][k]+both*2*secondary[pair][k]+
      bases.reduce((v,p,i)=>v+p[k]*(i<3?rest[i]:c[i]),0))/sum(c)));
  }
  const hex=rgb=>'#'+rgb.map(x=>x.toString(16).padStart(2,'0')).join('');
  // Lift a screen pixel into the same RYB space as the game. Carry its
  // residual RGB so gradients and arbitrary colour-picker values stay intact.
  const wheel = [
    [bases[0],[1,0,0]], [secondary[0],[.5,.5,0]], [bases[1],[0,1,0]],
    [secondary[1],[0,.5,.5]], [bases[2],[0,0,1]], [secondary[2],[.5,0,.5]]
  ];
  function decompose(rgb) {
    const high=Math.max(...rgb), low=Math.min(...rgb), spread=high-low;
    if (spread<14 || high<=60) {
      const white=Math.max(0,((rgb[0]+rgb[1]+rgb[2])-137)/628);
      return [0,0,0,white,1-white];
    }
    const normalized=rgb.map(v=>(v-low)/spread);
    let distance=Infinity,weights;
    wheel.forEach(([start,w],i)=>{
      const [end,w2]=wheel[(i+1)%6];
      const vector=end.map((v,k)=>v-start[k]);
      const t=Math.min(1,Math.max(0,vector.reduce((n,v,k)=>n+(rgb[k]-start[k])*v,0)/vector.reduce((n,v)=>n+v*v,0)));
      const err=vector.reduce((n,v,k)=>n+(rgb[k]-start[k]-t*v)**2,0);
      if(err<distance){distance=err;weights=w.map((v,k)=>v+t*(w2[k]-v));}
    });
    // Pure RGB primaries from the system picker are also common on iPad.
    if(spread>=210){
      const [r,g,b]=normalized;
      if(r===1 && g<.08 && b<.08)weights=[1,0,0];
      if(g>.92 && r>.92 && b===0)weights=[0,1,0];
      if(b===1 && r<.08 && g<.08)weights=[0,0,1];
    }
    const chroma=distance<9?1:Math.min(1,spread/164);
    return [...weights.map(w=>w*chroma),(1-chroma)*low/255,(1-chroma)*(1-low/255)];
  }
  function blendPixels(samples) {
    const total=zero(),residual=[0,0,0];
    let mass=0;
    for(const [key,weight] of samples){
      const pixel=[key>>16,(key>>8)&255,key&255],c=decompose(pixel),base=paint(c);
      for(let j=0;j<5;j++)total[j]+=c[j]*weight;
      for(let j=0;j<3;j++)residual[j]+=(pixel[j]-base[j])*weight;
      mass+=weight;
    }
    if(!mass)return null;
    return paint(total).map((v,i)=>Math.max(0,Math.min(255,Math.round(v+residual[i]/mass))));
  }
  function score(c,target){
    const diff=paint(c).map((n,i)=>n-paint(target)[i]);
    return sum(c)?Math.max(0,100-Math.ceil(Math.hypot(...diff)/2.85)):0;
  }
  const recipes=[
    [['みかん',1,1],['わかば',0,1,1],['ぶどう',1,0,1],['たんぽぽ',1,3],['うみ',0,1,3],['すみれ',2,0,3]],
    [['さくら',1,0,0,3],['うすぞら',0,0,1,3],['メロンソーダ',0,1,1,2],['もも',2,1,0,2],['あじさい',1,0,2,3],['レモン',0,2,0,1],['さんご',3,1,0,1],['クリーム',1,3,0,4]],
    [['もりのおく',0,3,2,0,2],['よぞら',1,0,3,0,3],['ここあ',3,2,1,1,2],['ゆうやけ',4,2,1,1],['ふじいろ',2,0,3,4,1],['こけ',1,4,2,0,2],['うみのそこ',0,1,4,0,2],['あずき',4,1,1,1,3]],
    [['まっちゃ',1,8,4,3,2],['すなはま',3,6,1,8,1],['あさぎ',0,4,7,5,2],['やまぶき',3,11,0,2,1],
     ['すもも',7,1,5,2,3],['さびいろ',7,4,2,0,5],['あまぐも',2,2,4,7,6],['ラベンダー',5,1,6,9,1],
     ['ひすい',1,6,7,3,4],['こはく',6,9,2,1,2],['ゆうぐれ',8,3,4,6,2],['ふかい うみ',2,4,9,1,7]]
  ].map(row=>row.map(([name,...a])=>({name,c:zero().map((_,i)=>a[i]||0)})));
  // Named colours use the closest reproducible recipe in this game's palette.
  recipes.push([
    ['杜若色','かきつばたいろ',0,0,12,1,6,0,1,0,0],
    ['洒落柿','しゃれがき',1,4,0,5,0,0,2,0,0],
    ['紺藍','こんあい',2,0,7,0,7,0,1,0,0],
    ['秘色色','ひそくいろ',0,1,4,11,1,0,0,0,1],
    ['今様色','いまよういろ',0,3,0,1,1,0,10,0,0],
    ['青藤色','あおふじいろ',0,0,5,5,2,0,0,0,0],
    ['銀朱','ぎんしゅ',10,1,2,0,0,3,0,0,0],
    ['薄群青','うすぐんじょう',0,1,9,2,1,0,0,2,0],
    ['松葉色','まつばいろ',2,7,1,1,2,0,0,0,6],
    ['柑子色','こうじいろ',1,7,0,1,0,0,2,0,0],
    ['夏虫色','なつむしいろ',0,4,1,7,0,0,0,0,1],
    ['鶯色','うぐいすいろ',0,9,1,0,7,1,0,0,0],
    ['抹茶色','まっちゃいろ',0,7,2,4,0,4,0,0,0],
    ['藤色','ふじいろ',0,0,2,10,1,0,0,3,0],
    ['瓶覗','かめのぞき',0,0,2,11,0,0,0,0,5],
    ['花浅葱','はなあさぎ',1,1,7,0,0,0,0,0,6],
    ['蘇芳','すおう',9,1,0,0,7,0,0,0,0],
    ['蜂蜜色','はちみついろ',2,6,0,11,0,0,0,0,0],
    ['ゼニスブルー','',0,0,8,2,0,0,0,0,3],
    ['ヒヤシンス','',0,0,8,5,2,0,0,0,1],
    ['ウォーターグリーン','',0,1,1,12,3,0,0,0,3],
    ['アプリコット','',4,7,0,6,0,0,0,1,0],
    ['スカイグリーン','',0,3,3,12,0,1,0,0,0],
    ['サルビアブルー','',1,1,10,9,0,0,0,0,0],
    ['バーントアンバー','',1,1,1,0,8,6,0,0,0],
    ['コバルトグリーン','',0,5,3,1,0,0,0,0,10],
    ['ウルトラマリン','',1,0,9,0,6,0,0,5,0],
    ['ロータスピンク','',9,0,2,7,0,0,2,0,0],
    ['サフランイエロー','',3,11,0,5,0,2,0,0,0],
    ['シクラメンピンク','',1,0,1,4,0,0,15,0,0]
  ].map(([name,reading,...c])=>({name,reading,c})));
  const notes=['ド','ド♯','レ','レ♯','ミ','ファ','ファ♯','ソ','ソ♯','ラ','ラ♯','シ'];
  const tri=[0,4,7],penta=[0,2,4,7,9],white=[0,2,4,5,7,9,11],all=notes.map((_,i)=>i);
  const steps=[
    ['おとを まねっこ','ひかった おとを おしてみよう',tri,'copy'],
    ['たかい？ ひくい？','２つめの おとは どっち？',tri,'compare'],
    ['ド と ソ','２つの おとを ききわけよう',[0,7]],
    ['ド・ミ・ソ','まんなかに ミ が はいるよ',tri],
    ['５つの おと','レ と ラ も なかまいり',penta],
    ['７つの おと','しろい けんばん ぜんぶ',white],
    ['たかさが かわる','ひくくても たかくても おなじ なまえ',white,'range'],
    ['ねいろが かわる','ベルと ふえの おとが くるよ',white,'voice'],
    ['くろい けんばん','ド♯ と ファ♯ を みつけよう',[0,1,2,4,5,6,7,9,11]],
    ['１２の おと','くろい けんばんも ぜんぶ',all],
    ['おとの しりとり','２つの おとを じゅんばんに',tri,'echo',2],
    ['ちいさな うた','３つの おとを おぼえよう',penta,'echo',3],
    ['ほしの メロディー','４つの おとで ひとつの うた',white,'echo',4],
    ['半音のメロディー','黒鍵も使って ３音を再現',all,'echo',3],
    ['音色の聴き分け','ピアノ・ベル・ふえで ４音',all,'concert',4],
    ['コンサート','音域も音色も変わる ５音',all,'concert',5]
  ].map(([title,tip,keys,kind='single',length=1])=>({title,tip,keys,kind,length}));
  const frequency=n=>440*Math.pow(2,(n-9)/12);
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  function question(step,first) {
    const seq=[first];
    if(step.kind==='compare')seq.push(pick(step.keys.filter(n=>n!==first)));
    else while(seq.length<step.length)seq.push(pick(step.keys));
    if(step.keys===all&&step.length>1&&seq.every(n=>white.includes(n)))seq[1]=pick([1,3,6,8,10]);
    const shift=step.kind==='range'?pick([-12,12]):step.kind==='concert'&&step.length===5?pick([-12,0,12]):0;
    return {seq,shift,voice:step.kind==='concert'?pick(['keys','bell','flute']):step.kind==='voice'?pick(['bell','flute']):'keys',
      answers:step.kind==='compare'?[seq[1]>seq[0]?1:0]:seq.slice()};
  }
  if(typeof module!=='undefined' && module.exports){
    module.exports={blendPixels,bases,secondary,recipes,paint,score,frequency,question,steps};return;
  }
  const mixRoot=document.querySelector('#scr-mix'),earRoot=document.querySelector('#scr-ear');
  const get=(el,sel)=>el.querySelector(sel);
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback;}catch(_){return fallback;}};
  function store(key,value){
    try{localStorage.setItem(key,JSON.stringify(value));return true;}
    catch(_){const el=get(document,'.atelier.active .notice');if(el)el.textContent='きろくを ほぞんできません。あきようりょうを みてね';return false;}
  }
  const action=(id,text,cls='')=>`<button class="${cls}" data-act="${id}">${text}</button>`;
  const home=`<button class="homebtn" data-act="home" aria-label="ホームへ">⌂ ホーム</button>`;
  function header(title,controls){
    return `<div class="topbar">${home}<span class="shared-star-balance">★ ${(Number(read("asobi-world-v1",{}).stars)||0)}</span><span class="ttl">${title}</span>${controls}</div><div class="notice" role="status"></div>`;
  }
  const face=`<ellipse cx="-16" cy="3" rx="4" ry="6" fill="#263556"/><ellipse cx="16" cy="3" rx="4" ry="6" fill="#263556"/><path d="M-6 10q6 8 12 0" fill="none" stroke="#263556" stroke-width="3" stroke-linecap="round"/>`;
  function drop(x,y,k,c){
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-60C-10-36-42-26-42 0a42 42 0 0 0 84 0C42-26 12-38 0-60" fill="${c}" stroke="white" stroke-width="5"/><ellipse cx="-18" cy="-16" rx="9" ry="5" transform="rotate(-36 -18 -16)" fill="#fff" opacity=".66"/>${face}</g>`;
  }
  const owl=`<g stroke="#fff" stroke-width="4"><path d="M-48 2Q-58-42-48-58L-20-40Q0-46 20-40L48-58Q55-42 48 0C58 76-58 76-48 2" fill="#9288ee"/><ellipse cy="19" rx="33" ry="29" fill="#e6dcff"/><circle cx="-19" cy="-9" r="19" fill="#fff"/><circle cx="19" cy="-9" r="19" fill="#fff"/><path d="M-8 4L0 14 8 4 0-1Z" fill="#ffad3e" stroke="none"/></g><g class="ear-eyes" fill="#2b275a"><circle cx="-18" cy="-9" r="8"/><circle cx="18" cy="-9" r="8"/><path d="M-17-11h1m35 0h1" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g><path d="M-22 49h9m26 0h9" stroke="#ffbd56" stroke-width="9" stroke-linecap="round"/>`;
  const svg=(inside,box='0 0 220 120')=>`<svg viewBox="${box}" aria-hidden="true">${inside}</svg>`;
  get(document,'.home-card[data-go=mix] .big').insertAdjacentHTML('beforeend',svg(drop(50,68,.73,'#fb6b7a')+drop(170,68,.74,'#66bbff')+drop(110,71,1,'#ffda55')));
  get(document,'.home-card[data-go=ear] .big').insertAdjacentHTML('beforeend',svg(`<g fill="#ffdf84" font-size="42"><text x="14" y="51">♫</text><text x="164" y="84">♪</text></g><g transform="translate(110 64) scale(.93)">${owl}</g>`));
  // Colour studio
  const INK='asobi-mix-book-v1',MIX='asobi-mix-results-v1',EAR='asobi-ear-v1';
  let swatches=read(INK,[]);
  if(!Array.isArray(swatches))swatches=[];
  swatches=swatches.filter(c=>/^#[0-9a-f]{6}$/i.test(c)).slice(0,12);
  const pinKey='asobi-color-pin-v1',recipeKey='asobi-my-mixes-v1',validHex=c=>/^#[a-f0-9]{6}$/i.test(c);
  let pins=read(pinKey,[]);pins=Array.isArray(pins)?pins.filter(validHex).slice(0,6):[];
  function keepSwatch(color,counts,shade){
    if(!validHex(color)||!Array.isArray(counts)||counts.length!==pigments.length||!counts.every(x=>x>=0&&Number.isInteger(x*4))||!sum(counts)||sum(counts)>24)return false;
    const raw=read(recipeKey,{}),formulas=raw&&typeof raw==='object'?{...raw}:{};
    if(color===hex(paint(counts)))formulas[color]=counts.slice();
    else if(shade==='うすく'||shade==='こく')formulas[color]={mix:counts.slice(),shade};
    else return false;
    const next=[color,...swatches.filter(c=>c!==color)].slice(0,12);
    const book=Object.fromEntries([...next,...pins].filter(c=>validHex(c)&&formulas[c]).map(c=>[c,formulas[c]]));
    // Restore the last recipe set if the second write exceeds the device quota.
    let original;
    try{original=localStorage.getItem(recipeKey)}catch{return false}
    if(!store(recipeKey,book))return false;
    if(!store(INK,next)){
      try{if(original===null)localStorage.removeItem(recipeKey);else localStorage.setItem(recipeKey,original)}catch{}
      return false
    }
    swatches=next;return true
  }
  function createMixer(mixRoot,mission=null){
    const pathKey='asobi-mix-path-v1';
    const chosen=read(pathKey,null);
    const recent=Array.isArray(chosen)&&Number.isInteger(chosen[0])&&Number.isInteger(chosen[1])&&
      (recipes[chosen[0]]?.[chosen[1]]||chosen[0]===5&&chosen[1]===0);
    let level=recent?chosen[0]:0,index=recent?chosen[1]:0,history=[],counts=cleanTray(),solved=false,advance;
    const prefix=mission?'trip-':'';
    const target=()=>recipes[level]?.[index];
    const mixFind=s=>get(mixRoot,s);
    let lastColor=null,requested=null,bowl=null,revealed=null,beforeUndo=null,previous=null,lastAttempt=null,gentle=false,revision=0;
    const levels=['はじめて','やさしい','むずかしい','めいじん','いろずかん','じゆう'];
    const needsPair=()=>mission?!!mission.pair:level===0;
    const pace=mission?'trip-mix':'mix';
    const goalScore=()=>{
      if(gentle)return 85;
      const normal=mission?.pass??[index<3?75:82,90,94,98,95][level];
      return Math.max(60,Math.min(100,normal+PlayLevel.value(pace)*10));
    };
    const trayKey=()=>trayPrefix+(mission?.seed||'solo-'+level+'-'+index);
    let ratios=[],trail=[],comparison=[];
    function rememberStep(action){
      if(!lastAttempt)return;
      if(trail.length>=96){trail.shift();trail[0]={c:trail[0].c,action:-3}}
      trail.push({action,c:counts.slice()});
    }
    function saveDish(){
      if(!bowl)return;
      if(!solved&&sum(counts)){
        if(!store(trayKey(),{counts,history,ratios,ratio:bowl.ratio(),previous,lastAttempt,revision,revealed,trail,comparison}))
          mixFind('.mix-msg').textContent='おさらを ほぞん できなかったよ';
      }else try{localStorage.removeItem(trayKey());}catch(_){}
    }
    function loadDish(){
      const saved=read(trayKey(),null);
      const valid=c=>Array.isArray(c)&&c.length===pigments.length&&c.every(n=>Number.isFinite(n)&&n>=0&&Number.isInteger(n*4))&&sum(c)<=24;
      const fraction=v=>Number.isFinite(v)&&v>=0&&v<=1;
      if(!saved||!valid(saved.counts)||!fraction(saved.ratio)||!Array.isArray(saved.history)||saved.history.length>24||
        !saved.history.every(valid)||!Array.isArray(saved.ratios)||saved.ratios.length!==saved.history.length||!saved.ratios.every(fraction))return;
      counts=saved.counts;history=saved.history;ratios=saved.ratios;
      bowl.restore(counts,pigments,paint(counts),saved.ratio);
      const attempt=t=>t&&valid(t.counts)&&target()?{counts:t.counts,color:hex(paint(t.counts)),pct:score(t.counts,target().c),version:t.version}:null;
      previous=attempt(saved.previous);lastAttempt=attempt(saved.lastAttempt);
      const steps=a=>Array.isArray(a)&&a.length<=96&&a.every(x=>valid(x?.c)&&Number.isInteger(x.action)&&x.action>=-3&&x.action<pigments.length)?a:[];
      trail=steps(saved.trail);comparison=steps(saved.comparison);
      revision=Number.isSafeInteger(saved.revision)?saved.revision:0;
      if(lastAttempt&&lastAttempt.version===revision&&saved.revealed!=null)revealed=lastAttempt.pct;
    }
    function remember(){
      revision++;
      if(history.length>=24){history.shift();ratios.shift();}
      history.push(counts.slice());ratios.push(bowl.ratio());
    }
    function adjustPaint(){
      PlayLevel.on(pace,()=>{
        gentle=false;
        const support=mixFind('[data-act=gentle]');if(support)support.textContent='85% から';
        if(solved||!target())return;
        mixFind(mission?'.mix-goal':'.swatch-label strong').textContent=goalScore()+(mission?'% いじょう':'% いじょうで クリア');
        updatePaint('もくひょうは '+goalScore()+'%！');
      });
    }
    let cancelDip=null;
    function setupDip(){
      const inks=mixFind('.paints'),pot=mixFind('.mix-pot'),dish=mixFind('.mix-dish');
      const hint=pot.querySelector('span');
      if(hint){
        hint.classList.add('dip167');hint.innerHTML='<b aria-hidden="true"><i></i><i></i><i></i></b>したの えのぐを はこぼう'
      }
      // A fingertip can audition one extra drop. Keep the recognisable brush and
      // dish. This trial never calls the paint engine, mission or save handlers.
      cancelDip=Feel.carry(inks,'button[data-pigment]',b=>{
        if(solved||sum(counts)>23||!pot.isConnected||pot.classList.contains('stirring'))return null;
        const id=Number(b.dataset.pigment),next=counts.slice(),hasInk=sum(counts)>0;
        next[id]++;
        const bounds=pot.getBoundingClientRect(),old=counts.join(',');
        const peek=document.createElement('div'),pip=document.createElement('div');
        peek.className='dip164';peek.setAttribute('aria-hidden','true');
        peek.innerHTML='<small>１てき たすと？</small><div>'+
          (hasInk?'<i style="background:'+hex(paint(counts))+'"></i><b>＋</b>':'')+
          '<i class="pigment164" style="background:'+hex(pigments[id])+'"></i><b>→</b>'+
          '<i style="background:'+hex(paint(next))+'"></i></div><strong></strong>';
        const message=peek.lastElementChild;
        pip.className='pip164';pip.setAttribute('aria-hidden','true');pip.style.setProperty('--ink',hex(pigments[id]));
        dish.append(peek);mixRoot.append(pip);b.classList.add('pour164');Feel.playTouch('lift');
        const within=e=>e.clientX>=bounds.left&&e.clientX<=bounds.right&&e.clientY>=bounds.top&&e.clientY<=bounds.bottom;
        let inside;
        return {
          move(e){
            const next=within(e);
            if(inside!==next){
              inside=next;
              pot.classList.toggle('pouring164',next);peek.classList.toggle('drop164',next);
              message.textContent=next?'はなすと ＋１':'おさらに はこぼう';
              if(next)Feel.playTouch('tick')
            }
            const x=clamp(e.clientX,30,innerWidth-30),y=clamp(e.clientY-51,30,innerHeight-30);
            pip.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
          },
          stop(e){
            pip.remove();peek.remove();pot.classList.remove('pouring164');b.classList.remove('pour164');
            if(e&&within(e)&&old===counts.join(',')&&b.isConnected&&!b.disabled&&!solved)b.click();
            else if(e)Feel.playTouch('back')
          }
        }
      })
    }
    function newPaint(l=level,i=0){
      cancelDip?.();bowl?.release();RushStudio.stop();
      if(!mission)store(pathKey,[l,i]);
      trail=[];comparison=[];
      previous=lastAttempt=null;gentle=!!mission?.gentle;beforeUndo=null;level=l;index=i;history=[];counts=cleanTray();solved=false;revealed=null;
      const t=target(),goal=t?hex(paint(t.c)):'#fff',best=t?Number(read(MIX,{})[t.name])||0:0;
      mixRoot.innerHTML=(mission?'':header('いろまぜ',(t?PlayLevel.button('mix'):'')+action('targets','おだい')+action('book','いろちょう')))+
        `<div class="art-play">
        <div class="mix-sample">
          <div class="paint-chip" style="background:${goal}">${t?'':svg(drop(110,67,.9,'#f8b447'))}</div>
          <div class="swatch-label">
            <strong>${t?mission?'この いろを つくろう':goalScore()+'% いじょうで クリア':'じゆうに まぜよう'}</strong>
            <b>${t?t.name:'すきな いろ'}${t?.reading?'<small>'+t.reading+'</small>':''}</b>
            <small>${t?goal.toUpperCase()+'　<span class="mix-best">ベスト '+(best?best+'%':'—')+'</span>':'いろを のこせるよ'}</small>
          </div>
          <div class="mix-options">
          ${mission?.offer?'<button class="garden-help" data-act="gentle">'+(gentle?'94% に チャレンジ':'85% から')+'</button>':''}
          ${mission?'<strong class="mix-goal">'+goalScore()+'% いじょう</strong>':`
          <select aria-label="おだいの 種類">${levels.map((n,k)=>`<option value="${k}" ${level===k?'selected':''}>${n}</option>`).join('')}</select>
          ${action('shuffle','↻ おまかせ')}${t?'':action('experiment','◒ いろを ためす')}
          `}
          </div>
        </div>
        <div class="mix-stage">
          <div class="mix-dish">
            <button class="mix-pot" data-act="stir" aria-label="ゆびで まぜる。キーボードは スペースキー">
              <canvas></canvas><span>ここで くるくる</span><i class="stir-ring" hidden aria-hidden="true"><svg viewBox="0 0 66 66" fill="none" stroke-width="10"><circle cx="33" cy="33" r="27" stroke="#ddd9cb"/><circle class="stir-fill" cx="33" cy="33" r="27" stroke="#0b766c" transform="rotate(-90 33 33)" pathLength="100" stroke-dasharray="0 100"/></svg></i><div class="paint-compare" hidden></div><div class="recipe163" hidden aria-hidden="true"></div>
              <svg class="paint-knife" viewBox="0 0 78 220" aria-hidden="true">
                <defs>
                <linearGradient id="${prefix}blade"><stop stop-color="#9ba7b3"/><stop offset=".41" stop-color="#eff4f7"/><stop offset=".48" stop-color="#fff"/><stop offset=".5" stop-color="#a3acb6"/><stop offset="1" stop-color="#d4dde5"/></linearGradient>
                <linearGradient id="${prefix}wood"><stop stop-color="#733b22"/><stop offset=".3" stop-color="#d28545"/><stop offset=".6" stop-color="#ab6236"/><stop offset="1" stop-color="#5d321e"/></linearGradient>
                </defs>
                <path d="M35 8Q40-4 44 8L63 80Q64 91 43 98L42 119H35L36 99Q14 90 15 81Z" fill="url(#${prefix}blade)" stroke="#7e8894"/>
                <path class="knife-tip" d="M35 8Q40-4 44 8L53 43Q45 31 39 46T25 46Z"/>
                <rect x="27" y="112" width="24" height="103" rx="12" fill="url(#${prefix}wood)"/><rect x="26" y="112" width="26" height="15" rx="3" fill="url(#${prefix}blade)"/>
                <circle cx="39" cy="143" r="3" fill="#ffe09b"/><circle cx="39" cy="197" r="3" fill="#ffe09b"/>
              </svg>
            </button>
            <div class="mix-percent" role="status" hidden></div>
          </div>
          <div class="mix-guide"><div class="mix-msg" role="status"></div><small class="count"><span class="mix-level" aria-hidden="true"><i></i></span> <b></b></small></div>
        </div>
        <div class="paints">${[1,5,0,6,7,2,8,3,4].map(i=>`<button data-pigment="${i}" style="--pig:${hex(pigments[i])}" aria-label="${names[i]}を たす"><i></i><strong>${names[i]}</strong><b>0</b></button>`).join('')}</div>
        <div class="mix-tools">${action('prior','まえの いろ')}${action('undo','↶ もどす')+action('clear','あらう')+action('half','½ はんぶん')+(t?action('hint','ヒント'):action('keep','のこす'))+ (mission?'':action('draw','おえかきへ'))+(t?action('check','できた！','primary'):'')}</div></div>`;
      mixFind('select')?.addEventListener('change',e=>newPaint(+e.target.value));
      adjustPaint();
      ratios=[];bowl=WetPaint.dish(mixFind('.mix-pot'),()=>updatePaint(),saveDish);loadDish();setupDip();
      updatePaint();
    }
    function updatePaint(msg){
      const t=target(),num=sum(counts),ready=num>0&&bowl.ready();
      if(ready&&counts.filter(Boolean).length>=2&&!mission){
        const color=hex(paint(counts));
        if(lastColor!==color){
          try{localStorage.setItem('asobi-last-mixed',color);lastColor=color}catch{}
          document.dispatchEvent(new CustomEvent('paintChip',{detail:color}));
        }
      }
      if(!mission){
        const apply=mixFind('[data-act=draw]');
        if(apply){
          apply.style.setProperty('--fabric',ready?hex(paint(counts)):'#f9e6c7');
          apply.classList.toggle('preview157',ready);
          if(!t)apply.textContent=ready?'３しょくで かく':'おえかきへ'
        }
      }
      const lab=mixFind('[data-act=experiment]');
      if(lab){lab.disabled=!ready;lab.style.setProperty('--ink',ready?hex(paint(counts)):'#bcc6c2')}
      const change=mixFind('[data-pace=mix]');
      if(change){change.textContent='もくひょう '+goalScore()+'%';change.setAttribute('aria-label','もくひょう '+goalScore()+'% を かえる');}
      mixFind('.mix-pot span').hidden=!!num;
      mixFind('.mix-pot').setAttribute('aria-disabled',String(!num));
      const amount=n=>Number.isInteger(n)?n:Math.round(n*100)/100;
      const gauge=mixFind('.count');
      gauge.querySelector('i').style.width=(num/24*100)+'%';
      gauge.querySelector('b').textContent=amount(num)+' / 24てき';
      mixFind('.knife-tip').style.fill=ready?hex(paint(counts)):'transparent';
      const half=mixFind('[data-act=half]'),undo=mixFind('[data-act=undo]');
      half.disabled=solved||!ready||num<2||counts.some(n=>n%0.5);
      const crowded=!solved&&num>23,back=crowded&&ready&&half.disabled&&history.length>0;
      half.classList.toggle('mix-recover',crowded&&!half.disabled);
      undo.classList.toggle('mix-recover',back);
      const remedy=!ready?'ゆびで くるくる！':!half.disabled?'いっぱい！ はんぶんに できるよ':
        back?'「もどす」で いってき へらそう':'いっぱい！ あらうと また つくれるよ';
      const pot=mixFind('.mix-pot'),compare=mixFind('.paint-compare');
      mixFind('.stir-ring').hidden=ready||!num;
      mixFind('.stir-fill').setAttribute('stroke-dasharray',bowl.ratio()*100+' 100');
      // Remember what went in without revealing the resulting colour until the child stirs.
      const base=history.at(-1),prior=base&&sum(base)&&ratios.at(-1)===1?hex(paint(base)):null;
      if(prior&&!solved){undo.style.setProperty('--last-color',prior);undo.classList.add('prior167');undo.setAttribute('aria-label','１てき まえの いろに もどす')}
      else{undo.classList.remove('prior167');undo.removeAttribute('aria-label')}
      const ingredients=mixFind('.recipe163'),mixture=counts.filter(Boolean).length>1;
      ingredients.hidden=!mixture||revealed!==null||!ready;
      if(!ingredients.hidden){
        const row=counts.map((n,i)=>n?'<i style="--ink:'+hex(pigments[i])+'">'+amount(n)+'</i>':'').join('');
        ingredients.innerHTML='<b>つかった いろ</b><div>'+row+'</div><div class="portion163">'+counts.map((n,i)=>n?'<em style="flex:'+n+';background:'+hex(pigments[i])+'"></em>':'').join('')+'</div>';
      }
      compare.hidden=!(num&&(beforeUndo||revealed!==null||ready&&(t||prior)&&!shortMix()));
      compare.classList.toggle('split163',!compare.hidden&&revealed===null&&ready);
      function shortMix(){return needsPair()&&counts.filter(Boolean).length<2}
      if(!compare.hidden){
        const pair=beforeUndo?[beforeUndo,'まえ']:prior&&revealed===null?[prior,'まえ']:t?[hex(paint(t.c)),'みほん']:prior?[prior,'まえ']:null;
        if(pair&&compare.classList.contains('split163')){
          compare.innerHTML='<i style="background:'+pair[0]+'"></i><i style="background:'+hex(paint(counts))+'"></i><b>'+pair[1]+'</b><b>いま</b>';
        }else if(pair)compare.innerHTML='<i style="background-color:'+pair[0]+'"></i>'+pair[1]+'<i style="background-color:'+hex(paint(counts))+'"></i>いま';
        if(revealed!==null&&previous){
          const diff=revealed-previous.pct;
          compare.innerHTML='<i style="background-color:'+hex(paint(t.c))+'"></i>みほん <i style="background-color:'+previous.color+'"></i>まえ '+previous.pct+'% <i style="background-color:'+hex(paint(counts))+'"></i>いま '+revealed+'% ('+(diff>0?'＋':'')+diff+') '+Fine.diff(counts,previous.counts,names,pigments.map(c=>hex(c)));
        }
      }
      if(!mission&&t&&level===0){
        const info=mixFind('.swatch-label>small');
        info.hidden=revealed===null;
        let drops=mixFind('.drops166');
        if(!drops){drops=document.createElement('span');drops.className='drops166';info.after(drops)}
        const active=counts.map((n,i)=>n?hex(pigments[i]):null).filter(Boolean).slice(0,2);
        drops.hidden=!info.hidden;
        drops.innerHTML=[0,1].map(i=>'<i style="background:'+(active[i]||'white')+'"></i>').join('');drops.setAttribute('aria-label',active.length+'しょく / 2');
      }
      const short=shortMix();
      if(needsPair())mixFind('.swatch-label strong').textContent='いろ '+Math.min(2,counts.filter(Boolean).length)+'/2'+(mission?'':'　もくひょう '+goalScore()+'%');
      if(!mission&&level===0&&revealed===null)mixFind('.swatch-label strong').textContent='２しょくを まぜよう';
      const badge=mixFind('.mix-percent');
      badge.hidden=revealed===null;badge.classList.toggle('met',solved);
      if(revealed!==null)badge.setAttribute('aria-label','にている どあい '+revealed+'パーセント');
      else badge.removeAttribute('aria-label');
      badge.textContent=revealed===null?'':(short?'おためし ':'')+revealed+'%';
      mixFind('.mix-msg').textContent=(crowded&&(!msg||msg.includes('１しょく'))?remedy:msg)||(needsPair()&&counts.filter(Boolean).length<2?(num?'もう １しょく えらぼう':'２しょく えらんで まぜよう'):!num?'えのぐを えらんでね':!ready?'ゆびで くるくる！':t?'おなじ いろに なったかな？':'どんな いろが できたかな？');
      mixRoot.querySelectorAll('[data-pigment]').forEach(b=>{
        const i=+b.dataset.pigment,n=String(amount(counts[i]));
        b.classList.remove('suggest');
        if(b.lastChild.textContent!==n){
          b.lastChild.textContent=n;
          b.setAttribute('aria-label',names[i]+'を たす　いま '+n+'てき')
        }
        b.classList.toggle('has162',counts[i]>0);
        if(b.disabled!==(solved||num>23))b.disabled=solved||num>23;
      });
      mixFind('.mix-revisit')?.remove();
      if(previous&&revealed!==null&&!short&&!beforeUndo){
        const stages=[{c:previous.counts,action:null},...comparison];
        // Older dishes have only endpoints. Never invent the order of the child's drops.
        if(stages.length===1||stages.at(-1).c.join()!==counts.join())stages.push({c:counts.slice(),action:null});
        const replayBtn=Playroom.btn(pot.parentElement,'▶ くらべる',()=>{
          const d=Playroom.dialog('どこで いろが かわったかな？'),row=d.querySelector('.play-row'),msg=d.querySelector('p');
          let cursor=0;
          d.classList.add('mix-history160');
          const sw=document.createElement('div');sw.className='pots160';
          sw.innerHTML='<div>みほん<i></i><strong></strong></div><div><span></span><i></i><strong></strong></div>';
          sw.firstElementChild.style.setProperty('--paint',hex(paint(t.c)));
          sw.querySelector('strong').textContent=t.name;
          const sample=sw.lastElementChild,actionText=document.createElement('b'),detail=document.createElement('span');
          msg.replaceChildren(actionText,detail);row.before(sw,msg);
          const back=Playroom.btn(row,'↶ まえ',()=>{cursor--;showStep()});
          const next=Playroom.btn(row,'つぎ →',()=>{cursor++;showStep()});
          function showStep(){
            const {c,action}=stages[cursor];
            const how=action===null?'':action===-3?'とちゅう から':action===-2?'½ はんぶん':action===-1?'↶ もどす':names[action]+' ＋１';
            const pct=sum(c)?score(c,t.c):null;
            sample.style.setProperty('--paint',pct===null?'#fff':hex(paint(c)));
            sample.querySelector('span').textContent=cursor===0?'まえ':cursor===stages.length-1?'いま':'とちゅう';
            sample.querySelector('strong').textContent=pct===null?'からっぽ':pct+'%';
            actionText.textContent=(how||(!cursor?'まえの いろ':'いまの いろ'))+'　'+(cursor+1)+' / '+stages.length;
            detail.textContent=c.map((n,i)=>n?names[i]+' × '+amount(n):'').filter(Boolean).join(' ・ ');
            back.disabled=!cursor;next.disabled=cursor===stages.length-1;
          }
          showStep()
        });replayBtn.className='mix-revisit';
      }
      const restore=mixFind('[data-act=prior]');restore.hidden=solved||!previous||revealed===null;
      for(const k of ['draw','check','undo','clear','keep','hint']){
        const b=mixFind('[data-act='+k+']');
        if(b)b.disabled=k==='undo'?solved||!history.length:k==='hint'?solved:k==='check'||k==='draw'||k==='keep'?!ready:!num||solved;
      }
      if(t)mixFind('[data-act=check]').textContent=solved?'つぎへ →':'できた！';
      saveDish();
    }
    function guide(){
      if(!sum(counts))return 'まずは '+names[target().c.findIndex(n=>n>0)]+'を いってき！';
      if(!bowl.ready())return 'まずは くるくる まぜてね';
      const goal=cleanTray().map((_,i)=>target().c[i]||0);
      const scale=Math.max(1,...counts.map((v,i)=>v?(goal[i]?Math.ceil(v/goal[i]):Infinity):0));
      if(scale*sum(goal)>24){
        const excess=counts.findIndex((v,i)=>v&&!goal[i]);
        return (excess>=0?names[excess]+'は つかわないよ。':'')+(history.length?'「もどす」か「あらう」を おそう':'「あらう」を おそう');
      }
      const missing=goal.map((n,i)=>n*scale-counts[i]);
      const k=missing.indexOf(Math.max(...missing));
      if(!missing[k])return '「できた！」で くらべてみよう';
      return level>1||!Number.isInteger(missing[k])?names[k]+'を たしてみよう':names[k]+'を あと '+PlayWords.drops(missing[k])+' いれてみよう';
    }
    function keep(color,shade){
      return keepSwatch(color,counts,shade);
    }
    function draw(color,shade){
      mixFind('.art-dialog')?.remove();
      if(shade||sum(counts)&&color===hex(paint(counts)))keep(color,shade);
      show('oekaki');OE.usePaint(color);
    }
    function experiment(c,recipe,after){
      PaintLab.compare(c,recipe,(ink,values,shade,paintNow)=>{
        if(!keepSwatch(ink,values,shade))return false;
        if(paintNow){
          mixFind('.art-dialog')?.remove();show('oekaki');OE.usePaint(ink)
        }else after?.();
        return true
      })
    }
    function targets(){
      const modal=document.createElement('div');modal.className='art-dialog';
      const records=read(MIX,{});
      modal.innerHTML='<section role="dialog" aria-modal="true" aria-label="おてほん"><h2>つくりたい いろは？</h2><p>えらぶと おさらは からに なるよ</p><div class="recipe-list">'+recipes.map((row,l)=>
        row.map((r,i)=>`<button data-recipe="${l}-${i}"><i style="background:${hex(paint(r.c))}"></i>${r.name}<small>${records[r.name]?'ベスト '+Number(records[r.name])+'%':''}</small></button>`).join('')).join('')+'</div>'+action('close','とじる','primary')+'</section>';
      mixRoot.appendChild(modal);get(modal,'[data-act=close]').focus({preventScroll:true});
    }
    function book(){
      let pinMode=false,study=false;
      const recipes=read(recipeKey,{})||{};
      const line=(c,i)=>'<button data-chip="'+i+'" aria-label="いろ '+(i+1)+'で かく" style="background:'+c+'">'+(pins.includes(c)?'★':'')+'</button>';
      const modal=document.createElement('div');modal.className='art-dialog';
      modal.innerHTML=`<section role="dialog" aria-modal="true" aria-label="いろちょう"><h2>いろちょう</h2>
        <p>${swatches.length?'いろを おすと おえかきで つかえるよ':'できた いろが ここに のこるよ'}</p>
        <div><button class="pin158">☆ おきにいりを えらぶ</button> <button class="study159" aria-pressed="false">つくりかた</button></div>
        <div class="chips pins158">${pins.map((c,i)=>line(c,i+12)).join('')}</div>
        <div class="chips">${swatches.map(line).join('')}</div>
        <div class="recipe158"></div>
        <p>あたらしい いろから 12こ</p>${action('close','とじる','primary')}</section>`;
      const note=modal.querySelector('p'),pin=modal.querySelector('.pin158');
      const studyBtn=modal.querySelector('.study159');
      studyBtn.onclick=()=>{study=!study;studyBtn.setAttribute('aria-pressed',study);pinMode=false;pin.textContent='☆ おきにいりを えらぶ';
        note.textContent=study?'しらべたい いろを おしてね':'いろを おすと おえかきで つかえるよ';
        studyBtn.textContent=study?'✓ かくに もどる':'つくりかた'};
      pin.onclick=()=>{if(study)studyBtn.click();pinMode=!pinMode;pin.textContent=pinMode?'✓ えらび おわり':'☆ おきにいりを えらぶ';note.textContent=pinMode?'★を つける・はずす（６こまで）':'いろを おすと おえかきで つかえるよ'};
      const pick=i=>i>=12?pins[i-12]:swatches[i];
      const describe=c=>{
        const info=recipes[c],a=info?.mix||info,box=modal.querySelector('.recipe158');
        box.innerHTML=Array.isArray(a)?a.slice(0,9).map((n,j)=>Number.isFinite(n)&&n>0?'<span><i style="background:'+hex(pigments[j])+'"></i>'+names[j]+' × '+n+'</span>':'').join(''):'';
        if(!box.childElementCount&&c)box.textContent='この いろは いろだけ のこっているよ';
        if(info?.shade==='うすく'||info?.shade==='こく')box.append(' → '+info.shade);
        if(c){const dot=document.createElement('i');dot.style.background=c;box.append(dot)}
        if(c&&Array.isArray(a)&&PaintLab.valid(info)){
          const start=Playroom.btn(box,'いろを ためす',()=>{
            experiment(c,info,()=>{modal.remove();book()})
          });start.className='mix-lab-entry'
        }
      };
      describe(swatches[0]);
      modal.onpointerdown=e=>{const b=e.target.closest('[data-chip]');if(b)describe(pick(+b.dataset.chip))};
      modal.onclick=e=>{
        const b=e.target.closest('[data-chip]');if(!b)return;
        if(study){e.stopPropagation();describe(pick(+b.dataset.chip));return}
        if(!pinMode)return;
        e.stopPropagation();const c=pick(+b.dataset.chip);
        if(!pins.includes(c)&&pins.length===6){note.textContent='６こ いっぱい。★を １つ はずそう';return}
        const next=pins.includes(c)?pins.filter(v=>v!==c):[c,...pins];
        if(!store(pinKey,next)){note.textContent='ほぞん できなかったよ';return}
        pins=next;modal.querySelector('.pins158').innerHTML=pins.map((v,i)=>line(v,i+12)).join('');
        modal.querySelectorAll('[data-chip]').forEach(el=>el.textContent=pins.includes(pick(+el.dataset.chip))?'★':'');
        note.textContent=pins.includes(c)?'★ ずっと のこるよ':'★を はずしたよ'
      };
      mixRoot.appendChild(modal);get(modal,'[data-act=close]').focus();
    }
    mixRoot.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;
      const a=b.dataset.act;
      if(a==='home')return show('home');
      if(a==='close'){mixFind('.art-dialog').remove();return;}
      if(a==='targets')return targets();
      if(b.hasAttribute('data-recipe'))return newPaint(...b.dataset.recipe.split('-').map(Number));
      if(b.hasAttribute('data-chip'))return draw(+b.dataset.chip>=12?pins[+b.dataset.chip-12]:swatches[+b.dataset.chip]);
      if(a==='shuffle'){
        const l=target()?level:4,n=recipes[l].length;
        return newPaint(l,(index+1+Math.floor(Math.random()*(n-1)))%n);
      }
      if(b.hasAttribute('data-pigment')){
        if(solved||sum(counts)>23)return;
        const id=+b.dataset.pigment;
        remember();counts[id]++;rememberStep(id);revealed=null;mission?.onPaint?.(hex(paint(counts)));
        beforeUndo=null;bowl.push(pigments[id],paint(counts),counts[id]===sum(counts));
        StudioSound.sound('drop',id);updatePaint();return;
      }
      const color=hex(paint(counts));
      switch(a){
        case 'gentle':
          if(solved)return;
          gentle=!gentle;PlayLevel.sync(pace,0);
          b.textContent=gentle?'94% に チャレンジ':'85% から';
          mixFind('.mix-goal').textContent=goalScore()+'% いじょう';
          updatePaint();break;
        case 'prior':{
          if(solved||!previous)return;
          remember();counts=previous.counts.slice();beforeUndo=color;trail=[];comparison=[];
          bowl.restore(counts,pigments,paint(counts),1);previous=null;lastAttempt=null;revealed=null;
          mission?.onPaint?.(hex(paint(counts)));updatePaint('まえの いろに もどしたよ');saveDish();break;
        }
        case 'undo':if(history.length){revision++;beforeUndo=hex(paint(counts));counts=history.pop();rememberStep(-1);const prev=ratios.pop();if(bowl.hasUndo())bowl.undo();else bowl.restore(counts,pigments,paint(counts),prev);revealed=null;updatePaint();}break;
        case 'half':
          beforeUndo=null;remember();counts=counts.map(n=>n/2);rememberStep(-2);bowl.half();revealed=null;
          updatePaint('いろは そのまま、りょうは はんぶん！');break;
        case 'clear':previous=lastAttempt=null;beforeUndo=null;counts=cleanTray();history=[];ratios=[];trail=[];comparison=[];revealed=null;bowl.clear();StudioSound.sound('wash');updatePaint();break;
        case 'hint':{
          if(sum(counts)>23){updatePaint();RushStudio.say(mixFind('.mix-msg').textContent);return;}
          const tip=guide();updatePaint(tip);mission?.react('idea');
          const pigment=names.findIndex(name=>tip.includes(name+'を')||tip.includes(name+'は '));
          if(pigment>=0&&!tip.includes('つかわない')){
            mixFind('[data-pigment="'+pigment+'"]').classList.add('suggest');
            ModeCoach.tip('pigment',pigment);
          }else ModeCoach.tip('mix',tip.includes('もどす')?1:tip.includes('できた')?2:0);
          break;
        }
        case 'draw':{
          if(target()||!bowl.ready()||!sum(counts)){draw(color);break}
          const {d,row,msg}=Fine.panel('どの いろで かこう？');
          msg.textContent='ふくろに ぬってみたよ。すきな いろを えらんでね';
          const colors=[.42,0,-.28].map(a=>'#'+color.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*(1-Math.abs(a))+(a>0?255*a:0)).toString(16).padStart(2,'0')).join(''));
          colors.forEach((c,i)=>{
            const b=Playroom.btn(row,['うすく','そのまま','こく'][i],()=>{
              d.close();draw(c,['うすく',null,'こく'][i])
            });
            b.className='paint-bag157';b.style.setProperty('--fabric',c);
          });
          Playroom.btn(row,'３いろ とも のこす',()=>{const ok=colors.every((c,i)=>keep(c,['うすく',null,'こく'][i]));d.close();updatePaint(ok?'３いろ のこしたよ':'ほぞん できなかったよ')});break
        }
        case 'book':book();break;
        case 'experiment':if(sum(counts)&&bowl.ready())experiment(color,counts,()=>updatePaint('いろちょうに のこしたよ。おさらは そのまま！'));break;
        case 'keep':updatePaint(keep(color)?'いろちょうに ほぞん！':'ほぞん できなかったよ');break;
        case 'check':{
          if(!target()||!bowl.ready()||!sum(counts))return;
          if(solved){
            if(mission)return advance?.();
            if(index+1===recipes[level].length)newPaint((level+1)%recipes.length);
            else newPaint(level,index+1);
            return;
          }
          beforeUndo=null;const pct=revealed=score(counts,target().c);
          if(needsPair()&&counts.filter(Boolean).length<2){
            mission?.react('think');updatePaint('あと １しょく！ ２しょくで きろくするよ');return;
          }
          if(lastAttempt?.version!==revision){
            previous=lastAttempt;comparison=trail;trail=[];
            lastAttempt={color,pct,version:revision,counts:counts.slice()}
          }

          const result=read(MIX,{}),name=target().name;
          result[name]=Math.max(result[name]||0,pct);store(MIX,result);
          mixFind('.mix-best').textContent='ベスト '+result[name]+'%';
          const pass=goalScore();
          if(pct<pass){
            mission?.react('think');
            updatePaint('にてる '+pct+'% ／ もくひょう '+pass+'%　ヒントも あるよ');return;
          }
          solved=true;mixFind('[data-act=gentle]')?.remove();mixFind('[data-pace]')?.remove();
          if(mission){
            updatePaint(pct===100?'ぴったり！':'そっくり！');
            advance=mission.win(pct,color);return;
          }
          StudioSound.sound('score',pct);
          ModeCoach.praise(pct===100?'yayExact':'yayMix');
          const saved=keep(color);
          PLAY_STARS.earn('mix',level+'-'+index,2);
          updatePaint((pct===100?'ぴったり！':'そっくり！')+(saved?' いろちょうに ほぞん':''));break;
        }
      }
    });
    return {open:newPaint,request(l,i){requested=[l,i]},adjustPaint,refreshGoal(){mixFind('.mix-goal').textContent=goalScore()+'% いじょう';},enter(){StudioSound.preload();
      if(requested){const [l,i]=requested;requested=null;newPaint(l,i)}
      else if(!mixFind('.art-play'))newPaint(level,index);
      if(!mission&&!solved&&sum(counts)){
        const d=Playroom.dialog('おさらに '+sum(counts)+'てき のこっているよ'),row=d.querySelector('.play-row');
        Playroom.btn(row,'つづきから',()=>d.close());
        Playroom.btn(row,'あらって はじめから',()=>{d.close();mixFind('[data-act=clear]').click()});
      }},leave(){cancelDip?.();lastColor=null;bowl?.release();StudioSound.leave()}};
  }
  const trayPrefix='asobi-tray-v1-';
  const pendingTray=seed=>!!read(trayPrefix+seed,null)?.counts;
  function expireTrays(day){
    try{
      for(const key of Object.keys(localStorage)){
        if(key.startsWith(trayPrefix)&&/^\d{4}-/.test(key.slice(trayPrefix.length))&&!key.startsWith(trayPrefix+day+'-'))localStorage.removeItem(key);
      }
    }catch(_){}
  }
  const standalone=createMixer(mixRoot);
  // Only the current dish needs its high-resolution surface kept in memory.
  let draft=null;
  function journeyMix(el,mission){
    StudioSound.preload();
    if(draft?.seed===mission.seed){
      el.replaceWith(draft.el);draft.mixer.adjustPaint();draft.mixer.refreshGoal();return;
    }
    draft?.mixer.leave();
    draft={el,seed:mission.seed};
    draft.mixer=createMixer(el,{...mission,win(...args){draft=null;return mission.win(...args);}});
    draft.mixer.open(mission.level,mission.index);
  }
  // Listening garden. Pitch names describe C4..B4; all timbres share A4 = 440 Hz.
  let replayed=false,repeats=0,firstTry=0,hinted=0,retried=0;
  let guided=0,lit=false,silentGuide=false,skipped=false,listened=0,stepIndex=0,round=0,clean=0,plan=[],q,answer=[],wrong=false,help=false,done=false,heard=false;
  let owlActor,trek;
  let mode='quiz',marks=[],retry=[],lastErrors=[],review=false,voiceBus=null,epoch=0,timers=[];
  const step=()=>steps[stepIndex],earFind=s=>get(earRoot,s);
  const text=t=>{const m=earFind('.ear-msg');if(m)m.textContent=t;};
  function stop(){
    RushStudio.stop();epoch++;
    timers.forEach(clearTimeout);timers=[];
    if(voiceBus){try{voiceBus.disconnect();}catch(_){}voiceBus=null;}
    earRoot.classList.remove('singing');earFind('.bird')?.style.removeProperty('--glance166');owlActor?.rest();
    const cue=earFind('[data-act=strategy]');if(cue)cue.disabled=false;
    document.querySelectorAll('.octave-keys .lit').forEach(el=>el.classList.remove('lit'));
    earRoot.querySelectorAll('.lit').forEach(el=>el.classList.remove('lit'));
  }
  function instrument(ctx,out,n,voice,t){
    const partials=voice==='bell'?[1,.06,.28,.04,.12]:voice==='flute'?[1,.04,.09]:[1,.4,.15,.08];
    partials.forEach((gain,i)=>{
      const osc=ctx.createOscillator(),env=ctx.createGain();
      osc.frequency.value=frequency(n)*(i+1);
      const peak=.14*gain,at=t+(voice==='flute'?.06:.009);
      env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(peak,at);
      env.gain.exponentialRampToValueAtTime(peak*(voice==='flute'?.76:.2)/(1+.25*i),t+.38);
      env.gain.exponentialRampToValueAtTime(.0001,t+.59);
      osc.connect(env);env.connect(out);osc.start(t);osc.stop(t+.61);
    });
  }
  function keysDisabled(v){earRoot.querySelectorAll('[data-key]').forEach(b=>b.disabled=v);}
  function later(cb,ms){
    const token=epoch;timers.push(setTimeout(()=>{if(token===epoch)cb();},ms));
  }
  async function sing(seq,{reveal=false,voice='keys',shift=0,complete=null,slow=false,fallback=null}={}){
    stop();const token=epoch;
    if(!earAudio()){
      if(mode==='quiz')silentGuide=lit=true;
      complete?.();
      if(mode==='quiz'&&!done){
        text(step().kind==='compare'?notes[q.seq[0]]+' → '+notes[q.seq[1]]+'　２つめは どっち？':'★を みつけよう　'+q.answers.map(pitchLabel).join(' → '));
        earFind('.beats').querySelectorAll('span').forEach((b,i)=>{b.textContent=pitchLabel(q.answers[i])});
      }else if(mode==='practice')text(seq.map(n=>notes[n]).join(' → '));
      return;
    }
    if(mode==='quiz')keysDisabled(true);
    const strategy=earFind('[data-act=strategy]');if(strategy)strategy.disabled=true;
    try{
      const ctx=ac();
      if(ctx.state!=='running')await ctx.resume();
      if(token!==epoch)return;
      if(ctx.state!=='running')throw Error();
      const bus=ctx.createGain();bus.connect(Feel.output(ctx));voiceBus=bus;
      const t=ctx.currentTime+.04,beat=slow?.94:mode==='practice'?.67:[.87,.67,.49][PlayLevel.value('ear')+1];
      earRoot.classList.add('singing');
      owlActor?.sing(ctx,t,beat,seq.length);
      seq.forEach((n,i)=>{
        Atelier.instrument(ctx,bus,n+shift,voice,t+i*beat);
        if(reveal){
          const el=document.querySelector('.fine-dialog[open] [data-octave="'+n+'"]')||earFind('[data-key="'+n+'"]');
          if(el){later(()=>{el.classList.add('lit');earFind('.bird')?.style.setProperty('--glance166',(n-5.5)*.9+'deg')},40+i*beat*1000);later(()=>el.classList.remove('lit'),(i+1)*beat*1000-55);}
        }
      });
      later(()=>{
        earRoot.classList.remove('singing');
        if(strategy)strategy.disabled=false;
        if(complete)complete();
      },((seq.length-1)*beat+Math.max(beat,.65))*1000+30);
    }catch(_){
      if(token!==epoch)return;
      stop();
      if(fallback)fallback();
      else if(mode==='quiz'&&!done){
        silentGuide=lit=heard=true;updateEar();keysDisabled(false);
        text('おとが でないから、★を みて おしてね');
      }else text('おとが でません。もういちど おしてね');
    }
  }
  function stats(){
    let s=read(EAR,{});if(typeof s!=='object'||Array.isArray(s))s={};
    if(!Array.isArray(s.records))s.records=[];
    return s;
  }
  const record=()=>stats().records[stepIndex]||{};
  const pitchLabel=n=>step().kind==='compare'?['ひくい','たかい'][n]:notes[n];
  function stageHeader(){
    return header('おとあて',(mode==='practice'?'':PlayLevel.button('ear'))+action('levels','コース')+action('practice',mode==='practice'?'もんだいへ':'おとを ならす'));
  }
  // A silent retry always has a visible target, including the end-of-set dialog.
  function pitchSample(sample,target){
    sample.replaceChildren();
    for(let n=0;n<12;n++){
      const k=document.createElement('i');
      k.className=white.includes(n)?'':'dark';
      if(n===target){k.textContent='★';k.classList.add('match')}
      sample.append(k);
    }
    sample.setAttribute('aria-label','みほん '+notes[target]+' '+letters[target]);
    sample.setAttribute('role','img');
    const label=document.createElement('b');label.textContent=notes[target]+' / '+letters[target];sample.append(label)
  }
  function menu(){
    stop();owlActor=trek=null;mode='menu';
    const records=stats().records;
    const achievement=r=>{
      if(!r)return '';
      if(r.guided===5)return '♪ おてほんで ５もん！';
      if(!Number.isInteger(r.played))return r.best?'ひとりで '+r.best+'もん':'れんしゅう したよ';
      return r.played?(r.played===5?'✦ ':'')+r.played+'もん できた！':'５もん きいたよ';
    };
    earRoot.innerHTML=header('おとあて',action('back','もどる'))+
      '<div class="art-play ear-menu"><div class="song-hill"><div><h2>どこから あそぶ？</h2><p>すきな えを えらんでね。１かい ５もん！</p></div></div>'+
      ['まねて くらべる','おとの なまえ','たかさ・ねいろ','メロディー','おとなの挑戦'].map((label,i)=>{
        const start=[0,2,6,10,13][i],end=[2,6,10,13,steps.length][i];
        return '<section class="grove grove-'+i+'"><h3>'+label+'</h3><div class="ear-list">'+steps.slice(start,end).map((s,j)=>{
          const n=start+j,r=records[n];
          return '<button data-course="'+n+'" aria-pressed="'+(n===stepIndex)+'"><span class="lesson-art">'+TravelArt.course(n)+'</span><span class="song-title"><b><i>'+(n+1)+'</i>'+(['たかさ','ねいろ','くろい キー'][n-6]||s.title)+'</b><small>'+s.tip+'</small>'+(r?'<em>'+achievement(r)+'</em>':'')+'</span></button>';
        }).join('')+'</div></section>';
      }).join('')+'</div>';
    const pair=read('asobi-pitch-pair',[]);
    if(Array.isArray(pair)&&new Set(pair).size===2&&pair.length===2&&pair.every(n=>Number.isInteger(n)&&n>=0&&n<12)){
      const btn=Playroom.btn(earFind('.song-hill>div'),'♪ '+pair.map(n=>notes[n]).join(' と ')+' を くらべる',()=>{
        const d=Playroom.dialog('さっきの ２おん'),row=d.querySelector('.play-row'),caption=d.querySelector('p');
        let target=pick(pair),solved=false;
        const sample=document.createElement('div');sample.className='duo159';row.before(sample);
        caption.setAttribute('role','status');
        const see=()=>{
          caption.textContent='みほんと おなじ けんばんは どっち？';
          pitchSample(sample,target)
        };
        const listen=()=>{
          if(solved){target=pick(pair);solved=false;for(const b of row.children)b.disabled=false}
          play.textContent=earAudio()?'♪ もういちど':'みほんを みる';
          if(!earAudio()){see();return}
          caption.textContent='どっちの おとかな？';sample.replaceChildren();
          sing([target],{fallback:see});
        };
        for(const n of pair)Playroom.btn(row,notes[n]+' / '+letters[n],()=>{
          if(solved)return;
          if(target===n){
            solved=true;caption.textContent='ぴったり！ '+notes[n]+' / '+letters[n];play.textContent='つぎの おと →';
            for(const b of row.children)b.disabled=true;
            if(earAudio())sing([n],{});
          }else if(!earAudio()||sample.childElementCount){see();caption.textContent='★の けんばんを みてみよう'}
          else{caption.textContent='きみの おと → おてほん';sing([n,target],{fallback:see})}
        });
        const play=Playroom.btn(d,'♪ きく',listen);d.addEventListener('close',stop);listen();
      });btn.className='garden-help';
    }
    earFind('.ear-list [aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  }
  function start(n,reviewNotes=[]){
    store(earDraft,null);
    stepIndex=n;hinted=retried=firstTry=repeats=0;round=clean=guided=listened=0;marks=[];lastErrors=[];retry=[];review=!!reviewNotes.length;
    const keys=step().keys,missed=review?reviewNotes:(Array.isArray(record().missed)?record().missed:[]);
    const weak=keys.filter(k=>missed.includes(k));
    const pool=review&&weak.length>=2?weak:keys;
    plan=[];
    if(weak.length)plan.push(pick(weak));
    while(plan.length<5)plan.push(...shuffle(pool));
    plan=plan.slice(0,5);
    // Teach one new note at a time before widening the set.
    if(!review&&!weak.length&&[3,4,5,8,9].includes(n)){
      const introduced=keys.filter(k=>!steps[n-1].keys.includes(k));
      introduced.forEach((k,i)=>{const j=plan.indexOf(k);if(j>=0)plan[j]=plan[i*2];plan[i*2]=k;});
    }
    if(review&&weak.length===1)plan[3]=weak[0];
    store(EAR,{...stats(),last:n});next();
  }
  function next(){
    mode='quiz';q=retry[round]||question(step(),plan[round]);
    replayed=silentGuide=lit=skipped=wrong=help=done=heard=false;answer=[];renderEar();
  }
  const letters=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
  function keyboard(keys,comparison=false,attr='data-key'){
    if(comparison)return '<div class="ear-keys" style="--keys:2"><button data-key="0">↘ ひくい</button><button data-key="1">↗ たかい</button></div>';
    return '<div class="pitch-board" role="group" aria-label="けんばん">'+all.map(n=>{
      const natural=white.includes(n),pos=white.filter(k=>k<n).length;
      const data=keys.includes(n)?attr+'="'+n+'"':'disabled';
      return '<button class="'+(natural?'natural':'sharp')+(keys.includes(n)?' playable':'')+'" '+data+
        ' style="--pos:'+pos+'" data-syllable="'+notes[n]+'" aria-label="'+notes[n]+' '+letters[n]+'"><span>'+notes[n]+'</span><small>'+letters[n]+'</small></button>';
    }).join('')+'</div>';
  }
  function renderEar(){
    stop();
    PlayLevel.on('ear',v=>{
      if(mode!=='quiz'||done)return;
      const h=earFind('.song h3');
      h.textContent=!earAudio()?'おなじ しるしを おそう':step().kind==='copy'&&v>0?'ひかりなしで おとを さがそう':step().tip;
      updateEar();if(earAudio())text('「おとを きく」で ためそう');
    });
    const s=step(),practice=mode==='practice',compare=s.kind==='compare'&&!practice;
    earRoot.innerHTML=stageHeader()+`<div class="art-play ear-play">
      <div class="ear-line"><div><small>${review?'にがてな おと　':''}コース ${stepIndex+1} / ${steps.length}</small>
      <h2>${practice?'おとを ならそう':s.title}</h2></div>
      <div class="ear-progress">${practice?'':Array.from({length:5},(_,i)=>`<i class="${marks[i]|| (i===round?'now':'')}">♪</i>`).join('')+' '+(round+1)+'/5'}</div></div>
      <div class="sky">
        <canvas class="bird" aria-hidden="true"></canvas>
        <div class="song"><h3>${!earAudio()?'めで みて まねしよう':practice?'すきな おとを おしてね':s.kind==='copy'&&PlayLevel.value('ear')>0?'ひかりなしで おとを さがそう':s.tip}</h3>
          <div class="beats"></div>
          ${practice?action('scale',earAudio()?'▶ ぜんぶ きく':'▶ なまえを みる','listen'):action('listen','▶ おとを きく','listen')}
        </div>
      </div>
      <div class="ear-msg" role="status"></div>
      <div class="keyboard">${keyboard(practice?all:s.keys,compare)}</div>
      <div class="ear-tools"></div></div>`;
    owlActor=PlayMotion.owl(earFind('.bird'));
    trek=null;
    if(practice&&window.PitchRoom){trek=PitchRoom({root:earRoot,notes,letters,all,sing,stop,shuffle,text});return}
    if(practice){text(earAudio()?'１つずつ きいて おぼえよう':'けんばんを おして なまえを みよう');earFind('.ear-tools').innerHTML=action('practice','もんだいへ →','primary');return;}
    keysDisabled(!heard||done);
    updateEar();
  }
  function updateEar(){
    const s=step();
    for(const key of earRoot.querySelectorAll('[data-key]')){
      key.classList.toggle('ear-next160',heard&&!done&&silentGuide&&+key.dataset.key===q.answers[answer.length]);
    }
    earFind('.beats').innerHTML=q.answers.map((n,i)=>`<span class="${answer[i]!=null?'on':''}">${answer[i]!=null||heard&&!earAudio()?pitchLabel(n):'？'}</span>`).join('');
    if(heard&&!done&&q.answers.length>1&&earAudio()){
      earFind('.beats').querySelectorAll('span').forEach((span,i)=>{
        const b=document.createElement('button');
        b.className='rehear';b.textContent=(i+1)+' ♪';b.setAttribute('aria-label',(i+1)+'ばんめの まわりを きく');
        b.onclick=()=>{
          if(earRoot.classList.contains('singing'))return;
          const left=Math.max(0,i-1),end=Math.min(q.seq.length,i+2);
          Array.from(earFind('.beats').children).forEach((el,j)=>el.classList.toggle('range158',j>=left&&j<end));
          replayed=true;help=true;text((left+1)+'〜'+end+'ばんめを ゆっくり きこう');
          sing(q.seq.slice(left,end),{slow:true,shift:q.shift,voice:q.voice,complete(){keysDisabled(false);updateEar();text((answer.length+1)+'ばんめから おそう')}});
          for(let n=left;n<end;n++)later(()=>{
            const bar=earFind('.beats');bar.querySelector('.beat-on')?.classList.remove('beat-on');bar.children[n]?.classList.add('beat-on')
          },40+940*(n-left))
        };
        if(answer[i]!=null)b.textContent=pitchLabel(answer[i]);span.replaceWith(b)
      })
    }
    earFind('[data-act=listen]').textContent=!earAudio()?'▷ めで まねる':heard?'▶ もういちど':'▶ おとを きく';
    earFind('.ear-tools').innerHTML=done?((skipped||lit||help||step().kind==='copy')?action('same-note',earAudio()?'ひかりなしで １おん':'★ を もう１おん'):'')+action('octaves','♪ '+notes[q.seq.at(-1)]+'を くらべる')+action('next',round===4?'けっかを みる':'つぎへ →','primary'):
      action('strategy','★ きくコツ')+(s.kind!=='copy'||PlayLevel.value('ear')>0?action('hint',s.kind==='compare'?'おとの なまえ':'ひかる ヒント'):'')+action('pass','こたえを きく');
    if(!earAudio())earFind('.ear-tools').innerHTML=done?action('next',round===4?'けっかを みる':'つぎへ →','primary'):action('pass','いっしょに みる');
    if(!done)text(!earAudio()?'「めで まねる」を おしてね':heard?'おなじ おとを おそう':'「おとを きく」を おしてね');
    if(done)text((skipped?(earAudio()?'いっしょに きいたね！ ':'いっしょに みたね！ '):wrong||help?'やりとげたね！ ':'せいかい！ ')+q.answers.map(pitchLabel).join(' → '));
  }
  function listen(reveal=false){
    updateEar();
    text('よく きいてね…');
    const pace=PlayLevel.value('ear');
    if(pace<0&&!done&&step().kind!=='copy'){lit=true;reveal=true;}
    sing(q.seq,{reveal:(reveal||step().kind==='copy'&&pace<=0||done)&&step().kind!=='compare',shift:q.shift,voice:q.voice,complete(){
      heard=true;keysDisabled(done);updateEar();
      if(!done)owlActor?.wait();
      if(!done)text(step().kind==='compare'?(reveal?'はじめは '+notes[q.seq[0]]+'、つぎは '+notes[q.seq[1]]:'２つめの おとは？'):
        (answer.length?(answer.length+1)+'つめから おそう！':step().length>1?'きこえた じゅんに おそう':'おなじ おとを おそう'));
    }});
  }
  function miss(){
    if(!wrong&&!help&&round<3)retry[round+2]=q;
    lastErrors.push(step().kind==='compare'?q.seq.at(-1):q.answers[answer.length]??q.seq[0]);
  }
  function cheerEar(){
    owlActor?.cheer();
    if(wrong||help)Coach.speak(Coach.praise({retry:wrong,help}));
    else ModeCoach.praise(q.answers.length>1?'yayEcho':'yayEar');
  }
  function listeningTip(){
    const s=step();
    if(s.kind==='compare')return 1;
    if(s.kind==='copy'&&PlayLevel.value('ear')<=0)return 0;
    if(q.answers.length>1)return answer.length?7:6;
    if(s.kind==='range')return 3;
    if(s.kind==='voice')return 4;
    return stepIndex===8||stepIndex===9?5:2;
  }
  function finishQuestion(){
    stop();done=heard=true;keysDisabled(true);
    marks[round]=skipped?'heard':wrong||help?'assisted':'past';
    if(replayed)repeats++;
    if(help&&!skipped)hinted++;
    if(wrong)retried++;
    if(!wrong&&!help){if(lit||step().kind==='copy'&&PlayLevel.value('ear')<=0)guided++;else {clean++;if(!replayed)firstTry++;}}
    if(round<4){
      if(!retry[round+1])retry[round+1]=question(step(),plan[round+1]);
      store(earDraft,{stepIndex,round:round+1,plan,marks,clean,guided,listened,firstTry,hinted,retried,repeats,review,lastErrors,retry});
    }else store(earDraft,null);
    updateEar();earRoot.querySelectorAll('.ear-progress .now').forEach(el=>el.classList.add(marks[round]));
    if(round===4){
      const saved=stats(),old=saved.records[stepIndex]||{};
      saved.records[stepIndex]={...old,repeats,hinted,retried,firstTry,bestFirst:Math.max(firstTry,old.bestFirst||0),guided,guidedBest:Math.max(guided,old.guidedBest||0),best:Math.max(firstTry,old.best||0),recent:clean,played:5-listened,assisted:5-clean-guided-listened,listened,missed:[...new Set(lastErrors)],runs:(old.runs||0)+1};
      store(EAR,saved);
      const reward=5-listened;
      if(reward)PLAY_STARS.earn('ear',Date.now().toString(36),reward);
    }
  }
  function finishSet(){
    stop();mode='result';
    const pass=5-listened>=4&&stepIndex<steps.length-1;
    const misses=[...new Set(lastErrors)];
    const breakdown=[[clean,'おとだけで'],[guided,'おてほんで'],[5-clean-guided-listened,'ヒントや やりなおしで'],[listened,earAudio()?'こたえを きいた':'いっしょに みた']]
      .filter(([n])=>n).map(([n,label])=>label+' '+n+'もん').join('　・　');
    earRoot.innerHTML=header('おとあて',action('levels','コース'))+`<div class="art-play ear-end">
      <canvas class="bird" aria-hidden="true"></canvas>
      <div class="ear-notes" aria-label="こたえた もんだい">${marks.map(m=>'<i class="'+m+'">'+(m==='heard'?'♫':'♪')+'</i>').join('')}</div>
      <strong>${!earAudio()?'めで みて まねしたね！':guided===5?(step().kind==='compare'?'おてほんで ５もん できた！':'ひかる けんばんで ５もん できた！'):listened===5?'５もん きいたね！':(5-listened)+'もん できた！'}</strong>
      <p>${breakdown}${repeats&&earAudio()?'　♪ ききなおしたのは '+repeats+'もん':''}</p>
      <p>${misses.length?(earAudio()?'もういちど きいてみよう　':'もういちど みてみよう　')+misses.map(n=>notes[n]).join('・'):'ぜんぶ できたね！'}</p>
      <div class="ear-tools">${action('again','もう１かい')+(guided&&earAudio()?action('try-ear','おとだけで １もん'):'')+action('home','おしまい')+(misses.length?action('one','１おんだけ')+action('review','ふくしゅう',pass?'':'primary'):'')+(pass?action('advance',guided&&PlayLevel.value('ear')<0?'つぎも やさしく →':'つぎの コース →','primary'):'')}</div>
      ${step().kind!=='copy'&&Number(record().bestFirst)?'<p>おとだけで １かいめに できた ベスト '+Number(record().bestFirst)+' / 5</p>':''}</div>`;
    owlActor=PlayMotion.owl(earFind('.bird'));owlActor?.cheer();
  }
  earRoot.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.hasAttribute('data-course'))return start(+b.dataset.course);
    if(b.hasAttribute('data-key')){
      const n=+b.dataset.key;
      if(mode==='practice'||heard&&!done){earRoot.querySelector('.touch166')?.classList.remove('touch166');b.classList.add('touch166')}
      if(mode==='practice'&&trek){trek.press(n);return;}
      if(mode==='practice'){text(notes[n]+' / '+letters[n]);sing([n],{reveal:true});return;}
      if(!heard||done)return;
      if(n!==q.answers[answer.length]){
        const expected=q.answers[answer.length];
        miss();wrong=true;updateEar();
        text(!earAudio()?'しるしを みよう　'+q.answers.map(pitchLabel).join(' → '):step().kind==='compare'?'２つめが たかいか きいてね':'おてほんと くらべよう');
        b.classList.add('oops');setTimeout(()=>b.classList.remove('oops'),500);
        if(step().kind!=='compare'){
          text('● きみの おと → ◆ おてほん　くらべよう');
          store('asobi-pitch-pair',[n,expected]);
          sing([n,expected],{reveal:true,voice:q.voice,shift:q.shift,complete(){
            keysDisabled(false);text(step().length>1?(answer.length+1)+'つめから おそう！':'もういちど おしてみよう');
          }});
        }else listen(true);
        return;
      }
      answer.push(n);
      if(answer.length===q.answers.length)finishQuestion();
      else {updateEar();text(!earAudio()?'いいね！ つぎの ★は どこ？':'いいね！ つぎの おとは？');}
      if(step().kind!=='compare'){
        sing([n],{reveal:true,voice:q.voice,shift:q.shift,complete:done?cheerEar:null});
        if(!done)keysDisabled(false);
      }else if(done)cheerEar();
      return;
    }
    const a=b.dataset.act;
    if(a==='home'){show('home');return;}
    if(a==='levels'){menu();return;}
    if(a==='back'){if(round>=5||!q)start(stepIndex);else{mode='quiz';renderEar();}return;}
    if(a==='octaves'&&done){
      const base=q.seq.at(-1),name=notes[base];
      const {d,row,msg}=Fine.panel('どちらも '+name+' ／ '+letters[base]);
      for(const n of [base,base+12]){
        const b=Playroom.btn(row,(n===base?'ひくい ':'たかい ')+name,()=>sing([n],{reveal:true}));
        b.dataset.octave=n;
      }
      msg.textContent='ひくい '+name+'　→　たかい '+name;
      d.addEventListener('close',stop);
      sing([base,base+12],{reveal:true});return;
    }
    if(a==='next'){if(!done)return;if(++round===5)finishSet();else next();return;}
    if(a==='again')return start(stepIndex);
    if(a==='try-ear'||a==='one'||a==='same-note'){
      const wanted=a==='same-note'?q.seq.at(-1):a==='try-ear'?pick(step().keys):lastErrors[0];
      if(wanted==null)return;
      const pair=read('asobi-pitch-pair',null);
      const other=Array.isArray(pair)&&pair[1]===wanted&&pair[0]!==wanted&&step().keys.includes(pair[0])?
        pair[0]:pick(step().keys.filter(k=>k!==wanted));
      const d=Playroom.dialog('もう１かい　おなじ おとは？');
      const row=d.querySelector('.play-row'),note=d.querySelector('p');
      const sample=document.createElement('div');sample.className='duo159';row.before(sample);
      note.setAttribute('role','status');
      let solved=false,visual=!earAudio();
      const see=()=>{
        visual=true;pitchSample(sample,wanted);
        cue.textContent='みほんを みる';
        if(!solved)note.textContent='★と おなじ けんばんは どっち？';
      };
      const play=seq=>{
        if(visual){see();return}
        sing(seq,{...(a==='same-note'?{shift:q.shift,voice:q.voice}:{}),fallback:see})
      };
      d.addEventListener('close',()=>stop());
      for(const k of shuffle([wanted,other]))Playroom.btn(row,notes[k]+' '+letters[k],()=>{
        solved=k===wanted;
        play(solved?[wanted]:[k,wanted]);
        note.textContent=solved?'できた！　'+notes[k]+' / '+letters[k]:visual?'★の しるしを みてみよう':'きみの おと → おてほん';
        if(solved)row.querySelectorAll('button').forEach(b=>b.disabled=true);
      });
      const cue=Playroom.btn(d,'♪ きく',()=>play([wanted]));play([wanted]);return
    }
    if(a==='review')return start(stepIndex,lastErrors);
    if(a==='advance')return start(Math.min(stepIndex+1,steps.length-1));
    if(a==='practice'){
      if(mode==='practice')mode='quiz';
      else {if(!done&&heard)help=true;mode='practice';}
      renderEar();return;
    }
    if(a==='scale'){sing(all,{reveal:true});return;}
    if(a==='listen'){if(heard&&!done)replayed=true;listen();return;}
    // A listening strategy never plays an answer or changes the score.
    if(a==='strategy'&&!done){ModeCoach.tip('ear',listeningTip(),text);return;}
    if(a==='hint'&&!done){miss();help=true;listen(true);return;}
    if(a==='pass'&&!done){
      skipped=true;listened++;miss();help=true;answer=q.answers.slice();finishQuestion();listen(true);
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stop();if(mode==='quiz'&&!done){heard=false;keysDisabled(true);text('もういちど きいてね');}}
  });
  const earDraft='asobi-echo-draft';
  function resumeSet(){
    const s=read(earDraft,null),level=steps[s?.stepIndex];
    const count=n=>Number.isInteger(n)&&n>=0&&n<=4;
    if(!level||!Number.isInteger(s.stepIndex)||!count(s.round)||!s.round||!Array.isArray(s.plan)||s.plan.length!==5||
       !s.plan.every(n=>level.keys.includes(n))||!Array.isArray(s.marks)||s.marks.length!==s.round||
       !s.marks.every(m=>['past','assisted','heard'].includes(m))||
       ![s.clean,s.guided,s.listened,s.firstTry,s.hinted,s.retried,s.repeats].every(count)||
       !Array.isArray(s.lastErrors)||!s.lastErrors.every(n=>level.keys.includes(n))||!Array.isArray(s.retry)||s.retry.length>5)return false;
    ({stepIndex,round,plan,marks,clean,guided,listened,firstTry,hinted,retried,repeats,review,lastErrors}=s);
    retry=s.retry.map(t=>t&&Array.isArray(t.seq)&&t.seq.length===(level.kind==='compare'?2:level.length)&&t.seq.every(n=>level.keys.includes(n))&&
      Array.isArray(t.answers)&&t.answers.length===(level.kind==='compare'?1:t.seq.length)&&t.answers.every((n,i)=>n===(level.kind==='compare'?+(t.seq[1]>t.seq[0]):t.seq[i]))&&['keys','bell','flute'].includes(t.voice)&&[-12,0,12].includes(t.shift)?t:null);
    next();
    const d=Playroom.dialog('♪ あと '+(5-round)+'もん');
    const row=d.querySelector('.play-row');d.querySelector('p').textContent=level.title;
    const bird=document.createElement('canvas');bird.width=160;bird.height=120;row.before(bird);
    const notes=document.createElement('span');notes.className='echo-return';notes.textContent='♪ '.repeat(round)+'○ '.repeat(5-round);
    notes.setAttribute('aria-label',round+'もん おわったよ');row.before(notes);
    const actor=PlayMotion.owl(bird);d.addEventListener('close',()=>actor?.stop?.());
    Playroom.btn(row,'つづきから',()=>d.close());
    Playroom.btn(row,'さいしょから',()=>{d.close();start(stepIndex)});
    return true;
  }
  function enterEar(){
    if(resumeSet())return;
    const last=stats().last;
    if(!q||round>=5||mode==='menu')start(Number.isInteger(last)&&steps[last]?last:0);
    else {if(!done)heard=false;renderEar();}
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&mixRoot.classList.contains('active'))get(mixRoot,'.art-dialog')?.remove();
  });
  // Device-only trace text. Keep the optional words out of exported settings.
  const wordKey='local-tracing-words-v1';
  let validateWords;
  function words(kanjiStrokes,kanaStrokes){
    const known=(text,paths)=>text.length<=12&&text.split(' ').length<=2&&
      text.split(' ').every(word=>word.length>0&&word.length<=6&&Array.from(word).every(c=>Array.isArray(paths[c])));
    validateWords=(kanji,kana)=>{
      if(typeof kanji!=='string'||typeof kana!=='string')return null;
      const kata=kana.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
      if(!known(kanji,kanjiStrokes)||!known(kana,kanaStrokes)||!known(kata,kanaStrokes)||!/^[ぁ-ゖ ]+$/.test(kana))return null;
      return {kanji,kana,kata};
    };
    const saved=read(wordKey,{});
    return validateWords(saved.kanji,saved.kana)||{kanji:'山 川',kana:'やま かわ',kata:'ヤマ カワ'};
  }
  function wordOptions(box){
    const editor=document.createElement('details');editor.className='word-editor';
    editor.innerHTML='<summary>なぞり書きのことばを変える</summary><p>対応する漢字とひらがなを入力。空白で２つに区切れます。入力設定はこの端末だけに保存します。練習後の履歴には文字が残り、バックアップに含まれる場合があります。</p><label>漢字<input maxlength="12" autocomplete="off"></label><label>読み<input maxlength="12" autocomplete="off"></label><button type="button">ことばを保存して開き直す</button><p role="status"></p>';
    const [k,y]=editor.querySelectorAll('input');
    k.value=practiceWords.kanji;y.value=practiceWords.kana;
    const clean=v=>v.trim().replace(/\s+/g,' ');
    get(editor,'button').onclick=()=>{
      const pair=validateWords(clean(k.value),clean(y.value));
      const msg=get(editor,'[role=status]');
      if(!pair){msg.textContent='書き順がある文字だけを使い、１語６文字までで入力してください。';return;}
      try{localStorage.setItem(wordKey,JSON.stringify(pair));location.reload();}
      catch(_){msg.textContent='端末に保存できませんでした。';}
    };
    box.appendChild(editor);
    [k,y].forEach(field=>KanaPad.attach(field,editor,{nativeFirst:true,clear:true,compact:true}));
  }
  root.Atelier={pendingTray,expireTrays,instrument,kit:{recipes,bases,paint,hex,score,names,pigments,keepSwatch},words,wordOptions,blendPixels,keyboard,journeyMix,mix:standalone,
    ear:{enter:enterEar,leave:stop}};
})(typeof window==='undefined'?globalThis:window);
