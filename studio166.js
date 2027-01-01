
'use strict';
// Local interaction helpers for the v166 edition.
window.Play166=(()=>{
 const el=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text!=null)e.textContent=text;return e};
 function btn(t,fn,cls=''){const b=el('button',cls,t);b.type='button';b.onclick=fn;return b}
 function sheet(title){
   const d=el('dialog','sheet166'),header=el('header',''),body=el('div','work166');
   const h=el('h2','',title);header.append(h,btn('とじる ×',()=>d.close()));
   d.setAttribute('aria-label',title);d.append(header,body);document.body.append(d);
   d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();
   return {d,body,h}
 }
 return {btn,el,sheet}
})();

// Five small, reversible experiments. No timers, scores, or writing to the child's journal.
Play166.experiments=function(){
 const {btn,el,sheet}=Play166,{body}=sheet('ほしのこ じっけんしつ');
 const labels=['はぐるま','みずのみち','てんびん','はしづくり','ひかり'];
 const nav=el('nav','shelf166'),title=el('h3',''),board=el('div','rig166'),tools=el('div','shelf166'),msg=el('p',''),actions=el('div','shelf166');
 body.append(nav,title,board,tools,msg,actions);msg.setAttribute('role','status');
 const text=(x,y,s,c='#143752',r=24)=>'<text x="'+x+'" y="'+y+'" font-size="'+r+'" font-weight="800" fill="'+c+'" text-anchor="middle">'+s+'</text>';
 const rect=(x,y,w,h,c,r=12)=>'<rect width="'+w+'" height="'+h+'" x="'+x+'" y="'+y+'" fill="'+c+'" rx="'+r+'"/>';
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const line=(path,c,w=8)=>'<path d="'+path+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>';
 const star=(x,y)=>circle(x,y,29,'#fff8e8')+text(x,y+15,'★','#eb9114',44)+circle(x-5,y,2.3,'#34304d')+circle(x+5,y,2.3,'#34304d');
 let k,hard,check,a,toolsList,connected=true;
 labels.forEach((v,i)=>nav.append(btn(v,()=>start(i))));
 function start(i,next=false){
   k=i;hard=next;connected=!hard||k!==0;a=[0,0,0];toolsList=[];check=false;
   Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===k));
   tools.replaceChildren();
   title.textContent=['さいごの はぐるまは どっちへ？','はなに みずを とどけよう','まっすぐに しよう','いたを すきまに ぴったり！','２つの ランプを ともそう'][k];
   function add(s,f){const b=btn(s,()=>{f();check=false;paint();sfx('pop')});tools.append(b);toolsList.push(b)}
   if(!k){add('↶ ひだり',()=>a[0]=-1);add('↷ みぎ',()=>a[0]=1)}
   if(k===1||k===4)['①','②','③'].forEach((s,j)=>add(s,()=>a[j]^=1));
   if(k===2){add('− １こ',()=>a[0]=Math.max(0,a[0]-1));add('＋ １こ',()=>a[0]=Math.min(6,a[0]+1));add('↔ ばしょ',()=>a[1]^=1)}
   if(k===3)[1,2,3].forEach((s,j)=>add('━ '+s,()=>chosen.push(s)));
   if(k===3)add('↶ もどす',()=>chosen.pop());
   if(!k&&hard)add('⚙ つなぐ',()=>connected=!connected);
   chosen=[];paint()
 }
 let chosen=[];
 function paint(){
   const reduceMotion=PREF.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;
   let art='',win=false,note='',hint='';
   const teal='#138a7b',dark='#24496e',yellow='#ffca52',pale='#bad5df';
   if(k===0){
     const count=hard?4:3,dir=count%2?1:-1;win=connected&&a[0]===dir;
     for(let j=0;j<count;j++){
       const x=300+(j-(count-1)/2)*119,col=j%2?teal:dark;
       if(!connected&&j===1){art+=circle(x,110,52,'#acd7e6')+text(x,126,'＋',dark,47);continue}
       art+='<g transform="translate('+x+',110) rotate('+(j%2?15:0)+')">';
       if(check&&connected&&!reduceMotion)art+='<animateTransform attributeName="transform" type="rotate" from="0" to="'+(j%2?-90:90)+'" dur="1.2s" additive="sum" fill="freeze"/>';
       for(let i=0;i<12;i++)art+='<g transform="rotate('+i*30+')">'+rect(-9,-65,18,24,col,4)+'</g>';
       art+=circle(0,0,55,col)+circle(0,0,42,'#fff')+'</g>';
       art+=text(x,126,j===0||check?(j%2?'↶':'↷'):j===count-1&&a[0]?(a[0]>0?'↷':'↶'):'？',j===count-1?'#ad5912':col,48);
     }
     toolsList.forEach((b,j)=>b.setAttribute('aria-pressed',a[0]===(j?1:-1)));
     note=connected?'となりは はんたいに まわるよ':'あいだが あいているね';hint=connected?'さいごの はぐるまを タッチして よそうしよう':'＋ に はぐるまを はめよう'
   }
   if(k===1){
     let y=110,stream='M76 110';art+=circle(42,y,24,'#1487b6')+text(42,y+7,'水','white',20);
     for(let j=0;j<3;j++){
       const x=76+j*140,ny=y+(a[j]?26:-26),p='M'+x+' '+y+'h24L'+(x+115)+' '+ny+'h25';
       stream+='H'+(x+24)+'L'+(x+115)+' '+ny+'H'+(x+140);
       art+=line(p,dark,23)+line(p,check?'#55e4ff':'#f4ffff',12)+text(x+70,y+(a[j]?-14:34),'①②③'[j]);
       toolsList[j].textContent='①②③'[j]+(a[j]?' ↘':' ↗');y=ny
     }
     const end=hard?136:84;win=y===end&&(!hard||!!a[0]);
     if(check&&!reduceMotion)art+='<circle r="8" fill="#1084c5"><animateMotion dur="1.1s" path="'+stream+'" fill="freeze"/></circle>';
     if(hard){
       art+='<g transform="translate(216 136)"><g stroke="#ab5910" stroke-width="6" stroke-linecap="round">'+
         (check&&a[0]&&!reduceMotion?'<animateTransform attributeName="transform" type="rotate" from="0" to="180" dur="1.1s"/>':'')+
         '<circle r="23" fill="#fff2a9"/><path d="M-23 0H23M0 -23V23M-16 -16L16 16M-16 16L16 -16"/></g></g>';
     }
     art+=text(546,end+19,'✿',check&&win?'#ec4273':'#596786',56)+circle(528,end,7,yellow);
     note=hard&&!a[0]?'みずが すいしゃを とおらなかったよ':y<end?'みずが たかすぎるね':'みずが ひくすぎるね';hint=hard?'すいしゃを まわして はなまで とどけよう':'はなと おなじ たかさまで みちを つなごう'
   }
   if(k===2){
     const m=hard?3:2,arm=a[1]?1:2,tilt=m*2-a[0]*arm;win=!tilt;
     art+='<path d="M260 205L300 126L340 205Z" fill="'+teal+'"/><g transform="rotate('+(check?-tilt*1.6:0)+' 300 132)">'+rect(69,122,462,20,dark);
     for(const x of [100,200,400,500])art+=circle(x,132,5,'white');
     for(let j=0;j<m;j++)art+=rect(81,94-j*29,38,27,yellow,5);
     for(let j=0;j<a[0];j++)art+=rect(300+100*arm-38+39*(j%2),94-29*Math.floor(j/2),37,27,yellow,5);
     art+=text(100,171,m+'こ')+text(300+100*arm,171,a[0]+'こ')+'</g>'+circle(300,132,10,'white');
     art+=text(300,40,'↔',teal,32);
     note=(tilt>0?'ひだり':'みぎ')+'が さがったよ';hint='みぎの おもりを ゆびで うごかそう';toolsList[0].disabled=!a[0];toolsList[1].disabled=a[0]===6
   }
   if(k===3){
     const total=hard?8:6,width=420/total,len=chosen.reduce((v,n)=>v+n,0);
     win=len===total;art+=rect(0,149,600,90,'#8fdbec')+rect(-10,117,100,114,teal)+rect(510,117,110,114,teal);
     for(let i=0;i<total;i++)art+=rect(91+width*i,116,width-2,32,pale,4);
     let x=90;chosen.forEach(n=>{art+=rect(x+1,116,n*width-2,32,['',yellow,'#ef8863','#87d8b0'][n],6)+text(x+n*width/2,140,n);x+=n*width});
     art+=(check&&win&&!reduceMotion?'<g><animateTransform attributeName="transform" type="translate" from="-495 0" to="0 0" dur=".8s"/>'+star(548,84)+'</g>':star(check&&win?548:53,84))+text(300,64,'のこり '+(total-len)+' マス');
     toolsList.forEach((b,j)=>b.disabled=j===3?!chosen.length:len+j+1>total||chosen.filter(x=>x===j+1).length>=2);
     hint='どの ながさも ２まいずつ あるよ';note='すきまが のこったね。１まい かえてみよう'
   }
   if(k===4){
     const on=[a[0]!==a[1],hard?a[1]===a[2]:a[1]!==a[2]];win=on.every(Boolean);
     for(let j=0;j<3;j++){
       const x=130+170*j;
       for(let m=0;m<2;m++)if(m===j||m===j-1)art+=line('M'+x+' 160V130L'+(215+170*m)+' 75',a[j]?'#ffad37':pale);
       art+=circle(x,168,26,a[j]?teal:dark)+text(x,177,'①②③'[j],'white');
       toolsList[j].setAttribute('aria-pressed',!!a[j])
     }
     on.forEach((v,j)=>{const x=215+170*j;art+=circle(x,62,40,check&&v?yellow:dark)+text(x,71,check?(v?'✦':'○'):'？','white',30)});
     hint=hard?'ひだりは ちがう、みぎは おなじ くみあわせ':'ちがう スイッチが つながると ひかるよ';note='② は どちらにも つながるよ'
   }
   board.innerHTML='<svg viewBox="0 0 600 220" role="img" aria-label="'+title.textContent+'">'+art+'</svg>';
   board.style.touchAction='none';
   board.style.cursor='pointer';
   const point=e=>{const svg=board.firstChild,p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
   let from;
   board.onpointerdown=e=>{if(from)return;board.setPointerCapture(e.pointerId);from={id:e.pointerId,...{x:point(e).x,y:point(e).y}}};
   board.onpointermove=e=>{
     if(k!==2||from?.id!==e.pointerId||from.x<310)return;
     const p=point(e);board.firstChild.style.setProperty('--weight',p.x<450?'66%':'83%');board.classList.add('weigh167')
   };
   const clear=()=>{from=null;board.classList.remove('weigh167')};
   board.onlostpointercapture=board.onpointercancel=clear;
   board.onpointerup=e=>{
     if(from?.id!==e.pointerId)return;
     const {x,y}=from,p=point(e);clear();if(p.y<0||p.y>220||p.x<0||p.x>600)return;
     let i=-1;
     if(k===0)i=!connected?2:(a[0]===1?0:1);
     if(k===4&&y>115)i=Math.round((x-130)/170);
     if(k===1)i=Math.max(0,Math.min(2,Math.floor((x-76)/140)));
     if(k===2&&x>305){
       if(Math.abs(p.x-x)>35){a[1]=p.x<450?1:0;check=false;paint();sfx('tak');return}
       i=Math.abs(x-(a[1]?400:500))<50?1:2
     }
     if(k===3&&x>90&&x<510&&y>75)i=3;
     if(i>=0)toolsList[i]?.click()
   };
   msg.textContent=check?(win?'✓ できた！　'+(k===0?note:hint):note):hint;
   actions.replaceChildren(btn('↶ はじめから',()=>start(k,hard)),btn('▶ ためす',()=>{check=true;paint()},'go166'),btn(hard?'やさしく':'もう いっぽ',()=>start(k,!hard)));
   actions.children[1].disabled=k===0&&(!a[0]||!connected);if(check)sfx(win?'star':'pop')
 }
 start(0)
}