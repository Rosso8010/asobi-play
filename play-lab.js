'use strict';
const PlayWords=(()=>{
  const kana=['','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'];
  function people(n){
    if(n===0)return 'ゼロにん';
    if(n===1)return 'ひとり';
    if(n===2)return 'ふたり';
    if(n>=100)return n+'人';
    const ten=Math.floor(n/10);
    return (ten?(ten>1?kana[ten]:'')+'じゅう':'')+(n%10===4?'よ':kana[n%10])+'にん';
  }
  function drops(n){
    if(!Number.isInteger(n)||n<1||n>24)return n+'滴';
    return (n>=20?'に':'')+(n>=10?(n%10?'じゅう':'じゅってき'):'')+
      ['','いってき','にてき','さんてき','よんてき','ごてき','ろくてき','ななてき','はってき','きゅうてき'][n%10];
  }
  return {people,drops};
})();

const PlayLab=(()=>{
  function myWord(it,ink,g,dpr,play,abc=-1,items=[]){
    let word=it.word.split('…').pop().trim();
    const i=word.indexOf(it.ch);
    if(i<0)return play();
    const d=Playroom.dialog('じぶんの もじで よもう');
    const row=d.querySelector('.play-row'),c=document.createElement('canvas');
    c.width=c.height=230;c.setAttribute('aria-label',it.ch);
    c.getContext('2d').drawImage(ink,g.x*dpr,g.y*dpr,g.s*dpr,g.s*dpr,0,0,230,230);
    row.classList.add('my-word');
    const letter=document.createElement('span');letter.append(c);
    row.append(word.slice(0,i),letter,word.slice(i+1));
    const toggle=Playroom.btn(d,'おてほん',()=>{
      const custom=!!letter.firstElementChild;
      letter.replaceChildren(custom?it.ch:c);toggle.textContent=custom?'じぶんの もじ':'おてほん'
    });
    if(abc>=0){
      if(!PREF.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches) c.animate?.([{transform:'translateY(-70px)',opacity:.35},{transform:'translateY(0)',opacity:1}],{duration:550,easing:'ease-out'});
      Playroom.btn(d,'♪ '+it.ch+'　'+it.ch.toLowerCase(),()=>speak(it.ch,'en-US',.78));
      Playroom.btn(d,'♪ '+word,()=>speak(word,'en-US',.78));
      if(abc<26&&items.length>=26)Playroom.btn(d,'えで ２たく',function(){
        this.remove();
        const answers=document.createElement('div');answers.className='initial157';row.after(answers);
        const dragLetter=document.createElement('canvas');dragLetter.width=dragLetter.height=120;
        dragLetter.getContext('2d').drawImage(c,0,0,120,120);dragLetter.className='letter158';answers.before(dragLetter);
        let hold=null;
        dragLetter.onpointerdown=e=>{if(hold)return;hold=e;dragLetter.setPointerCapture(e.pointerId)};
        dragLetter.onpointermove=e=>{
          if(e.pointerId!==hold?.pointerId)return;
          dragLetter.style.transform='translate('+(e.clientX-hold.clientX)+'px,'+(e.clientY-hold.clientY)+'px)';
          const pick=[...answers.children].find(b=>{const r=b.getBoundingClientRect();return r.left<=e.clientX&&e.clientX<=r.right&&r.top<=e.clientY&&e.clientY<=r.bottom});
          for(const b of answers.children)b.classList.toggle('hover158',b===pick&&!b.disabled)
        };
        dragLetter.onpointerup=dragLetter.onpointercancel=dragLetter.onlostpointercapture=e=>{
          if(e.pointerId!==hold?.pointerId)return;
          hold=null;dragLetter.style.transform='';
          const b=answers.querySelector('.hover158');b?.classList.remove('hover158');if(e.type==='pointerup')b?.click()
        };
        const other=(abc+1+Math.floor(Math.random()*25))%26;
        const msg=d.querySelector('p');msg.textContent=it.ch+'で はじまる えは どっち？';
        for(const n of Math.random()<.5?[abc,other]:[other,abc]){
          const name=items[n].word.split('…').pop().trim();
          const b=Playroom.btn(answers,'',()=>{
            speak(name,'en-US',.8);b.setAttribute('aria-pressed','true');
            msg.textContent=n===abc?it.ch+' から はじまるね！ '+name:name+' は '+items[n].ch+' から はじまるよ';
            b.append(document.createTextNode(name));b.disabled=true;
            if(n===abc){b.prepend(dragLetter);dragLetter.onpointerdown=null;sfx('star');for(const x of answers.children)x.disabled=true}
          });b.setAttribute('aria-label',name);b.append(Playroom.wordPic(n))
        }
      });
      Playroom.btn(d,'こもじを さがそう',()=>{d.close();Fine.letters(it.ch,abc,word)});
    }else{
      const more=({
        あ:['あめ','あし'],い:['いす','いし'],う:['うみ','うし'],え:['えき','えだ'],お:['おに','おと'],
        か:['かに','かめ'],き:['きりん','きく'],く:['くま','くも'],け:['けいと','たけ'],こ:['こま','こい'],
        さ:['さくら','さる'],し:['しか','しお'],す:['すず','すし'],せ:['せみ','ふうせん'],そ:['そば','そり'],
        た:['たこ','たまご'],ち:['ちず','いちご'],つ:['つみき','くつ'],て:['てがみ','てんとうむし'],と:['とり','とら'],
        な:['なし','さかな'],に:['にわ','かに'],ぬ:['いぬ','たぬき'],ね:['ねずみ','きつね'],の:['のり','きのこ'],
        は:['はし','はと'],ひ:['ひまわり','ひよこ'],ふ:['ふね','ふく'],へ:['へや','へそ'],ほ:['ほたる','ほん'],
        ま:['まめ','くま'],み:['みみ','みず'],む:['むぎ','けむり'],め:['めだか','あめ'],も:['もり','くも'],
        や:['やぎ','やさい'],ゆ:['ゆび','ゆめ'],よ:['よる','ひよこ'],
        ら:['らっぱ','そら'],り:['りす','とり'],る:['さる','かえる'],れ:['れんげ','れんこん'],ろ:['ろうそく','いろ'],
        わ:['わた','わかめ'],を:['てを あらう','えを かく'],ん:['りんご','みかん']
      })[it.ch]||[];
      if(more.length){
        const choices=document.createElement('div');choices.className='try-words';row.after(choices);
        const pictures={あひる:'🦆',あめ:'🍬',あし:'🦶',いす:'🪑',いし:'🪨',うみ:'🌊',うし:'🐮',えき:'🚉',えだ:'🌿',おに:'👹',おと:'♪',
          かに:'🦀',かめ:'🐢',きりん:'🦒',きく:'🌼',くま:'🐻',くも:'☁️',けいと:'🧶',たけ:'🎋',こま:'🌀',こい:'🎏',
          さくら:'🌸',さる:'🐵',しか:'🦌',しお:'🧂',すず:'🔔',すし:'🍣',せみ:'🌳',ふうせん:'🎈',そば:'🍜',そり:'🛷',
          たこ:'🐙',たまご:'🥚',ちず:'🗺️',いちご:'🍓',つみき:'🧱',くつ:'👟',てがみ:'✉️',てんとうむし:'🐞',とり:'🐦',とら:'🐯',
          なし:'🍐',さかな:'🐟',にわ:'🏡',いぬ:'🐶',たぬき:'🦝',ねずみ:'🐭',きつね:'🦊',のり:'🍙',きのこ:'🍄',
          はし:'🥢',はと:'🕊️',ひまわり:'🌻',ひよこ:'🐥',ふね:'🚢',ふく:'👕',へや:'🛋️',へそ:'👶',ほたる:'✨',ほん:'📖',
          まめ:'🫘',みみ:'👂',みず:'💧',むぎ:'🌾',けむり:'💨',めだか:'🐟',もり:'🌲',やぎ:'🐐',やさい:'🥕',ゆび:'☝️',ゆめ:'💭',よる:'🌙',
          らっぱ:'🎺',そら:'🌤️',りす:'🐿️',かえる:'🐸',れんげ:'🌸',れんこん:'🪷',ろうそく:'🕯️',いろ:'🎨',わた:'☁️',わかめ:'🌿','てを あらう':'🧼','えを かく':'🖍️',りんご:'🍎',みかん:'🍊'};
        Playroom.btn(d,'おはなし',()=>Discover.tale(it.ch,word,c,pictures[word]||it.emoji));
        for(const text of new Set([word,...more]))Playroom.btn(choices,(pictures[text]||it.emoji)+'\n'+text,()=>{
          word=text;const pos=word.indexOf(it.ch);row.replaceChildren(word.slice(0,pos),letter,word.slice(pos+1));speak(word,'ja-JP',.85);
        });
      }
      Playroom.btn(d,'♪ よむ',()=>speak(word,'ja-JP',.85));
    }
    Playroom.btn(d,'よんで あそぶ →',()=>{d.close();play()});
  }
  function sign(d,target,playLast){
    const msg=d.querySelector('p'),word='シツ'.includes(target)?'シャツとアイス':'メロンパンとソーダ';
    const sign=document.createElement('div');sign.className='lab-sign';
    Playroom.btn(d,'パンの ねふだ',()=>{d.close();Discover.sign()});
    const start=Playroom.btn(d,'かんばんで さがす',()=>{
      start.remove();d.append(sign);
      msg.textContent='「'+target+'」は どこ？';
      for(const ch of word){
        const b=Playroom.btn(sign,ch,()=>{
          if(ch===target){
            b.classList.add('found');sfx('yay');msg.textContent='みつけた！　'+ch;playLast[ch]();
            const path=d.querySelectorAll('.pair-path svg path[stroke="#0a816e"]')[Object.keys(playLast).indexOf(ch)];
            if(path)traceLast(d,path);
            sign.querySelectorAll('button').forEach(x=>x.disabled=true);
          }else{
            msg.textContent='「'+target+'」の さいごの せんを みよう';
            playLast[target]();sfx('pop');
          }
        });
      }
    });
  }
  function traceLast(d,path){
    d.querySelector('.bread-stroke')?.remove();d.classList.add('repeat158');
    const svg=path.closest('svg').cloneNode(true);
    const mine=svg.querySelector('polyline');if(mine){mine.nextElementSibling?.remove();mine.remove()}
    d.append(svg);
    const guide=svg.querySelector('[stroke="#0a816e"]'),length=guide.getTotalLength();
    svg.classList.add('bread-stroke');svg.setAttribute('aria-label','さいごの せんを なぞろう');
    const ink=guide.cloneNode(true);ink.setAttribute('stroke','#ef7a32');ink.style.strokeDasharray=length;ink.style.strokeDashoffset=length;svg.append(ink);
    let progress=0;
    const msg=d.querySelector('p');msg.textContent='● から さいごの せんを なぞろう';
    function draw(e){
      const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const at=guide.getPointAtLength(progress);
      if(Math.hypot(at.x-pt.x,at.y-pt.y)>17)return;
      while(progress<length){
        const p=guide.getPointAtLength(progress+1);
        if(Math.hypot(p.x-pt.x,p.y-pt.y)>9)break;
        progress++;
      }
      ink.style.strokeDashoffset=Math.max(0,length-progress);
      if(progress>=length-2){msg.textContent='かんばんの もじが かけたね！';sfx('yay');svg.onpointermove=svg.onpointerdown=null;}
    }
    svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);draw(e)};
    svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))draw(e)};
  }
  return {myWord,sign,traceLast};
})();
