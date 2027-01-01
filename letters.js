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
     const missing=Array.from(svg.querySelectorAll('path')).slice(0,paths[ch].length-1);
     const build=btn(other,'てんを もどす',()=>{
       if(done)return;
       missing.forEach(p=>p.style.visibility='hidden');build.hidden=true;
       const box=tag('div','parts166');other.append(box);compare.hidden=true;
       for(const a of (Math.random()<.5?[ch,neighbor]:[neighbor,ch])){
         const b=btn(box,'',()=>{
           if(a!==ch){msg.textContent='● から どっちへ すすむ？';return}
           missing.forEach(p=>p.style.visibility='');box.remove();compare.hidden=false;
           msg.textContent='できた！ さいごの せんも なぞろう';sfx('star');
           const words={シ:'🍋 レモンの □ロップ',ツ:'🌙 □キ',ン:'🍞 パ□',ソ:'🍦 □フトクリーム'};
           btn(other,'ことばに いれる',()=>{
             const {body}=Play166.sheet('□ に はいる もじは？');
             const tile=tag('h3');tile.textContent=words[ch];body.append(tile);
             for(const letter of [ch,neighbor].sort())btn(body,letter,()=>{
               tile.textContent=letter===ch?'✓ '+words[ch].replace('□',letter):'さいごの せんは どっち？ '+words[ch];
               if(letter===ch)sfx('star')
             }).innerHTML=svgFor(letter,false)+letter;
             body.classList.add('word167')
           })
         });
         b.innerHTML=svgFor(a,false);b.querySelector('path:last-child').remove();
         b.setAttribute('aria-label',a+' の てん')
       }
       msg.textContent='どの てんが あうかな？'
     });
     function win(right,drew){
       if(done)return;
       if(right!==up){msg.textContent='● が はじまり。○ まで たどろう';frame.classList.add('again');return}
       done=true;build.hidden=true;other.querySelector('.parts166')?.remove();compare.hidden=false;missing.forEach(p=>p.style.visibility='');traceGuide.clear();frame.classList.remove('again');path.setAttribute('stroke','#067564');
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
 function parts(items,choose,source,addTree){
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
        if(letter==='林'&&addTree)btn(actions,'もう１ぽん ふやす',()=>{d.close();addTree()});
        btn(actions,letter+'を なぞる',()=>{d.close();choose(items.findIndex(t=>t.ch===letter))});
        btn(actions,'つぎの もじ →',()=>start((j+1)%catalog.length));sfx('star')
     })
   }
   for(const [i,[letter,,, ,axis,reading]] of catalog.entries()){
     const b=btn(choices,letter,()=>start(i));b.setAttribute('aria-label',letter+' '+reading+' '+axis);b.dataset.letter=letter
   }
   start(0)
 }
 // The hand covers the live stroke. Mirror its direction just above the writing square.
 function ribbon(ctx,g,mode,pts,index,paths,passed,done,ch){
   if(!pts.length||g.s<270||g.y<71||done)return;
   const size=Math.min(34,g.s*.073),x=g.x+g.s/2,y=g.y<130?g.y-24:g.y+28;
   const [ink,paper]=palette[mode];
   ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
   if(mode==='abc'){
     ctx.fillStyle=paper;rr(ctx,-55,-19,110,38,18);ctx.fill();
     ctx.fillStyle=ink;ctx.font='bold 23px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillText(ch,-29,1);ctx.fillText(ch.toLowerCase(),29,1);
     ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.strokeStyle='#93b7cc';ctx.lineWidth=4;ctx.stroke();
     if(passed){ctx.beginPath();ctx.arc(0,0,10,-Math.PI/2,-Math.PI/2+Math.PI*2*passed/pts.length);ctx.strokeStyle=ink;ctx.stroke()}
   }else if(mode==='kanji'){
     const n=paths.length,pitch=Math.min(29,(g.s-40)/n);
     for(let i=0;i<n;i++){
       const a=(i-(n-1)/2)*pitch;
       ctx.fillStyle=i<index?'#197468':i===index?'#844c18':'#d8e2e5';
       ctx.beginPath();ctx.arc(a,0,Math.min(pitch*.42,i===index?12:8),0,Math.PI*2);ctx.fill();
       if(i===index){ctx.fillStyle='white';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i+1,a,1,pitch*.78)}
     }
   }else{
     // Keep aspect and the actual sweep. Render pen-down, tangent, and the end dot.
     let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
     for(const p of pts){l=Math.min(l,p.x);r=Math.max(r,p.x);t=Math.min(t,p.y);b=Math.max(b,p.y)}
     const s=Math.min(77/Math.max(1,r-l),size/Math.max(1,b-t));
     const X=p=>(p.x-(l+r)/2)*s,Y=p=>(p.y-(t+b)/2)*s;
     ctx.fillStyle=paper;rr(ctx,-61,-22,122,44,22);ctx.fill();
     ctx.strokeStyle=ink;ctx.lineWidth=4;
     ctx.beginPath();for(const p of pts)ctx.lineTo(X(p),Y(p));ctx.stroke();
     ctx.fillStyle='#c65927';ctx.beginPath();ctx.arc(X(pts[0]),Y(pts[0]),5,0,7);ctx.fill();
     const end=pts.at(-1),tail=pts[Math.max(0,pts.length-4)];
     ctx.translate(X(end),Y(end));ctx.rotate(Math.atan2(end.y-tail.y,end.x-tail.x));
     ctx.beginPath();ctx.moveTo(-6,-6);ctx.lineTo(1,0);ctx.lineTo(-6,6);ctx.stroke();
   }
   ctx.restore()
 }
 // Paper stickers use the same contour, eyes and line weight at both orientations.
 const face=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')" stroke="#26354d" stroke-width="3"><circle cx="-12" r="1.7"/><circle cx="12" r="1.7"/><path d="M-4 5q4 6 8 0" fill="none"/><path d="M-21 6h4m34 0h4" stroke="#f58d89"/></g>';
 const leaf='<path d="M52 27Q50 8 78 10Q73 27 52 27Z" fill="#70c889" stroke="#216654"/>';
 const apple='<path d="M50 34q2-16-7-22" stroke="#71513a" fill="none" stroke-width="6"/>'+leaf+
  '<path d="M50 31C10 15 1 61 30 86Q38 91 50 86Q71 95 83 69C99 38 78 20 50 31Z" fill="#f45767" stroke="#a3314c"/><path d="M24 52q0-8 8-11" stroke="white" stroke-width="6" fill="none"/>'+face(51,55);
 const duck='<path fill="#abe2fa" stroke="#479bc5" d="M10 79Q32 72 52 79T91 78Q69 95 27 88Z"/><path d="M28 53C7 14 62 3 65 34Q67 45 59 49Q80 55 85 43Q96 81 47 81Q15 81 28 53Z" fill="#ffd55a" stroke="#ad6626"/><path fill="#fa9052" stroke="#ac5028" d="M25 35q-26 4-5 12l13-4q3-7-8-8Z"/><circle cx="41" cy="33" r="3.5" fill="#26354d" stroke="none"/><path d="M41 59Q61 53 70 61Q50 81 41 59Z" fill="#ffec9d" stroke="#d48e38"/><path d="M47 41h5" stroke="#f59069" stroke-width="5"/>';
 const ice='<path fill="#e6a958" stroke="#985328" d="M27 44 48 92Q50 96 53 91L74 44Z"/><path fill="none" stroke="#ffde82" d="m32 51 28 18m-18-8 11-11m-7 26 22-20"/><path d="M19 41Q17 13 50 10Q81 10 81 40Q94 55 74 57Q66 69 53 57Q37 66 33 57Q9 60 19 41Z" fill="#f69cbc" stroke="#a34271"/><path d="M28 34q2-9 10-10" stroke="#fff6fb" stroke-width="6"/>'+face(54,35,.85);
 const pet=(c,ears)=>'<g stroke="#6c493c" fill="'+c+'">'+ears+'<path d="M16 53Q15 20 50 21Q87 20 85 56Q88 87 48 85Q11 86 16 53Z"/><ellipse cx="50" cy="63" rx="21" ry="14" fill="#fff2d8" stroke="none"/>'+face(50,54,1.18)+'<path d="M46 58h8l-4 4Z" fill="#503e41" stroke-width="2"/></g>';
 const bear=pet('#d39258','<circle cx="23" cy="26" r="15"/><circle cx="77" cy="26" r="15"/>');
 const cat=pet('#ffbe72','<path d="M17 47 15 10Q16 7 43 24M85 47 86 10Q80 8 58 24"/>')+'<path d="M18 58 5 54M19 63 5 67M82 58 95 54M81 63 95 67" fill="none"/>';
 const dog=pet('#ffdeb1','<path d="M9 58Q1 10 37 23L25 56Q15 71 9 58M91 58Q99 10 63 23L75 56Q86 71 91 58" fill="#af6d49"/>');
 const bunny=pet('#fff9ed','<path d="M33 39C5 0 41-14 44 35M56 35C66-14 95 0 66 39" fill="#fff9ed"/>');
 const egg='<path d="M50 10C81 11 110 89 50 89C-10 89 20 10 50 10Z" fill="#fffdf5" stroke="#986e3d"/><circle cx="51" cy="56" r="23" fill="#ffce4a" stroke="#d18637"/>'+face(51,54,.81);
 const orange='<circle cx="50" cy="56" r="35" fill="#ffad36" stroke="#ad6128"/>'+leaf+face(48,53);
 const pencil='<g transform="rotate(33 50 50)"><rect x="35" y="6" width="30" height="68" rx="6" fill="#ffb85b"/><path d="M36 70 50 97 64 70Z" fill="#ffefc3"/><path d="M46 90h8l-4 6Z" fill="#344555"/><path d="M36 24H64V11Q50 0 36 11Z" fill="#f58399"/>'+face(50,46,.55)+'</g>';
 const food='<path d="M13 69Q30 11 50 12T88 68Q99 90 54 90Q3 93 13 69Z" fill="#fffef7" stroke="#49596a"/><path d="M36 89V68H64V89Z" fill="#244459"/>'+face(51,48,1.14);
 const tree='<path d="M50 35V90M31 57l19 10 20-15" fill="none" stroke="#865534" stroke-width="10"/><path d="M26 62C1 62 6 26 26 27C30-1 71-1 75 28C104 38 89 76 59 61Q45 68 26 62Z" fill="#6fcb8f" stroke="#257153"/>'+face(50,34,.89);
 const sun='<path d="M49 5V15M50 84V95M6 50H16M84 50H94M18 18l7 7M82 18l-7 7M18 82l7-7M82 82l-7-7" stroke="#e38b35" stroke-width="6"/><circle cx="50" cy="50" r="29" fill="#ffd257" stroke="#ad692d"/>'+face(51,49);
 const cloudMoon='<path d="M60 9Q12 13 15 53Q19 93 58 87Q80 84 90 61Q36 81 60 9Z" fill="#ffdc6e" stroke="#926026"/><path d="m76 15 6 9 8 3-10 5-3 9-4-10-9-4 9-4Z" fill="#ffc357" stroke="#ac6b2b"/>'+face(34,48,.59);
 const boat='<path fill="#fb7f75" d="M13 56H88L75 79H25Z"/><path d="M48 52V10L14 51Z" fill="#f8ffff"/><path d="M56 52V19L84 52Z" fill="#4abbcd"/><path fill="none" d="M12 84q12-9 24 0t24 0t24 0" stroke="#328dc6"/>'+face(50,65,.6);
 const starStamp='<path d="M46 11q4-8 8 0l12 22 24 4q8 2 2 8L76 62l3 24q1 7-7 4L50 79 28 90q-8 3-7-4l4-24L7 45q-6-6 2-8l25-4Z" fill="#ffcf4a" stroke="#a26025"/>'+face(50,51);
 const drawings={A:apple,B:bear,C:cat,D:dog,E:egg,I:ice,M:cloudMoon,O:orange,R:bunny,S:starStamp,Y:boat,
   あ:duck,い:dog,う:bunny,え:pencil,お:food,ね:cat,み:orange,ほ:starStamp,つ:cloudMoon,よ:boat,り:apple,
   ア:ice,ウ:bunny,オ:orange,ヨ:boat,一:apple,月:cloudMoon,日:sun,木:tree,犬:dog};
 // Cut each sticker only when that card is opened. No texture atlas or platform-specific emoji required for the alphabet.
 function cutout(key){
   const sky='#66cbe4',red='#f66b73',green='#72c993',gold='#ffcb5d',ink='#293e5a',milk='#fffaf1',grape='#aa91de',wood='#b26a43';
   const p=(d,fill='none',stroke=ink,w=3.4)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
   const o=(x,y,r,fill,h=r,stroke=ink)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+fill+'" stroke="'+stroke+'"/>';
   const box=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
   const rot=(deg,draw,x=50,y=50)=>'<g transform="rotate('+deg+' '+x+' '+y+')">'+draw+'</g>';
   const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
   const dash=(d,c=ink,w=3.6)=>p(d,'none',c,w);
   const cap=(c=gold)=>p('M26 39 19 9 39 20 50 5 62 20 83 9 75 39Z',c)+o(50,25,4,red);
   const ears=(x=24,c='#efac6b',r=14)=>o(x,27,r,c)+o(100-x,27,r,c);
   const shell=(c=milk)=>p('M16 52Q16 24 50 23T84 52Q90 86 50 87Q10 86 16 52Z',c);
   const z=(w,x,y=x)=>'<g transform="translate('+x+' '+y+') scale('+w+')">';
   switch(key){
    case 'F':case 'さ':case '魚':case 'めだか':
      return p('M55 42L86 22Q94 19 91 34L88 50 91 73Q90 82 79 75L55 58Z',red)+p('M42 34Q38 13 65 14L58 41',gold)+o(41,51,34,sky,25)+dash('M47 29Q68 46 47 73M58 33Q75 51 57 70','#eaf9ff',5)+face(32,48,.8)+o(15,17,5,milk,5,'#428aaf');
    case 'G':
      return dash('M42 8Q61 18 48 39',wood,6)+leaf+many(3,i=>many(3-i,j=>o(25+i*12+j*24,41+i*20,15,['#b9a0f5','#9672ed','#b477d8'][i])))+face(50,50,.82);
    case 'H':
      return rot(-9,p('M20 61Q16 11 51 14Q81 13 80 60Z',gold)+p('M20 43H80V58H20Z',red)+o(50,64,43,gold,12)+o(70,46,9,milk)+o(70,46,3,red,3,'none'));
    case 'J':case 'じゅーす':
      return p('M22 31H78L69 89H31Z',milk)+p('M26 49Q39 43 52 49T74 48L68 87H32Z','#ffad43','none')+dash('M57 61L69 15 89 9',red,7)+box(19,26,62,10,5,sky)+face(49,62);
    case '王':return cutout('L')+cap();
    case 'K':case 'Q':
      return o(50,54,33,key==='Q'?wood:'#ca8a4f',36)+o(50,57,27,'#ffdfbf',26)+cap()+face(50,53)+(key==='Q'?o(20,67,5,red)+o(80,67,5,red):p('M51 70Q34 80 27 67Q40 58 51 70Q61 58 73 67Q66 80 51 70',wood));
    case 'L':case 'ら':case 'ラ':
      return many(9,i=>rot(i*40,o(50,22,16,'#e88038',16,'#a84e27')))+ears(26,gold,10)+o(50,52,29,gold,29,wood)+o(50,63,15,milk,10,'none')+face(50,49);
    case 'N':return p('M42 18Q38 46 21 57Q10 77 36 75Q53 87 64 75Q88 78 80 59Q67 45 62 18','#ffc5ae')+dash('M28 65q7-6 12-1M60 64q6-6 12 1','#b35442',5);
    case 'P':
      return ears(23,ink)+shell()+rot(25,o(34,51,9,ink,12),34,51)+rot(-25,o(66,51,9,ink,12),66,51)+o(35,49,3,milk,3,'none')+o(67,49,3,milk,3,'none')+p('M46 61H54L50 65Z',ink)+dash('M44 68q6 6 12 0');
    case 'T':case 'とら':
      return ears(24,gold)+shell(gold)+o(50,69,19,milk,12,'none')+dash('M39 26l3 8m8-9v12m11-11-3 8M19 50l9 4m-9 7 8 1M81 50l-9 4m9 7-8 1',ink,5)+face(50,53);
    case 'U':case 'か':
      return dash('M50 10V78C50 97 26 93 30 78',ink,6)+p('M8 54C11 3 88 3 92 54Q77 41 64 54Q50 42 35 54Q22 42 8 54Z',red)+p('M35 54Q36 19 50 16Q63 19 64 54Q50 42 35 54Z',milk)+o(16,72,3,sky,5,'none')+o(83,66,4,sky,6,'none');
    case 'V':
      return rot(31,p('M33 45Q23 23 50 24T67 45Q57 53 71 64Q87 91 51 93Q10 92 29 64Q44 54 33 45Z','#d68846')+box(45,6,10,43,4,wood)+dash('M35 12H65M50 38V80M40 69H60')+dash('M36 60l2-4M64 60l-2-4',wood,5))+dash('M23 17L85 66','#764633',5);
    case 'W':
      return p('M76 57Q63 38 40 40C-8 44 2 94 51 86Q83 83 87 55C103 31 83 38 79 44Q58 26 72 53Z',sky)+p('M14 70Q43 89 80 68Q56 96 21 82Z',milk,'none')+face(37,58)+dash('M35 28Q23 4 12 23M43 27Q47 7 58 16','#3797c6',5);
    case 'X':
      return rot(-9,dash('M8 41H92M8 66H92',wood,5)+many(5,i=>box(11+i*16,20+i*4,15,66-i*8,5,[red,gold,green,sky,grape][i])))+dash('M43 41L80 10',ink,5)+o(40,42,7,milk);
    case 'Z':case 'し':case 'シ':
      return p('M28 29L14 12Q36 10 38 26M65 25Q71 6 86 13L72 32',milk)+shell()+p('M32 31L70 23 59 8Z',ink)+dash('M24 40l13 6m-17 6 13 6M75 39l-12 6m17 8-12 5M50 30V41',ink,5)+o(50,73,22,'#cfdded',14)+o(43,72,2,ink)+o(57,72,2,ink);
    case 'き':
      return p('M12 13L40 25Q49 20 60 25L88 13 80 65Q78 72 50 87Q21 73 18 65Z','#f4a444')+p('M18 57Q33 44 50 68Q67 45 82 57Q71 79 50 87Q29 78 18 57Z',milk,'none')+p('M45 67H55L50 72Z',ink)+face(50,48);
    case 'く':case '車':
      return box(11,44,78,28,9,red)+p('M24 44L34 23H62L77 44Z',sky)+dash('M51 24V43')+o(26,73,10,ink)+o(74,73,10,ink)+o(26,73,4,milk,4,'none')+o(74,73,4,milk,4,'none')+face(49,53,.75);
    case 'け':case 'ケ':
      return box(12,36,76,51,9,milk)+p('M13 60H87V72H13Z','#ffb5bd','none')+p('M11 51Q8 25 32 27Q50 15 71 27Q91 28 89 51Q83 63 72 50Q63 63 51 50Q38 63 28 50Q19 61 11 51Z',milk)+p('M51 37Q20 16 49 14Q84 11 51 37Z',red)+p('M36 9L48 16 65 9 57 21 43 21Z',green)+face(49,66,.8);
    case 'こ':case 'コ':
      return ears(20,'#9baec1',16)+shell('#bfd0dc')+o(50,56,8,ink,11)+o(33,49,2,ink)+o(67,49,2,ink)+dash('M46 71q4 4 8 0');
    case 'す':case 'ス':
      return rot(12,p('M10 65L50 10 90 65Q50 99 10 65Z',green)+p('M14 60L50 10 86 60Q50 90 14 60Z',milk)+p('M18 56L50 12 82 56Q50 84 18 56Z',red,'none')+dash('M36 49l-2 4M50 32v4M64 49l2 4M50 56v4',ink,5));
    case 'せ':
      return box(8,12,84,57,6,'#218378')+dash('M17 34H36M26 25V44M49 29V42M59 29H69M59 41H69',milk,4)+p('M40 90Q40 61 63 61Q87 61 90 90Z',sky)+dash('M24 50L42 80',wood,5)+o(65,50,20,'#ffe4c4')+p('M44 49Q40 22 65 27Q91 27 85 49L71 39Q62 48 44 49',wood)+face(65,51,.71);
    case 'そ':case '空':
      return o(55,52,43,'#93e2fc',39,'none')+z(.53,6)+sun+'</g>'+p('M20 79C-2 78 2 53 23 51C24 20 63 23 64 45C95 31 106 81 77 79Z',milk)+face(48,58);
    case 'た':
      return p('M15 46L20 79Q50 98 80 79L85 44Z',red)+dash('M18 56L31 81 48 57 65 83 82 54',gold,5)+o(50,45,35,milk,13)+dash('M13 9l25 22M84 8L63 30',wood,6)+o(36,31,6,gold)+o(64,31,6,gold);
    case 'ち':
      return p('M50 43Q15 -1 8 32Q5 53 29 56Q8 71 24 83Q39 92 51 62Q64 93 78 82Q93 66 70 54Q97 51 92 29Q83 0 50 43Z','#fa9dab')+o(26,36,9,gold)+o(75,36,9,gold)+dash('M49 32Q45 17 36 14M53 33Q59 14 65 15')+o(51,53,9,grape,23)+o(51,35,11,milk)+face(51,33,.5);
    case 'て':
      return rot(15,p('M26 81C16 67 7 54 10 46Q14 38 23 44L31 53V26Q28 3 47 9Q63 5 73 19Q84 43 69 81Z',red)+dash('M37 47l13 12 14-14M50 32V69M34 51H68',milk,4)+box(24,73,49,18,5,milk));
    case 'と':
      return o(50,51,39,'#ffae58')+o(50,51,31,milk)+dash('M50 24V30M50 72V78M23 51H29M71 51H77M50 34V51L67 58')+o(50,51,4,red);
    case 'な':case 'ナ':
      return p('M69 18Q100 41 61 73Q35 94 11 71Q7 58 20 56Q36 55 42 32Q50 14 69 18Z','#8665c3')+p('M43 30Q46 16 61 15L78 5 82 13 71 19Q83 23 81 39L65 31 58 40 56 29Z',green)+face(45,54,.88);
    case 'に':
      return many(5,i=>dash('M'+(8+7*i)+' 69A'+(42-i*7)+' '+(42-i*7)+' 0 0 1 '+(92-7*i)+' 69',[red,'#ff9f50',gold,green,sky][i],8))+o(21,71,16,milk,10)+o(81,71,16,milk,10);
    case 'ぬ':
      return rot(-9,box(18,15,69,66,6,'#fed6b4')+box(12,22,69,66,6,sky)+many(3,i=>dash('M'+(27+20*i)+' 26V82M17 '+(37+19*i)+'H76',milk,5))+p('M57 88L81 63V83Q82 89 77 88Z',milk));
    case 'の':
      return box(21,13,58,67,12,sky)+box(29,23,42,25,4,milk)+dash('M50 26V44M34 80L24 93M66 80L76 93M34 89H66',ink,6)+o(34,65,5,gold)+o(66,65,5,gold)+face(50,57,.65);
    case 'は':case '花':case 'すみれ':
      return dash('M50 47V95M50 88L29 72M50 84L70 65','#398654',7)+many(6,i=>rot(60*i,o(50,20,13,key==='すみれ'?grape:'#ff9abb',16),50,38))+o(50,38,16,gold)+face(50,37,.72);
    case 'ひ':
      return rot(40,p('M41 84L42 64 8 69V55L42 39Q38 3 50 4Q62 3 58 39L92 55V69L58 64 59 84 69 89V94L50 91 30 94V89Z','#edf7ff')+dash('M45 21Q50 17 55 21',sky,6)+dash('M14 58V64M86 58V64',red,7));
    case 'ふ':
      return dash('M46 68Q42 76 51 80T49 95',ink,2.5)+o(50,38,27,red,32)+p('M50 69L44 76H56Z',red)+face(50,40)+dash('M33 29Q35 20 42 17',milk,5);
    case 'へ':
      return p('M75 44Q57 70 24 60Q-4 56 13 76Q27 94 66 81T89 62Q88 50 75 44Z',green)+o(68,35,24,'#8ad671',21)+face(68,32)+dash('M18 65l6 9m17-5 6 9',gold,6)+dash('M67 47V59M67 59l5 4M67 59l-4 5',red);
    case 'ま':
      return rot(-13,o(50,50,39,red)+p('M12 52Q35 7 67 16Q46 47 88 59L80 75Q39 95 12 52Z',gold)+dash('M11 51Q38 69 67 15M50 64Q65 77 83 68',milk,5));
    case 'む':
      return o(50,32,20,ink)+dash('M32 40L15 30M68 40L85 30M22 54H9M79 54H92M31 73L15 83M69 73L85 83',ink,5)+o(50,57,30,red,33)+dash('M50 26V88')+o(37,43,4,ink)+o(65,43,4,ink)+o(34,65,5,ink)+o(66,65,5,ink);
    case 'め':
      return dash('M8 55L20 18H33M91 55L80 18H67M41 55Q50 43 59 55',ink,6)+o(26,57,19,'#bfe9fd')+o(74,57,19,'#bfe9fd')+dash('M17 53l6-6M65 53l6-6',milk,4);
    case 'も':case 'モ':
      return p('M48 28Q11 7 12 52Q12 86 50 88Q94 79 88 45Q82 14 48 28Z','#ff9eab')+dash('M48 32Q63 54 55 70','#cd6378')+leaf+face(44,54);
    case 'や':case '山':
      return p('M6 81L42 16Q46 9 51 17L71 52 82 41 96 81Z',green)+p('M27 43L42 16Q46 9 51 17L67 44 52 39 45 48 39 38Z',milk)+face(45,60);
    case 'ゆ':
      return o(51,68,27,milk,24)+o(51,32,21,milk)+p('M30 22L33 5H66L72 24Z',sky)+dash('M26 49Q45 58 74 49M62 52L77 73',red,8)+face(51,31,.9)+o(51,66,2,ink)+o(51,78,2,ink);
    case 'る':case 'ル':
      return o(50,51,39,milk)+many(6,i=>rot(i*60,p('M50 51V17Q71 16 79.4 34Z',[sky,red,gold,green,grape,red][i],ink,1.6),50,51))+p('M40 43L74 32 59 61Z',milk)+o(50,51,9,gold);
    case 'れ':case 'レ':
      return rot(-28,p('M14 43Q23 24 46 23Q71 22 85 40Q98 44 91 55Q80 79 51 79Q19 78 11 61Q0 49 14 43Z','#ffe464')+dash('M24 44Q32 33 49 33',milk,5)+face(51,50));
    case 'ろ':
      return rot(38,p('M30 70Q8 82 16 53L32 37M70 70Q92 82 84 53L68 37',red)+p('M33 68Q18 26 50 6Q81 26 67 68Z',milk)+o(50,39,11,sky)+p('M40 72Q37 85 49 95Q64 85 60 72Z',gold)+dash('M34 64H66',red,6));
    case 'わ':case 'ワ':
      return p('M33 37Q38 13 55 28Q71 12 79 33Q90 35 90 60Q87 88 51 84L18 75Q10 73 11 62L5 47Q3 38 33 37Z',green)+o(46,33,7,milk)+o(67,33,7,milk)+o(46,33,2,ink)+o(67,33,2,ink)+p('M16 55L25 69 32 55 39 70 46 55 52 66 60 55',milk)+dash('M11 55H66M15 45h2');
    case 'ん':case 'ン':case 'ぱん':
      return box(19,31,62,57,8,'#e39248')+p('M20 53Q4 50 9 30Q20 5 50 16Q92 5 92 37Q91 48 80 52V79Q80 87 71 87H27Q19 87 19 79Z','#efaf67')+p('M28 46Q10 28 38 23L51 25Q92 20 72 46V78H28Z','#ffedcd','none')+face(50,47);
    case 'を':
      return p('M14 48L31 66 74 22 87 34 44 80H26L5 57Z','#ffcb9d')+o(28,26,15,sky)+o(68,57,22,'#a6e2f5')+o(79,25,8,milk)+o(43,44,12,milk)+o(24,22,4,milk,4,'none')+face(67,54,.88);
    case 'イ':
      return p('M6 41Q12 40 17 37C20 18 50 16 60 26L75 14 72 35Q83 47 78 74L91 84Q81 90 72 82Q54 90 56 83L67 73Q58 46 32 55Q18 52 6 47Z',sky)+o(34,36,3,ink)+p('M33 48Q42 66 56 64L49 48Z',sky);
    case 'エ':
      return dash('M34 31Q34 1 50 7Q66 2 66 31')+p('M32 25H68Q65 44 83 52L89 87H11L18 52Q33 45 32 25Z',red)+box(32,55,36,24,8,milk)+face(50,62,.8);
    case 'カ':
      return box(9,28,82,54,9,sky)+box(34,17,34,15,4,milk)+o(50,55,22,milk)+o(50,55,15,ink)+o(55,49,5,milk,5,'none')+box(16,34,12,8,2,gold);
    case 'キ':
      return dash('M38 29L34 10M62 28L67 10',wood,7)+ears(20,gold,9)+shell(gold)+o(50,68,27,'#ffeaca',17)+o(35,42,3,ink)+o(65,42,3,ink)+face(50,62,.77)+o(49,33,5,wood,5,'none');
    case 'ク':
      return o(50,51,39,'#f6b566')+many(7,i=>rot(i*51,p('M44 19q7-6 12 4l-4 6-8-2Z',wood,'#703c34'),50,51))+face(50,47);
    case 'サ':
      return o(50,50,39,milk)+p('M34 44L50 31 66 44 60 63H40Z',ink)+many(5,i=>rot(i*72,p('M34 15Q50 7 66 15L50 23Z',ink)+dash('M50 19V36',ink,2)));
    case 'セ':
      return p('M35 18Q52 35 65 18Q87 20 96 54L79 65 70 51 74 86H26L30 51 20 65 5 54Q18 19 35 18Z',green)+dash('M32 21Q50 42 68 21M31 80H69',milk,5)+p('M32 59L42 46 51 59 60 46 69 59',gold);
    case 'ソ':
      return p('M26 52L49 94 74 52Z','#eeb777')+p('M22 54Q13 44 27 38Q20 24 39 21Q50 21 50 6Q75 13 70 28Q84 32 78 42Q90 51 73 58H28Z',milk)+dash('M31 28L60 24M28 39L56 35','#e3a25f',3)+face(49,43,.73);
    case 'タ':
      return many(5,i=>rot((i-2)*35,p('M43 58Q42 90 52 90Q63 86 57 57',red)))+o(50,40,31,red)+o(37,36,3,ink)+o(63,36,3,ink)+o(50,52,8,milk)+o(50,52,3,ink);
    case 'チ':
      return p('M12 48L63 17 88 38V77L12 84Z',gold)+dash('M12 48L88 38')+o(30,65,7,'#dc8847')+o(60,30,4,'#dc8847')+o(69,54,7,'#dc8847')+o(49,72,3,'#dc8847');
    case 'ツ':
      return box(42,66,17,29,4,wood)+p('M50 11L77 39H66L84 61H73L91 81H9L27 61H16L35 39H24Z',green)+o(48,36,5,gold)+o(32,54,5,red)+o(64,62,5,sky)+o(43,70,5,gold)+z(.36,32,-1)+starStamp+'</g>';
    case 'テ':
      return dash('M36 23L23 9M53 23 69 9M26 79L22 91M74 79L78 91',ink,5)+box(9,22,82,60,12,'#ee9160')+box(16,29,53,45,8,sky)+o(80,40,5,gold)+o(80,56,5,milk)+face(43,47);
    case 'ト':
      return o(50,55,38,red,33)+p('M50 28L23 13 44 19 49 6 55 21 76 14 64 29 73 36 50 31 27 40 34 30Z',green)+face(50,55);
    case 'ニ':
      return rot(38,p('M32 36Q29 26 43 24Q23 6 41 7L51 24Q62 1 73 12L59 33Z',green)+p('M29 42Q47 19 69 38L54 90Q51 103 44 90Z','#ff9941')+dash('M31 51h12M64 66h-8M42 74h6',wood));
    case 'ヌ':
      return dash('M22 16L89 9M23 23L90 17',wood,5)+many(4,i=>dash('M'+(34+i*7)+' 25q-6 11 0 29','#e2a637',4))+p('M8 45H92Q89 81 51 91Q11 82 8 45Z',red)+dash('M14 54H86',milk,5)+face(50,68);
    case 'ネ':
      return p('M30 12H70L63 33H36ZM37 33H63L72 76 50 95 28 76Z',sky)+dash('M34 52L63 39M31 72L67 55',milk,7);
    case 'ノ':case '本':
      return rot(-9,box(17,10,67,81,8,red)+box(29,22,43,22,3,milk)+dash('M27 12V88M36 32H66')+face(54,65));
    case 'ハ':
      return box(13,61,74,23,12,gold)+box(11,51,78,19,9,wood)+p('M11 42H89V53L76 59 65 54 50 60 36 54 23 59 11 54Z',green)+p('M10 43Q13 12 50 12Q88 10 90 43Z','#f4ac5a')+dash('M33 24l3-2M62 26l3-2M47 19h3',milk)+face(50,30,.8);
    case 'ヒ':
      return p('M34 54L6 88 87 80 65 49Z',red)+o(50,49,32,sky)+p('M17 43Q51 34 83 43L72 59Q60 64 50 52Q36 65 26 59Z',ink)+o(32,48,7,milk,4)+o(68,48,7,milk,4)+dash('M42 65Q50 73 57 65')+p('M43 24H59L50 31Z',gold);
    case 'フ':
      return '<g transform="translate(4 12) scale(.53)">'+apple+'</g><g transform="translate(44 15) scale(.51)">'+orange+'</g>'+p('M8 55H92L78 87H22Z',gold)+dash('M30 60L34 83M50 60V83M70 60L66 83M15 71H85',wood,3);
    case 'ヘ':
      return dash('M42 28V11M13 12H79M22 53L6 32M29 85H76M47 73V84M66 73V84',ink,5)+p('M9 43L28 46Q37 17 65 28Q96 39 90 68Q36 87 29 61L9 59Z',red)+p('M59 32V56H89Q83 34 59 32Z',sky)+o(12,48,7,gold);
    case 'ホ':
      return box(18,9,64,81,6,milk)+many(3,i=>many(3,j=>box(25+j*18,16+i*17,13,12,2,sky)))+box(38,67,24,24,1,wood)+box(27,63,46,8,3,red);
    case 'マ':
      return rot(34,p('M32 38H68L61 92H39Z',sky)+o(50,30,23,red)+dash('M30 35L71 24',milk,4)+o(50,68,5,ink));
    case 'ミ':case 'ぎゅうにゅう':
      return p('M18 28L30 10H70L83 28V90H18Z',milk)+p('M18 28H83V47H18ZM19 81H82V90H19Z',sky)+dash('M30 11V24H66L70 11')+face(50,58);
    case 'ム':return cloudMoon;
    case 'メ':
      return dash('M50 23V9M35 13L66 7','#41673b',7)+o(50,56,35,'#9cdd76')+dash('M18 45L60 88M31 29L81 79M52 23L84 55M18 64L57 25M33 86L82 37M55 89L82 62','#f1ffd3',4)+face(48,53);
    case 'ヤ':
      return p('M27 32Q11 4 31 7L44 32M56 32L71 6Q86 2 73 32',wood)+ears(18,milk,12)+p('M33 65L42 94 50 86 56 94 67 65Z',milk)+shell(milk)+o(50,67,19,'#ffc2b0',11)+face(50,49);
    case 'ユ':
      return pet('#fffaf2','<path d="M16 45L11 10Q26 9 40 32M63 30L87 8 80 44"/>')+p('M44 31L53 4 60 31Z',gold)+p('M18 46Q0 27 43 20Q57 37 18 46Z','#ed91c9');
    case 'リ':case 'りぼん':
      return p('M45 44L27 86 15 77 9 86 29 45M57 43L76 88 85 78 91 85 69 43',red)+p('M50 42Q5 0 11 46Q6 83 50 47Q92 85 91 39Q95 1 50 42Z',red)+dash('M28 38L48 45 72 38')+box(39,31,22,25,8,'#ffafb9');
    case 'ロ':
      return dash('M50 10V25M16 45H7V64H17M83 45H93V64H84',ink,6)+o(50,11,6,red)+box(15,23,70,62,11,sky)+box(24,33,52,29,8,ink)+o(37,46,4,milk)+o(63,46,4,milk)+box(31,68,38,9,3,milk);
    case 'ヲ':
      return p('M50 22Q25 8 9 20V78Q27 67 50 84Q76 68 92 78V20Q75 9 50 22Z',milk)+dash('M50 24V83M18 31H40M18 44H36M59 32H82M60 44H80',sky,4);
    case 'かっぱ':
      return ears(18,green,8)+shell(green)+p('M13 24L24 14 32 20 41 11 52 20 64 10 71 17 86 11 82 29Q47 43 18 28Z','#387553')+o(50,20,23,milk,9)+o(50,65,20,gold,8)+dash('M37 66H63')+o(37,47,3,ink)+o(63,47,3,ink);
    case 'こま':
      return rot(-22,dash('M50 10V88',wood,9)+p('M11 46Q51 107 89 46Z',red)+o(50,45,39,milk,15)+o(50,44,25,sky,9)+dash('M50 17V44',wood,7));
    case 'とうふ':
      return p('M9 29L39 12 90 25V73L57 90 9 74Z',milk)+dash('M10 31L57 44 89 27M57 44V89')+face(33,53,.8)+o(50,27,6,green,3);
    case 'ごま':
      return p('M8 51H92Q87 82 50 89Q14 82 8 51Z',sky)+o(50,50,42,milk,12)+many(13,i=>o(22+(i*27)%61,46-(i%4)*5,4,ink,6))+face(48,67,.74);
    case 'もり':
      return '<g transform="translate(1 26) scale(.69)">'+tree+'</g><g transform="translate(32 22) scale(.69)">'+tree+'</g><g transform="translate(20 2) scale(.7)">'+tree+'</g>';
    case 'はさみ':
      return p('M50 52Q10 12 33 9L58 56M51 53Q90 12 69 9L43 56','#cee1eb')+o(50,51,5,ink)+o(30,73,14,red)+o(30,73,6,milk)+o(70,73,14,sky)+o(70,73,6,milk);
    case 'きのこ':
      return box(32,38,36,50,12,milk)+p('M12 54Q12 11 50 10Q90 13 89 53Q80 63 50 56Q20 62 12 54Z',red)+o(45,27,7,milk,7,'none')+o(70,41,6,milk,6,'none')+o(28,44,5,milk,5,'none')+face(50,69,.81);
    case 'まつり':
      return box(36,6,28,88,7,ink)+o(50,50,29,red,36)+dash('M25 34H75M23 64H77',gold,5)+face(50,47);
    case 'のこぎり':
      return rot(-43,p('M31 33H93V58L85 65 79 59 73 65 67 59 61 65 55 59 49 65 43 59 37 65 31 59Z','#bfcfd9')+box(6,30,27,39,7,wood)+box(13,39,11,22,3,milk));
    case 'うみ':
      return o(50,50,42,'#c3edff',42,'none')+o(61,26,13,gold)+p('M7 52Q21 39 35 52T64 52T94 52Q81 91 51 91Q23 91 7 52Z',sky)+dash('M20 68q8-6 16 0t15 0t15 0t13 0',milk,4);
    case 'びーだま':
      return o(50,50,37,sky)+p('M17 51Q16 10 69 18Q23 37 80 70Q26 94 17 51Z',grape,'none')+o(39,33,10,milk,6,'none');
    case '百':return rot(-8,box(13,7,73,86,5,milk)+dash('M24 19H72M24 28H46','#8eb1cb',3)+o(50,57,26,'none',26,red)+'<text x="50" y="64" text-anchor="middle" font-size="21" stroke-width=".7" fill="#b03940">100</text>');
    case '千':return p('M50 68L8 16 56 42 93 21 69 64 44 82 18 72Z',sky)+p('M40 66L26 22 10 29 29 13 55 56Z',milk)+p('M39 67L88 39 70 66 45 82Z',grape)+dash('M39 67L46 80');
    case '上':return '<g transform="translate(16 -1) scale(.67)">'+cat+'</g>'+box(9,59,82,13,4,wood)+dash('M23 72V89M76 72V89',wood,7);
    case '下':return '<g transform="translate(22 39) scale(.56)">'+dog+'</g>'+box(6,15,88,14,4,gold)+dash('M16 31V88M84 31V88',wood,8);
    case '左':return p('M6 45L39 11V32H57Q86 32 87 64V88H62V65Q62 56 55 56H39V79Z',green);
    case '右':return p('M94 45L61 11V32H43Q14 32 13 64V88H38V65Q38 56 45 56H61V79Z',sky);
    case '中':return p('M15 38L49 27 87 39V79L49 90 15 79Z',gold)+p('M15 38L4 20 38 11 49 27 62 10 96 19 87 39 49 50Z',milk)+dash('M49 51V90M17 40 49 28 85 40')+o(50,39,13,red)+face(48,63,.7);
    case '大':return ears(24,'#a3b9e1',21)+shell('#b8c6df')+p('M40 53V81Q55 101 73 81L62 73 58 78V52','#a3b9e1')+o(32,49,2,ink)+o(68,49,2,ink)+dash('M42 62H56M42 70H56');
    case '小':return dash('M40 56L29 76 19 82M57 54L59 74 50 84M68 49L79 74 72 82M44 46L41 21M60 47L67 19',ink,4)+o(72,46,17,wood)+o(45,51,10,ink)+o(24,49,15,'#824e44')+o(77,40,4,milk)+o(79,40,1,ink);
    case '年':return cutout('ケ')+dash('M50 9V22',gold,5)+o(50,7,4,red,6);
    case '早':return o(45,22,13,red)+o(62,26,11,red)+shell()+p('M41 56L50 65 61 55 51 49Z',gold)+o(33,47,2,ink)+o(67,47,2,ink)+dash('M10 23L4 15M13 13V7M88 24 95 15',gold,4);
    case '川':return p('M16 9H58Q44 28 64 45T89 90H16Q76 74 42 55T16 9Z',sky)+dash('M24 27Q40 48 34 26M54 65Q65 74 52 84',milk,4)+'<g transform="translate(47 12) scale(.45)">'+cutout('F')+'</g>';
    case '土':return p('M6 83Q15 57 50 65T94 83Z','#cc8e5e')+dash('M49 68V30','#247451',6)+p('M48 49Q9 49 9 18Q46 13 48 49M52 40Q52 4 88 10Q83 46 52 40',green)+o(27,75,3,wood,3,'none')+o(67,72,3,wood,3,'none');
    case '田':return o(50,74,44,'#b4e7c5',15)+o(50,56,30,green,22)+ears(33,green,12)+o(34,28,6,milk)+o(66,28,6,milk)+o(34,28,2,ink)+o(66,28,2,ink)+dash('M34 57Q51 73 66 57');
    case '天':return sun;
    case '生':return o(50,41,30,gold,32)+o(39,35,2,ink)+o(61,35,2,ink)+p('M42 46L50 42 58 46 50 50Z','#ed8842')+p('M13 50L32 62 44 51 60 65 69 52 87 55Q81 94 50 92Q18 89 13 50Z',milk);
    case '草':return p('M43 88Q10 66 9 29Q33 32 43 65Q39 23 55 7Q68 29 61 67Q73 41 94 40Q87 78 64 87Z',green)+dash('M26 47L42 79M55 28V78M68 80L81 54','#328460');
    case '虫':return cutout('む');
    case '人':return o(55,17,12,'#ffdeb9')+dash('M47 59L33 84 18 85M50 59L74 75V89',ink,9)+dash('M26 53L48 37 64 54 83 45',wood,8)+p('M41 29Q50 27 59 34L61 62H33Z',red);
    case '名':return rot(-14,box(9,29,82,54,8,milk)+box(34,17,32,18,6,sky)+o(30,50,7,gold)+dash('M21 66Q30 54 39 66M50 48H81M51 58H76M50 68H66',ink,3));
    case '女':case '男':{
      const short=key==='男';
      return (short?'':ears(18,wood,12))+shell('#ffdcc0')+p(short?'M16 54Q8 14 45 14L67 8 59 15Q89 12 85 49L64 30 57 41 49 29 34 40 31 33Z':'M16 50Q8 12 50 15Q92 11 84 52L68 38 58 45 54 34 46 44 42 36 31 42Z',wood)+face(50,52);
    }
    case '子':return cat;
    case '目':return o(50,51,42,milk,38)+dash('M16 45Q27 58 42 47M58 46Q71 59 82 46M43 68Q50 74 57 68')+o(28,61,5,'#ffaaa9',3,'none')+o(72,61,5,'#ffaaa9',3,'none');
    case '耳':return bunny;
    case '口':return o(50,50,40,'#ffdeae')+o(50,64,13,'#a93951',15)+o(50,71,8,red,6,'none')+o(35,37,3,ink)+o(65,37,3,ink);
    case '手':
      return rot(12,p('M26 81L6 49Q5 40 15 43L26 56V18Q30 10 37 17V40 12Q45 3 52 13V39 16Q60 7 66 18V42 29Q72 20 79 29V59Q79 91 54 91H40Z','#ffce97')+dash('M37 16V39M52 14V38M66 18V41M29 55Q44 60 39 70',wood,3));
    case '足':return rot(-17,o(50,65,28,wood,21)+many(4,i=>o(17+22*i,i===0||i===3?37:22,8,wood,12)));
    case '見':return dash('M53 48L31 90M55 45L72 91',ink,6)+rot(-26,box(8,29,74,22,6,gold)+box(7,34,14,13,3,sky)+box(73,23,14,34,5,sky))+z(.35,3)+starStamp+'</g>';
    case '音':case 'すず':
      return o(50,18,11,gold)+o(50,79,11,wood)+p('M12 75Q24 66 24 49Q24 21 50 21Q76 21 76 49Q78 65 87 75Z',gold)+box(10,67,80,12,5,'#ffac44')+face(50,43);
    case '力':return rot(-6,p('M13 71L23 35 21 23Q41 2 47 17L49 27 41 36 32 33 38 54Q55 39 70 54L84 45 90 75Q31 96 13 71Z','#ffcc91')+dash('M40 55Q55 63 62 57',wood));
    case '気':return '<g transform="translate(30 12) scale(.78)">'+cutout('ふ')+'</g>'+dash('M5 38H34Q40 26 29 26M7 50H28Q40 60 24 63M3 44H21','#3487ab',4);
    case '円':return o(50,50,37,'#cc814a')+o(50,50,29,'#ffbd84',29,wood)+'<text x="50" y="61" text-anchor="middle" font-weight="bold" font-size="32" stroke-width=".8" fill="#713920">10</text>';
    case '入':case 'おふろ':
      return dash('M17 45V32Q17 18 30 24L34 29M33 10Q40 5 44 13','#4385af',5)+o(68,38,18,milk)+o(50,43,12,milk)+p('M10 47H90L83 72Q80 82 68 82H29Q15 82 11 65Z',sky)+box(6,42,88,12,6,milk)+dash('M24 83L21 89M76 83L79 89');
    case '出':
      return box(26,12,48,76,2,sky)+p('M26 12L55 27V94L26 88Z',gold)+o(45,57,3,wood)+p('M84 29L97 43 84 57V50H64V36H84Z',green);
    case '立':return dash('M49 59V87H37M59 60L72 65 58 78',ink,5)+o(52,51,26,'#ff9ab0',16)+dash('M39 49C22 4 72 0 65 21','#ea7895',10)+o(63,21,13,'#ff9ab0')+o(66,20,2,ink)+p('M73 21L88 27 72 32Z',gold);
    case '休':return '<g transform="translate(-5 1) scale(.91)">'+tree+'</g>'+dash('M42 86H90','#418265',4)+o(62,68,14,'#ffcf9e')+dash('M55 66q3 4 6 0m6 0h3')+p('M59 85Q70 62 89 82Z',sky);
    case '先':return rot(26,p('M19 19H52V46Q91 47 91 64Q91 79 56 79H14L11 46Z',red)+dash('M13 68H89M45 50L53 60M58 48l7 10',milk,5))+dash('M66 90H92','#355783',4);
    case '夕':return box(6,11,88,78,23,'#ffbd88')+o(50,60,22,red)+p('M9 72Q22 57 48 73T91 65Q90 89 71 89H28Q11 87 9 72Z','#805372')+dash('M19 28H42M63 36H80',milk,5);
    case '文':return rot(-8,box(9,22,82,58,6,milk)+dash('M13 73L42 47M60 48L88 72')+p('M12 27L50 58 88 27Z','#bee8fb')+o(50,55,8,red));
    case '字':return pencil;
    case '学':return o(40,42,30,gold)+o(40,42,23,'#c8eff9')+dash('M62 65L87 89',ink,12)+dash('M26 38Q27 28 37 28',milk,5);
    case '校':
      return box(9,41,82,45,2,'#ffce80')+p('M30 84V30L51 12 72 30V84Z',milk)+o(51,36,10,milk)+dash('M51 29V36H58')+box(41,60,19,24,2,sky)+box(16,53,9,17,1,sky)+box(77,53,9,17,1,sky);
    case '村':
      return cutout('山')+'<g transform="translate(38 34) scale(.63)">'+box(23,46,54,44,4,milk)+p('M11 51L50 18 89 51Z',red)+box(42,66,16,24,2,wood)+'</g>';
    case '町':
      return many(3,i=>box(6+i*30,[34,8,23][i],28,[54,80,65][i],3,[sky,grape,green][i])+many(3,j=>dash('M'+(13+i*30)+' '+([45,22,37][i]+j*15)+'h3m8 0h3',gold,6)));
    case '石':case 'いし':
      return p('M9 64Q20 17 56 20Q79 21 91 61Q93 82 40 82Q9 81 9 64Z','#a7bfce')+dash('M26 47Q31 30 48 31','#e8f6fd',6)+face(53,57,.9);
    case '正':return cutout('と');
    case '水':case 'みず':
      return p('M50 7C39 24 5 52 24 77Q50 100 76 77C97 54 61 22 50 7Z',sky)+face(50,53)+dash('M32 47L40 37',milk,5);
    case '火':
      return box(31,48,38,42,5,milk)+p('M45 37Q22 30 53 4Q83 39 53 40Z',gold)+o(51,31,6,red,10,'none')+dash('M51 39V49M37 73L64 57M39 87L65 73',red,5);
    case '玉':return cutout('びーだま');
    case '竹':return rot(9,box(35,8,22,85,5,green)+many(3,i=>dash('M32 '+(14+i*31)+'h28','#29584b',5))+p('M59 41Q62 19 85 16Q85 33 59 41M33 67Q11 72 7 45Q24 43 33 67',green));
    case '糸':
      return rot(-18,box(27,16,46,67,4,red)+many(5,i=>dash('M29 '+(26+11*i)+'l41 -4','#ffb5af',4))+box(20,9,60,13,6,wood)+box(20,76,60,13,6,wood))+dash('M70 72Q90 48 93 77',red);
    case '貝':
      return p('M46 83C9 72 1 43 15 33Q19 9 38 20Q50 6 63 20Q82 10 85 33Q103 41 57 83Z','#faa9a7')+dash('M50 80L19 37M50 79L37 24M50 79L60 22M53 80L83 35','#ad5963',3)+box(35,75,30,12,5,'#f7c5b1');
    case '金':
      return p('M13 7H33L61 43H40ZM65 8H88L60 43H38Z',sky)+o(50,62,30,gold)+o(50,62,23,milk,23,'#a2701c')+'<g transform="translate(30 42) scale(.4)">'+starStamp+'</g>';
    case '雨':
      return cutout('か')+dash('M18 7l-4 8M86 8l-5 8M93 21l-3 6','#3481c4',5);
    case '赤':
      return p('M15 40Q41 8 79 25Q105 40 53 88Q31 95 15 40Z',red)+p('M20 15L42 19 50 5 59 20 81 10 66 31 55 27 41 37 36 28Z',green)+dash('M28 47v4M50 43v4M69 49v4M42 64v4M56 70v3',milk);
    case '青':
      return o(45,50,30,'#61b3ee')+p('M25 54Q27 77 80 70L95 54Q46 80 43 52Z',sky)+o(38,38,3,ink)+p('M14 43L6 51 22 55Z',gold)+dash('M37 79V92M56 79V91',wood,4);
    case '白':
      return p('M25 77Q-2 72 10 52Q14 44 23 46Q24 16 47 23Q63 12 75 39Q95 37 93 64Q92 83 62 76Z',milk)+face(51,53);
    case '楽':
      return p('M30 22L84 9V27L30 42Z',sky)+dash('M30 30V75M84 18V64',ink,6)+o(20,77,12,red,10)+o(73,65,12,grape,10);
    case 'じてんしゃ':
      return o(24,64,18,milk)+o(77,64,18,milk)+dash('M24 64L36 37H67L50 65H24M50 64L32 25M25 25H42M77 64L65 17H80',ink,4)+dash('M25 64L36 37H67L50 65H24',red,3);
    case 'かがみ':
      return rot(23,box(43,39,14,55,6,red)+o(50,38,30,gold,33)+o(50,38,23,'#c1ecfe',25)+dash('M32 41L51 22M40 50L60 30',milk,5));
    case 'あめ':
      return rot(-23,p('M34 49L10 26 7 72ZM66 49L91 26 93 72Z',sky)+o(50,49,24,red)+dash('M32 39Q45 61 58 69M42 29Q55 52 71 58',milk,5));
    case 'らっぱ':
      return rot(-15,dash('M15 44H46Q65 72 46 74H28Q21 65 25 55',wood,10)+p('M13 36H45L84 15V78L44 52H13Z',gold)+dash('M12 30V56M33 26V37M44 26V37',ink,5));
    case 'りす':
      return p('M50 73C85 74 90 50 78 48C32 67 43 6 72 10C102 10 104 85 61 89L30 83Z','#d88651')+'<g transform="translate(1 29) scale(.67)">'+bear+'</g>';
    case 'はなび':
      return many(12,i=>rot(i*30,dash('M50 11V31',[red,gold,green,sky,grape][i%5],5)+o(50,5,2,gold,2,'none')))+z(.34,33)+starStamp+'</g>';
    case 'ぱせり':
      return dash('M51 89V31M50 62L22 45M50 62L79 35','#226c44',7)+many(3,i=>o(26+i*24,i===1?28:37,18,green));
    case 'ずこう':
      return rot(-12,box(9,20,77,64,4,milk)+p('M16 69L40 38 67 69Z',green)+o(67,36,9,gold))+'<g transform="translate(36 28) scale(.75)">'+pencil+'</g>';
    case 'おばけ':
      return p('M13 87V45Q16 8 50 9Q82 9 86 47V86L70 76 58 86 41 76 28 85Z',milk)+face(50,43);
    case 'ながぐつ':
      return p('M22 14H64L61 59Q90 56 91 76Q91 86 75 86H21Z',gold)+box(17,13,50,12,5,red)+dash('M25 79H86',wood,4)+face(43,44,.82);
    case 'やきいも':
      return rot(23,p('M40 8C11 27 34 86 58 93C95 61 39 18 40 8Z','#b04f79')+o(54,40,21,gold,14));
    case 'かめ':
      return o(85,40,11,green)+o(88,37,2,ink)+dash('M18 65L15 78M66 64L70 78',green,11)+p('M11 58Q12 24 45 21Q78 27 79 62Z','#63bb8c')+box(9,56,73,13,5,gold)+dash('M24 31L38 39 55 30 68 42M38 39L35 53M55 30L55 53');
    case 'でんわ':
      return p('M23 42H76L90 81H9Z',red)+o(50,62,14,milk)+o(50,62,6,ink)+p('M8 41Q6 14 50 15Q95 14 93 41L70 43 65 33 35 33 27 43Z',ink);
    case 'からす':
      return p('M22 45Q22 14 51 24Q76 32 74 59L92 83 66 73Q25 93 22 45Z','#37435d')+p('M26 39L5 52 30 54Z',ink)+o(39,39,5,milk)+o(38,39,2,ink)+dash('M45 50L62 65M45 61L53 68','#7188a3');
    case 'えき':
      return box(11,8,78,82,8,milk)+box(17,15,66,24,2,sky)+dash('M23 90V53H77V90',ink,6)+o(50,26,8,milk)+dash('M49 22V28L54 30')+'<g transform="translate(26 42) scale(.5)">'+cutout('の')+'</g>';
    case 'うま':return p('M22 44L31 13 47 19 62 8Q89 24 78 73L60 90 28 81Z','#b77d5a')+o(50,70,25,'#ffe4bd',16)+o(36,42,3,ink)+o(63,42,3,ink)+face(50,64,.75);
    case 'みつばち':return o(30,26,15,milk)+o(70,26,15,milk)+o(50,53,40,gold,26)+dash('M54 30V75M72 36V69',ink,8)+face(31,48,.8);
    case 'めがほん':
      return rot(-18,box(25,55,13,32,3,sky)+p('M9 36H35L78 16V76L35 57H9Z',red)+dash('M33 38V56',milk,7)+dash('M85 37L93 30M86 49H97M85 60L93 65',gold,4));
    case 'ごはん':return p('M13 51Q9 32 25 32Q31 14 45 23Q54 14 66 28Q91 24 87 51Z',milk)+p('M9 49H91Q86 92 49 87Q17 86 9 49Z',red)+face(50,63);
    case 'ずぼん':return p('M23 10H76L85 86H57L50 38 43 86H15Z','#6c9ee8')+dash('M24 22H75M20 74H42M58 74H81',milk)+o(50,17,3,gold);
    case 'ぎんこう':return p('M6 32L50 8 94 32Z',sky)+many(4,i=>box(14+i*21,35,10,42,2,milk))+box(7,78,86,12,3,sky)+o(50,25,6,gold);
    default:return ''
   }
 }
 function art(ch,symbol){
   const p=digits164.includes(ch)&&ch?numberPaper(ch).drawing:drawings[ch]||cutout(ch);
   if(!p)return '<span class="stamp164" aria-hidden="true">'+symbol+'</span>';
   return '<svg aria-hidden="true" viewBox="0 0 100 100" class="stamp164"><g fill="#25344c" stroke="#2c4461" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">'+p+'</g></svg>'
 }
 // The illustration, spoken sentence and tap targets all use the same quantity, in any counting order.
 const digits164='一二三四五六七八九十';
 function numberPaper(ch){
   let drawing='',steps=[];
   const path=(d,c,stroke='#244760',w=1.6)=>'<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
   const pen=(d,c,w)=>path(d,'none',c,w);
   const oval=(x,y,r,c,h=r,line='#244760')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+c+'" stroke="'+line+'" stroke-width="1.8"/>';
   const add=(x,y,s,img,angle=0)=>{
     steps.push([x,y]);drawing+='<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+') translate(-50 -50)" stroke-width="4">'+img+'</g>'
   };
   const colors=['#f46c72','#f5a044','#ffda59','#67bd71','#56c6d7','#467ed1','#a47bc8'];
   switch(ch){
     case '一':add(50,50,.95,apple);break;
     case '二':{
       const shoe='<path fill="#f76a66" d="M19 32H48L62 52Q82 48 93 66L90 78H7V62Z"/><path fill="#fff" d="M8 69Q51 76 91 65L92 81H7Z"/><path d="M50 38 39 44M56 46 44 52M62 54 51 60" fill="none" stroke="#fff" stroke-width="7"/>';
       add(35,26,.67,shoe,-12);add(64,65,.67,shoe,-12);break
     }
     case '三':
       drawing=pen('M9 86L84 11','#865535',5);
       [3,2,0].forEach((k,i)=>add(25+25*i,74-i*25,1,oval(50,50,17,colors[k])+face(50,49,.7)));
       break;
     case '四':
       drawing=pen('M50 46Q51 73 78 92','#297956',5);
       [[29,30],[69,30],[69,69],[29,69]].forEach(([x,y],i)=>add(x,y,.51,'<path fill="#82d57c" stroke="#236e59" d="M49 95Q-19 43 18 19Q34 9 49 26Q70 6 86 24Q108 45 49 95Z"/><path d="M49 38V87" stroke="#359467"/>',-45+90*i));
       break;
     case '五':
       [[19,23],[50,20],[81,23],[34,60],[66,60]].forEach(([x,y],i)=>{
         drawing+=pen('M'+x+' '+y+'Q'+x+' 69 50 94','#467079',1.4)
       });
       [[19,23],[50,20],[81,23],[34,60],[66,60]].forEach(([x,y],i)=>add(x,y,1,oval(50,50,14,colors[i],17)+face(50,49,.55)));
       break;
     case '六':for(let i=0;i<6;i++)add(17+33*(i%3),27+46*Math.floor(i/3),.42,egg);break;
     case '七':{
       colors.forEach((c,i)=>drawing+=pen('M'+(5+5*i)+' 49a'+(45-i*5)+' '+(45-i*5)+' 0 0 1 '+(90-10*i)+' 0',c,5));
       colors.forEach((c,i)=>add(i<4?13+i*24:25+(i-4)*24,i<4?61:86,1,path('M50 37Q68 58 50 61Q32 58 50 37Z',c)));
       break
     }
     case '八':
       for(let i=0;i<8;i++){
         const x=8+12*i,y=i%2?84:68;
         const arc='M'+(32+i*5)+' 43Q'+x+' 55 '+x+' '+y;
         drawing+=pen(arc,'#9e3d4f',10)+pen(arc,'#ff8191',6.5)+oval(x,y,5.7,'#ffd2ca',5.7,'#9e3d4f');
         steps.push([x,y])
       }
       drawing+=oval(50,30,26,'#ff8694',25,'#9e3d4f')+face(50,25,.94)+oval(50,42,5,'#f67882',4.6,'#9e3d4f');break;
     case '九':
       for(let i=0;i<9;i++)add(19+i%3*31,19+Math.floor(i/3)*31,1,path('M38 39H47C41 29 58 29 53 39H62V46C71 41 71 58 62 53V62H38Z',colors[(i*3)%7]));
       break;
     case '十':{
       for(const h of [0,1]){
         const tone='#ffcd9c';
         const pos=[[7,39],[18,23],[28,13],[38,27],[42,52]].map(([x,y])=>[h?100-x:x,y]);
         for(const [x,y] of pos){
           const baseX=x+((h?75:25)-x)*.4;
           const finger='M'+baseX+' 64L'+x+' '+y;
           drawing+=pen(finger,'#a25237',11)+pen(finger,tone,7.8);steps.push([x,y])
         }
         const x=h?76:24;
         drawing+=oval(x,65,17,tone,20,'#a25237')+face(x,64,.76)
       }
       break
     }
   }
   return {steps,drawing}
 }
 function countPaper(ch,read){
   const {d,row,msg}=Fine.panel('ひとつずつ かぞえよう');
   const {steps,drawing}=numberPaper(ch);let count=0;
   d.classList.add('tally164');const mat=tag('div','sheet164');row.append(mat);
   mat.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 100" fill="#24374b" stroke="#2c4461" stroke-linecap="round" stroke-linejoin="round">'+drawing+'</svg>';
   const aside=tag('div','marks164'),number=tag('output');aside.append(number);row.append(aside);
   const words={七:'にじの しずく',八:'たこの あし',十:'ゆびさき'};
   const initial=(words[ch]||'え')+'を おしてね';
   const say=()=>{const glyph=digits164[count-1];number.textContent=count+(count?'　'+glyph:'');msg.textContent=count===steps.length?'ぜんぶで '+count+'！　'+kanjiSample(ch).sentence:count?kanjiSample(glyph).word:initial};
   const taps=steps.map(([x,y],i)=>{
     const b=btn(mat,'',()=>{
       if(b.disabled)return;
       count++;b.disabled=true;b.textContent=count;b.setAttribute('aria-label',count+'　かぞえた');say();
       if(count===steps.length)sfx('star');else Feel.playTouch('place');
       if(PREF.speech&&PREF.volume)speak(kanjiSample(digits164[count-1]).word,'ja-JP',.84)
     });
     b.style.cssText='left:'+x+'%;top:'+y+'%';
     b.setAttribute('aria-label',(i+1)+'ばんめを かぞえる');return b
   });
   btn(aside,'↶ もういちど',()=>{
     count=0;taps.forEach((b,i)=>{b.disabled=false;b.textContent='';b.setAttribute('aria-label',(i+1)+'ばんめを かぞえる')});say()
   });
   btn(aside,'♪ ぶんを きく',()=>{msg.textContent=kanjiSample(ch).sentence;read()});
   if('一二'.includes(ch))btn(aside,'つ・人・円 で よむ',()=>Discover.readings(ch==='一'?1:2));
   say()
 }

 const label164={abc:'あたまの 字',hiragana:'しりとり',katakana:'よみかえ',kanji:'ぶんの あな'};
 const term=item=>item.word.split('…').pop().trim();
 // Use the child's actual stroke in the slot. No repeated layout reads on moves,
 // and releasing outside either picture leaves the two paths open.
 function matchInitial(ink,g,dpr,abc,items,back){
   const source=items[abc];
   if(!source||source.phrase||!/^[A-Z]$/.test(source.ch))return;
   const {row,d,msg}=Fine.panel(source.ch+' で はじまるのは？',true);
   d.classList.add('seal164');
   const heading=d.querySelector('h2');
   row.className='play-row stampBoard164';
   const holder=tag('div','post164'),slip=tag('canvas','letter158');
   slip.width=slip.height=180;
   slip.getContext('2d').drawImage(ink,g.x*dpr,g.y*dpr,g.s*dpr,g.s*dpr,0,0,180,180);
   slip.setAttribute('aria-label','じぶんで かいた '+source.ch);
   const left=tag('span'),right=tag('span');left.textContent='↙';right.textContent='↘';
   left.setAttribute('aria-hidden','true');right.setAttribute('aria-hidden','true');holder.append(left,slip,right);
   const tray=tag('div','initial157');
   row.append(holder,tray);
   let done=false;
   const speakWord=word=>{if(PREF.volume&&PREF.speech)speak(word,'en-US',.8)};
   const other=(abc+1+Math.floor(Math.random()*25))%26;
   msg.textContent='えを おすか、じを はこんでね';
   for(const n of Math.random()<.5?[abc,other]:[other,abc]){
     const item=items[n],name=term(item);
     const button=btn(tray,'',()=>{
       if(done||button.disabled)return;
       const yes=n===abc;
       button.dataset.revealed='true';
       button.classList.add(yes?'joined164':'peek164');
       const start=tag('b');
       start.textContent=item.ch;
       slot.replaceChildren(yes?slip:start,document.createTextNode(name.slice(1)));
       button.disabled=true;
       if(yes){
         done=true;
         holder.replaceChildren();
         holder.classList.add('pairDone164');
         const pair=tag('strong');pair.textContent=source.ch+' ・ '+source.ch.toLowerCase();
         holder.append(pair);
         heading.textContent='ことばが できた！';
         msg.textContent=source.ch+' で はじまるね。 '+name;
         for(const x of tray.children)x.disabled=true;
         sfx('star')
       }else{
         msg.textContent=name+' は '+item.ch+' で はじまるよ';
         Feel.playTouch('tick')
       }
       speakWord(name)
     });
     button.setAttribute('aria-label',name);
     const face=tag('span','cardFace164');face.innerHTML=art(item.ch,item.emoji);
     const slot=tag('span','slot164');slot.setAttribute('aria-hidden','true');
     const target=tag('b');target.textContent='？';slot.append(target);button.append(face,slot)
   }
   const actions=tag('div','pairTools164');d.append(actions);
   btn(actions,'♪ きく',()=>speakWord(done?term(source):source.ch));
   if(back)btn(actions,'じぶんの もじ',()=>{d.close();back()});
   Feel.carry(d,'.post164 .letter158',()=>{
     if(done)return;
     const views=[...tray.children].map(b=>({b,r:b.getBoundingClientRect(),slot:b.lastChild.getBoundingClientRect()}));
     const origin=slip.getBoundingClientRect(),bounds=d.getBoundingClientRect();
     const x0=origin.left+origin.width/2,y0=origin.top+origin.height/2;
     const hit=e=>e&&views.find(({b,r})=>!b.disabled&&e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom);
     let target;
     holder.classList.add('inTransit164');Feel.playTouch('lift');
     return {
       move(e){
         const aim=hit(e);
         if(aim!==target){
           target?.b.classList.remove('aim164');target=aim;
           if(aim){aim.b.classList.add('aim164');Feel.playTouch('tick')}
         }
         const s=aim?.slot;
         const x=s?s.left+s.width/2:Math.max(bounds.left+38,Math.min(bounds.right-38,e.clientX));
         const y=s?s.top+s.height/2:Math.max(bounds.top+38,Math.min(bounds.bottom-38,e.clientY-52));
         slip.style.transform='translate3d('+Math.round(x-x0)+'px,'+Math.round(y-y0)+'px,0) scale('+(s ? .64 : .94)+')'
       },
       stop(e){
         target?.b.classList.remove('aim164');slip.style.transform='';
         holder.classList.remove('inTransit164');
         const pick=hit(e);
         if(pick)pick.b.click()
       }
     }
   });
   d.showModal()
 }
 const shuffled=a=>{
   const xs=a.slice();
   for(let i=xs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]]}
   return xs
 };
 // The white page is one large drop target. Dropping elsewhere never counts
 // as an attempt. Keep the tap/keyboard path and do no layout reads in moves.
 function postWord(d,scene,rack){
   rack.classList.add('cards164');
   Feel.carry(d,'.rack164 button',b=>{
     const r=scene.getBoundingClientRect(),bounds=d.getBoundingClientRect();
     const tile=tag('span','inHand164');
     tile.setAttribute('aria-hidden','true');
     if(b.dataset.word)tile.append(b.firstElementChild.cloneNode(true));
     else tile.textContent=b.textContent;
     const top=bounds.top+d.clientTop-d.scrollTop,left=bounds.left+d.clientLeft-d.scrollLeft;
     const aim=scene.querySelector('.from164:only-child')||
       [...scene.querySelectorAll('.from164')].find(z=>z.textContent==='？')||scene.querySelector('b')||scene;
     const a=aim.getBoundingClientRect();
     d.append(tile);d.classList.add('posting164');b.classList.add('lift164');
     Feel.playTouch('lift');
     let docked=false;
     const inside=e=>e&&e.clientX>=r.left-8&&e.clientX<=r.right+8&&e.clientY>=r.top-16&&e.clientY<=r.bottom+18;
     return {
       move(e){
         const hit=inside(e);
         if(hit!==docked){
           docked=hit;scene.classList.toggle('docked164',hit);
           if(hit)Feel.playTouch('tick')
         }
         const x=hit?a.left+a.width/2:Math.max(bounds.left+34,Math.min(bounds.right-34,e.clientX));
         const y=hit?a.top+a.height/2:Math.max(bounds.top+36,Math.min(bounds.bottom-36,e.clientY-54));
         tile.style.transform='translate3d('+Math.round(x-left)+'px,'+Math.round(y-top)+'px,0) translate(-50%,-50%)'
       },
       stop(e){
         tile.remove();d.classList.remove('posting164');b.classList.remove('lift164');
         scene.classList.remove('docked164');
         if(inside(e)&&d.open&&rack.contains(b)&&!b.disabled)b.click();
         else if(e)Feel.playTouch('back')
       }
     }
   });
 }
 function picture(node,items,index,mode,done,handwrittenKana){
   const it=items[index];
   if(it.phrase||node.hidden)return;
   const id=mode+'-'+index,symbol=it.meaning?.symbol||it.emoji||'';
   const old=node.onclick;
   if(node.dataset.cover!==id||!node.firstChild?.classList?.contains('frame164')){
     node.dataset.cover=id;
     const frame=tag('span','frame164'),caption=tag('span','name164');
     if('林森'.includes(it.ch))frame.append(...node.childNodes);
     else frame.innerHTML=art(it.ch,symbol);
     node.replaceChildren(frame,caption);
   }
   const counting=mode==='kanji'&&digits164.includes(it.ch);
   const signed=done&&mode==='katakana'&&handwrittenKana;
   const title=signed?'かいた じ':done?(counting?'かぞえる':'♪ きく'):it.ch==='を'?'ことばの はし':label164[mode];
   node.lastChild.textContent=title;node.tabIndex=0;
   node.setAttribute('aria-label',it.word+'　'+title);node.setAttribute('aria-disabled','false');
   node.onclick=done&&!signed?old:()=>{
     const {row,d,msg}=Fine.panel(({abc:'ぬけた もじは どれ？',hiragana:'ことばを つなげよう',katakana:'おなじ おとで へんしん',kanji:'えと ぶんに あう かんじは？'})[mode]);
     d.classList.add('book164','book-'+mode);row.classList.add('page164');
     const scene=tag('div','story164'),rack=tag('div','rack164'),tools=tag('div','turn164');
     row.append(scene,rack,tools);msg.setAttribute('role','status');
     const hear=(word,lang='ja-JP')=>{if(PREF.volume&&PREF.speech)speak(word,lang,.84)};
     const win=text=>{
       msg.textContent=text;
       if(!Feel.still()&&!PREF.calm&&!Feel.light())scene.animate?.([{transform:'scale(.98)'},{transform:'scale(1.012)'},{transform:'none'}],{duration:195});
       sfx('star');
     };
     if(mode!=='katakana')postWord(d,scene,rack);
     if(mode==='abc'){
       const word=term(it),letters=items.filter(x=>!x.phrase),suffix=word.slice(1);
       const cousins=['bdpq','mnh','ceo','iljt','uvw','ftr','gqy','sz'].find(c=>c.includes(it.ch.toLowerCase()));
       const others=shuffled(letters.filter(x=>x!==it));
       const near=others.find(x=>cousins?.includes(x.ch.toLowerCase()))||others[0];
       const deck=shuffled([it,near,others.find(x=>x!==near)]);
       let lower=true,solved=false;
       const print=x=>lower?x.ch.toLowerCase():x.ch;
       const face=tag('span','example164');face.append(node.firstChild.cloneNode(true));
       const slip=tag('strong','split164');scene.append(face,slip);
       const turn=btn(tools,'Ａ ⇄ ａ',()=>{lower=!lower;draw()});
       const listen=btn(tools,'♪ きく',()=>{hear(word,'en-US');msg.textContent=it.ch+'　'+word});
       listen.setAttribute('aria-label','えいごで きく');
       const sample=btn(tools,'ヒント',()=>{
         msg.textContent=it.ch+' と '+it.ch.toLowerCase()+' は なかま';
         slip.firstChild.textContent=lower?it.ch:it.ch.toLowerCase();
       });
       const keys=deck.map(x=>{
         const b=btn(rack,print(x),()=>{
           if(x!==it){
             const pic=tag('span','another164');
             pic.innerHTML=art(x.ch,x.emoji||'');
             msg.replaceChildren(pic,x.ch+'　'+term(x)+'　ちがう えに なるね');
             b.classList.add('tested');hear(term(x),'en-US');return
           }
           solved=true;draw();win(it.ch+'　'+it.ch.toLowerCase()+'　'+word);hear(word,'en-US')
         });
         return b
       });
       function draw(){
         turn.setAttribute('aria-pressed',String(lower));
         slip.innerHTML='<b>'+(solved?print(it):'？')+'</b>'+suffix;
         // The cards stay under the same fingers when the case changes.
         keys.forEach((b,i)=>{
           b.textContent=print(deck[i]);b.disabled=solved;
           b.classList.toggle('found',solved&&deck[i]===it);
         });
         sample.hidden=solved;
         msg.textContent=solved?it.ch+' ⇄ '+it.ch.toLowerCase()+'　'+word:'はじめの じを おすか、？に はこぼう'
       }
       draw()
     }else if(mode==='hiragana'&&it.ch==='を'){
       const examples=[['て','あらう','🧼'],['ほん','よむ','📖'],['え','かく','🎨']];
       let index=0;
       const next=btn(tools,'つぎの ぶん →',()=>{index=(index+1)%examples.length;bridge()});
       btn(tools,'♪ きく',()=>{const [a,b]=examples[index];hear(a+'を'+b)});
       function bridge(){
         const [a,b,icon]=examples[index];rack.replaceChildren();next.hidden=true;
         scene.innerHTML='<span class="figure164">'+icon+'</span><strong class="sentence164">'+a+' <b>？</b> '+b+'</strong>';
         msg.textContent='ことばの あいだに なにが はいる？';
         for(const ch of shuffled(['を','お','わ'])){
           const key=btn(rack,ch,()=>{
             if(ch!=='を'){key.classList.add('tested');msg.textContent='「お」と よむ つなぎの じだよ';return}
             scene.querySelector('b').textContent=ch;next.hidden=false;
             key.classList.add('found');[...rack.children].forEach(el=>el.disabled=true);
             win(a+' を '+b+'　「を」で つないだね');hear(a+'を'+b)
           });
           key.classList.add('particle164')
         }
       }
       bridge()
     }else if(mode==='hiragana'){
       const pool=items.filter(t=>!t.phrase&&t.ch!=='を').map(t=>[t.ch==='ん'?'ぱん':term(t),t.emoji,t.ch]);
       pool.push(['ごま','⚪'],['じてんしゃ','🚲'],['かがみ','🪞'],['とら','🐯'],['あめ','🍬'],['はさみ','✂️'],['こま','🪀'],['きのこ','🍄'],['もり','🌲'],['めだか','🐟'],['いし','🪨'],['らっぱ','🎺'],['みず','💧'],['りす','🐿️'],['はなび','🎆'],['びーだま','🔵'],['ぱせり','🌱'],['すず','🔔'],['ずこう','🎨'],['かっぱ','🥒'],['おばけ','👻'],['ながぐつ','👢'],['やきいも','🍠'],['かめ','🐢'],['おふろ','🛁'],['でんわ','☎️'],['からす','🐦‍⬛'],['えき','🚃'],['ぎゅうにゅう','🥛'],['のこぎり','🪚'],['とうふ','◻️'],['すみれ','🪻'],['うみ','🌊'],['うま','🐴'],['みつばち','🐝'],['めがほん','📣'],['りぼん','🎀'],['まつり','🏮'],['ごはん','🍚'],['ずぼん','👖'],['ぎんこう','🏦']);
       const lead=w=>w[0],tail=w=>({ゃ:'や',ゅ:'ゆ',ょ:'よ'}[w.at(-1)]||w.at(-1));
       let cur=pool.find(row=>row[2]===it.ch),turns=0,used=[];
       const backwards=()=>turns===0&&tail(cur[0])==='ん';
       const wordCard=([w,s,glyph],head=false)=>'<span class="figure164">'+art(glyph||w,s)+'</span><span>'+(head?'<b>'+w[0]+'</b>'+w.slice(1):w.slice(0,-1)+'<b>'+w.at(-1)+'</b>')+'</span>';
       btn(tools,'♪ きく',()=>{hear(cur[0]);msg.textContent=cur[0]});
       const hint=btn(tools,'ヒント',()=>{msg.textContent=backwards()?'「'+lead(cur[0])+'」で おわる ことばを さがそう':'「'+tail(cur[0])+'」から はじまる ことばを さがそう';rack.classList.add('ends164')});
       const next=btn(tools,'つぎへ →',()=>{cur=next.follow;turns++;play()});
       const again=btn(tools,'べつの ことば',()=>{used=[];turns=0;cur=shuffled(pool.filter(x=>x[0]!==cur[0]&&tail(x[0])!=='ん'))[0];play()});
       function play(){
         const reverse=backwards(),edge=reverse?tail:lead,last=reverse?lead(cur[0]):tail(cur[0]);used.push(cur[0]);next.hidden=true;rack.replaceChildren();rack.classList.remove('ends164');
         const valid=shuffled(pool.filter(([w])=>!used.includes(w)&&edge(w)===last));
         scene.innerHTML='<span class="from164">'+wordCard(cur,reverse)+'</span>';
         hint.hidden=!valid.length;
         if(!valid.length){msg.textContent=last==='ん'?'「ん」で おしまい。もうひとつ えらぶ？':'ここまで つながったね！';return}
         if(reverse)scene.insertAdjacentHTML('afterbegin','<span class="from164">？</span><span>→</span>');
         else scene.insertAdjacentHTML('beforeend','<span>→</span><span class="from164">？</span>');
         msg.textContent=reverse?'「ん」で おしまい。ひとつ まえは なに？':cur[0].endsWith('ょ')||cur[0].endsWith('ゃ')?'ちいさい「'+cur[0].at(-1)+'」は「'+last+'」につなごう':'さいごの おとから はじめよう';
         const other=shuffled(pool.filter(([w])=>edge(w)!==last&&!used.includes(w))).slice(0,2);
         for(const entry of shuffled([valid[0],...other])){
           const [word]=entry;
           const option=btn(rack,'',()=>{
             hear(word);
             if(edge(word)!==last){
               option.classList.add('tested');msg.textContent=reverse?word+' の さいごは「'+tail(word)+'」。つぎは「'+last+'」だよ':cur[0]+' は「'+last+'」。'+word+' は「'+lead(word)+'」';return
             }
             option.classList.add('found');[...rack.children].forEach(b=>b.disabled=true);
             if(reverse){
                scene.firstChild.innerHTML=wordCard(entry);hint.hidden=true;
                win('「'+last+'」で つながった！「ん」で おしまい');return
              }
              scene.lastChild.innerHTML=wordCard(entry,true);
             hint.hidden=true;next.follow=entry;next.hidden=tail(word)==='ん'||turns>=2;
             win(tail(word)==='ん'?'つながった！「ん」で おしまい':next.hidden?'３つ つながったね！':'「'+last+'」で つながった！')
           });
           option.innerHTML=wordCard(entry,!reverse);option.dataset.word=word
         }
       }
       play()
     }else if(mode==='katakana'){
       const word=it.ch==='ヲ'?'ヲ':it.ch==='ン'?'パン':term(it);
       const mate=v=>/[ァ-ヶ]/u.test(v)?String.fromCodePoint(v.codePointAt(0)-96):v;
       let flags=[...word].map(()=>false);
       // The printed word stays accessible. Reuse one drawing across taps, previews and undo.
       const at=signed?word.indexOf(it.ch):-1,ink=at>=0?handwrittenKana():null;
       if(ink&&[...word].some((c,i)=>i!==at&&mate(c)!==c))flags[at]=true;
       const stamp=tag('span','example164');stamp.append(node.firstChild.cloneNode(true));
       const preview=tag('strong','converted164');scene.append(stamp,preview);
       const keys=[...word].map((k,i)=>{
         const z=btn(rack,'',()=>{flags[i]=!flags[i];Feel.playTouch('tick');draw(true)});
         z.classList.add('pair164');z.innerHTML='<span>'+mate(k)+'</span><i>⇅</i><b>'+k+'</b>';
         z.setAttribute('aria-label',mate(k)+' と '+k);z.disabled=mate(k)===k;
          if(z.disabled){
            z.classList.add('stretch164');z.textContent=k;
            z.setAttribute('aria-label',k==='ー'?'まえの おとを のばす':k)
          }
         return z
       });
       const hearWord=btn(tools,'♪ きく',()=>{hear(word);msg.textContent=word+'　'+[...word].map(mate).join('')});
       if(it.ch==='ヲ')hearWord.textContent='♪ ヲ';
       const handwriting=ink&&btn(tools,'おてほん',()=>{
         const show=preview.classList.toggle('printed164');
         handwriting.textContent=show?'じぶんの じ':'おてほん';
         Feel.playTouch('tick')
       });
       btn(tools,'↶ はじめから',()=>{flags.fill(false);draw()});
       // A single finger can turn a run of kana. Preview with the original
       // letters still in place until release; leaving the strip undoes it.
       const tokens=keys.map(()=>{const t=tag('span');preview.append(t);return t});
       const render=state=>{
         for(let i=0;i<keys.length;i++){
           const text=state[i]?word[i]:mate(word[i]);
           if(tokens[i].textContent===text)continue;
           keys[i].setAttribute('aria-pressed',String(state[i]));
           tokens[i].classList.toggle('turned',state[i]);tokens[i].textContent=text;
           if(i===at&&ink){
             tokens[i].classList.toggle('myKana164',state[i]);
             if(state[i])tokens[i].append(ink);
             handwriting.disabled=!state[i]
           }
         }
       };
       function draw(changed=false){
         render(flags);
         if(preview.textContent===word){
           win([...word].map(mate).join('')+'　→　'+word);if(changed)hear(word)
         }else msg.textContent='おすか なぞって「'+word+'」に かえよう'
       }
       Feel.carry(d,'.rack164 button',b=>{
         const start=keys.indexOf(b),rects=keys.map(k=>k.getBoundingClientRect());
         const active=flags.slice(),stamp=!flags[start];
         const index=e=>{
           if(!e)return -1;
           const x=e.clientX,y=e.clientY;
           return rects.findIndex(r=>x>=r.left-12&&x<=r.right+12&&y>=r.top-17&&y<=r.bottom+17)
         };
         let pos=-2;d.classList.add('sweep164');
         const update=e=>{
           const i=index(e);if(i===pos)return i;
           if(pos>=0)keys[pos].classList.remove('edge164');pos=i;
           if(i<0){render(flags);return -1}
           keys[i].classList.add('edge164');
           for(let j=0;j<keys.length;j++)active[j]=j>=Math.min(i,start)&&j<=Math.max(i,start)&&!keys[j].disabled?stamp:flags[j];
           render(active);Feel.playTouch('tick');return i
         };
         return {
           move:update,
           stop(e){
             const i=update(e);
             d.classList.remove('sweep164');
             if(i<0){if(e)Feel.playTouch('back');return}
             keys[i].classList.remove('edge164');flags=active;draw(true)
           }
         }
       });
       draw();
       if(ink&&flags[at])msg.textContent='じぶんで かいた「'+it.ch+'」。のこりも カタカナに かえよう'
     }else{
       const meaning=it.meaning,word=it.ch;
       if(!meaning?.sentence){d.close();old?.();return}
       const [before,after]=meaning.sentence.split('['+word+']');
       const slot=tag('b'),line=tag('strong','sentence164'),image=tag('span','example164');
       image.append(node.firstChild.cloneNode(true));slot.textContent='？';line.append(before,slot,after||'');scene.append(image,line);
       const pairs=['一二三','四五六','七八九十','百千','上下中','左右','大小','木林森','花草竹','口目耳','手足','日月年','天地空','山川石','火水土','男女子','青赤白','車糸貝','本休体','人入大'];
       const near=pairs.find(s=>s.includes(word));
       const choices=shuffled(items.filter(x=>x.meaning&&!x.phrase&&x!==it));
       const close=shuffled(choices.filter(x=>near?.includes(x.ch)));
       const pool=[...new Set([...close,...choices])].slice(0,2);
       const guide=btn(tools,'よみかた',()=>{slot.textContent=meaning.reading;msg.textContent='「'+meaning.reading+'」と よむ かんじを さがそう'});
       btn(tools,'♪ ぶんを きく',()=>{const r=kanjiSample(word).sentence;msg.textContent=r;hear(r)});
       if(counting)btn(tools,'かぞえる',()=>{d.close();old?.()});
       for(const option of shuffled([it,...pool])){
         const b=btn(rack,option.ch,()=>{
           if(option!==it){
             b.classList.add('tested');msg.textContent=option.word+'　'+kanjiSample(option.ch).sentence;return
           }
           slot.textContent=word;guide.hidden=true;b.classList.add('found');[...rack.children].forEach(z=>z.disabled=true);
           win(kanjiSample(word).sentence);hear(kanjiSample(word).sentence)
         });
       }
       msg.textContent='「'+meaning.reading+'」を いれて よんでみよう'
     }
   }
 }
 return {side,latin,direction,soundGame,parts,ribbon,picture,countPaper,matchInitial}
})();
