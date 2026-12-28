/* Two fish in one pool. The first is always the child's original swatch. */
'use strict';
window.PaintLab=(()=>{
  const total=a=>a.reduce((s,n)=>s+n,0);
  const order=[1,5,0,6,7,2,8,3,4];
  function valid(info){
    const a=info?.mix||info;
    return Array.isArray(a)&&a.length===9&&a.every(n=>n>=0&&Number.isInteger(n*4))&&total(a)>0&&total(a)<=24
  }
  function tint(color,shade){
    const weight=shade==='うすく'?.42:shade==='こく'?-.28:0;
    return '#'+color.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*(1-Math.abs(weight))+(weight>0?255*weight:0)).toString(16).padStart(2,'0')).join('')
  }
  const fish=`<svg aria-hidden="true" viewBox="0 0 250 139" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="127" cy="128" rx="76" ry="6" fill="#2c8b91" opacity=".14"/>
    <g fill="#ffffff96" stroke="white" stroke-width="2.5"><circle cx="215" cy="43" r="7"/><circle cx="230" cy="22" r="10"/><circle cx="207" cy="17" r="4"/></g>
    <g stroke="#285461" stroke-width="3.5" stroke-linejoin="round" fill="var(--ink)">
      <path d="M88 43Q123 -3 161 23L151 41Z"/><path d="M94 97Q135 133 158 91Z"/>
      <path d="M84 71Q60 29 25 30Q17 55 34 70Q22 78 24 103Q59 106 84 71Z"/>
      <path d="M70 70Q98 18 155 29Q194 34 202 65Q193 110 148 113Q98 116 70 70Z"/>
    </g>
    <path d="M81 78Q147 112 197 69Q181 120 126 108Q99 102 81 78Z" fill="#fff" opacity=".33"/>
    <path d="M102 52Q118 37 139 38" fill="none" stroke="#fff" opacity=".63" stroke-width="7" stroke-linecap="round"/>
    <g fill="#fff" opacity=".68"><circle cx="37" cy="47" r="5"/><circle cx="37" cy="89" r="5"/>
      <path d="M127 70Q110 61 96 69Q113 94 127 70Z"/></g>
    <path fill="#fff" stroke="#243c50" stroke-width="2.8" d="M180 59a11 11 0 1 1-22 0a11 11 0 1 1 22 0"/>
    <circle cx="172" cy="60" r="6.2" fill="#20314c"/><circle cx="174" cy="58" r="1.8" fill="#fff"/>
    <path d="M177 77Q184 84 189 75" fill="none" stroke="#173d4d" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="157" cy="76" rx="7" ry="4" fill="#ffad93"/>
  </svg>`;
  function compare(original,info,apply){
    if(!valid(info))return;
    const {names,pigments,paint,hex}=Atelier.kit;
    const source=info.mix||info,shade=['うすく','こく'].includes(info.shade)?info.shade:null;
    let current=source.slice(),color=original;
    const d=Playroom.dialog('ふたごの さかな'),row=d.querySelector('.play-row'),log=d.querySelector('p');
    d.classList.add('ink-lab');d.setAttribute('aria-label','いろを ためす');
    row.innerHTML=`<section class="ink-tank">
      <div class="first">${fish}<strong>もとの いろ</strong></div>
      <span>→</span>
      <div class="second">${fish}<strong>ためした いろ</strong></div>
      </section><section class="ink-formula"></section>
      <section class="ink-edit" aria-label="いろを たす・ひく"></section>
      <section class="ink-finish"></section>`;
    const first=d.querySelector('.first'),second=d.querySelector('.second'),tools=d.querySelector('.ink-edit');
    const summary=d.querySelector('.ink-formula'),actions=d.querySelector('.ink-finish');
    first.style.setProperty('--ink',original);
    const history=[];
    const chips=order.map(i=>{
      const cell=document.createElement('div');tools.append(cell);cell.style.setProperty('--chip',hex(pigments[i]));
      const add=Playroom.btn(cell,'',()=>change(i,1));add.dataset.plus=i;add.setAttribute('aria-label',names[i]+'を たす');
      add.innerHTML='<i></i><span>'+names[i]+'</span>';
      const value=document.createElement('strong');cell.append(value);
      const sub=Playroom.btn(cell,'−',()=>change(i,-1));sub.dataset.minus=i;sub.setAttribute('aria-label',names[i]+'を へらす');
      return {i,cell,add,sub,value}
    });
    const back=Playroom.btn(actions,'↶ ひとつ',()=>{current=history.pop();refresh('ひとつ もどしたよ')});
    const reset=Playroom.btn(actions,'もとの いろ',()=>{history.push(current);current=source.slice();refresh('もとの いろだよ')});
    const keep=Playroom.btn(actions,'いろちょうに のこす',()=>done(false));
    const draw=Playroom.btn(actions,'このいろで かく',()=>done(true));draw.className='primary';
    function done(now){
      if(!apply(color,current.slice(),shade,now)){
        log.textContent='ほぞん できなかったよ。ここから また ためしてね';return
      }
      if(now)d.close();
      else {keep.textContent='✓ のこしたよ';log.textContent='いろちょうに のこしたよ。べつの いろも ためせるよ'}
    }
    function change(i,delta){
      const amount=delta<0?-Math.min(1,current[i]):1;
      if(!amount||total(current)+amount>24||total(current)+amount<=0)return;
      if(history.length>=96)history.shift();
      history.push(current);current=current.slice();current[i]+=amount;
      const before=color;
      refresh('',i);
      log.textContent=names[i]+(amount<0?' − ':' ＋ ')+Math.abs(amount)+(before===color?'　おなじ いろ！':'　どこが かわったかな？');
      window.StudioSound?.sound?.('drop',i)
    }
    function refresh(msg,id){
      const n=total(current);
      color=tint(hex(paint(current)),shade);
      second.style.setProperty('--ink',color);
      first.setAttribute('aria-label','もとの いろ '+original);
      second.setAttribute('aria-label','ためした いろ '+color);
      summary.textContent=n+' / 24 てき'+(shade?'　→ '+shade:'');
      for(const {i,cell,add,sub,value} of chips){
        value.textContent=current[i];sub.disabled=!current[i]||n<=Math.min(1,current[i]);add.disabled=n>23;
        cell.classList.toggle('used',!!current[i]);cell.classList.toggle('last',i===id)
      }
      reset.disabled=current.join()===source.join();back.disabled=!history.length;keep.textContent='いろちょうに のこす';
      log.textContent=msg
    }
    refresh('えのぐで たす　− で へらす。もとの いろは そのままだよ');
    return d
  }
  // Draw the same motif in the preview and in the actual stamp.
  function motif(g,x,y,k,color){
    g.save();g.translate(x,y);g.fillStyle=color;g.beginPath();
    if(!k)g.arc(0,0,15,0,Math.PI*2);
    if(k===1)for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,r=j%2?9:20;g.lineTo(r*Math.cos(a),r*Math.sin(a))}
    if(k===2)for(let j=0;j<6;j++){
      const a=j*Math.PI/3;g.moveTo(0,0);g.ellipse(10*Math.cos(a),10*Math.sin(a),10,6,a,0,Math.PI*2)
    }
    if(k===3){g.moveTo(13,-14);g.bezierCurveTo(-24,-12,-21,12,-10,13);g.bezierCurveTo(11,18,15,2,13,-14)}
    g.closePath();g.fill();
    if(k===2){g.fillStyle='#ffdb7d';g.beginPath();g.arc(0,0,5,0,Math.PI*2);g.fill()}
    if(k===3){g.strokeStyle='#ffffffa3';g.lineWidth=2;g.beginPath();g.moveTo(-12,13);g.lineTo(5,-5);g.stroke()}
    g.restore()
  }
  function fabric({d,row,color,last,place,use,swap}){
    const read=(key,alt)=>{try{return JSON.parse(localStorage.getItem(key))||alt}catch{return alt}};
    const inks=key=>{const a=read(key,[]);return Array.isArray(a)?a.filter(c=>/^#[0-9a-f]{6}$/i.test(c)):[]};
    const {names,pigments,hex,keepSwatch}=Atelier.kit;
    d.classList.add('shelf161');row.classList.add('studio-shelf157');
    const msg=d.querySelector('p');
    row.innerHTML=`<div class="fabric-desk"><div class="fabric-paper"><canvas class="paint-swatch157" width="512" height="328" aria-label="もようの みほん"></canvas></div>
    <div class="fabric-items"><div class="fabric-inks"></div><div class="fabric-chips"></div><div class="fabric-recipe"></div></div></div>
    <div class="fabric-tools"></div><div class="fabric-tools last"></div>`;
    const board=row.querySelector('canvas'),ctx=board.getContext('2d'),sides=row.querySelector('.fabric-inks'),chips=row.querySelector('.fabric-chips'),
      recipe=row.querySelector('.fabric-recipe'),options=row.querySelector('.fabric-tools'),actions=row.querySelector('.last');
    const colors=[...new Set([last,color,...inks('asobi-color-pin-v1').slice(0,6),...inks('asobi-mix-book-v1').slice(0,12),'#e94756','#f7bf25','#007c8c','#414bb8',...pigments.map(hex)])].filter(c=>/^#[0-9a-f]{6}$/i.test(c));
    const palette=[color,colors.find(c=>c!==color)];
    let side=0,shape=0,layout=0;
    const inksButtons=['①','②'].map((n,i)=>{
      const b=Playroom.btn(sides,n+' の いろ',()=>{side=i;if(!layout&&side)layout=1;paint()});
      b.dataset.side=i;return b
    });
    function refreshColors(){
      chips.replaceChildren();
      colors.forEach((c,i)=>{
        const b=Playroom.btn(chips,'',()=>{palette[side]=c;paint()});
        b.className='dot157';b.style.backgroundColor=c;b.dataset.ink=c;
        b.setAttribute('aria-label',(i+1)+'ばんの いろ '+c)
      })
    }
    function updateRecipe(){
      const c=palette[side],info=read('asobi-my-mixes-v1',{})[c];
      recipe.replaceChildren();
      if(!valid(info)){recipe.textContent='まぜた いろは ここで つくりかたが みえるよ';return}
      const r=document.createElement('span');
      r.textContent=(info.mix||info).map((n,i)=>n?names[i]+'×'+n:'').filter(Boolean).join(' ＋ ')+(['うすく','こく'].includes(info.shade)?' → '+info.shade:'');
      recipe.append(r);
      const btn=Playroom.btn(recipe,'いろを ためす',()=>compare(c,info,(ink,values,shade,now)=>{
        if(!keepSwatch(ink,values,shade))return false;
        if(now){d.close();use(ink)}else{
          palette[side]=ink;if(!colors.includes(ink))colors.unshift(ink);
          refreshColors();paint()
        }
        return true
      }));btn.className='fabric-vary'
    }
    const shapes=['● まる','★ ほし','✿ はな','◒ はっぱ'].map((name,i)=>{
      const b=Playroom.btn(options,name,()=>{shape=i;paint()});b.dataset.shape=i;return b
    });
    const flip=Playroom.btn(options,'',()=>{layout=(layout+1)%4;if(!layout)side=0;paint()});flip.className='ink-layout';
    const hand=Playroom.btn(actions,'⇄ ききて',swap);
    const draw=Playroom.btn(actions,'このいろで かく',()=>{d.close();use(palette[side])});
    const apply=Playroom.btn(actions,'もようを おす →',()=>place(board));apply.className='primary';
    function paint(){
      ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,256,164);
      for(let y=0;y<3;y++)for(let x=0;x<5;x++){
        const slot=[0,(x+y)%2,y%2,x%2][layout];
        motif(ctx,28+x*50,32+y*50,shape,palette[slot])
      }
      inksButtons.forEach((b,i)=>{
        b.style.setProperty('--ink',palette[i]);b.setAttribute('aria-pressed',i===side);
        b.setAttribute('aria-label',(i+1)+'ばんの えのぐ '+palette[i])
      });
      for(const b of chips.children){
        const selected=b.dataset.ink===palette[side];
        b.textContent=selected?'✓':'';b.setAttribute('aria-pressed',selected)
      }
      shapes.forEach((b,i)=>b.setAttribute('aria-pressed',i===shape));
      draw.style.setProperty('--ink',palette[side]);
      flip.textContent=['□ １いろ','▦ こうご','☰ よこじま','Ⅲ たてじま'][layout]+' ↻';
      updateRecipe();
      msg.textContent=layout?'① と ② を ぬりわけよう。もようを おすと ばしょを えらべるよ':'② を おすと ２いろの もように なるよ'
    }
    refreshColors();paint()
  }
  function decorate(){
    const b=document.querySelector('#oe-tools');
    if(!b||b.querySelector('[data-ink-icon]'))return;
    const forms={
      pen:'<path d="m5 26 3-8L23 3l6 6-15 15Z" fill="#ffca73"/><path d="m7 19 6 5M18 8l6 6M5 26l4-1-3-3Z"/>',
      eraser:'<path d="m6 23-2-5L19 4Q21 2 24 5L29 10 14 26H9Z" fill="#fa9999"/><path d="m6 23-2-5 6-6 10 8-6 6H9Z" fill="#fff8ed"/><path d="M15 26h14"/>',
      mix:'<path d="M14 5C8 12 3 17 4 21c2 10 18 6 15-3Z" fill="#f47286"/><path d="M21 6C15 15 11 19 14 24C18 31 33 25 28 17Z" fill="#67bdea"/><path d="M14 24q6 3 5-6l-2-5q-6 6-3 11" fill="#875cb8" stroke="none"/>',
      shelf:'<path fill="#ffe3a3" d="M16 3c-17 0-18 25-3 25c7 0 0-9 8-7C31 24 33 3 16 3Z"/><circle cx="10" cy="11" r="3" fill="#f25a6f" stroke="none"/><circle cx="18" cy="8" r="3" fill="#41ad85" stroke="none"/><circle cx="24" cy="14" r="3" fill="#3777d5" stroke="none"/>'
    };
    for(const tool of Object.keys(forms)){
      const node=b.querySelector(tool==='shelf'?'#oe-shelf157':'[data-tool='+tool+']');if(!node)continue;
      node.dataset.inkIcon=tool;
      node.textContent=node.textContent.slice(node.textContent.indexOf(' ')+1);
      node.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="#364561" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+forms[tool]+'</svg>')
    }
    // Use a single local line weight for studio destinations. These are also non-text cues.
    const tabIcons=[
      ['[data-ink-mode="1"]','じゆう','<path d="M8 33Q12 17 21 30T36 26" fill="none" stroke="#e06470" stroke-width="4"/><path d="M9 25l4-11L30 3l5 8-15 12Z" fill="#ffd869"/><path d="m13 14 7 9M24 7l6 9" fill="none"/>'],
      ['[data-ink-mode="2"]','かがみ','<path d="M21 21C12 4 0 5 4 19Q5 23 11 23C-3 32 13 42 21 25" fill="#fa8e88"/><path d="M21 21C30 4 42 5 38 19Q37 23 31 23C45 32 29 42 21 25" fill="#59c8c2"/><path d="M21 3V38" stroke-dasharray="3 3" stroke="currentColor"/><path d="M11 14l3 3m17-3-3 3" stroke="white"/>'],
      ['[data-ink-mode="6"]','おはな',Array.from({length:6},(_,i)=>'<ellipse cx="21" cy="11" rx="6" ry="9" transform="rotate('+i*60+' 21 21)" fill="'+(i%2?'#feb6ac':'#ee8288')+'"/>').join('')+'<circle cx="21" cy="21" r="7" fill="#ffdb67"/>'],
      ['#oe-pattern','もよう','<path fill="#f89d91" d="M11 5 19 13 11 21 3 13ZM31 22 39 30 31 38 23 30Z"/><circle cx="31" cy="13" r="8" fill="#f8d065"/><circle cx="11" cy="30" r="8" fill="#66c9bf"/>'],
      ['[data-go=coloring]','ぬりえ','<path d="M5 5H30V36H5Z" fill="#fffde9"/><path fill="#ffc756" d="m16 8-7 15h16Z"/><path d="m16 32 1-8L33 8l5 6-16 16Z" fill="#73cfa3"/><path d="m17 24 5 6"/>'],
      ['[data-go=draw3d]','3D','<path fill="#fdd56a" d="m4 12 17-8 17 8-17 9Z"/><path fill="#ff9c86" d="m4 12 17 9v17L4 29Z"/><path fill="#7ddacc" d="m21 21 17-9v17l-17 9Z"/>'],
      ['[data-go=gallery]','さくひん','<rect x="3" y="7" width="36" height="29" rx="5" fill="#ffe39e"/><path fill="#def9fe" d="M8 12H34V31H8Z"/><path fill="#68cda4" d="m8 31 10-12 6 8 5-4 5 8Z"/><circle cx="28" cy="17" r="3" fill="#ffc450" stroke="none"/>']
    ];
    for(const [selector,label,icon] of tabIcons){
      const tab=document.querySelector('#scr-oekaki .studio-mode-tabs '+selector);
      if(!tab)continue;
      tab.innerHTML='<svg viewBox="0 0 42 42" fill="none" stroke="#274153" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon+'</svg><span>'+label+'</span>'
    }
    const input=b.querySelector('input[aria-label=いろ]');
    if(input&&input.type!=='color'){
      input.readOnly=true;input.setAttribute('aria-label','いろを えらぶ');input.classList.add('ink-well');
      const tint=()=>input.style.setProperty('--ink',input.value);
      input.onclick=()=>b.querySelector('#oe-shelf157').click();
      input.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.click()}};
      input.addEventListener('input',tint);tint()
    }
  }
  decorate();
  return {compare,valid,tint,fabric};
})();
