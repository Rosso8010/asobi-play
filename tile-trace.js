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
