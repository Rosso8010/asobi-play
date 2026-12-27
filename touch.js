// One visual response per contact. Game-specific controls retain pointer capture.
window.Feel=(()=>{
  const down=new Map(), buses=new WeakMap(), os=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>PREF.still||os.matches;
  const light=()=>document.body.classList.contains('light-effects');
  let quiet=false,last=-Infinity,checking=false;
  function output(c){
    if(!buses.has(c)){
      const g=c.createGain();g.gain.value=PREF.volume;g.connect(c.destination);buses.set(c,g);
    }
    return buses.get(c);
  }
  function media(a,vol=1){a.volume=vol*PREF.volume;if(!PREF.volume)a.muted=true;return a}
  function click(){
    const now=performance.now();if(now-last<65||!PREF.volume||!PREF.sound)return;
    last=now;tone(675,390,.047,'sine',.087);
  }
  function apply(){
    const s=still(),b=document.getElementById('set-still'),c=document.getElementById('set-calm');
    document.body.classList.toggle('motion-off',s);
    b.textContent=s?'停止中':'動きあり';b.setAttribute('aria-pressed',String(s));
    b.disabled=os.matches;if(os.matches)b.textContent='端末で停止';
    if(s&&!quiet){PREF.gentle=PREF.calm;PREF.calm=true}
    if(!s&&quiet){PREF.calm=PREF.gentle;delete PREF.gentle}
    c.disabled=s;quiet=s;
    const pct=Math.round(PREF.volume*100);
    document.getElementById('set-level').value=pct;
    document.getElementById('level-text').textContent=pct+'%';
    if(window.AC&&buses.has(AC))buses.get(AC).gain.setTargetAtTime(PREF.volume,AC.currentTime,.008);
  }
  function release(e){
    const b=down.get(e.pointerId);if(!b)return;
    down.delete(e.pointerId);
    if(!Array.from(down.values()).includes(b))b.removeAttribute('data-contact');
  }
  function clear(){for(const b of down.values())b.removeAttribute('data-contact');down.clear()}
  // Only sample short bursts. Never lower drawing resolution or sound quality.
  let lastProbe=-Infinity;
  function probe(){
    if(checking||light()||performance.now()-lastProbe<20000)return;
    checking=true;lastProbe=performance.now();
    let prev=0,n=0,slow=0;
    function step(t){
      if(prev&&t-prev>27)slow++;
      prev=t;if(++n<25&&!document.hidden)return requestAnimationFrame(step);
      checking=false;if(slow>=12)document.body.classList.add('light-effects');
    }
    requestAnimationFrame(step);
  }
  function bind(){
    if(savedPref?.gentle!=null)PREF.calm=!!savedPref.gentle;
    if(navigator.hardwareConcurrency<=2)document.body.classList.add('light-effects');
    document.getElementById('set-still').onclick=()=>{PREF.still=!PREF.still;applyPrefs();savePrefs();if(still())CONF.clear()};
    os.addEventListener?.('change',applyPrefs);
    const slider=document.getElementById('set-level');
    slider.oninput=()=>{PREF.volume=Number(slider.value)/100;apply();if(!PREF.volume)RushStudio.stop()};
    slider.onchange=()=>{savePrefs();click()};
    document.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      probe();release(e);
      const b=e.target.closest('button,[role=button],[data-zone]');
      if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')return;
      down.set(e.pointerId,b);b.setAttribute('data-contact','');
      if(b.matches('.isle,.pilot,.routes button,.ferry button,.port-close,#kz-stencil,.railAlbum button'))click();
      // Keep the finger clear of the symbol, without changing the hit area.
      if(!still()&&!light()&&b.matches('.mode-help,.topbar button,.picks button,.feature button,.stencil-grid button,.ds-print button,.ks-compare-choices button,#ks-answers button,#kr-tools button')){
        const art=b.querySelector('.emblem,svg,canvas,img');
        if(art&&art.animate)art.animate([{translate:'0 0'},{translate:'0 -5px',offset:.4},{translate:'0 0'}],{duration:180,easing:'ease-out'});
      }
    },true);
    for(const n of ['pointercancel','pointerup','lostpointercapture'])window.addEventListener(n,release,true);
    window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
    document.addEventListener('click',e=>{
      if(e.target.closest('.topbar button:not([data-go]),.settings-toggle,#settings-close,.home-settings,.kz-view button,.pace-sheet button'))click();
    });
  }
  // Local acknowledgement in the contact area instead of a full-window particle canvas.
  function launch(rect){
    if(still()||light()||PREF.calm||!Element.prototype.animate)return;
    const halo=document.createElement('i');
    halo.className='arrival';halo.ariaHidden='true';
    halo.style.left=(rect.left+rect.width/2-26)+'px';
    halo.style.top=(rect.top+rect.height/2-26)+'px';document.body.appendChild(halo);
    const pulse=halo.animate([{opacity:.95,scale:.62},{opacity:0,scale:1.55}],{duration:210,easing:'ease-out'});
    pulse.oncancel=pulse.onfinish=()=>halo.remove()
  }
  return {apply,bind,still,light,click,output,media,launch};
})();
