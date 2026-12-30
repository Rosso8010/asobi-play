/* Interactive exhibits. Free inspection never mutates the star or collection state. */
'use strict';
window.Curator=(()=>{
  const el=(tag,cls,text)=>{
    const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e
  };
  const button=(parent,name,fn,cls)=>{
    const b=Playroom.btn(parent,name,fn);if(cls)b.className=cls;return b
  };
  const planetNames=['すいせい','きんせい','ちきゅう','かせい','もくせい','どせい','てんのうせい','かいおうせい'];
  const reading=x=>x.reading||(/^planet-/.test(x.id)?planetNames[x.index]:x.name);
  const artLabel=x=>reading(x)===x.name?x.name:reading(x)+'　'+x.name;
  function catalog({items,series,sprite,has,select,demo,days}){
    const d=Playroom.dialog('みほんを えらぼう'),panel=d.querySelector('.play-row'),msg=d.querySelector('p');
    d.classList.add('specimen-catalog');d.setAttribute('aria-label','みほんを えらぶ');
    msg.textContent='★ は じぶんの てんじ。どれでも ためせるよ';
    panel.before(msg);
    const list=el('div','sample-pages');panel.before(list);
    let ownedOnly=false,page=0,current=items;
    const size=8;
    const all=button(panel,'ぜんぶ',()=>view(false));
    const mine=button(panel,'★ じぶんの',()=>view(true));mine.disabled=!items.some(has);
    if(days)days.forEach((x,i)=>button(panel,i?'きょう':'きのう',()=>{d.close();select(x)}));
    const back=button(panel,'←',()=>{page--;paint()});back.setAttribute('aria-label','まえの ページ');
    const count=el('strong');panel.append(count);
    const next=button(panel,'→',()=>{page++;paint()});next.setAttribute('aria-label','つぎの ページ');
    function view(picked){
      ownedOnly=picked;current=picked?items.filter(has):items;
      page=Math.max(0,Math.floor(current.findIndex(x=>x.id===demo?.id)/size));paint()
    }
    function paint(){
      list.replaceChildren();all.setAttribute('aria-pressed',!ownedOnly);mine.setAttribute('aria-pressed',ownedOnly);
      back.disabled=!page;next.disabled=(page+1)*size>=current.length;count.textContent=(page+1)+' / '+Math.ceil(current.length/size);
      for(const x of current.slice(page*size,(page+1)*size)){
        const b=button(list,'',()=>{d.close();select(x)},'catalog-item');
        b.dataset.sample=x.id;b.setAttribute('aria-label',artLabel(x)+(has(x)?' じぶんの てんじ':' みほん'));
        b.append(sprite(x,series),el('span','',reading(x)));
        if(has(x))b.append(el('b','','★'));
        if(demo?.id===x.id)b.setAttribute('aria-current','true')
      }
    }
    view(false)
  }
  function specimens(options){
    const {series,items,select,sprite,has}=options;
    const deck=el('div','specimen-wheel');
    const prev=button(deck,'‹',()=>step(-1),'specimen-step');prev.setAttribute('aria-label','まえの みほん');
    const main=button(deck,'',()=>catalog({...options,demo,select:choose}),'specimen-focus');
    const next=button(deck,'›',()=>step(1),'specimen-step');next.setAttribute('aria-label','つぎの みほん');
    let touch=null,blockClick=false;
    main.addEventListener('pointerdown',e=>{
      if(e.button!==0||touch)return;
      blockClick=false;touch={id:e.pointerId,x:e.clientX,y:e.clientY};main.setPointerCapture(e.pointerId)
    });
    const clear=()=>{touch=null;main.style.removeProperty('--pull163')};
    main.addEventListener('pointermove',e=>{
      if(e.pointerId!==touch?.id)return;
      const dx=Math.max(-45,Math.min(45,e.clientX-touch.x));
      if(!Feel.still()&&!PREF.calm)main.style.setProperty('--pull163',dx+'px')
    });
    main.addEventListener('pointerup',e=>{
      if(e.pointerId!==touch?.id)return;
      const dx=e.clientX-touch.x,dy=e.clientY-touch.y;clear();
      blockClick=Math.hypot(dx,dy)>16;
      if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy))step(dx>0?-1:1)
    });
    for(const type of ['pointercancel','lostpointercapture'])main.addEventListener(type,e=>{if(e.pointerId===touch?.id)clear()});
    main.addEventListener('click',e=>{
      if(blockClick&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
      blockClick=false
    },true);
    let demo;
    function step(by){
      choose(items[(items.indexOf(demo)+by+items.length)%items.length]);sfx('pop')
    }
    function choose(x){
      // Daily picks can come from a separately created array of specimens.
      x=items.find(item=>item.id===x.id)||x;
      demo=x;main.dataset.sample=x.id;main.replaceChildren();
      main.setAttribute('aria-label',artLabel(x)+'。みほんを えらびなおす');
      const name=el('span','sample-name');
      name.append(el('small','',has(x)?'★ じぶんの てんじ':'みほん　'+(items.indexOf(x)+1)+' / '+items.length),el('b','',reading(x)),el('small','browse','▦　えらぶ'));
      main.append(sprite(x,series),name);select(x)
    }
    choose(options.demo);return deck
  }
  const borders=[1,7,14,23,30,35,39,46,47];
  function labelRegion(stage,x){
    const zoom=stage.querySelector('.area-open'),group=stage.querySelector('.regions157');if(!zoom||!group)return;
    zoom.textContent='⌖ '+x.name+'を さがす';zoom.dataset.focus=x.id;
    const i=borders.findIndex(n=>Number(x.id.slice(3))<=n);
    [...group.children].forEach((b,k)=>{
      b.classList.toggle('marked160',i===k);
      b.querySelector('.region-pin164')?.remove();
      if(i===k)b.prepend(el('span','region-pin164','⌖'))
    });
    const map=stage.querySelector('.collection-map>svg');
    if(map){
      map.querySelector('.sample164')?.classList.remove('sample164');
      map.querySelector('path[data-pref="'+x.id+'"]')?.classList.add('sample164')
    }
  }
  function region(zoom,group){
    const i=borders.findIndex(n=>Number(zoom.dataset.focus.slice(3))<=n);
    group.children[i]?.click()
  }
  // Inspect an island without moving or stretching it in relation to other rings.
  function loupe(parent,svg,sprite){
    const box=el('div','island-frame');svg.before(box);box.append(svg);
    const controls=el('div','island-buttons');box.append(controls);
    const all=button(controls,'ちほう',()=>{state=0;show()});
    const outline=button(controls,'かたち',()=>{state=1;show()});
    const island=button(controls,'しま ＋',()=>{if(state===2)spot=(spot+1)%rings.length;state=2;show()});
    const lens=el('div','island-lens');box.prepend(lens);
    const label=el('strong','island-label');box.append(label);
    // A single-region name leaves no large target for its smaller islands.
    // Keep the real map, plus one directly selectable outline per coast ring.
    const list=parent.querySelector('.area-list'),side=el('div','atlasSide164');
    list.before(side);side.append(list);
    const shelf=el('section','isles164'),heading=el('div','islesTop164'),pieces=el('div','islesGrid164');
    heading.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#174e68" stroke-width="3.8" stroke-linecap="round"><path d="M27 29l13 13" stroke-width="8"/><circle cx="19" cy="19" r="15" fill="#c2edee"/><path d="M12 19h14M19 12v14"/></g></svg><b>しまを のぞこう</b><small>１つずつ おおきく みえるよ</small>';
    shelf.append(heading,pieces);shelf.hidden=true;side.append(shelf);
    function stamps(){
      pieces.replaceChildren();
      const single=choice&&!list.classList.contains('paired164')&&rings.length>1;
      shelf.hidden=!single;side.classList.toggle('atlasSingle164',!!single);
      if(!single)return;
      pieces.style.setProperty('--isles-count',rings.length);
      pieces.style.setProperty('--isles-columns',rings.length>5?Math.ceil(rings.length/2):rings.length);
      rings.forEach((ring,i)=>{
        const btn=button(pieces,'',()=>{
          const same=state===2&&spot===i;
          spot=i;state=same?0:2;show();Feel.playTouch('tick')
        });
        btn.setAttribute('aria-label',choice.reading+'、ちずの '+(i+1)+'ばんを おおきく みる');
        btn.dataset.isle=i;
        const xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
        const w=Math.max(...xs)-x,h=Math.max(...ys)-y,pad=Math.max(w,h)*.11+.05;
        const view=document.createElementNS(svg.namespaceURI,'svg'),path=document.createElementNS(svg.namespaceURI,'path');
        view.setAttribute('viewBox',[x-pad,y-pad,w+pad*2,h+pad*2].join(' '));view.setAttribute('aria-hidden','true');
        path.setAttribute('d','M'+ring.map(p=>p.join(',')).join('L')+'Z');
        path.setAttribute('vector-effect','non-scaling-stroke');
        view.append(path);btn.append(el('b','',String(i+1)),view)
      })
    }
    let choice,state=0,spot=0,rings=[];
    function show(){
      lens.replaceChildren();svg.style.display=state?'none':'';lens.hidden=!state;
      outline.disabled=!choice;island.disabled=rings.length<2;
      if(!shelf.hidden)for(const [i,b] of Array.from(pieces.children).entries())b.setAttribute('aria-pressed',state===2&&i===spot);
      lens.classList.toggle('atlasClose164',state===2&&!shelf.hidden);
      [all,outline,island].forEach((b,i)=>b.setAttribute('aria-pressed',state===i));
      if(!choice){label.textContent='♪ で なまえと かたちを しらべる';return}
      label.textContent=choice.reading+(state===2?'　'+(spot+1)+' / '+rings.length:'');
      if(!state)return;
      const art=sprite(choice,'japan');lens.append(art);
      if(state===2){
        const v=art.querySelector('svg'),ring=rings[spot];
        const path=v.querySelector('path');path.setAttribute('d','M'+ring.map(p=>p.join(',')).join('L')+'Z');
        const box=path.getBBox(),gap=Math.max(box.width,box.height)*.1+.01;
        v.setAttribute('viewBox',[box.x-gap,box.y-gap,box.width+2*gap,box.height+2*gap].join(' '));
        path.setAttribute('vector-effect','non-scaling-stroke');path.setAttribute('stroke-width','2');
        const whole=sprite(choice,'japan'),mini=whole.querySelector('svg');
        const circle=document.createElementNS(mini.namespaceURI,'circle');
        circle.setAttribute('cx',box.x+box.width/2);circle.setAttribute('cy',box.y+box.height/2);
        const r=mini.viewBox.baseVal;circle.setAttribute('r',Math.max(r.width,r.height)*.09);
        circle.setAttribute('fill','#ffb93c99');circle.setAttribute('stroke','#ad4416');circle.setAttribute('vector-effect','non-scaling-stroke');circle.setAttribute('stroke-width','2.5');
        if(!shelf.hidden){
          const margin=Math.max(r.width,r.height)*.115;
          mini.setAttribute('viewBox',[r.x-margin,r.y-margin,r.width+2*margin,r.height+2*margin].join(' '));
        }
        mini.append(circle);whole.classList.add('island-inset');lens.append(whole)
      }
    }
    show();
    return function focus(pref){
      if(pref?.id===choice?.id&&pref)return;
      choice=pref;spot=0;
      rings=pref?pref.rings.filter(r=>r.length>2).slice().sort((x,y)=>area(y)-area(x)):[];
      if(!choice||state===2&&rings.length<2)state=0;
      stamps();show()
    }
    function area(r){
      let a=0;
      for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]}
      return Math.abs(a)
    }
  }

  function animal(i){
    const colors=['#a7bbd0','#fff5da','#ffbf52','#fffaf4','#7fd4b2','#a9ce73','#ca865b','#fff6df','#bf865c','#fff8eb','#e6b175','#b68567'];
    const c=colors[i],ears=[
      '<circle cx="20" cy="21" r="16"/><circle cx="68" cy="21" r="16"/><g fill="#ffb4ae" stroke="none"><circle cx="20" cy="21" r="10"/><circle cx="68" cy="21" r="10"/></g>',
      '<path d="M30 29Q12 20 18 5Q27 17 35 15M57 29Q76 20 70 5Q61 17 53 15" fill="#ecd47f"/><path d="M35 27Q-1 10 4 29Q6 39 26 36M53 27Q90 10 84 29Q82 39 62 36" fill="#987249"/>',
      '<circle cx="21" cy="23" r="11"/><circle cx="67" cy="23" r="11"/>',
      '<path d="M36 30C37 -5 15 -4 22 29M52 30C51 -5 73 -4 66 29"/><path d="M30 27 27 13M58 27 61 13" stroke="#ef9795" stroke-width="5"/>',
      '<path d="M22 30Q7 28 7 13L30 21M66 30Q81 28 81 13L58 21"/><path d="M34 25 30 6M54 25 58 6" stroke-width="7"/><path d="M26 12 35 19M62 12 53 19" stroke-width="5"/>',
      '<path d="M48 69Q77 78 82 56Q85 48 79 43L71 63" />',
      '<path d="M18 32Q9 1 22 9L36 24M70 32Q79 1 66 9L52 24"/>',
      '<circle cx="19" cy="33" r="15" fill="#d09e63"/><circle cx="69" cy="33" r="15" fill="#d09e63"/>',
      '<circle cx="18" cy="43" r="13"/><circle cx="70" cy="43" r="13"/>',
      '<path fill="#ff7364" d="M28 25C13 11 29 4 35 12C39 -2 50 2 51 13Q70 4 62 25Z"/>',
      '<path d="M25 20Q4 18 5 46L28 43M62 20Q84 18 83 46L60 43" fill="#905d43"/>',
      '<path d="M19 28 16 10 35 21M68 28 72 10 53 21"/>'
    ][i];
    const band=i===2?'<path d="M38 18 44 32 50 18M24 22 33 32 30 18M64 22 55 32 58 18M14 43 25 50 15 52M74 43 63 50 74 52" fill="#544630" stroke="none"/>':
      i===4?'<ellipse cx="44" cy="55" rx="23" ry="13" fill="#fae690" stroke="none"/><path d="M34 51v2m20-2v2"/>':
      i===6?'<path d="M28 24Q36 3 56 20L36 32 38 24Z" fill="#88513f"/><path d="M42 30H47L51 51H37Z" fill="#fff0d6" stroke="none"/>':
      i===7?'<path d="M24 37Q3 25 28 20Q27 7 40 13Q50 4 56 17Q80 15 66 34Q54 27 47 34Q37 29 24 37Z" fill="#fff"/>':
      i===8?'<path d="M44 36C18 10 4 55 37 66Q62 70 69 42Q66 14 44 36Z" fill="#ffddb3" stroke="none"/>':
      i===1?'<ellipse cx="27" cy="31" rx="12" ry="10" fill="#795e4e" stroke="none"/>':
      i===10?'<circle cx="57" cy="36" r="13" fill="#ffe9bb" stroke="none"/>':'';
    const nose=i===11||i===1||i===6?'<ellipse cx="44" cy="55" rx="14" ry="9" fill="#ffb7a3"/><path d="M39 53v3m10-3v3"/>':
      i===9?'<path d="M35 50L44 45 53 50 44 57Z" fill="#ffb629"/>':
      i===5?'<path d="M33 52Q43 57 55 51M45 55V65M40 68L45 65 50 68" fill="none"/>':
      '<path fill="#383547" d="M41 48H47L44 50Z"/><path d="M39 54Q44 60 49 54" fill="none"/>';
    return '<svg aria-hidden="true" viewBox="0 0 88 76"><g fill="'+c+'" stroke="#39384c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+ears+'<path d="M13 46C13 9 75 7 75 46C77 79 10 79 13 46Z"/>'+band+'<g fill="#2c283e" stroke="none"><ellipse cx="30" cy="43" rx="3.5" ry="4.4"/><ellipse cx="58" cy="43" rx="3.5" ry="4.4"/></g>'+nose+'</g></svg>'
  }
  function gallery({stage,series,items,sprite,sample,has,onFocus}){
    stage.classList.add('exhibit-lab');
    const isWord=series==='kanji',isCycle=series==='zodiac',isBody=series==='fossil',isSpace=series==='planet';
    const index=x=>items.findIndex(y=>y.id===x.id),title={kanji:'いっかく ずつ',planet:'たいようから なんばんめ？',fossil:'ほねの ばしょ',zodiac:'じゅうにしの わ'}[series];
    let selected=index(sample),cursor=selected,solved=false,find=false,step=0;
    const top=el('div','exhibit-scene'),rail=el('div','exhibit-rail'),note=el('p','exhibit-note');
    const titleEl=el('h2','',title),info=el('div','exhibit-info'),details=el('div','exhibit-clue'),prompt=el('div','exhibit-ask');
    note.setAttribute('role','status');rail.append(titleEl,info,details,prompt,note);stage.append(top,rail);
    const btns=[];
    const photo=(i)=>{
      const b=button(top,'',()=>pick(i),'exhibit-stop');
      b.dataset.pos=i;b.setAttribute('aria-label',artLabel(items[i]));btns[i]=b;
      if(has(items[i]))b.setAttribute('data-held','★');
      return b
    };
    let count,stroke,prev,next,turn;
    if(isSpace){
      top.append(el('b','little-sun','☀ →'));
      items.forEach((item,i)=>{
        const b=photo(i);b.append(sprite(item,series),el('b','',i+1),el('span','',reading(item)))
      })
    }else if(isBody){
      const model=el('img');model.src='museum-skeleton.webp';model.alt='きょうりゅうの ほねの もけい';model.width=1536;model.height=1024;top.append(model);
      [[12,28],[35,33],[79,38],[53,64],[25,53],[50,31]].forEach(([x,y],i)=>{
        const b=photo(i);b.style.left=x+'%';b.style.top=y+'%';b.textContent=i+1
      })
    }else if(isCycle){
      const middle=button(top,'',()=>pick((selected+1)%items.length),'wheel-center');
      middle.setAttribute('aria-label','つぎの どうぶつ');
      items.forEach((item,i)=>{
        const b=photo(i),angle=Math.PI*(i-3)/6;
        b.style.left=(50+41*Math.cos(angle))+'%';b.style.top=(50+41*Math.sin(angle))+'%';
        b.innerHTML=animal(i);b.append(el('small','',item.name))
      })
    }else{
      const tile=el('div','kanji-desk');top.append(tile);
      stroke=el('div','kanji-ink');tile.append(stroke);
      count=el('strong');top.append(count);
      const tools=el('div','kanji-slide');top.append(tools);
      prev=button(tools,'−',()=>reveal(step-1));prev.setAttribute('aria-label','ひとつ かくす');
      next=button(tools,'＋ １かく',()=>reveal(step+1));next.setAttribute('aria-label','ひとつ かく');
      turn=button(tools,'ぜんぶ',()=>reveal(lines().length));
    }
    function lines(){return KANJI_STROKES[items[selected].name]||[]}
    function reveal(n){
      const list=lines();step=Math.min(list.length,Math.max(0,n));
      stroke.innerHTML='<svg viewBox="0 0 109 109" aria-hidden="true"><path stroke="#bf967a70" stroke-width="1" stroke-dasharray="2 3" d="M54.5 0V109M0 54.5H109"/><g stroke-linecap="round" fill="none" stroke-linejoin="round" stroke-width="6">'+
        list.map((line,i)=>'<path d="'+line+'" stroke="'+(i<step-1?'#24394e':i===step-1?'#bb5120':find&&!solved?'transparent':'#e1dacf')+'"/>').join('')+'</g></svg>';
      count.textContent=step+' / '+list.length+' かく';
      prev.disabled=step<=1;next.disabled=turn.disabled=step===list.length;
      if(find&&!solved)note.textContent=step===list.length?'ぜんぶ みえたね':'あとの せんも のぞいて みよう';
      else details.textContent=list.length+' かく　あかい せんは '+step+' かくめ';
    }
    function paint(msg){
      const x=items[selected];
      info.replaceChildren();details.replaceChildren();prompt.replaceChildren();
      const image=isCycle?el('div','animal-specimen'):sprite(x,series);
      if(isCycle)image.innerHTML=animal(selected);
      if(!isWord||!find||solved)info.append(image);
      const box=el('div');
      box.append(el('small','',find&&!solved?'さがして みよう':has(x)?'★ じぶんの てんじ':'みほん'),el('b','',isWord&&find&&!solved?'どの もじかな？':artLabel(x)));
      info.append(box);
      if(isBody)details.textContent=find&&!solved?'ばんごうを えらぼう':(selected+1)+'　'+['くちに はが あるね','からだの まんなか','さきが ほそいね','ながい あし','みじかい あし','あしの つけね'][selected];
      if(isSpace)details.textContent=find&&!solved?'おなじ ほしを おそう':'たいようから '+(selected+1)+'ばんめ';
      if(isCycle){
        const i=(selected+11)%12,j=(selected+1)%12;
        const mid=top.querySelector('.wheel-center');
        mid.innerHTML=(find&&!solved?animal(i):animal(selected))+'<span>'+(find&&!solved?'つぎは？':x.reading+' ↻')+'</span>';
        mid.setAttribute('aria-label',find&&!solved?'この どうぶつの つぎは？':'つぎの どうぶつ');
        mid.disabled=find&&!solved;
        if(find&&!solved){info.replaceChildren(el('b','',reading(items[i])+' の つぎは？'));details.textContent='みぎまわりに ひとつ'}
        else details.textContent=reading(items[i])+' → '+x.reading+' → '+reading(items[j])
      }
      if(isWord){
        reveal(find&&!solved?1:lines().length);
        if(find&&!solved){
          const set=items.filter(y=>y!==x).sort((a,b)=>Math.abs((KANJI_STROKES[a.name]?.length||1)-lines().length)-Math.abs((KANJI_STROKES[b.name]?.length||1)-lines().length));
          const group=[set[0],set[1]];group.splice((cursor+step)%3,0,x);
          group.forEach(y=>{button(details,y.name,()=>pick(index(y)),'stroke-option').dataset.pos=index(y)})
        }else details.textContent=lines().length+' かく　あかい せんは '+step+' かくめ'
      }else for(const [i,b] of btns.entries()){
        const on=(!find||solved)&&i===selected;
        b.setAttribute('aria-pressed',on);b.classList.toggle('previous',isCycle&&find&&!solved&&i===(selected+11)%12)
      }
      if(!find||solved){
        const by=button(prompt,solved?'つぎの なぞ →':'さがして あそぶ',()=>start(solved?1:0),'try-spot');
        if(!find&&isWord)button(prompt,'つぎの もじ →',()=>pick((selected+1)%items.length));
        if(solved)button(prompt,'みて あそぶ',()=>{find=solved=false;paint()})
      }else{
        button(prompt,'ヒント',()=>{
          if(isWord){reveal(step+1);note.textContent=step===lines().length?'ぜんぶ みえたね':'あかい せんが ふえたよ';return}
          note.textContent=isBody?['ひだりの はし','あたまの みぎ','みぎの はし','こしの した','あたまの みぎした','ながい あしの うえ'][selected]:isSpace?(selected+1)+'ばんめ だよ':'わの うえから '+(selected+1)+'ばんめ'
        });
        button(prompt,'もどる',()=>{find=solved=false;paint()})
      }
      note.textContent=msg||(isWord?find&&!solved?'＋で せんを たせるよ':lines().length>1?'− で １かく かくせるよ':'１ぽんで かけるね':isSpace?'じゅんばんの もけいだよ。おおきさや きょりは ちがうよ':isBody?'きょうりゅうの もけいだよ':'みぎまわりに みてみよう')
    }
    function start(shift){
      cursor=(selected+(shift?1:Math.ceil(items.length/3)))%items.length;
      selected=cursor;find=true;solved=false;paint()
    }
    function pick(i){
      if(find&&!solved&&i!==selected){
        note.textContent=isWord?'「'+items[i].name+'」と せんを くらべよう':isSpace?reading(items[i])+' は '+(i+1)+'ばんめ。みほんを みてね':isCycle?reading(items[i])+' だね。やじるしの つぎは？':items[i].name+' だね。ほかの ばしょは？';
        sfx('pop');return
      }
      if(solved)find=false;
      solved=find;selected=i;
      onFocus(items[i]);paint(solved?'ぴったり！　'+reading(items[i]):'');
      sfx(solved?'yay':'pop')
    }
    stage.selectExhibit=x=>{find=solved=false;selected=index(x);paint()};
    paint()
  }
  function shelves(host,items,id,make){
    const nav=el('div','artifact-nav'),grid=el('div','exhibit-grid');
    host.append(nav,grid);const size=12;
    let page=Math.max(0,Math.floor(items.findIndex(x=>x.id===id)/size));
    const prev=button(nav,'← まえ',()=>{page--;render()});
    const pos=el('span');pos.setAttribute('role','status');nav.append(pos);
    const next=button(nav,'つぎ →',()=>{page++;render()});
    function render(){
      grid.replaceChildren(...items.slice(page*size,(page+1)*size).map(make));
      prev.disabled=page===0;next.disabled=(page+1)*size>=items.length;
      pos.textContent=(page*size+1)+'〜'+Math.min(items.length,(page+1)*size)+' / '+items.length;
      nav.hidden=items.length<=size
    }
    render()
  }
  return {catalog,specimens,region,labelRegion,loupe,gallery,animal,shelves,reading};
})();
