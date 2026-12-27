/* Sound, narration and progress for the quick games. No account or remote TTS API. */
window.RushStudio = (() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const names = ['pick','try','beat','enter','win','five'];
  const clips = new Map(), active = new Set();
  let warming = false;
  async function warm(){
    if(warming || !PREF.sound || clips.size===names.length)return;
    warming=true;
    try{
      const c=ac();
      await Promise.all(names.filter(k=>!clips.has(k)).map(async k=>{
        try{
          const res=await fetch('audio/rush-'+k+'.mp3');
          if(res.ok)clips.set(k,await c.decodeAudioData(await res.arrayBuffer()));
        }catch(_){ /* Short synthesized fallback below. */ }
      }));
    }catch(_){}finally{warming=false;}
  }
  function quiet(){
    for(const source of active)try{source.stop();}catch(_){}
    active.clear();
  }
  function cue(name,step=0){
    if(!PREF.sound)return;
    const buffer=clips.get(name);
    if(!buffer){
      warm();
      if(name!=='enter')sfx(({pick:'pop',try:'tak',win:'yay',five:'yay',beat:'star'})[name]);
      return;
    }
    try{
      const c=ac(),source=c.createBufferSource(),gain=c.createGain();
      gain.gain.value=({pick:.68,try:.38,beat:.9,enter:.23,win:.67,five:.73})[name];
      if(PREF.calm)gain.gain.value*=.72;
      source.buffer=buffer;
      source.playbackRate.value=Math.pow(2,Math.min(step,7)/12);
      source.connect(gain);gain.connect(Feel.output(c));
      source.onended=()=>{active.delete(source);source.disconnect();gain.disconnect();};
      active.add(source);source.start();
    }catch(_){}
  }
  // Load rush-only cues when opening the activity, never on unrelated touches.
  const synth=window.speechSynthesis;
  let talking=null,voices=[],preferred='voicevox:zundamon',speed=1;
  try{
    preferred=localStorage.getItem('asobi-reading-voice')??'voicevox:zundamon';
    const saved=Number(localStorage.getItem('asobi-reading-speed'));
    if([.8,.9,1,1.12].includes(saved))speed=saved;
  }catch(_){}
  function rank(v){
    return (v.localService?16:0)+(/premium|プレミアム/i.test(v.name)?8:/enhanced|拡張|高品質/i.test(v.name)?5:0)+(v.default?2:0);
  }
  function refresh(){
    voices=Array.from(synth?.getVoices?.()||[]).sort((a,b)=>rank(b)-rank(a));
    const select=$('reading-voice');
    select.replaceChildren(new Option('ずんだもん',zd),new Option('端末におまかせ',''));
    for(const v of voices.filter(v=>/^ja\b|^ja_/i.test(v.lang)&&v.localService)){
      select.add(new Option(v.name,v.voiceURI));
    }
    select.value=preferred;
    if(select.selectedIndex<0)select.selectedIndex=0;
    $('reading-note').textContent=select.value===zd?
      'ずんだもん（ノーマル）。未収録の文は端末内の声がある場合に読みます。':
      !synth?'このブラウザでは端末の声を使えません。':voices.some(v=>v.localService&&/^ja/i.test(v.lang))?'端末にある声で読み上げます。':'日本語の端末内音声が見つかりません。ずんだもんの収録音声が使えます。';
  }
  // The voice bank contains only generated phrases. Decode the requested MP3s, not the whole collection.
  const zd='voicevox:zundamon';
  let serial=0;
  const banks=new Map();
  const scheduled=new Set(),cache=new Map();
  function loadBank(extra=false){
    if(banks.has(extra)){const promise=banks.get(extra);banks.delete(extra);banks.set(extra,promise)}
    else{
      if(banks.size>=2)banks.delete(banks.keys().next().value);
      const url=extra==='counter'?'audio/counter-v1.bin':extra==='guide'?'audio/guide-v1.bin':extra==='bakery'?'audio/bakery-v1.bin':extra==='book'?'audio/book-v1.bin':extra==='trail'?'audio/trail-v1.bin':
        extra==='friends'?'audio/friends-v1.bin':extra?'audio/coach-v1.bin':'audio/zunda-v1.bin';
      const promise=fetch(url).then(async r=>{
        if(!r.ok)throw Error('voice bank');
        const data=await r.arrayBuffer();
        const size=new DataView(data).getUint32(0,true);
        const index=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size)));
        return {data,index,base:4+size};
      }).catch(e=>{if(banks.get(extra)===promise)banks.delete(extra);throw e;});
      banks.set(extra,promise);
    }
    return banks.get(extra);
  }
  function voiceKeys(text){
    let k=String(text).replace(/[\s!！。?？、…]/g,'').replace(/[−－]/g,'-');
    if(/^[ァ-ヶ]$/.test(k))k=String.fromCharCode(k.charCodeAt(0)-96);
    const m=k.match(/^(?:もんだい)?(-?\d+)(たす|ひく|かける|わる)(\d+)(?:は|はいくつでしょう)$/);
    if(m)return [m[1],m[2],m[3],'こたえは'];
    const gap=k.match(/^(\d+)(たす|ひく)(?:いくつで|なには)(\d+)(?:になるでしょう)?$/);
    if(gap)return [gap[1],gap[2],'いくつで',gap[3],'になるかな'];
    return [k];
  }
  async function playLine(c,keys,id,done){
    const pieces=await Promise.all(keys.map(async k=>{
      if(cache.has(k))return cache.get(k);
      const extra=k.startsWith('&')?'counter':k.startsWith('?')?'guide':k.startsWith('%')?'bakery':k.startsWith('^')?'book':k.startsWith('~')?'trail':k.startsWith('!')?'friends':k.startsWith('@');
      const {data,index,base}=await loadBank(extra);
      if(id!==serial)return;
      const key=extra?k.slice(1):k;
      if(!Object.hasOwn(index,key))throw Error('use device voice');
      const [at,n]=index[key];
      const b=await c.decodeAudioData(data.slice(base+at,base+at+n));
      if(cache.size>=36)cache.delete(cache.keys().next().value);
      cache.set(k,b);
      return b;
    }));
    if(id!==serial||!PREF.speech)return;
    let at=c.currentTime+.012;
    for(const [i,piece] of pieces.entries()){
      const src=c.createBufferSource();
      src.buffer=piece;src.playbackRate.value=speed;
      src.connect(Feel.output(c));scheduled.add(src);
      src.onended=()=>{
        scheduled.delete(src);src.disconnect();
        if(i===pieces.length-1&&id===serial)done?.();
      };
      src.start(at);at+=piece.duration/speed;
    }
  }
  function stop(){
    serial++;
    for(const s of scheduled)try{s.stop();}catch(_){}
    scheduled.clear();
    talking=null;
    try{synth?.cancel();}catch(_){}
  }
  function say(text,lang='ja-JP',rate=.9,{keys,done}={}){
    if(!PREF.volume||!PREF.speech||!text){done?.();return;}
    stop();
    if(preferred===zd&&/^ja/i.test(lang)){
      const id=serial;
      try{
        playLine(ac(),keys||voiceKeys(text),id,done).catch(()=>{
          if(id===serial&&PREF.speech)deviceSay(text,lang,rate,done);
        });
        return;
      }catch(_){}
    }
    deviceSay(text,lang,rate,done);
  }
  function deviceSay(text,lang,rate,done){
    if(!synth){done?.();return;}
    if(/^ja/i.test(lang))text=String(text).replace(/[-−](?=\d)/g,'マイナス ');
    try{
      const u=new SpeechSynthesisUtterance(String(text));u.volume=PREF.volume;
      const ja=/^ja/i.test(lang);
      const options=voices.filter(v=>v.localService&&v.lang.replace('_','-').toLowerCase()===lang.toLowerCase());
      const voice=ja?options.find(v=>v.voiceURI===preferred)||options[0]:options[0];
      if(!voice){done?.();return}
      u.voice=voice;
      u.lang=lang;u.rate=Math.min(1.35,Math.max(.52,(rate||.9)*speed));
      u.onend=u.onerror=()=>{if(talking===u){talking=null;done?.();}};
      talking=u;synth.speak(u);
    }catch(_){talking=null;done?.();}
  }
  function readTask(){
    const instr=$('rush-instr').textContent;
    const call=$('rush-stage').dataset.call;
    if(call)return say(instr,'ja-JP',.96,{keys:['^call'+call]});
    const prompt=$('rush-dom').querySelector('.rushprompt')?.textContent.trim()||'';
    // Only read an arithmetic expression, never a kanji, a sample or an answer.
    const equation=/^\d+\s*[+＋×−-]\s*[\d□]+\s*=\s*[?\d]+$/.test(prompt);
    let text=equation?prompt.replace(/[+＋]/,' たす ').replace(/[−-]/,' ひく ').replace('×',' かける ').replace('□',' なに ').replace('=',' は '):instr;
    if(/^\d+ →/.test(prompt))text=prompt.replace('？','、つぎは なにかな？');
    text=text.replace(/(\d+):(\d\d)/g,(_,h,m)=>h+'じ'+(Number(m)?Number(m)+'分':' ちょうど'))
      .replace(/([一-龠])\(([^)]+)\)/g,'$2').replace(/→/g,'、').replace(/⭐/g,'ほし')
      .replace(/([A-Za-z])(?=」)/g,ch=>'エー ビー シー ディー イー エフ ジー エイチ アイ ジェー ケー エル エム エヌ オー ピー キュー アール エス ティー ユー ブイ ダブリュー エックス ワイ ゼット'.split(' ')[ch.toUpperCase().charCodeAt(0)-65])
      .replace(/ABC/g,'エー、ビー、シー').replace(/(\d+)びき/g,'$1匹').replace(/(\d+)こ/g,'$1個');
    say(text,'ja-JP',.87);
  }
  function progress(n,total){
    const box=$('rush-count');
    box.hidden=!total;
    box.textContent=total?n+' / '+total:'';
    box.setAttribute('aria-label',total?total+'このうち '+n+'こ できた':'');
  }
  function guide(index,g){
    progress(0,0);
    const stage=$('rush-stage'),listen=$('rush-listen'),clue=$('rush-clue'),box=$('rb-clue');
    stage.dataset.game=index;stage.dataset.call=g.call??"";
    stage.closest('.screen').classList.toggle('rb-window',index<33||[37,40,45,49,51,55,58,59,60,61,62,63].includes(index));
    listen.hidden=(!synth&&preferred!==zd)||!PREF.speech||index===46;
    const {line,visual}=RushBook.help(index,g);
    function reset(){$('rush-dom').querySelectorAll('.rb-unit').forEach(e=>e.classList.remove('rb-unit'));box.hidden=true;box.replaceChildren();clue.textContent='ヒント';clue.setAttribute('aria-pressed','false')}
    reset();clue.hidden=!line.text;
    clue.onclick=()=>{
      if(!box.hidden){reset();stop();return}
      QUEST.record('hints');box.hidden=false;clue.textContent='とじる';clue.setAttribute('aria-pressed','true');
      box.textContent=line.text;
      if(visual)box.insertAdjacentHTML('beforeend',visual());
      if(index===21){
        const target=$('rush-dom').querySelector('.rushprompt')?.textContent;
        box.append(' '+({'山':'🗻','川':'🏞️','月':'🌙','火':'🔥','水':'💧','木':'🌳','金':'🪙','土':'🌱','犬':'🐶','花':'🌷','目':'👀','手':'✋'}[target]||''));
      }
      if(index===59){
        const shapes=$('rush-dom').querySelectorAll('.rb-pattern .rush-shape');
        for(let j=0;j<Math.ceil(shapes.length/2);j++)shapes[j].classList.add('rb-unit');
      }
      if(index!==46)Coach.speak(line);
    };
    listen.onclick=()=>{reset();readTask()};warm();
  }
  document.addEventListener('DOMContentLoaded',()=>{
    // The first spoken line loads just its bank. Keep audio unlock synchronous in ac().
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    refresh();synth?.addEventListener?.('voiceschanged',refresh);
    $('settings-open').addEventListener('click',refresh);
    $('reading-speed').value=String(speed);
    $('reading-speed').onchange=e=>{stop();speed=Number(e.target.value);try{localStorage.setItem('asobi-reading-speed',speed);}catch(_){}};
    $('reading-voice').onchange=e=>{stop();preferred=e.target.value;refresh();try{localStorage.setItem('asobi-reading-voice',preferred);}catch(_){}};
    $('reading-test').onclick=()=>{
      if(!PREF.speech){$('reading-note').textContent='「読み上げあり」にすると試せます。';return;}
      refresh();say('こんにちは。ほしのこと、いっしょに あそぼう！');
    };
    $('settings-close').addEventListener('click',stop);
    $('set-sound').addEventListener('click',()=>{if(!PREF.sound)quiet();else warm();});
  });
  function tip(index){
    return ({
      0:'かぞえた とき、あとの かずは？',1:'かぞえた とき、さきの かずは？',
      5:'はじめの かずから かぞえてみよう',7:'ゆびで １ぴきずつ かぞえよう',
      9:'ひとつ きめて、あと いくつ？',11:'てんを ひとつずつ かぞえよう',
      12:'ならべて くらべてみよう',14:'ふたりに ひとつずつ くばってみよう',
      16:'おなじ かたちを さがそう',19:'おおもじと こもじ、ひとつずつ',
      25:'うえの まると くらべよう',28:'みみや しっぽを みてみよう',
      46:'もういちど かぞえてみよう',47:'ふたつの わが ひとつに なるよ',
      59:'さいしょから じゅんに みよう',60:'いくつずつ ふえるかな？',
      62:'みぎがわを みてみよう',63:'つづけて かぞえてみよう'
    })[index];
  }
  return {tip,say,stop,readTask,progress,guide,cue,quiet};
})();
