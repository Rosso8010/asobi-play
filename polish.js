/* Optional discoveries. Keep the score, timers and progress in each game. */
const Fine=(()=>{
  const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
  const button=(host,name,fn)=>Playroom.btn(host,name,fn);
  function panel(title,defer=false){
    const d=Playroom.dialog(title,defer);d.classList.add('fine-dialog');
    return {d,row:d.querySelector('.play-row'),msg:d.querySelector('p')};
  }
  function shelf(pic){
    const n=el('div','new-shelf');n.append(pic,el('strong','','★ てんじに なかまいり'));return n
  }
  // The small finder and the large map use the same outlines, north up.
  // Geometry doesn't depend on progress. Cache only strings, never a screen.
  let atlasShapes;
  function map(host,owned,pick){
    const areas=['北海道','東北','関東','中部','近畿','中国','四国','九州','沖縄'];
    const area=n=>[1,7,14,23,30,35,39,46,47].findIndex(t=>n<=t);
    const paths=[...host.querySelectorAll('path[data-pref]')];
    function zoom(index,hit){
      const {d,row,msg}=panel('ちずを たんけん',true);
      d.classList.add('atlas164');
      const title=d.querySelector('h2');
      const count=el('span','count164');title.append(count);
      const nav=el('div','area-nav'),body=el('div','area-body'),list=el('div','area-list');
      const v=document.createElementNS('http://www.w3.org/2000/svg','svg');
      body.append(v,list);row.append(nav,body);
      const inspect=window.Curator?.loupe(body,v,MUSEUM.sprite);
      if(inspect)d.classList.add('island-dialog');
      const hint='♪ なまえを きく　　★ あつめた かたち';
      areas.forEach((t,i)=>{
        const b=button(nav,t,()=>draw(i));b.append(el('small','',yomi[i]));
        b.style.setProperty('--area164',hues[i])
      });
      let focus,guide;
      const identify=new WeakMap();
      // Trace the real coastline to browse adjacent places. Tapping still opens an exhibit.
      Feel.carry(v,'path[data-pref]',start=>{
        const initial=focus;
        // Keep the shape and reading visible above the moving fingertip.
        // Copy the existing icon only on a boundary crossing, never on each move.
        const badge=el('span','trace-name164');
        badge.setAttribute('aria-hidden','true');
        title.append(badge);title.classList.add('tracing164');
        function traceName(){
          const mini=guide?.querySelector('svg');
          if(mini)badge.replaceChildren(mini.cloneNode(true),guide.querySelector('small').textContent)
        }
        const showPath=path=>{
          if(!path||!v.contains(path)||path===focus)return;
          identify.get(path)?.();traceName();Feel.playTouch('tick')
        };
        const move=e=>showPath(document.elementFromPoint(e.clientX,e.clientY)?.closest('path[data-pref]'));
        if(start===focus)traceName();else showPath(start);
        return {move,stop(e){
          if(!e)showPath(initial);else move(e);
          title.classList.remove('tracing164');badge.remove()
        }}
      });
      function draw(i){
        if(d.open)list.scrollTop=0;
        [...nav.children].forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
        inspect?.();v.replaceChildren();list.replaceChildren();
        focus=guide=null;msg.textContent=hint;
        const members=JAPAN_MAP.filter(p=>area(p.code)===i);
        count.textContent=yomi[i]+'　'+members.length+'つの かたち';
        list.classList.toggle('paired164',members.length>1);
        d.style.setProperty('--area164',hues[i]);
        members.forEach(p=>{
          const origin=byId.get(p.id),path=origin.cloneNode(false);
          path.removeAttribute('style');path.classList.remove('sample164','atFinger164');
          const got=owned.some(n=>n.id===p.id);
          const choose=()=>{d.close();pick(p.id)};
          const b=button(list,(got?'★ ':'')+p.name,choose);b.append(el('small','',p.reading));
          path.setAttribute('fill',got?'#64c7b0':'#cae1f0');path.setAttribute('stroke','#417488');path.setAttribute('aria-label',p.name);
          path.onclick=choose;path.onkeydown=e=>{if([' ','Enter'].includes(e.key))choose()};
          const mark=()=>{
            if(focus===path)return;
            inspect?.(p);focus?.classList.remove('pointed');focus=path;focus.classList.add('pointed');
            guide?.classList.remove('selected158');guide=b;b.classList.add('selected158');msg.textContent=hint
          };
          b.onfocus=b.onpointerenter=mark;v.append(path);
          // Repeat the actual local outline beside its reading. A large touch area stays available.
          const bounds=origin.coastBox||path.getBBox();
          if(bounds.width>0&&bounds.height>0){
            const ns='http://www.w3.org/2000/svg';
            const mini=document.createElementNS(ns,'svg'),area=document.createElementNS(ns,'path');
            mini.classList.add('pref163');mini.setAttribute('aria-hidden','true');
            mini.setAttribute('viewBox',[bounds.x-2,bounds.y-2,bounds.width+4,bounds.height+4].join(' '));
            area.setAttribute('d',path.getAttribute('d'));area.setAttribute('fill','currentColor');
            mini.append(area);b.prepend(mini);
          }
          // Releasing capture after Escape can fire pointerenter at the canceled point.
          // A real hover move or key focus is a fresh choice.
          identify.set(path,mark);
          path.onpointermove=e=>{if(e.pointerType==='mouse'&&!e.buttons)mark()};
          path.onfocus=mark;
          const listen=button(list,'♪',()=>{
            mark();if(list.scrollHeight>list.clientHeight+1)list.scrollTop+=b.getBoundingClientRect().top-list.getBoundingClientRect().top-(list.clientHeight-b.offsetHeight)/2;
            msg.textContent=p.name+'　'+p.reading;speak(p.reading,'ja-JP',.85)
          });
          listen.onfocus=mark;listen.className='pref-voice157';listen.setAttribute('aria-label',p.name+'を きく');
          if(p.id===hit){mark();b.classList.add('nearby');requestAnimationFrame(()=>{if(b.isConnected)list.scrollTop+=b.getBoundingClientRect().top-list.getBoundingClientRect().top-(list.clientHeight-b.offsetHeight)/2})}
          if(!focus&&inspect)mark()
        });
        if(atlasShapes)v.setAttribute('viewBox',atlasShapes[i].zoom);
        else if(d.open){
          const r=v.getBBox();v.setAttribute('viewBox',[r.x-8,r.y-8,r.width+16,r.height+16].join(' '))
        }
      }
      if(!atlasShapes)d.showModal();
      draw(index);
      if(!d.open)d.showModal();
    }
    const open=el('button','area-open','＋ ちほうを おおきく');open.onclick=()=>zoom(2);host.before(open);
    const nav=el('div','regions157');open.after(nav);
    const yomi=['ほっかいどう','とうほく','かんとう','ちゅうぶ','きんき','ちゅうごく','しこく','きゅうしゅう','おきなわ'];
    const hues=['#3864a3','#217781','#8152a0','#087364','#ac6416','#ae4e40','#974975','#4e7326','#097483'];
    const ns='http://www.w3.org/2000/svg',blocks=areas.map(()=>[]);
    const byId=new Map(paths.map(p=>[p.dataset.pref,p]));
    const pathArea=new Map(JAPAN_MAP.map(x=>[x.id,area(x.code)]));
    for(const path of paths)blocks[pathArea.get(path.dataset.pref)].push(path);
    if(!atlasShapes){
      const all=blocks.map(group=>{
        const boxes=group.map(p=>p.coastBox||p.getBBox()),x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y));
        const w=Math.max(...boxes.map(b=>b.x+b.width))-x,h=Math.max(...boxes.map(b=>b.y+b.height))-y;
        return {path:group.map(p=>p.getAttribute('d')).join(' '),box:[x-3,y-3,w+6,h+6].join(' '),zoom:[x-8,y-8,w+16,h+16].join(' '),ok:w>0&&h>0}
      });
      if(all.every(a=>a.ok))atlasShapes=all
    }
    const badge=el('div','locator164'),read=el('span'),compass=el('b','','↑ きた');
    badge.setAttribute('aria-hidden','true');badge.append(compass,read);host.append(badge);
    const shape=i=>{
      const v=document.createElementNS(ns,'svg'),land=document.createElementNS(ns,'path');
      v.setAttribute('viewBox',atlasShapes[i].box);v.setAttribute('aria-hidden','true');
      land.setAttribute('d',atlasShapes[i].path);land.setAttribute('fill',hues[i]);land.setAttribute('stroke','white');
      if(i===8||i===7)land.setAttribute('stroke',hues[i]);
      land.setAttribute('stroke-width',i===8?'1.55':i===7?'.55':'.62');land.setAttribute('vector-effect','non-scaling-stroke');
      v.append(land);return v
    };
    let current=-1;
    function locate(i){
      if(i===current)return;
      nav.children[current]?.classList.remove('reading164');
      blocks[current]?.forEach(p=>p.classList.remove('shore164'));
      current=i;badge.classList.toggle('pinned',i>=0);
      host.classList.toggle('locating164',i>=0);
      if(i<0){badge.replaceChildren(compass);return}
      nav.children[i].classList.add('reading164');
      blocks[i].forEach(p=>p.classList.add('shore164'));
      read.textContent=yomi[i];badge.style.setProperty('--ink',hues[i]);
      if(atlasShapes)badge.replaceChildren(compass,shape(i),read)
    }
    areas.forEach((name,i)=>{
      const b=button(nav,'⌕ '+name,()=>{locate(-1);zoom(i)});
      b.setAttribute('aria-label',name+'（'+yomi[i]+'）を おおきく');
      if(atlasShapes)b.prepend(shape(i));
      b.onfocus=()=>{if(b.matches(':focus-visible'))locate(i)};b.onblur=()=>locate(-1);
      // A tap already depresses the key. Don't repaint 47 coasts on the way to a dialog.
      b.onpointerdown=e=>{if(e.isPrimary&&e.pointerType!=='mouse')requestAnimationFrame(()=>{
        if(b.isConnected&&b.hasAttribute('data-contact')&&current<0)locate(i)
      })};
      b.onpointercancel=()=>locate(-1);
      b.onpointerleave=e=>{if(!e.buttons&&e.pointerType==='mouse'&&i===current)locate(-1)};
      b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!e.buttons)locate(i)}
    });
    // Slide over the key to look around. Lifting a sliding finger never opens a window.
    Feel.carry(nav,'button',()=>{
      const rects=[...nav.children].map(b=>b.getBoundingClientRect());
      return {
        move(e){
          const i=rects.findIndex(r=>e.clientX>=r.left-2&&e.clientX<=r.right+2&&e.clientY>=r.top-2&&e.clientY<=r.bottom+2);
          if(i>=0&&i!==current){locate(i);Feel.playTouch('tick')}
        },
        stop(e){if(!e)locate(-1)}
      }
    });
    // A slide reads the actual geography without opening a panel. Touching
    // the water cancels the preview. Single taps and the large regional keys remain.
    Feel.carry(host,'.collection-map>svg>path[data-pref]',start=>{
      locate(-1);
      const lens=document.createElementNS(ns,'svg'),silhouette=document.createElementNS(ns,'path');
      lens.setAttribute('aria-hidden','true');lens.append(silhouette);
      silhouette.setAttribute('stroke','currentColor');silhouette.setAttribute('fill','currentColor');
      silhouette.setAttribute('vector-effect','non-scaling-stroke');silhouette.setAttribute('stroke-width','1.2');
      let last=null;
      function show(p){
        if(last===p)return;
        last?.classList.remove('atFinger164');
        last=p;
        if(!p){
          badge.classList.remove('pinned','probe164');delete badge.dataset.pref;
          badge.replaceChildren(compass);return
        }
        const bounds=p.coastBox;
        const id=p.dataset.pref,pref=JAPAN_MAP.find(v=>v.id===id);
        p.classList.add('atFinger164');
        badge.dataset.pref=id;
        lens.setAttribute('viewBox',[bounds.x-2,bounds.y-2,bounds.width+4,bounds.height+4].join(' '));
        silhouette.setAttribute('d',p.getAttribute('d'));
        badge.style.setProperty('--ink',hues[pathArea.get(id)]);
        read.textContent=pref.reading;
        if(!badge.classList.contains('probe164')){
          badge.classList.add('pinned','probe164');
          badge.replaceChildren(compass,lens,read)
        }
        Feel.playTouch('tick')
      }
      // A thick coast should help point at a small island, never steal a
      // neighbour's interior. Cache the coordinate transform for this gesture.
      const country=start.ownerSVGElement;
      const toMap=country.getScreenCTM()?.inverse(),pt=country.createSVGPoint();
      function underFinger(e){
        const hit=document.elementFromPoint(e.clientX,e.clientY);
        if(!hit?.coastBox||!host.contains(hit))return null;
        if(!hit.isPointInFill||!toMap)return hit;
        pt.x=e.clientX;pt.y=e.clientY;
        const cursor=pt.matrixTransform(toMap);
        if(hit.isPointInFill(cursor))return hit;
        const inside=document.elementsFromPoint(e.clientX,e.clientY).find(p=>
          p.coastBox&&p!==hit&&p.ownerSVGElement===country&&p.isPointInFill(cursor));
        return inside||hit
      }
      host.classList.add('survey164');
      if(start.coastBox)show(start);
      return {
        move(e){show(underFinger(e))},
        stop(){host.classList.remove('survey164');show(null)}
      }
    });
    paths.forEach(path=>{
      const p=JAPAN_MAP.find(x=>x.id===path.dataset.pref);
      if(p){path.style.stroke=['#4566b4','#387090','#8551a1','#087364','#b67925','#b15844','#8f4677','#52772b','#08738b'][area(p.code)];path.style.strokeWidth='2.1'}
    });
    host.addEventListener('click',e=>{
      const p=e.target.closest('path[data-pref]');if(!p)return;
      const pref=JAPAN_MAP.find(x=>x.id===p.dataset.pref);
      if(pref){
        e.stopPropagation();
        const rect=p.getBoundingClientRect();
        if(e.detail&&Math.min(rect.width,rect.height)<44){
          const nearby=paths.filter(v=>v!==p).map(v=>{const r=v.getBoundingClientRect();return {v,d:Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)}}).filter(v=>v.d<55).sort((a,b)=>a.d-b.d).slice(0,2);
          if(nearby.length){
            const {body,d}=Play166.sheet('どの かたち？');
            for(const piece of [p,...nearby.map(v=>v.v)]){
              const f=JAPAN_MAP.find(x=>x.id===piece.dataset.pref);if(!f)continue;
              const choice=Play166.btn(f.name,()=>{d.close();zoom(area(f.code),f.id)});
              const art=document.createElementNS('http://www.w3.org/2000/svg','svg'),r=piece.getBBox(),shape=piece.cloneNode(false);
              shape.removeAttribute('id');shape.removeAttribute('transform');shape.removeAttribute('data-pref');
              art.setAttribute('viewBox',[r.x-2,r.y-2,r.width+4,r.height+4].join(' '));art.setAttribute('width',114);art.setAttribute('height',86);art.append(shape);choice.prepend(art);body.append(choice)
            }
            return
          }
        }
        zoom(area(pref.code),pref.id)
      }
    },true);
  }
  function forest(n){
    const trees=[0,[50],[32,68],[23,77,50]][n];
    return '<svg viewBox="0 0 100 90"><ellipse cx="50" cy="78" rx="47" ry="10" fill="#bfe49c"/>'+trees.map((x,i)=>
      '<g transform="translate('+x+' '+(i===2?7:0)+') scale('+(n===1?1:.79)+')"><path d="M0 75V40M0 60L-14 46M0 54L13 39" stroke="#9a5d39" stroke-width="7" stroke-linecap="round"/><path d="M-21 28a21 22 0 0 1 42 0C48 49 11 67 0 52C-19 66-45 44-21 28" fill="'+['#5ac28b','#27a07f','#92ca4a'][i]+'" stroke="#277755" stroke-width="2"/><circle cx="-9" cy="23" r="6" fill="#d3f992"/></g>').join('')+'</svg>'
  }
  function picture(node,item,mode,i,done,read){
    const key=mode+item.ch;
    if(node.dataset.letter!==key){
      node.dataset.letter=key;node.replaceChildren();
      const forestN='木林森'.indexOf(item.ch)+1;
      if(forestN)node.innerHTML=forest(forestN);
      else if(!window.LetterDesk){
        const symbol=item.meaning?.symbol||item.emoji;
        if(symbol){
          const n='一二三四五六七八九十'.indexOf(item.ch)+1;
          const group=el('span','word-token');if(n>1)group.classList.add('many');
          for(let j=0;j<Math.max(1,n);j++)group.append(el('span','',symbol));
          node.append(group)
        }
      }
    }
    const digits='一二三四五六七八九十',apple=mode==='kanji'&&digits.includes(item.ch);
    node.tabIndex=done||apple?0:-1;node.setAttribute('aria-disabled',String(!done&&!apple));node.setAttribute('aria-label',item.word+' を きく');
    node.onclick=()=>{
      if(apple){LetterDesk.countPaper(item.ch,read);return}
      if(!done)return;if(mode==='kanji')read();else speak(item.word.split(' … ').pop(),mode==='abc'?'en-US':'ja-JP',.84)};
  }
  function letters(ch,i,word,ink){
    const {row,msg,d}=panel('「'+ch+'」の こもじは どっち？');const twins=el('div','pair166');row.append(twins);twins.append(ink||el('strong','',ch),el('strong','','？'),Playroom.wordPic(i));
    const right=ch.toLowerCase(),other=String.fromCharCode(97+(ch.charCodeAt(0)-65+1+Math.floor(Math.random()*25))%26);
    (Math.random()<.5?[right,other]:[other,right]).forEach(c=>{
      const pick=button(row,c,()=>{
        if(c===right){twins.children[1].textContent=c;sfx('yay');msg.textContent=ch+' と '+c+' は なかま！';pick.classList.add('nearby');row.querySelectorAll('button').forEach(b=>b.disabled=true);
          button(d,'おおもじを さがす',()=>{
            d.close();const {body}=Play166.sheet('「'+right+'」の おおもじは？');
            const answer=el('h3','',right+' → ？');body.append(Playroom.wordPic(i),answer);
            for(const v of [ch,other.toUpperCase()].sort(()=>Math.random()-.5))button(body,v,()=>{
              answer.textContent=v===ch?'✓ '+ch+' と '+right+'　'+word:v+' と '+v.toLowerCase()+' は なかま';if(v===ch)sfx('star')
            }).className='capital167'
          });
          button(d,'♪ '+ch,()=>speak(ch,'en-US',.78));button(d,'♪ '+word,()=>speak(word,'en-US',.78))}
        else{msg.textContent='「'+c+'」の おおもじは '+c.toUpperCase()+' だよ';sfx('pop')}
      });pick.className='large-case'
    });
  }
  function pair(ch,paths,own=[]){
    const {row,msg}=panel('さいごの せんを くらべよう');
    msg.textContent='● から やじるしへ。おすと もういちど うごくよ';
    const playLast={};
    for(const c of ('ソン'.includes(ch)?'ソン':'ツシ')){
      const b=button(row,'',()=>{speak(c,'ja-JP',.76);run()});b.className='pair-path';
      b.innerHTML='<svg viewBox="0 0 109 109">'+paths[c].map(d=>'<path d="'+d+'" fill="none" stroke="#a0b8d1" stroke-width="6" stroke-linecap="round"/>').join('')+'</svg>'+c;
      const path=b.querySelector('path:last-child'),l=path.getTotalLength(),a=path.getPointAtLength(0),z=path.getPointAtLength(l),p=path.getPointAtLength(l-8);
      path.setAttribute('stroke','#0a816e');
      b.querySelector('svg').insertAdjacentHTML('beforeend','<circle cx="'+a.x+'" cy="'+a.y+'" r="6" fill="#ef6751"/><path transform="translate('+z.x+' '+z.y+') rotate('+Math.atan2(z.y-p.y,z.x-p.x)*180/Math.PI+')" fill="#11493f" d="M6 0 -9 -8 -9 8Z"/>');
      function run(){if(!PREF.calm&&!matchMedia('(prefers-reduced-motion:reduce)').matches){path.style.strokeDasharray=l;path.animate([{strokeDashoffset:l},{strokeDashoffset:0}],{duration:1200})}}
      playLast[c]=run;run();
      if(c===ch&&own.length>1){
        const o=own[0],k=l/Math.max(10,own.slice(1).reduce((sum,p,j)=>sum+Math.hypot(p.x-own[j].x,p.y-own[j].y),0));
        const line=own.map(p=>[a.x+(p.x-o.x)*k,a.y+(p.y-o.y)*k]);
        const svg=path.parentNode;
        svg.insertAdjacentHTML('beforeend','<polyline fill="none" stroke="#cb4f20" stroke-width="5" stroke-linecap="round" points="'+line.join(' ')+'"/>');
        const finger=svg.lastElementChild,len=finger.getTotalLength(),end=finger.getPointAtLength(len),start=finger.getPointAtLength(Math.max(0,len-8));
        svg.insertAdjacentHTML('beforeend','<path transform="translate('+end.x+' '+end.y+') rotate('+Math.atan2(end.y-start.y,end.x-start.x)*180/Math.PI+')" fill="#913716" d="M6 0 -9 -8 -9 8Z"/>');
        const arrow=svg.lastElementChild,guide=path.nextElementSibling.nextElementSibling;
        const toggle=button(row,'じぶんの せん',()=>{
          const mine=finger.style.display==='none';finger.style.display=arrow.style.display=mine?'':'none';
          path.style.opacity=guide.style.opacity=mine?'0.14':'1';
          toggle.textContent=mine?'おてほん':'じぶんの せん';
          if(!mine)run();else if(!PREF.calm&&!matchMedia('(prefers-reduced-motion:reduce)').matches)finger.animate([{strokeDasharray:len,strokeDashoffset:len},{strokeDasharray:len,strokeDashoffset:0}],{duration:800})
        });finger.style.display=arrow.style.display='none';row.parentNode.append(toggle)
      }
    }
    PlayLab.sign(row.parentElement,ch,playLast);
    const examples={シ:'🍣 スシ',ツ:'👕 シャツ',ソ:'🥤 ソーダ',ン:'🍞 パン'};
    const word=el('strong','example158',examples[ch]);row.after(word);
    row.querySelectorAll('.pair-path').forEach(b=>{
      const c=b.textContent.trim();
      b.addEventListener('click',()=>{word.textContent=examples[c];PlayLab.traceLast(row.parentElement,b.querySelector('path[stroke="#0a816e"]'))})
    });
    button(row,'さいごだけ かく',()=>{const b=[...row.querySelectorAll('.pair-path')].find(b=>b.textContent.trim()===ch);b?.click()});
  }
  function firstBlock(ctx,from,to,u){
    if(!from)return;
    ctx.save();ctx.strokeStyle='#137968';ctx.lineWidth=4;ctx.setLineDash([6,7]);ctx.beginPath();
    ctx.moveTo(from.x+from.w/2,from.y);ctx.lineTo(to.x+u*.5,to.y+u*.5);ctx.stroke();
    ctx.strokeRect(to.x,to.y,u,u);ctx.strokeRect(from.x,from.y,from.w,from.h);ctx.restore()
  }
  function tools(bar,get){
    const icon='<svg aria-hidden="true" viewBox="0 0 42 38"><rect x="6" y="6" width="32" height="28" rx="4" fill="#fffaf1" stroke="#ba7442" stroke-width="4"/><path fill="#40ab8b" d="M9 29V24L17 16 25 25 30 20 35 27V29Z"/><circle cx="28" cy="14" r="4" fill="#ffae23"/></svg>';
    const save=document.querySelector('#oe-save'),gallery=document.querySelector('#scr-oekaki [data-go=gallery]');
    save.innerHTML=icon+'ほぞん';gallery.innerHTML=icon.replace('><rect','><rect x="1" y="1" width="32" height="28" rx="3" fill="#9bccff" stroke="#3c6290" stroke-width="2"/><rect')+'さくひん';
    const n=el('div','basic stroke-demo');bar.prepend(n);
    function change(){
      const [tool,color,size,opacity,stamp]=get();
      n.textContent=({eraser:'▱',bucket:'🪣',select:'⛶',pan:'✋',mix:'🎨',blur:'◌',smudge:'〰',line:'╱',circle:'◯',stamp:stamp,shapeStamp:'◆'})[tool]||'✎';
      n.insertAdjacentHTML('beforeend','<svg viewBox="0 0 66 42"><path fill="none" stroke-linecap="round" d="M12 27Q21 8 33 21T54 14" stroke="'+(tool==='eraser'?'#adc6cd':color)+'" opacity="'+opacity+'" stroke-width="'+Math.min(21,1+size*.24)+'"/></svg>')
    }
    for(const target of [bar,document.querySelector('.studio-panel')])for(const evt of ['input','click'])target.addEventListener(evt,change);
    change()
  }
  function transfer(a,b){
    let goal=Math.ceil(a/10)*10,need=goal-a;
    const {d,row,msg}=panel(a+' に あと いくつで '+goal+'？');
    d.classList.add('shift-ten');
    let moved=0,other=0,holding=false;
    const formula=el('strong','lab-equation');row.before(formula);
    const l=el('div','chip-side'),r=el('button','chip-side'),arrow=el('b','','←');
    r.type='button';
    const tray=el('div','chip-tray');tray.append(l,arrow,r);row.append(tray);
    if(b%10&&a>=10-b%10)button(row,'⇄ はんたいから',()=>{
      if(holding)return;[a,b]=[b,a];goal=Math.ceil(a/10)*10;need=goal-a;moved=other=0;
      d.querySelector('h2').textContent=a+' に あと いくつで '+goal+'？';draw()
    });
    const flip=button(row,'まえの しき',()=>{if(!holding){[moved,other]=[other,moved];draw()}});
    const undo=button(row,'↶ もどす',()=>{if(!holding&&moved){moved--;draw();Feel.playTouch('back')}});
    const go=button(row,'← １こ うつす',()=>move());
    function move(dropped=false){
      if(holding||moved===need)return;
      const origin=!dropped&&r.querySelectorAll('i.right')[loose(b-moved)-1]?.getBoundingClientRect();
      moved++;sfx(moved===need?'yay':'pop');draw();
      const dot=l.querySelectorAll('i.right')[moved-1];
      if(dot&&!Feel.still()&&!Feel.light()){
        const end=dot.getBoundingClientRect();
        const from=origin?'translate('+(origin.left-end.left)+'px,'+(origin.top-end.top)+'px)':'scale(1.2)';
        dot.animate?.([{transform:from},{transform:'scale(.91)',offset:.78},{transform:'none'}],{duration:dropped?130:235,easing:'ease-out'});
      }
    }
    const loose=k=>k>0?(k-1)%10+1:0;
    const decompose=k=>k>=10&&loose(k)!==10?(k-loose(k))+' ＋ '+loose(k):k+'こ';
    function draw(){
      const rem=b-moved,filled=a%10+moved,units=loose(rem);
      l.replaceChildren(el('strong','',a+moved));r.replaceChildren(el('strong','',rem));
      for(let i=0;i<10;i++){
        l.append(el('i',i<a%10?'left':i<filled?'right':i===filled?'empty next':'empty'));
        r.append(el('i',i<units?'right':'vacant'));
      }
      l.append(el('small','',filled===10?'✓ '+(a-a%10)+' ＋ 10':decompose(a+moved)));
      r.append(el('small','',units===10&&rem>10?(rem-10)+' ＋ 10':decompose(rem)));
      go.disabled=r.disabled=moved===need;undo.disabled=!moved;
      r.setAttribute('aria-label',rem+'こから ひだりに １こ うつす');
      tray.classList.toggle('joined',moved===need);
      arrow.textContent=moved===need?'✓':'←';
      if(moved)other=0;
      flip.disabled=!moved&&!other;flip.textContent=moved?'まえの しき':'うつした あと';
      formula.textContent=a+' ＋ '+b+(moved?'　＝　'+(a+moved)+' ＋ '+rem:'');
      msg.textContent=moved===need?goal+' ＋ '+rem+' に なった！ あわせると？':
        moved?b+' から '+moved+'こ うつしたよ。あと '+(need-moved)+'こ！':'みぎの つぶを ひだりの あきに はこぼう';
    }
    Feel.carry(tray,'button.chip-side',()=>{
      if(moved===need)return;
      holding=true;
      const piece=el('i','take-one','1'),origin=r.querySelectorAll('i.right')[loose(b-moved)-1];
      piece.setAttribute('aria-hidden','true');d.append(piece);origin?.classList.add('lifted');
      const hit=e=>e&&l.contains(document.elementFromPoint(e.clientX,e.clientY));
      tray.classList.add('carrying');Feel.playTouch('lift');
      return {
        move(e){
          piece.style.transform='translate3d('+(e.clientX-21)+'px,'+(e.clientY-53)+'px,0)';
          const over=hit(e);
          if(over!==l.classList.contains('receive')){
            l.classList.toggle('receive',over);
            if(over)Feel.playTouch('tick')
          }
        },
        stop(e){
          const done=hit(e);piece.remove();origin?.classList.remove('lifted');
          tray.classList.remove('carrying');l.classList.remove('receive');holding=false;
          if(done)move(true);else if(e)msg.textContent='ひだりの わくで ゆびを はなそう'
        }
      }
    });
    r.onclick=()=>move();draw();
    const branches=el('div','shift-ways'); row.after(branches);
    if(b%10>=need)button(branches,'１の くらいを あわせる',()=>{
      const {row:rail,msg:note}=panel('10を ひとつ つくろう');
      const groups=el('div','bundle157');rail.append(groups);
      const n=a%10,m=b%10;
      let amount=0;
      const back=button(rail,'↶ もどす',()=>{if(amount)amount--;count()});
      const plus=button(rail,'１こ うごかす',()=>{if(amount<need){amount++;count();sfx(amount===need?'star':'pop')}});
      function count(){
        groups.innerHTML='<b>'+ (a-n)+' ＋ '+(b-m)+'</b><div>'+Array.from({length:n+m},(_,i)=>'<i class="'+(i<n?'a':i<n+amount?'b':'loose')+'"></i>').join('')+'</div>';
        note.textContent=amount===need?'10が ひとつ できたね！ あまりは '+(m-amount)+'こ':(n+amount)+'こ。あと いくつで 10？';
        plus.disabled=amount===need;back.disabled=!amount;
      }
      count()
    });
    button(branches,'＋10 ずつ',()=>{
      const {row:rail,msg:question}=panel('10 ずつ たしてみよう');
      const tens=Math.floor(b/10)*10;
      let add=0;
      const track=el('div','tens-road');rail.before(track);
      const next=button(rail,'＋10',()=>{add+=Math.min(10,b-add);paint();sfx('pop')});
      const prev=button(rail,'↶ もどす',()=>{add=add>tens?tens:add-10;paint()});
      function paint(){
        track.replaceChildren();
        for(let i=0;i<=tens;i+=10)track.append(el('b',i<=add?'lit':'',i<=add?a+i:'？'));
        next.textContent=add>=tens?'＋'+b%10:'＋10';
        next.hidden=add===b;prev.disabled=!add;
        question.textContent=a+' ＋ '+add+' ＝ '+(a+add)+'　あと '+(b-add);
      }
      paint();
    });
  }
  function receipt(host,a,op,b,result,apply){
    host.hidden=false;host.textContent='↶ '+a+' '+op+' '+b+' ＝ '+result;
    host.onclick=()=>{
      const {row,msg,d}=panel('かずを ひとつ かえてみよう');
      let left=a,right=b;
      function side(original,isLeft){
        const n=el('div','receipt-side'),value=el('strong','',original);
        const add=by=>{
          if(isLeft){left=Math.round((left+by)*1e6)/1e6;right=b}
          else{left=a;right=Math.round((right+by)*1e6)/1e6}
          update()
        };
        button(n,'−10',()=>add(-10));button(n,'−１',()=>add(-1));n.append(value);button(n,'＋１',()=>add(1));button(n,'＋10',()=>add(10));row.append(n);return value
      }
      const one=side(a,true);row.append(el('strong','',op));const two=side(b,false);
      const use=button(row,'＝ くらべる',()=>{d.close();apply(left,right)});
      function update(){
        one.textContent=left;two.textContent=right;use.disabled=op==='÷'&&right===0;
        msg.textContent=use.disabled?'０では われないよ':'まえは '+a+' '+op+' '+b+' ＝ '+result
      }
      update()
    }
  }
  function evidence(level,hit){
    const bridge=x=>'<svg viewBox="0 0 100 58"><rect width="100" height="58" rx="8" fill="#bae9fd"/><path d="M0 40Q10 31 20 40T40 40T60 40T80 40T100 40V58H0" fill="#52add1"/><path fill="#61a95d" d="M0 21H23V58H0ZM77 21H100V58H77Z"/>'+
      (level===1?'<circle cx="50" cy="26" r="20" fill="'+(x?'#ffe281':'#576084')+'"/><path d="M50 14V38M38 26H62" stroke="white" stroke-width="6"/>':
      Array.from({length:x},(_,i)=>'<rect width="12" height="10" rx="2" x="'+(20+i*12)+'" y="18" fill="#ffc16c" stroke="#8d582d" stroke-width="2"/>').join(''))+'</svg>';
    if(level===4)return hit.result==='ついた'?' ◎ ':' ○ ';
    if(level===3)return '';
    const n=hit.result==='はんぶん'?2:['ついた','はしが でた','つながった'].includes(hit.result)?5:0;
    return '<div class="evidence">'+bridge(0)+'→'+bridge(n)+'</div>'
  }
  function jump(ctx,hit){
    if(!hit||performance.now()-hit.time>1500)return;
    ctx.save();ctx.translate(hit.x,hit.y);ctx.rotate(hit.angle);ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(68,0);ctx.lineTo(54,-11);ctx.moveTo(68,0);ctx.lineTo(54,11);
    ctx.strokeStyle='#fff';ctx.lineWidth=10;ctx.stroke();ctx.strokeStyle='#184d85';ctx.lineWidth=5;ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,7,0,7);ctx.fillStyle='#ffcd36';ctx.fill();ctx.lineWidth=3;ctx.stroke();ctx.restore()
  }
  function diff(now,old,names,colors){
    const steps=now.map((n,i)=>n-old[i]);
    const chips=steps.map((n,i)=>n?'<b><i style="background:'+colors[i]+'"></i>'+names[i]+(n>0?' ＋':' −')+Math.abs(n)+'</b>':'').join('');
    return '<div class="paint-change">'+(chips?chips+' てき':'おなじ りょう')+'</div>'
  }
  function hold(b,e){
    const r=b.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    b.querySelector('.hold-ring')?.remove();
    const ring=el('i','hold-ring');ring.style.left=x+'px';ring.style.top=y+'px';
    ring.innerHTML='<svg viewBox="0 0 82 82"><circle cx="41" cy="41" r="36" fill="none" stroke="#ffe368" stroke-width="7" pathLength="100"/></svg>';b.append(ring);
    const clear=()=>ring.remove();setTimeout(clear,440);
    return clear
  }
  function takes(box,records,stopVoice,save,audition){
    const recent=records.filter(t=>t.local).slice(-2);
    if(recent.length!==2)return;
    const row=el('div','duo');box.append(row);
    button(row,'Ａ・Ｂ ききくらべ',()=>{
      stopVoice();
      const {row:controls,msg,d}=panel('ふたつの こえを くらべよう');
      let selected=0,offset=0,part=0;
      const start=button(controls,'はじめから',()=>{offset=0;listen(selected)});
      const middle=button(controls,'５びょうから',()=>{offset=5;listen(selected)});
      middle.disabled=recent.some(t=>t.dur<=5.1);
      const buttons=recent.map((t,i)=>button(controls,i?'▶ Ｂ いま':'▶ Ａ まえ',()=>listen(i)));
      const keep=button(controls,'',()=>{stopVoice();save(recent[selected]);d.close()});
      function listen(i){
        const seq=++part;
        selected=i;
        buttons.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
        start.setAttribute('aria-pressed',offset===0);middle.setAttribute('aria-pressed',offset===5);
        keep.textContent=(i?'Ｂ':'Ａ')+(recent[i].savedId?' ほぞんずみ':' を のこす');
        keep.disabled=!!(recent[i].savedId||recent[i].saving||recent[i].deleting);
        msg.textContent=(i?'Ｂ':'Ａ')+'　'+offset+'びょうから。えらんだ こえだけ アルバムへ';
        audition(recent[i],offset,()=>{if(seq===part)msg.textContent='この こえを よみこめなかったよ'})
      }
      const suspend=()=>{if(document.hidden&&d.open)d.close()};
      const hide=()=>{if(d.open)d.close()};
      document.addEventListener('visibilitychange',suspend);window.addEventListener('pagehide',hide);
      d.addEventListener('close',()=>{
        ++part;stopVoice();
        document.removeEventListener('visibilitychange',suspend);window.removeEventListener('pagehide',hide)
      },{once:true});
      listen(0)
    }).className='ab-listen'
  }
  return {map,shelf,picture,letters,pair,tools,firstBlock,transfer,receipt,evidence,jump,diff,hold,takes,panel};
})();