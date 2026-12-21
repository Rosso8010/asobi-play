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
  // Prices are tied to a product for a whole course. Two breads share a tag on purpose.
  const prices=[[50,60,70,40,40],[60,70,80,90,90],[120,140,150,130,130],
    [87,73,96,68,68],[170,120,130,180,180],[80,120,150,100,100]];
  function order(level,index,style='easy',previous=null){
    const menu=prices[level-1],kind=index<3?index:pick([0,1,2]);
    const first=index===0;
    let product=first?[0,2,2,0,1,0][level-1]:pick([0,1,2,3,4]);
    if(previous&&previous[0]===product)product=(product+1)%5;
    const ids=level===6?[[0,1],[3,4],[0,0,2],[2,3],[1,1],[0,4],[2,2,3]][index%7]:[product];
    if(previous&&level===6&&same(previous,ids))ids[0]=(ids[0]+1)%5;
    const items=ids.map(i=>menu[i]),total=sum(items);
    let payment,extra=0;
    if(level<=2)payment=total+[0,-1,1][kind]*(level===1?10:pick([10,20,30]));
    if(level===3)payment=[200,total,100][kind];
    if(level===4)payment=[100,Math.floor(total/10)*10,total][kind];
    if(level===5){
      payment=[100,90,100,150,150][product];extra=kind===1?total-payment:product===0?100:50;
    }
    if(level===6)payment=[500,total-50,1000,total][index<4?index:pick([0,1,2,3])];
    if(payment<total&&!extra)extra=level===6&&index>3&&Math.random()<.5?100:total-payment;
    const cash=split(payment,level===1?[10]:[1,5,10,50,100,500,1000]);
    const shelf=[...new Set(ids)];
    if((shelf.length<2||style==='full')&&(ids.includes(3)||ids.includes(4)))shelf.push(...[3,4].filter(n=>!shelf.includes(n)));
    for(const n of [0,1,2,3,4])if(!shelf.includes(n)&&shelf.length<(style==='easy'?2:5))shelf.push(n);
    shelf.sort((a,b)=>a-b);
    const fast=style==='till';
    return {level,style,items,ids,total,menu,shelf,
      selected:fast?ids.slice():[],packed:fast?ids.map((_,i)=>i):[],paid:fast?cash:[],incoming:fast?[]:cash,extra,initial:payment,
      returned:[],tray:[],stored:[],phase:fast?(level===6?'total':'compare'):'pick',
      options:choices(total,10),added:false};
  }
  const same=(a,b)=>a.length===b.length&&a.slice().sort().join()===b.slice().sort().join();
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
  function pending(q){
    const a=q.paid.slice();
    for(const v of q.stored)a.splice(a.indexOf(v),1);
    return a;
  }
  function settle(q){
    if(q.style==='full')q.phase='store';
    else{q.stored=q.paid.slice();q.phase='hand'}
  }
  function take(q,a){
    const d=delta(q);
    switch(q.phase){
      case 'done':return false;
      case 'pick':
        if(a!=='wrap'||!same(q.selected,q.ids))return false;
        q.phase='bag';return true;
      case 'bag':
        if(a==='unbag')return q.packed.pop()!=null;
        if(a==='shelf'){q.packed=[];q.phase='pick';return true}
        if(Number.isInteger(a)&&a>=0&&a<q.selected.length&&!q.packed.includes(a)){
          q.packed.push(a);return true;
        }
        if(a!=='pack'||!same(q.packed.map(i=>q.selected[i]),q.ids))return false;
        q.phase=q.level===6?'total':'receive';return true;
      case 'receive':
        if(a!=='receive'||!q.incoming.length)return false;
        q.paid.push(...q.incoming);q.incoming=[];q.phase='compare';return true;
      case 'store':{
        const group=pending(q).filter(v=>v===a);
        if(!group.length)return false;
        q.stored.push(...group);if(!pending(q).length)q.phase='hand';return true;
      }
      case 'hand':
        if(a!=='hand'||d!==sum(q.returned)||!same(q.paid,q.stored)||!same(q.ids,q.selected))return false;
        q.phase='done';return true;
      case 'change':
        if(a!=='pay'||sum(q.tray)!==d)return false;
        q.returned=q.tray;q.tray=[];settle(q);return true;
    }
    if(a!==answer(q))return false;
    if(q.phase==='total')q.phase=q.incoming.length?'receive':'compare';
    else if(q.phase==='ask'){
      const extras=split(q.extra,[1,5,10,50,100]);
      q.added=true;
      if(q.style==='till'){q.paid.push(...extras);q.phase='compare'}
      else{q.incoming=extras;q.phase='receive'}
    }else if(q.level===1){
      if(d<0){q.paid.push(q.extra);q.added=true}
      if(d>0)q.returned=[d];
      settle(q);
    }else if(d<0){q.phase='ask';q.options=choices(-d,q.level===4?1:10)}
    else if(d)q.phase='change';else settle(q);
    return true;
  }
  return {sum,coins,split,order,delta,answer,take,pending,same};
})();
const Bakery=(()=>{
  'use strict';
  const {sum,coins,split,order,delta,answer,take,pending}=BakeryTill;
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
  const serviceLines={"pick0":"おきゃくさんと おなじ パンを えらんでね！","pick1":"パンの かたちと、かずを みてみよう。","pick2":"ちがう パンだけ、タップで もどせるよ。","pack0":"そろったね！ ふくろに いれよう！","receive0":"おきゃくさんが だした おかねを、みぎの おさらに うつそう！","receive1":"ひだりの おかねを、みぎの おさらに はこんでね。","store0":"もらった おかねを、おなじ すうじの ところに しまおう。","store1":"おなじ すうじの ばしょを さがそう。","store2":"おなじ おかねは まとめて しまえるよ。","wrong0":"おなじ すうじを もういちど さがそう！","p0":"しおパンを、ひとつ ください！","p1":"メロンパンを、ひとつ ください！","p2":"いちごパンを、ひとつ ください！","p3":"あんパンを、ひとつ ください！","p4":"クリームパンを、ひとつ ください！","bag0":"パンの ふくろを おきゃくさんに わたそう！","add0":"おきゃくさんが、おかねを たしてくれたよ。うけとろう！","yay6":"ありがとう！ また くるね！","total3":"じゅうえんずつ、あわせて かぞえよう！","more1":"おかねの おさらに もうすこし のせてみよう。","pack1":"おなじ ねだんでも、パンの かたちを みてみよう。","goBack0":"レジから おつりを おさらに のせて、おきゃくさんに かえそう！","pass0":"おきゃくさんに、パンを わたそう！","askMoney0":"おきゃくさんに、あと いくら おねがいする？","settled0":"もらった おかねと、パンの ねだんを くらべよう！","settled1":"もらった おかねは ぜんぶで いくらかな？ もういちど くらべよう！","auto0":"おかねは レジに しまったよ。パンを わたそう！","ready0":"おつりを かえしたよ。つぎは、もらった おかねを レジに しまおう。","give0":"おつりを かえしたよ。パンも わたそう！","bagIn0":"トレーの パンを、ひとつずつ ふくろに いれよう！","bagIn1":"パンを さわって、みぎの ふくろまで はこんでみよう。","bagIn2":"あと ひとつ！ ふくろに いれてね。"};
  Object.assign(lines,serviceLines);
  const levels=['くらべよう','はじめての レジ','いろんな こうか','こまかい おかね','もう 1まい！','まとめがい'];
  const examples=['60えんに 50えん。どうする？','10えんずつ おつりを つくろう','50えんと 10えんを あわせよう','1えんと 5えんも つかうよ','おかねが ふえたら もういちど','パン 2〜3この ねだんを たそう'];
  const breads=['しおパン','メロンパン','いちごパン','あんパン','クリームパン'];
  const svg=(body,box='0 0 160 132')=>'<svg viewBox="'+box+'" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  const path=(d,fill,stroke='none',w=3)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const dot=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const oval=(x,y,w,h,f)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${f}"/>`;
  const edge='#683926',ink='#432c33',cream='#fff4d9';
  // Coordinates in local SVG units. Actors face the counter. Left/right are screen sides.
  const grad=(id,a,b,c)=>'<linearGradient id="bk-'+id+'" x2=".18" y2="1"><stop stop-color="'+a+'"/><stop offset=".62" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
  const paint=id=>'url(#bk-'+id+')';
  const rect=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
  const group=(k,art)=>'<g class="'+k+'">'+art+'</g>';
  function definitions(){
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+
      [['sun','#fff7a2','#ffce35','#f99626'],['bun','#ffe396','#f8a038','#b45123'],['cream','#fffef5','#fff0ca','#edb990'],['pink','#ffd4dd','#fa8ca3','#ed5573'],
      ['sable','#f4bb82','#c08152','#955739'],['cat','#ffdfa0','#f8ad5b','#d67838'],['snow','#fff','#fff7ed','#fed7b8'],['apron','#55c5a4','#138b7e','#116453'],['bag','#fff0b1','#efb163','#c77439']].map(a=>grad(...a)).join('')+'</defs></svg>';
  }
  function face(happy,look){
    const eyes=[58,102].map(x=>oval(x,71,6,8,ink)+dot(x-1.9,68,2.25,'white')+dot(x+2,74,1,'#f8a579')).join('');
    return oval(47,83,10,5.6,'#ff9980')+oval(113,83,10,5.6,'#ff9980')+
      (happy?path('M51 74q7-13 15 0m28 0q7-13 15 0','none',ink,5):
      '<g transform="translate('+look+' 1)">'+group('bk-eyes',eyes)+'</g>')+
      (happy?path('M71 80Q80 83 89 80Q87 99 74 91Z','#eb6e72',ink):path('M74 79Q80 88 86 79','none',ink,4));
  }
  let bagImage='',bagVersion=0;
  const stamp=(x,y,w)=>bagImage?rect(x,y,w,w,5,'#fffefa')+'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'" href="'+bagImage+'"/>':'';
  async function prepareStamp(){
    const version=++bagVersion;
    bagImage='';
    try{
      const id=localStorage.getItem('asobi-bag-card');if(!id)return;
      const row=await ARTSAVE.get(id);
      if(!row?.payload?.card||!/^data:image\/(png|jpeg|webp);base64,/.test(row.img))return;
      const img=new Image();img.src=row.img;await img.decode();
      if(version!==bagVersion)return;
      const c=document.createElement('canvas');c.width=c.height=160;
      const scale=160/Math.max(img.naturalWidth,img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
      c.getContext('2d').drawImage(img,(160-w)/2,(160-h)/2,w,h);
      bagImage=c.toDataURL();
    }catch{}
  }
  function bag(ids){
    const kinds=[...new Set(ids)];
    return svg(path('M25 43Q23 4 55 5Q87 5 85 43','none','#85502a',7)+
      path('M5 30H105L96 115H15Z',paint('bag'),'#844325',3)+
      path('M6 35L20 42H91L104 35L97 49H12Z','#c17735')+
      group('bk-fold',path('M6 32H104V46H6Z','#ffedb3','#b16434'))+
      rect(19,55,72,46,12,'#fff8de')+stamp(37,19,36)+
      kinds.map((n,i)=>{
        const w=70/kinds.length,x=20+w*i,count=ids.filter(v=>v===n).length;
        return inset(bread(n),x,54,w,46)+(count>1?dot(x+w-4,89,12,'#16524c')+'<text x="'+(x+w-4)+'" y="95" font-size="17" fill="white" font-weight="bold" text-anchor="middle">'+count+'</text>':'')
      }).join(''),'0 0 110 120');
  }
  const inset=(a,x,y,w,h)=>a.replace('<svg ','<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" ');
  function friend(which,happy,holding=false){
    const f=paint(['snow','cat','sable','snow'][which]),black='#493b48';
    let ears='';
    for(const s of [1,-1]){
      const c=which===3?black:f;
      ears+='<g transform="translate('+(s<0?160:0)+' 0) scale('+s+' 1)">'+group('bk-ear',
        which===0?path('M43 53C13 -9 55 -15 65 43',c,edge,3.4)+path('M49 43Q34 1 49 17L59 41','#ffa598'):
        which===1?path('M25 66L26 18Q29 9 65 42',c,edge,3.5)+path('M35 54L34 28L55 43','#fe9e89'):
        dot(37,40,23,ink)+dot(37,40,19,c)+dot(37,40,11,which===2?'#f2bd92':'#695461'))+'</g>';
    }
    return svg(oval(80,144,70,7,'#88412d42')+
      path('M24 146Q24 99 80 94Q131 102 136 146Z',['#e56e68','#5e8ad5','#6c9870','#8475c1'][which],edge,3)+
      path('M30 138V115L80 129L128 114V137','none','#ffec9d',6)+
      group('bk-head',ears+path('M22 81C19 16 137 12 138 78C140 134 20 132 22 81Z',f,edge,3.5)+
       path('M37 55Q50 37 76 37','none','#ffffff99',4)+
       (which===1?path('M64 36l6 13m9-15v13m16-11-6 13M27 77l10 2m-9 8 9-2m95-8-9 2m9 8-9-2','none','#ba6334',5):
       which===3?oval(55,72,13,15,'#796674')+oval(105,72,13,15,'#796674'):which===2?oval(80,81,23,15,'#ffdcaa'):'')+
       face(happy,q?.phase==='receive'?3:1))+
       (holding?inset(bag(q.ids),48,85,64,70):'')+
       [0,1].map(j=>{const x=holding?(j?108:52):(j?130:30);return group('bk-paw paw'+j,
        oval(x,131,17,14,edge)+oval(x,130,14,12,which===3?black:f)+path('M'+(x-6)+' 136v3m7-3v4','none','#a9655180',2))}).join(''),'0 -6 160 165');
  }
  function clerk(happy){
    const apron=path('M24 145Q29 96 80 95Q132 100 136 145Z',paint('apron'),edge,3)+
      path('M51 117L55 145M109 117L105 145','none','#fae3ac',6);
    const head=path('M69 25Q80 3 91 25L105 46L134 50Q156 52 141 72L119 91L123 116Q126 132 107 125L80 111L52 125Q34 132 38 114L41 91L19 70Q3 53 25 50L55 46Z',paint('sun'),'#ad5624',3.2)+
      path('M49 44L44 26C20 12 51 -1 61 11C66 -1 92 -1 98 11C116 -1 143 16 116 28L111 44Z',paint('snow'),'#865144',3)+
      path('M49 36H111V45H49Z','#df6558')+path('M51 28l-1-6m17 7-2-9m29 9 2-9m13 8 2-6','none','#e2b796',2.4)+
      path('M35 57l14-2','none','#fff9ab',5)+face(happy,-3);
    const bow=path('M80 104Q55 83 59 111T80 111Q104 133 101 107T80 104',paint('apron'),'#155550',3)+dot(80,107,6,'#62d3ad');
    const arm=(j,x)=>group('chef-arm arm'+j,path('M'+x+' 111q'+(j?20:-20)+' 2 '+(j?21:-21)+' 21','none','#9e501f',19)+
      path('M'+x+' 111q'+(j?20:-20)+' 2 '+(j?21:-21)+' 21','none','#ffd557',14)+
      dot(x+(j?21:-21),132,12,'#97542a')+dot(x+(j?21:-21),131,9,paint('snow')));
    return svg(apron+group('bk-head',head)+bow+arm(0,39)+arm(1,121),'0 -5 160 157');
  }
  // Every basket starts with three loaves. Even an all-same guess fits on the tray.
  function crate(n){
    const left=3-qty(q.selected,n);
    const rack=path('M9 59L25 19Q27 12 37 12H167Q177 12 179 19L195 59L183 86H21Z','#b87337','#804421',4)+
      path('M14 58L31 19H173L190 58Z','#814020')+
      path('M16 64L21 25L47 29L68 18L92 24L155 16L183 24L188 68Z','#fff0ca','#efc38b',2);
    const stock=[[13,0,100],[91,0,100],[39,3,126]].slice(0,left).map(([x,y,w],j)=>
      '<g class="loaf-'+j+'">'+inset(bread(n),x,y,w,w*.69)+'</g>').join('');
    const weave=path('M10 60Q102 74 194 60L183 87Q102 99 21 87Z','#de923e','#92451f',3)+
      Array.from({length:15},(_,i)=>{
        const x=19+i*11.8,y=64+6*Math.sin(i*Math.PI/14);
        return path('M'+x+' '+y+'l'+(7-i)*.77+' 18','none',i%2?'#bf6427':'#ffca72',6)
      }).join('')+path('M17 74Q102 88 187 74','none','#9f4d1e',3)+
      path('M12 60Q102 75 192 60M21 86Q102 98 183 86','none','#88421e',9)+
      path('M12 59Q102 74 192 59M21 85Q102 97 183 85','none','#ffca70',5);
    return svg(oval(102,88,93,10,'#46200777')+rack+stock+weave,'0 -3 204 104');
  }
  function products(){
    return q.shelf.map(n=>{
      const left=3-qty(q.selected,n);
      return btn('bun:'+n,crate(n)+'<span class="bk-tag">'+breads[n]+'<b>'+q.menu[n]+'えん</b></span>',
        'bk-bin','data-left="'+left+'" aria-label="'+breads[n]+' '+q.menu[n]+'えん　のこり '+left+'こ"'+(!left?' disabled':''));
    }).join('');
  }
  function tongs(n){
    return bread(n)+svg(path('M24 100L74 19Q80 9 86 19L136 100','none','#754537',12)+
      path('M24 100L74 19Q80 9 86 19L136 100','none','#e4f2f2',7)+
      path('M36 81L22 102M124 81L138 102','none','#12796c',14)+dot(80,18,6,'#ffcd61'),'0 0 160 120');
  }
  function kitchen(){
    let goods='';
    for(let j=0;j<2;j++)for(let i=0;i<5;i++)goods+=inset(bread((j+i)%5),-10+i*56,34+j*69,71,54);
    const left=rect(-20,20,302,181,8,'#a65a31')+rect(-5,25,274,158,5,'#734226')+goods+
      [78,148].map(y=>rect(-10,y,292,14,5,'#bf6733')+rect(-10,y,292,6,4,'#f4ac56')).join('');
    const oven=rect(735,27,256,175,32,'#b9673e')+rect(747,34,231,158,26,'#e89458')+
      path('M766 165V99C766 23 962 23 962 99V165Z','#743929','#ffd08b',9)+
      path('M779 158V111Q869 27 951 111V158Z','#d3722c')+inset(bread(1),779,102,91,67)+inset(bread(0),864,98,91,67);
    const steam=[800,848,905].map((x,i)=>group('bk-steam s'+i,path('M'+x+' 100q14-8 1-16t1-15','none','#fff6c6cc',4))).join('');
    return svg(rect(0,0,1000,235,0,'#ffe2b2')+rect(288,14,420,174,0,'#b5e7e5')+path('M280 180Q320 45 475 112T720 60V211H280','#8fc99a')+
      [320,440,570,680].map(x=>rect(x,27,11,180,0,'#fff4d7')).join('')+left+oven+steam+
      rect(0,178,1000,58,0,'#d38b56')+rect(0,180,1000,14,2,'#ffcf8a')+
      Array.from({length:20},(_,i)=>path('M'+i*50+' 0h50v22a25 16 0 0 1-50 0Z',i%2?'#fff3d2':'#dc5946')).join(''),'0 0 1000 230').replace('<svg ','<svg preserveAspectRatio="none" ');
  }
  function bread(i){
    if(i===4)return svg(oval(80,94,68,10,'#71371120')+path('M12 56 Q15 13 55 23 Q74 1 101 21 Q149 14 148 65 Q135 107 81 96 Q18 107 12 56',paint('bun'),edge)+path('M54 24Q69 42 52 70M103 24Q94 44 110 69','none','#af5727',5)+path('M20 65Q48 48 79 65Q116 46 142 64Q126 94 84 86Q34 95 20 65',paint('cream'),'#ac571a',3)+path('M32 41l7-5m33-7 8-3m36 9 6 3','none','#fff4ae',6),'0 0 160 110');
    const crust='#a94f24',gold='#ffb04a';
    const shape=['M9 73Q12 44 36 44Q55 20 83 24Q116 9 138 40Q165 84 120 90Q13 120 9 73',
    'M14 71C2 2 156 -11 147 69Q143 98 79 100Q25 103 14 71',
    'M21 66C16 6 129 3 140 54Q158 96 92 99Q33 104 21 66',
    'M14 68C14 0 137 0 146 64Q150 100 79 101Q22 100 14 68'][i];
    const top=[path('M36 49Q55 51 53 83M80 31Q102 40 98 76','none','#be6128',6)+path('M24 61Q28 53 31 54M47 43Q57 35 66 35M98 28Q116 23 125 34','none','#ffeb99',7)+[36,42,69,77,110,119].map((x,j)=>dot(x,63-x*.2+j%2*6,2,'#fffbea')).join(''),
      path('M23 44L76 89M50 24L116 82M87 19L139 63M22 71L78 20M49 85L116 26M91 90L137 47','none','#d0923d',4)+path('M37 37L48 30M60 23L71 21','none','#fff5a7',5),
      path('M25 61C23 11 128 1 137 53Q125 84 106 60Q98 93 79 68Q51 90 51 61Q27 74 25 61',paint('pink'),'#da5965')+path('M65 31Q61 10 82 16Q110 3 100 32Q80 62 65 31','#e7464f','#b0353d')+path('M67 15L60 6L77 9L80 2L86 9L99 6L93 18','#59a866')+dot(77,24,3,'#ffc291')+dot(90,28,2,'#ffc291'),
      path('M29 54Q36 33 59 30','none','#ffc05b',8)+[0,1,2,3,4,5,6,7].map(n=>oval(83+Math.sin(n*2.4)*n*2.6,44+Math.cos(n*2.4)*n*1.5,1.8,3.6,edge)).join('')][i];
    return svg(oval(80,94,66,10,'#71371120')+path(shape,'#d6732f',crust,4)+'<g transform="translate(6 -1) scale(.92 .9)">'+path(shape,[paint('bun'),'#ffdf74',paint('bun'),'#dc772a'][i])+'</g>'+top,'0 0 160 110');
  }
  const coinStyle={1:['#f3f8f8','#b8c5cc','#445365'],5:['#ffec93','#d6a841','#785723'],10:['#ffcb99','#ce794a','#743515'],50:['#f9ffff','#a9b7c6','#3d5065'],100:['#fafcff','#b6c5cd','#36495a'],500:['#fff4b2','#dcac42','#725317']};
  function money(n){
    if(n===1000)return '<i class="bk-bill">1000</i>';
    const [a,b,c]=coinStyle[n];
    return `<i class="bk-coin ${n===5||n===50?'hole':''}" style="--hi:${a};--lo:${b};--edge:${c}">${n}</i>`;
  }
  const key='asobi-bakery-v1';
  let root,stats,q,hint,caption,voice,guest,count,drag,skipIndex,dialog,waitUntil=0;
  const btn=(cmd,label,kind='',attr='')=>`<button type="button" class="${kind}" data-act="${cmd}" ${attr}>${label}</button>`;
  const find=s=>root.querySelector(s);
  const yen=n=>`<strong>${n}</strong><small>えん</small>`;
  const names={short:'たりないよ',exact:'ぴったり',over:'おつりを かえす'};
  const service={easy:'かんたん',full:'ほんかく',till:'レジだけ'};
  let stylePick,activeCoin=0,packingTimer=0;
  const calm=()=>PREF.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const title=()=>({pick:'たなから トレーに のせよう',bag:'ひとつずつ ふくろに いれよう',receive:q.added?'たしてくれた おかねを もらおう':'おきゃくさんから もらおう',total:'パンは あわせて いくら？',compare:'ねだんと くらべよう',ask:'あと いくら もらう？',change:'おつり',store:'しまった おかね',hand:'おきゃくさんに パンを どうぞ',done:'ありがとう！'})[q.phase];
  const prompt=()=>({pick:q.ids.length===1?'p'+q.ids[0]:'pick0',bag:'bagIn0',receive:q.added?'add0':'receive0',total:q.ids.length>2?'total3':'total0',compare:q.added?'settled1':'settled0',ask:'askMoney0',change:'goBack0',store:q.returned.length?'ready0':'store0',hand:q.style==='full'?'pass0':q.returned.length?'give0':'auto0',done:'yay6'})[q.phase];
  // Persist the till and counts together, so a receipt cannot be awarded twice.
  function save(){
    stats.order=q&&q.phase!=='done'&&(q.phase!=='pick'||q.selected.length)?{q,guest}:null;
    try{localStorage.setItem(key,JSON.stringify(stats))}
    catch(_){root.classList.add('bk-nosave')}
  }
  function speak(k){
    if(k)RushStudio.say(lines[k],'ja-JP',.98,{keys:[(k in serviceLines?'&':'%')+k]});
  }
  function message(k,text){
    caption=text||lines[k];voice=k;
    find('.bk-tip').textContent=caption;speak(k);
  }
  const unique=a=>[...new Set(a)];
  const qty=(a,n)=>a.filter(k=>k===n).length;
  const summary=a=>unique(a).map(n=>breads[n]+' '+qty(a,n)+'こ').join(' ＋ ');
  const disc=(n,count)=>money(n)+(count>1?'<small>×'+count+'<b>'+count*n+'えん</b></small>':'');
  function piles(arr,kind=''){
    if(!arr.length)return '<span class="bk-empty">'+(kind==='remove'?'ここに おく':'−')+'</span>';
    const together=arr.length>4||kind==='stash';
    return (together?unique(arr):arr).map(n=>{
      const content=disc(n,together?qty(arr,n):1);
      return kind?btn(kind+':'+n,content,'bk-stack'+(activeCoin===n?' active':''),
        'aria-label="'+n+'えんを '+(kind==='remove'?'1まい もどす':'しまう')+'"'):'<span class="bk-stack">'+content+'</span>';
    }).join('');
  }
  const arrow='<b aria-hidden="true">→</b>';
  function picture(a,b,t){return '<span class="bk-icon" aria-hidden="true">'+a+(['hand','change'].includes(q.phase)?'<b>←</b>':arrow)+b+'</span>'+t}
  const drawer=svg(rect(5,14,150,96,16,'#125b53')+rect(10,19,140,81,11,'#8ed3be')+
    rect(25,28,110,43,8,'#21443e')+rect(13,79,134,43,7,'#714333')+
    [21,64,107].map(x=>rect(x,84,33,32,5,'#ffeac0')+dot(x+16,100,12,'#d6894b')).join(''));
  function actions(){
    switch(q.phase){
      case 'pick':return btn('unpick','↶ もどす','',!q.selected.length?'disabled':'')+
        (BakeryTill.same(q.selected,q.ids)?btn('wrap',picture(bread(q.ids[0]),bag([]),'ふくろへ'),'bk-primary'):'');
      case 'bag':return btn('shelf','← たなに もどる')+btn('unbag','↶ １こ もどす','',q.packed.length?'':'disabled');
      case 'receive':return btn('receive',picture(friend(guest,false),clerk(false),sum(q.incoming)+'えん うけとる'),'bk-primary');
      case 'compare':return Object.keys(names).map((a,i)=>btn(a,'<span>'+['＋','＝','↩'][i]+'</span>'+names[a],'bk-choice '+a)).join('');
      case 'ask':case 'total':return q.options.map(n=>btn('num:'+n,yen(n),'bk-choice')).join('');
      case 'change':return btn('undo','↶ 1まい','',q.tray.length?'':'disabled')+btn('clear','ぜんぶ もどす','',q.tray.length?'':'disabled')+
        btn('pay',picture(friend(guest,false),clerk(false),q.tray.length?sum(q.tray)+'えん かえす':'おつりを かえす'),'bk-primary',q.tray.length?'':'disabled');
      case 'store':return btn('storeHelp',picture(money(activeCoin||pending(q)[0]),drawer,activeCoin?'レジに しまう':'ひきだしを さがす'),'bk-primary');
      case 'hand':return btn('hand',picture(friend(guest,false),bag(q.selected),'パンを わたす'),'bk-primary');
      case 'done':return btn('next',count%3?'つぎの おきゃくさん →':'あと さんにん むかえる →','bk-primary')+(q.style==='till'?'':btn('regular','おなじ こが また くる','bk-repeat'));
    }
  }
  // The customer is always on the left and the cashier is always on the right.
  // A prepared refund stays on the counter until the handover succeeds.
  const role={guest:'おきゃくさん',clerk:'てんいん（きみ）'};
  const route=(way,label)=>'<div class="bk-route '+way+'" aria-hidden="true">'+
    (way==='check'?'<strong>？</strong>':way==='wait'?'':svg(path('M7 16H47V5L73 25L47 45V34H7Z',way==='in'?'#146957':'#a44320','#fff8ea',3),'0 0 80 50'))+
    '<small>'+label+'</small></div>';
  function purse(){
    return svg(oval(80,104,68,8,'#b2784a35')+rect(19,20,120,80,15,'#8a412b')+
      path('M27 32V22L106 8L116 43','#fef9db','#9c5630')+
      path('M47 28L117 13L128 43','#ffe095','#9c5630')+
      rect(16,32,124,70,14,'#e9893c')+rect(22,38,112,58,9,'#ffb452')+
      path('M141 51H115Q96 67 115 83H141Z','#aa532d','#904126')+dot(119,67,7,'#fff5ab')+
      path('M61 45L68 58L83 61L72 71L74 86L61 79L47 86L50 71L39 61L54 58Z','#fff6d0','#e58436'),'0 0 160 118')
  }
  function basket(){
    return svg(oval(80,112,70,8,'#ab62302e')+
      path('M45 57Q70 -19 109 54','none','#844827',14)+
      path('M45 57Q70 -19 109 54','none','#ffc66b',7)+
      path('M14 54H146L126 109H34Z','#ffd994','#974824',5)+
      path('M35 62L49 101M57 61L65 101M80 61V101M103 61L95 101M125 62L111 101M25 76H135M30 92H130','none','#c98143',5)+
      rect(7,46,146,19,9,'#d67939')+rect(11,49,138,10,5,'#ffbe6b')+
      path('M71 50L62 41M91 50L100 41','none','#df6848',6)+dot(82,58,8,'#e45547'),'0 0 160 126')
  }
  function tray(){
    return '<div class="bk-label">おつり<span>'+yen(sum(q.tray))+'</span></div>'+
      '<div class="bk-piles">'+piles(q.tray,'remove')+'</div>';
  }
  function paymentPanel(){
    const {phase:p,paid,returned,incoming}=q;
    const back=sum(returned),received=sum(paid),left=pending(q),store=p==='store';
    const label=(name,value)=>'<div class="bk-label">'+name+(value==null?'':'<span>'+yen(value)+'</span>')+'</div>';
    const moneyRow=(a,kind='')=>'<div class="bk-piles">'+piles(a,kind)+'</div>';
    const card=(cls,content)=>{
      const cmd=cls.includes('bk-destination')?(p==='change'?'pay':p==='hand'?'hand':''):
        p==='receive'&&cls==='bk-paid'?'receive':'';
      if(cmd){
        const desc={pay:'おきゃくさんに おつりを かえす',hand:'おきゃくさんに パンを わたす',receive:'おきゃくさんから おかねを うけとる'};
        return btn(cmd,content,'bk-tray bk-target '+cls,'aria-label="'+desc[cmd]+'"');
      }
      return '<div class="bk-tray '+cls+'">'+content+'</div>';
    };
    const sides=(a,b,c)=>'<div class="bk-mat">'+a+b+c+'</div>';
    const held=card('bk-paid',label(store?'レジに しまう':received?'もらった おかね':'うけざら',store?sum(left):received||null)+
      (received?moneyRow(store?left:paid,store?'stash':''):'<div class="bk-piles bk-drop">ここに うけとる</div>')+
      (q.added&&p==='compare'?'<small class="bk-add">'+q.initial+' ＋ '+q.extra+' ＝ '+received+'えん</small>':''));
    if(p==='receive')return sides(
      btn('receive',label(q.added?'ついかの おかね':'おきゃくさんから',sum(incoming))+moneyRow(incoming),'bk-tray bk-wallet','aria-label="おきゃくさんから '+sum(incoming)+'えん うけとる"'),
      route('in','うけとる'),held);
    if(p==='total')return sides(card('bk-customer',label('ちゅうもん')+'<div class="bk-piles">'+q.items.map(n=>n+'えん').join(' ＋ ')+'</div>'),
      route('check','ぜんぶで'),card('bk-paid',label('おかいけい')+'<div class="bk-piles">あわせて いくら？</div>'));
    if(p==='compare'||p==='ask')return sides(card('bk-customer',label('パンの ねだん',q.total)+
      '<div class="bk-piles bk-order-mini">'+q.ids.map(id=>bread(id)).join('')+'</div>'),route('check','くらべる'),held);
    const guest=card('bk-customer bk-destination',label(p==='change'?'おきゃくさんへ':back?'かえした おつり':'ぴったり もらったよ',back||null)+
      (back?moneyRow(returned):'<div class="bk-piles bk-open-purse">'+purse()+'<span>'+(p==='change'?'ここに かえす':'おつりは ないよ')+'</span></div>'));
    if(p==='change')return sides(guest,route('out','かえす'),
      '<div class="bk-cash-area">'+card('bk-back',tray())+held+'</div>');
    if(p==='hand')return sides(
      card('bk-customer bk-destination',label('おきゃくさんへ')+
        '<div class="bk-piles bk-open-purse">'+basket()+'<span>ここに わたす</span></div>'),route('out','わたす'),
      btn('parcel',label('わたす パン')+'<div class="bk-piles">'+bag(q.selected)+'<span>'+summary(q.selected).split(' ＋ ').join('<br>')+'</span></div>','bk-tray bk-gift','aria-label="'+summary(q.selected)+' を おきゃくさんに わたす"'));
    return sides(guest,route('wait',''),held);
  }
  function till(){
    const store=q.phase==='store'||q.phase==='hand';
    const values=store?[1,5,10,50,100,500,...(q.paid.includes(1000)?[1000]:[])]:coins(q.level);
    return '<div class="bk-drawer '+(store?'deep':'')+'" role="group" aria-label="'+(store?'おかねを しまう':'おつりを とる')+'">'+values.map(n=>{
      const kept=qty(q.stored,n);
      return btn((store?'bin:':'coin:')+n,'<span class="bk-roll">'+money(n)+'</span>'+
        (kept?'<em>＋'+kept+'</em>':''),'bk-slot '+(n===1000?'note':''),
        'aria-label="'+n+'えん'+(store?'の ひきだし　'+kept+'まい しまった':'を 1まい とる')+'"');
    }).join('')+'</div>';
  }
  function registerFace(){
    const value=({change:sum(q.tray),store:sum(q.stored),total:'？',compare:sum(q.paid),ask:'？'})[q.phase];
    const name=q.phase==='compare'?'もらった おかね':q.phase==='total'?'ごうけい':q.phase==='ask'?'あと':title();
    const mode=q.phase==='change'?'とりだす':q.phase==='store'?'しまう':'レジ';
    const paper='<span class="bk-paper" aria-hidden="true"><i></i></span>';
    return '<span class="bk-mode">'+mode+'</span>'+paper+'<span class="bk-lcd"><span>'+name+'</span><b class="bk-readout">¥'+value+'</b></span>';
  }
  function selection(){
    return q.selected.map((n,i)=>btn('drop:'+i,bread(n)+'<small>↶</small>','bk-piece','aria-label="'+breads[n]+'を もどす"')).join('')+
      q.ids.slice(q.selected.length).map((_,i)=>'<span class="bk-place">'+(q.selected.length+i+1)+'</span>').join('');
  }
  function surface(){
    if(q.phase==='bag')return wrapping();
    if(q.phase==='pick'){
      return '<div class="bk-shelf" role="group" aria-label="パンの たな">'+products()+'</div>'+
        '<div class="bk-selection"><b>トレー</b><div>'+selection()+'</div><output>'+q.selected.length+' / '+q.ids.length+'こ</output></div>';
    }
    return paymentPanel();
  }
  function controls(done,open,cash){
    const machine=cash||['compare','total','ask'].includes(q.phase);
    const heading=done&&!(count%3)?PlayWords.people(count)+'に わたせたね！':title();
    const help=btn('repeat','♪ きく','',PREF.speech?'':'hidden')+
      '<h2>'+(machine?registerFace():heading)+'</h2>'+(open?btn('hint','ヒント','bk-hint'):'');
    return '<div class="bk-panel'+(machine?' bk-machine':'')+'"><div class="bk-help">'+help+'</div>'+
      '<div class="bk-tip" role="status">'+caption+'</div>'+(cash?till():'')+
      '<div class="bk-actions">'+actions()+'</div><div class="bk-foot">'+
      (done?btn('close','おみせを しめる'):btn('skip','べつの もんだい'))+btn('level','しごと ／ むずかしさ')+'</div></div>';
  }
  function render(){
    save();
    const done=q.phase==='done',open=q.phase!=='hand'&&!done,collect=['pick','bag'].includes(q.phase),cash=q.phase==='change'||q.phase==='store';
    const prev=find('.bk-body')?.scrollTop||0;
    root.dataset.phase=q.phase;
    root.innerHTML=definitions()+'<div class="bk-bar">'+btn('home','⌂ ホーム')+'<b>おみせやさん</b><span class="bk-count">きょう '+(stats.today?PlayWords.people(stats.today):'これから！')+'</span>'+
      btn('level',service[q.style]+' ・ '+q.level+' '+levels[q.level-1]+' ⌄','bk-select')+btn('close','へいてん')+'</div>'+
      '<div class="bk-body"><div class="bk-scene '+(done?'served':'')+'"><div class="bk-interior">'+kitchen()+'</div>'+
      '<div class="bk-sign" aria-hidden="true"><i></i><b>★　ほしの パンやさん　★</b><i></i></div><div class="bk-guest">'+friend(guest,done,done)+'<b>'+role.guest+'</b></div>'+
      '<div class="bk-order"><div class="bk-goods">'+(q.previous&&q.phase==='pick'?'<div class="bk-past">'+svg(q.previous.map((p,j)=>inset(bread(p),j*160/q.previous.length,0,160/q.previous.length,110)).join(''),'0 0 160 110')+'<span>まえ</span></div>':'')+q.ids.map(n=>'<div>'+bread(n)+'<span>'+(q.previous&&q.phase==='pick'&&q.ids.length===1?'いま ':'')+breads[n]+(q.ids.length>1?'<small>'+q.menu[n]+'えん</small>':'')+'</span></div>').join('')+'</div>'+
      '<div class="bk-price">'+(q.ids.length>1?'ごうけい':'ねだん')+'<div>'+yen(q.level===6&&(collect||q.phase==='total')?'？':q.total)+'</div></div></div>'+
      '<div class="bk-clerk">'+clerk(!open)+(collect||!open?'':btn('packed',bag(q.selected),'bk-parcel','aria-label="'+summary(q.selected)+' の ふくろ" '+(open?'disabled':'')))+'<b>'+role.clerk+'</b></div></div>'+
      (done?'<div class="bk-finish">'+controls(done,open,cash)+receipt()+'</div>':surface()+controls(done,open,cash))+'</div>';
    if(cash)find('.bk-body').scrollTop=prev;
    if(q.phase==='receive'&&q.added){
      const purse=document.createElement('span');purse.className='bk-purse';
      purse.innerHTML='<svg viewBox="0 0 120 88"><rect x="6" y="17" width="101" height="64" rx="12" fill="#99382a"/><rect x="9" y="21" width="94" height="49" rx="8" fill="#ffd790"/><rect x="6" y="28" width="101" height="50" rx="11" fill="#de5738"/><rect x="68" y="41" width="46" height="24" rx="8" fill="#94342a"/><circle cx="82" cy="53" r="6" fill="#ffe08c"/></svg><b>＋'+q.extra+'えん</b>';
      find('.bk-wallet')?.append(purse);
    }
  }
  function regularOrder(){
    return 'こんどは '+q.ids.map(id=>breads[id]).join(' と ')+'を ください！';
  }
  function next(skip=false,regular=false){
    clearTimeout(packingTimer);stopFoley();cancelDrag();activeCoin=0;
    if(skip)skipIndex++;
    const level=stats.level,idx=stats.steps[level-1]+skipIndex;
    const previous=regular?q.ids:null;
    q=order(level,idx,stats.style,previous);
    if(previous){
      q.previous=previous;
      for(const id of previous)if(!q.shelf.includes(id))q.shelf.push(id);
      q.shelf.sort((a,b)=>a-b);
    }
    if(!previous)guest=stats.total||skip?((guest+1+Math.floor(Math.random()*3))%4):0;
    hint=0;voice=prompt();caption=lines[voice];
    if(previous)caption=regularOrder();
    render();if(previous)RushStudio.say(caption);else speak(voice);
  }
  function changeLesson(){
    const goal=delta(q),now=sum(q.tray),left=goal-now,denoms=coins(q.level);
    const cue=txt=>{caption=txt;find('.bk-tip').textContent=txt;RushStudio.say(txt)};
    const key=find('[data-act="hint"]');
    if(hint===0){
      hint++;key.textContent='つぎの ヒント';
      cue('いま おさらは '+now+'えん。'+q.total+'えんから '+sum(q.paid)+'えんまで かぞえよう');
      find('.bk-back').classList.add('glow');return;
    }
    const panel=Playroom.dialog('おつりを くらべよう');
    const row=panel.querySelector('.play-row'),msg=panel.querySelector('p');
    const steps=document.createElement('div');steps.className='money-steps';row.before(steps);
    const unit=denoms.find(v=>goal%v===0&&goal/v<=10)||goal||1;
    for(let i=0;i<=goal;i+=unit){
      const mark=document.createElement('b');mark.textContent=q.total+i;mark.classList.toggle('filled',i<=now);steps.append(mark);
    }
    msg.textContent='おつり '+goal+'えん　いま '+now+'えん　'+(!left?'ぴったり！':left>0?'あと '+left+'えん':-left+'えん おおいよ');
    const demo=()=>{
      key.textContent='おてほん';hint=2;row.replaceChildren();
      const option=(title,arr)=>{
        const b=document.createElement('button');b.className='tray-preview';
        b.innerHTML='<strong>'+title+'</strong><span>'+piles(arr)+'</span>';row.append(b);
        b.onclick=()=>{b.querySelectorAll('.bk-stack').forEach((el,i)=>{
          if(!calm())el.animate?.([{opacity:0,transform:'translateY(-20px)'},{opacity:1,transform:'none'}],{duration:330,delay:90*i,fill:'backwards'});
        });chime('coin');RushStudio.say(title)};
      };
      const describe=arr=>unique(arr).map(v=>v+'えんを '+qty(arr,v)+'まい').join('、');
      if(!left)option('このまま かえせるよ',q.tray);
      else if(left>0){
        const add=split(left,denoms);
        option('あと '+describe(add)+' のせる',add);
        if(now)option('ぜんぶ もどして '+describe(split(goal,denoms)),split(goal,denoms));
      }else{
        const drop=q.tray.find(n=>n===-left);
        if(drop)option(drop+'えんを １まい もどす',[drop]);
        else option('ぜんぶ もどして '+describe(split(goal,denoms)),split(goal,denoms));
      }
      row.firstChild.click();
    };
    if(hint===1){hint=2;key.textContent='おてほん';Playroom.btn(row,'おてほん',demo);RushStudio.say(msg.textContent)}
    else demo();
    Playroom.btn(panel,'おさらに もどる',()=>panel.close());
  }
  function showHint(){
    if(q.phase==='change')return changeLesson();
    if(q.phase==='pick'){
      const wrong=q.selected.find(v=>qty(q.selected,v)>qty(q.ids,v));
      const missing=q.ids.find(v=>qty(q.ids,v)>qty(q.selected,v));
      if(wrong!=null)message('pick2',breads[wrong]+'を 1こ もどそう');
      else if(missing!=null){
        message('pick1','あと '+breads[missing]+'を '+(qty(q.ids,missing)-qty(q.selected,missing))+'こ');
        find('[data-act="bun:'+missing+'"]').classList.add('glow');
      }else message('pack0');
      return;
    }
    if(q.phase==='bag'){
      message('bagIn1');find('.bk-loose')?.classList.add('glow');find('.bk-sack').classList.add('glow');return;
    }
    if(q.phase==='receive'){message('receive1');find('.bk-wallet').classList.add('glow');return}
    if(q.phase==='store'){const n=activeCoin||pending(q)[0];find('[data-act="bin:'+n+'"]').classList.add('glow');message(qty(pending(q),n)>1?'store2':'store1',n+'えんを しまおう');return}
    if(hint<2){
      const k=q.phase;
      if(k==='compare'&&!hint)message('compare0','ねだん '+q.total+'えん　と　もらった おかね '+sum(q.paid)+'えん');
      else if(k==='total'&&q.ids.length>2)message('total3',q.items.join(' ＋ ')+' ＝ ？');
      else message(k+(k==='compare'?hint:hint+1));
      hint++;find('[data-act="hint"]').textContent=hint===2?'おてほん':'つぎの ヒント';return;
    }
    const a=answer(q);
    let text;
    if(q.phase==='compare')text=sum(q.paid)+'えんは ねだん'+(a==='short'?'より すくない':a==='over'?'より おおい':'と おなじ')+' → '+names[a];
    else text=(q.phase==='ask'?q.total+' − '+sum(q.paid):q.items.join(' ＋ '))+' ＝ '+a+'えん';
    message('guide0',text);
  }
  function fly(html,from,to,type='',index=0){
    if(!from||!to||calm()||!root.animate)return;
    const token=document.createElement('span');
    token.className='bk-flight '+type;token.innerHTML=html;root.append(token);
    const dest=to.getBoundingClientRect?.()||to,x=from.left+from.width/2,y=from.top+from.height/2;
    const dx=dest.left+dest.width/2-x+(index%2?1:-1)*Math.ceil(index/2)*38;
    const dy=dest.top+dest.height*(type==='handoff'?.78:.5)-y;
    token.style.left=x+'px';token.style.top=y+'px';
    const frame=(u,h,scale,rot=0)=>({transform:'translate(-50%,-50%) translate('+dx*u+'px,'+(dy*u-h)+'px) rotate('+rot+'deg) scale('+scale+')'});
    const flight=token.animate([frame(0,0,.98),frame(.12,28,1.03,-6),frame(.6,54,1,3),frame(1,0,.8),{...frame(1,0,.76),opacity:0}],
       {duration:type?590:390,delay:index*68,easing:'ease-in-out',fill:'both'});
    flight.onfinish=flight.oncancel=()=>token.remove();
  }
  // Offline mono sound sprite. Sources and mix points in mix_bakery.py (Kenney CC0).
  const sounds={"lift":[0.0,0.18],"paper":[0.23,0.39],"seal":[0.67,0.34],"key":[1.06,0.19],"drawer":[1.3,0.67],"close":[2.02,0.32],"coin":[2.39,0.31],"cash":[2.75,0.53],"deposit":[3.33,0.45],"printer":[3.83,1.06]};
  const playingFX=new Set();
  let bank,loading;
  function loadFoley(){
    if(!PREF.sound||bank||loading)return;
    try{
      const c=ac();
      loading=fetch('./audio/bakery-fx.wav').then(r=>r.arrayBuffer()).then(bytes=>c.decodeAudioData(bytes))
        .then(decoded=>{bank=decoded}).catch(()=>{}).finally(()=>{loading=null});
    }catch(_){}
  }
  function stopFoley(){
    for(const s of playingFX){try{s.stop()}catch(_){}}
    playingFX.clear();
  }
  function chime(type,delay=0,pitch=1){
    if(!PREF.sound)return;
    try{
      const c=ac(),t=c.currentTime+delay;
      if(!bank){
        loadFoley();tone(type==='coin'?1450:640,350,.12,'sine',.045,t);return;
      }
      const [offset,duration]=sounds[type],s=c.createBufferSource(),g=c.createGain();
      s.buffer=bank;s.playbackRate.value=pitch;
      g.gain.value=({printer:.34,drawer:.48,cash:.53,deposit:.46,coin:.54,seal:.46})[type]||.43;
      s.connect(g);g.connect(c.destination);playingFX.add(s);
      s.onended=()=>{playingFX.delete(s);s.disconnect();g.disconnect()};
      s.start(t,offset,duration);
    }catch(_){}
  }

  // Use tray positions, not bread IDs: two identical buns are still two separate objects.
  function wrapping(){
    const baked=q.packed.map(i=>q.selected[i]),complete=baked.length===q.ids.length;
    const slots=q.selected.map((id,i)=>q.packed.includes(i)?
      '<span class="bk-vacant" aria-label="ふくろに いれたよ">✓</span>':
      btn('insert:'+i,bread(id)+'<span>'+breads[id]+'</span>','bk-loose','aria-label="'+breads[id]+'を ふくろに いれる"')).join('');
    const back=oval(130,193,111,11,'#7a402735')+
      path('M70 70V45C70 -3 190 -3 190 45V70','none','#904d26',10)+
      path('M70 70V45C70 -3 190 -3 190 45V70','none','#ffda87',4)+
      path('M16 74L43 37H217L244 74L229 190H31Z','#ab5d2d','#763a20',4)+
      path('M22 75L49 44H212L238 75L211 134H49Z','#65361f');
    const contents=baked.map((n,j)=>group(j===baked.length-1?'bk-inside':'',
      inset(bread(n),130+(j-(baked.length-1)/2)*60-54,16+6*(j%2),108,76))).join('');
    const front=path('M16 76H244L229 190H31Z',paint('bag'),'#763a20',4)+
      path('M16 76L45 90L50 189H31Z','#cd7637')+path('M244 76L216 90L210 189H229Z','#cd7637')+
      path('M16 76H244L241 90H19Z','#ffe89f','#965124',3)+
      path((bagImage?'M80 110V180H224V110Z':'M55 110V180H204V110Z'),'#fff2cd','#eba556',3)+
      (baked.length?baked.map((n,j)=>inset(bread(n),(bagImage?78:57)+j*146/baked.length,111,146/baked.length,67)).join(''):
       path('M120 117H140V141H157L130 170L103 141H120Z','#207463'));
    return '<div class="bk-mat bk-wrapping"><div class="bk-prep"><b>トレー</b><div>'+slots+'</div></div>'+
      route('in','いれる')+'<div class="bk-sack'+(complete?' filled':'')+'">'+svg(back+contents+front+stamp(25,119,53),'0 0 260 208')+
      '<output>ふくろ　'+baked.length+' / '+q.ids.length+'こ</output></div></div>';
  }
  function startWrapping(){
    if(q.phase!=='pick'||!take(q,'wrap'))return;
    clearTimeout(packingTimer);cancelDrag();
    voice=prompt();caption='パンを タップしても いれられるよ';render();chime('paper');speak(voice);
  }
  function schedulePacking(){
    clearTimeout(packingTimer);
    const ready=q.phase==='pick'&&BakeryTill.same(q.ids,q.selected);
    if(!ready&&!(q.phase==='bag'&&q.packed.length===q.ids.length))return;
    const current=q;
    packingTimer=setTimeout(()=>{
      if(current!==q||dialog?.open||!find('.bk-body'))return;
      if(drag){schedulePacking();return}
      if(ready)startWrapping();else choose('pack');
    },ready?560:calm()?320:760);
  }
  function insertBread(i,dragged=false){
    if(q.phase!=='bag'||!take(q,i))return;
    const b=find('[data-act="insert:'+i+'"]'),from=b.getBoundingClientRect();
    save();
    const left=q.ids.length-q.packed.length;
    find('.bk-wrapping').outerHTML=wrapping();
    find('.bk-actions').innerHTML=actions();
    const sack=find('.bk-sack');
    if(!dragged&&!calm()){
      const dest=sack.querySelector('svg').getBoundingClientRect();
      fly(bread(q.selected[i]),from,{left:dest.left,width:dest.width,top:dest.top,height:dest.height*.59});
    }
    sack.classList.add(dragged?'placed':'filling');
    chime('paper',dragged||calm()?0:.21,1+q.packed.length*.045);
    caption=left?'あと '+left+'こ いれよう':'ぜんぶ はいったね！';
    find('.bk-tip').textContent=caption;
    voice=left===1?'bagIn2':left?'bagIn1':'pack0';
    if(left===1)speak(voice);
    schedulePacking();
  }

  function pickBread(i,dragged=false){
    if(q.phase!=='pick')return;
    if(q.selected.length>=q.ids.length){message(BakeryTill.same(q.selected,q.ids)?'pack0':'pick2');return}
    const source=find('[data-act="bun:'+i+'"]>svg').getBoundingClientRect();
    q.selected.push(i);editSelection();
    if(!dragged)fly(tongs(i),source,find('.bk-selection button:last-of-type'),'tongs');
    chime('lift');
    const stage=find('.bk-scene');stage.classList.remove('reach');void stage.offsetWidth;stage.classList.add('reach');
    if(q.selected.length===q.ids.length){
      if(!BakeryTill.same(q.selected,q.ids))message(q.selected.some(id=>q.ids.some(other=>other!==id&&q.menu[other]===q.menu[id]))?'pack1':'pick2');
      else schedulePacking();
    }
  }
  function putBack(index,dragged=false){
    if(q.phase!=='pick'||!q.selected.length)return;
    const source=root.querySelectorAll('.bk-piece')[index].getBoundingClientRect();
    const [id]=q.selected.splice(index,1);
    editSelection();sfx('tak');
    if(!dragged)fly(tongs(id),source,find('[data-act="bun:'+id+'"]>svg'),'tongs');
  }
  function editSelection(){
    save();
    clearTimeout(packingTimer);
    for(const b of root.querySelectorAll('.bk-bin')){
      const n=Number(b.dataset.act.split(':')[1]),left=3-qty(q.selected,n);
      if(b.dataset.left===String(left))continue;
      b.dataset.left=left;
      b.querySelector('svg').outerHTML=crate(n);
      b.disabled=!left;
      b.setAttribute('aria-label',breads[n]+' '+q.menu[n]+'えん　のこり '+left+'こ');
    }
    find('.bk-selection div').innerHTML=selection();
    find('.bk-selection output').textContent=q.selected.length+' / '+q.ids.length+'こ';
    find('.bk-help h2').textContent=BakeryTill.same(q.selected,q.ids)?'そろったね！':q.selected.length===q.ids.length?'ちゅうもんと くらべよう':title();
    find('.bk-actions').innerHTML=actions();
    root.querySelectorAll('.glow').forEach(b=>b.classList.remove('glow'));
    find('.bk-tip').textContent=q.selected.length?summary(q.selected):lines.pick0;
    voice='pick0';
  }
  document.getElementById('scr-bakery').addEventListener('pointerdown',e=>{
    const b=e.target.closest('[data-act^="coin:"]');if(!b||q?.phase!=='change')return;
    const ghost=document.createElement('span');ghost.className='math-ghost';
    ghost.innerHTML=money(Number(b.dataset.act.split(':')[1]));find('.bk-back').append(ghost);
    const clear=()=>{ghost.remove();document.removeEventListener('pointerup',clear,true);document.removeEventListener('pointercancel',clear,true)};
    document.addEventListener('pointerup',clear,true);document.addEventListener('pointercancel',clear,true);
  },true);
  function coin(action,n,dragged=false){
    if(q.phase!=='change')return;
    const t=q.tray;
    if(action==='coin'){
      if(!coins(q.level).includes(n))return;
      if(t.length>=Math.max(100,Math.ceil(delta(q)/Math.min(...coins(q.level))))){message('less0','おおきい おかねも つかってみよう');return}
      t.push(n);chime('coin',dragged?0:.17,1.06-Math.log10(n)*.048);
    }else{
      if(action==='clear')t.length=0;
      else if(action==='undo')t.pop();
      else if(t.includes(n))t.splice(t.lastIndexOf(n),1);
      chime('deposit',0,.82);
    }
    save();
    find('.bk-drawer').classList.remove('glow');find('.bk-readout').textContent='¥'+sum(t);
    find('.bk-back').innerHTML=tray();find('.bk-actions').innerHTML=actions();
    if(action==='coin'){
      const slot=find('[data-act="coin:'+n+'"]');
      const landing=Array.from(root.querySelectorAll('[data-act="remove:'+n+'"]')).at(-1);
      landing.style.setProperty('--fall',dragged?'0s':'.26s');
      landing.classList.add('landed');
      if(!dragged)fly(money(n),slot.getBoundingClientRect(),landing);
    }
    find('.bk-back').classList.remove('glow');
    if(hint>=2){
      const left=delta(q)-sum(t);
      find('.bk-tip').textContent=left>0?'あと '+left+'えん':left<0?-left+'えん おおいよ':'ぴったり！';
      return;
    }
    if(hint<3){caption='のせた おかねは タップで もどせるよ';find('.bk-tip').textContent=caption;voice='goBack0'}
  }
  function choose(a,dragged=false){
    if(performance.now()<waitUntil)return;
    cancelDrag();
    const previous=q.phase,from=find(({bag:'.bk-sack>svg',receive:'.bk-wallet',change:'.bk-back',store:'.bk-paid [data-act="stash:'+a+'"]',hand:'.bk-gift .bk-piles svg'})[previous]||'.bk-order')?.getBoundingClientRect();
    const slot=previous==='store'?find('[data-act="bin:'+a+'"]')?.getBoundingClientRect():null;
    const payment=q.incoming.slice(),stored=qty(pending(q),a);
    if(!take(q,a)){
      if(previous==='pick')showHint();
      else if(previous==='store')message('wrong0');
      else if(previous==='change')message(sum(q.tray)<delta(q)?(q.tray.length?'more1':'more0'):'less0');
      else message('retry0');return;
    }
    if(q.phase!=='done')save();
    waitUntil=performance.now()+(previous==='store'?120:285);
    activeCoin=hint=0;
    if(q.phase==='done'){
      if(stats.day!==new Date().toDateString()){stats.day=new Date().toDateString();stats.today=0}
      count++;stats.today++;stats.total++;stats.steps[q.level-1]++;save();skipIndex=0;
      voice='yay'+(count%3===0?6:count%5===0?5:q.added?q.returned.length?3:1:q.returned.length?2:0);
      if(count%3===0)PLAY_STARS.event('bakery');
      chime('paper');chime('printer',calm()?0:.42);
    }else{
      voice=prompt();
      const travel=dragged||calm()?0:.32;
      if(previous==='receive'||previous==='change'){
        const transferred=previous==='receive'?payment:q.returned;
        chime(transferred.every(n=>n===1000)?'paper':'cash',travel);
      }else if(previous==='store'){
        chime(a===1000?'paper':'deposit',travel);
        if(q.phase==='hand')chime('close',travel+.09);
      }else if(previous==='bag')chime('seal');
      else chime('key');
    }
    caption=lines[voice];
    if(previous==='ask')caption=q.phase==='receive'?'あと '+a+'えん おねがいしたら、'+q.extra+'えん くれたよ！':lines[voice];
    if(previous==='change')caption=sum(q.returned)+'えんを かえしたよ！'+(q.phase==='store'?' つぎは レジに しまおう':' パンを わたそう');
    if(previous==='store')caption=q.phase==='hand'?(q.returned.length?'おつり '+sum(q.returned)+'えんを かえして、':'')+sum(q.stored)+'えんを しまったよ！':a+'えん × '+stored+'まい しまったよ！';
    if(previous==='compare'&&q.level===1&&q.added)caption='あと '+q.extra+'えん もらったよ！';
    if(previous==='compare'&&q.level===1&&q.returned.length)caption=sum(q.returned)+'えんを おきゃくさんに かえしたよ！';
    if(q.phase==='done')caption=q.ids.length>1?'パンを '+q.ids.length+'こ わたしたよ！':breads[q.ids[0]]+'を わたしたよ！';
    if(previous==='store'&&q.phase==='hand'&&!calm()){
      const machine=find('.bk-machine');
      find('.bk-readout').textContent='¥'+sum(q.stored);
      find('.bk-drawer').outerHTML=till();
      find('.bk-tip').textContent=sum(q.stored)+'えん しまったよ！';
      find('.bk-paid .bk-label').innerHTML='レジに しまう<span>'+yen(0)+'</span>';
      find('.bk-paid .bk-piles').innerHTML='✓ ぜんぶ しまったよ';
      machine.classList.add('closing');machine.inert=true;machine.classList.toggle('direct',dragged);
      const current=q;
      waitUntil=performance.now()+(dragged?230:660);
      setTimeout(()=>{
        if(current!==q||!root.contains(machine))return;
        render();speak(voice);
      },dragged?230:660);
      if(!dragged)fly(disc(a,stored),from,slot,'deposit');
      return;
    }
    if(previous==='store'&&q.phase==='store'){
      find('.bk-mat').outerHTML=paymentPanel();
      find('.bk-drawer').outerHTML=till();
      find('.bk-readout').textContent='¥'+sum(q.stored);
      find('.bk-actions').innerHTML=actions();find('.bk-tip').textContent=caption;
    }else render();
    if(['store','change'].includes(q.phase)&&previous!=='change'&&previous!=='store'){
      find('.bk-drawer').classList.add('opening');chime('drawer',.06);
    }
    speak(voice);
    if(dragged){find('.bk-scene').classList.add('direct');return}
    if(previous==='bag'){
      find('.bk-scene').classList.add('packing');
      fly(bag(q.selected),from,find('.bk-parcel'),'packed');
    }
    if(previous==='hand')fly(bag(q.selected),from,find('.bk-guest>svg'),'handoff');
    if(previous==='change'||previous==='receive'){
      const arr=previous==='change'?q.returned:payment;
      const target=find(previous==='change'?'.bk-destination .bk-piles':'.bk-paid .bk-piles');
      if(!calm()&&target&&root.animate){
        target.classList.add('arriving');
        const prior=previous==='receive'?q.paid.slice(0,q.paid.length-payment.length):[];
        if(prior.length){
          const old=document.createElement('div');old.className='bk-prior';old.innerHTML=piles(prior);
          target.append(old);setTimeout(()=>old.remove(),420);
        }
      }
      unique(arr).forEach((n,i)=>fly(disc(n,qty(arr,n)),from,target,'',i));
    }
    if(previous==='store')fly(disc(a,stored),from,slot,'deposit');
  }
  function receipt(){
    const now=new Date(),pad=n=>String(n).padStart(2,'0');
    const stamp=now.getFullYear()+'/'+pad(now.getMonth()+1)+'/'+pad(now.getDate())+'　'+pad(now.getHours())+':'+pad(now.getMinutes());
    const row=(label,value,cls='')=>'<div class="'+cls+'"><span>'+label+'</span><b>¥'+value.toLocaleString('ja-JP')+'</b></div>';
    const lineItems=unique(q.selected).map(i=>{
      const n=qty(q.selected,i);
      return row(breads[i]+' ×'+n,q.menu[i]*n);
    }).join('');
    return '<section class="bk-printer" aria-label="レシート"><div class="bk-throat" aria-hidden="true"><i></i></div>'+
      '<div class="bk-paper-feed"><div class="bk-slip"><h3>★ ほしの パンやさん ★</h3>'+
      '<div class="bk-ident"><span>'+stamp+'</span><span>No. '+String(stats.total).padStart(4,'0')+'</span></div>'+
      '<hr>'+lineItems+'<hr>'+row('ごうけい　'+q.ids.length+'こ',q.total,'bk-due')+
      row('もらった おかね',sum(q.paid))+row('おつり',sum(q.returned))+
      '<div class="bk-bars" aria-hidden="true"></div><small>ありがとうございました</small></div></div></section>';
  }
  function sheet(close){
    clearTimeout(packingTimer);cancelDrag();RushStudio.stop();stylePick=stats.style;
    dialog=document.createElement('dialog');dialog.className='bk-modal';
    dialog.innerHTML=close?`<div class="bk-stamp">${clerk(true)}</div><h2>おつかれさま！</h2><p>${stats.today?'きょうは '+PlayWords.people(stats.today)+'に パンを わたしたよ！':'きょうは ここまで。また あそぼうね！'}</p><p>いままで　${PlayWords.people(stats.total)}</p><p>${btn('readCount','♪ きく')}</p><div class="bk-actions">${btn('resume','つづける')}${btn('home','おみせを しめる','bk-primary')}</div>`:
    `<h2>どんな おしごと？</h2>${bagImage?btn('plainBag','いつもの ふくろに もどす'):''}<div class="bk-roles">${Object.keys(service).map((id,i)=>btn('style:'+id,'<b>'+service[id]+'</b><small>'+['しまうのは おまかせ','ぜんぶ じぶんで','けいさん だけ'][i]+'</small>',stylePick===id?'current':'')).join('')}</div><p>↓ けいさんを えらんで スタート</p><div class="bk-steps">${levels.map((s,i)=>btn('set:'+(i+1),'<b>'+(i+1)+'　'+s+'</b><small>'+examples[i]+'</small>',i+1===q.level?'current':'')).join('')}</div>${btn('resume','いまの もんだいに もどる')}`;
    root.append(dialog);dialog.onclose=e=>{
      e.target.remove();
      if(e.target===dialog){dialog=null;if(find('.bk-body'))schedulePacking()}
    };dialog.showModal();
    if(close&&stats.today)speak('finish0');
  }
  // A touch that follows a drag may produce pointerup without a native click.
  // Complete draggable controls on release and ignore that gesture's later click.
  let consumedTouch=false;
  function act(e){
    if(consumedTouch&&e.isTrusted&&e.detail)return;
    if(drag)return;
    const b=e.target.closest('[data-act]');
    if(!b||b.disabled||!root.contains(b))return;
    const [action,arg]=b.dataset.act.split(':'),n=Number(arg);
    if(action==='wrap'){startWrapping();return}
    if(action==='insert'){insertBread(n);return}
    if(action==='unbag'||action==='shelf'){
      if(q.phase==='bag'&&take(q,action)){
        clearTimeout(packingTimer);
        if(action==='shelf')q.selected.pop();
        voice=prompt();caption=lines[voice];render();chime('paper');
      }
      return;
    }
    if(action==='home'){show('home');return}
    if(find('.bk-machine.closing'))return;
    if(action==='level'||action==='close'){sheet(action==='close');return}
    if(action==='readCount'){RushStudio.say([...dialog.querySelectorAll('p')].slice(0,2).map(p=>p.textContent).join('。'));return}
    if(action==='fresh'){dialog.close('fresh');return}
    if(action==='resume'){dialog.close();return}
    if(action==='style'){
      stylePick=arg;
      dialog.querySelectorAll('[data-act^="style:"]').forEach(b=>b.classList.toggle('current',b.dataset.act==='style:'+arg));
      return;
    }
    if(action==='set'){dialog.close();stats.level=n;stats.style=stylePick;skipIndex=0;next();return}
    if(action==='regular'&&q.phase==='done'){if(performance.now()>=waitUntil)next(false,true);return}
    if(action==='plainBag'){
      try{localStorage.removeItem('asobi-bag-card')}catch{return}
      bagVersion++;bagImage='';dialog.close();dialog=null;render();return;
    }
    if(action==='repeat'){if(q.previous&&q.phase==='pick')RushStudio.say(regularOrder());else speak(voice);return}
    if(action==='pay'&&!q.tray.length){message('goBack0');find('.bk-drawer').classList.add('glow');return}
    if(action==='hint'){showHint();return}
    if(action==='bun'){pickBread(n);return}
    if(action==='unpick'||action==='drop'){putBack(action==='drop'?n:q.selected.length-1);return}
    if(action==='stash'){activeCoin=n;find('.bk-paid .bk-piles').innerHTML=piles(pending(q),'stash');find('.bk-actions').innerHTML=actions();root.querySelectorAll('.glow').forEach(b=>b.classList.remove('glow'));message('store1',n+'えんの ひきだしを えらぼう');return}
    if(action==='bin'){
      if(activeCoin&&n!==activeCoin){message('wrong0');return}
      choose(n);return;
    }
    if(action==='storeHelp'){if(activeCoin)choose(activeCoin);else showHint();return}
    if(['coin','remove','clear','undo'].includes(action)){coin(action,n);return}
    if(action==='next'||action==='skip'){if(performance.now()>=waitUntil)next(action==='skip');return}
    choose(action==='num'?n:action==='parcel'?'hand':action);
  }
  function cancelDrag(){
    if(!drag)return;
    drag.ghost.remove();root.querySelectorAll('.target').forEach(b=>b.classList.remove('target'));drag=null;
  }
  function down(e){
    consumedTouch=false;
    const b=e.target.closest('.bk-bin,.bk-piece,.bk-loose,.bk-wallet,.bk-slot,button.bk-stack,.bk-gift,.bk-back');
    if(!b||b.disabled||e.button!==0||drag||find('.bk-machine.closing'))return;
    const [op,n]=b.dataset.act?.split(':')||[];
    let type=op,dest,art;
    if(op==='bun'){dest='.bk-selection';art=tongs(+n)}
    else if(op==='drop'){dest='[data-act="bun:'+q.selected[+n]+'"]';art=tongs(q.selected[+n])}
    else if(op==='insert'){dest='.bk-sack';art=bread(q.selected[+n])}
    else if(op==='coin'){dest='.bk-back';art=money(+n)}
    else if(op==='stash'){dest='[data-act="bin:'+n+'"]';art=disc(+n,qty(pending(q),+n))}
    else if(op==='receive'){dest='.bk-paid';art=b.querySelector('.bk-piles').innerHTML}
    else if(op==='parcel'){dest='.bk-destination';art=bag(q.selected)}
    else if(q.phase==='change'&&b.closest('.bk-back')&&q.tray.length){dest='.bk-destination';art=piles(q.tray);type='pay'}
    else return;
    const ghost=document.createElement('span');ghost.className='bk-flight'+(['bun','drop'].includes(op)?' tongs':'');ghost.innerHTML=art;ghost.hidden=true;
    root.append(ghost);b.setPointerCapture(e.pointerId);
    drag={b,ghost,dest,type,n:+n,x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};
  }
  function move(e){
    if(drag?.id!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)return;
    drag.moved=true;drag.ghost.hidden=false;
    drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
    drag.ghost.style.transform='translate(-50%,-50%)';
    const zone=find(drag.dest);if(!zone)return;
    const r=zone.getBoundingClientRect();
    const inside=r=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
    const actor=drag.dest==='.bk-destination'?find('.bk-guest'):drag.type==='receive'?find('.bk-clerk'):null;
    drag.valid=inside(r)||(actor&&inside(actor.getBoundingClientRect()));
    zone.classList.toggle('target',drag.valid);
  }
  function up(e){
    if(drag?.id!==e.pointerId)return;
    move(e);
    const {b,n,type,moved,valid}=drag;
    cancelDrag();
    if(e.pointerType==='touch'){
      consumedTouch=true;
      if(!moved){b.click();return}
    }else{
      if(!moved)return;
      const block=ev=>{ev.stopImmediatePropagation();ev.preventDefault()};
      b.addEventListener('click',block,{once:true,capture:true});
      setTimeout(()=>b.removeEventListener('click',block,true),120);
    }
    if(!valid){if(type==='stash')message('wrong0');return}
    if(type==='bun')pickBread(n,true);
    else if(type==='drop')putBack(n,true);
    else if(type==='insert')insertBread(n,true);
    else if(type==='coin')coin(type,n,true);
    else choose(type==='stash'?n:type==='parcel'?'hand':type,true);
  }
  function enter(){
    root=document.getElementById('scr-bakery');loadFoley();prepareStamp();
    let data;try{data=JSON.parse(localStorage.getItem(key))}catch(_){}
    const valid=n=>Number.isSafeInteger(n)&&n>=0?n:0;
    const day=new Date().toDateString();
    stats={day,style:Object.hasOwn(service,data?.style)?data.style:'easy',total:valid(data?.total),today:data?.day===day?valid(data.today):0,
      level:[1,2,3,4,5,6].includes(data?.level)?data.level:2,steps:levels.map((_,i)=>valid(data?.steps?.[i]))};
    root.onclick=act;root.onpointerdown=down;root.onpointermove=move;root.onpointerup=up;
    root.onpointercancel=root.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag()};
    consumedTouch=false;count=skipIndex=waitUntil=0;guest=Math.floor(Math.random()*4);
    if(!resumeOrder(data?.order))next();
  }
  function resumeOrder(draft){
    const v=draft?.q;
    if(!v||v.level!==stats.level||v.style!==stats.style||
       !['pick','bag','total','receive','compare','ask','change','store','hand'].includes(v.phase))return false;
    const list=(a,n,max)=>Array.isArray(a)&&a.length<=n&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=max);
    if(!['ids','shelf','selected','packed'].every(k=>list(v[k],5,4))||
      !['menu','items','options','paid','stored','tray','incoming','returned'].every(k=>list(v[k],1000,5000))||
      !v.ids.length||v.menu.length!==5||!v.ids.every(i=>v.shelf.includes(i))||
      v.packed.some(i=>i>=v.selected.length)||v.total!==sum(v.ids.map(i=>v.menu[i]))||
      !Number.isInteger(v.extra)||v.extra<0||v.extra>1000||!Number.isInteger(draft.guest)||draft.guest<0||draft.guest>3)return false;
    if(!list(v.previous,3,4))delete v.previous;
    q=v;guest=draft.guest;hint=activeCoin=0;voice=prompt();caption=lines[voice];render();
    dialog=document.createElement('dialog');dialog.className='bk-modal';
    dialog.innerHTML='<h2>つづきから あそぶ？</h2><div class="resume-buns">'+q.ids.map(breadId=>bread(breadId)).join('')+'</div><p>'+summary(q.ids)+'　・　'+title()+'</p><div class="bk-actions">'+btn('resume','つづきから','bk-primary')+btn('fresh','あたらしい おきゃくさん')+'</div>';
    root.append(dialog);
    dialog.onclose=e=>{
      e.target.remove();
      if(dialog!==e.target||!find('.bk-body'))return;
      dialog=null;
      if(e.target.returnValue==='fresh')next(true);else{schedulePacking();speak(voice)}
    };
    dialog.showModal();return true;
  }
  function leave(){bagVersion++;bagImage='';clearTimeout(packingTimer);stopFoley();cancelDrag();dialog?.close();RushStudio.stop();root.replaceChildren()}
  return {enter,leave};
})();
