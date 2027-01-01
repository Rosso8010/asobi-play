'use strict';
// Child-facing decimal calculator. Preserve the exact value behind ≈, never use
// the rounded display string as the operand for a later operation.
(function(){
 function fraction(n,d=1n){
   if(!d)return null;
   if(d<0n){n=-n;d=-d}
   let a=n<0n?-n:n,b=d;
   while(b){const r=a%b;a=b;b=r}
   return {n:n/a,d:d/a}
 }
 function read(s){
   const [a,b='']=String(s).split('.');
   return fraction(BigInt(a+b),10n**BigInt(b.length))
 }
 function compute(left,sym,right){
   const {n:a,d:b}=left,{n:x,d:y}=right;
   switch(sym){
     case '＋':return fraction(a*y+b*x,b*y);
     case '−':return fraction(a*y-b*x,b*y);
     case '×':return fraction(a*x,b*y);
     case '÷':return fraction(a*y,b*x)
   }
   return right
 }
 const equal=(a,b)=>a.d===b.d&&a.n===b.n;
 const abs=n=>n<0n?-n:n;
 const fits=v=>v&&abs(v.n)<10000000000000000n*v.d&&v.d<10n**18n&&abs(v.n)<10n**26n;
 const num=({n,d})=>Number(n)/Number(d);
 function display({n,d}){
   const a=abs(n),i=a/d,length=String(i).length;
   const digits=Math.min(8,Math.max(0,16-length)),base=10n**BigInt(digits);
   const r=a*base%d;let round=a*base/d+(2n*r>=d?1n:0n);
   // If even the rounded display would be zero, retain the fraction.
   if(!round&&a)return {value:n+'/'+d,about:false};
   const dec=String(round%base).padStart(digits,'0').replace(/0+$/,'');
   return {value:(n<0n?'-':'')+String(round/base)+(dec?'.'+dec:''),about:r!==0n}
 }
 const label=r=>{const t=display(r);return t.about?'('+r.n+'/'+r.d+')':t.value};
 const plus=(r,n)=>compute(r,'＋',read(n));
 if(typeof window==='undefined'){module.exports={read,compute,display,equal,fits,label};return}
 const root=document.getElementById('scr-calc'),find=id=>document.getElementById('cl-'+id);
 const pad=find('pad'),disp=find('display'),expr=find('expression'),quizText=find('quiz'),status=find('status'),
       drawing=find('picture'),caption=find('caption'),tool=find('tools'),recent=[],actions=[];
 let acc=null,op='',input='',answer=null,last=null,pin=null,quiz=null,awake=false,timer=0;
 const set=t=>status.textContent=t;
 const btn=(host,t,f,id='')=>{const b=Playroom.btn(host,t,f);if(id)b.id='cl-'+id;return b};
 const names={'＋':'たす','−':'ひく','×':'かける','÷':'わる'};
 const note=t=>{expr.textContent=t;expr.classList.toggle('small',t.length>18)};
 const here=()=>input?read(input):answer||read(0);
 const blank=()=>{acc=answer=null;input=op=''};
 const available=(v)=>{if(!v){set('０では われないよ。ほかの かずを おそう');return false}
   if(!fits(v)){set('おさまらないよ。すこし ちいさく してね');return false}return true};
 function dot(x,y,c='#ffcc52',scale=1,extra=''){
   return '<g transform="translate('+x+' '+y+') scale('+scale+')" '+extra+'><path d="M-1-11Q0-13 1-11L4-5 11-4Q13-4 11-2L6 3 7 10Q7 12 5 11L0 8 -6 11Q-8 12-7 9L-6 3 -11-2Q-13-4-11-4L-4-5Z" fill="'+c+'" stroke="#fff5c1" stroke-width="1.1"/><path d="M-7-2L-3-3-1-7" stroke="#fff9d6" fill="none" stroke-linecap="round"/></g>'
 }
 function hero(){
   return '<g transform="translate(142 89) rotate(-9)">'+dot(0,0,'#ffcb53',5.1)+
    '<g fill="#373057"><circle cx="-17" cy="1" r="5"/><circle cx="17" cy="1" r="5"/></g>'+
    '<path d="M-7 10Q0 20 7 10" fill="none" stroke="#373057" stroke-width="4.5" stroke-linecap="round"/>'+
    '<path d="M-25 14h-7M25 14h7" stroke="#f69069" stroke-width="7" stroke-linecap="round"/></g>'+
    '<path d="M40 90C-8 159 277 96 239 60" stroke="#90eedd" stroke-width="7" stroke-linecap="round" fill="none"/>'+
    dot(49,46,'#baf8ff',1)+dot(224,132,'#ffb7a5',1.24)+dot(77,155,'#fff2b1',.85)
 }
 function paint(content,description){
   if(!sky.hidden){releaseStar();sky.hidden=true;fleet.replaceChildren();drawer.replaceChildren()}
   drawing.removeAttribute('hidden');
   drawing.setAttribute('aria-label',description);drawing.innerHTML=content;
   caption.textContent=description
 }
 function small(r){return r.d===1n&&r.n>=0n&&r.n<=36n}
 function constellation(quantity,breakAt=-1,minus=false,columns=6){
   const rows=Math.max(1,Math.ceil(quantity/columns)),step=Math.min(38,160/rows,250/columns);
   let out='';
   for(let i=0;i<quantity;i++){
     const x=140+(i%columns-(Math.min(columns,quantity)-1)/2)*step,y=90+(Math.floor(i/columns)-(rows-1)/2)*step;
     const special=breakAt>=0&&i>=breakAt;
     out+=dot(x,y,special?'#7ce5de':'#ffce50',step/30,special&&minus?'opacity=".4"':'');
     if(special)out+='<path d="M'+(x-6)+' '+(y+(minus?6:step*.47))+'l12 '+(minus?-12:0)+'" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'
   }
   return out
 }
 function places(q){
   const {value,about}=display(q);
   const fractional=value.includes('/')||about;
   if(fractional){
     const f=q.n.toString(),g=q.d.toString(),w=Math.min(34,375/Math.max(f.length,g.length));
     paint('<g text-anchor="middle" fill="#fff4ca" font-size="'+w+'" font-weight="bold"><text x="140" y="70">'+f+'</text><path d="M20 90H260" stroke="#9de7da" stroke-width="4"/><text x="140" y="136">'+g+'</text></g>',about?'≈ は およその かず':'ぶんすうで みよう');return
   }
   if(small(q)&&q.n>0n){paint(constellation(+value),value+'こ');return}
   if(q.n===0n){paint('<ellipse cx="140" cy="102" rx="104" ry="47" stroke="#b7d8f7" stroke-dasharray="7 5" stroke-width="3" fill="#3b4278"/>','０　ほしは からっぽ');return}
   const plain=value.split('.')[0].replace('-','');
   const blocks=plain.match(/.{1,4}(?=(.{4})*$)/g)||['0'],decimal=value.includes('.')?value.split('.')[1]:'';
   let svg='';
   const lines=blocks.length+(decimal?1:0),h=Math.min(53,160/lines);
   blocks.forEach((v,i)=>{
     const y=95+h*(i-(lines-1)/2);
     svg+='<text x="155" y="'+y+'" text-anchor="end" fill="#fff4ca" font-size="'+Math.min(36,h*.8)+'">'+(q.n<0n&&!i?'−':'')+v+'</text><text x="171" y="'+y+'" fill="#98e8dd" font-size="21">'+(['','万','億','兆'][blocks.length-i-1]||'')+'</text>'
   });
   if(decimal)svg+='<text x="140" y="'+(95+h*((lines-1)/2))+'" text-anchor="middle" font-size="'+Math.min(30,h*.78)+'" fill="#98e8dd">.'+decimal+'</text>';
   paint(svg,decimal?'てんの あとは しょうすう':'４けたずつ よんでみよう')
 }
 function tools(...ids){
   actions.forEach(b=>{b.hidden=!ids.includes(b.id.slice(3))})
 }
 function drawProblem(){
   tools('example','divide');
   paint(hero(),'どんな しきに しよう？')
 }
 // A tap places one star. The large button completes just the current round.
 // The numeric answer remains untouched while its distribution is explored.
 let deal=null;
 const sky=document.createElement('div');sky.id='cl-space';sky.hidden=true;
 const fleet=document.createElement('div'),drawer=document.createElement('div');
 fleet.className='fleet161';drawer.className='launch161';sky.append(fleet,drawer);drawing.after(sky);
 caption.setAttribute('role','status');
 function portion(part,b){
   const x=t=>34+29*Math.sin(t*2*Math.PI/b),y=t=>34-29*Math.cos(t*2*Math.PI/b);
   let s='<circle cx="34" cy="34" r="29" fill="#4a467e"/>';
   for(let k=0;k<b;k++)s+='<path d="M34 34L'+x(k)+' '+y(k)+'A29 29 0 0 1 '+x(k+1)+' '+y(k+1)+'Z" fill="'+(k<part?'#ffdf68':'#4a467e')+'" stroke="#f6f4ff" stroke-width="2.2" stroke-linejoin="round"/>';
   return '<svg aria-hidden="true" viewBox="0 0 68 68">'+s+'</svg>'
 }
 function galley(k){
   const colors=['#84e2d0','#ffb397','#98cef9','#f1aad6','#d2c1ff','#e1db83','#91dba8','#feb38d'];
   const s=document.createElement('button');s.type='button';s.dataset.ship=k;
   s.innerHTML='<span aria-hidden="true" class="dome161"></span>'+
     '<svg aria-hidden="true" class="pilot161" viewBox="0 0 114 45">'+
      '<path d="M6 21L2 35Q1 39 7 39L20 35M108 21l4 14q1 4-5 4l-13-4" stroke="#fff1c4" stroke-width="2" fill="#ea9148"/>'+
      '<path d="M15 5h84q10 0 9 8Q104 41 57 41Q10 41 6 13Q5 5 15 5" fill="'+colors[k]+'" stroke="#fffefa" stroke-width="3"/>'+
      '<path d="M12 11H102" stroke="#fffefa" opacity=".42" fill="none" stroke-width="4" stroke-linecap="round"/>'+
      '<g fill="#25304c"><circle cx="42" cy="22" r="3.9"/><circle cx="72" cy="22" r="3.9"/></g>'+
      '<path d="M51 25q6 8 12 0" stroke="#25304c" stroke-width="3.8" fill="none" stroke-linecap="round"/>'+
      '<path d="M30 25h4m46 0h4" stroke="#f87a63" stroke-width="5" stroke-linecap="round"/></svg>';
   s.onclick=()=>deliver(k);fleet.append(s);return s
 }
 function distribute(stars){
   const group=document.createElementNS('http://www.w3.org/2000/svg','svg');
   const columns=Math.min(5,Math.ceil(Math.sqrt(stars))),lines=Math.ceil(stars/columns);
   group.setAttribute('viewBox','0 0 '+(columns*26)+' '+(lines*26));group.setAttribute('aria-hidden','true');
   let html='';
   for(let j=0;j<stars;j++){
     const last=j>=columns*(lines-1),offset=last?(columns*lines-stars)*13:0;
     html+=dot(13+26*(j%columns)+offset,13+26*Math.floor(j/columns),'#ffcf53',1)
   }
   group.innerHTML=html;return group
 }
 // Move exactly one star, even when one row contains many. Drop or tap
 // uses the same transaction and the same per-round undo history.
 sky.setAttribute('role','group');
 const releaseStar=Feel.carry(sky,'.launch161.supply',()=>{
   if(!deal||sky.hidden)return;
   const item=document.createElement('div');
   item.className='parcel164';
   item.setAttribute('aria-hidden','true');
   item.innerHTML='<svg viewBox="0 0 28 28">'+dot(14,14)+'</svg>';
   sky.append(item);sky.classList.add('flying');Feel.playTouch('lift');
   let marked;
   const at=e=>{
     if(!e)return;
     const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-ship]');
     if(b&&fleet.contains(b))return b;
   };
   return {
     move(e){
       item.style.transform='translate3d('+(e.clientX-25)+'px,'+(e.clientY-65)+'px,0)';
       const b=at(e);
       if(b===marked)return;
       marked?.classList.remove('aimed');marked=b;
       if(b){
         b.classList.add('aimed');
         if(!b.disabled)Feel.playTouch('tick')
       }
     },
     stop(e){
       const ship=at(e);
       sky.classList.remove('flying');item.remove();marked?.classList.remove('aimed');
       if(!e||sky.hidden||!deal)return;
       if(ship&&!ship.disabled)deliver(+ship.dataset.ship);
       else caption.textContent=ship?'もう のったよ。ほかの ふねへ':'＋ の ふねで ゆびを はなそう'
     }
   }
 });
 function dealArt(){
   const {a,b,rows,pending,parts}=deal,rest=a-b*rows,left=rest-pending.length,more=rest>=b;
   const fraction=parts&&rest>0&&!more,animated=!Feel.still()&&!Feel.light();
   releaseStar();
   sky.classList.toggle('parts161',fraction);
   drawer.classList.toggle('supply',more);
   sky.setAttribute('aria-label',more?'ほしを １こずつ はこんで ふねに のせよう':'みんなに わけたよ');
   for(const [k,t] of [...fleet.children].entries()){
     const count=rows+Number(pending.includes(k)),glass=t.firstElementChild;
     t.setAttribute('aria-label',(k+1)+'ばんの ふね　'+count+'こ'+(fraction?' と '+b+'ぶんの'+rest:pending.includes(k)?'　くばったよ':more?'　１こ おく':''));
     t.disabled=!more||pending.includes(k);
     t.classList.toggle('waiting',more&&!pending.includes(k));
     t.classList.toggle('served',pending.includes(k));
     const key=count+':'+fraction;
     if(glass.dataset.state===key)continue;
     const prior=Number(glass.dataset.count||0);
     glass.replaceChildren();
     if(count)glass.append(distribute(count));
     if(fraction)glass.insertAdjacentHTML('beforeend',portion(rest,b));
     glass.dataset.state=key;glass.dataset.count=count;
     if(animated&&count>prior){
       glass.querySelector('svg g:last-child path')?.animate?.([{opacity:.45},{opacity:1}],{duration:145});
       t.lastElementChild.animate?.([{transform:'translateY(4px)'},{transform:'translateY(0)'}],{duration:170,easing:'ease-out'})
     }
   }
   if(fraction){
     drawer.innerHTML=portion(rest,b)+'<span>'+a+' ÷ '+b+' ＝ '+(rows?rows+' ＋ ':'')+'<b>'+rest+'<i>'+b+'</i></b></span>';
     caption.textContent=(rows?rows+'こ と ':'')+b+'ぶんの '+rest+' ずつ'
   }else{
     const cols=Math.min(12,left),gap=24;
     let dots='';
     for(let j=0;j<left;j++)dots+=dot(13+gap*(j%12),13+Math.floor(j/12)*gap);
     drawer.innerHTML=left?'<svg viewBox="0 0 '+(cols*gap+2)+' '+(left>12?50:26)+'" aria-hidden="true">'+dots+'</svg>':'<b>ぴったり！ あまり ０</b>';
     caption.textContent=pending.length?'あと '+(b-pending.length)+'そう　のこり '+left:more?rows+'こずつ　のこり '+left:rows+'こずつ　あまり '+left
   }
   const split=!more&&left>0;
   tools(...(b>0&&b<=8?[...(a>1?['fewer166']:[]),...(a<24?['more166']:[])]:[]),...(more||rows?['deal']:[]),...(split?['parts']:[]),...(more||rows?['undo']:[]),'resume');
   find('parts').textContent=fraction?'あまりへ':'わけて みる';
   find('parts').setAttribute('aria-pressed',String(!!fraction));
   find('deal').textContent=more?pending.length?'のこりの ふねに くばる':'１こずつ くばる':'もういちど';
   find('deal').dataset.rounds=rows;
   find('deal').classList.toggle('short161',split);
   find('undo').disabled=!deal.history.length;
 }
 function deliver(k){
   if(!deal)return;
   const {a,b,rows,pending,history}=deal;
   if(rows*b+b>a){if(k==null)divide(a,b);return}
   if(pending.includes(k))return;
   history.push({rows,pending:pending.slice()});
   if(k!=null)pending.push(k);
   if(k==null||pending.length===b){deal.rows++;deal.pending=[]}
   dealArt();if(k==null)sfx('click');else Feel.playTouch('place')
 }
 function divide(a,b){
   releaseStar();
   deal={a,b,rows:0,pending:[],parts:false,history:[]};
   drawing.setAttribute('hidden','');sky.hidden=false;fleet.replaceChildren();
   const wide=b<=3?b:Math.ceil(b/2);
   fleet.style.setProperty('--cols',wide);
   fleet.style.setProperty('--lines',b>3?2:1);
   fleet.classList.toggle('two161',b>3);
   for(let i=0;i<b;i++)galley(i);
   dealArt()
 }
 function drawResult(sum){
   const {a,b,sym,total}=sum,x=num(a),y=num(b);
   deal=null;
   if(sym==='÷'&&small(a)&&small(b)&&x<=24&&y>0&&y<=8){
     divide(x,y);return
   }
   if(small(total)&&small(a)&&small(b)&&sym!=='÷'){
     const qty=sym==='−'?x:num(total),start=sym==='＋'?x:sym==='−'?num(total):-1;
     if(qty>0&&!(sym==='×'&&Math.max(x,y)>12))paint(constellation(qty,start,sym==='−',sym==='×'?Math.max(1,x):6),sym==='×'?x+'こを '+y+'くみ':sym==='＋'?x+'こに '+y+'こ たしたよ':x+'こから '+y+'こ ひいたよ');
     else places(total)
   }else places(total);
   tools('receipt','increase','pin',...(recent.length>1?['pair157']:[]));
   if(small(total)&&num(total)>=4&&sym!=='÷'){
     // Keep the expression unchanged while the child reorganises the same stars.
     let groups=0;
     const count=num(total),layouts=[5,2,3,4].filter(k=>k<=count);
     const original=drawing.innerHTML,description=caption.textContent;
     const toggle=document.createElement('button');
     toggle.type='button';toggle.className='regroup163';
     const update=()=>toggle.textContent=groups===layouts.length?'↶ もとの え':'↻ '+layouts[groups]+'こずつに';
     toggle.onclick=()=>{
       if(groups===layouts.length){
         groups=0;drawing.innerHTML=original;
         caption.firstChild.nodeValue=description;
         drawing.setAttribute('aria-label',description)
       }else{
         const k=layouts[groups++],tail=count%k,sets=Math.floor(count/k);
         const msg=k+'こずつ '+sets+'くみ'+(tail?' と '+tail+'こ':'');
         const cols=k,rows=Math.ceil(count/k),unit=Math.min(38,162/rows);
         let art='';
         for(let j=0;j<rows;j++){
           const len=Math.min(k,count-j*k),x=140-(cols/2)*unit,y=90+(j-rows/2)*unit;
           art+='<rect x="'+x+'" y="'+(y+1)+'" width="'+(unit*len)+'" height="'+(unit-2)+'" rx="'+unit*.36+'" fill="#13294c" stroke="'+(len===k?'#a9dfea':'#ffd683')+'"/>';
           for(let i=0;i<len;i++)art+=dot(x+unit*(i+.5),y+unit*.50,len===k?'#ffe08d':'#85f5ec',unit/35)
         }
         drawing.innerHTML=art;drawing.setAttribute('aria-label',msg);caption.firstChild.nodeValue=msg
       }
       update();Feel.click()
     };
     update();caption.append(toggle)
   }
 }
 function drawLive(){
   deal=null;
   const right=here();
   if(quiz){
     tools();paint(hero(),quiz.build?'しきを つくろう':'どんな こたえに なるかな？')
   }else if(!input&&!acc&&!answer)drawProblem();
   else if(!input&&!acc&&last&&answer&&equal(last.total,answer))drawResult(last);
   else{
      tools(...(last?['receipt','pin']:[]));
      if(acc&&!input)places(acc);else places(right)
   }
 }
 function show(after=false){
   const text=input||display(answer||acc||read(0)).value;
   disp.textContent=text;disp.classList.toggle('small',text.length>10);disp.classList.toggle('tiny',text.length>17);
   for(const b of pad.querySelectorAll('.op'))b.setAttribute('aria-pressed',b.textContent===op);
   find('history157').hidden=!!quiz||!recent.length;
   find('idea').classList.toggle('hidden',!quiz||quiz.build);
   find('point').disabled=!!(quiz&&!quiz.build)||input.includes('.');
   const target=quiz?.ans;
   if(quiz?.build){
     const partial=acc&&op&&input?compute(acc,op,rightValue()):acc||here();
     let diff=partial?compute(read(target),'−',partial):null;
     quizText.textContent='めざせ '+target+(diff&&fits(diff)?(!diff.n?'　ぴったり？':'　あと '+(diff.n>0?'＋':'')+label(diff)):'')
   }
   note(after&&last&&!quiz?last.label:acc&&op?label(acc)+' '+op+' '+(input||'□'):input||(quiz?'こたえを いれてね':'すうじを おしてね'));
   drawLive()
 }
 function rightValue(){return read(input||0)}
 function digit(k){
   if(k==='.'&&(input.includes('.')||(quiz&&!quiz.build)))return;
   if(k!=='.'&&input.replace(/[.-]/g,'').length>=8){set('いれられるのは ８けたまでだよ');return}
   if(k==='.')input=(input||'0')+'.';
   else input=input==='0'?k:input+k;
   answer=null;clearTimeout(timer);if(!quiz)quizText.textContent='';
   if(PREF.sound)tone(350+(+k||0)*24,0,.055,'triangle',.08);
   show();set(quiz&&!quiz.build?'できたら ＝ を おそう':op?'＝ で たしかめよう':'＋　−　×　÷　どれに する？')
 }
 function operator(s){
   clearTimeout(timer);if(!quiz)quizText.textContent='';
   if(quiz&&!quiz.build){set('こたえと ＝ を おそう');return}
   const replace=op&&!input;
   if(!replace){
     const n=op?compute(acc,op,rightValue()):here();
     if(!n){zero();return}
     if(!available(n))return;
     acc=n;answer=null
   }
   op=s;input='';show();set(replace?s+' に かえたよ':names[s]+'　つぎの かずは？');sfx('click')
 }
 function zero(){
   input='';show();disp.textContent='？';set('０では われないよ。ほかの かずを おそう')
 }
 function back(){
   if(input){input=input.slice(0,-1);if(input==='-')input=''}
   else if(op){op='';answer=acc;acc=null}
   else if(answer){
     const val=display(answer);
     input=val.about||val.value.includes('/')||val.value.length>8?'':val.value.slice(0,-1);
     if(input==='-')input='';answer=null
   }
   show();set('１つ もどしたよ');sfx('pop')
 }
 function reset(){
   clearTimeout(timer);if(!quiz)quizText.textContent='';blank();deal=null;show();set(quiz?'もんだいに ちょうせん！':'じゆうに けいさん しよう')
 }
 const format=(a,sym,b,total)=>{
   const {value,about}=display(total),sign=about?'≈':'＝';
   const parts=[label(a),sym,label(b),sign,value];
   return {a,sym,b,total,parts,label:parts.join(' '),about,value}
 };
 function eq(compare=false,reopen=null){
   if(!reopen&&((!op||!input)&&quiz?.build)){set('２つの かずを ＋ や − で つなごう');return}
   if(!reopen&&quiz&&!quiz.build&&!input){set('こたえを いれてね');return}
   if(!reopen&&op&&!input){disp.textContent='？';set('□に はいる かずを おそう');return}
   if(!reopen&&!op&&!quiz){if(answer&&last&&equal(answer,last.total)){show(true);return}set('＋　−　×　÷　を つかおう');return}
   const a=reopen?.a||acc,sym=reopen?.sym||op,b=reopen?.b||rightValue(),total=sym?compute(a,sym,b):b;
   if(!total){zero();return}
   if(!available(total))return;
   if(quiz){
     const q=quiz;
     if(!equal(total,read(q.ans))){
       q.retry=true;
       const hint=num(total)<q.ans?'もうすこし おおきい かずだよ':'もうすこし ちいさい かずだよ';
       if(!q.build)blank();
       else{answer=total;acc=null;op=input=''}
       show();disp.textContent=display(total).value;note(sym?format(a,sym,b,total).label:'もういちど');
       set(hint);speak(hint,'ja-JP');sfx('pop');return
     }
     PLAY_STARS.event('calc');quiz=null;blank();answer=total;
     if(sym)keep(format(a,sym,b,total));else last=null;
     show(!!sym);quizText.textContent='✓ せいかい！';set('できたね！　'+q.ans+' に なったよ');
     if(!sym){note(q.a+' '+q.sym+' '+q.b+' ＝ '+q.ans);places(total)}
     timer=setTimeout(()=>{if(!quiz)quizText.textContent=''},2500);
     sfx('yay');if(!q.build&&(q.retry||q.help))Coach.speak(Coach.praise(q));else ModeCoach.praise('yayCalc');
     return
   }
   clearTimeout(timer);quizText.textContent='';
   const sum=format(a,sym,b,total);keep(sum);
   blank();answer=total;show(true);
   const remainder=sym==='÷'&&a.d===1n&&b.d===1n&&a.n>=0n&&b.n>0n&&a.n%b.n?
        (a.n/b.n)+' あまり '+(a.n%b.n):'';
   set(pin&&!equal(pin.total,total)?'くらべて みよう！':pin&&pin.label!==sum.label?'こたえは おなじ！':remainder?remainder+(sum.about?'　≈ は およそ':''):sum.about?'≈ は およそ '+sum.value:compare?'どこが かわった？':'こたえは '+sum.value+'！');
   sfx(compare?'click':'star');
   if(sum.value.length<14&&!sum.value.includes('/'))speak('こたえは、'+(sum.about?'およそ、':'')+sum.value,'ja-JP',.82)
 }
 function keep(s){
   last=s;recent.unshift(s);if(recent.length>3)recent.pop();
   find('pin').textContent=pin?'のこした しき':'しきを のこす';
   find('pin').setAttribute('aria-pressed',String(!!pin))
 }
 function change(s){
   const {d,row,msg}=Fine.panel('かずを ひとつ かえてみよう');
   row.classList.add('adjust161');let l=s.a,r=s.b;
   function part(first){
     const group=document.createElement('div'),number=document.createElement('b');
     const adjust=n=>{if(first){l=plus(l,n);r=s.b}else{l=s.a;r=plus(r,n)}update()};
     for(const n of [-10,-1,0,1,10])if(n)btn(group,n<0?'−'+(-n):'＋'+n,()=>adjust(n));else group.append(number);
     row.append(group);return number
   }
   const one=part(true);row.append(document.createTextNode(s.sym));const two=part(false);
   const submit=btn(row,'＝ くらべる',()=>{d.close();eq(true,{a:l,b:r,sym:s.sym})});
   function update(){
     one.textContent=label(l);two.textContent=label(r);
     const v=compute(l,s.sym,r);
     submit.disabled=!fits(v)||!fits(l)||!fits(r);
     msg.textContent=!v?'０では われないよ':submit.disabled?'おさまらないよ':'まえは '+s.label
   }
   update()
 }
 function compare(a,b,locked=false){
    const {row,msg,d}=Fine.panel('どこが かわった？');
    row.classList.add('change161');
    [a,b].forEach(s=>{
       const line=btn(row,'',()=>{d.close();eq(true,s)});
       s.parts.forEach((v,i)=>{
         const span=document.createElement('span');span.textContent=v;
         span.classList.toggle('mark',a.parts[i]!==b.parts[i]);line.append(span)
       });
    });
    const diff=compute(b.total,'−',a.total),q=display(diff);
    msg.textContent=diff.n===0n?'こたえは おなじ！':(q.about?'およそ ':'')+(diff.n>0n?'＋':'')+q.value+'　かわったよ';
    if(locked)btn(row,'のこした しきを はずす',()=>{pin=null;find('pin').textContent='しきを のこす';find('pin').setAttribute('aria-pressed','false');d.close()});
    if(a.total.d===1n&&b.total.d===1n&&Math.max(Math.abs(num(a.total)),Math.abs(num(b.total)))<100)Fine158.line(row,num(a.total),num(b.total))
 }
 function history(){
   const {row,d,msg}=Fine.panel('さっきの しき');
   row.classList.add('change161');
   recent.forEach((s,i)=>{
     const line=btn(row,'',()=>{d.close();change(s)});
     s.parts.forEach((v,j)=>{
       const span=document.createElement('span');span.textContent=v;
       span.classList.toggle('mark',!!recent[i+1]&&recent[i+1].parts[j]!==v);line.append(span)
     })
   });msg.textContent='さわると かずを かえられるよ'
 }
 function example(sym){
   quiz=null;quizText.textContent='';blank();acc=read(sym==='÷'?7:5);op=sym;input=sym==='÷'?'3':'2';
   show();set('＝ は どうなる？　おしてみよう')
 }
 function action(name,id,fn){actions.push(btn(tool,name,fn,id))}
 action('５ ＋ ２','example',()=>example('＋'));
 function share166(n,divisor=3){
   quiz=null;quizText.textContent='';blank();acc=read(n);op='÷';input=String(divisor);eq()
 }
 action('７ ÷ ３','divide',()=>share166(7));
 action('−１','fewer166',()=>share166(deal.a-1,deal.b));action('＋１','more166',()=>share166(deal.a+1,deal.b));
 action('↶ しきを かえる','receipt',()=>change(last));
 action('＋１だけ かえる','increase',()=>{
   if(!last)return;const n=plus(last.b,1);
   if(!fits(n)||!n.n&&last.sym==='÷'){change(last);return}
   eq(true,{...last,b:n})
 });
 action('しきを のこす','pin',()=>{if(pin)compare(pin,last,true);else {pin=last;find('pin').setAttribute('aria-pressed','true');find('pin').textContent='のこした しき';set('つぎの しきと くらべよう')}});
 action('ふたつの しき','pair157',()=>compare(recent[1],last));
 action('１こずつ くばる','deal',()=>deliver(null));
 action('わけて みる','parts',()=>{if(deal){deal.parts=!deal.parts;dealArt();sfx('drop')}});
 action('↶ もどす','undo',()=>{if(deal?.history.length){Object.assign(deal,deal.history.pop(),{parts:false});dealArt();sfx('pop')}});
 action('しきを かえる','resume',()=>{deal=null;tools('receipt','increase','pin',...(recent.length>1?['pair157']:[]));places(last.total)});
 const ri=(min,max)=>min+Math.floor(Math.random()*(max-min+1));
 find('quizbtn').onclick=()=>{
   const pace=PlayLevel.value('calc');
   let m=['add','sub','mul','div'][ri(0,3)],a,b,ans;
   if(pace<0){m='add';a=ri(1,4);b=ri(1,5-a)}
   else if(m==='add'){a=pace?ri(100,699):ri(10,99);b=pace?ri(100,299):ri(10,99)}
   else if(m==='sub'){a=pace?ri(400,999):ri(20,99);b=pace?ri(100,399):ri(10,a)}
   else if(m==='mul'){a=pace?ri(11,29):ri(2,12);b=pace?ri(11,19):ri(2,9)}
   else{b=pace?ri(11,25):ri(2,9);a=b*(pace?ri(11,25):ri(2,12))}
   const sym=({add:'＋',sub:'−',mul:'×',div:'÷'})[m];
   ans=num(compute(read(a),sym,read(b)));
   const q=quiz={m,a,b,ans,sym};
   quizText.textContent=a+' '+sym+' '+b+' ＝ ？';
   const clue=find('idea');clue.textContent='★ ヒント';
   Coach.buttonStep(clue,ModeCoach.calculation(q),t=>{if(quiz===q){q.help=true;set(t)}});
   reset();speak(a+names[sym]+b+' は？','ja-JP',.82)
 };
 find('make').onclick=()=>{quiz={build:true,ans:ri(3,PlayLevel.value('calc')<0?5:30)};reset();set('どんな しきで できるかな？')};
 find('bread').onclick=()=>Discover.receipt((paid,total)=>{
   find('free').click();acc=read(paid);op='−';input=String(total);show();set('＝ で おつりを たしかめよう')
 });
 find('free').onclick=()=>{quiz=null;quizText.textContent='';reset()};
 find('history157').onclick=history;
 find('point').onclick=()=>digit('.');
 find('back').onclick=back;
 const go=k=>{
   if(k==='=')eq();
   else if(k==='C'){sfx('pop');reset()}
   else if(k in names)operator(k);
   else digit(k)
 };
 for(const key of '789÷456×123−C0=＋'){
   const b=btn(pad,key,()=>go(key));
   b.className='clbtn'+(key in names?' op':key==='C'?' cl':key==='='?' eq':'');
   b.setAttribute('aria-label',names[key]||({C:'ぜんぶ けす','=':'けいさんする'})[key]||key)
 }
 function keydown(e){
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;
   const k=({'+':'＋','-':'−','*':'×','/':'÷',Enter:'=',Escape:'C'})[e.key]||e.key;
   if(e.key==='Enter'&&e.target.closest?.('button'))return;
   if(k==='Backspace'){e.preventDefault();back()}
   else if(k.length===1&&'0123456789.＋−×÷=C'.includes(k)){e.preventDefault();go(k)}
 }
 window.StarCounter={
    enter(){if(!awake){awake=true;reset()}document.addEventListener('keydown',keydown)},
    leave(){releaseStar();document.removeEventListener('keydown',keydown);clearTimeout(timer);if(!quiz)quizText.textContent=''}
 }
})();
