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
      source.connect(gain);gain.connect(c.destination);
      source.onended=()=>{active.delete(source);source.disconnect();gain.disconnect();};
      active.add(source);source.start();
    }catch(_){}
  }
  document.addEventListener('pointerdown',warm,{once:true,passive:true});
  const synth=window.speechSynthesis;
  let talking=null,voices=[],preferred='',speed=1;
  try{
    preferred=localStorage.getItem('asobi-reading-voice')||'';
    const saved=Number(localStorage.getItem('asobi-reading-speed'));
    if([.8,.9,1,1.12].includes(saved))speed=saved;
  }catch(_){}
  function rank(v){
    return (v.localService?16:0)+(/premium|プレミアム/i.test(v.name)?8:/enhanced|拡張|高品質/i.test(v.name)?5:0)+(v.default?2:0);
  }
  function refresh(){
    voices=Array.from(synth?.getVoices?.()||[]).sort((a,b)=>rank(b)-rank(a));
    const select=$('reading-voice');
    select.replaceChildren(new Option('おまかせ',''));
    for(const v of voices.filter(v=>/^ja\b|^ja_/i.test(v.lang)&&v.localService)){
      select.add(new Option(v.name,v.voiceURI));
    }
    select.value=preferred;
    if(select.selectedIndex<0)select.selectedIndex=0;
    select.disabled=select.length<2;
    $('reading-note').textContent=!synth?'このブラウザは読み上げに対応していません。':
      select.disabled?'この端末の標準の声で読み上げます。':'この端末で使える日本語の声を選べます。';
  }
  function stop(){
    talking=null;
    try{synth?.cancel();}catch(_){}
  }
  function say(text,lang='ja-JP',rate=.9){
    if(!PREF.speech||!synth||!text)return;
    try{
      stop();
      const u=new SpeechSynthesisUtterance(String(text));
      const ja=/^ja/i.test(lang);
      const options=voices.filter(v=>v.localService&&v.lang.replace('_','-').toLowerCase()===lang.toLowerCase());
      const voice=ja?options.find(v=>v.voiceURI===preferred)||options[0]:options[0];
      if(voice)u.voice=voice;
      u.lang=lang;u.rate=Math.min(1.35,Math.max(.52,(rate||.9)*speed));
      u.onend=u.onerror=()=>{if(talking===u)talking=null;};
      talking=u;synth.speak(u);
    }catch(_){talking=null;}
  }
  function readTask(){
    const instr=$('rush-instr').textContent;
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
  function guide(index){
    progress(0,0);
    const stage=$('rush-stage');
    stage.dataset.game=index;
    const b=$('rush-listen');
    b.hidden=!synth||!PREF.speech||index===46;
    b.onclick=readTask;
    warm();
  }
  document.addEventListener('DOMContentLoaded',()=>{
    refresh();synth?.addEventListener?.('voiceschanged',refresh);
    $('settings-open').addEventListener('click',refresh);
    $('reading-speed').value=String(speed);
    $('reading-speed').onchange=e=>{speed=Number(e.target.value);try{localStorage.setItem('asobi-reading-speed',speed);}catch(_){}};
    $('reading-voice').onchange=e=>{preferred=e.target.value;try{localStorage.setItem('asobi-reading-voice',preferred);}catch(_){}};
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
