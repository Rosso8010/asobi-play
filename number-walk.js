/* A number line is a path. The same distance on either side of 0
   uses the same width. Only the next footstep can advance the guide. */
'use strict';
window.NumberWalk=(()=>{
 const n=x=>String(x).replace('-','−');
 const btn=(host,text,fn,cls)=>{const b=Playroom.btn(host,text,fn);if(cls)b.className=cls;return b};
 const star='<svg viewBox="0 0 64 61" aria-hidden="true"><path d="M29 5Q32 0 35 5L43 20 58 23Q64 24 60 29L49 40 51 55Q52 61 46 58L32 50 18 58Q12 61 13 55L15 40 4 29Q0 24 6 23L22 20Z" fill="#ffcf56" stroke="#a45b27" stroke-width="2.5"/><path d="M14 27L25 25L30 16" stroke="#fff6bb" stroke-width="4" stroke-linecap="round" fill="none"/><g fill="#3d2749"><circle cx="23" cy="32" r="3"/><circle cx="41" cy="32" r="3"/></g><path d="M28 37q4 6 8 0" fill="none" stroke="#3d2749" stroke-width="3" stroke-linecap="round"/></svg>';
 function signed(q,box,alive,explain){
    const dir=q.m==='sub'?-1:1,aim=q.b,target=q.result,
       through=q.a*target<=0,zeroStep=Math.abs(q.a),hint=document.getElementById('ks-hint');
    const min=Math.min(-1,q.a,target),max=Math.max(1,q.a,target),
      left=min<-5?min:max>5?min:-5,right=max>5?max:min<-5?max:5;
    let steps=0;
    const panel=document.createElement('div');panel.className='walk161';
    panel.innerHTML='<div class="walkPath161" role="group" aria-label="かずの みち"></div><div class="walkRow161"><strong role="status"></strong></div>';
    const track=panel.firstChild,row=panel.lastChild,status=row.firstChild;
    const marks=[];
    for(let i=left;i<=right;i++){
      const b=btn(track,n(i),()=>goTo(i),i===0?'zero':i<0?'below':'above');
      b.dataset.position=i;
      b.setAttribute('aria-label',String(i).replace('-','マイナス '));
      marks.push(b)
    }
    const guide=document.createElement('div');guide.className='walker161';guide.innerHTML=star;
    const undo=btn(row,'↶ １ぽ',()=>walk(steps-1),'reverse161');
    const jump=btn(row,'０まで',()=>walk(zeroStep),'zero161');
    jump.hidden=!through||zeroStep<2;
    function goTo(i){
      if(!alive())return;
      const proposed=(i-q.a)*dir;
      if(proposed===steps+1&&proposed<=aim||proposed>=0&&proposed<steps){walk(proposed);return}
      if(proposed===steps&&steps===aim){explain('こんどは こたえを おしてね');return}
      const tip=proposed<=steps?'たすと みぎ。ひくと ひだりだよ':'ひとつ となりに とんでみよう';
      explain(tip)
    }
    function walk(value){
       if(!alive()||value<0||value>aim)return;
       steps=value;q.helped=true;
       draw();sfx(steps===aim?'star':'pop')
    }
    function draw(){
      const pos=q.a+steps*dir;
      q.atGoal=steps===aim;panel.dataset.step=steps;panel.dataset.pos=pos;
      const side=dir<0?'←':'→';
      for(const [index,b] of marks.entries()){
        const i=index+left;
        b.classList.toggle('origin',i===q.a);
        b.classList.toggle('visited',(i-q.a)*dir>=0&&(i-q.a)*dir<steps);
        if(i===pos){b.append(guide);b.setAttribute('aria-current','step')}else b.removeAttribute('aria-current');
        b.classList.toggle('near',steps<aim&&i===pos+dir)
      }
      status.textContent=q.atGoal?'いま '+n(pos)+'　こたえを おそう':through&&pos===0?'０に ついた！ あと '+(aim-steps)+'ほ '+side:n(q.a)+' から '+side+'　'+steps+' / '+aim+' ほ';
      hint.textContent=q.atGoal?'はじめに もどす':dir<0?'← １ぽ すすむ':'１ぽ すすむ →';
      undo.disabled=!steps;jump.disabled=steps>=zeroStep;
      if(steps)explain(q.atGoal?'うごいた ぶんだけ かずが かわったね':pos===0?'０の むこうは どんな かず？':pos<0?'０より ひだりは マイナスだよ':'０より みぎに いるね');
      else explain('ほしの となりの しるしを おそう')
    }
    q.walk=()=>walk(steps===aim?0:steps+1);
    box.replaceChildren(panel);draw()
 }
 function after(q,host){
    const diff=q.m==='sub'?-1:1;
    // Stop one step to either side of the previous landing.
    const delta=q.b>1&&Math.random()<.5?-1:1;
    const next=q.result+diff*delta,b=q.b+delta;
    const sign=q.m==='sub'?'−':'＋';
    const tip=document.createElement('div'),pick=document.createElement('div');
    tip.setAttribute('role','status');pick.className='ks-compare-choices';
    const title=document.createElement('strong');
    title.textContent=n(q.a)+' '+sign+' '+b+' ＝ ？';
    tip.textContent=n(q.result)+' の どちらがわに つく？';
    host.append(title,tip,pick);
    for(const way of [-1,1]){
      btn(pick,way<0?'← ひだり':'みぎ →',()=>{
       if(way!==Math.sign(next-q.result)){
         tip.textContent=(q.m==='sub'?'ひだり':'みぎ')+'に すすむ かずが １ぽ '+(delta>0?'ふえたよ':'へったよ');
         sfx('pop');return
       }
       title.textContent=n(q.a)+' '+sign+' '+b+' ＝ '+n(next);
       tip.textContent=n(q.result)+' より １ぽ '+(way<0?'ひだり':'みぎ')+'に ついたね！';
       sfx('star');pick.replaceChildren();Fine158.line(pick,q.result,next)
      },'actbtn')
    }
 }
 function pair(q,box,show){
   const sign=q.m==='add'?'＋':'−';
   const group=document.createElement('div');group.className='bundles161';
   function tile(value){
     const tens=Math.floor(value/10),ones=value%10;
     return '<span class="wood161"><em>'+value+'</em><span class="abacus161" aria-hidden="true">'+
       '<i class="tenBar161"></i>'.repeat(tens)+'<span>'+'<i class="bead161"></i>'.repeat(ones)+'</span></span></span>'
   }
   const flip=btn(group,'',show,'openBundles161');
   flip.innerHTML=tile(q.a)+'<strong>'+sign+'</strong>'+tile(q.b)+'<b>10と１に<br>わけよう ›</b>';
   flip.setAttribute('aria-label',q.a+' '+sign+' '+q.b+'。10の たばと １に わける');
   box.append(group)
 }
 // One physical piece, one contribution. Tapping, sliding and taking the
 // suggested batch use the same ledger. This desk never grades the question.
 function split(q,host,alive,tell,allTens){
   const plus=q.m==='add',op=plus?'＋':'−',dir=plus?1:-1,verb=plus?'たす':'ひく';
   const desk=document.createElement('div');
   desk.className='bundleDesk164';
   desk.innerHTML='<div class="countBowl164"><output><small></small><strong></strong></output><span aria-hidden="true">←</span></div>'+
     '<div class="pieces164"><div class="bars164"></div><div class="beads164"></div></div>'+
     '<div class="pieceGuide164"><b class="piecesLeft164"></b></div>';
   const bowl=desk.firstChild,out=bowl.firstChild,tray=desk.children[1],route=desk.lastChild;
   const undo=btn(desk,'↶ もどす',back,'undoPiece164');
   const hint=btn(route,'',guide,'group164');
   const bits=[],steps=[];
   let proposal=[],now=q.a,revealed=false;
   function make(unit,count,where){
     for(let i=0;i<count;i++){
       const b=btn(where,String(unit),()=>take([b]),unit===10?'ten-step':'unit164');
       b.dataset.unit=unit;
       b.setAttribute('aria-label',(i+1)+'こめの '+unit+'を '+verb);
       bits.push(b)
     }
     where.hidden=!count
   }
   make(10,Math.floor(q.b/10),tray.firstChild);
   make(1,q.b%10,tray.lastChild);
   const total=list=>list.reduce((sum,b)=>sum+Number(b.dataset.unit),0);
   const remaining=unit=>bits.filter(b=>!b.disabled&&Number(b.dataset.unit)===unit);
   function paint(){
     const rods=remaining(10),seeds=remaining(1),left=rods.length*10+seeds.length;
     const before=steps.at(-1),amount=before?total(before):0;
     now=q.a+dir*(q.b-left);
     desk.dataset.now=now;
     desk.dataset.stage=left?'working':revealed?'seen':'predict';
     out.firstChild.textContent=before?(now-dir*amount)+' '+op+' '+amount+' ＝':'はじめの かず';
     out.lastChild.textContent=left||revealed?now:'？';
     undo.disabled=!before;
     route.firstChild.textContent=!before?q.b+' ＝ '+rods.length*10+' ＋ '+seeds.length:
       left?'あと '+left:revealed?'ぜんぶ できたね':'いくつかな？';
     const bridge=plus?(10-now%10)%10:now%10;
     // Never use a shortcut to finish the whole problem in one step.
     if(!left){
       proposal=[];hint.textContent=revealed?'もういちど':'たしかめる'
     }else{
       if(rods.length>1&&seeds.length)proposal=rods;
       else if(bridge>0&&bridge<=seeds.length&&bridge<left)proposal=seeds.slice(0,bridge);
       else proposal=[rods[0]||seeds[0]];
       hint.textContent=(proposal.length>1?'まとめて ':'つぎは ')+op+total(proposal)
     }
   }
   function take(list){
     if(!alive()||!desk.isConnected||!list.length||list.some(b=>b.disabled))return;
     q.helped=true;
     list.forEach(b=>b.disabled=true);
     steps.push(list);paint();
     Feel.playTouch('place');
     if(!proposal.length)tell('さいごの かずを かんがえてみよう','guide');
     else if(total(remaining(1))===q.b%10&&!remaining(10).length)allTens();
     else tell(now%10===0?'きりの いい かずに なったね！':'１と 10、つぎは どっち？','guide')
   }
   function back(){
     if(!alive()||!steps.length)return;
     steps.pop().forEach(b=>b.disabled=false);
     revealed=false;paint();Feel.playTouch('tick');
     tell('ひとつ もどしたよ。べつの じゅんばんも いいね','guide')
   }
   function guide(){
     if(!alive())return;
     if(proposal.length){take(proposal);return}
     if(revealed){
       steps.length=0;bits.forEach(b=>b.disabled=false);revealed=false;
       tell('１からでも 10からでも いいよ','guide')
     }else{
       revealed=true;tell('おなじ かずを さがそう','guide')
     }
     paint();Feel.playTouch('tick')
   }
   Feel.carry(tray,'button[data-unit]',b=>{
     if(!alive())return;
     const token=document.createElement('b'),r=bowl.getBoundingClientRect();
     token.className='cash164drag';token.textContent=op+b.dataset.unit;
     desk.append(token);b.classList.add('held164');bowl.classList.add('aim164');
     Feel.playTouch('lift');
     const within=e=>e&&e.clientX>=r.left-9&&e.clientX<=r.right+9&&e.clientY>=r.top-9&&e.clientY<=r.bottom+9;
     let ready=false;
     return {
       move(e){
         const next=within(e);
         if(next!==ready){
           ready=next;bowl.classList.toggle('land164',ready);
           if(ready)Feel.playTouch('tick')
         }
         // Rest on the outer lip so neither the fingertip nor the tile hides the running amount.
         const x=ready?r.left+r.width/2:e.clientX,y=ready?r.top-7:e.clientY-17;
         token.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-100%)'
       },
       stop(e){
         b.classList.remove('held164');bowl.classList.remove('aim164','land164');token.remove();
         if(within(e))take([b])
       }
     }
   });
   paint();host.append(desk)
 }
 return {signed,after,pair,split}
})();
