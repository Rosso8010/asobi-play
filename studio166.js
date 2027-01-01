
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
 let k,hard,check,a,toolsList;
 labels.forEach((v,i)=>nav.append(btn(v,()=>start(i))));
 function start(i,next=false){
   k=i;hard=next;a=[0,0,0];toolsList=[];check=false;
   Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===k));
   tools.replaceChildren();
   title.textContent=['さいごの はぐるまは どっちへ？','はなに みずを とどけよう','まっすぐに しよう','いたを すきまに ぴったり！','２つの ランプを ともそう'][k];
   function add(s,f){const b=btn(s,()=>{f();check=false;paint();sfx('pop')});tools.append(b);toolsList.push(b)}
   if(!k){add('↶ ひだり',()=>a[0]=-1);add('↷ みぎ',()=>a[0]=1)}
   if(k===1||k===4)['①','②','③'].forEach((s,j)=>add(s,()=>a[j]^=1));
   if(k===2){add('− １こ',()=>a[0]=Math.max(0,a[0]-1));add('＋ １こ',()=>a[0]=Math.min(6,a[0]+1));add('↔ ばしょ',()=>a[1]^=1)}
   if(k===3)[1,2,3].forEach((s,j)=>add('━ '+s,()=>chosen.push(s)));
   if(k===3)add('↶ もどす',()=>chosen.pop());
   chosen=[];paint()
 }
 let chosen=[];
 function paint(){
   let art='',win=false,note='',hint='';
   const teal='#138a7b',dark='#24496e',yellow='#ffca52',pale='#bad5df';
   if(k===0){
     const count=hard?4:3,dir=count%2?1:-1;win=a[0]===dir;
     for(let j=0;j<count;j++){
       const x=300+(j-(count-1)/2)*119,col=j%2?teal:dark;
       art+='<g transform="translate('+x+',110) rotate('+(j%2?15:0)+')">';
       for(let i=0;i<12;i++)art+='<g transform="rotate('+i*30+')">'+rect(-9,-65,18,24,col,4)+'</g>';
       art+=circle(0,0,55,col)+circle(0,0,42,'#fff')+'</g>';
       art+=text(x,126,j===0||check?(j%2?'↶':'↷'):j===count-1&&a[0]?(a[0]>0?'↷':'↶'):'？',j===count-1?'#ad5912':col,48);
     }
     toolsList.forEach((b,j)=>b.setAttribute('aria-pressed',a[0]===(j?1:-1)));
     note='となりは はんたいに まわるよ';hint='ひだりから １こずつ たどろう'
   }
   if(k===1){
     let y=110;art+=circle(42,y,24,'#1487b6')+text(42,y+7,'水','white',20);
     for(let j=0;j<3;j++){
       const x=76+j*140,ny=y+(a[j]?26:-26),p='M'+x+' '+y+'h24L'+(x+115)+' '+ny+'h25';
       art+=line(p,dark,23)+line(p,check?'#55e4ff':'#f4ffff',12)+text(x+70,y+(a[j]?-14:34),'①②③'[j]);
       toolsList[j].textContent='①②③'[j]+(a[j]?' ↘':' ↗');y=ny
     }
     const end=hard?136:84;win=y===end;
     art+=text(546,end+19,'✿',check&&win?'#ec4273':'#596786',56)+circle(528,end,7,yellow);
     note=y<end?'みずが たかすぎるね':'みずが ひくすぎるね';hint='はなと おなじ たかさまで みちを つなごう'
   }
   if(k===2){
     const m=hard?3:2,arm=a[1]?1:2,tilt=m*2-a[0]*arm;win=!tilt;
     art+='<path d="M260 205L300 126L340 205Z" fill="'+teal+'"/><g transform="rotate('+(check?-tilt*1.6:0)+' 300 132)">'+rect(69,122,462,20,dark);
     for(const x of [100,200,400,500])art+=circle(x,132,5,'white');
     for(let j=0;j<m;j++)art+=rect(81,94-j*29,38,27,yellow,5);
     for(let j=0;j<a[0];j++)art+=rect(300+100*arm-38+39*(j%2),94-29*Math.floor(j/2),37,27,yellow,5);
     art+=text(100,171,m+'こ')+text(300+100*arm,171,a[0]+'こ')+'</g>'+circle(300,132,10,'white');
     note=(tilt>0?'ひだり':'みぎ')+'が さがったよ';hint='まんなかに ちかいと どうなる？';toolsList[0].disabled=!a[0];toolsList[1].disabled=a[0]===6
   }
   if(k===3){
     const total=hard?8:6,width=420/total,len=chosen.reduce((v,n)=>v+n,0);
     win=len===total;art+=rect(0,149,600,90,'#8fdbec')+rect(-10,117,100,114,teal)+rect(510,117,110,114,teal);
     for(let i=0;i<total;i++)art+=rect(91+width*i,116,width-2,32,pale,4);
     let x=90;chosen.forEach(n=>{art+=rect(x+1,116,n*width-2,32,['',yellow,'#ef8863','#87d8b0'][n],6)+text(x+n*width/2,140,n);x+=n*width});
     art+=star(check&&win?548:53,84)+text(300,64,'のこり '+(total-len)+' マス');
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
   msg.textContent=check?(win?'✓ できた！　'+(k===0?note:hint):note):hint;
   actions.replaceChildren(btn('↶ はじめから',()=>start(k,hard)),btn('▶ ためす',()=>{check=true;paint()},'go166'),btn(hard?'やさしく':'もう いっぽ',()=>start(k,!hard)));
   actions.children[1].disabled=k===0&&!a[0];if(check)sfx(win?'star':'pop')
 }
 start(0)
}