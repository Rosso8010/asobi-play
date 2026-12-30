/* Small, optional side activities. They never update the main score. */
const Playroom=(()=>{
  function toy(i,music=false){
    const el=document.createElement('i');el.className='plush'+(music?' music':'');
    el.style.backgroundPosition=(i%3)*50+'% '+Math.floor(i/3)*50+'%';el.setAttribute('aria-hidden','true');return el;
  }
  function wordPic(i){
    if(i<3)return toy(i);
    const n=i<19?4:3,j=i<19?i-3:i-19,el=toy(0),step=100/(n-1);
    el.style.backgroundImage='url('+(n===4?'words-one':'words-two')+'.webp)';
    el.style.backgroundSize=n*100+'% '+n*100+'%';
    el.style.backgroundPosition=j%n*step+'% '+Math.floor(j/n)*step+'%';return el;
  }
  function dialog(title,defer=false){
    const d=document.createElement('dialog');d.className='play-dialog';
    d.innerHTML='<button class="close-play">とじる ×</button><h2></h2><div class="play-row"></div><p role="status"></p>';
    d.querySelector('h2').textContent=title;d.querySelector('button').onclick=()=>d.close();
    d.onclose=()=>{d.querySelector('video')?.pause();d.remove()};
    document.body.append(d);if(!defer)d.showModal();return d;
  }
  function btn(parent,caption,action){
    const b=document.createElement('button');b.type='button';b.textContent=caption;b.onclick=action;parent.append(b);return b;
  }
  function homeButtons(){
    document.querySelectorAll('.screen:not(#scr-quest) .homebtn[data-go="home"]').forEach(b=>{
      b.setAttribute('aria-label','ホームへ');
      b.textContent=b.textContent.includes('ホーム')?'⌂ ホーム':'⌂';
      b.classList.add('house-key');
    })
  }
  document.addEventListener('DOMContentLoaded',homeButtons);
  function reading(cfg,items,index,go){
    const abc=cfg.screen==='abc',it=items[index];
    const d=dialog(abc?it.word.split('…').pop()+' は どっち？':it.word.split('…').pop()+' の はじめは？');
    const row=d.querySelector('.play-row'),note=d.querySelector('p');
    const other=(index+1+Math.floor(Math.random()*(items.length-2)))%(items.length-1);
    function hear(){speak(abc?it.word.split('…').pop():it.say,cfg.lang,.82)}
    btn(d,'♪ もういちど',hear);
    (Math.random()<.5?[index,other]:[other,index]).forEach(i=>{
      const b=btn(row,abc?'':items[i].ch,()=>{
        const ok=i===index;
        note.textContent=ok?'ぴったり！　'+it.word:'もうひとつも みてみよう';
        sfx(ok?'yay':'pop');b.disabled=true;
        if(ok){row.querySelectorAll('button').forEach(x=>x.disabled=true);btn(d,'つぎの もじへ →',()=>{d.close();go()})}
      });
      if(abc){b.append(wordPic(i));b.setAttribute('aria-label',items[i].word)}
    });
    hear();
  }
  function compare(select,son=false){
    const pair=son?['ン','ソ']:['シ','ツ'];
    const d=dialog(son?'ソ と ン　ながい せんを みよう':'シ と ツ　ながい せんを みよう');
    const movie=document.createElement('video');
    movie.playsInline=true;movie.muted=true;movie.controls=true;movie.src=son?'kana-son.mp4':'kana-pair.mp4';
    const row=d.querySelector('.play-row');row.before(movie);
    if(!PREF.calm&&!matchMedia('(prefers-reduced-motion:reduce)').matches)movie.play().catch(()=>{});
    const note=d.querySelector('p');
    note.textContent=son?'ソ は うえから ↙　　ン は したから ↗':'シ は したから ↗　　ツ は うえから ↙';
    const target=pair[Math.random()<.5?0:1];
    btn(d,'♪ どっちかな？',()=>{
      movie.pause();speak(target,'ja-JP',.78);
      note.textContent='きこえた もじを えらぼう';
      if(!PREF.speech)note.textContent=target===pair[0]?'したから ↗ は どっち？':'うえから ↙ は どっち？';
      row.replaceChildren();
      for(const c of son?['ソ','ン']:pair)btn(row,c,()=>{
        if(c===target){d.close();select(c)}else note.textContent='ながい せんの むきを くらべよう'
      })
    });
    for(const c of son?['ソ','ン']:pair)btn(row,c+' を かく',()=>{d.close();select(c)});
  }
  return {toy,wordPic,dialog,btn,reading,compare};
})();
