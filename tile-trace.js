'use strict';
// Draw connected groups in the empty squares, then commit once. The normal
// canvas remains the single owner of placed pieces, save data and undo.
window.TileTrace=function(stage,commit){
 const toggle=Playroom.btn(stage,'',()=>{enabled=!enabled;reset();update()});
 toggle.id='kz-trace';toggle.setAttribute('aria-pressed','false');
 const view=document.createElement('div');view.className='tileTrace161';
 view.innerHTML='<div class="traceTray161"><div><svg class="tracePreview161" role="img"></svg><strong role="status"></strong></div><button type="button" id="kz-back-cell">↶ １マス</button><button type="button" id="kz-place-cells"></button></div><div role="group" class="traceGrid161" aria-label="マスを つなぐ"></div>';
 stage.append(view);view.hidden=toggle.hidden=true;
 const tray=view.firstChild,grid=view.lastChild,preview=tray.querySelector('svg'),note=tray.querySelector('strong');
 const back=tray.children[1],place=tray.children[2];
 let enabled=false,state=null,sequence=[],stroke=null,stamp='',allowed=new Set(),cap=0;
 const buttons=new Map(),id=(x,y)=>x+','+y,xy=k=>k.split(',').map(Number);

 function reset(){stroke=null;stamp='';sequence=[]}
 function stop(){enabled=false;reset();view.hidden=toggle.hidden=true;stage.classList.remove('tracing161')}
 function neighbors(key){
   const [x,y]=xy(key);
   return [id(x+1,y),id(x,y+1),id(x-1,y),id(x,y-1)].some(k=>sequence.includes(k))
 }
 function draw(msg){
   for(const [k,b] of buttons){
     const i=sequence.indexOf(k);
     if(b.dataset.step!==String(i)){
       b.dataset.step=i;b.textContent=i<0?'':i+1;b.setAttribute('aria-pressed',String(i!==-1))
     }
     b.classList.toggle('adjacent',i===-1&&sequence.length>0&&sequence.length<cap&&neighbors(k));
   }
   const amount=sequence.length;
   back.disabled=place.disabled=!amount||!!stroke;
   place.textContent=amount?amount+'の ブロックを おく':'つないで おく';
   const sample=['0,1','0,0','1,0'];
   const coords=(amount?sequence:sample).map(xy),xs=coords.map(a=>a[0]),ys=coords.map(a=>a[1]);
   const left=Math.min(...xs),top=Math.max(...ys);
   const w=Math.max(...xs)-left+1,h=top-Math.min(...ys)+1;
   preview.setAttribute('viewBox','0 0 '+(w*12)+' '+(h*12));
   preview.setAttribute('aria-label',amount?amount+'マスの ブロック':'れい　まがった ３マス');
   preview.innerHTML=coords.map(([x,y],i)=>'<rect x="'+((x-left)*12+.5)+'" y="'+((top-y)*12+.5)+'" width="11" height="11" fill="'+(i+1===coords.length?'#ffdc67':'#8de4ca')+'" rx="2"/>').join('');
   note.textContent=msg||(amount===0?'となりを なぞろう':amount===allowed.size?'おくと ぴったり！':'おくと あと '+(allowed.size-amount)+'マス')
 }
 function update(){
   if(!state)return;
   const {full,drag,pattern,used,U,ox,floorY,palY,max}=state;
   if(full||drag){stop();return}
   toggle.hidden=false;
   toggle.setAttribute('aria-pressed',String(enabled));
   toggle.innerHTML=enabled?'↶ はこぶ':'<svg viewBox="0 0 44 37" aria-hidden="true"><path d="M9 8V28H34" stroke="#21746f" stroke-width="5" fill="none"/><g stroke="#21746f" fill="#ffdc7a" stroke-width="2"><circle cx="9" cy="8" r="6"/><circle cx="9" cy="28" r="6"/><circle cx="34" cy="28" r="6"/></g></svg>つなぐ';
   view.hidden=!enabled;stage.classList.toggle('tracing161',enabled);
   if(!enabled)return;
   const next=Array.from(pattern).filter(k=>!used.has(k));
   cap=Math.min(max,next.length);allowed=new Set(next);
   const key=[U,ox,floorY,palY,...next].join(';');
   if(key===stamp)return;
   if(stroke){sequence=stroke.start;stroke=null}
   stamp=key;
   if(!sequence.every(k=>allowed.has(k)))sequence=[];
   tray.style.top=palY+'px';grid.style.height=palY+'px';
   buttons.clear();grid.replaceChildren();
   const xs=Array.from(pattern,k=>xy(k)[0]),ys=Array.from(pattern,k=>xy(k)[1]);
   const left=Math.min(...xs),top=Math.max(...ys);
   for(const k of next){
      const [x,y]=xy(k),b=document.createElement('button');
      b.setAttribute('aria-label','うえから '+(top-y+1)+'　ひだりから '+(x-left+1));
      b.style.cssText='left:'+(ox+x*U)+'px;top:'+(floorY-(y+1)*U)+'px;width:'+U+'px;height:'+U+'px';
      b.dataset.cell=k;
      b.onclick=e=>{if(e.detail===0&&!stroke&&enabled)extend(k,false)};
      grid.append(b);buttons.set(k,b)
   }
   draw()
 }
 function extend(k,move){
   if(!allowed.has(k))return;
   if(stroke?.last===k)return;
   if(stroke)stroke.last=k;
   if(sequence.at(-1)===k){
     if(!move){sequence.pop();draw()}
     return
   }
   if(move&&sequence.at(-2)===k){sequence.pop();draw();return}
   if(sequence.includes(k))return;
   if(sequence.length===cap){draw('ここで おこう');return}
   if(sequence.length&&!neighbors(k)){
     if(move){
       // Interpolate skipped cells in a straight sweep. Never cross a gap.
       const [a,b]=xy(sequence.at(-1)),[x,y]=xy(k);
       if((a===x||b===y)&&Math.abs(a-x)+Math.abs(b-y)<=cap-sequence.length){
         const dx=Math.sign(x-a),dy=Math.sign(y-b),route=[];
         for(let i=1;i<=Math.abs(a-x)+Math.abs(b-y);i++)route.push(id(a+dx*i,b+dy*i));
         if(route.every(v=>allowed.has(v)&&!sequence.includes(v))){sequence.push(...route);draw();return}
       }
     }
     draw('よこか たての ＋ へ');return
   }
   sequence.push(k);draw()
 }
 grid.addEventListener('pointerdown',e=>{
   const k=e.target.dataset.cell;
   if(!k||stroke||e.button!==0)return;
   e.preventDefault();grid.setPointerCapture(e.pointerId);stroke={id:e.pointerId,start:sequence.slice(),rect:grid.getBoundingClientRect()};
   extend(k,false)
 });
 function at(e){
   const {U,ox,floorY}=state,{rect}=stroke;
   return id(Math.floor((e.clientX-rect.left-ox)/U),Math.floor((floorY-e.clientY+rect.top)/U))
 }
 grid.addEventListener('pointermove',e=>{if(stroke?.id===e.pointerId)extend(at(e),true)});
 grid.addEventListener('pointerup',e=>{
    if(stroke?.id!==e.pointerId)return;
    extend(at(e),true);stroke=null;draw();sfx('pop')
 });
 function cancel(e){
    if(!stroke||e.pointerId!=null&&stroke.id!==e.pointerId)return;
    sequence=stroke.start;stroke=null;draw('さっきの つづきから')
 }
 for(const type of ['pointercancel','lostpointercapture'])grid.addEventListener(type,cancel);
 back.onclick=()=>{if(stroke||!enabled)return;sequence.pop();draw();sfx('click')};
 place.onclick=()=>{
   if(!sequence.length||!enabled||stroke||sequence.length>cap)return;
   const cells=sequence.map(xy);sequence=[];stamp='';
   if(!commit(cells))draw('あいた マスから やってみよう')
 };
 return {active:()=>enabled,stop,update(next){if(!next)return stop();state=next;update()}}
};


// Flush faces and engraved group boundaries keep stacked pieces legible.
window.TileTrace.paint=function(ctx,cells,n,u,x,y,label=true,joy=false){
 const tall=1+Math.max(...cells.map(c=>c[1]));
 const colors=['','#ff827c','#ffae54','#ffdb5e','#95d85e','#6dc9ed','#b8a0f1'];
 const color=colors[n]||'#80dfc3',ink='#2c354f';
 const edge=new Set(cells.map(p=>p.join(',')));
 const has=(x,y)=>edge.has(x+','+y);
 const list=cells.slice().sort(([x,y],[a,b])=>b-y||x-a);
 const circle=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 ctx.save();ctx.translate(x,y);ctx.scale(u,u);ctx.lineJoin=ctx.lineCap='round';
 for(const [a,b] of cells){
   const l=has(a-1,b),r=has(a+1,b),up=has(a,b+1),down=has(a,b-1),yy=tall-b-1;
   ctx.fillStyle=color;ctx.fillRect(a,yy,1,1);
   ctx.fillStyle='#ffffff50';ctx.fillRect(a,yy,1,up?.018:.07);
   ctx.fillStyle='#33374c30';ctx.fillRect(a,yy+(down?.98:.91),1,down?.02:.09);
   if(r){ctx.fillStyle='#2d51632b';ctx.fillRect(a+.974,yy,.026,1)}
   ctx.beginPath();const x1=a+.025,y1=yy+.025,x2=a+.975,y2=yy+.975;
   if(!up){ctx.moveTo(x1,y1);ctx.lineTo(x2,y1)}
   if(!down){ctx.moveTo(x1,y2);ctx.lineTo(x2,y2)}
   if(!l){ctx.moveTo(x1,y1);ctx.lineTo(x1,y2)}
   if(!r){ctx.moveTo(x2,y1);ctx.lineTo(x2,y2)}
   ctx.strokeStyle=ink;ctx.lineWidth=.047;ctx.stroke()
 }
 const face=label&&n>1?list[1]:list[0];
 const X=face[0]+.5,Y=tall-face[1]-.49+(label&&n===1?.12:0);
 const tiny=label&&n===1;
 ctx.save();ctx.translate(X,Y);
 if(tiny)ctx.scale(.73,.73);
 for(const i of [-1,1]){
   circle(i*.27,.068,.065,'#df655caa');
   if(joy){
     ctx.beginPath();ctx.moveTo(i*.184-.066,-.075);ctx.quadraticCurveTo(i*.184,-.19,i*.184+.066,-.075);
     ctx.strokeStyle=ink;ctx.lineWidth=.053;ctx.stroke()
   }else{
     circle(i*.183,-.057,.083,ink);circle(i*.183+.016,-.082,.024,'white')
   }
 }
 ctx.beginPath();ctx.moveTo(-.09,.065);ctx.quadraticCurveTo(0,joy?.31:.183,.09,.065);
 ctx.lineWidth=.045;ctx.strokeStyle=ink;ctx.stroke();
 if(joy){ctx.fillStyle=ink;ctx.fill()}
 ctx.restore();
 if(label){
   const k=list[0],X=k[0]+(n>1?.5:.24),Y=tall-k[1]-(n>1?.5:.75),r=n>1?.32:.17;
   circle(X,Y,r,'#fff9e9');ctx.font='900 50px sans-serif';ctx.fillStyle=ink;ctx.textBaseline='middle';ctx.textAlign='center';
   ctx.translate(X,Y);ctx.scale(r*.029,r*.029);ctx.fillText(String(n),0,2)
 }
 ctx.restore()
}

// Each letter describes ONE physical piece. Multiple congruent pieces are
// independent. Generate turns only, never flip, stretch or cut a box piece.
TileTrace.pack=function(rows,level){
 const groups=new Map();
 rows.forEach((row,y)=>[...row].forEach((id,x)=>{
   if(id==='.')return;
   if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push([x,-y])
 }));
 return Array.from(groups.values(),(cells,slot)=>{
   const turns=[WORLD_CORE.normalize(cells)];
   for(let i=1;i<4;i++){
     const right=WORLD_CORE.normalize(turns[i-1].map(([x,y])=>[y,-x]));
     if(JSON.stringify(right)===JSON.stringify(turns[0]))break;
     turns.push(right)
   }
   // Introduce turns after the first two. Start with an obvious hook.
   const start=(level<2||!slot)?0:(level+slot*3)%turns.length;
   return {slot,n:cells.length,turns,cells:turns[start]}
 })
};
TileTrace.validBox=function(list,kit,pattern){
 const used=new Set(),covered=new Set();
 return Array.isArray(list)&&list.length<=kit.length&&list.every(b=>{
   if(!b||!Number.isInteger(b.slot)||used.has(b.slot)||!Number.isInteger(b.col)||!Number.isInteger(b.row))return false;
   const p=kit[b.slot];
   if(!p||p.n!==b.n||!Array.isArray(b.cells)||b.cells.length!==p.n||!p.turns.some(t=>JSON.stringify(t)===JSON.stringify(b.cells)))return false;
   used.add(b.slot);
   return b.cells.every(([x,y])=>{
     const k=(x+b.col)+','+(y+b.row);
     if(covered.has(k)||!pattern.has(k))return false;
     covered.add(k);return true
   })
 })
};
// Build only on a child's first request, never while dragging. The current
// board alone owns this small index. Congruent slots are interchangeable.
// A legal local fit is not sufficient: check the whole remaining outline.
TileTrace.lantern=function(kit,pattern){
 const points=Array.from(pattern,s=>s.split(',').map(Number)),index=new Map([...pattern].map((k,i)=>[k,i]));
 const at=(cells,col,row)=>cells.map(([x,y])=>index.get((col+x)+','+(row+y)));
 const key=ids=>ids.slice().sort((a,b)=>a-b).join(',');
 const options=points.map(()=>[]),amount=[],types=new Map();
 const kinds=kit.map(piece=>{
   const shapes=piece.turns.map(t=>JSON.stringify(t));
   const id=shapes.slice().sort()[0];
   if(types.has(id)){const type=types.get(id);amount[type]++;return type}
   const type=amount.length;types.set(id,type);amount.push(1);
   piece.turns.forEach((cells,i)=>{
     const [dx,dy]=cells[0];
     for(const [x,y] of points){
       const col=x-dx,row=y-dy,ids=at(cells,col,row);
       if(ids.includes(undefined))continue;
       const p={type,col,row,ids,key:key(ids),face:shapes[i]};
       for(const j of ids)options[j].push(p);
     }
   });
   return type
 });
 const used=new Uint8Array(points.length),stack=[];
 function fits(p){
   if(!amount[p.type])return false;
   for(const j of p.ids)if(used[j])return false;
   return true
 }
 function cover(){
   if(stack.length===kit.length)return stack.slice();
   let choices,least=Infinity;
   for(let i=0;i<used.length;i++){
     if(used[i])continue;
     let count=0;
     for(const p of options[i])if(fits(p)&&++count>=least)break;
     if(!count)return;
     if(count<least){choices=options[i];least=count;if(least===1)break}
   }
   for(const p of choices){
     if(!fits(p))continue;
     amount[p.type]--;stack.push(p);
     for(const j of p.ids)used[j]=1;
     const found=cover();
     for(const j of p.ids)used[j]=0;
     stack.pop();amount[p.type]++;
     if(found)return found
   }
 }
 // Lock existing placements first. Stop on the first completion, with
 // no materialisation of the other 279 divisions of the heart. Only
 // relax a lock when necessary. At equal cost prefer undoing recent work.
 function preserve(placed,i,relax){
   if(i===placed.length)return cover();
   const p=placed[i];
   if(placed.length-i>relax){
     stack.push(p);amount[p.type]--;
     for(const j of p.ids)used[j]=1;
     const answer=preserve(placed,i+1,relax);
     for(const j of p.ids)used[j]=0;
     stack.pop();amount[p.type]++;
     if(answer)return answer
   }
   if(relax)return preserve(placed,i+1,relax-1)
 }
 return function suggest(blocks,pick){
   if(blocks.length===kit.length)return;
   const taken=new Set(blocks.map(b=>b.slot));
   const placed=blocks.map(b=>{
     const ids=at(b.cells,b.col,b.row),k=key(ids);
     return options[ids[0]].find(p=>p.key===k)
   });
   const keep=new Set(placed.map(p=>p.key));
   let layout;
   for(let relax=0;relax<=placed.length&&!layout;relax++)layout=preserve(placed,0,relax);
   if(!layout)return;
   for(let i=blocks.length-1;i>=0;i--){
     if(!layout.includes(placed[i]))return {back:true,slot:blocks[i].slot};
   }
   // Prefer the child's own piece. Otherwise start with a pocket which
   // already faces the right way, and mark just one constrained square.
   const pending=layout.filter(p=>!keep.has(p.key));
   const free=kit.filter(p=>!taken.has(p.slot));
   const faces=kit.map(p=>JSON.stringify(p.cells));
   const aligned=(p,s)=>s.type===kinds[p.slot]&&s.face===faces[p.slot];
   const piece=free.find(p=>p.slot===pick)||free.find(p=>pending.some(s=>aligned(p,s)))||free[0];
   const place=pending.find(s=>aligned(piece,s))||pending.find(s=>s.type===kinds[piece.slot]);
   const cell=place.ids.reduce((a,b)=>options[a].length<=options[b].length?a:b);
   return {slot:piece.slot,cell:points[cell],col:place.col,row:place.row,face:place.face}
 }
};
// One steady light and the same silhouette on its pocket, no pulsing.
TileTrace.mark=function(ctx,hint,blocks,pal,U,ox,floorY){
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 const ink='#373465',gold='#ffca40';
 function ring(){
   ctx.setLineDash([]);ctx.lineWidth=6;ctx.strokeStyle='white';ctx.stroke();
   ctx.lineWidth=3.5;ctx.strokeStyle=ink;ctx.setLineDash([7,5]);ctx.stroke();ctx.setLineDash([])
 }
 function bulb(x,y,r,back){
   ctx.save();ctx.translate(x,y);ctx.scale(r/13,r/13);
   ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fillStyle=ink;ctx.fill();
   ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();
   if(back){
     ctx.beginPath();ctx.moveTo(-6,-2);ctx.lineTo(0,-2);ctx.bezierCurveTo(8,-2,8,7,-1,7);ctx.moveTo(-2,-6);ctx.lineTo(-6,-2);ctx.lineTo(-2,2);ctx.strokeStyle=gold;ctx.lineWidth=2.8;ctx.stroke()
   }else{
     ctx.beginPath();ctx.arc(0,-2.5,6,0,Math.PI*2);ctx.fillStyle=gold;ctx.fill();
     ctx.beginPath();ctx.moveTo(-3.4,5);ctx.lineTo(3.4,5);ctx.moveTo(-1.6,8);ctx.lineTo(1.6,8);ctx.stroke();
     ctx.beginPath();ctx.arc(-2,-4,1.5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill()
   }
   ctx.restore()
 }
 if(hint.back){
   const b=blocks.find(p=>p.slot===hint.slot);
   ctx.beginPath();
   for(const [x,y] of b.cells){
     const X=ox+(x+b.col+.5)*U,Y=floorY-(y+b.row+.5)*U;
     for(const [i,j] of [[0,1],[1,0],[0,-1],[-1,0]])if(!b.cells.some(([a,d])=>a===x+i&&d===y+j)){
       ctx.moveTo(X+(i-j)*U/2,Y-(j+i)*U/2);ctx.lineTo(X+(i+j)*U/2,Y-(j-i)*U/2)
     }
   }
   ring();
   const p=pal[hint.slot];
   ctx.beginPath();rr(ctx,p.x+3,p.y+3,p.w-6,p.h-6,16);ring();
   bulb(p.x+p.w/2,p.y+p.h/2,Math.min(24,p.h*.28),true)
 }else{
   const [x,y]=hint.cell,l=ox+x*U,t=floorY-(y+1)*U;
   ctx.fillStyle='#fff1aa';ctx.fillRect(l+2,t+2,U-4,U-4);
   ctx.beginPath();ctx.rect(l+3,t+3,U-6,U-6);ring();bulb(l+U/2,t+U/2,Math.min(29,U*.31));
   const p=pal[hint.slot];
   ctx.beginPath();rr(ctx,p.x+3,p.y+3,p.w-6,p.h-6,16);ring();
   bulb(p.x+p.w/2,p.y+9,Math.min(16,p.h*.17))
 }
 ctx.restore()
};
// The silhouette belongs to the stage, not to one partition of its area.
// Palette, small accents and a face distinguish the pictures at a glance.
TileTrace.stamp=function(i,mask){
 const palette=[
   ['#289eae','#ef8058'],['#257dce','#87c34b'],['#bd653d','#ef9b43'],['#176ea8','#e66a42'],
   ['#5571c5','#e8574f'],['#7962c4','#477fca'],['#e44b70','#ff7781'],['#158976','#77bc41'],['#288a9c','#df6c45'],
   ['#228dc5','#ec9134'],['#d94d56','#f3ba5e'],['#c472a0','#f69c9c'],['#d4851f','#ffbe44'],
   ['#29875e','#ed546a'],['#d58621','#f8bb32'],['#3a79c7','#ee7952'],['#d44d43','#f47b47'],
   ['#577bbb','#8f9edd'],['#268971','#7ac850']
 ][i];
 const eyes={7:[6,2],9:[1,2],11:[1,3],16:[3,3],17:[2,2],18:[8,1]}[i];
 const w=mask[0].length,h=mask.length;
 let out='<svg aria-hidden="true" viewBox="-1 -1 '+(w*10+2)+' '+(h*10+3)+'">';
 mask.forEach((row,y)=>[...row].forEach((v,x)=>{
   if(v!=='#')return;
   const tint=[x>0,x===2,y===0,y<3,y===0||y>3,y<2,y===0,y<2,y<3,x>=5,y>=3,y<2,y===0,y<4,y<4,y>4||x===4,y<2,x>=4&&y<=3,x===4||y===7][i];
   out+='<g transform="translate('+x*10+' '+y*10+')"><rect x=".2" y="1" width="9.6" height="9.8" rx="2.3" fill="#2e4a65"/><rect x=".2" y=".05" width="9.6" height="9" rx="2.3" fill="'+palette[Number(tint)]+'"/><path d="M2 1.7h5" stroke="white" opacity=".39" stroke-linecap="round"/>';
   if(eyes&&y===eyes[1]&&(x===eyes[0]||[11,16].includes(i)&&x===eyes[0]+2))out+='<circle cx="5" cy="4.6" r="3.4" fill="white"/><circle cx="5" cy="4.6" r="2.2" fill="#183750"/>';
   if(i===10&&y<3&&x%3===y)out+='<circle cx="5" cy="4.6" r="2.9" fill="white"/>';
   out+='</g>'
 }));
 return out+'</svg>'
};
TileTrace.library=function({shapes,stencils,mastered,boxed,plan,fixed,choose}){
 const {d,row,msg}=Fine.panel('かたちを えらぼう',true);
 d.classList.add('stencilBook164');row.classList.add('stencil-grid');
 let page=Number(plan>=9),box=fixed;
 const bar=document.createElement('div'),nav=document.createElement('div');
 bar.className='stencilWays';nav.className='stencilPages';row.before(bar,nav);
 const select=(i)=>{d.close();choose(i,box&&i>=0)};
 const ways=['じゆうに はめる','この ピースだけ'].map((name,k)=>{
   const b=Playroom.btn(bar,'',()=>{box=!!k;draw()});
   const art=k?'<path d="M5 6h13v12H5zM23 6h12v24H23zM5 23h13v7H5z" fill="#f7b556"/><path d="M4 33h32" stroke="currentColor" stroke-width="3"/>':'<path d="M5 8h13v13H5zM22 5h12v25H22z" fill="#f7b556"/><path d="M9 28c10-19 12 16 22 0s21 19 1 2S20 43 9 28z" fill="none" stroke="currentColor" stroke-width="3"/>';
   b.innerHTML='<svg viewBox="0 0 48 41" aria-hidden="true">'+art+'</svg><span><b>'+name+'</b><small>'+(k?'かたちと かずが きまってる':'すきな かたちで なんこでも')+'</small></span>';
   return b
 });
 const pages=['１〜９','10〜19'].map((n,k)=>Playroom.btn(nav,n,()=>{page=k;draw()}));
 const studio=Playroom.btn(nav,'✎ わくを はずす',()=>select(-1));studio.className='anyShape164';
 function draw(){
   ways.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===Number(box))));
   pages.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===page)));
   const completed=box?boxed:mastered;
   row.replaceChildren();
   for(let i=page?9:0;i<(page?shapes.length:9);i++){
     const [name,mask]=shapes[i],btn=Playroom.btn(row,'',()=>select(i));
     btn.dataset.stencil=i;
     const detail=box?new Set(stencils[i][1].join('').replaceAll('.','')).size+' ピース':mask.join('').replaceAll('.','').length+' マス';
     btn.innerHTML='<span class="stencilNo">'+(i+1)+'</span>'+TileTrace.stamp(i,mask)+'<strong>'+name+'</strong><small>'+detail+'</small>';
     if(i===plan&&fixed===box)btn.setAttribute('aria-current','true');
     if(completed.has(i))btn.insertAdjacentHTML('beforeend','<i aria-label="できた">✓</i>')
   }
   if(!page){
     const more=Playroom.btn(row,'',()=>{page=1;draw();pages[1].focus()});
     more.className='nextStencil164';more.innerHTML='<b>➜</b><strong>つぎの 10こ</strong>'
   }
   msg.textContent=(box?'この ピースだけ':'じゆうに はめる')+'　✓ '+completed.size+' / '+shapes.length+'　　つづきも あそべるよ'
 }
 draw();d.showModal()
};
