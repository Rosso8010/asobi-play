// Separate, device-only working copies. Never persist camera frames.
const NextPlay=(()=>{
  const names='ピンク オレンジ きいろ みどり みずいろ あお むらさき ちゃいろ しろ くろ'.split(' ');
  const memory=new Map();
  let db;
  const ready=new Promise(resolve=>{
    const req=indexedDB.open('asobi-sketch-v1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('pages');
    req.onerror=()=>resolve();
    req.onsuccess=()=>{
      db=req.result;
      const r=db.transaction('pages').objectStore('pages').openCursor();
      r.onerror=()=>resolve();
      r.onsuccess=()=>{
        const c=r.result;
        if(!c)return resolve();
        if(!memory.has(c.key))memory.set(c.key,c.value);
        c.continue();
      };
    }
  }).catch(()=>{});
  const get=(kind,id)=>memory.get(kind+'/'+id),last=kind=>memory.get(kind)?.id;
  function thumb(kind){
    const btn=document.querySelector('#scr-oekaki [data-go="'+kind+'"]'),src=memory.get(kind)?.thumb;
    if(!btn)return;
    btn.querySelector('img.draft-thumb')?.remove();
    if(!src)return;
    const im=new Image();im.src=src;im.alt='つづき';im.className='draft-thumb';btn.prepend(im);
  }
  ready.then(()=>['coloring','draw3d'].forEach(thumb));
  function save(kind,id,data,cv,box){
    const key=kind+'/'+id,meta={id};
    if(kind==='draw3d'&&data)data={...data,strokes:data.strokes.slice()};
    if(cv&&cv.width&&data){
      const icon=document.createElement('canvas');icon.width=icon.height=288;
      const s=Math.min(cv.width,cv.height);
      const ctx=icon.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(cv,(cv.width-s)/2,(cv.height-s)/2,s,s,0,0,288,288);
      meta.thumb=icon.toDataURL('image/jpeg',.9);
    }
    memory.set(key,data);memory.set(kind,meta);thumb(kind);
    const fail=()=>artSaved(box,'したがきを のこせません。さくひんに ほぞんしてね');
    ready.then(()=>{
      const tx=db.transaction('pages','readwrite'),st=tx.objectStore('pages');
      tx.onabort=fail;st.put(data,key);st.put(meta,kind);
    }).catch(fail)
  }
  function tag(n){try{if(localStorage.getItem('bread-sign-'+n)==='1')return n===1?'メロ<mark>ン</mark>パン':n===4?'クリー<mark>ム</mark>パン':''}catch{}}
  return {ready,save,get,last,names,tag};
})();

// Short optional activities leave the main game's question and rewards untouched.
const Discover=(()=>{
  const btn=(p,label,fn)=>Playroom.btn(p,label,fn);
  function seven(){
    const {row,msg,d}=Fine.panel('ちがう わけかたで ７');
    const board=document.createElement('div');board.className='seven-pairs';row.before(board);
    for(const n of [3,5]){
      const line=document.createElement('div');line.innerHTML='<b>'+n+'＋'+(7-n)+'</b>';
      for(let j=0;j<7;j++){
        const tile=document.createElement('i');tile.className=j<n?'first':'last';line.append(tile)
      }
      board.append(line)
    }
    const b=btn(row,'かさねる',()=>{
      const joined=board.classList.toggle('joined');
      msg.textContent=joined?'どちらも ７こ！ ぴったり かさなったね':'７こを どこで わけたかな？';
      b.textContent=joined?'はなす':'かさねる';sfx('pop')
    });
    btn(row,'２＋３ も やってみる',()=>{d.close();Garden.five()});
    msg.textContent='したの ７こを うえに のせたら どうなる？'
  }
  function receipt(apply){
    const {row,msg,d}=Fine.panel('パンやさんの おつり');
    let slip;
    try{slip=JSON.parse(localStorage.getItem('bakery-slip'))}catch{}
    const sample={paid:500,total:440};
    const render=(s,title)=>{
      row.replaceChildren();const {paid,total}=s;
      msg.textContent=title+'　もらった おかね '+paid+'えん　パン '+total+'えん';
      const paper=document.createElement('div');paper.className='change-paper';
      paper.textContent=paid+' − '+total+' ＝ ？';row.append(paper);
      btn(row,'でんたくに うつす',()=>{d.close();apply(paid,total)});
      const answer=btn(row,'おつりを みる',()=>{
        answer.disabled=true;
        let amount=paid-total;
        paper.textContent=paid+' − '+total+' ＝ '+amount+'えん';
        const coins=document.createElement('div');coins.className='change-coins';paper.append(coins);
        for(const v of [1000,500,100,50,10,5,1]){
          while(amount>=v){amount-=v;const coin=document.createElement('i');coin.dataset.n=v;coin.textContent=v;
            coin.style.animationDelay=coins.children.length*.11+'s';coins.append(coin)}
        }
        if(paid===total)coins.textContent='ぴったり！';sfx('pop')
      });
      if(s!==sample)btn(row,'みほん',()=>render(sample,'みほん'))
    };
    if(slip&&Number.isInteger(slip.paid)&&Number.isInteger(slip.total)&&slip.paid<=10000&&slip.paid>=slip.total&&slip.total>0)render(slip,'さいごの おかいもの');
    else render(sample,'みほん')
  }
  function words(index,words){
    const {row,msg}=Fine.panel(words[index][0]+' から はじまるのは？');
    const other=(index+1)%26;
    for(const i of Math.random()<.5?[index,other]:[other,index]){
      const word=words[i][1];
      const b=btn(row,word,()=>{
        speak(word,'en-US',.78);msg.textContent=i===index?'そう！ '+word+' の はじめは '+word[0]:'はじめの もじを みてみよう';
        if(i===index)b.classList.add('picked')
      });
      b.className='word-choice';b.prepend(Playroom.wordPic(i));
    }
    msg.textContent='えを おすと ことばが きけるよ'
  }
  function tale(ch,word,canvas,pic){
    const {row,msg}=Fine.panel('わたしの もじの おはなし');
    const story=({あ:'あひるが あめの なかを あるく。',い:'いぬが いしを とびこえた。',う:'うみで うしが およいだ。',え:'えきで えを かいた。',お:'おにが おとに あわせて おどる。',か:'かにが かめと かけっこ。',く:'くまが くもを みつけた。',さ:'さるが さくらを みあげた。',
      き:'きりんが おおきな きを みつけた。',け:'けいとの たまを ねこが おいかけた。',こ:'こまが ころん。こねこが びっくり。',
      し:'しかが もりを おさんぽ。しっぽが ぴょん。',す:'すずを ならすと すずめが きた。',せ:'せみが せかいいちの こえで ないた。',そ:'そらに そっくりな あおい そり。',
      た:'たこが たまごを だきしめた。',ち:'ちずを ひらいて いちごを さがそう。',つ:'つみきの おうちに くつが ふたつ。',て:'てんとうむしが てがみを はこんだ。',と:'とりが とらの あたまに とまった。',
      な:'なしを はんぶん。なかよく わけた。',に:'にわで にわとりが かくれんぼ。',ぬ:'いぬと たぬきが おにごっこ。',ね:'ねずみが ねこの よこで ねむった。',の:'きのこの かさに のって おさんぽ。',
      は:'はとが はしの うえを はねた。',ひ:'ひよこが ひまわりの そばで ひとやすみ。',ふ:'ふねに ふたり。かぜが ふいた。',へ:'へやの すみから へんな おと。',ほ:'ほたるの あかりで ほんを よむ。',
      ま:'まめを まいたら めが でた。',み:'みずの おとに みみを すます。',む:'むぎばたけで むしが うたう。',め:'めだかが あめの しずくと およぐ。',も:'もりの うえに もこもこ くも。',
      や:'やぎが やさいを もぐもぐ。',ゆ:'ゆきの うえに ゆびで えを かいた。',よ:'よるに ひよこが ゆめを みた。',
      ら:'そらに むかって らっぱを ぷう。',り:'りすと とりが りんごを わけた。',る:'さると かえるが くるくる まわる。',れ:'れんげの はなに かくれんぼ。',ろ:'ろうそくに いろんな ひが ともる。',わ:'わたの くもが ふわふわ うかぶ。',ん:'りんごを みかんと はんぶんこ。',を:'てを あらって えを かいた。'})[ch]||'「'+word+'」の なかに 「'+ch+'」が かくれんぼ。みつけた！';
    const block=document.createElement('div');block.className='story-card';
    const picture=document.createElement('div');picture.textContent=({あ:'🦆　🌧️　🐾',い:'🐕　🪨',う:'🐄　🌊',え:'🚉　🎨',お:'👹　🎵',か:'🦀　🐢',く:'🐻　☁️',さ:'🐒　🌸',ん:'🍎　🍊',を:'🧼　🖍️'})[ch]||pic||'✏️';
    block.append(picture);
    for(const s of story){
      if(s!==ch){block.append(s);continue}
      const c=document.createElement('canvas');c.width=c.height=128;c.getContext('2d').drawImage(canvas,0,0,128,128);c.setAttribute('aria-label',ch);block.append(c)
    }
    row.before(block);btn(row,'♪ おはなしを きく',()=>speak(story,'ja-JP',.8));msg.textContent='きみの「'+ch+'」は いくつ？'
  }
  function sign(){
    const {d,row,msg}=Fine.panel('パンやさんの ねふだ');
    function display(n){
      row.replaceChildren();
      const correct=n===1?'ン':'ム',label=n===1?'メロ□パン':'クリー□パン';
      const tag=document.createElement('strong');tag.className='bread-card';tag.textContent=label;row.append(tag);
      for(const v of n===1?['ソ','ン','ツ']:['マ','メ','ム'])btn(row,v,()=>{
        if(v!==correct){msg.textContent='♪ もういちど きいてみよう';speak(label.replace('□',correct),'ja-JP',.8);return}
        tag.textContent=label.replace('□',v);
        try{localStorage.setItem('bread-sign-'+n,'1');msg.textContent='できたね！ おみせの たなにも ついたよ'}catch{msg.textContent='できたね！'}
        row.replaceChildren(tag);sfx('yay');
        btn(row,'つぎの ねふだ',()=>display(n===1?4:1));btn(row,'おみせへ',()=>{d.close();show('bakery')})
      });
      btn(row,'♪ きく',()=>speak(label.replace('□',correct),'ja-JP',.8));msg.textContent='□ に はいる もじは？'
    }
    display(1)
  }
  function readings(count){
    const {row,msg}=Fine.panel('よみかたが かわるよ');
    const stage=document.createElement('div');stage.className='story-card';row.before(stage);
    function showReading(i){
      const item=['つ','人','円'][i],text=(count===1?'一':'二')+item;
      const kana=(count===1?['ひとつ','ひとり','いちえん']:['ふたつ','ふたり','にえん'])[i];
      stage.replaceChildren();
      const art=document.createElement('div');
      if(!i)for(let n=0;n<count;n++)art.append(Playroom.wordPic(0));
      else if(i===1)art.textContent=count===1?'👧':'👧 👦';
      else {art.className='change-coins';art.innerHTML='<i>1</i>'.repeat(count)}
      stage.append(art,text+'　'+kana);msg.textContent='おなじ かんじ。どう よむかな？';speak(kana,'ja-JP',.82)
    }
    ['りんご','おきゃくさん','おかね'].forEach((label,i)=>btn(row,label,()=>showReading(i)));
    btn(row,count===1?'二 も みる':'一 も みる',()=>{count=3-count;showReading(0)});showReading(0)
  }
  return {seven,receipt,words,tale,sign,readings}
})();
