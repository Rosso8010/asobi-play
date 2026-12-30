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
    b.textContent=s?'停止中':'動きあり';b.setAttribute('aria-pressed',String(!s));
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
    for(const active of down.values())if(active===b)return;
    b.removeAttribute('data-contact');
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
  // Browser scroll setters can force layout of the entire newly opened screen.
  // Track only which scroll containers have moved, without reading geometry.
  const scrolled=new WeakSet();
  function rewind(el,horizontal=false){
    if(!el||!scrolled.delete(el))return;
    if(horizontal)el.scrollLeft=0;else el.scrollTop=0
  }
  function bind(){
    document.addEventListener('scroll',e=>{
      if(e.target.nodeType===1)scrolled.add(e.target)
    },{capture:true,passive:true});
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
      if(b.matches('.isle,.pilot,.routes button,.ferry button,.port-close,.topbar .more-tools,.topbar .mode-help,.topbar .pace-button,.guide-launch,#settings-open,#settings-back,#kz-stencil,.railAlbum button'))click();
      // Keep the finger clear of the symbol, without changing the hit area.
      if(!still()&&!light()&&!PREF.calm&&b.matches('.mode-help,.topbar button,.picks button,.feature button,.stencil-grid button,.ds-print button,.ks-compare-choices button,#ks-answers button,#kr-tools button')){
        const art=b.querySelector('.emblem,svg,canvas,img');
        if(art&&art.animate)art.animate([{translate:'0 0'},{translate:'0 -3px',offset:.4},{translate:'0 0'}],{duration:145,easing:'ease-out'});
      }
    },true);
    for(const n of ['pointercancel','pointerup','lostpointercapture'])window.addEventListener(n,release,true);
    window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
    window.addEventListener('pagehide',clear);
    document.addEventListener('asobi-enter',clear);
    // Avoid orphaned rings when an iPadOS system gesture interrupts a pointer.
    document.addEventListener('pointerout',e=>{if(!e.relatedTarget&&!e.target.hasPointerCapture?.(e.pointerId))release(e)},true);
    document.addEventListener('pointerleave',e=>{if(down.get(e.pointerId)===e.target&&!e.target.hasPointerCapture?.(e.pointerId))release(e)},true);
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
  // Keep taps native. Only commit a drag that ends at its destination.
  // No window listeners survive the gesture, even if a dialog goes away.
  function carry(surface,selector,pickup){
    let active=null,suppress=false,ignored=null;
    const end=(e,canceled=false)=>{
      const a=active;
      if(!a||e?.pointerId!=null&&a.id!==e.pointerId)return;
      active=null;a.cleanups.forEach(fn=>fn());
      if(a.b.hasPointerCapture?.(a.id))a.b.releasePointerCapture(a.id);
      suppress=a.moving||canceled;
      if(a.moving)a.job.stop(canceled?null:e);
    };
    function move(e){
      const a=active;
      if(!a||e.pointerId!==a.id)return;
      if(!a.moving){
        if((e.clientX-a.x)**2+(e.clientY-a.y)**2<100)return;
        a.moving=true;
        a.job=pickup(a.b,a.x,a.y);
        if(!a.job){a.moving=false;end(null,true);return}
      }
      a.job.move(e);
    }
    const cancel=e=>end(e,true);
    surface.addEventListener('pointerdown',e=>{
      // A later tap may target a sibling (e.g. a ship after moving one star).
      if(!active&&e.isPrimary&&e.button===0){suppress=false;ignored=null}
      const b=e.target.closest(selector);
      if(!b||b.disabled||e.button!==0)return;
      if(active||!e.isPrimary){ignored=e.pointerId;e.preventDefault();return}
      suppress=false;ignored=null;
      const a=active={b,x:e.clientX,y:e.clientY,id:e.pointerId,moving:false,cleanups:[]};
      const on=(node,type,listener)=>{
        node.addEventListener(type,listener,true);
        a.cleanups.push(()=>node.removeEventListener(type,listener,true))
      };
      try{b.setPointerCapture(a.id)}catch{}
      on(window,'pointermove',move);on(window,'pointerup',end);
      on(window,'pointercancel',cancel);on(b,'lostpointercapture',cancel);
      on(window,'resize',cancel);on(window,'blur',ev=>{if(ev.target===window)cancel(ev)});
      on(document,'visibilitychange',cancel);on(document,'asobi-enter',cancel);
      const dialog=b.closest('dialog');if(dialog)on(dialog,'close',cancel);
      on(document,'keydown',ev=>{if(ev.key==='Escape'&&a.moving){ev.preventDefault();cancel(ev)}})
    });
    surface.addEventListener('click',e=>{
      if((active||suppress||ignored!=null&&e.pointerId===ignored)&&e.detail){
        e.preventDefault();e.stopImmediatePropagation()
      }
    },true);
    return ()=>cancel(null)
  }
  function playTouch(kind){
    if(!PREF.volume||!PREF.sound)return;
    const t=performance.now();
    if(t-last<48&&kind!=='place')return;
    last=t;
    if(kind==='place')tone(460,230,.083,'sine',.116);
    else if(kind==='lift')tone(310,470,.048,'sine',.065);
    else if(kind==='tick')tone(570,655,.036,'sine',.048);
    else tone(335,265,.062,'sine',.054)
  }
  return {apply,bind,still,light,click,output,media,launch,carry,playTouch,rewind};
})();
