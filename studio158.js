'use strict';
const Fine158=(()=>{
  function line(row,from,to){
    const [a,b]=[from,to].map(n=>Number(String(n).replace(/[−－]/g,'-')));
    if(![a,b].every(Number.isFinite)||a===b)return;
    const m=Math.max(4,Math.abs(a),Math.abs(b)),pos=n=>215+180*n/m;
    const dir=Math.sign(b-a),x=pos(b);
    let ticks='';
    for(const n of new Set(m<=6?Array.from({length:2*m+1},(_,i)=>i-m):[-m,0,m])){
      ticks+='<path stroke="#558397" stroke-width="2" d="M'+pos(n)+' 52v15"/><text x="'+pos(n)+'" y="88">'+n+'</text>'
    }
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('line158');svg.setAttribute('viewBox','0 0 430 98');
    svg.innerHTML='<g font-size="17" text-anchor="middle" fill="#193758"><path stroke="#436c88" stroke-width="3" d="M25 58H405"/><path stroke="#229578" stroke-width="4" d="M215 31V70"/>'+ticks+'<circle cx="'+pos(a)+'" cy="57" r="6" fill="#304386"/><path d="M'+pos(a)+' 43H'+x+'l'+(-8*dir)+' -7m0 14l'+(8*dir)+' -7" stroke-width="4" fill="none" stroke="#c94a21"/><text y="22" x="215">'+a+' → '+b+'</text><circle cx="'+x+'" cy="57" r="7" fill="#e95a28"/></g>';
    row.before(svg);if(!Feel.still()&&!PREF.calm)svg.querySelector('circle:last-child').animate?.([{transform:'translateX('+(pos(a)-x)+'px)'},{transform:'translateX(0)'}],{duration:460})
  }
  function lab(){
    const {d,row,msg}=Fine.panel('スイッチの ひみつ');
    d.classList.add('lab158');
    let wind=false,mystery=false,rule='',one=false,latched='',guess=null;
    const results=[{},{},{}],held=new Map(),buttons=[];
    const tab=document.createElement('div'),scene=document.createElement('div'),log=document.createElement('div');
    tab.className='labTabs158';log.className='log158';scene.className='world158';row.before(tab,scene,log);
    const name=k=>({a:'●',b:'▲',ab:'● ▲'})[k];
    function art(on){
      const gate='<path fill="#728591" d="M195 36h20v90h-20zM270 36h20v90h-20zM185 30h115v10H185z"/><rect x="209" width="65" height="58" y="'+(on?12:66)+'" fill="#df8156" rx="6"/><path d="M0 100H200Q230 100 265 '+(on?'106H460':'142H460')+'V160H0" fill="#38b4df"/><path d="M0 102H200Q230 102 265 '+(on?'106H460':'142H460')+'" stroke="#e4ffff" fill="none" stroke-width="4"/><g transform="translate(340 '+(on?104:142)+')"><path d="M-32 -13H32L20 2H-22Z" fill="#e5583c"/><path fill="#fff6bf" d="M-6 -16V-51L20 -16Z"/><circle cy="-7" r="3" fill="white"/></g>';
      const mill='<path d="M200 148L215 63H257L270 148Z" fill="#fff0c5" stroke="#b68b6a" stroke-width="3"/><g class="fan158">'+[0,90,180,270].map((v,i)=>'<path transform="rotate('+v+' 235 66)" d="M235 66L229 8H252L253 41Z" fill="'+(i%2?'#e57553':'#fffdf4')+'" stroke="#ae6142" stroke-width="2"/>').join('')+'</g><circle cx="235" cy="66" r="11" fill="#914d4a"/><rect x="226" y="118" width="17" height="26" rx="8" fill="#9b6955"/>'+(on?'<path stroke="#fff" stroke-width="6" stroke-linecap="round" d="M50 55H151M85 69H136M305 52H380M331 67H390"/>':'');
      return '<svg viewBox="0 0 460 160"><rect width="460" height="160" rx="24" fill="#9cdbf4"/><circle cx="391" cy="38" r="24" fill="#ffe89a"/><path fill="#74c99b" d="M0 94Q80 30 234 123Q360 43 460 95V160H0Z"/>'+(wind?mill:gate)+'</svg>'
    }
    function reset(){held.clear();latched='';buttons.forEach(b=>b.setAttribute('aria-pressed','false'))}
    function showScene(k){
      reset();const archive=results[mystery?2:+wind],on=archive[k];
      scene.innerHTML=art(on);
      log.innerHTML=['a','b','ab'].map(id=>'<div>'+name(id)+(id in archive?art(archive[id]):'　？')+'</div>').join('');
      if(wind&&on&&!Feel.still()&&!PREF.calm)scene.querySelector('.fan158').animate?.([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:1150,iterations:2});
      msg.textContent=k?((guess===null?'':'よそう '+(guess?'うごく':'とまる')+' → ')+name(k)+' で '+(on?(wind?'まわった！':'ひらいた！'):'とまったまま。ひとつ かえてみよう')):'● と ▲、どっちで うごくかな？';
      guess=null;tab.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(mystery?2:+wind))))
    }
    for(const v of [0,1])Playroom.btn(tab,v?'かざぐるま':'すいもん',()=>{wind=!!v;mystery=false;showScene()});
    const hidden=Playroom.btn(tab,'？ なぞの もん',()=>{
      if(!rule||mystery&&results[2].a!=null&&results[2].b!=null){
        const pool=['a','b','both','either'].filter(x=>x!==rule);
        rule=pool[Math.floor(Math.random()*pool.length)];results[2]={ab:true};
      }
      wind=false;mystery=true;guess=null;showScene('ab');msg.textContent='２つなら ひらいたよ。１つだと どうかな？'
    });
    function run(k){
      const record=results[mystery?2:+wind];
      record[k]=k==='ab'||(mystery?(rule==='either'||rule===k):k===(wind?'b':'a'));
      showScene(k);sfx(record[k]?'star':'pop');
      if(mystery&&record.a!=null&&record.b!=null){
        msg.textContent+= '　'+({a:'●だけでも ひらくね',b:'▲だけでも ひらくね',both:'２つ そろうと ひらくね',either:'どちらか １つで ひらくね'})[rule];
        hidden.textContent='？ べつの もん'
      }else hidden.textContent='？ なぞの もん'
    }
    for(const k of ['a','b']){
      const b=Playroom.btn(row,name(k)+(k==='a'?' あか':' あお'),()=>{});buttons.push(b);b.className='switch158 '+k;
      b.onpointerdown=e=>{
        if(held.size||latched){if(latched===k){run(k);return}if([...held.values()].includes(k))return;run('ab');return}
        b.setPointerCapture(e.pointerId);held.set(e.pointerId,k);b.setAttribute('aria-pressed','true')
      };
      b.onpointerup=e=>{if(!held.delete(e.pointerId))return;if(!one)run(k);else{latched=k;msg.textContent='もう１こ おそう。おなじ いろなら １こだけ'}};
      b.onpointercancel=b.onlostpointercapture=e=>{if(held.has(e.pointerId))reset()};
      b.onclick=e=>{if(e.detail===0)run(k)}
    }
    const assist=Playroom.btn(row,'１本ゆび',()=>{one=!one;reset();assist.setAttribute('aria-pressed',String(one))});
    Playroom.btn(row,'よそう',()=>{guess=guess===null?true:!guess;msg.textContent=guess?'つぎは うごくかも！':'つぎは とまったまま？'});
    showScene()
  }
  return {line,lab}
})();
