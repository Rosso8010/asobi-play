/* Original cutaway capsule machine. One 460 × 560 coordinate system for
   the drum, gate, chute, crank, and two shells. Static layers are cached. */
const CapsuleArt=(()=>{
 'use strict';
 let settled167=null;
 const themes={
   japan:['#4edbc3','#14958c','#09585a','#ff956d','#df4940','#f8dbb5'],
   planet:['#98afff','#545ec8','#2b295e','#ffbb74','#e76844','#373673'],
   fossil:['#b4d874','#548950','#244f43','#ffbb65','#d96825','#fde5ae'],
   kanji:['#ff9877','#d44840','#842737','#8be3db','#18958a','#ffe2bc'],
   zodiac:['#efabdb','#ad5aa0','#613267','#ffc275','#ec604f','#ffdeb9']
 };
 const colors=['#ff665c','#34d9c0','#ffbd26','#7c9cff','#ff83b5','#b486ed','#9ed74e'];
 const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 function create(canvas,key){
   const [light,mid,dark,peach,red,sky]=themes[key],outline='#593739',ivory='#fff4ce';
   const scale=2,W=canvas.width=460*scale,H=canvas.height=560*scale;
   let ctx=canvas.getContext('2d');
   function finish(fill,line,w=2){
     if(fill){ctx.fillStyle=fill;ctx.fill()}
     if(line){ctx.strokeStyle=line;ctx.lineWidth=w;ctx.stroke()}
   }
   function rect(x,y,w,h,r,fill,line,border){
     ctx.beginPath();r=Math.min(r,w/2,h/2);
     ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
     ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();finish(fill,line,border);
   }
   function oval(x,y,a,b,fill,line,w){ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,tau);finish(fill,line,w)}
   function dot(x,y,r,fill,line,w){oval(x,y,r,r,fill,line,w)}
   function path(d,fill,line,w){
     const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p)}
     if(line){ctx.strokeStyle=line;ctx.lineWidth=w||2;ctx.stroke(p)}
   }
   function shade(g,stops){stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g}
   const vert=(y,h,...s)=>shade(ctx.createLinearGradient(0,y,0,y+h),s);
   const horiz=(x,w,...s)=>shade(ctx.createLinearGradient(x,0,x+w,0),s);
   const gleam=(x,y,r,...s)=>shade(ctx.createRadialGradient(x,y,0,x,y,r),s);
   const brass=(y,h)=>vert(y,h,'#ffe490','#fff7c6','#ffc854','#d88927','#a95825');
   function local(x,y,a,fn){ctx.save();ctx.translate(x,y);ctx.rotate(a);fn();ctx.restore()}
   function star(x,y,r,fill,line){
     local(x,y,0,()=>{ctx.beginPath();
       for(let i=0;i<10;i++){const t=tau*i/10,m=i%2?r*.57:r;ctx.lineTo(Math.sin(t)*m,-Math.cos(t)*m)}
       ctx.closePath();finish(fill,line,Math.max(1,r*.11))})
   }
   function screw(x,y){dot(x,y,5,brass(y-5,10),'#9c5c31',1.4);path('M'+(x-2)+' '+(y+2)+'l4 -4',null,'#946130',1.6)}
   function landscape(){
     rect(76,101,308,212,35,vert(103,186,sky,key==='planet'?'#7956a5':'#fff9d6'));
     ctx.save();ctx.clip();
     if(key==='japan'){
       dot(302,155,31,'#ff7964');
       path('M97 225 L209 131 Q223 127 241 131 L359 229Z','#68acd1');
       path('M158 174 L209 131 Q223 127 241 131 L292 173 L251 155 L243 165 L227 151 L209 165 L201 156 Z','#fffdf3');
       for(const [x,y] of [[115,157],[328,188]]){oval(x,y,53,8,'#fff8e3');oval(x+17,y-5,19,10,'#fff8e3')}
       path('M76 184 Q136 172 225 230 Q348 161 390 195V320H76Z','#5db5a8');
     }else if(key==='planet'){
       for(let i=0;i<27;i++)dot(95+i*127%275,119+i*37%104,i%3*.6+.9,ivory);
       local(234,167,-.28,()=>{dot(0,0,37,vert(-37,74,'#ffe896','#f6805b','#e36990'));
         path('M-36 -10 C-96 -9 -78 17 0 12 S91 -9 36 -11',null,'#ffefa5',7)});
     }else if(key==='fossil'){
       dot(310,147,24,'#ffbc49');
       path('M72 196 L146 133 L210 202 L265 151 L359 221 H70Z','#db9262');
       path('M141 219 C142 173 201 192 208 161 Q209 121 241 126 C283 128 279 158 262 163 Q245 168 232 157 Q247 188 287 208 L302 229Z','#5ea978','#356950',3);
       dot(244,140,4,dark);oval(262,155,6,3,'#ffad76');path('M253 148q6 5 12 0',null,dark,2.5);
     }else if(key==='kanji'){
       path('M126 140Q190 118 230 145Q290 118 334 140V205Q278 188 230 214Q177 188 126 205Z',ivory,'#b67a42',3);
       path('M230 145V208',null,'#c39f61',2);
       ctx.font='bold 43px sans-serif';ctx.fillStyle=red;ctx.fillText('文',158,181);ctx.fillStyle=dark;ctx.fillText('字',258,181);
     }else{
       ctx.translate(-81,-8);dot(252,162,56,'#fff0a9');
       for(const x of [215,250]){oval(x,148,13,32,'#fff9ee',dark);oval(x,149,6,21,'#ffaeaa')}
       oval(232,183,42,30,'#fff9ee',dark);for(const x of [216,248])dot(x,179,4,dark);
       path('M225 187q7 9 14 0',null,dark,3);
     }
     ctx.restore();
   }
   function body(){
     oval(230,530,195,23,gleam(230,530,196,'#59302470','#663c2522','#663c2500'));
     for(const x of [98,295])rect(x,508,67,30,10,dark,outline,3);
     rect(64,73,332,441,46,horiz(65,330,dark,mid,light,mid,dark),outline,5);
     rect(73,91,314,232,32,brass(105,213),outline,4);
     landscape();
     // Inside the outlet, behind the front lip.
     rect(54,296,352,230,41,vert(296,230,light,mid,mid,dark),outline,5);
     rect(67,324,326,179,30,vert(324,179,'#e9bc77',ivory,'#ffe4ab'),'#673c32',4);
     rect(82,353,137,129,34,brass(353,130),outline,3);
     rect(90,361,121,110,29,vert(363,110,'#241e35','#50324a','#996253'),outline,3);
     path('M108 443 H192 L206 471 H95 Z','#c78658');
     oval(150,456,53,9,'#613838');
     for(const x of [80,380]){screw(x,340);screw(x,485)}
     for(let i=0;i<5;i++)rect(258+i*22,473,12,9,4,'#9f6948');
     rect(49,499,362,23,11,vert(499,23,light,mid,dark),outline,4);
     rect(66,503,322,4,2,'#ffffff76');
   }
   function cover(){
     // Glass reflections and frame stay fixed relative to the cabinet.
     rect(77,101,306,211,31,horiz(78,305,'#ffffff9c','#fff0','#fff0','#fff3'),dark,4);
     path('M99 181 V143 Q99 124 123 124 H147',null,'#ffffffce',10);
     path('M100 199v14 M365 196V147',null,'#ffffffab',6);
     rect(46,291,368,39,18,vert(291,39,light,mid,dark),outline,4);
     rect(68,296,324,5,2,'#ffffff8f');
     for(let i=0;i<13;i++)dot(73+i*26,313,5,ivory,'#b47e35',1.7);
     // Scalloped enamel canopy.
     path('M55 91 Q64 37 117 36 H343 Q397 36 405 91Z',vert(36,56,light,mid,dark),outline,4);
     for(let i=0;i<9;i++){
       const x=58+i*38,fill=i%2?vert(80,38,'#fffbde','#ffe8ac'):vert(80,38,peach,red);
       path('M'+x+' 80h38v18a19 19 0 0 1 -38 0Z',fill,outline,2.5);
       path('M'+(x+5)+' 95q0 11 10 13',null,'#ffffff7e',3);
     }
     rect(46,65,368,22,11,brass(65,22),outline,4);
     for(const x of [68,392])screw(x,76);
     dot(230,64,55,brass(9,110),outline,4);
     dot(230,64,46,vert(18,90,dark,mid),outline,2);
     star(230,66,39,'#ffc145','#fff3b2');
     for(const x of [217,243]){oval(x,63,3.8,5,'#3d2d36');oval(x+(x<230?-6:6),71,5,3,'#ff8b64')}
     path('M225 69q5 7 10 0',null,'#422c34',3);
     rect(82,456,137,25,11,brass(456,25),outline,3);
     // The crank pointer and the bezel are separate parts.
     dot(307,410,64,brass(346,128),outline,4);dot(307,410,55,dark,outline,2);
     for(let j=0;j<18;j++)local(307,410,tau*j/18,()=>rect(-2,-53,4,8,2,ivory));
     // An enamel direction arrow is part of the fixed plate.
      path('M255 373A65 65 0 0 1 353 366',null,outline,12);
      path('M255 373A65 65 0 0 1 353 366',null,'#fffbdd',6);
      path('M341 374l23 6 -4 -24Z','#fffbdd',outline,3);
   }
   function knob(angle){
     const a=angle-Math.PI*.17;
     dot(307,412,44,vert(368,88,peach,red,'#982e29'),outline,3);
     local(307,410,a,()=>{
       rect(-49,-11,98,35,16,'#5c223a75');
       rect(-50,-19,100,35,16,vert(-19,35,'#ffeca4',peach,red),'#772f2c',3);
       rect(-37,-13,74,5,2,'#fff3d3ba');
       dot(0,0,13,brass(-13,26),outline,2);star(0,0,8,outline);
     });
   }
   function layer(fn,w=W,h=H){
     const c=document.createElement('canvas');c.width=w;c.height=h;const prev=ctx;
     ctx=c.getContext('2d');ctx.scale(scale,scale);ctx.lineJoin=ctx.lineCap='round';fn();ctx=prev;return c;
   }
   let base=layer(body),glass=layer(cover);
   function shell(i,upper){
     return layer(()=>{
       ctx.translate(24,24);
       ctx.beginPath();ctx.arc(0,0,21,upper?Math.PI:0,upper?tau:Math.PI);
       ctx.closePath();finish(upper?vert(-21,21,'#fff9db',colors[i],colors[i]):vert(0,21,'#fffbf0','#ffeed3','#bba6aa'),outline,1.7);
       ctx.save();ctx.clip();dot(0,0,21,gleam(-6,-8,28,'#ffffff25','#fff0','#59234b67'));ctx.restore();
       rect(-15,upper?-2:0,30,2,1,upper?'#fff6ba':'#946054');
     },96,96);
   }
   const pieces=colors.map((_,i)=>[shell(i,true),shell(i,false)]);
   function ball(p,x=p.x,y=p.y,zoom=1,opening=0){
     local(x,y,p.a,()=>{
       ctx.scale(zoom,zoom);
       for(let j=0;j<2;j++){
         const sign=j?1:-1;
         local(sign*opening*10,sign*opening*(j?5:19),sign*opening*.36,()=>{
           ctx.drawImage(pieces[p.color][j],-24,-24,48,48);
         });
       }
     });
     if(!opening)oval(x-7*zoom,y-11*zoom,5*zoom,3.7*zoom,'#ffffffce');
   }
   const balls=[];
   const startColor=Math.floor(Math.random()*colors.length);
   for(let i=0;i<16;i++)balls.push({x:117+45*(i%6)+(i>=12?43:0),y:266-Math.floor(i/6)*44,
     vx:0,vy:0,color:(i*3+Math.floor(i/6)+startColor)%7,a:i*2.63});
   const dt=1/120;
   let prize=null,gateX=0,gateY=0,startAngle=0,frame=0,step=0,phase='idle';
   const active=()=>!PREF.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
   function advance(moving){
     for(const p of balls){
       p.vy+=1120*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
       p.a+=p.vx*dt/21;p.vx*=.991;
     }
     for(let iter=0;iter<4;iter++){
       for(let i=0;i<balls.length;i++){
         const a=balls[i];
         for(let j=i+1;j<balls.length;j++){
           const b=balls[j],dx=b.x-a.x,dy=b.y-a.y,ds=dx*dx+dy*dy;
           if(ds>=1849||ds===0)continue;
           const distance=Math.sqrt(ds),nx=dx/distance,ny=dy/distance,correction=(43-distance)*.5;
           a.x-=nx*correction;a.y-=ny*correction;b.x+=nx*correction;b.y+=ny*correction;
           const impulse=Math.min(0,(b.vx-a.vx)*nx+(b.vy-a.vy)*ny)*.73;
           a.vx+=nx*impulse;a.vy+=ny*impulse;b.vx-=nx*impulse;b.vy-=ny*impulse;
         }
         if(a.x<102||a.x>358){a.x=Math.max(102,Math.min(358,a.x));a.vx*=-.63}
         if(a.y<138){a.y=138;a.vy=Math.abs(a.vy)*.48}
         if(a.y>271){a.y=271;a.vy=-Math.abs(a.vy)*.32;a.vx*=.96}
       }
     }
     if(!moving)return;
     // Three nudges from the paddle near the floor of the hopper.
     if([12,48,83].includes(step)){
       const origin=step===48?299:160;
       for(const b of balls)if(b.y>218&&Math.abs(b.x-origin)<79){
         b.vx+=(230-b.x)*2.7;b.vy=-340-80*Math.cos(b.x);
       }
     }
     if(step===140){
       const distance=p=>(p.x-150)**2+(p.y-280)**2;
       prize=balls.reduce((a,b)=>distance(a)<distance(b)?a:b);
       balls.splice(balls.indexOf(prize),1);
       gateX=prize.x;gateY=prize.y;startAngle=Math.atan2(Math.sin(prize.a),Math.cos(prize.a));
     }
   }
   // Only the colours vary between fills. Keep the exact settled physics, never a canvas.
   if(!settled167){
     for(let k=0;k<90;k++)advance(false);
     settled167=balls.map(({x,y,a,vx,vy})=>({x,y,a,vx,vy}))
   }else balls.forEach((p,i)=>Object.assign(p,settled167[i]));
   // Repaint just the drive plate and its two indicators while the finger moves.
   // The pile of capsules stays put until a turn actually commits.
   let held=0,pending=0;
   function restore(x,y,w,h){
     ctx.clearRect(x,y,w,h);
     for(const art of [base,glass])ctx.drawImage(art,x*scale,y*scale,w*scale,h*scale,x,y,w,h)
   }
   function crank(amount){
     if(phase!=='idle'||amount===held)return;
     held=amount;
     const paint=()=>{
       pending=0;if(phase!=='idle')return;
       ctx.setTransform(scale,0,0,scale,0,0);
       restore(236,333,142,159);knob(held*Math.PI*.5);
       restore(189,23,109,82);
       const done=Math.abs(held)>=1;
       const n=Math.floor(Math.abs(held)*5+.0001);
       // Keep the turn progress visible above the child's finger.
       restore(61,301,337,24);
       const reach=[-1,0,1,3,4,6][n];
       for(let i=-reach;i<=reach;i++){
         const x=229+i*26;
         if(done||i===0)star(x,313,10,'#ffd348','#432e3e');
         else dot(x,313,7.5,'#ffd348','#63361f',1.6)
       }
       for(let i=0;i<5;i++){
         const lit=i<n;
         rect(258+i*22,473,12,9,4,lit?(done?'#018b73':'#ffd735'):'#9f6948',lit?'#603835':null,1);
       }
       star(230,66,39,'#ffc145','#fff3b2');
       for(const x of [217,243]){
          if(done)path('M'+(x-5)+' 65q5 -10 10 0',null,'#3d2d36',3.8);
          else oval(x+held*1.6,64+Math.abs(held),3.8,5,'#3d2d36');
          oval(x+(x<230?-6:6),71,5,3,'#ff8b64')
       }
       if(done){
         path('M223 69h14q-7 15 -14 0','#783737','#422c34',2);
         path('M265 60l8 8 16 -20',null,'#214f46',11);
         path('M265 60l8 8 16 -20',null,'#fcffec',6)
       }else path('M225 69q5 7 10 0',null,'#422c34',3);
     };
     if(!amount){
       if(pending)cancelAnimationFrame(pending);
       // Commit the exact same raster as first entry, including the rim edges.
       pending=0;draw()
     }else if(!pending)pending=requestAnimationFrame(paint)
   }
   function draw(t=0,opening=0,origin=0){
     ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,460,560);ctx.drawImage(base,0,0,460,560);
     for(const p of balls)ball(p);
     if(prize&&!opening){
       const travel=clamp((t-140*dt)/.53),bounce=clamp((t-1.70)/.29);
       const y=gateY+(420-gateY)*travel*travel-18*Math.sin(Math.PI*bounce)*(1-bounce);
       const zoom=1+.66*ease((travel-.72)/.28);
       prize.a=startAngle*(1-ease(travel));
       if(y<316||y>330){
         ctx.save();
         if(y<316)rect(76,105,308,208,24);else rect(90,361,121,110,27);
         ctx.clip();
         ball(prize,gateX+(150-gateX)*ease(travel),y,zoom);
         ctx.restore();
       }
     }
     ctx.drawImage(glass,0,0,460,560);
     knob(origin+(origin<0?-tau-origin:tau-origin)*ease(t/1.24));
     if(prize&&opening>0){
       const u=ease(opening/.58),x=150+80*u,y=420-119*u;
       ctx.save();ctx.globalCompositeOperation='source-atop';
       ctx.fillStyle='rgba(28,16,44,'+(.46*u)+')';ctx.fillRect(0,0,460,560);ctx.restore();
       dot(x,y,134*u,gleam(x,y,Math.max(1,134*u),'#fffbe0','#ffdc7093','#fff0'));
       ball(prize,x,y,1.66+u,ease((opening-.53)/.47));
       star(x,y,24*ease((opening-.56)/.4),'#ffcf33','#ffffcb');
     }
   }
   function animate(state,duration,paint,done){
     cancelAnimationFrame(frame);phase=state;
     const begin=performance.now();
     function tick(now){
       if(!canvas.isConnected)return;
       const fraction=active()?clamp((now-begin)/duration):1;
       paint(fraction);
       if(fraction<1)frame=requestAnimationFrame(tick);
       else{frame=0;done()}
     }
     tick(begin);
   }
   draw();
   return {
     crank,
     roll(done,direction=0){
       if(phase!=='idle')return;
       if(pending)cancelAnimationFrame(pending);
       pending=0;
       const origin=direction*Math.PI*.5;
       animate('roll',direction?1650:2050,f=>{
         const goal=Math.floor(246*f);
         while(step<goal){step++;advance(true)}
         draw(2.05*f,0,origin);
       },()=>{phase='ready';done()});
     },
     open(done){
       if(phase!=='ready')return;
       animate('open',860,f=>{draw(2.05,clamp(f*1.28))},done);
     },
     stop(){
       if(phase==='stopped')return;
       cancelAnimationFrame(frame);cancelAnimationFrame(pending);phase='stopped';
       // No further frame can use this machine. Drop the display and both 2×
       // sheets even while the tab's button handlers are being unwound.
       for(const buffer of [canvas,base,glass,...pieces.flat()]){
         buffer.width=buffer.height=0;
       }
       pieces.length=0;base=glass=ctx=null;
     }
   };
 }
 return {create,themes};
})();