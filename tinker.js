/* The seven machines with at least one positive observation. No reward counter. */
'use strict';
window.Tinker=(()=>{
  const bits={a:1,b:2,ab:4},combos=['a','b','ab'];
  const names={a:'まる',b:'さんかく',ab:'まる と さんかく'};
  function symbol(k){return [...k].map(key=>'<i aria-hidden="true" class="input-'+key+'">'+(key==='a'?'●':'▲')+'</i>').join(' ')}
  const ring=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  function balloon(on){
    const clouds=[45,134,316,402].map((x,i)=>'<g transform="translate('+x+' '+(i%2?62:36)+')">'+ring(0,0,17,'#fffcf1')+ring(-13,4,11,'#fffcf1')+ring(13,4,11,'#fffcf1')+'</g>').join('');
    const meadow='<path d="M0 109Q87 51 210 121Q373 58 460 100V160H0Z" fill="#55b098"/><path d="M0 137Q41 96 253 136Q338 146 460 124V160H0Z" fill="#a9d971"/>';
    const star='<path d="M0 -16 5 -7 17 -4 9 5 10 16 0 10 -11 16 -10 5 -17 -4 -6 -7Z" fill="#ffcd43" stroke="#fff9ee" stroke-width="3" stroke-linejoin="round"/><path d="M-5 0h.1M5 0h.1m-8 4q3 4 6 0" fill="none" stroke="#382c48" stroke-width="2.4" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 460 160" aria-hidden="true"><rect width="460" height="160" fill="#95d9ed"/>'+clouds+meadow+
      '<ellipse cx="230" cy="147" rx="'+(on?17:34)+'" ry="5" fill="#2f725b" opacity=".36"/>'+
      '<g transform="translate(230 '+(on?40:69)+')"><path d="M-28 11 -14 60H14L28 11" stroke="#955738" stroke-width="3" fill="none"/>'+
      '<path d="M-16 29Q-46 4 -30 -20C-19 -39 18 -40 30 -20Q46 4 16 29Z" fill="#ff7355" stroke="#853e38" stroke-width="2"/>'+
      '<path d="M-6 29C-23 1 -16 -33 0 -34C16 -33 23 1 6 29Z" fill="#ffe4a4"/><path d="M-16 29H16" stroke="#7c4937" stroke-width="5"/>'+
      '<g transform="translate(0 49) scale(.81)">'+star+'</g><path d="M-17 57H17L13 74H-13Z" fill="#c77f37" stroke="#774129" stroke-width="2"/><path d="M-16 61H16" stroke="#ffdd94" stroke-width="3"/></g>'+
      (on?'<path d="M186 117V91m-9 10 9-11 9 11M273 119V94m-8 9 8-10 8 10" fill="none" stroke="white" stroke-width="5" stroke-linecap="round"/>':'')+'</svg>'
  }
  function badge(index){
    const icons=[
      '<path d="M1 24h34" stroke="#379aca" stroke-width="6"/><path d="M5 19Q18 4 31 19M6 10v15m24-15v15" stroke="#bc6635" stroke-width="4"/>',
      [0,72,144,216,288].map(v=>'<circle cx="18" cy="9" r="6" transform="rotate('+v+' 18 17)" fill="#ef769e"/>').join('')+ring(18,17,6,'#ffdc4c'),
      '<path d="M2 23H34" stroke="#348cb4" stroke-width="6"/><path d="M4 19Q10 1 18 19Q25 1 32 19M4 11V23M18 13V23M32 11V23" stroke="#a66843" stroke-width="3"/>',
      '<path fill="#79c3ed" stroke="#3975af" stroke-width="1.6" d="M10 26C-2 25 1 13 8 14Q10 2 19 8Q28 4 28 14Q38 14 31 25Z"/><path stroke="#fff" stroke-width="3" d="M11 18H25M19 12L25 18 19 24"/>',
      '<path d="M11 28L14 9H22L25 28Z" fill="#fff9ea" stroke="#316980" stroke-width="2"/><path d="M9 9L18 2 27 9ZM12 17H24V22H12Z" fill="#ee6850"/><path d="M4 12H10M26 12H32" stroke="#f3bf39" stroke-width="3"/>',
      [0,90,180,270].map(a=>'<path d="M18 16L14 2H24L25 9Z" transform="rotate('+a+' 18 16)" fill="'+(a%180?'#f7bc44':'#e57351')+'"/>').join('')+ring(18,16,4,'#934536'),
      '<path d="M7 30V4L31 11 7 19Z" stroke="#407077" stroke-width="2" fill="#ffb855"/>'+ring(21,11,3,'#fff8e3'),
      '<path d="M2 22H19V5" fill="none" stroke="#ffbd3a" stroke-width="5"/><path d="M11 29L27 13" stroke="#235175" stroke-width="8"/><path d="M11 29L27 13" stroke="#91edf9" stroke-width="4"/><path fill="#ffbd3a" stroke="#995135" stroke-width="1.5" d="M18 0L21 5 27 6 23 10 24 15 18 12 13 15 14 10 10 6 16 5Z"/>'
    ];
    return '<svg aria-hidden="true" viewBox="0 0 36 32" fill="none" stroke-linejoin="round" stroke-linecap="round">'+icons[index]+'</svg>'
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
      const gate='<path fill="#728591" d="M195 36h20v90h-20zM270 36h20v90h-20zM185 30h115v10H185z"/><rect x="209" width="65" height="58" y="'+(on?12:66)+'" fill="#df8156" rx="6"/><path d="M0 100H200Q230 100 265 '+(on?'106H460':'142H460')+'V160H0" fill="#38b4df"/><path d="M0 102H200Q230 102 265 '+(on?'106H460':'142H460')+'" stroke="#e4ffff" fill="none" stroke-width="4"/><g transform="translate(340 '+(on?104:142)+')"><path d="M-32 -13H32L20 2H-22Z" fill="#e5583c"/><path fill="#fff6bf" d="M-6 -16V-51L20 -16Z"/><circle cy="-7" r="3" fill="white"/></g>';
      const mill='<path d="M200 148L215 63H257L270 148Z" fill="#fff0c5" stroke="#b68b6a" stroke-width="3"/><g class="fan158">'+[0,90,180,270].map((v,i)=>'<path transform="rotate('+v+' 235 66)" d="M235 66L229 8H252L253 41Z" fill="'+(i%2?'#e57553':'#fffdf4')+'" stroke="#ae6142" stroke-width="2"/>').join('')+'</g><circle cx="235" cy="66" r="11" fill="#914d4a"/><rect x="226" y="118" width="17" height="26" rx="8" fill="#9b6955"/>'+(on?'<path stroke="#fff" stroke-width="6" stroke-linecap="round" d="M50 55H151M85 69H136M305 52H380M331 67H390"/>':'');
      const sky='<rect width="460" height="160" rx="22" fill="#a5dff1"/><circle cx="391" cy="38" r="24" fill="#ffe89a"/>'+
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
      const ripples='<path d="M22 130h32m30-15h29m-50 26h36m20-12h13m24 14h30m126 '+(on?'-28':'10')+'h38m55 0h22" stroke="#b7efff" stroke-width="4" stroke-linecap="round"/>'+
        '<path d="M204 52H281M204 78H281" stroke="#bbc8c7" stroke-width="3" stroke-dasharray="10 54"/>'+
        '<path d="M180 35H305M209 '+(on?23:77)+'H274" stroke="#753b2d" stroke-width="4" stroke-linecap="round"/>';
      return '<svg viewBox="0 0 460 160" aria-hidden="true">'+sky+grove+(wind?meadow+mill+millDetails:gate+ripples)+'</svg>'
    }

    function reset(){
      latched='';
      for(const [id,k] of held){held.delete(id);const b=keys[k==='a'?0:1];if(b?.hasPointerCapture(id))b.releasePointerCapture(id)}
      keys.forEach(b=>b.setAttribute('aria-pressed','false'))
    }
    function describe(on){
      return on?(mode===2?'↑ とぶ':wind?'↻ まわる':'↑ ひらく'):(mode===2?'− おりる':'− とまる')
    }
    function setGuess(value){
      guess=value;predict.setAttribute('aria-pressed',String(value!==null));predict.textContent=value===null?'よそう':describe(value)
    }
    function mark(k){
      const record=records[mode],i=combos.indexOf(k),panel=panels[i],done=k in record;
      panel.innerHTML='<span>'+symbol(k)+'　'+(done?describe(record[k]):'？')+'</span>'+(done?art(record[k]):'<b class="trial-hole">…</b>');
      panel.setAttribute('aria-label',names[k]+' '+(done?describe(record[k]):'まだ'));
    }
    function show(k){
      reset();const on=records[mode][k];
      const index=mode+'-'+wind+'-'+Boolean(on);
      if(pic.dataset.item!==index){
        pic.innerHTML=art(on,true);pic.dataset.item=index
      }
      card.replaceChildren();
      if(k){
        const mark=make('span','');mark.innerHTML=symbol(k);
        card.append(mark,document.createTextNode(' → '+describe(on)));card.classList.toggle('active',!!on)
      }
      if(wind&&on&&!Feel.still()&&!PREF.calm){
        const fan=pic.querySelector('.fan158');
        fan.getAnimations().forEach(a=>a.cancel());
        fan.animate?.([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:1380,iterations:1})
      }
      for(const [i,p] of panels.entries())p.classList.toggle('observed160',combos[i]===k)
    }
    function ask(i){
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
      tabs[3].textContent=mode===3?'？ なぞ '+phase+' / 7':'？ なぞの しかけ';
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
        tabs[3].textContent='つぎの なぞ →'
      }
      if(mode===2)clue='。きまりを ひとつ かえてみる？';
      msg.textContent=thought+result+clue;setGuess(null)
    }
    const tabs=['すいもん','かざぐるま','つくる','？ なぞの しかけ'].map((name,i)=>Playroom.btn(tab,name,()=>ask(i)));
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
      b.onpointerup=e=>{if(!held.delete(e.pointerId))return;if(one)latch(k);else run(k)};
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
