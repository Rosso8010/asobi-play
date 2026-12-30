'use strict';
// Three short, independently selectable stretches of the daily walk.
window.FieldBook=(()=>{
  const scenes=[
    ['あさの おか','やさしい','#dff5fb','#e2a732','#246957',
      '<path fill="#cbe6bf" d="M0 66Q145 6 285 73T595 66T870 50T1160 45V120H0"/><path fill="#8fd0ae" d="M0 86Q100 66 260 84T604 84T1010 72V120H0"/><path fill="#62b690" d="M0 100Q310 122 520 95T1000 98V120H0"/>',
      '<path fill="#ffed9d" d="m40 1 9 12 16-5 2 16 12 8-9 13 3 16-16 3-10 14-13-9-16 5-3-15L2 51l8-14L6 20l15-4L29 3l11 6Z"/><circle cx="40" cy="39" r="25" fill="#ffbb41" stroke="#f39a2b" stroke-width="2"/><path d="M7 57Q15 51 22 55Q30 43 42 54Q57 54 57 66H8Z" fill="#fff" />'],
    ['ひるの うみ','ふつう','#c4eff6','#129481','#13526e',
      '<path fill="#87d5e2" d="M0 61Q105 54 195 61T393 61T583 61T782 61T1000 61V120H0"/><path fill="#55bdcc" d="M0 82Q73 95 160 82T334 82T497 82T686 82T870 82T1050 82V120H0"/><path stroke="#c2f8eb" stroke-width="4" fill="none" d="M18 97q30 9 60 0m243-23q35 7 70 0m255 22q30 9 60 0m184-30q33 8 66 0"/>',
      '<path d="M43 10V53" fill="none" stroke="#12617b" stroke-width="5"/><path fill="#fff" d="M39 7 6 46H39Z"/><path fill="#ff8661" d="M47 15 69 46H47Z"/><path fill="#23637e" d="M7 50H76L65 67H21Z"/><path d="M4 68q10 7 18 0t18 0t18 0t18 0" fill="none" stroke="#71dce3" stroke-width="7" stroke-linecap="round"/><circle cx="44" cy="55" r="3" fill="#ffdb68"/>'],
    ['ほしの みずうみ','むずかしい','#545290','#8567b3','#372969',
      '<path fill="#7668ac" d="M0 43 150 77 260 35 375 72 514 32 652 85 795 51 870 79 1000 39V120H0Z"/><path fill="#477d99" d="M0 81H1000V120H0Z"/><path fill="#345679" d="M0 107Q142 78 284 103T561 101T889 96L1000 100V120H0"/><path fill="#ffe197" d="m151 13 2 6 8 2-8 2-2 7-2-7-8-2 8-2Zm521 6 4 9 10 3-10 3-4 9-3-9-10-3 10-3Zm294-7 3 8 9 3-9 2-3 9-3-9-8-2 8-3Z"/>',
      '<path fill="#ffe28e" d="M48 5A34 34 0 1 0 75 46Q53 58 42 41T48 5Z"/><path fill="#fff8c9" d="m64 5 4 11 10 4-10 4-4 10-4-10-10-4 10-4Zm-9 27 3 6 6 3-6 3-3 6-3-6-6-3 6-3Z"/>']
  ];
  // Small landmarks line the route, drawn in the same ink as the postcards.
  // The path lives inside the flexible stops column, independent of the sign's width.
  const edges=[
    '<path fill="#b4ded1" d="M0 54 67 21l29 12 48-28 55 42 66-27 63 14 77-22 92 35 102-23 117 20 114-24 170 30v50H0"/>'+
    '<path fill="#e6fff9" d="m126 11 18-6 22 17-14-4-7 6-8-10-18 9Z"/>',
    '<path fill="#fffefa" d="M62 38q5-12 24-10c5-29 44-21 44 1 16-7 37 6 36 10Zm517-9q8-12 20-9 17-20 35 2 20-3 23 7Z"/>'+
    '<path fill="#7ac2c3" d="M0 49q44-15 98 6h141l39-29 57 30 78-10 45 16 88-7 78-21 68 21 56-8 45 8 37-15 61 6 21-8 56 24v16H0"/>',
    '<circle cx="380" cy="35" r="2.6" fill="#ffeca8"/><path fill="#f9f7cd" d="m623 6 2 7 7 2-7 2-2 7-2-7-7-2 7-2ZM203 21l3 7 6 2-6 2-3 8-3-8-6-2 6-2ZM938 12l2 5 4 2-4 2-2 6-2-6-4-2 4-2Z"/>'
  ];
  function vignettes(i){
    const trees=(x,y,night)=>'<g transform="translate('+x+' '+y+')">'+
      '<path stroke="'+(night?'#225175':'#875739')+'" stroke-linecap="round" stroke-width="5" d="M0 0v-18"/>'+
      '<path fill="'+(night?'#243c60':'#20886e')+'" d="M0-47 -13-26 -7-27 -19-10Q0-5 19-10L7-27 13-26Z"/>'+
      '<path d="M0-44 -8-28 0-30M-3-24l-10 11 10-2" fill="'+(night?'#397593':'#73c292')+'"/></g>';
    if(i===0){
      const bloom=(x,y)=>'<g transform="translate('+x+' '+y+')"><path stroke="#298170" stroke-width="3" d="M0 0q1-9-3-12M-7-6l7 4"/><circle cx="-3" cy="-12" r="5" fill="#fff"/><circle cx="-3" cy="-12" r="2.4" fill="#eb7f40"/></g>';
      return trees(172,105)+trees(975,109)+trees(156,118)+bloom(196,111)+bloom(449,116)+bloom(719,106)+bloom(735,114)+bloom(956,119)
    }
    if(i===1)return '<path fill="none" stroke="#267391" stroke-linecap="round" stroke-width="3" d="M171 20q9-4 16 4 5-9 15-7m247 6q9-1 13 7 5-8 15-6m248-14q7-1 11 5 3-7 10-5"/>'+
      '<path fill="#f5fbf4" d="M0 105q22-17 51 0 31-12 60 6 24-11 42 0 16-12 39 4l30 7H0Z"/>'+
      '<g transform="translate(970 53)"><path fill="#f7f5df" d="M-8 4H8L12 44H-12Z"/><path fill="#d85f4e" d="M-10 14H10L11 23H-11ZM-13 7V1L0-10 13 1V7Z"/><path fill="#2a516b" d="M-4 44V31H4V44ZM-27 50 -14 39H11L26 50Z"/></g>'+
      '<path stroke="#cffbfa" stroke-width="4" fill="none" stroke-linecap="round" d="M942 104h18m11 5h14m-266-6h21m-308 5h39m-25 6h12"/>';
    return trees(16,104,true)+trees(33,118,true)+trees(965,111,true)+trees(987,98,true)+
      '<path stroke="#91ccd9" stroke-width="3.5" fill="none" stroke-linecap="round" d="M156 95h24m-39 7h22m607-3h31m166 12h15M380 104h24m-16 7h12"/>';
  }
  function stringTrail(row,night){
    const way=row===2?'M110 52 C235 14 261 81 373 62 S515 17 624 45 S792 85 890 49':'M148 50 C300 12 340 89 501 58 S709 21 849 51';
    return '<svg class="thread164" aria-hidden="true" viewBox="0 0 1000 110" preserveAspectRatio="none"><path d="'+way+'" stroke="'+(night?'#f1e8b7':'#fffef5')+'" stroke-width="17"/><path d="'+way+'" stroke="'+(night?'#a0724d':'#a86d38')+'" stroke-width="5" stroke-dasharray="5 17"/></svg>'
  }
  function walk(tasks,now){
    const rows=scenes.map(([place,level,sky,edge,ink,landmark,sign],index)=>{
      const first=index*3,last=first+(index===2?4:3),active=now>=first&&now<last;
      return '<section class="day-stop area'+index+(active?' on-path':'')+'" style="--sky:'+sky+';--edge:'+edge+';--ink:'+ink+'" aria-label="'+place+' '+level+'">'+
        '<svg aria-hidden="true" viewBox="0 0 1000 120" preserveAspectRatio="none" class="day-view">'+edges[index]+landmark+vignettes(index)+'</svg>'+
        '<div class="day-name"><svg aria-hidden="true" viewBox="0 0 80 80">'+sign+'</svg><div><b>'+place+'</b><small>'+level+'</small></div></div>'+
        '<div class="day-path">'+tasks.slice(first,last).join('')+stringTrail(index,index===2)+'</div></section>'
    });
    return '<div class="day-trip">'+rows.join('')+'</div>'
  }
  function postcard(kind,front,other,ink,problem){
    return {kind,front,other,ink,problem}
  }
  // The map and the result reuse landmarks. Only show actual difficulty on the map.
  function stamp(card,at,marks,grade){
    const i=at<3?0:at<6?1:2,[place,,sky,edge,ink,hills,sign]=scenes[i];
    const landscape=document.createElement('div'),holder=card.querySelector('.trip-hero');
    if(!holder)return;
    landscape.className='postscene161';
    landscape.style.setProperty('--paper',sky);landscape.style.setProperty('--edge',edge);landscape.style.setProperty('--ink',ink);
    card.classList.add('postcard161');holder.before(landscape);
    landscape.innerHTML='<svg viewBox="0 0 1000 120" aria-hidden="true" preserveAspectRatio="none">'+hills+'</svg>'+
      '<div><svg viewBox="0 0 80 80" aria-hidden="true">'+sign+'</svg><b>'+(grade||place)+'</b></div>';
    landscape.append(holder);
    const dots=document.createElement('div');dots.className='postroute161';dots.setAttribute('aria-hidden','true');
    for(let j=0;j<10;j++){
      const tile=document.createElement('span');if(marks[j])tile.className='completed';if(j===at)tile.classList.add('just');
      tile.textContent=marks[j]?'✓':j+1;dots.append(tile)
    }
    card.querySelector('p').prepend(dots)
  }
  function draw(host,model){
    if(!model||!host)return;
    const b=document.createElement('button'),text=document.createElement('span'),icon=document.createElement('i'),action=document.createElement('small');
    b.className='trip-print';b.type='button';b.dataset.for=model.kind;
    const ink=model.ink&&/^#[a-f\d]{6}$/i.test(model.ink);
    if(ink){icon.style.backgroundColor=model.ink;icon.classList.add('pigment')}
    else if(model.kind==='abc')icon.append(Playroom.wordPic(model.front.charCodeAt(0)-65));
    else if(model.kind==='ear')icon.textContent='♪';
    else if(model.kind==='keisan')icon.textContent='↔';
    else icon.textContent=model.front[0];
    icon.setAttribute('aria-hidden','true');b.append(icon,text,action);
    const flip=back=>{
      text.textContent=back?model.other:model.front;
      action.textContent=back?'↶ もどす':'↻ うらを みる';
      b.setAttribute('aria-pressed',String(back))
    };
    b.onclick=()=>{flip(b.getAttribute('aria-pressed')!=='true');sfx('drop')};flip(false);
    if(!model.other||model.front===model.other){action.remove();const label=document.createElement('div');label.className=b.className;label.append(icon,text);host.append(label)}
    else host.append(b)
    const word=model.kind==='kanji'?model.front.split('　')[1]:model.kind==='abc'?model.front.toLowerCase():
       model.kind==='hiragana'||model.kind==='katakana'?model.other:'';
    if(model.problem||word&&word.length>=2&&word.length<=12){
      const more=Playroom.btn(host,model.problem?'↔ べつの しき':'▦ ならべて みる',()=>{
         if(document.querySelector('dialog.field161[open]'))return;
         RushStudio.stop();
         if(model.problem)experiment(model.problem);
         else spellAgain(model,word);
      });
      more.className='more161';more.setAttribute('aria-haspopup','dialog');
    }
  }
  // These experiments have no reward, save key, timer, network or connection to the map.
  function desk(title){
    const d=Playroom.dialog(title);
    d.classList.add('field161');
    d.setAttribute('aria-label',title);
    const row=d.querySelector('.play-row'),note=d.querySelector('p');
    const add=(tag,cls,value='')=>{
      const e=document.createElement(tag);e.className=cls;e.textContent=value;row.append(e);return e
    };
    return {d,row,note,add}
  }
  function experiment({left,right,op,n}){
    const times=op===2,minus=op===1,total=times?Math.max(left,right):left+right;
    const rows=Math.min(left,right);
    const {d,note,add}=desk(times?'わけて かけよう':minus?'ふたつ とも うごかそう':'１こずつ うつそう');
    const initial=times?Math.ceil(total/2):left;
    let split=initial;
    const original=add('div','origin161',left+[' ＋ ',' − ',' × '][op]+right+' ＝ '+n);
    const graph=add('div','dots161'),bar=add('div','dials161');
    const trays=times?[]:[0,1].map(j=>{
      const el=document.createElement(minus?'div':'button');
      el.className='group161';
      if(!minus){
        el.type='button';el.onclick=()=>move(j?1:-1);
      }
      graph.append(el);return el
    });
    if(!times&&!minus)graph.classList.add('transfer161');
    else graph.setAttribute('aria-hidden','true');
    const limit=minus?left+10:total;
    graph.classList.toggle('ten161',limit<=10);
    graph.classList.toggle('many161',limit>55);
    const lastPiece=j=>trays[j].querySelector('div>span:last-child i:last-child');
    const move=v=>{
      const animated=!times&&!minus&&!PREF.calm&&!document.body.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
      const from=animated&&lastPiece(v<0?0:1)?.getBoundingClientRect();
      split+=v;refresh();sfx('drop');
      if(from){
        const chip=lastPiece(v<0?1:0),to=chip?.getBoundingClientRect();
        if(to)chip.animate?.([{transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px)'},{transform:'translate(0)'}],{duration:180,easing:'ease-out'})
      }
    };
    const prev=Playroom.btn(bar,minus?'−１ずつ':times?'← １こ':'↓ １こ',()=>move(-1));
    const expr=document.createElement('strong');bar.append(expr);
    const next=Playroom.btn(bar,minus?'＋１ずつ':times?'１こ →':'↑ １こ',()=>move(1));
    const reset=Playroom.btn(d,'↶ はじめに',()=>{split=initial;refresh();sfx('pop')});
    const batch=(c,j)=>'<b>'+c+'</b><div>'+Array.from({length:Math.ceil(c/10)},(_,i)=>{
      const k=Math.min(10,c-i*10);
      return '<span class="'+(k===10?'pack ':'')+(j?'tip':'')+'">'+'<i></i>'.repeat(k)+'</span>'
    }).join('')+'</div>';
    function refresh(){
      const a=split,b=minus?split-n:total-a;
      prev.disabled=a===(minus?n:0);next.disabled=a===(minus?left+10:total);
      reset.disabled=a===initial;
      if(times){
        graph.innerHTML='<div class="matrix161" style="--n:'+total+'">'+Array.from({length:rows},()=>'<i></i>'.repeat(a)+'<i class="right161"></i>'.repeat(b)).join('')+'</div>';
        expr.textContent=a+'×'+rows+' ＋ '+b+'×'+rows;
        note.textContent=(a*rows)+' ＋ '+(b*rows)+' ＝ '+n;
      }else{
        for(const [i,value] of [a,b].entries()){
          const t=trays[i];t.innerHTML=batch(value,i);
          if(!minus){
            t.disabled=!value;
            t.setAttribute('aria-label',(i?'した':'うえ')+'の '+value+'こから '+(i?'うえ':'した')+'に １こ うつす')
          }
        }
        expr.textContent=a+(minus?' − ':' ＋ ')+b+' ＝ '+n;
        note.textContent=minus?'ちがいは いつも '+n:'あわせると いつも '+n;
      }
      original.classList.toggle('different',initial!==split)
    }
    refresh()
  }
  function spellAgain(model,word){
    const {d,note,add}=desk('もじを じゅんに ならべよう');
    const chars=Array.from(word).filter(t=>t!==' ');
    const original=add('div','origin161',model.kind==='kanji'?model.front.split('　')[0]:model.front);
    const answer=add('div','slotword161'),keys=add('div','wordbag161'),actions=add('div','fieldtools161');
    if(model.kind==='abc')original.prepend(Playroom.wordPic(model.front.charCodeAt(0)-65));
    const cells=chars.map(c=>{
      const span=document.createElement('span');answer.append(span);return span
    });
    const entry=[];let peek=false,tryAgain=false;
    function press(tile,ch){
       if(entry.length>=chars.length||entry.includes(tile))return;
       if(ch!==chars[entry.length]){
          tryAgain=true;
          for(const t of buttons)t.classList.toggle('tried',t===tile);
          note.textContent='「'+ch+'」の まえに くるのは？';
          sfx('pop');return
       }
       entry.push(tile);tryAgain=false;render();sfx(entry.length===chars.length?'star':'drop')
    }
    const tray=chars.slice();
    for(let i=tray.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[tray[i],tray[j]]=[tray[j],tray[i]]}
    if(tray.join('')===chars.join(''))tray.push(tray.shift());
    const buttons=tray.map(ch=>{
       const b=Playroom.btn(keys,ch,()=>press(b,ch));return b
    });
    const undo=Playroom.btn(actions,'↶ １じ もどす',()=>{
       if(entry.length===chars.length)entry.length=0;
       else entry.pop();
       tryAgain=false;render();sfx('pop')
    });
    const look=Playroom.btn(actions,'てがかり',()=>{peek=!peek;render()});
    function render(){
       const n=entry.length,done=n===chars.length;
       answer.classList.toggle('ready',done);look.disabled=done;
       look.textContent=peek?'かくす':'てがかり';look.setAttribute('aria-pressed',String(peek));
       undo.textContent=done?'↶ もういちど':'↶ １じ もどす';undo.disabled=!n;
       for(const t of buttons){t.disabled=entry.includes(t);if(!tryAgain)t.classList.remove('tried')}
       cells.forEach((c,i)=>{
          c.className=i===n?'next':i<n?'filled':'';
          c.textContent=i<n||i===n&&peek?chars[i]:i===n?'？':'';
       });
       note.textContent=done?'できた！　'+word:peek?'つぎは「'+chars[n]+'」':'ひだりから １じずつ';
    }
    render()
  }
  return {walk,postcard,draw,stamp}
})();