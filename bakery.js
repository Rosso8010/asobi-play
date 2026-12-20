/* Bakery till. All values are whole yen. The till is separate from the star wallet. */
const BakeryTill=(()=>{
  const sum=a=>a.reduce((s,n)=>s+n,0),pick=a=>a[Math.floor(Math.random()*a.length)];
  const coins=level=>level<=2?[10]:level===4?[1,5,10,50,100]:level===6?[10,50,100,500]:[10,50,100];
  function split(value,denoms){
    const out=[];
    for(const d of denoms.slice().reverse())while(value>=d){out.push(d);value-=d}
    if(value)throw Error('Unrepresentable payment');
    return out;
  }
  function choices(n,step){
    const first=Math.max(step,n-step*Math.floor(Math.random()*3));
    const a=[first,first+step,first+2*step];
    for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a;
  }
  function order(level,index,first=false){
    let items,payment,extra=0;
    const kind=index<3?index:Math.floor(Math.random()*3);
    if(level<=2){
      const p=first?80:level===1?pick([40,50,60,70]):pick([40,50,60,70,80,90]);
      items=[p];payment=p+[0,-1,1][kind]*(level===1?10:pick([10,20,30]));
    }else if(level===3){
      const price=pick([120,130,140,160,170,180]);
      items=[price];payment=[200,price,100][kind];
    }else if(level===4){
      const p=pick([87,73,96,68,92,84]);
      items=[p];payment=[100,Math.floor(p/10)*10,p][kind];
    }else if(level===5){
      const pair=pick([[120,90,50],[170,100,100],[130,100,50],[180,150,50]]);
      items=[pair[0]];payment=pair[1];extra=kind===1?items[0]-payment:pair[2];
    }else{
      items=pick([[80,120],[130,170],[180,140],[110,130],[150,200]]);
      payment=[500,sum(items)-50,1000,sum(items)][index<4?index:Math.floor(Math.random()*4)];
    }
    const total=sum(items),missing=Math.max(total-payment,0);
    if(missing&&!extra)extra=level===6&&index>3&&Math.random()<.5?100:missing;
    const paid=split(payment,level===1?[10]:[1,5,10,50,100,500,1000]);
    return {items,level,total,paid,extra,initial:payment,returned:[],tray:[],phase:level===6?'total':'compare',
      options:choices(total,10),added:false};
  }
  function delta(q){return sum(q.paid)-q.total}
  function answer(q){
    const d=delta(q);
    switch(q.phase){
      case 'total':return q.total;
      case 'compare':return d<0?'short':d===0?'exact':'over';
      case 'ask':return -d;
      case 'change':return d;
    }
  }
  function take(q,a){
    const d=delta(q);
    if(q.phase==='done')return false;
    if(q.phase==='hand'){
      if(a!=='hand'||d!==sum(q.returned))return false;
      q.phase='done';return true;
    }
    if(q.phase==='change'){
      if(a!=='pay'||sum(q.tray)!==d)return false;
      q.returned=q.tray;q.tray=[];q.phase='hand';return true;
    }
    if(a!==answer(q))return false;
    if(q.phase==='total')q.phase='compare';
    else if(q.phase==='ask'){
      q.paid.push(...split(q.extra,[1,5,10,50,100]));
      q.added=true;q.phase='compare';
    }else if(q.level===1){
      if(d<0){q.paid.push(q.extra);q.added=true}
      if(d>0)q.returned=[d];
      q.phase='hand';
    }else if(d<0){q.phase='ask';q.options=choices(-d,q.level===4?1:10)}
    else q.phase=d?'change':'hand';
    return true;
  }
  return {sum,coins,split,order,delta,answer,take};
})();
const Bakery=(()=>{
  'use strict';
  const {sum,coins,split,order,delta,answer,take}=BakeryTill;
  const lines={
  "start0": "いらっしゃいませ！ おかねと ねだんを くらべよう！",
  "compare0": "ねだんと、おあずかり。どっちが おおいかな？",
  "compare1": "おなじなら ぴったり。すくないなら あとすこし。おおいなら おつりだよ。",
  "ask0": "あと いくら もらえば いいかな？",
  "ask1": "あずかった おかねから、ねだんまで かぞえてみよう。",
  "ask2": "えらんだ きんがくを、いまの おかねに たすと どうかな？",
  "extra0": "おかねが ふえたよ！ もういちど くらべよう！",
  "change0": "レジから おつりを えらんでね！",
  "change1": "ねだんから、おあずかりまで あと いくらかな？",
  "change2": "おおきい おかねから おいてみよう。タップすると もどせるよ。",
  "more0": "もうすこし たしてみよう！",
  "less0": "すこし もどしてみよう！",
  "total0": "ふたつの パンを たすと いくらかな？",
  "total1": "じゅうえんが いくつ あるかな？",
  "total2": "ひとつめの ねだんから、じゅうえんずつ たしてみよう。",
  "hand0": "ぴったり！ パンを わたそう！",
  "hand1": "おつりを わたせたね！ パンを どうぞ！",
  "retry0": "おかねは そのまま。もういちど みてみよう！",
  "yay0": "ぴったりって わかったね！ おみごと！",
  "yay1": "たりない ぶんを つたえられたね！",
  "yay2": "すごーい！ おつりが ぴったりなのだ！",
  "yay3": "あとから もらった ぶんも かぞえられたね！",
  "yay4": "やったー！ すてきな てんいんさんなのだ！",
  "yay5": "わあ！ おきゃくさんが にっこりだね！",
  "finish0": "おしごと おつかれさま！ また あそぼうね！",
  "exact0": "ねだんと おなじだね！",
  "guide0": "おてほんを みながら、じぶんで やってみよう！",
  "demo0": "たりない ぶんを もらえたよ！",
  "demo1": "おおい ぶんを おかえししたよ！"
};
  const levels=['くらべよう','はじめての レジ','いろんな こうか','こまかい おかね','もう 1まい！','まとめがい'];
  const examples=['60えんに 50えん。どうする？','10えんずつ おつりを つくろう','50えんと 10えんを あわせよう','1えんと 5えんも つかうよ','おかねが ふえたら もういちど','パン 2つの ねだんを たそう'];
  const breads=['しおパン','メロンパン','いちごパン','あんパン'];
  const svg=(body,box='0 0 160 132')=>'<svg viewBox="'+box+'" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  const path=(d,fill,stroke='none',w=3)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const dot=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const oval=(x,y,w,h,f)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${f}"/>`;
  const edge='#683926',ink='#432c33',cream='#fff4d9';
  function face(happy){
    return oval(47,82,10,6,'#fa9987')+oval(113,82,10,6,'#fa9987')+
      (happy?path('M51 74q7-13 15 0m28 0q7-13 15 0','none',ink,5):
       '<g class="bk-eyes">'+[58,102].map(x=>oval(x,71,5.3,6.8,ink)+dot(x-1,69,1.8,'white')).join('')+'</g>')+
      (happy?path('M71 80Q80 83 89 80Q87 99 74 91Z','#eb6e72',ink):path('M74 79Q80 88 86 79','none',ink,4));
  }
  function friend(which,happy){
    const f=['#fff7ec','#efa95d','#c18862','#fffdf7'][which];
    let ears='';
    for(const s of [1,-1]){
      const c=which===3?ink:f;
      ears+='<g transform="translate('+(s<0?160:0)+' 0) scale('+s+' 1)">'+
       (which===0?path('M43 53C13 -9 55 -15 65 43',c,edge,4)+path('M49 43Q34 1 49 17L59 41','#feb2a6'):
        which===1?path('M25 66L26 18Q29 9 65 42',c,edge,4)+path('M35 54L34 28L55 43','#ffb9a3'):
        dot(37,40,23,ink)+dot(37,40,19,c)+dot(37,40,11,which===2?'#f2bd92':'#624858'))+'</g>';
    }
    return svg(ears+path('M22 81C19 16 137 12 138 78C140 134 20 132 22 81Z',f,edge,4)+
      (which===1?path('M64 36l6 13m9-15v13m16-11-6 13M27 77l10 2m-9 8 9-2m95-8-9 2m9 8-9-2','none','#ba6334',5):
       which===3?oval(55,72,13,15,'#786674')+oval(105,72,13,15,'#786674'):which===2?oval(80,81,23,15,'#ffdcaa'):'')+face(happy)+
       '<g class="bk-paws">'+[40,120].map(x=>oval(x,116,16,12,edge)+oval(x,115,13,10,f)).join('')+'</g>');
  }
  function clerk(happy){
    return svg(path('M69 25Q80 3 91 25L105 46L134 50Q156 52 141 72L119 91L123 116Q126 132 107 125L80 111L52 125Q34 132 38 114L41 91L19 70Q3 53 25 50L55 46Z','#ffd452','#ad5624',4)+
      path('M38 103L52 119L80 104L111 119L121 103Q128 135 107 125L80 111L52 125Q34 132 38 103','#ffb23e')+
      path('M49 44L44 26C20 12 51 -1 61 11C66 -1 92 -1 98 11C116 -1 143 16 116 28L111 44Z','#fffbec','#865144',3)+
      path('M49 36H111V45H49Z','#df6558')+path('M35 57l14-2','none','#fff2a6',5)+face(happy)+
      path('M80 104Q55 83 59 111T80 111Q104 133 101 107T80 104','#279887','#155550',3)+dot(80,107,6,'#62d3ad'));
  }
  function bread(i){
    const crust='#a94f24',gold='#ffb04a';
    const shape=['M9 73Q12 44 36 44Q55 20 83 24Q116 9 138 40Q165 84 120 90Q13 120 9 73',
    'M14 71C2 2 156 -11 147 69Q143 98 79 100Q25 103 14 71',
    'M21 66C16 6 129 3 140 54Q158 96 92 99Q33 104 21 66',
    'M14 68C14 0 137 0 146 64Q150 100 79 101Q22 100 14 68'][i];
    const top=[path('M36 49Q55 51 53 83M80 31Q102 40 98 76','none','#be6128',6)+path('M24 61Q28 53 31 54M47 43Q57 35 66 35M98 28Q116 23 125 34','none','#ffeb99',7)+[36,42,69,77,110,119].map((x,j)=>dot(x,63-x*.2+j%2*6,2,'#fffbea')).join(''),
      path('M23 44L76 89M50 24L116 82M87 19L139 63M22 71L78 20M49 85L116 26M91 90L137 47','none','#d0923d',4)+path('M37 37L48 30M60 23L71 21','none','#fff5a7',5),
      path('M25 61C23 11 128 1 137 53Q125 84 106 60Q98 93 79 68Q51 90 51 61Q27 74 25 61','#ff9eae','#da5965')+path('M65 31Q61 10 82 16Q110 3 100 32Q80 62 65 31','#e7464f','#b0353d')+path('M67 15L60 6L77 9L80 2L86 9L99 6L93 18','#59a866')+dot(77,24,3,'#ffc291')+dot(90,28,2,'#ffc291'),
      path('M29 54Q36 33 59 30','none','#ffc05b',8)+[0,1,2,3,4,5,6,7].map(n=>oval(83+Math.sin(n*2.4)*n*2.6,44+Math.cos(n*2.4)*n*1.5,1.8,3.6,edge)).join('')][i];
    return svg(oval(80,94,66,10,'#71371120')+path(shape,'#d6732f',crust,4)+'<g transform="translate(6 -1) scale(.92 .9)">'+path(shape,[gold,'#ffdf74',gold,'#dc772a'][i])+'</g>'+top,'0 0 160 110');
  }
  const coinStyle={1:['#f3f8f8','#b8c5cc','#445365'],5:['#ffec93','#d6a841','#785723'],10:['#ffcb99','#ce794a','#743515'],50:['#f9ffff','#a9b7c6','#3d5065'],100:['#fafcff','#b6c5cd','#36495a'],500:['#fff4b2','#dcac42','#725317']};
  function money(n){
    if(n===1000)return '<i class="bk-bill">1000</i>';
    const [a,b,c]=coinStyle[n];
    return `<i class="bk-coin ${n===5||n===50?'hole':''}" style="--hi:${a};--lo:${b};--edge:${c}">${n}</i>`;
  }
  const key='asobi-bakery-v1';
  let root,stats,q,hint,caption,voice,guest,food,count,drag,skipIndex,dialog,waitUntil=0;
  const btn=(cmd,label,kind='',attr='')=>`<button type="button" class="${kind}" data-act="${cmd}" ${attr}>${label}</button>`;
  const find=s=>root.querySelector(s);
  const yen=n=>`<strong>${n}</strong><small>えん</small>`;
  const names={short:'あと すこし',exact:'ぴったり',over:'おつり'};
  const title=()=>({total:'パンは あわせて いくら？',compare:q.added?'ふえたよ！ こんどは？':'おかねは どうかな？',ask:'あと いくら おねがいする？',change:'おつりを トレーに のせよう',hand:'パンを わたそう！',done:'ありがとう！'})[q.phase];
  const prompt=()=>({total:'total0',compare:q.added?'extra0':'compare0',ask:'ask0',change:'change0',hand:q.returned.length?q.level===1?'demo1':'hand1':q.added&&q.level===1?'demo0':'hand0'})[q.phase];
  function save(){
    try{localStorage.setItem(key,JSON.stringify(stats))}
    catch(_){root.classList.add('bk-nosave')}
  }
  function speak(k){
    if(k)RushStudio.say(lines[k],'ja-JP',.98,{keys:['%'+k]});
  }
  function message(k,text){
    caption=text||lines[k];voice=k;
    find('.bk-tip').textContent=caption;speak(k);
  }
  function piles(arr,interactive=false){
    if(!arr.length)return '<span class="bk-empty">'+(interactive?'ここに おく':'−')+'</span>';
    const groups=[...new Set(arr)].sort((a,b)=>b-a);
    const group=arr.length>(q.level===1?8:4);
    return (group?groups:arr).map(n=>{
      const size=group?arr.filter(a=>a===n).length:1;
      const body=money(n)+(size>1?`<small>×${size} <b>${size*n}えん</b></small>`:'');
      return interactive?btn('remove:'+n,body,'bk-stack',`aria-label="${n}えんを 1まい もどす"`):'<span class="bk-stack">'+body+'</span>';
    }).join('');
  }
  function actions(){
    switch(q.phase){
      case 'compare':return Object.keys(names).map((a,i)=>btn(a,'<span>'+['＋','＝','↩'][i]+'</span>'+names[a],'bk-choice '+a)).join('');
      case 'ask':case 'total':return q.options.map(n=>btn('num:'+n,yen(n),'bk-choice')).join('');
      case 'change':return btn('undo','↶ 1まい もどす','',q.tray.length?'':'disabled')+btn('clear','ぜんぶ もどす','',q.tray.length?'':'disabled')+btn('pay','おつりを わたす','bk-primary',q.tray.length?'':'disabled');
      case 'hand':return btn('hand','パンを わたす　→','bk-primary');
      case 'done':return btn('close','おみせを しめる')+btn('next',count%3?'つぎの おきゃくさん →':'もう 3にん あそぶ →','bk-primary');
    }
  }
  function tray(){
    const paying=q.phase==='change',back=paying?q.tray:q.returned;
    return `<div class="bk-label">${paying?'↑ おつり':back.length?'わたした おつり':'おつり'}<span>${yen(sum(back))}</span></div><div class="bk-piles">${piles(back,paying)}</div>`;
  }
  function render(){
    const done=q.phase==='done',paying=q.phase==='change',open=q.phase!=='hand'&&!done;
    const reg=coins(q.level).map(n=>btn('coin:'+n,money(n),'bk-slot',`aria-label="${n}えんを おく"`)).join('');
    root.innerHTML=`<div class="bk-bar">
      ${btn('home','⌂ ホーム')}<b>おみせやさん</b><span class="bk-count">きょう ${stats.today}にん</span>
      ${btn('level',q.level+'　'+levels[q.level-1]+' ⌄','bk-select')}${btn('close','へいてん')}
    </div><div class="bk-body">
      <div class="bk-awning"></div>
      <div class="bk-scene ${done?'served':''}">
       <div class="bk-guest">${friend(guest,done)}<b>${done?'ありがとう！':'くださいな'}</b></div>
       <div class="bk-order">
       <div class="bk-goods">${q.items.map((v,i)=>`<div>${bread((food+i)%4)}<span>${breads[(food+i)%4]}${q.items.length>1?'　'+v+'えん':''}</span></div>`).join('')}</div>
       <div class="bk-price">${q.items.length>1?'ごうけい':'ねだん'}<div>${yen(q.phase==='total'?'？':q.total)}</div></div></div>
       <div class="bk-clerk">${clerk(done||!open)}<b>てんいんさん</b></div>
      </div>
      <div class="bk-mat">
       <div class="bk-tray bk-paid">
        <div class="bk-label">↓ おあずかり<span>${yen(sum(q.paid))}</span></div>
        <div class="bk-piles">${piles(q.paid)}</div>
        ${q.added?`<small class="bk-add">${q.initial} ＋ ${q.extra} ＝ ${sum(q.paid)}えん</small>`:''}
       </div>
       <div class="bk-tray bk-back">${tray()}</div>
      </div>
      <div class="bk-panel">
       <div class="bk-help">${btn('repeat','♪ きく','',PREF.speech?'':'hidden')}<h2>${done&&!(count%3)?count+'にんに わたせたね！':title()}</h2>
         ${open?btn('hint','ヒント','bk-hint'):''}
       </div>
       <div class="bk-tip" role="status">${caption}</div>
       ${paying?'<div class="bk-drawer">'+reg+'</div>':''}
       <div class="bk-actions">${actions()}</div>
       <div class="bk-foot">${done?'<span>また きてね！</span>':btn('skip','べつの もんだい')}${btn('level','やさしく ／ むずかしく')}</div>
      </div>
    </div>`;
    root.dataset.phase=q.phase;
    if(done){
      const box=find('.bk-goods');
      box.innerHTML='<div class="bk-packed">'+svg(
        path('M49 56Q46 3 80 3Q114 3 111 56','none','#b76a35',9)+
        path('M19 35L142 35L135 124H27Z','#f6bd75','#ad5b2b',4)+
        path('M19 34H142V52H19Z','#ffeba7','#ad5b2b')+
        path('M76 62Q80 55 84 62L91 75L106 77Q114 78 108 85L98 95L100 108Q102 116 94 112L80 106L66 112Q58 116 60 108L62 95L52 85Q46 78 54 77L69 75Z','#ffe369','#935124')+
        dot(71,86,3,ink)+dot(89,86,3,ink)+path('M76 91Q80 96 84 91','none',ink,2))+'<span>おわたし できたよ</span></div>';
    }
  }
  function next(skip=false){
    cancelDrag();
    if(skip)skipIndex++;
    const level=stats.level,idx=stats.steps[level-1]+skipIndex;
    q=order(level,idx,level===2&&!idx);
    guest=(guest+1+Math.floor(Math.random()*3))%4;
    food=Math.floor(Math.random()*4);
    hint=0;caption=lines[prompt()];voice=prompt();render();
    find('.bk-body').scrollTop=0;
    speak(q.phase==='compare'&&!count&&!skip?'start0':voice);
  }
  function showHint(){
    if(hint<2){
      const k={ask:'ask',change:'change',compare:'compare',total:'total'}[q.phase];
      if(q.phase==='compare'&&hint===0){
        message('compare0','ねだん '+q.total+'えん　と　おあずかり '+sum(q.paid)+'えん');
      }else message(k+(q.phase==='compare'?hint:1+hint));hint++;
      find('[data-act="hint"]').textContent=hint===2?'おてほん':'つぎの ヒント';
      return;
    }
    const a=answer(q);
    let text;
    if(q.phase==='change'){
      text='たとえば　'+split(a,coins(q.level)).join(' ＋ ')+' ＝ '+a+'えん';
    }else if(q.phase==='compare')text=sum(q.paid)+'えんは ねだん'+(a==='short'?'より すくない':a==='over'?'より おおい':'と おなじ')+' → '+names[a];
    else text=(q.phase==='ask'?q.total+' − '+sum(q.paid):q.items.join(' ＋ '))+' ＝ '+a+'えん';
    message('guide0',text);
  }
  function transfer(n,source,target,i=0){
    if(PREF.calm||matchMedia('(prefers-reduced-motion: reduce)').matches||!source||!target||!source.animate)return;
    const p=source.getBoundingClientRect(),t=target.getBoundingClientRect();
    const token=document.createElement('div');token.className='bk-transfer';token.innerHTML=money(n);
    root.append(token);
    const x=p.left+p.width/2,y=p.top+p.height/2,dx=t.left+t.width/2-x,dy=t.top+t.height/2-y;
    token.style.left=(x+(i%2?18:-12)*Math.min(i,2))+'px';token.style.top=y+'px';
    const flight=token.animate([
      {transform:'translate(-50%, -50%)',opacity:1},
      {transform:'translate(-50%, -50%) translate('+dx*.55+'px,'+(dy*.55-42)+'px)',offset:.55,opacity:1},
      {transform:'translate(-50%, -50%) translate('+dx+'px,'+dy+'px)',opacity:0}
    ],{duration:320,delay:i*40,fill:'backwards',easing:'ease-out'});
    flight.onfinish=flight.oncancel=()=>token.remove();
  }
  function coin(action,n,dragged=false){
    if(q.phase!=='change')return;
    const t=q.tray;
    if(action==='coin'){
      if(!coins(q.level).includes(n))return;
      t.push(n);
      if(PREF.sound)try{tone(870+n,0,.09,'sine',.11);tone(1760+n,0,.11,'sine',.04,ac().currentTime+.025)}catch(_){}
    }else{
      if(action==='clear')t.length=0;
      else if(action==='undo')t.pop();
      else if(t.includes(n))t.splice(t.lastIndexOf(n),1);
      sfx('tak');
    }
    find('.bk-back').innerHTML=tray();
    if(action==='coin'&&!dragged)transfer(n,find('[data-act="coin:'+n+'"]'),find('[data-act="remove:'+n+'"]'));
    find('.bk-actions').innerHTML=actions();
    if(hint<3){caption='のせた おかねは タップで もどせるよ';find('.bk-tip').textContent=caption;voice='change0'}
  }
  function choose(a){
    if(performance.now()<waitUntil)return;
    cancelDrag();
    const previous=q.phase;
    if(!take(q,a)){
      if(q.phase==='change')message(sum(q.tray)<delta(q)?'more0':'less0');
      else message('retry0');
      return;
    }
    waitUntil=performance.now()+280;
    hint=0;
    if(q.phase==='done'){
      if(stats.day!==new Date().toDateString()){stats.day=new Date().toDateString();stats.today=0}
      count++;stats.today++;stats.total++;stats.steps[q.level-1]++;save();skipIndex=0;
      voice='yay'+(count%3===0?4:count%5===0?5:q.added?q.returned.length?3:1:q.returned.length?2:0);
      if(count%3===0)PLAY_STARS.event('bakery');
      sfx('yay');
    }else{voice=prompt();sfx(q.phase==='hand'?'star':'pop')}
    caption=lines[voice];
    if(previous==='ask')caption='「あと '+a+'えん おねがいします」　→　＋'+q.extra+'えん';
    if(previous==='change')caption=sum(q.returned)+'えんの おつりです。パンを どうぞ！';
    render();speak(voice);
    if(previous==='ask')split(q.extra,[1,5,10,50,100]).forEach((n,i)=>transfer(n,find('.bk-guest'),find('.bk-paid .bk-piles'),i));
    if(previous==='change')q.returned.slice(0,6).forEach((n,i)=>transfer(n,find('.bk-back .bk-piles'),find('.bk-guest'),i));
  }
  function sheet(close){
    cancelDrag();RushStudio.stop();
    dialog=document.createElement('dialog');dialog.className='bk-modal';
    dialog.innerHTML=close?`<div class="bk-stamp">${clerk(true)}</div><h2>おつかれさま！</h2><p>きょうは ${stats.today}にんに パンを わたしたよ</p><p>いままで　${stats.total}にん</p><div class="bk-actions">${btn('resume','つづける')}${btn('home','おみせを しめる','bk-primary')}</div>`:
    `<h2>どこから あそぶ？</h2><p>えらぶと あたらしい おきゃくさんが くるよ</p><div class="bk-steps">${levels.map((s,i)=>btn('set:'+(i+1),'<b>'+(i+1)+'　'+s+'</b><small>'+examples[i]+'</small>',i+1===q.level?'current':'')).join('')}</div>${btn('resume','いまの もんだいに もどる')}`;
    root.append(dialog);dialog.onclose=e=>{e.target.remove();if(e.target===dialog)dialog=null};dialog.showModal();
    if(close)speak('finish0');
  }
  function act(e){
    const b=e.target.closest('[data-act]');
    if(!b||b.disabled||!root.contains(b))return;
    const [action,arg]=b.dataset.act.split(':'),n=Number(arg);
    if(action==='home'){show('home');return}
    if(action==='level'||action==='close'){sheet(action==='close');return}
    if(action==='resume'){dialog.close();return}
    if(action==='set'){dialog.close();stats.level=n;save();skipIndex=0;next();return}
    if(action==='repeat'){speak(voice);return}
    if(action==='hint'){showHint();return}
    if(['coin','remove','clear','undo'].includes(action)){coin(action,n);return}
    if(action==='next'||action==='skip'){if(performance.now()>=waitUntil)next(action==='skip');return}
    choose(action==='num'?n:action);
  }
  function cancelDrag(){
    if(!drag)return;
    drag.ghost.remove();find('.bk-back')?.classList.remove('target');drag=null;
  }
  function over(x,y){
    const r=find('.bk-back').getBoundingClientRect();
    return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
  }
  function down(e){
    const b=e.target.closest('.bk-slot');
    if(!b||e.button!==0||drag)return;
    const ghost=b.firstElementChild.cloneNode(true);ghost.classList.add('bk-ghost');ghost.hidden=true;
    root.append(ghost);b.setPointerCapture(e.pointerId);
    drag={b,ghost,x:e.clientX,y:e.clientY,id:e.pointerId,n:Number(b.dataset.act.split(':')[1]),moved:false};
  }
  function move(e){
    if(drag?.id!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)return;
    drag.moved=true;drag.ghost.hidden=false;
    drag.ghost.style.transform='translate('+(e.clientX-30)+'px,'+(e.clientY-30)+'px)';
    find('.bk-back').classList.toggle('target',over(e.clientX,e.clientY));
  }
  function up(e){
    if(drag?.id!==e.pointerId)return;
    move(e);
    const {b,n,moved}=drag;
    cancelDrag();
    if(moved){
      const block=ev=>{ev.stopImmediatePropagation();ev.preventDefault()};
      b.addEventListener('click',block,{once:true,capture:true});
      setTimeout(()=>b.removeEventListener('click',block,true),60);
      if(over(e.clientX,e.clientY))coin('coin',n,true);
    }
  }
  function enter(){
    root=document.getElementById('scr-bakery');
    let data;try{data=JSON.parse(localStorage.getItem(key))}catch(_){}
    const valid=n=>Number.isSafeInteger(n)&&n>=0?n:0;
    const day=new Date().toDateString();
    stats={day,total:valid(data?.total),today:data?.day===day?valid(data.today):0,
      level:[1,2,3,4,5,6].includes(data?.level)?data.level:2,steps:levels.map((_,i)=>valid(data?.steps?.[i]))};
    root.onclick=act;root.onpointerdown=down;root.onpointermove=move;root.onpointerup=up;
    root.onpointercancel=root.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag()};
    count=skipIndex=waitUntil=0;guest=Math.floor(Math.random()*4);
    next();
  }
  function leave(){cancelDrag();dialog?.close();RushStudio.stop();root.replaceChildren()}
  return {enter,leave};
})();
