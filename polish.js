/* Optional discoveries. Keep the score, timers and progress in each game. */
const Fine=(()=>{
  const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
  const button=(host,name,fn)=>Playroom.btn(host,name,fn);
  function panel(title){
    const d=Playroom.dialog(title);d.classList.add('fine-dialog');
    return {d,row:d.querySelector('.play-row'),msg:d.querySelector('p')};
  }
  function shelf(pic){
    const n=el('div','new-shelf');n.append(pic,el('strong','','★ てんじに なかまいり'));return n
  }
  function map(host,owned,pick){
    const areas=['北海道','東北','関東','中部','近畿','中国','四国','九州','沖縄'];
    const area=n=>[1,7,14,23,30,35,39,46,47].findIndex(t=>n<=t);
    const paths=[...host.querySelectorAll('path[data-pref]')];
    function zoom(index,hit){
      const {d,row,msg}=panel('ちほうを えらぼう');
      const nav=el('div','area-nav'),body=el('div','area-body'),list=el('div','area-list');
      const v=document.createElementNS('http://www.w3.org/2000/svg','svg');
      body.append(v,list);row.append(nav,body);
      const inspect=window.Curator?.loupe(body,v,MUSEUM.sprite);
      if(inspect)d.classList.add('island-dialog');
      msg.textContent='★ は じぶんの けん。ほかの けんも みほんで あそべるよ';
      areas.forEach((t,i)=>button(nav,t,()=>draw(i)));
      function draw(i){
        [...nav.children].forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
        inspect?.();v.replaceChildren();list.replaceChildren();
        let focus;list.scrollTop=0;
        JAPAN_MAP.filter(p=>area(p.code)===i).forEach(p=>{
          const path=paths.find(n=>n.dataset.pref===p.id).cloneNode(false);
          path.removeAttribute('style');
          const got=owned.some(n=>n.id===p.id);
          const choose=()=>{d.close();pick(p.id)};
          const b=button(list,(got?'★ ':'')+p.name,choose);b.append(el('small','',p.reading));
          path.setAttribute('fill',got?'#64c7b0':'#cae1f0');path.setAttribute('stroke','#417488');path.setAttribute('aria-label',p.name);
          path.onclick=choose;path.onkeydown=e=>{if([' ','Enter'].includes(e.key))choose()};
          const mark=()=>{
            inspect?.(p);focus?.classList.remove('pointed');focus=path;focus.classList.add('pointed');
            list.querySelector('.selected158')?.classList.remove('selected158');b.classList.add('selected158')
          };
          b.onfocus=b.onpointerenter=mark;v.append(path);
          const listen=button(list,'♪',()=>{
            mark();list.scrollTop+=b.getBoundingClientRect().top-list.getBoundingClientRect().top-(list.clientHeight-b.offsetHeight)/2;
            msg.textContent=p.name+'　'+p.reading;speak(p.reading,'ja-JP',.85)
          });
          listen.className='pref-voice157';listen.setAttribute('aria-label',p.name+'を きく');
          if(p.id===hit){mark();b.classList.add('nearby')}
          if(!focus&&inspect)mark()
        });
        const box=v.getBBox();v.setAttribute('viewBox',[box.x-8,box.y-8,box.width+16,box.height+16].join(' '));
      }
      draw(index);
    }
    const open=el('button','area-open','＋ ちほうを おおきく');open.onclick=()=>zoom(2);host.before(open);
    const nav=el('div','regions157');open.after(nav);
    areas.forEach((name,i)=>button(nav,name,()=>zoom(i)));
    paths.forEach(path=>{
      const p=JAPAN_MAP.find(x=>x.id===path.dataset.pref);
      if(p){path.style.stroke=['#4566b4','#387090','#8551a1','#087364','#b67925','#b15844','#8f4677','#52772b','#08738b'][area(p.code)];path.style.strokeWidth='2.1'}
    });
    host.addEventListener('click',e=>{
      const p=e.target.closest('path[data-pref]');if(!p)return;
      const pref=JAPAN_MAP.find(x=>x.id===p.dataset.pref);
      if(pref){
        e.stopPropagation();zoom(area(pref.code),pref.id)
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
      if(mode==='abc')node.append(Playroom.wordPic(i));
      else if(forestN)node.innerHTML=forest(forestN);
      else if(item.ch==='あ')node.append(Playroom.wordPic(27));
      else{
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
      if(apple){
        const {row,msg,d}=panel('ひとつずつ かぞえよう');
        const max=Math.max(3,digits.indexOf(item.ch)+1),mark=({七:'🔵',八:'🐚',十:'☝️'})[item.ch]||KANJI_MEANINGS[item.ch].symbol;
        let n=0;
        row.classList.add('count-glyphs');
        if('一二'.includes(item.ch))button(d,'つ・人・円 で よむ',()=>Discover.readings(item.ch==='一'?1:2));
        for(let i=0;i<max;i++){
          const b=button(row,mark,()=>{
            const k=digits[n++];b.disabled=true;b.textContent=mark+' '+k;
            msg.textContent=kanjiSample(k).word;speak(msg.textContent,'ja-JP',.84);
          });b.setAttribute('aria-label','ひとつ かぞえる');
        }
        button(d,'ぶんを きく',read);
        return;
      }
      if(!done)return;if(mode==='kanji')read();else speak(item.word.split(' … ').pop(),mode==='abc'?'en-US':'ja-JP',.84)};
  }
  function letters(ch,i,word){
    const {row,msg,d}=panel('「'+ch+'」の こもじは どっち？');row.append(Playroom.wordPic(i));
    const right=ch.toLowerCase(),other=String.fromCharCode(97+(ch.charCodeAt(0)-65+1+Math.floor(Math.random()*25))%26);
    (Math.random()<.5?[right,other]:[other,right]).forEach(c=>{
      const pick=button(row,c,()=>{
        if(c===right){sfx('yay');msg.textContent=ch+' と '+c+' は なかま！';pick.classList.add('nearby');row.querySelectorAll('button').forEach(b=>b.disabled=true);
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
    const goal=Math.ceil(a/10)*10,need=goal-a;
    const {row,msg}=panel(a+' に あと いくつで '+goal+'？');
    let moved=0,other=0;
    const formula=el('strong','lab-equation');
    row.before(formula);
    const flip=button(row,'まえの しき',()=>{[moved,other]=[other,moved];draw()});
    const l=el('div','chip-side'),r=el('div','chip-side'),arrow=el('b','','←');
    const tray=el('div','chip-tray');tray.append(l,arrow,r);row.append(tray);
    const undo=button(row,'↶ もどす',()=>{if(moved){moved--;draw()}});
    const go=button(row,'← １こ うつす',move);
    function move(){if(moved<need){
      const origin=r.querySelector('i')?.getBoundingClientRect();
      moved++;sfx(moved===need?'yay':'pop');draw();
      const dot=l.querySelectorAll('i.right')[moved-1];
      if(dot&&origin&&!PREF.calm){
        const end=dot.getBoundingClientRect();
        dot.animate?.([{transform:'translate('+(origin.left-end.left)+'px,'+(origin.top-end.top)+'px)'},{transform:'translateY(-10px)',offset:.8},{transform:'none'}],{duration:440});
      }
    }}
    function draw(){
      l.replaceChildren(el('strong','',a+moved));r.replaceChildren(el('strong','',b-moved));
      const rem=b-moved;
      for(let i=0;i<10;i++)l.append(el('i',i<a%10?'left':i<a%10+moved?'right':'empty'));
      if(a>=10)l.append(el('small','',Math.floor(a/10)*10+' ＋ '+(a%10+moved)));
      for(let i=0;i<Math.min(rem,10);i++)r.append(el('i','right'));
      r.append(el('small','',rem>10?'10 ＋ '+(rem-10):rem+'こ'));
      go.disabled=moved===need;undo.disabled=!moved;
      if(moved)other=0;
      flip.disabled=!moved&&!other;flip.textContent=moved?'まえの しき':'うつした あと';
      formula.textContent=a+' ＋ '+b+'　→　'+(a+moved)+' ＋ '+(b-moved);
      msg.textContent=moved===need?goal+' ＋ '+rem+' に なった！ あわせると？':b+' から '+moved+'こ うつしたよ';
    }
    r.onclick=move;draw();
    const split=button(row.parentElement,'もうひとつの やりかた　＋10 ずつ',()=>{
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
  function takes(box,records,choose,save){
    const recent=records.filter(t=>t.local).slice(-2);
    if(recent.length!==2)return;
    const row=el('div','duo');box.append(row);
    button(row,'Ａ・Ｂ ききくらべ',()=>{
      const {row:controls,msg,d}=panel('ふたつの こえを くらべよう');
      const player=Feel.media(new Audio());let selected=0,offset=0;
      const start=button(controls,'はじめから',()=>{offset=0;listen(selected)});
      const middle=button(controls,'５びょうから',()=>{offset=5;listen(selected)});
      middle.disabled=recent.some(t=>t.dur<=5.1);
      const buttons=recent.map((t,i)=>button(controls,i?'▶ Ｂ いま':'▶ Ａ まえ',()=>listen(i)));
      const keep=button(controls,'',()=>{player.pause();save(recent[selected]);d.close()});
      function listen(i){
        selected=i;player.pause();player.src=recent[i].url;player.currentTime=offset;
        buttons.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
        start.setAttribute('aria-pressed',offset===0);middle.setAttribute('aria-pressed',offset===5);
        keep.textContent=(i?'Ｂ':'Ａ')+(recent[i].savedId?' ほぞんずみ':' を のこす');keep.disabled=!!recent[i].savedId;
        msg.textContent=(i?'Ｂ':'Ａ')+'　'+offset+'びょうから。えらんだ こえだけ アルバムへ';
        player.play().catch(e=>{if(e.name!=='AbortError')msg.textContent='もういちど おしてね'})
      }
      d.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load()});listen(0)
    }).className='ab-listen';
    recent.forEach((t,i)=>{
      const card=el('div');row.append(card);
      button(card,i?'▶ いまの こえ':'▶ まえの こえ',()=>choose(records.indexOf(t)));
      button(card,t.savedId?'✓ ほぞんずみ':'📁 のこす',()=>save(t)).disabled=!!t.savedId
    })
  }
  return {map,shelf,picture,letters,pair,tools,firstBlock,transfer,receipt,evidence,jump,diff,hold,takes,panel};
})();