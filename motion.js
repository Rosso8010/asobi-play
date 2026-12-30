/* Moving parts for the playroom. All geometry is in logical pixels. */
const PlayMotion=(()=>{
 'use strict';
 const tau=Math.PI*2,pi=Math.PI,clamp=v=>Math.max(0,Math.min(1,v));
 const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
 const still=()=>PREF.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ink='#442c47',cream='#fff8db';
 const paths=new Map();
 function art(c){
   const shade=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
   const v=(y,h,...colors)=>shade(c.createLinearGradient(0,y,0,y+h),colors);
   const h=(x,w,...colors)=>shade(c.createLinearGradient(x,0,x+w,0),colors);
   const glow=(x,y,r,...colors)=>shade(c.createRadialGradient(x,y,0,x,y,r),colors);
   function finish(fill,line,w=2,p){
     if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
     if(line){c.lineWidth=w;c.strokeStyle=line;p?c.stroke(p):c.stroke()}
   }
   function path(d,fill,line,w){
     let p=paths.get(d);if(!p){p=new Path2D(d);if(paths.size<210)paths.set(d,p)}
     finish(fill,line,w,p);
   }
   function oval(x,y,rx,ry,fill,line,w){
     c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),0,0,tau);finish(fill,line,w)
   }
   function rect(x,y,w,t,r,fill,line,b){
     r=Math.min(w/2,t/2,r);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+t,r);
     c.arcTo(x+w,y+t,x,y+t,r);c.arcTo(x,y+t,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();finish(fill,line,b)
   }
   function line(x,y,a,b,color,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);finish(null,color,w)}
   function at(x,y,angle,fn,sx=1,sy=sx){
     c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore()
   }
   function shine(x,y,size,color='#fff5a1',angle=0){
     if(size>0)at(x,y,angle,()=>path('M0 -1Q.1 -.1 .79 0Q.1 .1 0 1Q-.1 .1 -.79 0Q-.1 -.1 0 -1',color),size)
   }
   function eye(x,y,r,blink=0,happy=false){
     if(blink>.82||happy)at(x,y,0,()=>path('M-1 .2Q0 -1.1 1 .2',null,ink,.55),r);
     else{oval(x,y,r,r*1.13*(1-blink),ink);oval(x-r*.3,y-r*.45,r*.32,r*.32*(1-blink),'#fff')}
   }
   return {c,v,h,glow,path,oval,rect,line,at,shine,eye}
 }
 function board(canvas,w,h,density=2,keepBuffer=false){
   // Repeated bridge attempts have a constant backing size and draw an entire frame.
   if(!keepBuffer||canvas.width!==w*density||canvas.height!==h*density){
     canvas.width=w*density;canvas.height=h*density;
   }
   const c=canvas.getContext('2d');c.setTransform(density,0,0,density,0,0);c.lineJoin='round';c.lineCap='round';
   return art(c)
 }
 // Finite shots never run in the background or hold up scores.
 function play(node,duration,draw,end=()=>{},quiet=still()){
   const start=performance.now();let id;
   function tick(now){
     if(!node.isConnected)return;
     const t=quiet?duration:Math.min(duration,Math.max(0,now-start));
     draw(t);
     if(t<duration)id=requestAnimationFrame(tick);
     else end()
   }
   tick(start);return ()=>cancelAnimationFrame(id)
 }
 function chest(scene,scarf,reveal,calm){
   const canvas=scene.querySelector('canvas'),hero=scene.querySelector('.actor'),gift=scene.querySelector('.find-prize');
   const {c,at,v,h,glow,rect,path,line,oval,shine,eye}=board(canvas,608,352);
   const wood='#713922',gold=(y,t)=>v(y,t,'#fffac0','#ffdb6a','#ea8821','#ffd171'),edge='#8d491c';
   function stud(x,y){oval(x,y,3,3,'#b76519',edge,1);oval(x-1,y-1,1.7,1.5,cream)}
   function draw(t){
     c.clearRect(0,0,608,352);
     const lock=ease((t-315)/300),lid=ease((t-575)/525),rise=ease((t-1030)/770);
     const take=ease((t-1840)/630),hop=Math.sin(pi*clamp((t-1660)/600)),smile=t>1430;
     const near=ease(t/440),bx=360,by=226+take*42,scale=1-.39*take;
     const bob=(1-take)*Math.sin(pi*lid)*3;
     const sx=106+75*near+40*take,sy=239-9*near-47*hop-32*take;
     oval(sx,301,62-15*hop,12,'#2b163c55');
     if(hero){
       hero.style.left=sx/6.08+'%';hero.style.top=sy/3.52+'%';
     }else at(sx,sy,near*.18-smile*.27+hop*.14,()=>{
       const yellow=v(-80,152,'#fff6a7','#ffda43','#ffae26','#ff8b29');
       for(const i of [-1,1])oval(32*i,51+hop*i*8,15,10,'#fa8e24',wood,3);
       path('M-10 -67 Q0 -85 10 -67 L30 -35 L68 -29 Q91 -24 73 -6 L46 20 L52 58 Q55 77 35 68 L0 51 L-35 68 Q-55 77 -52 58 L-46 20 L-73 -6 Q-91 -24 -68 -29 L-30 -35Z',yellow,cream,6);
       path('M-55 -22L-26 -27L-7 -58',null,'#fff3a4',5);
       if(scarf){
         path('M-41 28Q-6 54 39 28L40 39Q-2 63 -43 39Z',scarf,cream,2);
         path('M-30 40L-63 58L-54 46L-66 39Z',scarf,cream,2)
       }
       for(const i of [-1,1]){
         oval(i*31+5,9,9,5,'#ff906c');
         eye(i*19+(smile?1:8),-6,6.6,0,smile);
         at(i*54+(i>0?take*11:0),18-(i>0?take*22:0),smile?i*.64:-i*.28,()=>oval(0,smile?-12:2,10,15,'#ffcf3b',cream,2))
       }
       if(smile){path('M-10 8Q0 10 10 8 Q2 34 -10 8',ink,ink);oval(0,15,5,2.6,'#ff7f80')}
       else oval(7,9,4,5,ink);
     },.92+.16*take);
     at(bx,by+bob,0,()=>{
       oval(0,89,151,19,'#29123766');
       // Tilt the lid about its rear hinge. The lining appears as the rim turns.
       rect(-116,-25,232,59,19,'#743520',wood,5);
       rect(-108,-20,216,48,16,v(-20,48,'#3a1c3b','#9a4727','#ffee92'),gold(-20,48),4);
       const top=-55-lid*57;
       rect(-117,top,234,62+lid*37,27,gold(top,86),wood,5);
       rect(-106,top+9,212,46+lid*35,20,v(top,80,'#1ca59a','#146276','#102947'),edge,3);
       if(lid>.08){
         c.save();c.globalAlpha=lid;
         rect(-96,top+16,192,32+lid*32,13,v(top+10,60,'#462748','#ac4d37','#e58831'),edge,3);
         for(let i=-3;i<=3;i++)line(i*25-6,top+28,i*25+6,top+53,'#843a3488',2);
         c.restore()
       }
       for(const i of [-1,1]){
         rect(i*80-10,top+3,20,55+32*lid,6,h(i*80-10,20,'#ffcc45','#fff6ac','#d3821b'),edge,2);
         stud(i*80,top+12)
       }
       rect(-121,-3-lid*18,242,14,6,gold(-22,32),wood,3);
       if(lid)oval(0,-15,104,15,glow(0,-15,108,'#fff','#ffe46d','#e1771b'),edge,2);
       rect(-116,3,232,79,12,v(3,79,'#199b99','#135572','#173649'),wood,5);
       for(let j=0;j<3;j++)line(-103,20+j*21,103,20+j*21,'#0c3b53',2);
       for(const i of [-1,1]){
         rect(i*84-10,4,20,75,4,h(i*84-10,20,'#ee8f27','#ffe583','#ffad29'),edge,2);
         for(const y of [20,62])stud(i*84,y);
         at(i*52,42,0,()=>shine(0,0,12,'#ffe085'))
       }
       for(const y of [2,72])rect(-119,y,238,13,5,gold(y,13),edge,3);
       at(0,1,-.28*lock,()=>{
         rect(-24,-7-19*lock,48,46,10,gold(-10,52),wood,3);
         oval(0,16-10*lock,8,8,ink);path('M-2 17L-5 29H5L2 17Z',ink)
       });
     },scale);
     if(t>=1000){
       reveal();
       const gx=bx+24*take,gy=224-119*rise+25*take-8*Math.sin(pi*rise);
       const radius=51+41*rise+13*take;
       oval(gx,gy,154,154,glow(gx,gy,155,'#ffed7fdf','#ffe36672','#fff00000'));
       for(let j=0;j<15;j++){
         const angle=j*2.4,spread=radius+18+31*Math.sin(t*.003+j);
         shine(gx+Math.cos(angle)*spread,gy+Math.sin(angle)*spread,4+7*(1+Math.sin(j+t*.009))*.5,j%2?'#fffedc':'#ffce46',angle*.5);
       }
       gift.style.cssText='left:'+gx/6.08+'%;top:'+gy/3.52+'%;width:'+radius/3.04+'%;clip-path:inset(0 0 '+(1-rise)*53+'% 0);opacity:'+clamp((t-1000)/95);
     }
   }
   return play(canvas,2660,draw,()=>scene.classList.add('landed'),calm)
 }

 // A half-built span uses six real boards and a capped end.
 function bridge(canvas,player,count,cross,demo,quiet,arrived,extend=false){
   // The river uses only x=80..944, y=96..320 of the 1000x400 scene, including
   // the shadow and final glints. Keep 1.5 pixels per world unit and translate
   // by whole device pixels. The matching viewport is .timber in spark.css.
   const {c,at,v,h,line,rect,oval,shine,path}=board(canvas,864,224,1.5,true);
   c.translate(-80,-96);
   let waiting=false;
   const wait=demo?630:0,n=count*6,wood='#663724',rope='#804121';
   const length=568,dx=length/12,edge=216;
   function draw(now){
     const t=now-wait+(extend?246:0);
     if(t<0&&waiting)return;
     waiting=t<0;
     c.clearRect(80,96,864,224);
     const u=clamp((t-805)/1160),x=150+680*u;
     const hop=Math.abs(Math.sin(u*6*pi)),touch=(1-hop)**2;
     if(cross){
       player.style.left=x/10+'%';player.style.top=46-hop*8.5+'%';
     }
     if(t<0)return;
     const built=clamp((t-60)/(n*41+140)),last=edge+n*dx;
     if(cross)oval(x,239,36-hop*12,7,'#30182350');
     for(let j=0;j<2;j++){
       const center=j?last:edge;
       if(j&&n===6)continue;
       at(center,251,(j?-1:1)*ease(t/270)*pi,()=>{
         for(let i=0;i<8;i++)at(0,0,i*pi/4,()=>rect(-5,-28,10,13,2,'#d3883c',wood,2));
         oval(0,0,22,22,'#a95931',wood,3);oval(0,0,15,15,'#f8c754',wood,3);
         for(let i=0;i<4;i++)at(0,0,i*pi/2,()=>oval(0,-10,3,3,wood));
         oval(0,0,5,5,cream,wood,2)
       })
     }
     let previous;
     for(let i=0;i<=n;i++){
       const p=extend&&i<=6?1:ease((t-i*41)/173),a=edge+i*dx;
       if(!p||i%2)continue;
       const b=203+(1-p)*38;
       if(previous){
         c.beginPath();c.moveTo(previous.x,previous.y);
         c.quadraticCurveTo(a-dx,b+15+(1-built)*26,a,b);
         for(const [col,w] of [[wood,7],['#ffd27f',4]]){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
       }
       rect(a-7,b-9,14,244-b+10,5,h(a-7,14,'#87401e','#ffbb61','#99411b'),wood,2);
       oval(a,b-7,8,4,'#ffdc88',wood,2);
       for(const dy of [0,5])line(a-8,b+dy,a+8,b+dy,'#ffd272',3);
       previous={x:a,y:b}
     }
     for(let i=0;i<n;i++){
       const p=extend&&i<6?1:ease((t-45-i*41)/180),center=edge+(i+.5)*dx;
       if(!p)continue;
       const pressure=cross?Math.max(0,1-Math.abs(center-x)/56)*touch:0;
       const y=237+pressure*7+(1-p)*48-7*Math.sin(p*pi);
       at(center,y,(1-p)*-.7,()=>{
         rect(-dx/2,-2,dx,22,4,v(0,20,'#cc7330','#763417'),wood,2);
         rect(-dx/2,-12,dx,20,4,v(-12,20,'#ffdf91',i%2?'#eda043':'#f1a953','#b95b23'),wood,2);
         line(-18,-7,17,-7,'#fff0a6',2);line(-10,1,14,-2,'#ad521c99',1.7);
         for(const a of [-17,17])oval(a,1,2.3,2.3,'#62402e')
       },.7+p*.3,p);
       if(p<1)for(let j=0;j<3;j++)oval(center+(j-1)*24,285+10*Math.sin(j+i),p*(10+j*4),3,'#f0ffffa0')
     }
     if(built===1&&n===6){
       rect(last-14,220,24,39,6,v(220,39,'#fff1aa','#eaa11b'),wood,3);
       oval(last-2,237,6,6,rope);shine(last,206,13,'#fff78d')
     }
     if(cross&&u>.89)for(let j=0;j<4;j++)shine(770+43*j,125+18*(j%2),10,'#ffe569',j);
   }
   const duration=cross?(extend?1719:1965):wait+45+n*41+180;
   return play(canvas,duration,draw,arrived,quiet)
 }
 // The front axle and finish line use the same world coordinates as the hit test.
 function car(ctx,w,height,x,drag,finishTime,quiet){
   const {at,rect,oval,path,line,v,h,eye,shine}=art(ctx);
   const y=height*.56,goal=w*.79,s=Math.min(1.22,w/508,height/255);
   const finish=finishTime!=null,phase=finish&&!quiet?Math.sin(Math.min(1,finishTime/750)*3*pi):0;
   ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
   rect(w*.075,y+30*s,w*.85,48*s,19,'#37506b','#fffde1',5);
   for(let k=.115;k<.89;k+=.055)line(k*w,y+57*s,(k+.026)*w,y+57*s,'#ffedaa',4);
   at(goal,y+30*s,0,()=>{
     for(let i=0;i<2;i++)for(let j=0;j<6;j++)rect(i*8-8,j*8,8,8,0,(i+j)%2?'#fffce9':'#28354b');
     at(0,0,.13+phase*.28,()=>{
       line(0,0,0,-144,'#554044',8);line(0,0,0,-144,'#ffeab0',4);
       oval(0,-146,7,7,'#ffc235','#72442c');
       for(let i=0;i<5;i++){
         const offset=j=>Math.sin(j*1.3+phase)*5;
         for(let j=0;j<4;j++){
           const a=-139+12*j+offset(i),b=-139+12*j+offset(i+1);
           ctx.beginPath();ctx.moveTo(14*i,a);ctx.lineTo(14*i+14,b);ctx.lineTo(14*i+14,b+12);ctx.lineTo(14*i,a+12);ctx.closePath();
           ctx.fillStyle=(i+j)%2?'#273447':'#fffdeb';ctx.fill();
         }
       }
     });
     if(finish)for(let i=0;i<7;i++)shine(-69+i*22,-101-30*Math.sin(i+phase),9,'#ffd232')
   },s);
   if(!finish&&x<goal-156*s){
     for(let a=x+94*s;a<goal-24*s;a+=40*s)at(a,y,0,()=>path('M-7 -9L4 0L-7 9',null,'#277176',5),s)
   }
   at(x,y,0,()=>{
     oval(0,31,76,7,'#20203866');
     const red=v(-57,74,'#ffdfaa','#ff6657','#e33438','#a81c43');
     path('M-66 -5Q-66 -24 -50 -25L-39 -48Q-33 -60 -12 -60H6Q21 -60 30 -47L46 -26Q69 -21 70 -3V8Q70 19 48 19H-54Q-70 18 -66 -5Z',red,'#78303d',3);
     const glass=v(-52,27,'#e3fbff','#7cd4eb','#3896c4');
     path('M-43 -26L-34 -46Q-31 -53 -13 -53H-9V-26ZM-1 -53H8Q17 -53 22 -46L36 -26H-1Z',glass,'#6e343c',2.7);
     line(-32,-32,-21,-46,'#ffffffbd',4);line(8,-34,16,-44,'#ffffffbf',4);
     line(-58,-16,52,-16,'#ffd3b2',3);line(-60,6,64,6,'#ffce41',6);
     rect(52,-16,16,14,6,cream,'#933e32');rect(55,6,19,9,4,'#c9dae0',ink);
     rect(-69,-14,9,13,3,'#ffb13a','#b43535');rect(-71,6,16,8,3,'#dceef1',ink);
     path('M0 -18L5 -9L15 -8L8 0L9 10L0 5L-10 10L-8 0L-15 -8L-5 -9Z','#ffd133','#fff6cb');
     for(const a of [-41,41]){
       at(a,14,(x-w*.21)/(s*17),()=>{
         oval(0,0,17,17,'#30374c','#1c2530',3);oval(0,0,11,11,'#b8dbe6','#fcfcfb',2);
         for(let j=0;j<5;j++)at(0,0,j*tau/5,()=>line(0,4,0,9,'#425872',3));
         oval(0,0,4,4,'#ffbc2c',ink,1.5)
       })
     }
     if(drag&&!quiet)for(let i=0;i<3;i++)line(-77-i*6,-6+11*i,-87-i*10,-6+11*i,'#fff9de',4)
   },s);
   ctx.restore()
 }
 // Audio time controls articulation. This takes no pitch or answer information.
 function owl(canvas){
   if(!canvas)return null;
   const {c,path,rect,at,oval,line,shine,glow,v,h,eye}=board(canvas,240,240);
   const plum='#542d73',lilac=v(55,155,'#c6a3ec','#9763c8','#67369a');
   let cancel=()=>{};
   function draw(pulse=0,tilt=0,happy=false,blink=0){
     c.clearRect(0,0,240,240);
     oval(120,218,70,9,'#251e5266');
     at(120,110,0,()=>{
       for(const j of [-1,1]){
         at(30*j,100,0,()=>{
           for(let i=-1;i<=1;i++)oval(i*8,1-Math.abs(i)*2,6,8,v(-6,14,'#ffe784','#ff962d'),'#ae5632',1.5)
         });
       }
       oval(0,37,69,64,lilac,plum,3);
       oval(0,53,54,42,v(25,70,'#f1d3ff','#f5ddf4','#d494cc'));
       for(let i=0;i<3;i++)for(let j=-1;j<=1;j++)at(j*22+(i%2?7:0),46+i*15,0,()=>path('M-6 -2 Q0 7 6 -2',null,'#bf81bd',3));
       for(const j of [-1,1])at(52*j,25,-j*(.32+.78*pulse+(happy?.76:0)),()=>{
         path('M-15 8C-17 48 3 70 8 58Q16 60 17 42Q30 24 16 3Q2 -17 -15 8',v(-5,66,'#c998f3','#905ac7','#633689'),plum,2.6);
         path('M-4 26Q-2 42 6 50M6 22Q8 35 14 38',null,'#dbb3f3',3)
       },j,1);
       at(0,-4-pulse*3,tilt,()=>{
         path('M-78 -12 Q-72 -91 0 -91Q72 -91 78 -12',null,'#40215d',16);
         path('M-78 -12 Q-72 -91 0 -91Q72 -91 78 -12',null,'#8eeadc',9);
         path('M-68 -26Q-75 -48 -70 -78Q-68 -86 -37 -62Q0 -76 37 -62Q68 -86 70 -78Q75 -48 68 -26C92 82 -92 82 -68 -26Z',glow(-12,-56,121,'#e0c2fb','#b67fdb','#6a3a9b'),plum,3);
         for(const j of [-1,1])at(0,0,0,()=>{
           path('M46 -57 L64 -70 L63 -41Z','#ffaccb');
           oval(76,-6,16,30,h(60,33,'#4ba7b7','#abfff0','#46a8ab'),plum,3);
           rect(81,-24,11,35,5,'#ffe28e',plum,2);
           oval(30,-3,36,41,v(-44,82,'#fffff8','#fff8e3','#ffdbcf'));
           if(!happy&&blink<.8)oval(30,-5,15,16*(1-blink),'#95572e');
           eye(30,-5,12.7,blink,happy);
           oval(46,16,10,5,'#ff99ab');
           path('M10 -52Q17 -43 21 -50M30 -57Q35 -48 40 -53',null,'#efceff',3)
         },j,1);
         oval(0,10+pulse*6,8,5+pulse*6,ink);
         at(0,10,0,()=>{
           path('M-9 0L0 11L9 0Z','#ff9d24','#bc5830',1.4)
         },1,1-pulse*.58);
         at(0,10+pulse*12,0,()=>path('M-8 0Q0 14 8 0Z','#ffb131','#9c422d',1.5));
         if(pulse>.45)oval(0,9+pulse*8,4,2,'#ff8a7c');
         path('M-11 9Q0 -5 11 9L0 13Z','#ffcf48','#b96725',1.5);
       });
       if(pulse>.01||happy){
         for(const j of [-1,1])shine(95*j,-54-pulse*14,6+pulse*6,'#fff5a5');
         if(happy)shine(66,-86,9,'#ffbedd')
       }
     })
   }
   function rest(){cancel();draw()}
   rest();
   return {rest,
     sing(audio,start,beat,count){
       cancel();if(still()){draw(.22);return}
       const duration=(start-audio.currentTime+(count-1)*beat+.52)*1000;
       cancel=play(canvas,Math.max(1,duration),()=>{
         const elapsed=audio.currentTime-start,i=Math.max(0,Math.min(count-1,Math.floor(elapsed/beat)));
         const u=clamp((elapsed-i*beat)/Math.min(.46,beat*.86)),p=Math.sin(pi*Math.pow(u,.66));
         draw(p,.045*p*(i%2?-1:1),false,0);
       },()=>draw(0,-.095))
     },
     wait(){
       cancel();cancel=play(canvas,800,t=>draw(0,-.13*ease(t/480),false,Math.sin(pi*clamp((t-220)/150))))
     },
     cheer(){
       cancel();cancel=play(canvas,800,t=>draw(.5+.46*Math.sin(pi*3*t/800),-.04,true))
     }
   }
 }
 // Shared animals. Wing phase is visual only; hit circles stay fixed.
 function animals(ctx,quiet=still()){
   const {at,oval,path,rect,line,shine,eye,glow,v,h}=art(ctx);
   function wings(x,y,t,index=0,size=1,lean=0){
     const fly=index===-1;
     const phase=quiet?0:Math.sin(t*(fly?.030:.013)+index*2);
     at(x,y,lean,()=>{
       const col=['#ff6386','#966afa','#37bbc9'][Math.max(0,index)%3];
       for(const i of [-1,1]){
         at(i*4,-2,0,()=>{
           if(fly){
             oval(14,-9,19,11,'#d8f9ffef','#447eaa',2);
             line(1,-4,24,-12,'#8dcde8',2)
           }else{
             path('M0 3C18 -6 36 6 29 20Q19 36 0 17Z',v(-5,34,col,'#ffb93e'),ink,2.4);
             path('M0 7C-2 -12 21 -38 33 -27S35 5 0 7',v(-30,38,'#fff9ad',col,col),ink,2.5);
             oval(21,-13,7,8,cream);oval(21,-13,4,5,col);
             oval(18,12,6,6,'#ffe974',cream,1.5);
             oval(10,-3,3,3,'#fff')
           }
         },i*(.79+.24*phase),1);
         path(i<0?'M-3 -9 Q-7 -25 -13 -25':'M3 -9 Q7 -25 13 -25',null,ink,2);
         oval(i*13,-25,3,3,fly?ink:col,ink,1)
       }
       oval(0,10,6,15,fly?'#447e8d':'#ffc24b',ink,2.4);
       if(fly){line(-5,7,5,7,'#8adbd4',3);line(-4,14,4,14,'#8adbd4',3)}
       oval(0,-6,12,11,fly?'#78d8d8':'#ffdf71',ink,2);
       for(const i of [-1,1]){
         if(fly)oval(i*7,-7,7,8,'#fff',ink,2);
         eye(i*(fly?7:5),-7,fly?4:2.5)
       }
       path('M-2 -1Q0 2 2 -1',null,ink,1.5);
     },size)
   }
   function net(x,y,loaded){
     at(x,y,-.24,()=>{
       path('M-47 0Q-73 103 -17 87Q28 79 47 0Z','#ceeff7ae','#348098',3);
       ctx.save();ctx.clip(new Path2D('M-47 0Q-73 103 -17 87Q28 79 47 0Z'));
       for(let a=-150;a<120;a+=14){
         line(a,0,a+62,96,'#518db88c',1.5);line(a,0,a-70,96,'#518db88c',1.5)
       }
       ctx.restore();
       line(44,6,79,91,ink,15);line(44,6,79,91,'#ffad41',10);line(48,9,58,33,cream,3);
       oval(0,0,47,31,'#fff3',ink,10);oval(0,0,47,31,'#fff1',loaded?'#64fcae':'#ffca58',6)
     })
   }
   function mole(x,y,up,t,hit=false){
     const earth='#6b3328';
     oval(x,y+24,57,22,'#562a23a8');
     oval(x,y+21,54,21,v(y,41,'#f5ba69','#874025'),earth,2);
     oval(x,y+20,46,16,'#3a1f2a');
     if(up>0){
       ctx.save();
       ctx.beginPath();ctx.rect(x-47,y-120,94,147);ctx.clip();
       at(x,y+62-1.78*up,0,()=>{
         oval(0,22,35,53,glow(-12,-8,62,'#e49d59','#9e5536','#542b2a'),earth,3);
         oval(0,16,25,18,'#ffe2af');
         for(const i of [-1,1]){
           eye(15*i,-5,4.6,0,hit);
           oval(23*i,7,6,4,'#fb9672');
         }
         oval(0,7,10,7,'#d45154',earth,1.7);oval(-3,5,3,2,'#ffc5a5');
         path('M-6 18Q0 25 6 18',null,earth,2.5);
         for(const i of [-1,1]){
           at(31*i,36+(quiet?0:i*5*Math.sin(t*.012))-(i===1?11:0),i*.28,()=>{
             oval(0,0,11,13,'#e8a270',earth,2);
             for(const j of [-1,0,1])oval(j*6,-9,2.5,5,cream)
           })
         }
       });
       ctx.restore();
     }
     at(x,y,0,()=>{
       path('M-54 20Q0 46 54 20Q50 44 0 47Q-47 46 -54 20',v(22,24,'#e29044','#864023'),earth,2);
       for(let j=-4;j<=4;j++)oval(j*12,37-j*j*.72,8,6,j%2?'#ba632c':'#e79947','#9a4f28',1.6);
       if(hit){shine(-45,-46,11);shine(42,-63,14)}
     })
   }
   function chick(x,y,walk=0,happy=false,size=1){
     const step=quiet?0:Math.sin(walk);
     at(x,y,0,()=>{
       const yellow=glow(-10,-21,66,'#fffac4','#ffe04a','#ff9528');
       for(const i of [-1,1]){
         line(i*12,21,i*12,34+step*i*6,'#ba5524',6);
         oval(i*12+3,36+step*i*6,10,5,'#ff982b','#ad491a',2)
       }
       oval(0,7,30,26,yellow,'#b96921',2);
       for(const i of [-1,1])at(i*27,5,i*(happy?-.68:.57+step*.4),()=>oval(i*5,0,16,9,'#ffcb27','#bd671b',2));
       oval(0,-14,31,26,yellow,'#bf711e',2);
       path('M-10 -37Q-21 -52 -2 -42Q11 -56 9 -37','#ffde32','#be6719',2);
       for(const i of [-1,1]){
         eye(i*12,-15,4,0,happy);oval(i*20,-7,5,3,'#ff9a74')
       }
       path('M-6 -8 Q0 -14 6 -8L0 -3Z','#ff941e','#bf561b',1.6)
     },size)
   }
   return {wings,net,mole,chick,shine,quiet}
 }
 // Tap toys keep progress in the question. Animation can be interrupted by another tap.
 function growth(canvas,kind,total,clock,recipe=[]){
   const {c,at,oval,path,rect,line,shine,v,h,glow,eye}=board(canvas,480,432);
   c.translate(80,106);
   const {chick}=animals(c);
   const shell='#a55a30',leaf='#216645',dark='#473653';
   const top='M-95 8C-93 -53 -50 -127 0 -127C50 -127 93 -53 95 8';
   const lower='M95 8C101 143 -101 143 -95 8';
   const crack='L-72 -8L-49 17L-27 -5L-4 13L19 -9L42 19L69 -6L95 8';
   function speckles(y1,y2){
     c.save();c.clip();
     for(let i=0;i<60;i++){
       const x=i*79%184-92,y=y1+((i*83+i*i*23)%997)/997*(y2-y1);
       oval(x,y,1+(i%3),1+(i%4),'#a245172c')
     }
     c.restore()
   }
   function egg(n,u,end,bump){
     oval(160,279,121,22,'#773e3744');
     oval(160,239,128,48,'#a85b29','#733a21',4);
     oval(160,228,118,31,'#6b3123');
     at(160,158,Math.sin(u*pi*3)*bump*.045,()=>{
       const paint=glow(-43,-61,166,'#fffef2','#ffecce','#ffc177','#ce732c');
       if(end>0){
         const jump=Math.sin(end*pi);
         oval(0,7,94,22,'#bd6929',shell,3);
         chick(0,46-77*end-27*jump,0,end>.45,1.98);
       }
       c.beginPath();c.moveTo(-95,8);
       for(const [x,y] of [[-72,-8],[-49,17],[-27,-5],[-4,13],[19,-9],[42,19],[69,-6],[95,8]])c.lineTo(x,y);
       c.bezierCurveTo(101,143,-101,143,-95,8);c.closePath();c.fillStyle=paint;c.fill();
       speckles(20,95);
       path(lower,null,shell,4);
       at(end*92,-end*90-jumpOffset(end),end*.84,()=>{
         c.save();c.globalAlpha=1-ease((end-.42)/.48);
         c.beginPath();c.moveTo(-95,8);c.bezierCurveTo(-93,-53,-50,-127,0,-127);c.bezierCurveTo(50,-127,93,-53,95,8);
         for(const [x,y] of [[69,-6],[42,19],[19,-9],[-4,13],[-27,-5],[-49,17],[-72,-8],[-95,8]])c.lineTo(x,y);
         c.closePath();c.fillStyle=paint;c.fill();speckles(-125,-10);
         path(top,null,shell,4);
         path('M-63 -40 Q-51 -78 -24 -88',null,'#ffffffc9',10);
         if(end)path('M-95 8'+crack,null,shell,3);
         c.restore()
       });
       if(n){
         c.save();c.beginPath();c.rect(-100,-60,200*Math.min(1,(n-1+u)/4),126);c.clip();
         path('M-95 8'+crack,null,'#fff2c5',7);path('M-95 8'+crack,null,'#82422e',4);c.restore()
       }
     });
     for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){
       const y=255-2*i*i+j*12;
       at(160+i*(26-j*2),y,-i*.1+(j%2?.14:-.1),()=>oval(0,0,20,8,v(-8,16,'#ffcf6d','#ba6227'),'#763c24',2))
     }
   }
   function jumpOffset(end){return Math.sin(pi*end)*44}
   function flower(n,u,end,bump){
     // One real step -> one petal, starting at twelve o'clock and growing clockwise.
     // Shape as well as colour identifies the two motifs in the repeated sequence.
     const growth=n?(n-1+u)/total:0,cx=160+5*bump,cy=128-83*growth;
     const petals=total===9?.81:total===6?1:1.12;
     oval(160,295,101,13,'#76392a40');
     c.beginPath();c.moveTo(160,225);c.quadraticCurveTo(149,158,cx,cy);
     c.strokeStyle=leaf;c.lineWidth=15;c.stroke();c.strokeStyle='#78be5b';c.lineWidth=8;c.stroke();
     for(const sign of [-1,1]){
       at(156,198-(sign===1?18:1),-.16,()=>{
         path('M0 0Q0-51 75-45Q61 12 0 0Z',v(-48,56,'#b0ea71','#56b96f','#259972'),leaf,3);
         path('M4-3Q32-25 59-35M28-20l4-14M36-24l10 1',null,'#edffa9',3);
       },sign*(.73+growth*.52),.75+growth*.48)
     }
     at(cx,cy,0,()=>{
       for(let i=0;i<n;i++){
         const sun=recipe[i]===1;
         const size=i===n-1?.12+.88*u+.09*bump:1;
         at(0,0,tau*i/total,()=>{
           if(sun){
             path('M0-20C-33-31-47-92-16-100Q0-107 16-100C47-92 33-31 0-20Z',v(-106,85,'#ffcc91','#ff8b60','#e45b52'),'#aa4e41',3.8);
             oval(0,-74,12,12,'#ffe79c','#a95435',2);
             for(let i=0;i<8;i++){const a=i*pi/4,x=Math.cos(a),y=Math.sin(a);line(16*x,-74+16*y,20*x,-74+20*y,'#fff3b8',3)}
           }else{
             path('M0-20C-33-38-49-72 0-111C49-72 33-38 0-20Z',v(-105,85,'#a8f8ff','#55c5ee','#7198e9'),'#266592',3.8);
             path('M0-91Q-25-58 0-56Q25-58 0-91Z','#f0ffff','#2c80b2',2);
             path('M-20-72L-16-79',null,'#ffffffc7',4)
           }
         },petals*size,size)
       }
       if(!n){
         path('M-2-31Q-13-65-34-60Q-33-32-2-31M-3-29Q8-74 37-65Q34-31-3-29Z','#7ed67c',leaf,3)
       }
       oval(0,0,37,37,glow(-9,-18,55,'#fff7ab','#ffdc56','#ffa645'),'#9a512d',4);
       eye(-14,-4,4.8,0,end>.56);eye(14,-4,4.8,0,end>.56);
       oval(-22,6,5,3,'#f48750');oval(22,6,5,3,'#f48750');
       path(end>.5?'M-8 6Q0 23 8 6Z':'M-6 7Q0 15 6 7',end>.5?ink:null,ink,3.6)
     },.86+.14*growth);
     path('M85 222H235L221 280Q218 296 206 296H114Q102 296 99 280Z',h(85,150,'#be5a3d','#faaf73','#f3804d','#b34928'),'#874030',4);
     oval(160,219,86,17,'#ef9d70','#813523',4);oval(160,218,74,11,'#773b29');
     rect(73,219,174,26,9,v(219,26,'#ffd6b5','#ff9154','#d05f36'),'#93422d',3);
     const step=Math.min(24,113/total);
     for(let j=0;j<total;j++){
       const x=160+(j-(total-1)/2)*step;
       if(j<n)shine(x,268,step*.47,recipe[j]?'#fff693':'#c3fbff');
       else oval(x,268,step*.27,step*.27,'#ab4928')
     }
   }
   function rocket(n,u,end,bump){
     const lift=ease((end-.14)/.86),fuel=n?n-1+u:0;
     rect(45,271,230,21,8,v(271,21,'#9acbea','#354961'),dark,4);
     for(let j=0;j<8;j++)rect(59+26*j,276,18,10,3,'#ffd153');
     if(end>0)for(let j=0;j<9;j++){
       const x=160+(j-4)*(18+lift*13);
       oval(x,267+14*Math.sin(j*3)-13*lift,18+lift*27,14+lift*15,'#fff6dfd9','#d49b6666',2)
     }
     at(160,165-98*lift+3*bump,0,()=>{
       if(end>0)at(0,94,0,()=>{
         path('M-22 0Q-35 36 0 87Q30 45 22 0Z',v(0,85,'#ffe550','#ff6633','#ffbd1b'),'#af4c2d',2);
         path('M-12 0Q-15 38 0 58Q22 15 12 0Z','#ffffc4')
       },1,.62+.42*lift+.15*Math.sin(end*23));
       rect(-29,79,58,24,6,v(79,24,'#24647b','#92d2e0','#204b74'),ink,3);
       for(const j of [-1,1])at(0,0,0,()=>{
         path('M38 17Q84 20 78 104L37 68Z',h(41,40,'#b52740','#fe624a','#ff9c62'),dark,4)
       },j,1);
       path('M0 -131C-48 -94 -69 -12 -37 83H37C69 -12 48 -94 0 -131Z',h(-52,104,'#45aab4','#ddfffa','#71d8d4','#217aa1'),dark,4);
       path('M0 -131Q-26 -110 -39 -66 Q0 -56 39 -66 Q26 -110 0 -131Z',h(-40,80,'#e34a40','#ff8362','#c6234c'),dark,3);
       path('M-39 -66Q0 -56 39 -66M-42 69H42',null,'#ffbe36',8);
       oval(0,-17,36,36,'#ffd35e',dark,3);oval(0,-17,29,29,glow(-13,-27,36,'#83f8f6','#2b93c8','#314070'),dark,3);
       path('M-18 -21Q-14 -35 -3 -36',null,'#eafeff',5);
       rect(-35,30,70,22,5,'#233550',dark,2);
       for(let j=0;j<8;j++)rect(-31+j*8,34,6,14,2,j<Math.round(fuel)?'#bdf774':'#4d7490')
     },1-.44*lift)
   }
   const paint=kind==='egg'?egg:kind==='rocket'?rocket:flower;
   let frame=0,resume=0;
   return n=>{
     cancelAnimationFrame(frame);clock.clearTimeout(resume);
     const start=clock.now(),duration=n===total?800:230;
     function draw(){
       if(!canvas.isConnected)return;
       if(clock.isPaused?.()){
         // The quest clock is frozen under the break sheet. Let its own resume
         // queue wake this animation once, instead of requesting an unchanged frame.
         resume=clock.setTimeout(draw,1);return
       }
       const f=!n||still()?1:clamp((clock.now()-start)/duration);
       c.clearRect(-80,-106,480,432);
       const end=n===total?ease(f):0;
       paint(n,ease(f),end,Math.sin(pi*f));
       if(end)for(let j=0;j<10;j++){
         const a=tau*j/10;shine(160+Math.cos(a)*130,141+Math.sin(a)*107,7+5*Math.sin(j+end*7),'#fff790',a)
       }
       if(f<1)frame=requestAnimationFrame(draw)
     }
     draw()
   }
 }
return {chest,bridge,car,still,owl,animals,growth};})();