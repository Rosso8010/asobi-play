// The stored picture is still just the transparent 1200px PNG. Paper, guides,
// zoom, ink history and the line drawing are never flattened into the draft.
window.COLORING=(()=>{
  'use strict';
  const N=1200, screen=document.getElementById('scr-coloring'),q=s=>screen.querySelector(s),all=s=>[...screen.querySelectorAll(s)];
  const box=q('#co-box'),page=q('#co-page'),cv=q('#co-cv'),outline=q('#co-lines'),drawer=q('#co-drawer'),drop=q('#co-drop');
  const paint=document.createElement('canvas');
  const ink=cv.getContext('2d',{willReadFrequently:true}),kept=paint.getContext('2d',{willReadFrequently:true}),lines=outline.getContext('2d',{willReadFrequently:true});
  const palette=q('#co-palette'),slider=q('#co-width'),weight=q('#co-opacity'),help=q('#co-hint'),clear=q('#co-clear');
  const templates=all('[data-template]'),titles=['きょうりゅう','うちゅうねこ','うみのおしろ','おかしのまち'];
  const tones=['#ff5f83','#ff9f43','#ffe05c','#68d391','#43c7e8','#5578e8','#9b6de3','#7b5545','#ffffff','#333333'];
  const titlesByTool={bucket:'バケツ',pen:'ペン',eraser:'けしごむ',mix:'まぜる',line:'ちょくせん',circle:'まる',rainbow:'にじいろ',pipette:'いろを とる',blur:'ぼかす',smudge:'のばす',star:'ほし',triangle:'さんかく',heart:'ハート',dot:'まるい はんこ',square:'しかく',pan:'うごかす'};
  const painted=new Set(['pen','rainbow','eraser','mix','line','circle','blur','smudge','star','heart','dot','triangle','square']);
  const geometric=new Set(['line','circle','star','heart','triangle','square','dot']);
  let tool='bucket',last='bucket',beforePan='pen',color=tones[0],guard=true,size=38,opacity=1;
  let template=0,active=false,ready=false,changes=0,revision=0,busy=false,atlas=null,started;
  let zones,zoneInfo,pen=null,zoom=1,dx=0,dy=0,base=1,pinch,frame=0,clearTimer,anim;
  const contacts=new Map(),undo=[],redo=[];
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
  const select=(b,on)=>{b.setAttribute('aria-pressed',String(!!on));b.classList.toggle('sel',!!on)};
  const tell=text=>{help.textContent=text};
  const makeImage=src=>new Promise((resolve,reject)=>{
    const pic=new Image();pic.onload=()=>resolve(pic);pic.onerror=()=>reject(Error('image'));pic.src=src
  });
  templates.forEach((button,i)=>ButtonArt.draw(button,['dino','astro','castle','cake'][i]));
  ButtonArt.paint(screen);
  // Build a label map once per page. Dark strokes stay in their own canvas.
  // Separate almost-touching pen lines, then grow each region up to the ink.
  // Each horizontal run joins its neighbours. There is no recursive pixel DFS.
  function mapPaper(){
    const s=atlas.naturalWidth/2;
    lines.fillStyle='#fff';lines.fillRect(0,0,N,N);
    lines.drawImage(atlas,template%2*s,Math.floor(template/2)*s,s,s,0,0,N,N);
    // Small openings at the astronaut's right cheek and collar. Continue
    // those two curves in the outline layer, never on the child's drawing.
    if(template===1){
      lines.save();lines.scale(N/627,N/627);lines.lineWidth=2.7;lines.strokeStyle='#111';lines.lineCap='round';
      lines.beginPath();lines.moveTo(343,307);lines.quadraticCurveTo(339,310.5,333.5,313);lines.stroke();
      lines.beginPath();lines.moveTo(352.5,312.5);lines.quadraticCurveTo(345,318,337.5,322.5);lines.stroke();
      lines.lineWidth=2.45;lines.beginPath();lines.moveTo(97,471.5);lines.quadraticCurveTo(101,473.5,106,478.5);lines.stroke();lines.restore()
    }
    const pixels=lines.getImageData(0,0,N,N),d=pixels.data,n=N*N;
    const map=new Uint16Array(n),parent=[0,1,2];
    for(let i=0;i<n;i++){
      const j=i*4,v=d[j];map[i]=v>145?1:0;
      d[j]=d[j+1]=d[j+2]=0;d[j+3]=v>248?0:v<14?255:Math.round((249-v)*255/236);
    }
    lines.putImageData(pixels,0,0);
    const root=i=>{while(i!==parent[i]){parent[i]=parent[parent[i]];i=parent[i]}return i};
    for(let y=2;y<N-2;y++){
      let tag=0;
      for(let x=2,i=y*N+2;x<N-2;x++,i++){
        if(!map[i]||!map[i-1]||!map[i+1]||!map[i-N]||!map[i+N]||
          !map[i+2]||!map[i-2]||!map[i+2*N]||!map[i-2*N]){
          tag=0;continue;
        }
        const up=map[i-N];
        if(!tag){if(up>2)tag=up;else{tag=parent.length;parent.push(tag)}}
        else if(up>2&&up!==tag){const a=root(up),b=root(tag);if(a!==b)parent[a]=b}
        map[i]=tag;
      }
    }
    for(let i=0;i<n;i++)if(map[i]>2)map[i]=root(map[i]);
    // Thin rims are reclaimed in equal rings to avoid bleeding through tiny gaps.
    for(let pass=0;pass<3;pass++){
      const edge=[];
      for(let i=N+1;i<n-N-1;i++){
        if(map[i]!==1)continue;
        const v=Math.max(map[i-1],map[i+1],map[i-N],map[i+N]);
        if(v>2)edge.push(i,v);
      }
      for(let k=0;k<edge.length;k+=2)map[edge[k]]=edge[k+1];
    }
    // Store runs as bounded horizontal ranges for clipping and cheap bucket updates.
    const info=new Map();
    for(let y=0;y<N;y++){
      let x=0;
      while(x<N){
        const i=y*N+x,v=map[i],a=x++;
        if(v<=2)continue;
        while(x<N&&map[y*N+x]===v)x++;
        let z=info.get(v);
        if(!z){z={left:a,right:x,top:y,bottom:y+1,spans:[],key:v};info.set(v,z)}
        z.left=Math.min(z.left,a);z.right=Math.max(z.right,x);z.bottom=y+1;
        z.spans.push(a,y,x-a)
      }
    }
    zones=map;zoneInfo=info;
  }
  function zoneAt(point){
    const x=clamp(Math.floor(point.x),0,N-1),y=clamp(Math.floor(point.y),0,N-1);
    return zoneInfo.get(zones[y*N+x])
  }
  function zonePath(z){
    if(!z.path){
      const path=new Path2D(),r=z.spans;
      for(let k=0;k<r.length;k+=3)path.rect(r[k],r[k+1],r[k+2],1);
      z.path=path;
    }
    return z.path;
  }
  // Flood the tapped colour inside a single printed region. The child's own
  // closed strokes are boundaries too. Never recolour the black outline.
  function bucket(point,zone){
    const w=zone.right-zone.left,h=zone.bottom-zone.top,l=zone.left,t=zone.top;
    const image=kept.getImageData(l,t,w,h),d=image.data,seen=new Uint8Array(w*h);
    const x=Math.floor(point.x)-l,y=Math.floor(point.y)-t,seed=(y*w+x)*4;
    const r=d[seed],g=d[seed+1],b=d[seed+2],a=d[seed+3];
    const target=parseInt(color.slice(1),16),R=target>>16,G=target>>8&255,B=target&255;
    if(a===255&&R===r&&G===g&&B===b)return false;
    const inside=(ix,iy)=>{
      const p=iy*w+ix,k=p*4;
      if(seen[p]||zones[(t+iy)*N+l+ix]!==zone.key)return false;
      const alpha=d[k+3];
      return Math.abs(alpha-a)<42&&(a<30||Math.max(Math.abs(r-d[k]),Math.abs(g-d[k+1]),Math.abs(b-d[k+2]))<30);
    };
    const todo=[x,y];
    while(todo.length){
      const v=todo.pop();let u=todo.pop();
      if(!inside(u,v))continue;
      while(u>0&&inside(u-1,v))u--;
      let over=false,under=false;
      for(;u<w&&inside(u,v);u++){
        const p=v*w+u,j=p*4;
        seen[p]=1;d[j]=R;d[j+1]=G;d[j+2]=B;d[j+3]=255;
        const above=v>0&&inside(u,v-1),below=v+1<h&&inside(u,v+1);
        if(above&&!over)todo.push(u,v-1);
        if(below&&!under)todo.push(u,v+1);
        over=above;under=below;
      }
    }
    ink.putImageData(image,l,t);
    return true;
  }
  // Bounded, synchronous patch history. Exchange a rectangle with its previous
  // pixels on undo/redo. Runs keep large flat fills small. Never decode a PNG
  // while the user is tapping the arrows.
  const maxBytes=16*1024*1024,maxSteps=32;
  function pack(image){
    const words=new Uint32Array(image.data.buffer),n=words.length;
    let runs=0;
    for(let i=0;i<n;){const c=words[i++];runs++;while(i<n&&words[i]===c)i++}
    if(runs*2>=n)return {image,bytes:words.byteLength};
    const pairs=new Uint32Array(runs*2);
    for(let i=0,k=0;i<n;){
      const start=i,c=words[i++];while(i<n&&words[i]===c)i++;
      pairs[k++]=i-start;pairs[k++]=c;
    }
    return {pairs,bytes:pairs.byteLength};
  }
  function unpack(step){
    if(step.image)return step.image;
    const image=ink.createImageData(step.w,step.h),dest=new Uint32Array(image.data.buffer),pairs=step.pairs;
    for(let k=0,i=0;k<pairs.length;k+=2){dest.fill(pairs[k+1],i,i+pairs[k]);i+=pairs[k]}
    return image;
  }
  function boundHistory(){
    let used=0;
    for(const stack of [undo,redo])for(const step of stack)used+=step.bytes;
    // All four sheets share one byte budget. Trim the least recently visited
    // sheets first. The displayed artwork itself is independent of these deltas.
    trimShelved(maxBytes-used);
    while(undo.length+redo.length>maxSteps||used>maxBytes){
      const stack=redo.length>undo.length?redo:undo;
      used-=stack.shift().bytes;
    }
  }
  let hasPaint=false;
  function commit(bounds,filled=true){
    const x=Math.max(0,Math.floor(bounds.left)),y=Math.max(0,Math.floor(bounds.top));
    const w=Math.min(N,Math.ceil(bounds.right))-x,h=Math.min(N,Math.ceil(bounds.bottom))-y;
    if(w<=0||h<=0)return false;
    const old=kept.getImageData(x,y,w,h),now=ink.getImageData(x,y,w,h);
    const a=new Uint32Array(old.data.buffer),b=new Uint32Array(now.data.buffer);
    let different=false;
    for(let k=0;k<a.length;k++)if(a[k]!==b[k]){different=true;break}
    if(!different)return false;
    undo.push({x,y,w,h,filled:hasPaint,...pack(old)});redo.length=0;boundHistory();
    kept.putImageData(now,x,y);hasPaint=filled;
    schedule();refresh();return true;
  }
  function exchange(source,dest,message){
    if(!ready||busy)return;
    if(contacts.size){cancel();return}
    const step=source.pop();if(!step)return;
    const {x,y,w,h}=step,previous=unpack(step);
    dest.push({x,y,w,h,filled:hasPaint,...pack(kept.getImageData(x,y,w,h))});
    boundHistory();
    ink.putImageData(previous,x,y);kept.putImageData(previous,x,y);hasPaint=step.filled;
    schedule();refresh();tell(message);sfx('tak');
  }

  function flat(width){
    const c=document.createElement('canvas');c.width=c.height=width;
    const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,width,width);x.imageSmoothingQuality='high';
    x.drawImage(paint,0,0,width,width);x.drawImage(outline,0,0,width,width);return c
  }
  function galleryImage(){
    const c=flat(N),jpeg=c.toDataURL('image/jpeg',.95);c.width=c.height=1;
    if(!/^data:image\/(?:jpeg|png);base64,/.test(jpeg))throw Error('image');
    return jpeg;
  }
  // Save the latest *completed* gesture. A pending encoder never writes into a
  // different page and a pinch never creates a stroke. Use the old draft keys.
  let encoding=0,pending=false,timer;
  function publish(data){
    if(data!=null&&!/^data:image\/png;base64,/.test(data)){tell('ほぞん できなかったよ。もういちど ためしてね');return false}
    const thumb=data?flat(288):null;
    NextPlay.save('coloring',template,data,thumb,box);
    if(thumb)thumb.width=thumb.height=1;
    pending=false;return true
  }
  function flush(){
    clearTimeout(timer);++encoding;
    if(!pending)return true;
    try{return publish(hasPaint?paint.toDataURL('image/png'):null)}catch(_){tell('さくひんに ほぞんしてね');return false}
  }
  function schedule(){
    ++changes;pending=true;clearTimeout(timer);const ticket=++encoding;
    if(!hasPaint){flush();return}
    timer=setTimeout(()=>{
      if(ticket!==encoding||!pending)return;
      if(!paint.toBlob){flush();return}
      paint.toBlob(blob=>{
        if(ticket!==encoding)return;
        if(!blob){flush();return}
        const reader=new FileReader();
        reader.onload=()=>{if(ticket===encoding)publish(reader.result)};
        reader.onerror=()=>{if(ticket===encoding)flush()};
        reader.readAsDataURL(blob);
      },'image/png')
    },160)
  }
  const copies=[0,1,2,3].map(()=>({undo:[],redo:[],age:0}));
  let lastVisit=0;
  function trimShelved(allowance){
    let total=0;
    for(const pair of copies)for(const side of [pair.undo,pair.redo])for(const step of side)total+=step.bytes;
    if(total<=allowance)return;
    for(const pair of copies.slice().sort((a,b)=>a.age-b.age)){
      while(total>allowance&&(pair.undo.length||pair.redo.length)){
        const stack=pair.redo.length>pair.undo.length?pair.redo:pair.undo;
        total-=stack.shift().bytes
      }
      if(total<=allowance)break
    }
  }
  function releaseSteps(){
    const stack=copies[template];stack.undo=undo.splice(0);stack.redo=redo.splice(0);stack.age=++lastVisit;
    trimShelved(maxBytes)
  }
  function installSteps(){
    const stack=copies[template];undo.push(...stack.undo.splice(0));redo.push(...stack.redo.splice(0));
  }
  function drawKept(){
    ink.clearRect(0,0,N,N);ink.drawImage(paint,0,0);
  }
  async function openPaper(n){
    if(!active||busy)return;
    cancel();
    if(!flush())return;
    if(ready)releaseSteps();
    const ticket=++revision;
    ready=false;resetZoom();template=n;refresh();tell('かみを ひらいているよ');
    page.style.visibility='hidden';box.setAttribute('aria-busy','true');
    try{
      const [pic]=await Promise.all([atlas||makeImage('coloring-atlas-v1.png'),NextPlay.ready]);
      if(!active||ticket!==revision)return;
      atlas=pic;
      const src=NextPlay.get('coloring',n),layer=src?await makeImage(src):null;
      if(!active||ticket!==revision)return;
      for(const canvas of [cv,paint,outline])if(canvas.width!==N||canvas.height!==N){canvas.width=canvas.height=N}
      kept.clearRect(0,0,N,N);if(layer)kept.drawImage(layer,0,0,N,N);
      hasPaint=!!src;
      drawKept();mapPaper();installSteps();
      ready=true;box.removeAttribute('aria-busy');page.style.visibility='';
      refresh();resize();guide()
    }catch(e){
      if(active&&ticket===revision){
        tell('かみが ひらけなかったよ。えを もういちど えらんでね');
        box.removeAttribute('aria-busy');refresh()
      }
    }
  }
  function suspend(){cancel();flush()}
  function enter(){
    active=true;resize();
    // Read the last saved page after IndexedDB has finished opening.
    const ticket=++revision;
    started=NextPlay.ready.then(()=>{
      if(active&&revision===ticket){
        const n=+NextPlay.last('coloring');return openPaper(Number.isInteger(n)&&n>=0&&n<4?n:template)
      }
    })
  }
  function leave(){
    if(!active)return;
    suspend();if(ready)releaseSteps();resetClear();if(drawer.open)drawer.close();
    active=false;ready=false;busy=false;++revision;
    if(anim)anim.cancel();
    if(!pending){
      for(const canvas of [cv,paint,outline])canvas.width=canvas.height=1;
      zones=zoneInfo=atlas=null;
    }
  }
  async function fresh(){
    await started;
    if(!ready||!active||busy||!hasPaint||!flush())return;
    const ticket=revision,version=changes;
    busy=true;refresh();
    try{
      await ARTSAVE.add('coloring',galleryImage(),titles[template]);
      if(!active||revision!==ticket||version!==changes)return;
      ink.clearRect(0,0,N,N);commit({left:0,top:0,right:N,bottom:N},false);artSaved(box);
      tell('まえの えは さくひんに あるよ')
    }finally{if(ticket===revision){busy=false;refresh()}}
  }
  async function save(){
    if(!ready||busy||contacts.size)return;
    const ticket=revision;
    busy=true;refresh();
    try{
      flush();const data=galleryImage();
      await ARTSAVE.add('coloring',data,titles[template]);
      if(ticket!==revision||!active)return;
      sfx('yay');ModeCoach.praise('yayArt');showSavedImage(data,false);
      tell('さくひんに しまったよ')
    }catch(error){console.warn('Could not save colouring',error.name,error.message);if(ticket===revision)artSaved(box,'ほぞん できなかったよ\nもういちど ためしてね')}
    finally{if(ticket===revision){busy=false;refresh()}}
  }
  function guide(){
    const phrases={
      bucket:'いろを えらんで、ぬりたい ところを ポン！',
      mix:'ちがう いろの あいだを くるくる',
      eraser:'いろだけ きえるよ。くろい せんは のこるよ',
      pan:'ゆびで かみを うごかそう',pipette:'ほしい いろに タッチ',
      line:'はじまりから おわりまで ひっぱろう',
      circle:'まんなかから そとへ ひっぱろう',
      smudge:'ぬった いろを ひっぱろう',blur:'いろの さかいを なでよう'
    };
    tell(phrases[tool]||titlesByTool[tool]+(guard?'　さいしょに さわった ところだけ ぬれるよ':'　わくの そとにも かけるよ'))
  }
  function refresh(){
    screen.style.setProperty('--co-ink',color);screen.dataset.tool=tool;
    const free=ready&&!busy;
    q('#co-undo').disabled=!free||!undo.length;
    q('#co-redo').disabled=!free||!redo.length;
    q('#co-save').disabled=!free;clear.disabled=!free||!hasPaint;
    for(const b of templates){select(b,+b.dataset.template===template);b.disabled=busy}
    for(const b of all('[data-tool]'))select(b,b.dataset.tool===tool);
    const guardButton=q('#co-guard');
    const insideOnly=tool==='bucket'||guard;
    select(guardButton,insideOnly);guardButton.disabled=!painted.has(tool);
    guardButton.setAttribute('aria-label',tool==='bucket'?'バケツは わくのなかだけ ぬるよ':guard?'わくのなかだけ ぬる。おすと はみだせる':'じゆうに ぬる。おすと わくのなかだけ');
    guardButton.lastChild.nodeValue=insideOnly?'わくのなか':'じゆうに';
    const extended=!q('.co-kit [data-tool="'+tool+'"]');
    const more=q('#co-more');
    select(more,extended);
    ButtonArt.draw(more,extended?(tool==='pipette'?'picker':tool):'shapes');
    more.lastChild.nodeValue=extended?titlesByTool[tool]:'もっと';
    for(const b of all('#co-palette button[data-hex]'))select(b,b.dataset.hex===color);
    select(q('#co-small'),size<=30);select(q('#co-big'),size>=64);
    const dot=q('#co-feedback-color');dot.style.background=color;
    q('#co-in').disabled=zoom>=3.99;q('#co-out').disabled=zoom<=1.001;
    q('#co-pan').disabled=zoom<=1.001;q('#co-fit').disabled=zoom<=1.001;
    slider.value=String(size);
  }
  function choose(next){
    cancel();
    if(next==='pan'){
      if(tool==='pan')next=beforePan;else beforePan=tool
    }
    if(next!=='eraser'&&next!=='pan'&&next!=='pipette'&&next!=='mix')last=next;
    tool=next;refresh();guide()
  }
  function use(hex){
    if(!/^#[0-9a-f]{6}$/i.test(hex))return;
    color=hex.toLowerCase();
    if(!tones.includes(color)&&mixed.dataset.hex!==color)custom.dataset.hex=color;
    if(['mix','eraser','pan','pipette','blur','smudge','rainbow'].includes(tool))choose(['pen','bucket'].includes(last)?last:'pen');
    else{cancel();refresh();guide()}
    sfx('click');
  }
  function swatch(hex,label){
    const b=document.createElement('button');b.type='button';b.className='co-pigment';b.setAttribute('aria-label',label);
    b.dataset.hex=hex;b.style.setProperty('--pigment',hex);
    b.innerHTML=ButtonArt.svg('check');
    b.addEventListener('click',()=>use(b.dataset.hex));palette.appendChild(b);return b
  }
  tones.forEach((tone,i)=>swatch(tone,NextPlay.names[i]));
  const mixed=swatch('#3da297','まぜた いろ');
  mixed.classList.add('co-mixed');mixed.hidden=true;
  const custom=document.createElement('button'),native=document.createElement('input');
  custom.type='button';custom.id='co-other';custom.setAttribute('aria-label','すきな いろを つくる');
  custom.innerHTML=ButtonArt.svg('plus');palette.appendChild(custom);
  native.type='color';native.tabIndex=-1;native.className='co-native';native.setAttribute('aria-label','いろを つくる');
  palette.appendChild(native);
  custom.onclick=()=>{native.value=color;native.click()};
  native.oninput=()=>{color=native.value;if(!tones.includes(color))custom.dataset.hex=color;refresh()};
  native.onchange=()=>use(native.value);
  function chip(hex){
    if(!/^#[0-9a-f]{6}$/i.test(hex))return;
    mixed.dataset.hex=hex.toLowerCase();mixed.style.setProperty('--pigment',hex);mixed.hidden=false;
  }
  document.addEventListener('paintChip',e=>chip(e.detail));
  try{chip(localStorage.getItem('asobi-last-mixed'))}catch(_){}

  // Gesture coordinates stay in paper pixels. A second finger cancels the
  // whole pending mark before zooming. There is no implicit tap on release.
  function apply(){
    const limit=base*(zoom-1)/2;
    dx=clamp(dx,-limit,limit);dy=clamp(dy,-limit,limit);
    page.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+zoom+')'
  }
  function resetZoom(){zoom=1;dx=dy=0;if(tool==='pan')tool=beforePan;apply()}
  function resize(){
    const side=Math.floor(Math.min(box.clientWidth,box.clientHeight));
    if(!side)return;
    cancel();
    const ratio=side/base;base=side;dx*=ratio;dy*=ratio;
    page.style.width=page.style.height=side+'px';apply()
  }
  function magnify(next){
    cancel();
    if(next<=1)resetZoom();
    else{const ratio=clamp(next,1,4)/zoom;dx*=ratio;dy*=ratio;zoom*=ratio;apply()}
    refresh();tell(zoom===1?'かみを ぜんぶ みせたよ':'ゆび ２ほんで うごかせるよ')
  }
  const pointer=e=>({x:e.clientX,y:e.clientY});
  function pair(){
    const [a,b]=contacts.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))}
  }
  function paperPos(e,box){
    return {x:(e.clientX-box.left)*N/box.width,y:(e.clientY-box.top)*N/box.height}
  }
  const inside=p=>p.x>=0&&p.y>=0&&p.x<N&&p.y<N;
  function contact(p){
    if(anim)anim.cancel();
    drop.style.left=p.x/N*100+'%';drop.style.top=p.y/N*100+'%';
    drop.style.setProperty('--spot',Math.round(Math.max(28,base*.072)/zoom)+'px');
    drop.hidden=false;
  }
  function feedback(){
    if(Feel.still()||PREF.calm||!drop.animate){drop.hidden=true;return}
    anim=drop.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:1},{transform:'translate(-50%,-50%) scale(1.5)',opacity:0}],{duration:230,easing:'ease-out'});
    anim.onfinish=()=>{drop.hidden=true;anim=null}
  }
  function revert(){
    if(pen&&painted.has(pen.tool))drawKept();
    pen=null;drop.hidden=true;
    if(frame)cancelAnimationFrame(frame);frame=0
  }
  function cancel(){
    revert();contacts.clear();pinch=null;if(anim)anim.cancel()
  }
  function begin(e){
    if(!active||!ready||busy||e.button!==0||contacts.has(e.pointerId)||contacts.size>=2)return;
    e.preventDefault();
    contacts.set(e.pointerId,pointer(e));
    try{box.setPointerCapture(e.pointerId)}catch(_){}
    if(contacts.size===2){
      revert();const r=box.getBoundingClientRect();
      pinch={...pair(),dx,dy,zoom,cx:r.left+r.width/2,cy:r.top+r.height/2};return
    }
    const rect=cv.getBoundingClientRect(),p=paperPos(e,rect);
    if(tool==='pan'){pen={tool,first:pointer(e),dx,dy};return}
    if(!inside(p))return;
    const zone=zoneAt(p),lock=tool==='bucket'||(painted.has(tool)&&guard);
    if(lock&&(!zone||zone.key===zones[N*4+4])){
      tell('くろい せんの うちがわを タップしてね');return;
    }
    const cfg={size,color,tool,opacity,inkCopies:1,width:N,height:N,editPixels:()=>ink,stamp:null,lastStamp:null};
    if(tool==='mix'){
      cfg.mixSource={data:kept.getImageData(0,0,N,N).data,ink:null,carry:0,changed:false};
      if(lock)cfg.allow=index=>zones[index]===zone.key
    }
    pen={rect,tool,cfg,first:p,last:p,zone:lock?zone:null,box:{left:N,top:N,right:0,bottom:0}};
    if(painted.has(tool))plot(p);
    else contact(p)
  }
  function plot(p){
    const s=pen,t=s.tool;
    if(geometric.has(t))drawKept();
    ink.save();
    if(s.zone)ink.clip(zonePath(s.zone));
    if(geometric.has(t))StudioInk.shape(ink,t,s.first,p,s.cfg);
    else StudioInk.brush(s.last,p,s.cfg);
    ink.restore();
    const b=s.box,r=(t==='circle'?Math.hypot(p.x-s.first.x,p.y-s.first.y):0)+Math.max(20,size*2)+3;
    const center=t==='circle'?s.first:p;
    b.left=Math.min(b.left,center.x-r);b.top=Math.min(b.top,center.y-r);
    b.right=Math.max(b.right,center.x+r);b.bottom=Math.max(b.bottom,center.y+r);
    s.last=p;
  }
  function drag(e){
    if(!contacts.has(e.pointerId))return;
    e.preventDefault();contacts.set(e.pointerId,pointer(e));
    if(pinch){
      if(contacts.size<2)return;
      const a=pair(),s=pinch;
      zoom=clamp(s.zoom*a.d/s.d,1,4);
      dx=a.x-s.cx-(s.x-s.cx-s.dx)*zoom/s.zoom;dy=a.y-s.cy-(s.y-s.cy-s.dy)*zoom/s.zoom;
      apply();return
    }
    if(!pen)return;
    if(tool==='pan'){dx=pen.dx+e.clientX-pen.first.x;dy=pen.dy+e.clientY-pen.first.y;apply();return}
    if(!painted.has(tool))return;
    const p=paperPos(e,pen.rect);
    p.x=clamp(p.x,-size*2,N+size*2);p.y=clamp(p.y,-size*2,N+size*2);
    if(geometric.has(tool)){
      pen.pending=p;
      if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(pen?.pending)plot(pen.pending)});
    }else plot(p)
  }
  function end(e){
    if(!contacts.has(e.pointerId))return;
    contacts.delete(e.pointerId);
    if(pinch){
      if(!contacts.size){
        pinch=null;if(zoom<1.025)resetZoom();refresh();
        tell(zoom>1?'ゆび ２ほんで うごかせるよ':'かみを ぜんぶ みせたよ')
      }
      return;
    }
    const s=pen;
    if(!s||s.tool==='pan'){pen=null;return}
    const p=paperPos(e,s.rect);
    if(s.tool==='bucket'||s.tool==='pipette'){
      pen=null;
      if(!inside(p)||Math.hypot(p.x-s.first.x,p.y-s.first.y)*s.rect.width/N>22){drop.hidden=true;return}
      if(s.tool==='bucket'){
        if(zoneAt(p)!==s.zone&&Math.hypot(p.x-s.first.x,p.y-s.first.y)*s.rect.width/N>7){drop.hidden=true;return}
        if(bucket(s.first,s.zone)&&commit(s.zone)){sfx('pop');feedback();tell('ぬれたよ！　ほかの いろも ためしてみよう')}
        else{drop.hidden=true;tell('おなじ いろだね')}
      }else{
        const d=kept.getImageData(s.first.x,s.first.y,1,1).data;
        use('#'+[0,1,2].map(k=>Math.round(255+(d[k]-255)*d[3]/255).toString(16).padStart(2,'0')).join(''));
        tell('この いろで かけるよ')
      }
      return;
    }
    if(frame){cancelAnimationFrame(frame);frame=0}
    if(inside(p)&&(Math.abs(s.last.x-p.x)>.2||Math.abs(s.last.y-p.y)>.2))plot(p);
    pen=null;
    if(s.zone){
      const b=s.box,z=s.zone;
      b.left=Math.max(b.left,z.left);b.top=Math.max(b.top,z.top);
      b.right=Math.min(b.right,z.right);b.bottom=Math.min(b.bottom,z.bottom)
    }
    if(commit(s.box)){
      if(geometric.has(tool))sfx('tak');
      if(tool==='mix')tell('いろが まざったよ。すきな ところで とめよう')
    }else if(tool==='mix')tell('べつの いろまで ゆびを すべらせよう')
  }
  box.addEventListener('pointerdown',begin);
  box.addEventListener('pointermove',drag);
  box.addEventListener('pointerup',end);
  for(const event of ['pointercancel','lostpointercapture'])box.addEventListener(event,e=>{if(contacts.has(e.pointerId))cancel()});
  document.addEventListener('visibilitychange',()=>{if(active&&document.hidden)suspend()});
  window.addEventListener('pagehide',()=>{if(active)suspend()});
  window.addEventListener('blur',()=>{if(active)cancel()});
  window.addEventListener('keydown',e=>{
    if(!active||drawer.open||e.isComposing||document.querySelector('dialog[open],#settings-ovl:not(.hidden),#save-ovl:not(.hidden)'))return;
    if(e.key==='Escape'){cancel();return}
    if(!e.ctrlKey&&!e.metaKey)return;
    const k=e.key.toLowerCase();
    if(k==='z'||k==='y'){e.preventDefault();q(k==='y'||e.shiftKey?'#co-redo':'#co-undo').click()}
  });
  for(const b of templates)b.onclick=()=>{const n=+b.dataset.template;if(n!==template||!ready){started=openPaper(n);sfx('click')}};
  q('#co-undo').onclick=()=>exchange(undo,redo,'ひとつ もどしたよ');
  q('#co-redo').onclick=()=>exchange(redo,undo,'もういちど かいたよ');
  q('#co-save').onclick=save;
  q('#co-more').onclick=()=>{cancel();drawer.showModal();sfx('click')};
  q('[data-dismiss]').onclick=()=>drawer.close();
  for(const b of all('button[data-tool]'))b.onclick=()=>{
    if(drawer.open)drawer.close();
    choose(b.dataset.tool);sfx('click')
  };
  q('#co-guard').onclick=()=>{cancel();guard=!guard;refresh();tell(guard?'さいしょの ばしょだけに ぬれるよ':'せんを こえて じゆうに かけるよ');sfx('click')};
  function setSize(value){
    size=value;
    if(!painted.has(tool))choose('pen');
    else{cancel();refresh()}
    tell(size<31?'ほそい せん':size>=64?'ふとい せん':'これくらいの ふとさ')
  }
  slider.oninput=()=>setSize(+slider.value);
  q('#co-small').onclick=()=>setSize(14);q('#co-big').onclick=()=>setSize(84);
  weight.oninput=()=>{opacity=+weight.value/100;q('output').textContent=weight.value+'%'};
  q('#co-in').onclick=()=>magnify(zoom*1.7);
  q('#co-out').onclick=()=>magnify(zoom/1.7);
  q('#co-fit').onclick=()=>magnify(1);
  function resetClear(){
    clearTimeout(clearTimer);clearTimer=null;clear.lastChild.nodeValue='ぜんぶ けす';clear.classList.remove('co-confirm')
  }
  drawer.addEventListener('close',resetClear);
  clear.onclick=()=>{
    if(!ready||busy||!hasPaint)return;
    if(!clearTimer){clear.classList.add('co-confirm');clear.lastChild.nodeValue='もういちど おすと けす';clearTimer=setTimeout(resetClear,3500);return}
    resetClear();drawer.close();cancel();ink.clearRect(0,0,N,N);
    commit({left:0,top:0,right:N,bottom:N},false);sfx('drop');tell('「もどす」で まえの えに もどれるよ')
  };
  drop.hidden=true;refresh();
  return Object.freeze({enter,leave,resize,fresh,resume(){return started}})
})();
