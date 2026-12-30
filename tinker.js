/* The seven machines with at least one positive observation. No reward counter. */
'use strict';
window.Tinker=(()=>{
  const bits={a:1,b:2,ab:4},combos=['a','b','ab'];
  const names={a:'まる',b:'さんかく',ab:'まる と さんかく'};
  function symbol(k){return [...k].map(key=>'<i aria-hidden="true" class="input-'+key+'">'+(key==='a'?'●':'▲')+'</i>').join(' ')}
  const ring=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const passenger='<path d="M0 -16 5 -7 17 -4 9 5 10 16 0 10 -11 16 -10 5 -17 -4 -6 -7Z" fill="#ffcd43" stroke="#fff9ee" stroke-width="3" stroke-linejoin="round"/><path d="M-5 0h.1M5 0h.1m-8 4q3 4 6 0" fill="none" stroke="#382c48" stroke-width="2.4" stroke-linecap="round"/>';
  function balloon(on){
    const clouds=[45,134,316,402].map((x,i)=>'<g transform="translate('+x+' '+(i%2?62:36)+')">'+ring(0,0,17,'#fffcf1')+ring(-13,4,11,'#fffcf1')+ring(13,4,11,'#fffcf1')+'</g>').join('');
    const meadow='<path d="M0 109Q87 51 210 121Q373 58 460 100V160H0Z" fill="#55b098"/><path d="M0 137Q41 96 253 136Q338 146 460 124V160H0Z" fill="#a9d971"/>';
    return '<svg viewBox="0 0 460 160" aria-hidden="true"><rect width="460" height="160" fill="#95d9ed"/>'+clouds+meadow+
      '<ellipse cx="230" cy="147" rx="'+(on?17:34)+'" ry="5" fill="#2f725b" opacity=".36"/>'+
      '<g transform="translate(230 '+(on?40:69)+')"><g class="lift"><path d="M-28 11 -14 60H14L28 11" stroke="#955738" stroke-width="3" fill="none"/>'+
      '<path d="M-16 29Q-46 4 -30 -20C-19 -39 18 -40 30 -20Q46 4 16 29Z" fill="#ff7355" stroke="#853e38" stroke-width="2"/>'+
      '<path d="M-6 29C-23 1 -16 -33 0 -34C16 -33 23 1 6 29Z" fill="#ffe4a4"/><path d="M-16 29H16" stroke="#7c4937" stroke-width="5"/>'+
      '<g transform="translate(0 49) scale(.81)">'+passenger+'</g><path d="M-17 57H17L13 74H-13Z" fill="#c77f37" stroke="#774129" stroke-width="2"/><path d="M-16 61H16" stroke="#ffdd94" stroke-width="3"/></g></g>'+
      (on?'<path d="M186 117V91m-9 10 9-11 9 11M273 119V94m-8 9 8-10 8 10" fill="none" stroke="white" stroke-width="5" stroke-linecap="round"/>':'')+'</svg>'
  }
  // Little landscapes share the silhouettes of their real switches.
  const badges=[];
  function badge(index){
    if(badges[index])return badges[index];
    const lake='<path d="M0 31H108V51H0Z" fill="#52bacc"/><path d="M0 25H23V51H0M85 25H108V51H85Z" fill="#57ac75"/><path d="M0 25H23M85 25H108" stroke="#ace493" stroke-width="7"/><path d="M34 42h10m14 4h8m5-6h5" stroke="#e2fffa" stroke-width="2"/>';
    const span=(x,w)=>'<g transform="translate('+x+' 0) scale('+w+' 1)" stroke="#874725"><rect x="0" y="24" width="62" height="7" rx="3" fill="#e28a43" stroke-width="2"/><path d="M0 29V10Q33 27 62 10V29M15 17V24M31 18V24M47 17V24" fill="none" stroke-width="3"/><path d="M2 26H60" stroke="#ffdb8c" stroke-width="2"/></g>';
    const flower=(x,c)=>'<g transform="translate('+x+' 29)">'+[0,72,144,216,288].map(v=>'<ellipse rx="6" ry="9" cy="-9" fill="'+c+'" transform="rotate('+v+')"/>').join('')+ring(0,0,6,'#ffdc59')+'</g>';
    const cloud=(x,y)=>'<path transform="translate('+x+' '+y+')" d="M-16 4Q-20 -4 -10 -4Q-4 -16 6 -7Q19 -9 17 3Q10 8 -16 4" fill="#fff" stroke="#d6eafd" stroke-width="2"/>';
    const flag='<path d="M77 32V7L94 12 77 19" fill="#ff7855" stroke="#9b493e" stroke-width="2"/>';
    const star=(x,y)=>'<path transform="translate('+x+' '+y+')" d="M0 -11L4 -4 12 -2 6 4 7 12 0 8 -8 12 -7 3 -12 -3 -4 -4Z" fill="#ffce49" stroke="#fff4ce" stroke-width="2"/>';
    const art=[
      lake+span(23,1)+ring(15,36,7,'#f45355')+ring(15,36,3,'white')+ring(94,36,7,'#287fe6')+'<path d="M94 32L98 39H90Z" fill="#fff"/>',
      flower(25,'#f76b99')+flower(83,'#56b5f5')+'<path d="M54 0V14" stroke="#ffe68b" stroke-width="2"/><rect x="43" y="13" width="22" height="27" rx="9" fill="#fff6aa" stroke="#ffc060" stroke-width="3"/>'+ring(54,28,6,'#ffbc49'),
      lake+span(20,.55)+span(54,.55)+'<path d="M45 49L51 32H58L63 49" fill="#718ba0"/>',
      cloud(21,34)+cloud(54,17)+flag+cloud(83,32)+star(23,19),
      '<path d="M0 35H108V51H0" fill="#2881a6"/><path d="M39 44L45 11H63L69 44Z" fill="#fff4db" stroke="#733d46" stroke-width="2"/><path d="M39 16L54 3 69 16ZM43 23H65V30H43Z" fill="#f55b54"/><path d="M41 19L13 14V25ZM67 19L95 14V25Z" fill="#ffed89"/>',
      '<path d="M0 46Q27 26 64 39Q85 46 108 32V51H0" fill="#6bb577"/><path d="M41 44L50 18H62L69 44Z" fill="#fff4c8" stroke="#ab653e" stroke-width="2"/>'+[0,90,180,270].map(v=>'<path d="M54 22L36 9 43 3 51 9Z" fill="'+(v%180?'#ffb42f':'#e35a45')+'" transform="rotate('+v+' 54 22)"/>').join('')+ring(54,22,4,'#8b4537'),
      cloud(14,42)+cloud(96,33)+'<path d="M44 24L49 41H59L64 24" stroke="#724740" stroke-width="2" fill="none"/><path d="M46 30Q30 10 46 4Q59 -3 68 10Q73 19 61 30Z" fill="#ef6646"/><path d="M50 30Q41 9 54 3Q65 9 58 30" fill="#ffe8a0"/><path d="M46 37H62V46H46Z" fill="#aa5535"/>',
      '<path d="M14 31H61V5" fill="none" stroke="#ffd458" stroke-width="5"/>'+ring(61,30,16,'#327a92')+'<path d="M51 41L72 19" stroke="#ffbe67" stroke-width="9"/><path d="M51 41L72 19" stroke="#f1ffff" stroke-width="5"/>'+star(19,30)+ring(86,11,2.4,'#ffd75d')+ring(94,25,1.6,'#fffab3')
    ][index];
    const sky=['#bdebf9','#25466b','#a3e2f3','#a9caf8','#3e4c86','#bfecfa','#a0d7fb','#1a4463'][index];
    return badges[index]='<svg aria-hidden="true" viewBox="0 0 108 50" preserveAspectRatio="xMidYMid meet" stroke-linejoin="round" stroke-linecap="round" style="background:'+sky+'">'+ring(15,11,5,'#fff9c1')+art+'</svg>'
  }
  function lab(){
    const {d,row,msg}=Fine.panel('スイッチの ひみつ');
    d.classList.add('lab158','tinker161');d.setAttribute('aria-label','スイッチの ひみつ');
    let mode=0,wind=false,mask=5,one=PlayLevel.value('spark')<0,latched='',guess=null;
    const records=[{},{},{},{}],held=new Map(),keys=[],panels=[];
    const tab=document.createElement('div'),scene=document.createElement('div'),log=document.createElement('div');
    let flags=4,bag=[],lastMystery=null,phase=0,observed='';
    tab.className='labTabs158';scene.className='world158';log.className='log158';row.before(tab,scene,log);
    function make(tag,cls){const a=document.createElement(tag);a.className=cls;return a}
    const draft=make('div','wire-kit');scene.after(draft);
    const card=make('div','tinker-result');card.setAttribute('role','status');
    const pic=make('div','tinker-pic');scene.append(pic,card);
    function art(on,full=false){
      if(mode===2)return balloon(on);
      const waterY=on?105:139;
      const gate='<g stroke="#36586e" stroke-width="2.4" stroke-linejoin="round">'+
       '<path fill="#7191a5" d="M191 39H211V135H191ZM269 39H289V135H269Z"/><rect x="182" y="30" width="116" height="12" rx="5" fill="#edb65c"/>'+
       '<path d="M200 49V111M279 49V111" stroke="#c5e0ea" stroke-width="4" stroke-dasharray="3 9"/>'+
       '<g transform="translate(210 '+(on?9:55)+')"><g class="sluice"><rect width="60" height="61" fill="#db7348" rx="5"/>'+
       '<path d="M1 17H59M1 33H59M1 49H59" stroke="#9b4238"/><path d="M5 5H55M6 21H55M6 37H55M6 53H55" stroke="#ffc37b"/>'+
       '<path d="M20 31L30 20 40 31M30 20V42" fill="none" stroke="#fffce7" stroke-width="5" stroke-linecap="round"/></g></g></g>'+
       '<path d="M0 100H201Q234 100 270 '+waterY+'H460V160H0" fill="#37b5db"/>'+
       '<path d="M0 100H201Q234 100 270 '+waterY+'H460" stroke="#e4ffff" fill="none" stroke-width="4"/>'+
       '<path d="M28 119h46m31 18h37m-74 10h22m50-36h28m40 23h14m150 16h53m-148-4h36" fill="none" stroke="#aff5f9" stroke-linecap="round" stroke-width="4"/>'+
       (on?'<path fill="none" stroke="#f3ffff" stroke-width="4" stroke-linecap="round" d="M235 89h37l-6-6m6 6-6 6M290 120h28m87-3h27m-54 16h28"/>' : '')+
       '<g transform="translate(350 '+waterY+')"><g class="sailboat"><path d="M-15 -57V-9" stroke="#543f3e" stroke-width="3" stroke-linecap="round"/>'+
       '<path d="M-18 -55L-18 -18H-43Z" fill="#fffdec" stroke="#bb7d5e" stroke-width="1.5"/><path d="M-14 -56L7 -52L-14 -44Z" fill="#f25045"/>'+
       '<g transform="translate(7 -28) scale(1.1)">'+passenger+'</g><path d="M-46 -16H41L28 2H-29Z" stroke="#9b3b40" stroke-width="2.2" stroke-linejoin="round" fill="#f55f4d"/>'+
       '<path d="M-38 -10H33" stroke="#ffdca2" stroke-width="3.5"/>'+
       '<path d="M-41 3Q-32 10 -22 3Q-14 10 -4 3Q5 10 14 3Q22 10 32 3Q40 10 46 3" stroke="#f2ffff" fill="none" stroke-width="3"/></g></g>';
      const mill='<path d="M200 148L215 63H257L270 148Z" fill="#fff0c5" stroke="#b68b6a" stroke-width="3"/><g class="fan158">'+[0,90,180,270].map((v,i)=>'<path transform="rotate('+v+' 235 66)" d="M235 66L229 8H252L253 41Z" fill="'+(i%2?'#e57553':'#fffdf4')+'" stroke="#ae6142" stroke-width="2"/>').join('')+'</g><circle cx="235" cy="66" r="11" fill="#914d4a"/><rect x="226" y="118" width="17" height="26" rx="8" fill="#9b6955"/>'+(on?'<path stroke="#fff" stroke-width="6" stroke-linecap="round" d="M50 55H151M85 69H136M305 52H380M331 67H390"/>':'');
      const sky='<rect width="460" height="160" fill="#a5dff1"/><circle cx="391" cy="38" r="24" fill="#ffe89a"/>'+
        '<path fill="#fffef4" d="M17 47q-3-13 17-13 6-28 32-13 17-6 24 9 20-1 20 17zM282 66q-1-13 15-15 4-15 19-11 15-12 23 7 18 0 18 19z"/>'+
        '<path fill="#7ac8ac" d="M0 94Q80 30 234 123Q360 43 460 95V160H0Z"/>'+
        '<path fill="#8dce77" d="M0 98 Q95 120 145 99 T325 93 Q377 102 460 81V160H0Z"/>';
      if(!full)return '<svg viewBox="0 0 460 160">'+sky+(wind?mill:gate)+'</svg>';
      const grove=[24,47,111,363,424,446].map((x,i)=>'<g transform="translate('+x+' '+(92-i%2*5)+')"><path d="M0 -13V6" stroke="#875737" stroke-width="5"/><ellipse cy="-16" rx="12" ry="'+(12+(i%3)*3)+'" fill="'+(i%2?'#248968':'#499651')+'"/></g>').join('');
      const meadow='<path fill="#60b573" d="M0 138Q190 102 310 141T460 120V160H0Z"/><path fill="#ffdca0" d="M231 143Q254 148 263 160H313L242 143Z"/>'+
        '<ellipse cx="222" cy="148" rx="58" ry="7" fill="#227464" opacity=".32"/>'+
        '<g fill="#ffdb67" stroke="#fffcdb" stroke-width="4">'+[36,74,96,141,317,334,357,401,436].map((x,i)=>'<circle cx="'+x+'" cy="'+(117+i%3*13)+'" r="4"/>').join('')+'</g>'+
        '<path fill="#ab4837" d="M200 68L235 29L270 68Z"/>';
      const millDetails='<path d="M223 108H248M235 97V118" stroke="#9b6445" stroke-width="3"/>'+
        '<path d="M290 130V64" stroke="#735139" stroke-width="4"/><path d="'+(on?'M292 64L325 72L292 81Z':'M292 64L301 84L292 81Z')+'" fill="#ca3d32"/>';
      return '<svg viewBox="0 0 460 160" aria-hidden="true">'+sky+grove+(wind?meadow+mill+millDetails:gate)+'</svg>'
    }

    function reset(){
      latched='';
      for(const [id,k] of held){held.delete(id);const b=keys[k==='a'?0:1];if(b?.hasPointerCapture(id))b.releasePointerCapture(id)}
      keys.forEach(b=>b.setAttribute('aria-pressed','false'))
    }
    function describe(on){
      return on?(mode===2?'↑ とぶ':wind?'↻ まわる':'↑ ひらく'):(mode===2?'↓ おりる':wind?'− とまる':'↓ しまる')
    }
    function setGuess(value){
      guess=value;predict.setAttribute('aria-pressed',String(value!==null));predict.textContent=value===null?'よそう':describe(value)
    }
    function mark(k){
      const record=records[mode],i=combos.indexOf(k),panel=panels[i],done=k in record;
      panel.classList.toggle('tried',done);
      panel.innerHTML='<span>'+symbol(k)+' <em>'+(done?describe(record[k]):'？')+'</em></span>'+(done?art(record[k]):'<b class="trial-hole"><i></i></b>');
      panel.setAttribute('aria-label',names[k]+' '+(done?describe(record[k]):'まだ'));
    }
    function show(k){
      reset();const on=records[mode][k];
      const index=mode+'-'+wind+'-'+Boolean(on);
      const changed=pic.dataset.item!==index,transition=k&&changed&&pic.dataset.item===mode+'-'+wind+'-'+!on;
      if(changed){
        pic.innerHTML=art(on,true);pic.dataset.item=index
      }
      card.replaceChildren();
      if(k){
        const mark=make('span','');mark.innerHTML=symbol(k);
        card.append(mark,document.createTextNode(' → '+describe(on)));card.classList.toggle('active',!!on)
      }
      if(transition&&!wind&&!Feel.still()&&!PREF.calm){
        for(const [sel,pixels,ms] of [['.lift',29,350],['.sluice',46,190],['.sailboat',34,340]]){
          const el=pic.querySelector(sel);
          el?.animate?.([{transform:'translateY('+(on?pixels:-pixels)+'px)'},{transform:'translateY(0)'}],{duration:ms,easing:'cubic-bezier(.21,.67,.35,1)'})
        }
      }
      if(wind&&on&&!Feel.still()&&!PREF.calm){
        const fan=pic.querySelector('.fan158');
        fan.getAnimations?.().forEach(a=>a.cancel());
        fan.animate?.([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:1380,iterations:1})
      }
      for(const [i,p] of panels.entries())p.classList.toggle('observed160',combos[i]===k)
    }
    function ask(i){
      d.classList.toggle('wire-mode',i===2);
      mode=i;wind=i===1;let clue='● と ▲、どっちで うごくかな？',start;
      if(i===3){
        if(lastMystery===null||records[3].a!=null&&records[3].b!=null){
          if(!bag.length){
            const mix=values=>{for(let j=values.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[values[j],values[k]]=[values[k],values[j]]}return values};
            const gates=mix([4,5,6,7]),mills=mix([1,2,3]);
            if(gates[0]===lastMystery)[gates[1],gates[0]]=[gates[0],gates[1]];
            bag=gates.flatMap((x,j)=>j<3?[x,mills[j]]:[x]);phase=0
          }
          mask=lastMystery=bag.shift();phase++;records[3]={ab:!!(mask&4)}
        }else mask=lastMystery;
        wind=!(mask&4);start='ab';
        clue=(wind?'２つだと とまるよ。１つなら？':'２つで ひらいたよ。１つなら？')
      }else if(i===2){
        mask=flags;clue='とばしたい おしかたに ↑ を つけて ためそう'
      }else mask=i===0?5:6;
      draft.hidden=i!==2;
      if(!draft.hidden)wires();
      tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===mode));
      tabs[3].lastChild.textContent=mode===3?'なぞ '+phase+' / 7':'なぞの しかけ';
      combos.forEach(mark);setGuess(null);show(start);msg.textContent=clue
    }
    function wires(){
      draft.replaceChildren();
      for(const k of combos){
        const on=!!(flags&bits[k]);
        const b=Playroom.btn(draft,'',()=>{
          flags^=bits[k];mask=flags;delete records[2][k];mark(k);wires();
          show(null);setGuess(null);msg.textContent=names[k]+' の きまりを かえたよ。ためしてみよう'
        });
        b.dataset.wire=k;b.setAttribute('aria-pressed',on);
        b.setAttribute('aria-label',names[k]+' で とぶ');
        b.innerHTML=symbol(k)+'　'+(on?'↑ とぶ':'− おりる')
      }
    }
    function run(k){
      const record=records[mode],ok=record[k]=!!(mask&bits[k]);
      mark(k);show(k);sfx(ok?'star':'pop');
      const thought=guess===null?'':'よそう '+describe(guess)+' → ';
      const result=names[k]+' で '+describe(ok);
      let clue=!ok?'。ひとつ かえてみよう':'！';
      if(mode===3&&record.a!=null&&record.b!=null){
        clue='　'+['','● だけで まわる','▲ だけで まわる','１つなら まわる。２つだと とまる','２つ そろうと ひらく','● だけでも ひらく','▲ だけでも ひらく','どちらでも ひらく'][mask];
        tabs[3].lastChild.textContent='つぎの なぞ →'
      }
      if(mode===2)clue='。きまりを ひとつ かえてみる？';
      msg.textContent=thought+result+clue;setGuess(null)
    }
    const tabs=['すいもん','ふうしゃ','ききゅう','なぞの しかけ'].map((name,i)=>{
      const b=Playroom.btn(tab,'',()=>ask(i));
      const badgeScene=i===0?art(false):i===1?badge(5):i===2?badge(6):ButtonArt.svg('hint');
      b.innerHTML=badgeScene+'<span>'+name+'</span>';
      return b
    });
    for(const k of combos){const panel=make('div','lab-record');log.append(panel);panels.push(panel)}
    function latch(k){
      if(latched)return run(k===latched?k:'ab');
      latched=k;keys[k==='a'?0:1].setAttribute('aria-pressed','true');
      msg.textContent='もうひとつ おすと ２つ。おなじ いろを おすと １つ'
    }
    for(const k of ['a','b']){
      const b=Playroom.btn(row,'',()=>{});keys.push(b);b.className='switch158 '+k;
      b.innerHTML=symbol(k)+(k==='a'?' あか':' あお');
      b.setAttribute('aria-label',names[k]);b.setAttribute('aria-pressed','false');
      b.onpointerdown=e=>{
        if(e.button!==0||held.has(e.pointerId)||[...held.values()].includes(k))return;
        if(held.size){run('ab');return}
        b.setPointerCapture(e.pointerId);held.set(e.pointerId,k);b.setAttribute('aria-pressed','true')
      };
      const off=e=>{const box=b.getBoundingClientRect();return e.clientX<box.left-10||e.clientX>box.right+10||e.clientY<box.top-10||e.clientY>box.bottom+10};
      b.onpointermove=e=>{if(held.has(e.pointerId)&&off(e))clear()};
      b.onpointerup=e=>{if(!held.has(e.pointerId))return;if(off(e)){clear();return}held.delete(e.pointerId);if(one)latch(k);else run(k)};
      b.onlostpointercapture=e=>{if(held.has(e.pointerId))reset()};
      b.onpointercancel=()=>reset();
      b.onclick=e=>{if(e.detail===0&&!e.pointerType)one?latch(k):run(k)}
    }
    const assist=Playroom.btn(row,'１本ゆび',()=>{one=!one;reset();assist.setAttribute('aria-pressed',one);msg.textContent=one?'１つめを おして はなせるよ':'２ほんの ゆびで おせるよ'});
    assist.setAttribute('aria-pressed',one);
    const predict=Playroom.btn(row,'よそう',()=>{
      setGuess(guess===null?true:guess?false:null);
      msg.textContent=guess===null?'すきな おしかたで ためそう':'よそうは「'+predict.textContent+'」。もう１かいで かえられるよ'
    });
    const clear=()=>{if(held.size||latched){reset();msg.textContent='ゆびを はなしたよ。もういちど ためせるよ'}};
    for(const key of ['blur','resize','pagehide'])window.addEventListener(key,clear);
    document.addEventListener('visibilitychange',clear);
    d.addEventListener('close',()=>{
      reset();for(const key of ['blur','resize','pagehide'])window.removeEventListener(key,clear);
      document.removeEventListener('visibilitychange',clear)
    },{once:true});
    ask(0)
  }
  return {lab,badge};
})();
