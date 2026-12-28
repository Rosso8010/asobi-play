'use strict';
window.LetterDesk=(()=>{
 const btn=(t,label,fn,cls)=>{const b=Playroom.btn(t,label,fn);if(cls)b.className=cls;return b};
 const tag=(name='div',cls='')=>{const n=document.createElement(name);n.className=cls;return n};
 const ns='http://www.w3.org/2000/svg';
 const palette={abc:['#186d9e','#dff4ff'],hiragana:['#994927','#ffebd8'],katakana:['#156656','#d5f7e3'],kanji:['#83532a','#ffe7a8']};
 const lowerCache=new Map();
 function side(ctx,g,w,h,mode,it,step,compiled,paths,done){
   if(w-g.x-g.s<152||h<375||!window.Path2D)return;
   const [ink,paper]=palette[mode],latin=mode==='abc';
   if(!latin&&!paths.length)return;
   const size=Math.min(160,w-g.x-g.s-45,.30*h),x=w-size-26,y=Math.max(123,(h-size)/2-10);
   ctx.save();ctx.translate(x,y);ctx.fillStyle=paper;
   rr(ctx,0,-8,size,size+42,24);ctx.fill();
   ctx.strokeStyle='#fffdf5';ctx.lineWidth=2;ctx.setLineDash([4,4]);
   ctx.beginPath();ctx.moveTo(size/2,1);ctx.lineTo(size/2,size-1);ctx.moveTo(5,size/2);ctx.lineTo(size-5,size/2);ctx.stroke();ctx.setLineDash([]);
   ctx.lineCap='round';ctx.lineJoin='round';ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+Math.min(19,size*.123)+'px sans-serif';
   ctx.fillText(latin?'こもじ':done?'できたね！':(step+1)+' / '+paths.length+' かく',size/2,size+10);
   if(latin){
     const ch=it.ch.toLowerCase(),ds=Workshop.letters[ch];
     if(ds){
       if(!lowerCache.has(ch))lowerCache.set(ch,ds.map(t=>new Path2D(t)));
       ctx.translate(size*.07,0);ctx.scale(size/140,size/140);ctx.strokeStyle=ink;ctx.lineWidth=8;
       for(const p of lowerCache.get(ch))ctx.stroke(p)
     }
   }else{
     ctx.scale(size/109,size/109);
     for(const [i,d] of paths.entries()){
       const p=compiled[i]??(compiled[i]=new Path2D(d));
       ctx.lineWidth=i===step&&!done?7.5:5.8;
       ctx.strokeStyle=done||i<step?ink:i===step?'#d5601e':'#95877068';ctx.stroke(p);
     }
   }
   ctx.restore();
   return 'left:'+x+'px;top:'+(y-8)+'px;width:'+size+'px;height:'+(size+42)+'px'
 }
 // Cache points in glyph coordinates, update only the next part, and connect
 // rapid pointer samples. A tap at the end or across a loop is insufficient.
 function trace(svg,progress,finished,miss){
   let samples=[],len=0,index=0,pointer=null,matrix=null,prev=null,tolerance=10;
   function begin(path,range=10){
     pointer=prev=null;tolerance=range;
     len=path.getTotalLength();const count=Math.max(1,Math.ceil(len/1.6));
     samples=Array.from({length:count+1},(_,i)=>path.getPointAtLength(i/count*len));index=0;
     progress(samples[0],0,len)
   }
   function follow(e){
     if(!samples.length||e.pointerId!==pointer)return;
     const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix);
     const before=index,start=prev||p,dx=p.x-start.x,dy=p.y-start.y;
     const count=Math.min(96,Math.max(1,Math.ceil(Math.hypot(dx,dy)/4)));
     for(let t=1;t<=count;t++){
       const x=start.x+dx*t/count,y=start.y+dy*t/count;
       while(index<samples.length){
          const q=samples[index];if((x-q.x)**2+(y-q.y)**2>tolerance**2)break;
          index++
       }
     }
     prev=p;
     if(index===samples.length){
       pointer=null;progress(samples.at(-1),len,len);samples=[];finished();return
     }
     if(index!==before)progress(samples[index],index/(samples.length-1)*len,len)
   }
   svg.onpointerdown=e=>{
     if(pointer!==null||!samples.length||e.button!==0)return;
     e.preventDefault();matrix=svg.getScreenCTM().inverse();prev=null;
     const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix),q=samples[index];
     if(Math.hypot(p.x-q.x,p.y-q.y)>tolerance*2){miss();return}
     pointer=e.pointerId;svg.setPointerCapture(pointer);follow(e)
   };
   const release=e=>{if(pointer===e.pointerId){pointer=prev=null}};
   svg.onpointermove=follow;
   svg.onpointerup=e=>{follow(e);release(e)};
   svg.onpointercancel=svg.onlostpointercapture=release;
   return {begin,clear(){samples=[];pointer=prev=null},widen(v){tolerance=v}}
 }
 function latin(ch,word,letters){
   const lower=ch.toLowerCase();if(!letters[lower])return;
   const {row,d,msg}=Fine.panel('こもじの おてほん');d.classList.add('mini160','latin161');row.classList.add('desk160');
   let now=lower,step=0,wide=false,paths=[],won=false;
   const title=d.querySelector('h2'),pair=tag('div','pairLetter161'),frame=tag('div','small160'),mirror=tag('div','sideLetter161');
   pair.append(frame,mirror);row.append(pair);
   const controls=tag('div','choices160');row.append(controls);
   const lettersFor=c=>c==='b'||c==='d'||c==='p'||c==='q'?['b','d','p','q']:c==='m'||c==='n'||c==='h'?['h','n','m']:c==='i'||c==='j'||c==='l'?['i','j','l']:c==='u'||c==='v'||c==='w'?['u','v','w']:c==='g'||c==='y'?['g','y']:[c,'b','d'];
   const set=lettersFor(lower);
   const lines='<path d="M6 15H114 M6 44H114 M6 97H114 M6 122H114" stroke="#8eb1c5" stroke-width="1.4" stroke-dasharray="3 3"/>';
   frame.innerHTML='<svg viewBox="0 0 120 140" role="img">'+lines+'<g stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"></g><path class="trail160" fill="none" stroke="#157567" stroke-width="10" stroke-linecap="round"/><circle r="6" stroke="white" stroke-width="2" fill="#c95228"/></svg>';
   const svg=frame.firstChild,trail=svg.querySelector('.trail160'),cursor=svg.lastChild;
   const engine=trace(svg,(p,pos)=>{
     cursor.setAttribute('cx',p.x);cursor.setAttribute('cy',p.y);trail.setAttribute('stroke-dasharray',pos+' 1000')
   },()=>{sfx('pop');step++;load()},()=>{msg.textContent='オレンジの ● から つづけよう'});
   const name=tag('b');mirror.append(name);
   const related=tag('div','related161');mirror.append(related);
   set.forEach(c=>{
     const b=btn(related,'',()=>{if(now===c)return;choose(c)});
     b.dataset.char=c;b.setAttribute('aria-label',c.toUpperCase()+' の こもじ');
     b.innerHTML='<svg viewBox="0 0 120 140" aria-hidden="true">'+lines+letters[c].map(d=>'<path d="'+d+'" stroke="#165979" stroke-linecap="round" stroke-width="8" fill="none"/>').join('')+'</svg><span>'+c.toUpperCase()+'</span>'
   });
   const help=btn(controls,'ゆび　ひろめ',()=>{wide=!wide;help.setAttribute('aria-pressed',wide);engine.widen(wide?15:10);msg.textContent=wide?'すこし はみでても いいよ':'ていねいに なぞってみよう'});
   help.setAttribute('aria-pressed','false');
   const retry=btn(controls,'この せんだけ',()=>{if(won)step--;load()});
   btn(controls,'↶ もういちど',()=>{step=0;load()});
   function load(){
     won=step>=paths.length;
     engine.clear();cursor.style.display=won?'none':'';
     delete msg.dataset.won;
     paths.forEach((p,i)=>p.setAttribute('stroke',i<step?'#0d8074':i===step?'#f6be5c':'#ceddde'));
     trail.setAttribute('d','');
     retry.textContent=won?'さいごの せんだけ':'この せんを やりなおす';
     if(won){msg.textContent=now+' が かけたよ！';msg.dataset.won='yes';sfx('star');return}
     trail.setAttribute('d',letters[now][step]);engine.begin(paths[step],wide?15:10);
     msg.textContent=(step+1)+' / '+paths.length+(paths[step].getTotalLength()<3?'　てんを おそう':'　● から きいろを なぞろう')
   }
   function choose(c){
     now=c;step=0;
     title.textContent=now.toUpperCase()+'　→　'+now+(now===lower?'　'+word.split('…').pop().trim().toLowerCase():'');
     name.textContent=({b:'みぎに まる',d:'ひだりに まる',p:'ぼうは ひだり',q:'ぼうは みぎ',i:'うえに てん',j:'したに のびる',l:'ながい ぼう'})[now]||'みくらべよう';
     related.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.char===c));
     svg.setAttribute('aria-label',c+'　こもじの おてほん');
     const g=svg.querySelector('g');g.replaceChildren();
     paths=letters[now].map(p=>{const n=document.createElementNS(ns,'path');n.setAttribute('d',p);g.append(n);return n});load()
   }
   choose(now)
 }


 function direction(initial,paths,items,choose){
   const {row,d,msg}=Fine.panel('さいごの せんは どっちへ？');
   d.classList.add('mini160','direction161');row.classList.add('desk160');
   const chars='シツンソ';let index=Math.max(0,chars.indexOf(initial));
   const svgFor=(ch,large)=>{
     const pathsFor=paths[ch];
     return '<svg viewBox="0 0 109 109" role="img" aria-label="'+ch+'">'+
       pathsFor.map((v,j)=>'<path d="'+v+'" fill="none" stroke="'+(j===pathsFor.length-1?large?'#e3a341':'#7da6c3':'#143853')+'" stroke-linecap="round" stroke-width="'+(large?7:6)+'"/>').join('')+'</svg>'
   };
   function start(){
     row.replaceChildren();delete msg.dataset.won;
     const ch=chars[index],neighbor=chars[index^1];
     const pair=tag('div','pairLetter161'),frame=tag('div','big160'),other=tag('div','sideLetter161');
     const compare=btn(other,'',()=>{index^=1;start()});
     compare.innerHTML=svgFor(neighbor,false)+'<strong>'+neighbor+' も みる</strong>';compare.setAttribute('aria-label',neighbor+' を みる');
     frame.innerHTML=svgFor(ch,true);pair.append(frame,other);row.append(pair);
     const svg=frame.firstChild,path=svg.querySelector('path:last-child'),origin=path.getPointAtLength(0),last=path.getPointAtLength(path.getTotalLength()),up=last.y<origin.y;
     svg.insertAdjacentHTML('beforeend','<circle cx="'+last.x+'" cy="'+last.y+'" r="4" stroke="#8a5811" stroke-width="2" fill="#fff"/><path fill="none" stroke="#148271" stroke-linecap="round" stroke-width="7" d="'+path.getAttribute('d')+'" stroke-dasharray="0 400"/><circle cx="'+origin.x+'" cy="'+origin.y+'" r="6.2" stroke="#fff" stroke-width="2" fill="#ba401f"/>');
     const cursor=svg.lastChild,trail=cursor.previousElementSibling;
     const actions=tag('div','choices160'),next=tag('div','choices160');row.append(actions,next);
     const traceGuide=trace(svg,(p,dist)=>{
       trail.setAttribute('stroke-dasharray',dist+' 500');
       cursor.setAttribute('cx',p.x);cursor.setAttribute('cy',p.y)
     },()=>win(up,true),()=>{msg.textContent='● が はじまり。○ まで たどろう'});
     traceGuide.begin(path,10);
     msg.textContent='「'+ch+'」の ● から なぞるか、 やじるしを おそう';
     let done=false;
     function win(right,drew){
       if(done)return;
       if(right!==up){msg.textContent='● が はじまり。○ まで たどろう';frame.classList.add('again');return}
       done=true;traceGuide.clear();frame.classList.remove('again');path.setAttribute('stroke','#067564');
       const arrow=up?'↗ みぎうえ':'↙ ひだりした';
       trail.setAttribute('stroke-dasharray','500 0');cursor.remove();
       const point=path.getPointAtLength(Math.max(0,path.getTotalLength()-11)),angle=Math.atan2(last.y-point.y,last.x-point.x)*180/Math.PI;
       svg.insertAdjacentHTML('beforeend','<path d="M-12-7 L0 0 -12 7" transform="translate('+last.x+' '+last.y+') rotate('+angle+')" stroke-width="4.5" stroke-linejoin="round" fill="none" stroke="#0d534a"/>');
       for(const b of actions.children){b.disabled=true;b.setAttribute('aria-pressed',String(b.textContent===arrow))}
       msg.textContent=(drew?'たどれたね！ ':'')+'「'+ch+'」は '+arrow;msg.dataset.won='yes';sfx('star');
       btn(next,ch+'を なぞる',()=>{d.close();choose(items.findIndex(v=>v.ch===ch))});
       btn(next,'くらべる →',()=>{index=(index+1)%chars.length;start()})
     }
     for(const [title,right] of [['↗ みぎうえ',true],['↙ ひだりした',false]])btn(actions,title,()=>win(right,false))
   }
   start()
 }




 // One sound may be written with two kana. Keep small letters distinct from
 // full-size distractors and show each beat without enforcing a tempo.
 const sounds=[
   ['きっぷ',['き','っ','ぷ'],'っ','つ','ちいさい「っ」で ひとやすみ',
    '<g transform="rotate(-10 75 55)"><path d="M16 24H135V44C122 44 122 63 135 63V84H16V64C31 64 31 44 16 44Z" fill="#ffda6a"/><path d="M102 25V84" fill="none" stroke-dasharray="4 7"/><rect x="33" y="34" width="51" height="34" rx="10" fill="#71cdd3"/><path d="M58 35V54M34 54H82M108 35H123M110 72H122" fill="none"/><circle cx="44" cy="70" r="6" fill="#445872"/><circle cx="71" cy="70" r="6" fill="#445872"/></g>'],
   ['でんしゃ',['で','ん','しゃ'],'ゃ','や','し と ちいさい ゃ で「しゃ」',
    '<path d="M13 93H137M31 82L20 100M115 82L126 100M61 25L75 9 92 25" fill="none"/><rect x="18" y="26" width="115" height="55" rx="14" fill="#ff835d"/><path d="M18 63H133" stroke="#fff0a8" stroke-width="7"/><g fill="#c8f4fa"><rect x="27" y="35" width="25" height="20" rx="4"/><rect x="61" y="35" width="25" height="20" rx="4"/><rect x="95" y="35" width="28" height="20" rx="4"/></g><g fill="#627187"><circle cx="41" cy="81" r="10"/><circle cx="108" cy="81" r="10"/></g>'],
   ['きゅうり',['きゅ','う','り'],'ゅ','ゆ','「きゅ」を のばすと「きゅう」',
    '<path d="M21 62Q71 78 104 20C120 0 145 25 127 49Q90 108 27 91Q0 84 21 62Z" fill="#4bb47f"/><ellipse cx="24" cy="76" rx="12" ry="16" fill="#d4ef90"/><path d="M45 73Q96 74 119 28" stroke="#a8e18c" fill="none"/><g stroke="none" fill="#227c5d"><circle cx="60" cy="83" r="3"/><circle cx="83" cy="73" r="3"/><circle cx="108" cy="57" r="3"/><circle cx="122" cy="37" r="3"/></g>'],
   ['ちょうちょ',['ちょ','う','ちょ'],'ょ','よ','「ちょ」を のばすと「ちょう」',
    '<path d="M75 56C35 -21 -14 33 35 65C16 101 64 105 75 65C91 104 132 101 116 65C166 30 108 -17 75 56Z" fill="#f8ac56"/><g fill="#fef1ac" stroke="#b65a2a"><circle cx="42" cy="41" r="13"/><circle cx="107" cy="41" r="13"/><circle cx="49" cy="78" r="8"/><circle cx="101" cy="78" r="8"/></g><path d="M74 47Q62 17 58 13M76 47Q88 17 92 13" fill="none"/><rect x="67" y="35" width="16" height="53" rx="8" fill="#785b86"/>'],
   ['ひこうき',['ひ','こ','う','き'],'う','お','「こう」は「こ」に「う」を つなげるよ',
    '<path d="M4 89H41M122 24H145M23 44H42" stroke="#77bdde" stroke-width="6"/><g transform="rotate(-12 75 58)"><path d="M54 52L37 15 57 15 95 52" fill="#fda370"/><path d="M14 32H27L47 52H108Q129 52 139 70Q129 79 105 79H38L26 73Z" fill="#d6eeff"/><path d="M53 69L33 96H59L98 70" fill="#fda370"/><path d="M108 61H127M46 60H90" stroke-dasharray="4 7" stroke-width="5"/></g>'],
   ['ぼうし',['ぼ','う','し'],'う','お','「ぼう」は「ぼ」に「う」を つなげるよ',
    '<ellipse cx="75" cy="72" rx="65" ry="21" fill="#ffe294"/><path d="M30 69Q24 14 75 16Q126 14 120 69Q76 85 30 69Z" fill="#ffce6c"/><path d="M30 52Q75 66 120 52L120 68Q75 82 30 68Z" fill="#eb7a73"/><path d="M49 41Q53 29 71 28" stroke="#fff6b1" stroke-width="6" fill="none"/>']
 ];
 function soundGame(){
    const {row,d,msg}=Fine.panel('ちいさい もじと のばす おと');
    d.classList.add('mini160','sounds161');row.classList.add('desk160');
    const art=tag('div','moraArt161'),slots=tag('div','moraSlots161'),deck=tag('div','pool160 tiles160'),
          controls=tag('div','choices160'),menu=tag('div','moraMenu161');
    const result=tag('div','wordWon161');
    row.append(art,slots,deck,result,controls,menu);
    let i=0,picks=[],part='';
    const svg=idx=>'<svg aria-hidden="true" viewBox="0 0 150 108"><g stroke="#273d54" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">'+sounds[idx][5]+'</g></svg>';
    const play=btn(controls,'♪ きく',()=>{speak(sounds[i][0],'ja-JP',.8);msg.textContent=sounds[i][1].join(' ・ ')});
    const back=btn(controls,'↶ もどす',()=>{const b=picks.pop();if(b)b.disabled=false;part='';render()});
    const hint=btn(controls,'ひとつ みる',()=>{part=sounds[i][0][picks.length];render()});
    const next=btn(controls,'つぎの え →',()=>start((i+1)%sounds.length));
    function render(){
      const [word,beats,special,other,tip]=sounds[i],count=picks.length;
      delete msg.dataset.won;slots.replaceChildren();
      let abs=0;
      for(const beat of beats){
         const group=tag('span');group.setAttribute('aria-label','おとの まとまり');
         for(const ch of beat){
            const cell=tag('b');cell.textContent=abs<count?ch:abs===count&&part?part:'・';
            if(abs===count)cell.className='now';
            if(ch===special&&'っゃゅょ'.includes(ch))cell.classList.add('small');group.append(cell);abs++
         }
         slots.append(group)
      }
      back.disabled=!count;hint.hidden=count===word.length;next.hidden=!hint.hidden;
      result.hidden=!hint.hidden;deck.hidden=hint.hidden;
      if(hint.hidden){
        result.replaceChildren(...Array.from(word,ch=>{const span=tag('span');span.textContent=ch;if(ch===special)span.className='focusSound161';return span}))
      }
      msg.textContent=part?tip:count?'つぎの もじは？':'えの なまえを つくろう';
      if(count===word.length){msg.textContent='できた！ '+word+'　'+tip;msg.dataset.won='yes';sfx('star')}
    }
    function start(ix){
      i=ix;picks=[];part='';deck.replaceChildren();
      const [word,beats,special,other,tip]=sounds[i];
      art.innerHTML=svg(i);
      for(const [j,b] of [...menu.children].entries())b.setAttribute('aria-pressed',String(j===i));
      const cards=Array.from(word+other);
      for(let j=cards.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[cards[j],cards[k]]=[cards[k],cards[j]]}
      cards.forEach(ch=>{
        const b=btn(deck,ch,()=>{
           if(picks.length>=word.length)return;
           if(ch!==word[picks.length]){
             msg.textContent=ch===other&&word[picks.length]===special?tip:'はじめの おとから かんがえよう';
             sfx('pop');return
           }
           picks.push(b);b.disabled=true;part='';sfx('click');render()
        });
        b.setAttribute('aria-label',('っゃゅょ'.includes(ch)?'ちいさい ':'')+ch)
      });render()
    }
    sounds.forEach(([name],j)=>{const b=btn(menu,'',()=>start(j));b.innerHTML=svg(j);b.setAttribute('aria-label',name+'で あそぶ')});start(0)
 }



 // Split only along the visible components in the actual handwriting paths.
 // The exercise compares placement and shape. It doesn't teach etymology.
 function parts(items,choose,source){
   const catalog=[
     ['休','亻','木',2,'左右','やすむ','ひとが きの そばに いるね'],
     ['林','木','木',4,'左右','はやし','きが にほん ならんだね'],
     ['町','田','丁',5,'左右','まち','ひだりは 田。みぎは 丁'],
     ['村','木','寸',4,'左右','むら','木が ひだりに あるよ'],
     ['男','田','力',5,'上下','おとこ','田の したに 力が あるね'],
     ['早','日','十',4,'上下','はやい','日の したに 十'],
     ['名','夕','口',3,'上下','な','夕の したに 口'],
     ['音','立','日',5,'上下','おと','立の したに 日'],
     ['字','宀','子',3,'上下','じ','やねの したに 子']
   ].filter(([letter])=>items.some(it=>it.ch===letter)&&source[letter]?.length);
   const {row,msg,d}=Fine.panel('ぶひんを あわせよう');
   row.classList.add('desk160');d.classList.add('mini160','parts161');
   const choices=tag('div','partsChoices161'),pieces=tag('div','joinParts161'),deck=tag('div','choiceParts161'),
         actions=tag('div','choices160');row.append(choices,pieces,deck,actions);
   let i=0,seen=false;
   function start(j){
     i=j;seen=false;
     actions.replaceChildren();deck.replaceChildren();delete msg.dataset.won;
     const [letter,a,b,cut,axis,reading,why]=catalog[i],vertical=axis==='上下';
     for(const [k,item] of [...choices.children].entries())item.setAttribute('aria-pressed',String(i===k));
     const diagram=tag('div','partsGrid161'+(vertical?' stack':''));
     const gap=tag('b');gap.textContent='？';const right=tag('b');right.textContent=b;diagram.append(gap,right);
     const display=tag('div','formed161'),arrow=tag('strong');arrow.textContent='➜';
     const ds=source[letter];
     display.innerHTML='<svg viewBox="0 0 109 109" aria-label="ぶひんの おてほん">'+ds.map((p,k)=>'<path d="'+p+'" fill="none" stroke="'+(k<cut?'#cbc6b7':'#106460')+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="5.2"/>').join('')+'</svg>';
     pieces.replaceChildren(diagram,arrow,display);
     msg.textContent=(vertical?'うえ':'ひだり')+'に おく ぶひんは？';
     const opts=Array.from(new Set([a,...(vertical?['日','立','田','夕']:['木','亻','田','日'])])).slice(0,3);
     const pos=(i*2+1)%opts.length;opts.splice(pos,0,opts.shift());
     for(const ch of opts)btn(deck,ch,()=>{
        if(seen)return;
        if(ch!==a){msg.textContent=(vertical?'うえの':'ひだりの')+' うすい せんを みてみよう';sfx('pop');return}
        seen=true;gap.textContent=a;gap.classList.add('fit');
        for(const node of deck.children){node.disabled=true;node.setAttribute('aria-pressed',String(node.textContent===ch))}
        const paths=[...display.querySelectorAll('path')].slice(0,cut);
        for(const p of paths)p.setAttribute('stroke','#ba4623');
        if(!Feel.still()&&!PREF.calm)display.animate?.([{opacity:.65},{opacity:1}],{duration:150});
        msg.textContent=reading+'　'+why;msg.dataset.won='yes';
        btn(actions,letter+'を なぞる',()=>{d.close();choose(items.findIndex(t=>t.ch===letter))});
        btn(actions,'つぎの もじ →',()=>start((j+1)%catalog.length));sfx('star')
     })
   }
   for(const [i,[letter,,, ,axis,reading]] of catalog.entries()){
     const b=btn(choices,letter,()=>start(i));b.setAttribute('aria-label',letter+' '+reading+' '+axis);b.dataset.letter=letter
   }
   start(0)
 }
 return {side,latin,direction,soundGame,parts}
})();
