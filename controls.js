/* Original, inline button illustrations. No external icon fonts or downloads. */
window.ButtonArt=(()=>{
  'use strict';
  const shapes={
    keyboard:'<rect x="3" y="8" width="34" height="24" rx="5" fill="#eefbff"/><path d="M9 15h.1m5 0h.1m5 0h.1m5 0h.1m5 0h.1M12 21h.1m5 0h.1m5 0h.1m5 0h.1M14 27h12"/>',
    back:'<path d="M9 20h22M18 10 8 20l10 10"/>',
    undo:'<path d="M6 17h16c14 0 15 17 1 17h-7M14 8l-9 9 9 9"/>',
    redo:'<path d="M34 17H18C4 17 3 34 17 34h7M26 8l9 9-9 9"/>',
    retry:'<path d="M32 17a13 13 0 1 0 .4 8M32 7v10H22"/>',
    house:'<path d="M7 16h26v18H7Z" fill="#fff9e5"/><path d="M4 18 20 4l16 14-3 4-13-11L7 22Z" fill="#39bcb0"/><path d="M15 34V24q5-5 10 0v10" fill="#ffb851"/><circle cx="20" cy="16" r="2.7" fill="#9edcec"/>',
    paper:'<path fill="#fff" d="M5 6Q11 3 20 8 29 3 35 6v27q-6-3-15 2-8-5-15-2Z"/><path d="M20 8v27M10 13l5 1m-5 6 5 1m10-7 5-1m-5 8 5-1" stroke="#347f8d"/>',
    fold:'<path d="m3 9 11-5 12 5 11-5v27l-11 5-12-5-11 5Z" fill="#aae7cf"/><path d="M14 4v27M26 9v27" stroke="#4a8a7f"/><path d="M9 28q1-12 8-8t11-4" fill="none" stroke="#fff" stroke-dasharray="2 4" stroke-width="3.8"/><path fill="#f67367" d="M28 21q-13-15 0-17 13 2 0 17Z"/><circle cx="28" cy="10" r="2.2" fill="#fff" stroke="none"/>',
    palette:'<path d="M8 31C-4 19 9 1 24 5c14 2 16 20 5 19-7-1-6 2-5 6 1 7-11 6-16 1Z" fill="#fff6d9"/><circle cx="11" cy="20" r="3.4" fill="#53ceba" stroke="none"/><circle cx="17" cy="12" r="3.4" fill="#ff7364" stroke="none"/><circle cx="27" cy="14" r="3.4" fill="#5a80eb" stroke="none"/><circle cx="15" cy="28" r="2.7" fill="#fff"/>',
    newCard:'<g transform="rotate(-8 16 19)"><rect x="3" y="3" width="25" height="32" rx="5" fill="#fff8e9"/><path d="m15.5 8 3 6 6 1-4.5 5 1 6-5.5-3-5.5 3 1-6-4.5-5 6-1Z" stroke="#a2661b" fill="#ffd358"/></g><circle cx="28" cy="28" r="10" fill="#84eed5"/><path d="M23 28h10M28 23v10" stroke-width="3"/>',
    album:'<rect x="10" y="4" width="23" height="30" rx="4" transform="rotate(13 20 20)" fill="#ffe18a"/><rect x="4" y="6" width="23" height="30" rx="4" fill="#7fd9cf"/><path d="m15 12 3 6 6 1-4 5 1 6-6-3-5 3 1-6-4-5 6-1Z" fill="white" stroke="#126b76"/>',
    song:'<path d="M14 28V10L33 5v21M14 15l19-5" fill="#fe9fb1"/><ellipse cx="9" cy="29" rx="6" ry="5" fill="#ffcf6e"/><ellipse cx="28" cy="26" rx="6" ry="5" fill="#83d2ec"/>',
    box:'<rect x="5" y="15" width="30" height="19" rx="3" fill="#8aded1"/><path fill="#ffa88b" d="M3 11h34v8H3Z"/><path fill="#ffd460" d="M17 11h6v23h-6Z"/><path d="M20 11Q23 0 30 5Q33 11 20 11 7 11 10 5Q17 0 20 11Z" fill="#ffd460"/>',
    receipt:'<path d="M8 4h24v32l-6-4-6 4-6-4-6 4Z" fill="#fff9d7"/><path d="M13 11h14M13 17h9M13 24h14" stroke="#1d737a"/>',
    question:'<circle cx="20" cy="20" r="16" fill="#e1f2ff"/><path d="M14 16a6 6 0 1 1 9 5q-3 1-3 4" stroke-width="3.6"/><circle cx="20" cy="30" r="2" stroke="none" fill="#17354c"/>',
    rest:'<path d="M24 4a16 16 0 1 0 12 22C24 28 15 17 24 4Z" fill="#ffda72"/><path d="M30 5v10m-5-5h10M10 23q4 4 8 0"/>',
    open:'<path d="M6 15L20 28 34 15" stroke-width="5"/>',
    cases:'<path d="M4 17h32v14H4Z" fill="#ffe8ad"/><path d="M7 6h26l4 9q-4 9-9 3-3 5-8 0-4 5-9 0-4 5-8-3Z" fill="#ff9679" /><path d="M17 32V22h9v10" fill="#aee2ef"/>',
    print:'<rect x="4" y="6" width="32" height="28" rx="5" fill="#afdff0"/><path d="M7 29l10-12 6 8 4-5 6 9Z" fill="#62b775"/><circle cx="27" cy="14" r="3" fill="#fff8af"/>',
    home:'<path d="M4 18 20 5l16 13M8 16v17h8V23h8v10h8V16"/>',
    hint:'<path d="M15 26c-1-6-6-6-6-13a11 11 0 0 1 22 0c0 7-5 7-6 13z" fill="#ffdc6c"/><path d="M17 31h6m-5 5h4M15 13c0-2 2-4 4-4" />',
    save:'<rect x="5" y="7" width="30" height="26" rx="5"/><path d="m6 26 8-9 8 8 5-5 7 7"/><circle cx="25" cy="14" r="2" fill="currentColor"/>',
    close:'<path d="m10 10 20 20M10 30l20-20"/>',
    plus:'<path d="M8 20h24M20 8v24"/>',minus:'<path d="M8 20h24"/>',
    fit:'<path d="M15 7H7v8m18-8h8v8M7 25v8h8m10 0h8v-8"/><rect x="15" y="15" width="10" height="10" rx="2" stroke-width="2.5"/>',
    clear:'<path d="M5 10h30m-21 0 2-5h8l2 5m-17 0 2 24h18l2-24m-14 7v10m6-10v10"/>',
    settings:'<path d="M6 12h28M6 28h28"/><circle cx="14" cy="12" r="5" fill="var(--btn-paper,#fff)"/><circle cx="26" cy="28" r="5" fill="var(--btn-paper,#fff)"/>',
    help:'<circle cx="20" cy="20" r="15"/><path d="M14.5 16a5.6 5.6 0 1 1 8.8 4.5Q20 22 20 24"/><circle cx="20" cy="29" r="1.9" fill="currentColor" stroke="none"/>',
    next:'<path d="M7 20h25M23 10l10 10-10 10"/>',
    play:'<path d="M10 8q0-4 4-2l20 12q3 2 0 4L14 34q-4 2-4-2z" fill="currentColor"/>',
    sound:'<path d="M5 14h7l10-8v28l-10-8H5Zm23 1q4 5 0 10m4-16q10 11 0 22"/>',
    check:'<path d="m7 21 9 9L34 9" stroke-width="5"/>',
    list:'<rect x="5" y="5" width="12" height="12" rx="3"/><rect x="23" y="5" width="12" height="12" rx="3"/><rect x="5" y="23" width="12" height="12" rx="3"/><rect x="23" y="23" width="12" height="12" rx="3"/>',
    bucket:'<path d="m5 22 15-15 13 14-15 14q-2 2-4 0l-9-9q-2-2 0-4Z" fill="#d1f0ff"/><path d="M6 21q6 2 11 0t13 0L18 33q-2 2-4 0l-9-9Z" fill="var(--co-ink,#ff6984)" stroke="none"/><path d="M16 16C12-2 7 0 7 8v6M18 5l16 16"/><path d="M33 24q-9 12 0 12t0-12" fill="var(--co-ink,#ff6984)"/>',
    pen:'<path d="m5 35 3-12L27 4q2-2 4 0l5 5q2 2 0 4L17 32Z" fill="#ffe5b5"/><path d="m8 23 9 9 16-16-9-9Z" fill="#ffc756"/><path d="M24 7l3-3q2-2 4 0l5 5q2 2 0 4l-3 3Z" fill="#ff8695"/><path d="m14 25 11-11" stroke="#fffcdb"/><path d="M6 34l1-5 4 4Z" fill="#39475b"/>',
    eraser:'<path d="M5 27q-3-3 0-6L22 5q3-3 6 0l7 7q3 3 0 6L18 34h-6z" fill="#ff95aa"/><path d="m13 14 13 13-8 7h-6l-7-7q-3-3 0-6z" fill="#fff5e3"/><path d="M18 34h17M22 11l3-3" stroke-width="2"/>',
    mix:'<path d="M13 7Q-4 29 12 34Q29 32 13 7" fill="#fa7690"/><path d="M27 5Q10 26 26 31Q44 30 27 5" fill="#5cc8ef"/><path d="M20 16q-7 12 0 17 7-5 0-17" fill="#ad8be8"/><path d="M7 24l2-5M25 17l2-4" stroke="white"/>',
    shapes:'<circle cx="12" cy="12" r="8" fill="#ff8895"/><path d="M29 3 19 20h19Z" fill="#ffd571"/><rect x="8" y="21" width="16" height="15" rx="3" fill="#6ed3bd"/><path d="M31 26v9m-4.5-4.5h9"/>',
    border:'<rect x="4" y="5" width="32" height="30" rx="7" fill="#fff"/><path d="M10 21Q15 8 21 14T31 20Q30 32 21 30T10 21" fill="#64d4b5"/><path d="M13 21l5 4 9-10"/>',
    hand:'<path d="M12 20V9a3 3 0 0 1 6 0v9V5a3 3 0 0 1 6 0v13-10a3 3 0 0 1 6 0v12-6a3 3 0 0 1 6 0v9q0 14-13 14c-8 0-10-3-13-7l-6-8c-2-5 2-7 5-4l5 5Z" fill="#ffdfac"/>',
    line:'<path d="M6 32 33 7" stroke-width="5"/><circle cx="6" cy="32" r="4" fill="#61caba"/><circle cx="33" cy="7" r="4" fill="#ffcb57"/>',
    circle:'<circle cx="20" cy="20" r="14" stroke-width="4"/><circle cx="31" cy="12" r="4" fill="#ffb854"/>',
    rainbow:'<path d="M3 30a17 17 0 1 1 34 0h-5a12 12 0 1 0-24 0Z" fill="#ff8591"/><path d="M8 30a12 12 0 1 1 24 0h-5a7 7 0 1 0-14 0Z" fill="#ffcf58"/><path d="M13 30a7 7 0 1 1 14 0h-4a3 3 0 1 0-6 0Z" fill="#55cebd"/>',
    picker:'<path d="m6 35 2-9 14-14 7 7-14 14Z" fill="#94dcf6"/><path d="m17 13 10-9a6.4 6.4 0 0 1 9 9L27 23Z" fill="#b9a5ef"/><path d="m14 31-7 3 1-7 7-7 7 3Z" fill="#ff8297" stroke="none"/>',
    blur:'<circle cx="21" cy="20" r="16" stroke-dasharray="1 6" fill="#e0e8fd"/><circle cx="21" cy="20" r="9" fill="#a491e8" stroke="none"/>',
    smudge:'<path d="M35 7C16 7 5 13 5 24s15 12 20 2c2-6-6-8 10-19Z" fill="#8fe1e4"/><path d="M14 24q2-7 9-9" stroke="#fff"/>',
    star:'<path d="m20 3 6 11 12 2-9 9 2 12-11-6-11 6 2-12-9-9 12-2Z" fill="#ffd165"/>',
    heart:'<path d="M20 35Q3 24 3 14C3 4 16 1 20 11 25 1 37 4 37 14Q37 24 20 35" fill="#ff8298"/>',
    triangle:'<path d="M20 4 37 34H3Z" fill="#7bdab7"/>',
    square:'<rect x="6" y="6" width="28" height="28" rx="5" fill="#80bef9"/>',
    dino:'<path d="M16 11Q17 1 22 7Q27 0 29 9Q38 6 34 15Q41 19 34 23L26 23Z" fill="#ffd370"/><path d="M28 33Q26 29 29 24C39 4 11 1 10 16 0 18 2 32 17 29L16 35Q21 38 28 33Z" fill="#82d8a4"/><path d="M13 24q5 3 9-2M9 21h.1"/><ellipse cx="20" cy="15" rx="2.1" ry="2.9" fill="#163851" stroke="none"/><circle cx="26" cy="20" r="2.3" fill="#f99d91" stroke="none"/>',
    astro:'<circle cx="20" cy="19" r="17" fill="#a4c1f3"/><path d="M6 24q0-6 3-8V10l6 3q5-2 10 0l6-3v6q4 6 3 8C32 37 8 36 6 24" fill="#ffc890"/><path d="M14 21v1m12-1v1m-8 2q2 3 4 0M12 33q8 4 16 0" stroke-width="2.5"/><path d="M12 8q4-3 9-2" stroke="white"/>',
    castle:'<path d="M13 34V13h14v21z" fill="#ffd371"/><path d="M10 14 19 3l10 11Z" fill="#e38099"/><path d="M4 35V21h4v3h4v-3h4v5h8v-5h4v3h4v-3h4v14Z" fill="#a1d9f8"/><path d="M16 35v-2a4 4 0 0 1 8 0v2M20 18v1" fill="white"/>',
    cake:'<path d="M7 21h26l-5 15H12Z" fill="#ffce72"/><path d="M16 27l1 5m7-5-1 5"/><path d="M4 19q0-5 6-6 0-4 6-5h8q6 0 6 5 7 1 6 7t-8 2q-4 5-8 0-5 5-8 0-8 4-8-3Z" fill="#ffb5cc"/><path d="m13 17 2-1m10 1 2 2" stroke="white"/><circle cx="20" cy="8" r="5" fill="#ff657d"/>',
    dot:'<circle cx="20" cy="20" r="15" fill="#cbacfc"/>'
  };
  const colour=['house','paper','fold','palette','album','newCard','song','box','receipt','question','rest','cases','print','dino','astro','castle','cake','hint','bucket','pen','eraser','mix','shapes','hand','line','circle','border','rainbow','picker','blur','smudge','star','heart','triangle','square','dot'];
  function svg(name){
    const data=shapes[name],toy=colour.includes(name);
    return data?'<svg class="button-art'+(toy?' art-painted':'')+'" viewBox="0 0 40 40" aria-hidden="true" focusable="false" fill="none" stroke="'+(toy?'#253f57':'currentColor')+'" stroke-width="'+(toy?'2.15':'3.25')+'" stroke-linecap="round" stroke-linejoin="round">'+data+'</svg>':''
  }
  function draw(el,name=el.dataset.art){
    if(!shapes[name])return;
    const icon=el.querySelector(':scope > .button-art');
    if(icon&&name===el.dataset.art)return;
    icon?.remove();el.dataset.art=name;el.insertAdjacentHTML('afterbegin',svg(name))
  }
  function paint(box){box.querySelectorAll('button[data-art]').forEach(b=>draw(b))}
  return {svg,draw,paint}
})();

// Each toolbar owns its controls. Never observe the drawing surfaces, clock,
// coins, animation frames, keyboard inputs or game grids.
(()=>{
  'use strict';
  const box='.topbar,.bk-bar,.quest-bar';
  const byId={
    'settings-open':'settings','settings-back':'close','reading-test':'sound','set-traveler':'star',
    'oe-idea':'hint','pn-idea':'hint','cl-idea':'hint','kz-undo':'undo','kz-quiz':'star',
    'kr-map-btn':'fold','cl-bread':'receipt','cl-quizbtn':'star','pn-free':'song','pn-gift':'box',
    'pn-echo':'sound','pn-retry':'retry','pad-arrange':'song','sampler-clear':'clear',
    'abc-map':'fold','kt-map':'fold','hg-map':'fold','kj-map':'fold','abc-next':'next','kj-say':'sound'
  };
  const byAction={home:'house',targets:'palette',book:'paper',levels:'list',practice:'song'};
  function kind(b,txt){
    if(b.dataset.art||b.classList.contains('more-action'))return '';
    if(b.classList.contains('back-to-samples163'))return 'back';
    if(b.matches('.homebtn,[data-go="home"],[data-s=exit]')||/^[⌂🏠].*ホーム/u.test(txt))return 'house';
    if(b.matches('.mode-help,.guide-launch'))return 'question';
    if(b.matches('.friend-tip'))return 'hint';
    if(b.matches('.more-tools'))return 'open';
    if(b.matches('.studio-primary'))return 'newCard';
    if(txt.includes('カードちょう'))return 'album';
    if(b.closest('.quest-bar')){
      if(txt.includes('もどる'))return 'back';
      if(txt.includes('おやすみ'))return 'rest';
      if(txt.includes('パス'))return 'next';
    }
    if(b.matches('.bk-bar [data-act=close]'))return 'cases';
    return byId[b.id]||byAction[b.dataset.act]||''
  }
  function skin(b){
    if(!b||b.classList.contains('more-action')||b.closest('#scr-romaji,#scr-coloring'))return;
    if(b.dataset.art){ButtonArt.draw(b);return}
    // Leave buttons that have custom art, drawings, counters, nested labels or tool previews alone.
    if(b.firstElementChild)return;
    const text=b.textContent.trim(),pic=kind(b,text);
    if(!pic)return;
    let label=text.replace(/^(?:⭐|🗺|🏠|🧽|🔊|🎵|🔄|★|▣|▦|⌂|✕|⚙|♪|♫|↶|↩|⏭|？)\uFE0F?\s*/u,'');
    if(pic==='open'||b.id==='abc-next')label=label.replace(/\s*[▾▶]$/,'');
    const art=ButtonArt.svg(pic);if(!art)return;
    if(!label&&!b.getAttribute('aria-label'))b.setAttribute('aria-label',pic==='house'?'ホーム':text);
    b.dataset.glyph=pic;
    if(!label)b.classList.add('solo-icon');
    if(b.textContent!==label)b.textContent=label;
    b.insertAdjacentHTML(b.id==='abc-next'||pic==='open'?'beforeend':'afterbegin',art)
  }
  function decorate(bar){
    for(const b of bar.querySelectorAll('button'))skin(b)
  }
  let scope;
  const refresh=new MutationObserver(items=>{
    const controls=new Set();
    for(const item of items){
      if(item.target.nodeType===1&&item.target.matches('button')&&item.target.isConnected)controls.add(item.target);
      for(const child of item.addedNodes)if(child.nodeType===1&&child.matches('button'))controls.add(child)
    }
    for(const el of controls)skin(el)
  });
  function observe(){
    refresh.disconnect();
    if(!scope)return;
    for(const bar of scope.querySelectorAll(box)){
      decorate(bar);
      refresh.observe(bar,{childList:true,subtree:true})
    }
  }
  const screens=new MutationObserver(records=>{
    if(records.some(r=>[...r.addedNodes].some(el=>el.nodeType===1&&(el.matches(box)||el.querySelector(box)))))observe()
  });
  function enter(id){
    screens.disconnect();refresh.disconnect();
    scope=id==='home'||id==='coloring'||id==='romaji'?null:document.getElementById('scr-'+id);
    if(!scope)return;
    observe();
    if(['journey','spark','mix','ear','bakery','quest','shop','collection'].includes(id))
      screens.observe(scope,{childList:true})
  }
  document.addEventListener('asobi-enter',e=>enter(e.detail));
  document.addEventListener('DOMContentLoaded',()=>{
    for(const b of document.querySelectorAll('#settings-open,#settings-back,#reading-test,.guide-launch'))skin(b);
    for(const h of document.querySelectorAll('#settings-title, .settings-row strong')){
      const control=h.closest('.settings-row')?.querySelector('input,button');
      const name=({'set-level':'sound','set-still':'play','set-sound':'sound','set-music':'song','set-speech':'paper',
        'set-calm':'rest','rush-break':'hand','set-traveler':'star'})[control?.id]||'settings';
      if(h.firstChild?.nodeType===3)h.firstChild.data=h.firstChild.data.replace(/^(?:⚙|♫|🔊|🗣|🌙)\uFE0F?\s*/u,'');
      h.insertAdjacentHTML('afterbegin',ButtonArt.svg(name));
      if(control?.tagName==='BUTTON'){
        h.id='label-'+control.id;control.setAttribute('aria-labelledby',h.id+' '+control.id)
      }
    }
    enter('home')
  })
})();
