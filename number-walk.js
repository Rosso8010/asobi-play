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
 return {signed,after,pair}
})();
