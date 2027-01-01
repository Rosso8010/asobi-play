const Bakery=(()=>{
  'use strict';
  const {sum,split,order,delta,answer,take,pending,moveCash,stock,tender}=BakeryTill;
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
  Object.assign(lines,serviceLines,{
    bagClose:'ぜんぶ はいったね！ ふくろを とじよう。',
    order:'たべたい パンを ３こまで えらんでね。',wallet:'おきゃくさんの ばん。おさいふから １まいずつ おさらに だそう。',
    changeDirect:'レジから おきゃくさんの おさらへ、１まいずつ かえそう！',
    pick2:'ちがう パンを たなに もどそう。',bagIn1:'トレーから ふくろへ ひとつずつ はこぼう。',
    store0:'おさらから おなじ きんがくの ところへ １まいずつ しまおう。'
  });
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
  const soft=(id,a,b,c)=>'<radialGradient id="bk-'+id+'" cx=".37" cy=".26" r=".78"><stop stop-color="'+a+'"/><stop offset=".58" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>';
  function definitions(){
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+mint()+
      [['butter','#ffdc73','#ed8626','#a23915'],['toast','#e78127','#c04b11','#902a0d'],['cookie','#fffcad','#ffde67','#ef9b32'],
       ['berry','#ff8673','#f33142','#bd1237'],['glaze','#ffc5d1','#ff7397','#e74066'],
       ['honey','#fff896','#ffd135','#ff851b'],['fur','#fffefa','#fff2d8','#f1bc9c'],['chestnut','#f6b47c','#cc7946','#9f482e'],
       ['tabby','#ffdc95','#faab56','#da6b27'],['charcoal','#61516a','#44384c','#362733'],
       ['rose','#fc8077','#ef4a52','#a82747'],['blush','#ff8377','#ff9181aa','#ff978100'],['puff','#fff','#fffefd','#e9d4c9']].map(a=>soft(...a)).join('')+
      grad('wicker','#ffdd90','#ea9644','#b4652c')+grad('linen','#fff8ec','#ffedc8','#eabd7d')+
      [['sun','#fff7a2','#ffce35','#f99626'],['bun','#ffe396','#f8a038','#b45123'],['cream','#fffef5','#fff0ca','#edb990'],['pink','#ffd4dd','#fa8ca3','#ed5573'],
      ['sable','#f4bb82','#c08152','#955739'],['cat','#ffdfa0','#f8ad5b','#d67838'],['snow','#fff','#fff7ed','#fed7b8'],['apron','#55c5a4','#138b7e','#116453'],['bag','#fff0b1','#efb163','#c77439']].map(a=>grad(...a)).join('')+'</defs></svg>';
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
  // Art is mirrored about the centre of the counter. Eyes, ears, arms and
  // the bag have separate pivots, so a nod never moves the customer's grip.
  const pair=draw=>[0,1].map(s=>'<g transform="translate('+(s*200)+' 0) scale('+(s?-1:1)+' 1)">'+draw(s)+'</g>').join('');
  const stroke=(d,c,w=3)=>path(d,'none',c,w);
  function bow(x,y,tilt,color){
    return '<g transform="translate('+x+' '+y+') rotate('+tilt+')">'+
      path('M1 -5C-31 -31 -35 -8 -29 11Q-26 23 0 6Q31 26 30 9Q35 -28 1 -5Z',paint(color),'#843632',2.8)+
      stroke('M-24 -9L-17 -7M11 -3L21 -8','#fff1bb',3)+stroke('M-19 4L-7 0M7 0L17 5','#79283077',3)+
      rect(-8,-10,16,20,6,'#922e34')+rect(-6,-8,12,16,5,'#ffa345')+dot(-2,-4,2,'#fffa97')+'</g>';
  }
  function expression(who,happy){
    const star=who===4,cat=who===1,dark='#452428',eyes=pair(()=>'<g transform="translate(68 103)">'+
      oval(0,0,11,13,'#fffcf2')+
      group('bk-gaze',oval(0,-1,9.7,12,dark)+oval(0,4,7,6,'#a75b2c')+oval(0,-3,8,8,'#311f2b')+
        dot(-3,-6,3.9,'white')+dot(4,2,2,'#fff6d2')+dot(-1,7,1.3,'#ffc973'))+
      stroke('M-10 -3Q-8 -15 2 -13',dark,2.6)+'</g>');
    return pair(()=>oval(51,119,19,12,paint('blush'))+stroke('M45 120l2-4m5 5 2-4','#fff2c7',2.2)+
      (who===3?'':stroke('M60 84q6-5 13-2','#9e5034',3.2)))+
      (happy?stroke('M56 106Q66 86 79 104M121 104Q134 86 144 106',dark,6):
        group('bk-lids',eyes))+
      (star?'':path('M93 111Q100 107 107 111Q108 115 100 118Q92 115 93 111Z',cat||who===0?'#c26457':dark)+dot(98,112,1.5,'#ffd9b4'))+
      (happy||star?'<g transform="translate(100 '+(star?111:122)+') scale('+(happy?1:.77)+')">'+
        path('M-14 -2Q0 2 14 -2Q12 14 0 14Q-12 14 -14 -2Z',dark,dark,3)+path('M-9 8Q0 1 9 8Q0 18 -9 8','#ff8684')+'</g>':
        stroke('M100 117Q94 128 85 120M100 117Q106 128 115 120',dark,3.7));
  }
  function friend(which,happy,holding=false){
    const rabbit=which===0,cat=which===1,bear=which===2,panda=which===3;
    const f=paint(['fur','tabby','chestnut','puff'][which]),fur=panda?paint('charcoal'):f;
    const outline=panda?'#422834':'#783b27',shirt=['#e94d54','#2f89ae','#217c65','#8561a6'][which];
    const ears=pair(s=>group('bk-perk ear-'+s,rabbit?
      path('M43 72C29 49 21 6 41 5C65 2 71 47 73 66Z',f,outline,4)+path('M45 58Q29 13 44 17Q56 18 61 55Z',paint('pink')):
      cat?path('M22 88Q18 41 29 25Q36 19 80 59Z',f,outline,4)+path('M34 72L34 36Q43 38 64 58Z','#ec8170'):
      dot(47,55,31,outline)+dot(47,54,27,fur)+dot(48,56,17,bear?'#8e472b':'#261e2d')+dot(49,59,14,bear?'#f5a782':'#776477')+
      stroke('M30 44Q36 34 46 34','#fff4d061',4)));
    const cheeks=cat?path('M31 110Q31 99 59 100Q82 102 95 77Q100 65 105 77Q118 102 141 100Q169 99 169 110Q161 152 100 152Q39 152 31 110',paint('fur'))+
      pair(()=>path('M27 85l23 7-24 4M26 100l16 4-15 5M76 52l10 23 1-25','#bd5726')+stroke('M39 117L12 113M42 124L18 133','#723825',3))+
      path('M92 48L100 72L108 48','#bd5726'):
      panda?pair(()=>path('M44 107C43 86 75 69 83 92Q86 118 58 120Q45 119 44 107Z',fur)):
      bear?oval(100,119,33,24,paint('cream'))+stroke('M83 54L91 48L95 55L106 50','#ffcc89',4):oval(100,120,27,20,'#fff8eb');
    const trim=rabbit?bow(150,57,24,'rose'):cat?'':
      bear?'<g transform="rotate(-12 75 46)">'+dot(77,17,7,'#5a3629')+path('M23 51C24 10 112 1 129 40Q124 57 23 51Z',paint('apron'),'#543229',4)+
      path('M61 47Q122 29 149 49Q142 68 61 47Z','#52b29a','#563326',3)+stroke('M38 37L57 29','#82dfbf',4)+'</g>':
      path('M101 47Q102 14 61 13Q59 41 101 47Q110 7 146 17Q138 50 101 47Z',paint('apron'),'#28503d',3)+stroke('M77 25L101 47L128 27','#d6ee87',3);
    const head=group('bk-crown',ears+path(cat?'M24 96C23 24 177 24 176 96L185 116L177 115Q174 155 100 155Q26 155 23 115L15 116Z':
      'M22 107C21 75 47 42 100 42C153 42 179 75 178 107C185 175 15 175 22 107Z',f,outline,4)+
      stroke('M44 79Q52 64 73 58','#fff5ca9e',5)+cheeks+expression(which,happy)+trim);
    const torso=path('M27 194Q25 126 100 125Q175 126 173 194Z',shirt,outline,4)+
      pair(()=>path('M48 142L59 137L81 193H65Z','#fff2bf')+dot(69,178,5,'#e89939'))+
      path('M44 139Q59 188 100 162Q141 188 156 139Z','#ffebaf',outline,3)+dot(100,174,8,'#ffca62');
    const paws=pair(s=>group('bk-mitt hand-'+s,
      path('M25 190C9 182 16 162 30 160Q46 154 57 168Q65 181 51 190Q39 196 25 190Z',fur,outline,3.7)+
      stroke('M30 190l1-7M43 192l1-8',panda?'#967c8a':'#b46749',2.6)+stroke('M24 174l5-5','#fff9df9c',3.4)));
    const parcel=holding?group('bk-received',inset(bag(q.ids),60,128,80,78)):'';
    return svg(oval(100,193,91,8,'#88412d42')+torso+head+parcel+paws,'0 0 200 203').replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ');
  }
  function clerk(happy){
    const line='#8c3b1b';
    const chef=path('M29 194Q28 132 100 122Q172 132 171 194Z',paint('puff'),edge,4)+
      path('M54 194L46 138H59L67 158H133L141 138H154L146 194Z',paint('apron'),'#12554c',3)+
      stroke('M64 165H136M62 188H138','#93dec3',2)+pair(()=>dot(72,173,5,'#ffc545')+dot(71,171,2,cream));
    const toque='<g transform="rotate(-6 100 58)">'+
      path('M57 66L52 45C25 27 51 6 75 17C83 -1 118 0 128 18C154 6 175 33 147 46L143 66Z',paint('puff'),'#733b2b',4)+
      stroke('M55 31Q59 22 71 27M80 25Q84 13 97 13','white',5)+stroke('M66 47L63 39M82 47L79 33M118 47L122 34M134 47L137 40','#dec2ac',3)+
      path('M54 52Q100 47 146 52L144 66Q100 61 56 66Z',paint('rose'),'#963322',2.7)+
      dot(126,57,12,'#ac5132')+dot(126,56,10,'#ffdd6d')+stroke('M122 60L130 52M126 56v-4m0 4h5','#bf6125',2)+'</g>';
    const head=path('M86 39Q100 17 114 39L135 64L181 69Q204 73 186 94L157 120L164 151Q167 173 147 166L100 145L53 166Q33 173 36 151L43 120L14 94Q-4 73 19 69L65 64Z',paint('honey'),line,4)+
      path('M22 83L57 76L71 67L21 73Q12 76 22 83Z','#fff799')+stroke('M24 78L41 76','#fffef4',5)+
      stroke('M45 150L48 136M154 150L152 140','#ffcf38',3)+expression(4,happy)+toque;
    const arms=pair(s=>group('bk-chef-hand hand-'+s,
      stroke('M44 157Q24 160 26 179',edge,28)+stroke('M44 157Q24 160 26 179','#fff4d6',20)+
      path('M15 161Q29 157 43 169L38 179L11 174Z','#299c85','#184c3d',3)+
      path('M13 191Q1 163 29 168C39 160 51 176 41 189Q32 199 13 191Z',paint('puff'),edge,3.5)+stroke('M19 191v-5m10 6v-5','#ca9d85',2.5)));
    return svg(oval(100,194,92,7,'#6d352543')+chef+group('bk-crown',head)+bow(100,150,3,'rose')+arms,'0 0 200 203').replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ');
  }
  // Store a shelf position alongside each tray entry, including identical buns.
  // Older saves recorded the kind only. Allocate a distinct spot for each.
  function stockSlots(order){
    const used=new Set();
    return order.selected.map((n,i)=>{
      let slot=order.slots?.[i];
      if(![0,1,2].includes(slot)||used.has(n+':'+slot))
        slot=[1,2,0].find(s=>!used.has(n+':'+s));
      used.add(n+':'+slot);
      return slot;
    });
  }
  function breadBasket(){
    const rim=path('M4 95Q100 107 196 95L182 124Q104 137 18 124Z',paint('wicker'),'#804224',3);
    const braid=Array.from({length:19},(_,i)=>{
      const x=11+i*9.8,y=98+5*Math.sin(i*Math.PI/18),skew=(9-i)*.9;
      return path('M'+x+' '+y+'l'+skew+' 24','none','#8f4a28',6)+path('M'+(x+.7)+' '+y+'l'+skew+' 24','none','#ffcc74',3.5);
    }).join('');
    return svg(path('M4 96L23 24Q26 16 34 16H166Q174 16 177 24L196 96Z','#884124','#d08a44',7)+
      path('M7 96L20 26L48 31L75 21L122 29L159 20L183 31L193 96L173 117H23Z',paint('linen'),'#ffd994',2)+
      path('M10 98L38 86L26 46L54 73L149 71L176 40L161 87L190 100','#e4b577')+
      [[100,56],[57,100],[142,100]].map(([x,y])=>oval(x,y,34,8,'#95552842')+dot(x-8,y-1,2,'#c17939')+dot(x+2,y+2,1.7,'#c17939')).join(''),'0 0 200 136')
      .replace('<svg ','<svg class="bk-liner" preserveAspectRatio="none" ')+
      svg(rim+braid+path('M5 96Q100 108 195 96M14 112Q100 124 186 112','none','#874523',9)+
        path('M5 95Q100 107 195 95M14 111Q100 123 186 111','none','#f3ae5a',5)+
        path('M6 94Q100 106 194 94M19 122Q100 134 181 122','none','#ffe39a',2),'0 0 200 136')
        .replace('<svg ','<svg class="bk-rim" preserveAspectRatio="none" ');
  }
  const products=()=>q.shelf.map(product).join('');
  const shelfNames=['おく','ひだり','みぎ'];
  const stockLabel=(n,s)=>breads[n]+' '+shelfNames[s]+'の パン '+q.menu[n]+'えん';
  const basketLabel=n=>breads[n]+'の かご　のこり '+(3-qty(q.selected,n))+'こ';
  function product(n){
      const stock=shelfNames.map((_,s)=>{
        if(q.selected.some((id,i)=>id===n&&q.slots[i]===s))return '';
        return btn('bun:'+n,bread(n),'bk-stock-bun','data-slot="'+s+'" aria-label="'+stockLabel(n,s)+'"');
      }).join('');
      return '<div class="bk-bin" data-rack="'+n+'" role="group" tabindex="0" data-zone="rack" aria-label="'+basketLabel(n)+'">'+
        '<div class="bk-basket">'+breadBasket()+stock+'</div><span class="bk-tag">'+(NextPlay.tag(n)||breads[n])+'<b>'+q.menu[n]+'えん</b></span></div>';
  }
  function tongs(n){
    return bread(n)+svg(path('M24 100L74 19Q80 9 86 19L136 100','none','#754537',12)+
      path('M24 100L74 19Q80 9 86 19L136 100','none','#e4f2f2',7)+
      path('M36 81L22 102M124 81L138 102','none','#12796c',14)+dot(80,18,6,'#ffcd61'),'0 0 160 120');
  }
  function kitchen(){
    // Keep the window free of decorative loaves: every bun on the shelf is playable.
    const left=rect(-18,16,310,180,5,'#ae633c')+rect(-8,24,293,152,2,'#ffe8bf')+
      rect(-5,32,280,132,1,'#ade3ed')+dot(49,76,24,'#fff6be')+
      path('M-10 125Q44 83 104 116Q205 69 274 113V166H-10Z','#91c697')+
      path('M-10 143Q65 91 161 146Q203 97 274 147V166H-10Z','#599e83')+
      [63,202].map(x=>rect(x,30,10,141,1,'#ffedc4')).join('')+rect(-10,165,300,12,3,'#e69959');
    const oven=rect(735,27,256,175,32,'#b9673e')+rect(747,34,231,158,26,'#e89458')+
      path('M766 165V99C766 23 962 23 962 99V165Z','#743929','#ffd08b',9)+
      path('M779 158V111Q869 27 951 111V158Z','#d3722c')+path('M796 157Q783 132 818 111L816 138Q870 135 867 83Q900 100 904 138L929 112Q943 137 934 157Z','#ffc85e');
    const steam=[800,848,905].map((x,i)=>group('bk-steam s'+i,path('M'+x+' 100q14-8 1-16t1-15','none','#fff6c6cc',4))).join('');
    return svg(rect(0,0,1000,235,0,'#ffe2b2')+rect(288,14,420,174,0,'#b5e7e5')+path('M280 180Q320 45 475 112T720 60V211H280','#8fc99a')+
      [320,440,570,680].map(x=>rect(x,27,11,180,0,'#fff4d7')).join('')+left+oven+steam+
      rect(0,14,1000,164,0,'#fff3d470')+
      rect(0,178,1000,58,0,'#d38b56')+rect(0,180,1000,14,2,'#ffcf8a')+
      Array.from({length:20},(_,i)=>path('M'+i*50+' 0h50v22a25 16 0 0 1-50 0Z',i%2?'#fff3d2':'#dc5946')).join(''),'0 0 1000 230').replace('<svg ','<svg preserveAspectRatio="none" ');
  }
  // Baked goods share a light source at the upper left. Use the same artwork
  // on the order slip, in the tongs, on the tray and in the paper bag.
  const loafCache=[];
  function bread(i){
    if(loafCache[i])return loafCache[i];
    const line='#883e22',cut='#b65620';
    const shine=d=>path(d,'none','#fff7c9',4);
    const salt=points=>points.map(([x,y])=>path('M'+x+' '+y+'l4-1 1 4-4 1Z','#fff9d8','#ffecb2',1)).join('');
    let a='';
    if(i===0){
      // Each folded layer rounds over the one underneath.
      const roll=(d,h)=>path(d,paint('butter'),line,2.8)+shine(h);
      a=roll('M45 83Q9 109 6 78Q2 58 30 47L117 31Q143 29 153 63Q157 83 123 80Z','M14 68Q18 59 25 58')+
        roll('M30 91C6 77 18 39 44 32Q85 5 124 26Q149 38 138 75Q132 89 109 89Z','M28 55Q35 42 45 42M118 32L125 37')+
        roll('M49 94C22 71 37 24 65 17Q92 5 112 31Q133 67 107 88C94 99 57 100 49 94Z','M47 46Q52 27 69 25M77 24L82 25')+
        path('M45 74Q56 91 107 78Q93 99 54 91Z','#f6a02e')+path('M49 58Q49 71 60 75M96 25Q112 39 113 54','none','#ffd875',3)+
        salt([[63,40],[78,32],[85,48],[73,54],[26,62],[127,48],[102,57],[57,61],[107,36]]);
    }else if(i===1){
      a=path('M9 66C5 12 149 5 151 61C155 115 10 115 9 66Z',paint('butter'),line,3)+
        path('M9 68C2 28 40 8 80 8C126 8 159 36 150 65Q137 89 80 90Q22 90 9 68Z',paint('cookie'),'#aa6026',3);
      const lattice='M13 44Q53 54 69 89M34 22Q88 40 109 87M66 10Q122 30 142 72M104 11Q137 28 150 50M10 60Q38 25 74 10M26 80Q56 33 111 15M59 88Q80 50 137 29M99 88Q122 58 149 49';
      a+='<g transform="translate(0 2)">'+path(lattice,'none','#fff4b3',5)+'</g>'+path(lattice,'none','#d99031',3.3)+
        shine('M21 41L28 33M44 28L53 24M62 19L74 16')+salt([[52,46],[34,57],[92,31],[115,50],[86,60],[70,36],[113,74],[80,21]]);
    }else if(i===2){
      a=path('M12 68C10 5 146 5 148 67Q149 102 81 102Q13 102 12 68Z',paint('butter'),line,3)+
        path('M12 61C15 8 136 1 148 60Q147 79 127 68Q117 61 113 76Q108 95 91 79Q79 68 66 79Q44 95 40 68Q38 64 30 70Q13 81 12 61Z',paint('glaze'),'#b53847',3)+
        shine('M27 51Q33 37 49 36M48 68L50 72M101 75L104 71')+
        path('M47 41Q42 28 56 26Q53 14 76 22Q94 14 105 22Q119 24 112 39Q122 49 105 50Q95 60 79 55Q63 60 58 51Q44 53 47 41',paint('snow'),'#ec9f80',2)+
        path('M58 22C55 6 79 10 81 15C92 5 111 14 101 33Q81 67 58 22Z',paint('berry'),'#a32636',2.5)+
        path('M81 18Q69 23 59 8L74 10L80 2L86 10L104 5Q96 22 81 18Z','#489258','#386830',2)+
        [[67,26],[78,24],[91,26],[84,35],[74,34],[82,43]].map(([x,y])=>oval(x,y,1.8,2.6,'#fff6b6')).join('')+
        path('M35 59l6-3m23 5 4 4m44-6 6-3m12 3 4 3M81 62h5','none','#fff0cf',3);
    }else if(i===3){
      a=path('M9 62C9 26 41 11 80 12C119 9 151 29 151 64C149 113 8 116 9 62Z',paint('butter'),line,3)+
        path('M14 60C13 26 47 9 80 12C115 10 147 31 146 59C142 93 21 100 14 60Z',paint('toast'))+
        oval(81,44,31,14,'#8d29194a')+shine('M26 49Q29 32 51 26M56 24L63 23')+
        path('M119 32Q131 39 134 51M64 58Q76 64 96 58','none','#f79338',3)+
        Array.from({length:22},(_,j)=>{
          const r=Math.sqrt(j)*5.2,x=80+r*Math.cos(j*2.4),y=43+r*.48*Math.sin(j*2.4);
          return '<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+j*47+')">'+oval(0,0,2,3.6,'#482323')+dot(-.6,-1,1,'#885035')+'</g>';
        }).join('');
    }else{
      a=path('M9 64C8 33 151 34 151 67Q148 101 82 102Q13 101 9 64Z',paint('butter'),line,3)+
        path('M11 63Q80 27 148 61Q146 87 126 82Q114 97 91 89Q70 99 56 88Q38 94 30 81Q13 86 11 63Z',paint('cream'),cut,2)+
        path('M30 80Q23 75 49 66M55 87Q44 76 77 65M91 88Q78 79 107 66M126 81Q111 76 135 66','none','#f1c57d',4)+
        path('M8 64Q3 22 43 28Q53 7 81 15Q103 6 118 27Q154 19 153 64Q140 53 119 64Q103 77 82 66Q56 78 40 65Q25 56 8 64Z',paint('butter'),line,3)+
        path('M43 28Q33 41 40 64M81 15Q70 32 82 65M118 27Q115 34 119 63','none',cut,4)+
        shine('M17 47Q18 37 28 36M47 42Q46 28 62 22M86 34Q87 23 97 23M127 34L134 35');
    }
    return loafCache[i]=svg(oval(80,96,67,9,'#7d331936')+a,'0 0 160 110');
  }
  const coinStyle={1:['#f3f8f8','#b8c5cc','#445365'],5:['#ffec93','#d6a841','#785723'],10:['#ffcb99','#ce794a','#743515'],50:['#f9ffff','#a9b7c6','#3d5065'],100:['#fafcff','#b6c5cd','#36495a'],500:['#fff4b2','#dcac42','#725317']};
  function money(n){
    if(n===1000)return '<i class="bk-bill">1000</i>';
    const [a,b,c]=coinStyle[n];
    return `<i class="bk-coin ${n===5||n===50?'hole':''}" style="--hi:${a};--lo:${b};--edge:${c}">${n}</i>`;
  }
  // Display two sides at different angles. A coin with a hole shows the pile underneath.
  function mint(){
    const stamp=(t,y,size,c)=>'<text x="50" y="'+y+'" font-family="Arial,sans-serif" font-weight="900" text-anchor="middle" font-size="'+size+'" fill="'+c+'">'+t+'</text>';
    const head=t=>'<g id="bk-cash-'+t+'">';
    const money=tender.slice(0,6).map(n=>{
      const [hi,lo,edge]=coinStyle[n],pierced=n===5||n===50;
      const ring='M50 2a48 48 0 1 0 0 96a48 48 0 1 0 0 -96'+(pierced?'M50 39a11 11 0 1 0 0 22a11 11 0 1 0 0 -22':'');
      const metal='<linearGradient id="alloy'+n+'" x2=".75" y2="1"><stop stop-color="'+lo+'"/><stop offset=".22" stop-color="'+hi+'"/><stop offset=".53" stop-color="'+lo+'"/><stop offset=".82" stop-color="'+hi+'"/><stop offset="1" stop-color="'+lo+'"/></linearGradient>';
      const disk='<path d="'+ring+'" fill-rule="evenodd" fill="url(#alloy'+n+')" stroke="'+edge+'" stroke-width="2"/>'+
        '<circle cx="50" cy="50" r="44" fill="none" stroke="'+hi+'" stroke-width="3"/>'+
        '<circle cx="50" cy="50" r="40" fill="none" stroke="'+edge+'" stroke-width="2.5" stroke-dasharray="1.1 3.6" opacity=".6"/>';
      const flowers=(x,y,d)=>'<g transform="translate('+x+' '+y+')">'+Array.from({length:d},(_,i)=>'<g transform="rotate('+360*i/d+')">'+oval(0,-9,d===5?6:3,9,edge)+'</g>').join('')+dot(0,0,4,hi)+'</g>';
      const stem=path('M50 77Q49 60 51 23M50 57L30 37M50 65L71 44M50 42L39 30','none',edge,3);
      const leaves=path('M50 63Q21 64 23 38Q48 40 50 63M51 63Q51 41 77 37Q76 60 51 63M50 54Q31 30 50 19Q69 31 50 54',edge)+path('M50 68V27M50 62L29 45M50 62L71 44','none',lo,2);
      const reverse={
        1:stem+[[25,33],[37,25],[53,22],[73,39],[63,30],[33,51]].map(([x,y])=>oval(x,y,7,4,edge)).join(''),
        5:path('M24 70H76M28 76H72M25 63Q15 35 47 22Q66 14 75 37','none',edge,3)+[0,1,2,3,4,5].map(i=>oval(25+8*i,38-Math.sin(i*.54)*15,3,6,edge)).join(''),
        10:path('M18 67H82M21 60H79M25 60V45H75V60M34 60V44M43 60V44M57 60V44M66 60V44M18 44Q35 40 42 30H58Q65 40 82 44ZM35 30L50 21L65 30Z','none',edge,3),
        50:flowers(29,31,11)+flowers(70,68,11),
        100:flowers(31,53,5)+flowers(58,34,5)+flowers(60,65,5),
        500:leaves+dot(50,73,4,edge)
      }[n];
      const size=pierced?24:n>99?34:44,y=pierced?34:63;
      const text=stamp(n,y+1.7,size,hi)+stamp(n,y,size,edge)+stamp('★',pierced?81:80,16,edge);
      return metal+head(n+'a')+disk+text+'</g>'+head(n+'b')+disk+'<g opacity=".82">'+reverse+'</g></g>';
    }).join('');
    const note=rect(2,2,196,96,5,'#e7ede6')+rect(6,6,188,88,5,'#7899aa')+rect(9,9,182,82,5,'#f4f4df')+
      Array.from({length:15},(_,i)=>'<ellipse cx="'+(34+i*9)+'" cy="50" rx="23" ry="35" stroke="#5688a0" fill="none" opacity=".32"/>').join('')+
      '<text x="15" y="29" fill="#274664" font-weight="900" font-size="23">1000</text><text x="20" y="81" font-weight="bold" fill="#3b637b" font-size="14">ほし銀行</text>'+
      oval(148,50,33,35,'#cadcde')+path('M148 19L156 39L178 41L160 55L166 78L148 65L129 78L136 55L117 41L140 39Z','#edc36b','#a27536',2)+dot(140,48,2.7,ink)+dot(156,48,2.7,ink)+path('M144 54q4 6 8 0','none',ink,2);
    return money+head('1000a')+note+'</g>';
  }
  const twist=(n,i)=>((i*41+n*17)%51-25)+'deg';
  const faceId=(n,i)=>'#bk-cash-'+n+(n!==1000&&i%3===1?'b':'a');
  function faceMoney(n,i=0){
    return '<span class="bk-metal'+(n===1000?' banknote':'')+'" style="--twist:'+twist(n,i)+'">'+
      svg('<use href="'+faceId(n,i)+'"/>',n===1000?'0 0 200 100':'0 0 100 100')+'</span>';
  }
  const spots=[[27,24],[67,23],[41,56],[73,65],[31,80],[50,31],[72,43],[24,48],[56,74],[39,37],[68,53],[40,68]];
  const pileLimit=n=>n===1000?4:spots.length;
  function position(n,i,id){
    const seed=tender.indexOf(n)+1;
    let [x,y]=n===1000?[49+i,36+i*10]:spots[i];
    if(n!==1000){
      if(seed%2)x=100-x;
      x+=Math.round(Math.sin(13*id+seed*7)*5);
      y+=Math.round(Math.cos(17*id+seed*3)*6);
    }
    return {x,y,face:id+seed};
  }
  function layer(n,i,id){
    const {x,y,face}=position(n,i,id);
    return '<span class="bk-layer" style="left:'+x+'%;top:'+y+'%">'+faceMoney(n,face)+'</span>';
  }
  // Only the top layer of a full well depends on the hidden stock below it.
  function pileMoney(n,num){
    const items=Math.min(num,pileLimit(n));
    let html='';
    for(let i=0;i<items;i++)html+=layer(n,i,i===items-1?num-1:i);
    return html+(n===1000?'<i class="bk-clip"></i>':'');
  }
  // Keep the top coin loose. The coins underneath are a single, local surface
  // per pocket, painted from the very same two-sided SVGs. No saved bitmaps.
  let mintSheet=null,drawerObserver=null;
  function dropDrawer(){
    drawerObserver?.disconnect();drawerObserver=null;
    if(mintSheet)mintSheet.onload=null;
    for(const c of root.querySelectorAll('.bk-base161')){c.width=c.height=0;c.remove()}
  }
  function cacheWell(well,n,resize=false){
    // A full or evicted iOS canvas pool must never obscure the real money controls.
    try{drawWell(well,n,resize)}
    catch{fallbackWell(well)}
  }
  function fallbackWell(well){
    well.classList.remove('stack161');
    const c=well.querySelector('.bk-base161');
    if(c){c.width=c.height=0;c.remove()}
  }
  function drawWell(well,n,resize){
    if(!mintSheet?.complete||!mintSheet.naturalWidth||!well.isConnected)return;
    const layers=well.querySelectorAll('.bk-layer');
    let c=well.querySelector('canvas');
    if(layers.length<2){
      well.classList.remove('stack161');
      if(c){c.width=c.height=0;c.remove()}
      return;
    }
    if(!resize&&c?.pieces===layers.length)return;
    // Changing the number of coins cannot change a pocket's size. Until
    // ResizeObserver reports a new layout, reuse its most recent measurement
    // rather than forcing style & layout in the middle of each drag/drop.
    const reuse=!resize&&drawerObserver&&c?.wellWidth;
    const w=reuse?c.wellWidth:well.clientWidth,h=reuse?c.wellHeight:well.clientHeight;
    if(!w||!h)return;
    const d=Math.min(3,Math.max(1.5,devicePixelRatio||1));
    const width=Math.ceil(w*d),height=Math.ceil(h*d);
    const m=reuse?null:getComputedStyle(layers[0]),size=reuse?c.size:parseFloat(m.width);
    const vertical=reuse?c.vertical:n===1000&&m.transform.startsWith('matrix(0,');
    if(c?.pieces===layers.length&&c.width===width&&c.height===height&&c.size===size&&c.vertical===vertical)return;
    if(!c){
      c=document.createElement('canvas');c.className='bk-base161';c.setAttribute('aria-hidden','true');
      c.addEventListener('contextlost',()=>{if(c.parentElement===well)fallbackWell(well)},{once:true});
    }
    if(c.width!==width)c.width=width;if(c.height!==height)c.height=height;
    const ctx=c.getContext('2d');
    if(!ctx||ctx.isContextLost?.()||!size){fallbackWell(well);return}
    ctx.setTransform(width/w,0,0,height/h,0,0);ctx.clearRect(0,0,w,h);
    const slot=tender.indexOf(n);
    // Within the cap, all but the last disc have stable ids 0 … count−2.
    for(let i=0;i<layers.length-1;i++){
      const {x,y,face}=position(n,i,i);
      const left=w*x/100,top=h*y/100;
      const angle=parseInt(twist(n,face),10)*Math.PI/180;
      ctx.save();ctx.translate(left,top);
      if(n===1000){
        ctx.rotate((vertical?Math.PI/2:0)+angle*.22);
        ctx.fillStyle='#25150fa8';ctx.fillRect(-size*.485,3-size*.245,size*.97,size*.49);
        ctx.drawImage(mintSheet,0,512,512,256,-size/2,-size/4,size,size/2);
      }else{
        ctx.save();ctx.translate(.6,3);
        const shade=ctx.createRadialGradient(0,0,size*.405,0,0,size*.555);
        shade.addColorStop(0,'#21130fb5');shade.addColorStop(1,'#21130f00');
        ctx.fillStyle=shade;ctx.fillRect(-size*.56,-size*.56,size*1.12,size*1.12);
        ctx.restore();ctx.rotate(angle);
        ctx.drawImage(mintSheet,slot*256,face%3===1?256:0,256,256,-size/2,-size/2,size,size);
      }
      ctx.restore();
    }
    c.pieces=layers.length;c.size=size;c.vertical=vertical;c.wellWidth=w;c.wellHeight=h;
    if(!c.parentNode)well.prepend(c);
    well.classList.add('stack161');
  }
  function cacheDrawer(){
    const vault=find('.bk-vault');if(!vault)return;
    function paint(){
      if(!vault.isConnected)return;
      for(const well of vault.querySelectorAll('.bk-well'))cacheWell(well,+well.parentNode.dataset.value,true)
    }
    if(!mintSheet){
      const art=tender.slice(0,6).map((n,k)=>['a','b'].map((side,i)=>
        '<g transform="translate('+256*k+' '+256*i+') scale(2.56)"><use href="#bk-cash-'+n+side+'"/></g>').join('')).join('');
      const source='<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="768" stroke-linejoin="round" stroke-linecap="round"><defs>'+mint()+'</defs>'+art+
        '<g transform="translate(0 512) scale(2.56)"><use href="#bk-cash-1000a"/></g></svg>';
      const sheet=mintSheet=new Image();
      sheet.onload=()=>{if(mintSheet===sheet)paint()};
      sheet.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source);
    }else if(!mintSheet.complete)mintSheet.onload=paint;
    else paint();
    if(window.ResizeObserver){
      drawerObserver=new ResizeObserver(paint);
      for(const well of vault.querySelectorAll('.bk-well'))drawerObserver.observe(well);
    }
  }
  function updateWell(well,n,num,taking){
    const cap=pileLimit(n);
    if(taking||num>cap){
      const current=well.querySelector('.bk-layer:last-of-type');
      if(num<cap){current?.remove();return}
      if(current){
        const {x,y,face}=position(n,cap-1,num-1);
        current.style.left=x+'%';current.style.top=y+'%';
        const coin=current.firstElementChild;
        coin.style.setProperty('--twist',twist(n,face));
        const use=coin.querySelector('use'),href=faceId(n,face);
        if(use.getAttribute('href')!==href)use.setAttribute('href',href);
        return;
      }
    }
    const top=layer(n,Math.min(num,cap)-1,num-1);
    if(n===1000)well.querySelector('.bk-clip').insertAdjacentHTML('beforebegin',top);
    else well.insertAdjacentHTML('beforeend',top);
  }
  const key='asobi-bakery-v1';
  let root,stats,q,hint,caption,voice,guest,drag,skipIndex,dialog,waitUntil=0;
  const btn=(cmd,label,kind='',attr='')=>`<button type="button" class="${kind}" data-act="${cmd}" ${attr}>${label}</button>`;
  const find=s=>root.querySelector(s);
  const yen=n=>`<strong>${n}</strong><small>えん</small>`;
  const names={short:'たりないよ',exact:'ぴったり',over:'おつりを かえす'};
  const service={easy:'かんたん',full:'ほんかく',till:'レジだけ',play:'おみせごっこ'};
  let stylePick,held=null;
  const calm=()=>PREF.calm||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const title=()=>({order:'おきゃくさんの ばん',wallet:'おさいふから おかねを だそう',pick:'たなから トレーに のせよう',bag:'ひとつずつ ふくろに いれよう',receive:q.added?'たしてくれた おかねを もらおう':'おきゃくさんから もらおう',total:'パンは あわせて いくら？',compare:'ねだんと くらべよう',ask:'あと いくら もらう？',change:'おつり',store:'しまった おかね',hand:'おきゃくさんに パンを どうぞ',done:'ありがとう！'})[q.phase];
  const prompt=()=>({order:'order',wallet:'wallet',pick:q.ids.length===1?'p'+q.ids[0]:'pick0',bag:'bagIn0',receive:'store0',total:q.ids.length>2?'total3':'total0',compare:q.added?'settled1':'settled0',ask:'askMoney0',change:'changeDirect',store:'store0',hand:'pass0',done:'yay6'})[q.phase];
  // Persist the till and counts together, so a receipt cannot be awarded twice.
  function save(){
    stats.order=q&&q.phase!=='done'&&(q.style==='play'||q.phase!=='pick'||q.selected.length)?{q,guest}:null;
    try{localStorage.setItem(key,JSON.stringify(stats))}
    catch(_){root.classList.add('bk-nosave')}
  }
  function speak(k){
    if(['order','wallet','changeDirect','store0','pick2','bagIn1','bagClose'].includes(k))return RushStudio.say(lines[k]);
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
  function piles(arr){
    return (arr.length>6?unique(arr):arr).map(n=>'<span class="bk-stack">'+disc(n,arr.length>6?qty(arr,n):1)+'</span>').join('');
  }
  const arrow='<b aria-hidden="true">→</b>';
  function picture(a,b,t){return '<span class="bk-icon" aria-hidden="true">'+a+(['hand','change'].includes(q.phase)?'<b>←</b>':arrow)+b+'</span>'+t}
  const undoText=items=>items.length?'↶ '+items[items.length-1]+'えんを もどす':'↶ １まい もどす';
  const undoButton=items=>btn('undo',undoText(items),'',items.length?'':'disabled');
  const wrapButton=()=>btn('wrap',picture(bread(q.ids[0]),bag([]),'ふくろへ'),'bk-primary');
  function actions(){
    switch(q.phase){
      case 'order':return btn('lessBread','↶ １こ もどす','',q.ids.length?'':'disabled')+btn('ordered','この パン ください →','bk-primary',q.ids.length?'':'disabled');
      case 'pick':return btn('unpick','↶ もどす','',!q.selected.length?'disabled':'')+
        (BakeryTill.same(q.selected,q.ids)?wrapButton():'');
      case 'bag':return btn('shelf','← たなへ','',q.packed.length?'disabled':'')+btn('unbag','↶ １こ もどす','',q.packed.length?'':'disabled')+
        btn('pack','ふくろを とじる →','bk-primary',q.packed.length===q.ids.length?'':'disabled');
      case 'wallet':return undoButton(q.incoming)+btn('offer','てんいんさんに こうたい →','bk-primary',q.incoming.length?'':'disabled');
      case 'receive':case 'store':return '';
      case 'compare':return Object.keys(names).map((a,i)=>btn(a,'<span>'+['＋','＝','↩'][i]+'</span>'+names[a],'bk-choice '+a)).join('');
      case 'ask':case 'total':return q.options.map(n=>btn('num:'+n,yen(n),'bk-choice')).join('');
      case 'change':return undoButton(q.tray)+
        btn('pay','おつりを かくにん','bk-primary',q.tray.length?'':'disabled');
      case 'hand':return '';
      case 'done':return btn('next',stats.total%3?'つぎの おきゃくさん →':'あと さんにん むかえる →','bk-primary')+(['till','play'].includes(q.style)?'':btn('regular','おなじ こが また くる','bk-repeat'));
    }
  }
  // The customer is always on the left and the cashier is always on the right.
  // Change goes straight onto the customer's one reversible cash plate.
  const role={guest:'おきゃくさん',clerk:'てんいん（きみ）'};
  const route=(way,label)=>'<div class="bk-route '+way+'" aria-hidden="true">'+
    (way==='check'?'<strong>？</strong>':way==='wait'?'':svg(path('M7 16H47V5L73 25L47 45V34H7Z',way==='in'?'#146957':'#a44320','#fff8ea',3),'0 0 80 50'))+
    '<small>'+label+'</small></div>';
  function basket(){
    return svg(oval(80,112,70,8,'#ab62302e')+
      path('M45 57Q70 -19 109 54','none','#844827',14)+
      path('M45 57Q70 -19 109 54','none','#ffc66b',7)+
      path('M14 54H146L126 109H34Z','#ffd994','#974824',5)+
      path('M35 62L49 101M57 61L65 101M80 61V101M103 61L95 101M125 62L111 101M25 76H135M30 92H130','none','#c98143',5)+
      rect(7,46,146,19,9,'#d67939')+rect(11,49,138,10,5,'#ffbe6b')+
      path('M71 50L62 41M91 50L100 41','none','#df6848',6)+dot(82,58,8,'#e45547'),'0 0 160 126')
  }
  function paymentPanel(){
    const p=q.phase;
    if(cashPhase())return counter();
    const label=(name,value)=>'<div class="bk-label">'+name+(value==null?'':'<span>'+yen(value)+'</span>')+'</div>';
    const card=(cls,content)=>'<div class="bk-tray '+cls+'">'+content+'</div>';
    const sides=(a,b,c)=>'<div class="bk-mat">'+a+b+c+'</div>';
    const held=card('bk-paid',label('もらった おかね',sum(q.paid))+'<div class="bk-piles">'+piles(q.paid)+'</div>');
    if(p==='total')return sides(card('bk-customer',label('ちゅうもん')+'<div class="bk-piles">'+q.items.map(n=>n+'えん').join(' ＋ ')+'</div>'),
      route('check','ぜんぶで'),card('bk-paid',label('おかいけい')+'<div class="bk-piles">あわせて いくら？</div>'));
    if(p==='compare'||p==='ask')return sides(card('bk-customer',label('パンの ねだん',q.total)+
      '<div class="bk-piles bk-order-mini">'+q.ids.map(id=>bread(id)).join('')+'</div>'),route('check','くらべる'),held);
    return sides(
      btn('deliver',label('おきゃくさんへ')+'<div class="bk-piles bk-open-purse">'+basket()+'<span>かごに いれる</span></div>','bk-tray bk-destination bk-target'),route('out','わたす'),
      btn('parcel',label('ふくろを もつ')+'<div class="bk-piles">'+bag(q.selected)+'<span>'+summary(q.selected).split(' ＋ ').join('<br>')+'</span></div>','bk-tray bk-gift','aria-label="'+summary(q.selected)+' の ふくろを もつ"'));
  }
  const cashPhase=()=>['wallet','receive','store','change'].includes(q.phase);
  const emptyTray='<span class="bk-here">＋　ここに おく</span>';
  function markStock(pocket,n,num,canTake){
    if(!canTake)return;
    const well=pocket.querySelector('.bk-well');
    const old=well.dataset.few||'';
    const few=num>3?'':num>0?'あと'+num+'まい':'から';
    if(few===old)return;
    if(few)well.dataset.few=few;else delete well.dataset.few;
    pocket.toggleAttribute('data-empty',num===0);
    pocket.setAttribute('aria-label',n+'えん'+(num?'を １まい とる':'')+(few?'、'+(num?few:'からっぽ'):''));
  }
  // Count up from the price. Any combination of coins can reach the same goal.
  function countUp(phase,items){
    const paid=sum(q.paid),amount=sum(items);
    if(phase==='change'){
      const now=q.total+amount;
      // Measure only the change. A ¥100 payment for an ¥87 item must start
      // with an empty rail, so an extra yen visibly moves the marker by 1/13.
      return {label:'パン '+q.total+' ＋ おつり '+amount+' ＝ '+now+(now===paid?' ✓':now>paid?' ↑':''),
        ratio:amount/Math.max(1,paid-q.total),guide:now===paid?'equal':now>paid?'over':'under'};
    }
    if(phase==='wallet'){
      const now=paid+amount;
      return {label:paid?'さきに '+paid+' ＋ いま '+amount+' ＝ '+now:'おさいふから　'+items.length+'まい',
        ratio:now/q.total,guide:now===q.total?'equal':'under'};
    }
    return {label:items.length?'↓ レジへ　あと '+items.length+'まい':'✓ レジに しまったよ',ratio:(phase==='store'?sum(q.stored):paid)/Math.max(1,phase==='store'?paid:paid+amount),guide:items.length?'under':'equal'};
  }
  function showCount(phase,items){
    const {label,ratio,guide}=countUp(phase,items);
    const meter=find('.bk-countup');
    // Keep the actual amount solid. A hatched section shows the proposed single move.
    if(meter.firstChild?.nodeType===3)meter.firstChild.nodeValue=label;
    else meter.prepend(document.createTextNode(label));
    if(meter.dataset.guide!==guide)meter.dataset.guide=guide;
    meter.style.setProperty('--part',String(Math.min(1,ratio)||0));
    if(phase==='change'){
      const goal=delta(q),left=goal-sum(items),tag=find('.bk-balance');
      // Exact, countable notches when the goal is small; no rounding to false yen.
      if(!meter.dataset.units){
        meter.dataset.units=String(goal);
        if(goal>=2&&goal<=20)meter.style.setProperty('--unit',100/goal+'%');
      }
      const status=left<0?(-left)+'えん おおい':left===0?'✓ ぴったり':q.style==='easy'?'あと '+left+'えん':'いま たりない';
      if(tag.textContent!==status)tag.textContent=status;
      const order=find('.bk-order');
      let bill=order.querySelector('.bill166');
      if(!bill){
        bill=document.createElement('div');bill.className='bill166';
        bill.innerHTML='<span>もらった <b></b></span><span>おつり <b></b></span>';
        bill.querySelector('b').textContent=sum(q.paid)+'円';order.append(bill)
      }
      const value=bill.lastElementChild.lastElementChild;
      const memo=q.style==='till'&&left>0?'あと '+left+'円':status;
      if(value.textContent!==memo)value.textContent=memo;
    }
  }
  const single=(op,n,i,side)=>btn(op+':'+i,faceMoney(n,side??i)+'<small>'+n+'</small>','bk-single'+(n===1000?' wide':''),'data-value="'+n+'" aria-label="'+n+'えん '+(i+1)+'まいめ"');
  function counter(){
    const p=q.phase,out=p==='change',wallet=p==='wallet',legacy=p==='store';
    const items=out?q.tray:legacy?pending(q):q.incoming;
    const op=out?'remove':wallet?'retrieve':legacy?'stash':'deposit';
    const label=out?'おきゃくさんの おつり':legacy?'しまう おかね':wallet?'はらう おかね':'おきゃくさんから';
    const sides=out?q.traySides:legacy?null:q.inputSides;
    const list=items.map((n,i)=>single(op,n,i,sides?.[i])).join('');
    return '<div class="bk-counter"><div class="bk-paid-info"><span>'+(wallet?'パンの ねだん':p==='receive'?'おさらの のこり':'もらった おかね')+'</span><b>'+yen(wallet?q.total:p==='receive'?sum(items):sum(q.paid))+'</b>'+
      (out||wallet&&q.paid.length?'<small>'+(out?'パン '+q.total+'えん':'さきに '+sum(q.paid)+'えん')+'</small>':'')+'</div>'+
      '<div class="bk-one-tray" tabindex="0" data-zone="plate" role="group" aria-label="'+label+'"><b><span>'+label+'</span><span class="bk-countup"><i class="bk-gauge" aria-hidden="true"></i></span>'+(out?'<span class="bk-balance"></span>':'')+'</b><div class="bk-scatter">'+
      (list||emptyTray)+'</div></div></div>';
  }
  function till(){
    const wallet=q.phase==='wallet',out=q.phase==='change';
    const op=wallet?'spend':out?'coin':'bin';
    return '<div class="bk-drawer bk-vault'+(wallet?' bk-leather':'')+'" role="group" aria-label="'+(wallet?'おきゃくさんの おさいふ':'レジの ひきだし')+'">'+
      tender.map(n=>{
        const num=wallet?16-qty(q.incoming,n):stock(q,n);
        return btn(op+':'+n,'<span class="bk-well">'+pileMoney(n,num)+'</span><strong>'+n+'<small>円</small></strong>',
          'bk-pocket'+(n===1000?' notes':''),'data-value="'+n+'" aria-label="'+n+'えん'+(wallet?'を だす':out?'を １まい とる':'を しまう')+'"');
      }).join('')+'</div>';
  }
  function registerFace(){
    const value=({receive:sum(q.stored),wallet:sum(q.incoming),change:sum(q.tray),store:sum(q.stored),total:'？',compare:sum(q.paid),ask:'？'})[q.phase];
    const name=q.phase==='receive'?'レジに いれた':q.phase==='wallet'?'だす おかね':q.phase==='compare'?'もらった おかね':q.phase==='total'?'ごうけい':q.phase==='ask'?'あと':title();
    const mode=q.phase==='change'?'とりだす':q.phase==='wallet'?'おさいふ':['store','receive'].includes(q.phase)?'しまう':'レジ';
    const paper='<span class="bk-paper" aria-hidden="true"><i></i></span>';
    return '<span class="bk-mode">'+mode+'</span>'+paper+'<span class="bk-lcd"><span>'+name+'</span><b class="bk-readout">¥'+value+'</b>'+(cashPhase()?'<span class="bk-preview"></span>':'')+'</span>';
  }
  // A selection is a reversible calculation, never a transaction. Use the
  // display above the finger. Do not update a coin, the saved order or stock.
  function previewCash(item){
    const preview=find('.bk-preview');
    if(!preview)return;
    const {value,type}=item;
    const total=sum(q.phase==='change'?q.tray:q.phase==='wallet'?q.incoming:q.stored);
    const subtract=type==='remove'||type==='retrieve';
    const next=total+(subtract?-value:value);
    const label=type==='deposit'||type==='stash'?'レジ':q.phase==='wallet'?'おさら':'おつり';
    preview.textContent=label+'　'+total+(subtract?' − ':' ＋ ')+value+' → ';
    const result=document.createElement('strong');
    result.textContent=next+'えん';preview.append(result);
    item.preview=preview;
    if(q.phase==='change'){
      const meter=item.meter=find('.bk-countup'),goal=Math.max(1,delta(q));
      if(meter.firstChild?.nodeType===3){
        item.oldFormula=meter.firstChild.nodeValue;
        meter.firstChild.nodeValue='いま '+total+'円　'+(subtract?'−':'＋')+value+' → '+next+'円';
        preview.textContent='パン '+q.total+' ＋ '+next+' → '+(q.total+next)+'円';
      }
      const high=Math.min(1,Math.max(next,total)/goal),low=Math.min(1,Math.min(next,total)/goal);
      meter.style.setProperty('--begin',low*100+'%');
      meter.style.setProperty('--length',(high-low)*100+'%');
      meter.dataset.trial=next>goal?'over':next===goal?'equal':'under';
      meter.dataset.move=subtract?'take':'give';
      const tag=meter.nextElementSibling;
      if(tag){
        item.confirmed=tag.textContent;
        tag.textContent=(subtract?'もどすと':'おくと')+(next>goal?' ＋'+(next-goal)+'円':next===goal?' ✓ ぴったり':' たりない');
      }
      const change=value+'えんを '+(subtract?'もどすと':'おくと');
      // Keep the trial separate from the confirmed balance, including an overshoot.
      item.tip=change+'　→　'+(next>goal?(next-goal)+'えん おおい':next===goal?'✓ ぴったり！':q.style==='easy'?'あと '+(goal-next)+'えん':'まだ たりない');
    }
  }
  function customer(done){
    const child=friend(guest,done,done)+'<b>'+(root.classList.contains('bk-customer-turn')?'おきゃくさん（きみ）':role.guest)+'</b>';
    return q.phase==='hand'?btn('guest',child,'bk-guest','aria-label="おきゃくさんに わたす"'):'<div class="bk-guest">'+child+'</div>';
  }
  // Match a physical bun to at most one slot on the order slip. A tray may be filled in any order.
  function compareLoaves(){
    const left=q.ids.slice(),chosen=q.selected.map(id=>{
      const pos=left.indexOf(id);if(pos>=0)left[pos]=null;return pos
    });
    return {left,chosen}
  }
  // The bun itself moves. Keep the other buns, labels and basket weaving mounted.
  // Reading a saved order starts with an empty tray, so it uses the same reconciliation.
  function showLoaves(){
    if(q.phase!=='pick')return;
    const {left,chosen}=compareLoaves(),full=q.selected.length===q.ids.length,help=q.style==='easy';
    root.querySelectorAll('.bk-ticket164').forEach((slot,i)=>{
      const mark=left[i]==null?'✓':full?'？':'';
      if((slot.dataset.mark||'')===mark)return;
      if(mark)slot.dataset.mark=mark;
      else delete slot.dataset.mark
    });
    const tray=find('.bk-selection div'),pieces=tray.querySelectorAll('.bk-piece');
    const vacant=[...tray.querySelectorAll('.bk-place')];
    q.selected.forEach((n,i)=>{
      let b=pieces[i];
      if(!b){
        b=document.createElement('button');b.type='button';b.className='bk-piece';
        b.innerHTML=bread(n);tray.insertBefore(b,vacant[0]||null)
      }
      const extra=chosen[i]<0&&(full||help),cmd='drop:'+i;
      if(b.dataset.act===cmd&&b.classList.contains('trade164')===extra)return;
      if(!b.querySelector('small'))b.insertAdjacentHTML('beforeend','<small aria-hidden="true">↶</small>');
      b.dataset.act=cmd;b.classList.toggle('trade164',extra);
      b.setAttribute('aria-label',(extra?'ちゅうもんと ちがうよ　':'')+breads[n]+'を もどす');
    });
    // Match each hint at most once. Even identical orders have separate slots.
    let number=q.selected.length;
    for(const n of left){
      if(n==null||number===q.ids.length)continue;
      const hint=help?String(n):'',j=vacant.findIndex(v=>v.dataset.hint===hint);
      let v;
      if(j>=0)v=vacant.splice(j,1)[0];
      else{
        v=document.createElement('span');v.className='bk-place'+(help?' plan164':'');
        v.dataset.hint=hint;v.innerHTML=(help?bread(n):'')+'<b></b>'
      }
      const tag=v.lastElementChild,seq=String(++number);
      if(tag.textContent!==seq)tag.textContent=seq;
      if(tray.children[number-1]!==v)tray.insertBefore(v,tray.children[number-1]||null)
    }
    for(const v of vacant)v.remove()
  }
  function surface(){
    if(q.phase==='order')return '<div class="bk-shelf">'+q.menu.map((amount,i)=>btn('orderBun:'+i,bread(i)+'<span class="bk-tag">'+breads[i]+'<b>'+amount+'えん</b></span>','bk-bin',q.ids.length>=3?'disabled':'')).join('')+'</div>';
    if(q.phase==='bag')return wrapping();
    if(q.phase==='pick'){
      return '<div class="bk-shelf" role="group" aria-label="パンの たな">'+products()+'</div>'+
        '<div class="bk-selection" data-zone="bread" tabindex="0" aria-label="パンを おく トレー"><b>トレー</b><div></div><output>'+q.selected.length+' / '+q.ids.length+'こ</output></div>';
    }
    return paymentPanel();
  }
  function controls(done,open,cash){
    const machine=cash||['compare','total','ask'].includes(q.phase);
    const heading=done&&!(stats.total%3)?'スタンプ ３こ！ ★１':title();
    const help=btn('repeat','♪ きく','',PREF.speech?'':'hidden')+
      '<h2>'+(machine?registerFace():heading)+'</h2>'+(open&&q.phase!=='order'?btn('hint',q.phase==='change'&&hint>=2?'おてほん':'ヒント','bk-hint'):'');
    return '<div class="bk-panel'+(machine?' bk-machine':'')+'"><div class="bk-help">'+help+'</div>'+
      '<div class="bk-tip" role="status">'+caption+'</div>'+(cash?till():'')+
      '<div class="bk-actions">'+actions()+'</div><div class="bk-foot">'+
      (done?btn('close','おみせを しめる'):btn('skip',q.style==='play'?'ちゅうもんから':'べつの もんだい'))+
      (q.style==='play'?btn('level','れんしゅうへ'):btn('roleplay','おみせごっこ'))+'</div></div>';
  }
  let registerOrder=null,registerStamp=0;
  function render(){
    save();
    dropDrawer();
    const done=q.phase==='done',open=q.phase!=='hand'&&!done,collect=['pick','bag','order'].includes(q.phase),cash=cashPhase();
    const body=find('.bk-body'),prev=body?.scrollTop||0;
    const register=['receive','compare','ask','change','store'].includes(q.phase);
    const reuse=register&&body&&registerOrder===q&&registerStamp===bagImage&&root.dataset.phase!==q.phase;
    registerOrder=register?q:null;registerStamp=register?bagImage:'';
    root.dataset.phase=q.phase;root.classList.toggle('cash-open',cash);root.classList.toggle('bk-customer-turn',['order','wallet'].includes(q.phase));
    // During one cashier turn the bakery, actors, order and SVG library are
    // identical. Keep those nodes mounted when changing the drawer's role.
    if(reuse){
      const scene=body.firstElementChild;
      while(body.lastElementChild!==scene)body.lastElementChild.remove();
      scene.classList.remove('packing');
      body.insertAdjacentHTML('beforeend',surface()+controls(done,open,cash));
      if(!cash)Feel.rewind(body);
    }else root.innerHTML=definitions()+'<div class="bk-bar">'+btn('home','⌂ ホーム')+'<b>おみせやさん</b><span class="bk-count">きょう '+(stats.today?PlayWords.people(stats.today):'これから！')+'</span>'+
      btn('level',service[q.style]+(q.style==='play'?'': ' ・ '+q.level+' '+levels[q.level-1])+' ⌄','bk-select')+btn('close','へいてん')+'</div>'+
      '<div class="bk-body"><div class="bk-scene '+(done?'served':'')+'"><div class="bk-interior">'+kitchen()+'</div>'+
      '<div class="bk-sign" aria-hidden="true"><i></i><b>★　ほしの パンやさん　★</b><i></i></div>'+customer(done)+
      '<div class="bk-order"><div class="bk-goods">'+(!q.ids.length?'<b>どの パンに する？</b>':'')+(q.previous&&q.phase==='pick'?'<div class="bk-past">'+svg(q.previous.map((p,j)=>inset(bread(p),j*160/q.previous.length,0,160/q.previous.length,110)).join(''),'0 0 160 110')+'<span>まえ</span></div>':'')+q.ids.map(n=>'<div class="bk-ticket164">'+bread(n)+'<span>'+(q.previous&&q.phase==='pick'&&q.ids.length===1?'いま ':'')+breads[n]+(q.ids.length>1?'<small>'+q.menu[n]+'えん</small>':'')+'</span></div>').join('')+'</div>'+
      '<div class="bk-price">'+(q.ids.length>1?'ごうけい':'ねだん')+'<div>'+yen(q.level===6&&(collect||q.phase==='total')?'？':q.total)+'</div></div></div>'+
      '<div class="bk-clerk">'+clerk(!open)+(collect||!open?'':btn('packed',bag(q.selected),'bk-parcel','aria-label="'+summary(q.selected)+' の ふくろ" '+(open?'disabled':'')))+'<b>'+(root.classList.contains('bk-customer-turn')?'てんいんさん':role.clerk)+'</b></div></div>'+
      (done?'<div class="bk-finish">'+controls(done,open,cash)+receipt()+'</div>':surface()+controls(done,open,cash))+'</div>';
    showLoaves();
    if(cash){
      showCount(q.phase,q.phase==='change'?q.tray:q.phase==='store'?pending(q):q.incoming);
      if(q.phase==='wallet'||q.phase==='change')for(const b of root.querySelectorAll('.bk-pocket')){
        const n=+b.dataset.value;
        markStock(b,n,q.phase==='wallet'?16-qty(q.incoming,n):stock(q,n),true);
      }
      find('.bk-body').scrollTop=prev;
      cacheDrawer();
    }
  }
  function regularOrder(){
    if(q.ids.length===q.previous.length+1&&q.ids.at(-1)===2)return 'まえの パンに いちごパンを １こ たしてね！';
    return 'こんどは '+q.ids.map(id=>breads[id]).join(' と ')+'を ください！';
  }
  function next(skip=false,regular=false){
    stopFoley();cancelDrag();releaseHeld();
    if(skip)skipIndex++;
    const level=stats.level,idx=stats.steps[level-1]+skipIndex;
    const previous=regular?q.ids:null;
    q=order(level,idx,stats.style,previous);
    if(q.style==='play'){q.ids=[];q.items=[];q.total=0;q.initial=q.extra=0}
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
    const goal=delta(q),now=sum(q.tray),left=goal-now,denoms=tender;
    const cue=txt=>{voice=null;caption=txt;find('.bk-tip').textContent=txt;RushStudio.say(txt)};
    const key=find('[data-act="hint"]');
    if(hint===0){
      hint++;key.textContent='つぎの ヒント';
      cue('いま おさらは '+now+'えん。'+q.total+'えんから '+sum(q.paid)+'えんまで かぞえよう');
      find('.bk-one-tray').classList.add('glow');return;
    }
    const panel=Playroom.dialog('おつりを くらべよう');
    const row=panel.querySelector('.play-row'),msg=panel.querySelector('p');
    const steps=document.createElement('div');steps.className='money-steps';row.before(steps);
    // Count on to a round number first, e.g. 87 → 88 → 89 → 90 → 100.
    // This is a possible route. The actual tray is still checked by value.
    const route=split(goal,denoms).reverse();
    const jumps=route.length<=8?route:unique(route).map(n=>n*qty(route,n));
    let at=0;
    for(const jump of [0,...jumps]){
      at+=jump;
      const mark=document.createElement('b');
      const step=document.createElement('small');step.textContent=jump?'＋'+jump:'パン';
      mark.append(step,String(q.total+at));
      mark.classList.toggle('filled',at<=now);steps.append(mark)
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
      if(!left)option('これで ぴったり！',q.tray);
      else if(left>0){
        const add=split(left,denoms);
        if(q.tray.length+add.length<=36&&unique(add).every(n=>qty(add,n)<=stock(q,n)))
          option('あと '+describe(add)+' のせる',add);
        if(now)option('１まいずつ もどして '+describe(split(goal,denoms)),split(goal,denoms));
      }else{
        const drop=q.tray.find(n=>n===-left);
        if(drop)option(drop+'えんを １まい もどす',[drop]);
        else option('１まいずつ もどして '+describe(split(goal,denoms)),split(goal,denoms));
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
      if(wrong!=null){
        const extra=compareLoaves().chosen.indexOf(-1);
        find('[data-act="drop:'+extra+'"]')?.classList.add('trade164');
        message('pick2',breads[wrong]+'を 1こ もどそう')
      }
      else if(missing!=null){
        message('pick1','あと '+breads[missing]+'を '+(qty(q.ids,missing)-qty(q.selected,missing))+'こ');
        find('[data-act="bun:'+missing+'"]').classList.add('glow');
      }else message('pack0');
      return;
    }
    if(q.phase==='bag'){
      if(q.packed.length===q.ids.length){message(null,'ぜんぶ はいったね。「ふくろを とじる」を おそう');return}
      message('bagIn1');find('.bk-loose')?.classList.add('glow');find('.bk-sack').classList.add('glow');return;
    }
    if(q.phase==='wallet'){message(null,'パンは '+q.total+'えん。おさいふから おさらに はこぼう。');return}
    if(q.phase==='receive'||q.phase==='store'){
      const n=(q.phase==='receive'?q.incoming:pending(q))[0];
      find('[data-act="bin:'+n+'"]').classList.add('glow');
      find('.bk-single').classList.add('glow');message('store1',n+'えんを おなじ すうじの ところに しまおう');return;
    }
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
    const dest=to.getBoundingClientRect?.()||to,x=from.left+from.width/2,y=from.top+from.height/2;
    const token=document.createElement('span');
    token.className='bk-flight '+type;token.innerHTML=html;root.append(token);
    const dx=dest.left+dest.width/2-x+(index%2?1:-1)*Math.ceil(index/2)*38;
    const dy=dest.top+dest.height*(type==='handoff'?.78:.5)-y;
    token.style.left=x+'px';token.style.top=y+'px';
    const frame=(u,h,scale,rot=0)=>({transform:'translate(-50%,-50%) translate('+dx*u+'px,'+(dy*u-h)+'px) rotate('+rot+'deg) scale('+scale+')'});
    const flight=token.animate([frame(0,0,.98),frame(.12,28,1.03,-6),frame(.6,54,1,3),frame(1,0,.8),{...frame(1,0,.76),opacity:0}],
       {duration:type==='single'?230:type?590:390,delay:index*68,easing:'ease-in-out',fill:'both'});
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
      s.connect(g);g.connect(Feel.output(c));playingFX.add(s);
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
      route('in','いれる')+'<div data-zone="bag" tabindex="0" role="button" aria-label="ふくろに いれる" class="bk-sack'+(complete?' filled':'')+'">'+svg(back+contents+front+stamp(25,119,53),'0 0 260 208')+
      '<output>ふくろ　'+baked.length+' / '+q.ids.length+'こ</output></div></div>';
  }
  function startWrapping(){
    if(q.phase!=='pick'||!take(q,'wrap'))return;
    cancelDrag();
    voice=prompt();caption=lines[voice];render();chime('paper');speak(voice);
  }
  function insertBread(i,dragged=false){
    if(q.phase!=='bag'||!take(q,i))return;
    const b=find('[data-act="insert:'+i+'"]'),from=dragged||calm()?null:b.getBoundingClientRect();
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
    voice=left===1?'bagIn2':left?'bagIn1':'bagClose';
    if(!left)find('.bk-help h2').textContent='ふくろを とじよう';
    if(left===1)speak(voice);

  }

  function pickBread(i,button,dragged=false){
    if(q.phase!=='pick'||qty(q.selected,i)>=3)return;
    if(q.selected.length>=q.ids.length){message(BakeryTill.same(q.selected,q.ids)?'pack0':'pick2');return}
    const source=dragged||calm()?null:button.getBoundingClientRect();
    q.slots.push(Number(button.dataset.slot));q.selected.push(i);
    button.className='bk-piece';delete button.dataset.slot;
    const tray=find('.bk-selection div');
    tray.insertBefore(button,tray.querySelector('.bk-place'));
    editSelection(i);
    if(source)fly(tongs(i),source,button,'tongs');
    chime('lift');
    find('.bk-scene').classList.add('reach');
    if(q.selected.length===q.ids.length){
      if(!BakeryTill.same(q.selected,q.ids))message(q.selected.some(id=>q.ids.some(other=>other!==id&&q.menu[other]===q.menu[id]))?'pack1':'pick2');
      else message('pack0');
    }
  }
  function putBack(index,dragged=false){
    if(q.phase!=='pick'||!q.selected.length)return;
    const button=root.querySelectorAll('.bk-piece')[index];
    if(!button)return;
    const source=dragged||calm()?null:button.getBoundingClientRect();
    const [id]=q.selected.splice(index,1),[slot]=q.slots.splice(index,1);
    const basket=find('[data-rack="'+id+'"] .bk-basket');
    button.className='bk-stock-bun';button.dataset.act='bun:'+id;button.dataset.slot=slot;
    button.setAttribute('aria-label',stockLabel(id,slot));button.querySelector('small')?.remove();
    const later=[...basket.querySelectorAll('.bk-stock-bun')].find(x=>+x.dataset.slot>slot);
    basket.insertBefore(button,later||null);
    editSelection(id);sfx('tak');
    if(source)fly(tongs(id),source,button,'tongs');
  }
  function editSelection(changed){
    save();
    find('[data-rack="'+changed+'"]').setAttribute('aria-label',basketLabel(changed));
    showLoaves();
    find('.bk-selection output').textContent=q.selected.length+' / '+q.ids.length+'こ';
    const ready=BakeryTill.same(q.selected,q.ids);
    const titleEl=find('.bk-help h2'),next=ready?'つぎは ふくろづめ':q.selected.length===q.ids.length?'ちゅうもんと くらべよう':title();
    if(titleEl.textContent!==next)titleEl.textContent=next;
    const bar=find('.bk-actions');
    bar.querySelector('[data-act="unpick"]').disabled=!q.selected.length;
    if(ready)bar.insertAdjacentHTML('beforeend',wrapButton());
    else bar.querySelector('[data-act="wrap"]')?.remove();
    root.querySelectorAll('.glow').forEach(b=>b.classList.remove('glow'));
    caption=q.selected.length?summary(q.selected):lines.pick0;
    find('.bk-tip').textContent=caption;
    voice='pick0';
  }
  // Keep the drawer, other coins, action buttons and scroll position alive.
  // Use the phase BEFORE moveCash, including the final deposit.
  function updateCash(item,phase,adding){
    const {b,n,value,type}=item;
    const wallet=phase==='wallet',out=phase==='change';
    const items=out?q.tray:phase==='store'?pending(q):q.incoming;
    const pile=adding?b:item.zone||find(item.dest);
    const plate=find('.bk-scatter');
    const count=wallet?16-qty(items,value):stock(q,value);
    const well=pile.querySelector('.bk-well');
    updateWell(well,value,count,adding);
    cacheWell(well,value);
    markStock(pile,value,count,out||wallet);
    if(adding){
      const i=items.length-1;
      if(i===0)plate.replaceChildren();
      plate.insertAdjacentHTML('beforeend',single(wallet?'retrieve':'remove',value,i,(wallet?q.inputSides:q.traySides)[i]));
      if(items.length>=10||items.length>=5&&plate.querySelector('.wide'))plate.scrollTop=plate.scrollHeight;
    }else{
      b.remove();
      // The next action must refer to the new index even for repeated values.
      for(let i=n;i<items.length;i++){
        const coin=plate.children[i];
        coin.dataset.act=type+':'+i;
        coin.setAttribute('aria-label',items[i]+'えん '+(i+1)+'まいめ');
      }
      if(!items.length)plate.insertAdjacentHTML('beforeend',emptyTray);
    }
    if(phase==='receive')find('.bk-paid-info strong').textContent=sum(items);
    find('.bk-readout').textContent='¥'+sum(out||wallet?items:q.stored);
    showCount(phase,items);
    if(out||wallet){
      const undo=find('[data-act=undo]'),label=undoText(items);
      if(undo.textContent!==label)undo.textContent=label;
    }
    if((out||wallet)&&items.length<=1)for(const btn of root.querySelectorAll('.bk-actions button')){
      if(btn.disabled!==!items.length)btn.disabled=!items.length;
    }
    for(const el of root.querySelectorAll('.glow'))el.classList.remove('glow');
    hint=0;
    const help=find('[data-act=hint]');
    if(help.textContent!=='ヒント')help.textContent='ヒント';
    return adding?plate.lastElementChild:pile;
  }
  function transfer(item,dragged){
    const {type,n,value,art,b}=item,phase=q.phase;
    const animate=!calm()&&!Feel.still();
    const from=animate&&!dragged?b.getBoundingClientRect():null;
    releaseHeld(true);
    if(!moveCash(q,type,n,value)){
      const text=phase==='wallet'?'１かいに 16まい、ぜんぶで 2000えん までだよ':stock(q,value)<=0?'ここは からっぽ。ほかの おかねを つかおう':'おさらが いっぱい。すこし もどそう';
      message(null,text);return;
    }
    save();
    const adding=type==='coin'||type==='spend';
    chime(value===1000?'paper':adding?'coin':'deposit',dragged?0:.08,1.1-Math.log10(value)*.05);
    if(value<1000&&adding&&q.tray.length>1&&PREF.sound&&PREF.volume)try{tone(1260,370,.065,'sine',.023,ac().currentTime+.07)}catch{}
    const zone=updateCash(item,phase,adding);
    if(phase!==q.phase){
      voice=prompt();caption=lines[voice];
      const machine=find('.bk-machine');
      const finish=()=>{if(!root.contains(machine))return;render();chime('close');speak(voice)};
      if(!animate)finish();
      else{
        find('.bk-readout').textContent='¥'+sum(q.stored);
        find('.bk-help .bk-lcd span').textContent='しまった おかね';
        find('.bk-tip').textContent='ぜんぶ しまったよ！';
        if(from)fly(art,from,zone,'single');
        machine.classList.add('closing');machine.inert=true;
        machine.classList.toggle('direct',dragged);
        setTimeout(finish,dragged?150:340);
      }
      return;
    }
    if(phase==='change'){
      const left=delta(q)-sum(q.tray);
      caption=left===0?'パンと おつりで '+sum(q.paid)+'えん！ かくにんしよう':left<0?'おさらから １まい えらんで レジに もどそう':
        'パンと おつりで '+sum(q.paid)+'えんに しよう';
    }else if(phase==='wallet')caption=q.incoming.length?'これで いいなら てんいんさんに こうたい！':'おさいふから おかねを だそう';
    else caption=value+'えんを しまったよ。あと '+(phase==='store'?pending(q):q.incoming).length+'まい';
    voice=null;
    const tip=find('.bk-tip');
    if(tip.textContent!==caption)tip.textContent=caption;
    // The first row can travel directly to the tray. Animate the real coin
    // so children never count a second copy next to the moving one.
    if(from&&adding){
      const token=zone.querySelector('.bk-metal');
      if(token?.animate){
        // Once the tray can scroll, keep the movement within its clip.
        if(zone.parentElement.childElementCount>=10){
          token.animate([{transform:'translateY(-9px) rotate(-8deg)'},{transform:'none'}],{duration:125,easing:'ease-out'});
          return;
        }
        const end=token.getBoundingClientRect();
        const x=from.left+from.width/2-end.left-end.width/2;
        const y=from.top+from.height/2-end.top-end.height/2;
        token.animate([
          {transform:'translate('+x+'px,'+y+'px) scale(1.15)'},
          {transform:'translate('+x*.42+'px,'+(y*.42-18)+'px) rotate(-6deg) scale(1.08)',offset:.5},
          {transform:'translateY(-3px)',offset:.81},
          {transform:'none'}
        ],{duration:125,easing:'ease-out'});
        return;
      }
    }
    if(from)fly(art,from,zone,'single');
    if(animate&&dragged){
      const token=adding?zone.querySelector('.bk-metal'):zone.querySelector('.bk-layer:last-of-type .bk-metal');
      token?.animate?.([{transform:'translateY(-5px) rotate(-8deg)'},{transform:'translateY(1px)'},{transform:'none'}],{duration:145});
    }
  }
  function choose(a,dragged=false){
    cancelDrag();
    const previous=q.phase,from=find(previous==='bag'?'.bk-sack>svg':'.bk-gift .bk-piles svg')?.getBoundingClientRect();
    if(!take(q,a)){
      if(previous==='pick')showHint();
      else if(previous==='change')message(sum(q.tray)<delta(q)?'more1':'less0');
      else message('retry0');
      return;
    }
    hint=0;
    if(q.phase==='done'){
      if(stats.day!==new Date().toDateString()){stats.day=new Date().toDateString();stats.today=0}
      stats.today++;stats.total++;stats.steps[q.level-1]++;save();skipIndex=0;
      voice='yay'+(stats.total%3===0?6:stats.total%5===0?5:q.added?q.returned.length?3:1:q.returned.length?2:0);
      if(stats.total%3===0)PLAY_STARS.earn('bakery','guest-'+stats.total,1);
      try{localStorage.setItem('bakery-slip',JSON.stringify({total:q.total,paid:sum(q.paid)}))}catch{}
      chime('paper');chime('printer',calm()?0:.42);
    }else{
      voice=prompt();
      if(previous==='bag')chime('seal');
      else if(previous==='change')chime('close');
      else chime('key');
    }
    caption=lines[voice];
    if(q.phase==='wallet'&&q.added)caption='あと '+(-delta(q))+'えん おねがいします。おかねを たしてね';
    if(previous==='ask'&&q.phase==='receive')caption='あと '+a+'えん おねがいしたら、'+sum(q.incoming)+'えん くれたよ！';
    if(previous==='change')caption=sum(q.returned)+'えんを かえしたよ！ '+(q.phase==='store'?'のこりを しまおう':'パンを はこぼう');
    if(q.phase==='done')caption=q.ids.length>1?'パンを '+q.ids.length+'こ わたしたよ！':breads[q.ids[0]]+'を わたしたよ！';
    render();
    if(previous==='change')find('.bk-guest')?.classList.add('thanks167');
    if(cashPhase()&&q.phase!=='wallet'){
      find('.bk-drawer').classList.add('opening');chime('drawer',.06);
    }
    speak(voice);
    if(previous==='bag'){
      find('.bk-scene').classList.add('packing');fly(bag(q.selected),from,find('.bk-parcel'),'packed');
    }
    if(previous==='hand'){
      if(dragged)find('.bk-scene').classList.add('direct');find('.bk-guest')?.classList.add('thanks167');
      waitUntil=performance.now()+(calm()?200:650);
      if(!dragged)fly(bag(q.selected),from,find('.bk-guest>svg'),'handoff');
    }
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
      '<section class="goods158">ちゅうもん '+q.ids.map(bread).join('')+' → ふくろ '+q.packed.map(i=>bread(q.selected[i])).join('')+'</section>'+
      '<hr>'+lineItems+'<hr>'+row('ごうけい　'+q.ids.length+'こ',q.total,'bk-due')+
      row('もらった おかね',sum(q.paid))+row('おつり',sum(q.returned))+
      '<div class="slip157">'+q.returned.map(money).join('')+'</div>'+
      '<div class="bk-marks">'+[0,1,2].map(n=>'<i class="'+(n<((stats.total-1)%3+1)?'ink':'')+'">'+bread(1)+'</i>').join('')+'<b>３こで ★１</b></div><small>ありがとうございました</small></div></div></section>';
  }
  function sheet(close){
    cancelDrag();releaseHeld();RushStudio.stop();stylePick=stats.style;
    dialog=document.createElement('dialog');dialog.className='bk-modal';
    dialog.innerHTML=close?`<div class="bk-stamp">${clerk(true)}</div><h2>おつかれさま！</h2><p>${stats.today?'きょうは '+PlayWords.people(stats.today)+'に パンを わたしたよ！':'きょうは ここまで。また あそぼうね！'}</p><p>いままで　${PlayWords.people(stats.total)}</p><p>${btn('readCount','♪ きく')}</p><div class="bk-actions">${btn('resume','つづける')}${btn('home','おみせを しめる','bk-primary')}</div>`:
    `<h2>どんな おしごと？</h2>${bagImage?btn('plainBag','いつもの ふくろに もどす'):''}<div class="bk-roles">${Object.keys(service).map((id,i)=>btn('style:'+id,'<b>'+service[id]+'</b><small>'+['ヒントと いっしょ','ぜんぶ じぶんで','おかねの れんしゅう','ちゅうもんも はらうのも じぶんで'][i]+'</small>',stylePick===id?'current':'')).join('')}</div><p>↓ けいさんを えらんで スタート</p><div class="bk-steps">${levels.map((s,i)=>btn('set:'+(i+1),'<b>'+(i+1)+'　'+s+'</b><small>'+examples[i]+'</small>',i+1===q.level?'current':'')).join('')}</div>${btn('newOrder','べつの おきゃくさん')}${btn('resume','いまの おしごとに もどる')}`;
    root.append(dialog);dialog.onclose=e=>{
      e.target.remove();
      if(e.target===dialog)dialog=null;
    };dialog.showModal();
    if(close&&stats.today)speak('finish0');
  }
  // Both dragging and pick-then-place use the same source and destination.
  function itemFor(b){
    if(!b||b.disabled)return null;
    const [type,arg]=b.dataset.act.split(':'),n=Number(arg)||0;
    let dest,art,tip,value=Number(b.dataset.value);
    if(type==='coin'&&stock(q,value)<=0||type==='spend'&&b.hasAttribute('data-empty'))return null;
    if(type==='bun'&&q.selected.length>=q.ids.length)return null;
    if(type==='bun'){dest='.bk-selection';art=tongs(n);tip='トレーに おこう'}
    else if(type==='drop'){dest='[data-rack="'+q.selected[n]+'"]';art=tongs(q.selected[n]);tip='もとの たなに もどそう'}
    else if(type==='insert'){dest='.bk-sack';art=bread(q.selected[n]);tip='ふくろに いれよう'}
    else if(type==='parcel'){dest='.bk-destination';art=bag(q.selected);tip='かごに いれる？　てわたしする？'}
    else if(['coin','spend','retrieve','deposit','stash','remove'].includes(type)){
      const adding=type==='coin'||type==='spend';
      dest=adding?'.bk-one-tray':'.bk-pocket[data-value="'+value+'"]';
      art=(adding?b.querySelector('.bk-layer:last-of-type .bk-metal'):b.querySelector('.bk-metal'))?.outerHTML||faceMoney(value,n);
      tip=value+'えんを '+(adding?'おさらに のせたら？':'おなじ ところに しまおう');
    }else return null;
    return {type,b,n,value,dest,art,tip};
  }
  let highlighted=null;
  function highlight(item){
    highlighted=item;
    if(['bun','drop','insert','parcel'].includes(item.type)){
      const stage=find('.bk-scene');
      const r=item.b.getBoundingClientRect(),scene=stage.getBoundingClientRect();
      stage.classList.remove('reach');stage.classList.add('watching');
      followBread(stage,r.left+r.width/2,scene);
    }
    item.b.classList.add('taking');item.b.setAttribute('aria-pressed','true');
    const dest=item.zone=find(item.dest);
    if(dest&&(q.style==='easy'||!['deposit','stash'].includes(item.type)))dest.classList.add('waiting');
    if(cashPhase())previewCash(item);
    find('.bk-tip').textContent=item.tip;
  }
  function followBread(stage,x,r=stage.getBoundingClientRect()){
    stage.style.setProperty('--look-x',(Math.max(-1,Math.min(1,(x-r.left)*2/r.width-1))*3).toFixed(1)+'px');
  }
  function compareYen(item,pocket){
    item.other?.classList.remove('compare164');
    item.other=pocket;
    const tip=find('.bk-tip');
    const screen=item.preview;
    if(!pocket){
      tip.textContent=item.tip;
      if(screen&&item.sumPreview){screen.replaceChildren(...item.sumPreview);screen.classList.remove('contrast164')}
      return
    }
    pocket.classList.add('compare164');
    const here=pocket.dataset.value;
    if(screen){
      if(!item.sumPreview)item.sumPreview=[...screen.childNodes];
      screen.classList.add('contrast164');
      screen.textContent=item.value+'円　≠　'+here+'円'
    }
    item.compareText='てには '+item.value+'えん　ここは '+here+'えん';
    tip.textContent=item.compareText;
  }
  function releaseHeld(replacingTip=false){
    held=null;
    if(!highlighted)return;
    const {b,zone,preview,meter,confirmed,other,oldFormula:highlightedOld}=highlighted;highlighted=null;
    other?.classList.remove('compare164');
    if(confirmed!==undefined&&meter?.nextElementSibling)meter.nextElementSibling.textContent=confirmed;
    if(meter){if(highlightedOld!=null&&meter.firstChild?.nodeType===3)meter.firstChild.nodeValue=highlightedOld;delete meter.dataset.trial;delete meter.dataset.move}
    if(preview){preview.textContent='';preview.classList.remove('contrast164')}
    b.classList.remove('taking','lifting');b.removeAttribute('aria-pressed');
    zone?.classList.remove('waiting','target');
    find('.bk-scene.watching')?.classList.remove('watching');
    if(!replacingTip){const tip=find('.bk-tip');if(tip)tip.textContent=caption||''}
  }
  function place(item,dragged){
    if(cashPhase()){transfer(item,dragged);return}
    const {type,n}=item;releaseHeld();
    if(type==='bun')pickBread(n,item.b,dragged);
    else if(type==='drop')putBack(n,dragged);
    else if(type==='insert')insertBread(n,dragged);
    else if(type==='parcel')choose('hand',dragged);
  }
  function activate(target){
    const b=target.closest('[data-act]');
    if(held?.type==='parcel'&&b?.dataset.act==='guest'){place(held,false);return}
    if(held&&target.closest(held.dest)){place(held,false);return}
    if(held&&target.closest('.bk-pocket')&&held.dest.startsWith('.bk-pocket')){
      compareYen(held,target.closest('.bk-pocket'));speak('wrong0');return;
    }
    if(!b||b.disabled||!root.contains(b)){releaseHeld();return}
    const same=held?.b===b;releaseHeld();if(same)return;
    const item=itemFor(b);
    if(item){held=item;highlight(item);sfx('click');return}
    const [action,arg]=b.dataset.act.split(':'),n=Number(arg);
    if(action==='coin'||action==='spend'){message(null,'ここは からっぽ。ほかの おかねを つかおう');return}
    if(action==='bun'){message(BakeryTill.same(q.selected,q.ids)?'pack0':'pick2');return}
    if(action==='roleplay'){
      if(q.phase==='done'||q.phase==='pick'&&!q.selected.length){
        stats.style='play';skipIndex=0;next();return;
      }
      sheet(false);dialog.querySelector('[data-act="style:play"]').click();return;
    }
    if(action==='orderBun'||action==='lessBread'){
      if(action==='lessBread')q.ids.pop();else if(q.ids.length<3)q.ids.push(n);
      q.items=q.ids.map(i=>q.menu[i]);q.total=sum(q.items);render();chime('key');return;
    }
    if(action==='undo'&&(q.phase==='change'||q.phase==='wallet')){
      const last=find('.bk-scatter .bk-single:last-child');
      if(last)place(itemFor(last),false);return;
    }
    if(['bin','deliver','guest'].includes(action)){message(null,action==='bin'?'さきに おさらの おかねを えらんでね':'ふくろを えらんで はこぼう');return}
    if(action==='wrap'){startWrapping();return}
    if(action==='unbag'||action==='shelf'){
      if(q.phase==='bag'&&take(q,action)){

        voice=prompt();caption=lines[voice];render();chime('paper');
      }
      return;
    }
    if(action==='home'){show('home');return}
    if(action==='level'||action==='close'){sheet(action==='close');return}
    if(action==='readCount'){RushStudio.say([...dialog.querySelectorAll('p')].slice(0,2).map(p=>p.textContent).join('。'));return}
    if(action==='fresh'){dialog.close('fresh');return}
    if(action==='resume'){dialog.close();return}
    if(action==='style'){
      stylePick=arg;
      dialog.querySelectorAll('[data-act^="style:"]').forEach(b=>b.classList.toggle('current',b.dataset.act==='style:'+arg));
      return;
    }
    if(action==='newOrder'){dialog.close();next(true);return}
    if(action==='set'){dialog.close();stats.level=n;stats.style=stylePick;skipIndex=0;next();return}
    if(action==='regular'&&q.phase==='done'){if(performance.now()>=waitUntil)next(false,true);return}
    if(action==='plainBag'){
      try{localStorage.removeItem('asobi-bag-card')}catch{return}
      bagVersion++;bagImage='';dialog.close();dialog=null;render();return;
    }
    if(action==='repeat'){
      if(!voice||q.phase==='wallet'&&q.added)RushStudio.say(caption);
      else if(q.previous&&q.phase==='pick')RushStudio.say(regularOrder());
      else if(q.phase==='pick')RushStudio.say(summary(q.ids)+' ください！');
      else speak(voice);
      return;
    }
    if(action==='hint'){showHint();return}
    if(action==='unpick'){putBack(q.selected.length-1);return}
    if(action==='next'||action==='skip'){if(performance.now()>=waitUntil)next(action==='skip');return}
    if(['pack','short','exact','over','num','pay','ordered','offer'].includes(action))choose(action==='num'?n:action);
  }
  let blockClickUntil=0;
  function act(e){
    if(drag||e.isTrusted&&e.detail&&performance.now()<blockClickUntil)return;
    if(find('.bk-machine.closing')&&!e.target.closest('[data-act=home]'))return;
    activate(e.target);
  }
  function cancelDrag(){
    if(!drag)return;
    drag.ghost?.remove();drag=null;releaseHeld();
  }
  function cancelKey(e){if(e.key==='Escape'&&(held||drag)){interruptDrag();releaseHeld()}}
  function interruptDrag(){
    if(!drag){if(held)releaseHeld();return}
    blockClickUntil=performance.now()+420;cancelDrag();
  }
  function down(e){
    if(drag||e.button!==0||!e.isPrimary||find('.bk-machine.closing'))return;
    blockClickUntil=0;
    if(held&&e.target.closest(held.dest))return;
    if(held&&held.dest.startsWith('.bk-pocket')&&e.target.closest('.bk-pocket'))return;
    const item=itemFor(e.target.closest('[data-act]'));if(!item)return;
    item.b.setPointerCapture(e.pointerId);
    drag={...item,x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};
  }
  // Cache stable layout for a single gesture. Scrolling invalidates it and the
  // release is always hit-tested on the current geometry before touching money.
  function forgetZones(){if(drag)drag.rects=null}
  function dragRects(item){
    const returnCoin=item.dest.startsWith('.bk-pocket');
    const pockets=returnCoin?[...root.querySelectorAll('.bk-pocket')].map(b=>({b,rect:b.getBoundingClientRect()})):[];
    return {pockets,box:pockets.find(p=>p.b===item.zone)?.rect||item.zone.getBoundingClientRect(),
      // Use the actual receiving area to keep the price and the count-up bar in view.
      bed:item.dest==='.bk-one-tray'?find('.bk-scatter').getBoundingClientRect():null,
      guest:item.type==='parcel'?find('.bk-guest').getBoundingClientRect():null,
      scene:item.tracking?.getBoundingClientRect()}
  }
  function move(e){
    if(drag?.id!==e.pointerId)return;
    if(!drag.moved){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
      drag.moved=true;releaseHeld();highlight(drag);drag.b.classList.add('lifting');
      drag.tracking=find('.bk-scene.watching');
      const ghost=drag.ghost=document.createElement('span');
      ghost.className='bk-flight single'+(['bun','drop'].includes(drag.type)?' tongs':'');
      ghost.innerHTML=drag.art;
      ghost.setAttribute('aria-hidden','true');
      if(cashPhase())ghost.dataset.yen=drag.value+'円';
      if(drag.dest==='.bk-one-tray'){
        ghost.classList.add('bk-to-plate');
        const tag=document.createElement('span');
        // A legal drop is not a correct sum. The tray grows by one coin; only the balance can mark an exact result.
        tag.className='bk-price-tag';tag.textContent='＋'+drag.value+'円';
        ghost.append(tag);
      }
      root.append(ghost);
      ghost.style.left='0px';ghost.style.top='0px';
      drag.sticky=!calm()&&!Feel.still();
    }
    const g=drag.ghost;
    const zone=drag.zone;if(!zone)return;
    const inside=r=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
    const {box,guest,pockets,scene,bed}=drag.rects||(drag.rects=dragRects(drag));
    if(drag.tracking)followBread(drag.tracking,e.clientX,scene);
    const bread=drag.type==='bun'||drag.type==='insert';
    const nx=Math.max(box.left,Math.min(box.right,e.clientX)),ny=Math.max(box.top,Math.min(box.bottom,e.clientY));
    // A small catchment around the tray/bag. Never pick another coin or pocket.
    const near=bread&&Math.hypot(nx-e.clientX,ny-e.clientY)<14;
    const was=drag.valid;
    drag.valid=inside(box)||near||!!guest&&inside(guest);
    if(pockets.length){
      const under=drag.valid?null:pockets.find(p=>inside(p.rect))?.b||null;
      if(under!==(drag.other||null))compareYen(drag,under)
    }
    if(drag.valid!==was){
      g.toggleAttribute('data-ready',drag.valid);
      zone.classList.toggle('target',drag.valid);
      if(drag.valid&&!drag.ack){drag.ack=true;sfx('tak')}
    }
    // No animation queue between the finger and the object.
    let x=e.clientX,y=e.clientY;
    if(bed&&drag.valid){
      // The finger decides the drop. Center the artwork on the ribs, with the
      // denomination just outside the fingertip. Flip the tag only near an edge.
      const safe=drag.value===1000?55:32;
      x=Math.max(bed.left+safe,Math.min(bed.right-safe,x));
      y=Math.max(bed.top+28,Math.min(bed.bottom-28,y));
      const left=x>bed.right-176?true:x<bed.left+176?false:drag.leftTag;
      if(left!==drag.leftTag){
        g.toggleAttribute('data-left',!!left);drag.leftTag=left
      }
      g.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
      return
    }
    if(bread&&drag.valid){
      x=Math.max(box.left+30,Math.min(box.right-30,nx));
      y=ny*.4+(box.top+box.height/2)*.6;
    }else if(drag.valid&&pockets.length&&drag.sticky){
      x=x*.72+(box.left+box.width/2)*.28;y=y*.72+(box.top+box.height/2)*.28
    }
    g.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-67%)';
  }
  function up(e){
    if(drag?.id!==e.pointerId)return;
    forgetZones();move(e);blockClickUntil=performance.now()+400;
    const item=drag;
    if(!item.moved){drag=null;activate(item.b);return}
    cancelDrag();
    if(item.valid)place(item,true);
    else if(item.other)message('wrong0',item.compareText);
    else if(item.type==='deposit'||item.type==='stash')message('wrong0');
    else if(!cashPhase())find('.bk-tip').textContent=item.tip;
  }
  function enter(){
    root=document.getElementById('scr-bakery');loadFoley();prepareStamp();
    let data;try{data=JSON.parse(localStorage.getItem(key))}catch(_){}
    const valid=n=>Number.isSafeInteger(n)&&n>=0?n:0;
    const day=new Date().toDateString();
    stats={day,style:Object.hasOwn(service,data?.style)?data.style:'easy',total:valid(data?.total),today:data?.day===day?valid(data.today):0,
      level:[1,2,3,4,5,6].includes(data?.level)?data.level:2,steps:levels.map((_,i)=>valid(data?.steps?.[i]))};
    root.onclick=act;root.onpointerdown=down;root.onpointermove=move;root.onpointerup=up;
    root.onpointercancel=root.onlostpointercapture=e=>{if(drag?.id===e.pointerId)interruptDrag()};
    document.addEventListener('keydown',cancelKey);
    window.addEventListener('scroll',forgetZones,true);window.addEventListener('blur',interruptDrag);
    window.addEventListener('resize',interruptDrag);document.addEventListener('visibilitychange',interruptDrag);
    root.onkeydown=e=>{
      if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-zone]')){e.preventDefault();activate(e.target)}
    };
    held=null;blockClickUntil=0;skipIndex=waitUntil=0;guest=Math.floor(Math.random()*4);
    if(!resumeOrder(data?.order))next();
  }
  function resumeOrder(draft){
    const v=draft?.q;
    if(!v||v.level!==stats.level||v.style!==stats.style||
       !['pick','bag','total','receive','compare','ask','change','store','hand','wallet','order'].includes(v.phase))return false;
    const list=(a,n,max)=>Array.isArray(a)&&a.length<=n&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=max);
    if(!['ids','shelf','selected','packed'].every(k=>list(v[k],5,4))||
      !['menu','items','options','paid','stored','tray','incoming','returned'].every(k=>list(v[k],1000,5000))||
      (!v.ids.length&&v.phase!=='order')||v.menu.length!==5||!v.ids.every(i=>v.shelf.includes(i))||
      v.packed.some(i=>i>=v.selected.length)||v.total!==sum(v.ids.map(i=>v.menu[i]))||
      !Number.isInteger(v.extra)||v.extra<0||v.extra>1000||!Number.isInteger(draft.guest)||draft.guest<0||draft.guest>3)return false;
    if(['paid','stored','tray','incoming','returned'].some(k=>!v[k].every(n=>tender.includes(n)))||
      ['wallet','order'].includes(v.phase)&&v.style!=='play'||v.stored.some(n=>qty(v.stored,n)>qty(v.paid,n))||
      v.phase==='receive'&&!v.incoming.length||v.phase==='store'&&!pending(v).length)return false;
    if(!list(v.previous,3,4))delete v.previous;
    if(v.phase==='ask'&&!v.options.includes(-delta(v)))v.options=choices(-delta(v),1);
    for(const k of ['inputSides','traySides'])if(!list(v[k],1000,1010))delete v[k];
    if(v.selected.length>v.ids.length||v.selected.some(n=>qty(v.selected,n)>3||!v.shelf.includes(n)))return false;
    v.slots=stockSlots(v);
    q=v;guest=draft.guest;hint=0;voice=prompt();caption=lines[voice];render();
    dialog=document.createElement('dialog');dialog.className='bk-modal';
    dialog.innerHTML='<h2>つづきから あそぶ？</h2><div class="resume-buns">'+q.ids.map(breadId=>bread(breadId)).join('')+'</div><p>'+summary(q.ids)+'　・　'+title()+'</p><div class="bk-actions">'+btn('resume','つづきから','bk-primary')+btn('fresh','あたらしい おきゃくさん')+'</div>';
    root.append(dialog);
    dialog.onclose=e=>{
      e.target.remove();
      if(dialog!==e.target||!find('.bk-body'))return;
      dialog=null;
      if(e.target.returnValue==='fresh')next(true);else speak(voice)
    };
    dialog.showModal();return true;
  }
  function leave(){
    document.removeEventListener('keydown',cancelKey);
    window.removeEventListener('scroll',forgetZones,true);window.removeEventListener('blur',interruptDrag);
    window.removeEventListener('resize',interruptDrag);document.removeEventListener('visibilitychange',interruptDrag);
    dropDrawer();mintSheet=null;
    registerOrder=null;registerStamp='';bagVersion++;bagImage='';stopFoley();cancelDrag();releaseHeld();dialog?.close();RushStudio.stop();root.replaceChildren()
  }
  return {enter,leave};
})();
