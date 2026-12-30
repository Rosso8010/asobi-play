/* Letter studio. Optional practice never awards a clear or replaces a child's original ink. */
window.Workshop=(()=>{
  function paper(c,g,mode){
    const [paper,thread]=({abc:['#fafdff','#87bddb'],hiragana:['#fffbf8','#db9c8d'],katakana:['#f9fffb','#7db5a4'],kanji:['#fffef9','#ceb47e']})[mode];
    const {x,y,s}=g;
    c.save();
    if(s>=250){
      const r=Math.min(27,s*.07);
      c.fillStyle=thread;rr(c,x-5,y-2,s+10,s+12,r+3);c.fill();
      c.fillStyle='#ffffff';rr(c,x-4,y+1,s+8,s+5,r+1);c.fill();
      for(const i of [-1,1]){
        const sx=x+s/2+i*s*.32;
        for(let j=-1;j<=1;j++){
          const px=sx+j*20;
          c.fillStyle='#365568';rr(c,px-4,y-10,8,15,4);c.fill();
          c.fillStyle='#97c6ce';rr(c,px-2,y-9,3,10,2);c.fill()
        }
      }
    }
    c.fillStyle=paper;rr(c,x,y,s,s,Math.min(26,s*.07));c.fill();
    c.strokeStyle=thread;c.lineWidth=2;c.stroke();c.setLineDash([5,7]);c.lineWidth=1.4;
    c.beginPath();
    if(mode==='abc'){
      for(const h of [.24,.5,.76]){c.moveTo(x+10,y+h*s);c.lineTo(x+s-10,y+h*s)}
    }else{
      c.moveTo(x+s/2,y+6);c.lineTo(x+s/2,y+s-6);c.moveTo(x+6,y+s/2);c.lineTo(x+s-6,y+s/2)
    }
    c.stroke();c.restore()
  }
  function progress(c,w,n,fraction){
    c.save();
    const left=w-188,len=164,gap=4,width=(len-gap*(n-1))/n;
    c.fillStyle='#d6ded9';rr(c,left,17,len,13,6);c.fill();
    if(fraction>0){c.fillStyle='#167865';rr(c,left,17,Math.max(8,len*fraction),13,6);c.fill()}
    c.fillStyle='#fffdf6';
    for(let i=1;i<n&&width>0;i++)c.fillRect(left+i*len/n-1.5,15,3,17);
    c.restore()
  }
  const btn=(...args)=>Playroom.btn(...args);
  const add=(parent,cls,text='')=>{const n=document.createElement('div');n.className=cls;n.textContent=text;parent.append(n);return n};
  function lesson(title){
    const ui=Fine.panel(title);ui.d.classList.add('mini160');ui.row.classList.add('desk160');
    return ui
  }
  function win(msg,text){
    msg.textContent=text;msg.dataset.won='yes';sfx('star')
  }
  function word(items,i){
    const {row,msg,d}=lesson('ことばを ならべよう');
    const words=items.filter(t=>!t.phrase&&t.word.includes('…'));
    let ix=Math.max(0,words.indexOf(items[i]));
    function start(){
      row.replaceChildren();msg.removeAttribute('data-won');
      const it=words[ix],sentence=it.ch==='を';
      const word=sentence?'てをあらう':it.ch==='ん'?'ぱん':it.word.split('…').pop().trim(),letters=Array.from(word);
      const fig=add(row,'pic160');
      if(it.ch==='あ')fig.append(Playroom.wordPic(27));else fig.textContent=sentence?'🧼👐':it.emoji;
      const slots=add(row,'tiles160'),pool=add(row,'tiles160 pool160'),actions=add(row,'choices160');
      const picks=[];
      const order=letters.map((_,i)=>i);
      for(let j=order.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[order[j],order[k]]=[order[k],order[j]]}
      if(order.map(j=>letters[j]).join('')===word)order.reverse();
      function refresh(){
        slots.replaceChildren();delete msg.dataset.won;
        letters.forEach((ch,i)=>{
          const place=btn(slots,picks[i]?.textContent||'・',()=>{for(const p of picks.splice(i))p.disabled=false;refresh()});
          place.disabled=i>=picks.length;
          if(i===picks.length)place.className='current';
          place.setAttribute('aria-label',i<picks.length?picks[i].textContent+'から もどす':(i+1)+'ばんめ')
        });
        msg.textContent=picks.length?'つぎは なんの もじ？':sentence?'なにを しているかな？':'えの なまえを つくろう';
        undo.disabled=!picks.length;next.hidden=picks.length!==letters.length;hint.hidden=!next.hidden;
        if(!next.hidden)win(msg,'できた！　'+word);
      }
      for(const j of order){
        const b=btn(pool,letters[j],()=>{
          if(letters[picks.length]!==letters[j]){
            msg.textContent='「'+letters[j]+'」は もうすこし あと。'+(picks.length+1)+'ばんめは？';
            slots.children[picks.length].classList.add('again');return
          }
          picks.push(b);b.disabled=true;sfx('pop');refresh()
        })
      }
      const more=btn(actions,'っ・ゃ・ゅ・ょ',()=>{d.close();LetterDesk.soundGame()});more.className='moraOpen161';
      const undo=btn(actions,'↶ もどす',()=>{const b=picks.pop();if(b)b.disabled=false;refresh()});
      const hint=btn(actions,'ヒント',()=>{slots.children[picks.length].textContent=letters[picks.length];msg.textContent=word;speak(it.say+'、'+word,'ja-JP',.8)});
      const next=btn(actions,'つぎの え →',()=>{ix=(ix+1)%words.length;start()});
      refresh()
    }
    start()
  }
  const parts=(...args)=>LetterDesk.parts(...args);
  const direction=(...args)=>LetterDesk.direction(...args);
  // Single-storey manuscript forms. Units are local to the 120 × 140 viewBox.
  const round='M85 50 C56 24 28 55 34 78 Q41 112 83 85';
  const stem='M35 15 V97',tail='M84 44 V97',hump='M35 61 C48 32 85 34 85 61 V97';
  const letters={
    a:[round,tail],b:[stem,'M35 55 C95 5 107 126 35 87'],c:['M88 51 C22 5 11 130 88 89'],d:[round,'M84 15 V97'],
    e:['M34 68 H88 C84 26 34 36 34 68 Q36 112 87 88'],f:['M82 20 Q54 6 54 40 V97','M31 45 H77'],
    g:[round,'M84 44 V104 Q79 140 41 118'],h:[stem,hump],i:['M60 45 V97','M60 22 v1'],j:['M66 45 V108 Q63 132 39 119','M66 22 v1'],
    k:[stem,'M83 44 L36 75','M55 63 L85 97'],l:['M60 15 V97'],m:['M22 44 V97','M22 60 Q44 22 60 55 V97','M60 60 Q87 21 98 55 V97'],
    n:['M35 44 V97',hump],o:['M63 43 C22 38 23 99 59 98 C95 99 96 44 63 43'],
    p:['M35 45 V122','M35 55 C95 5 107 126 35 87'],q:[round,'M84 44 V122'],r:['M42 44 V97','M42 65 Q52 36 81 47'],
    s:['M83 50 C55 29 14 57 61 69 C111 82 63 112 35 89'],t:['M52 21 V82 Q54 105 80 94','M32 44 H80'],
    u:['M35 44 V77 Q37 117 84 82',tail],v:['M32 44 L60 97 L88 44'],w:['M17 44 L40 97 L60 53 L80 97 L103 44'],
    x:['M34 45 L86 97','M86 45 L34 97'],y:['M31 44 L62 94','M89 44 L45 122'],z:['M35 44 H85 L35 97 H85']
  };
  const latin=(ch,word)=>LetterDesk.latin(ch,word,letters);
  return {paper,progress,word,latin,direction,parts,letters}
})();
