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
  function myWord(it,ink,g,dpr,play){
    const word=it.word.split('…').pop().trim();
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
    Playroom.btn(d,'♪ よむ',()=>speak(word,'ja-JP',.85));
    Playroom.btn(d,'よんで あそぶ →',()=>{d.close();play()});
  }
  function sign(d,target,playLast){
    const msg=d.querySelector('p'),word='シツ'.includes(target)?'シャツとアイス':'ソーダとパン';
    const sign=document.createElement('div');sign.className='lab-sign';
    const start=Playroom.btn(d,'かんばんで さがす',()=>{
      start.remove();d.append(sign);
      msg.textContent='「'+target+'」は どこ？';
      for(const ch of word){
        const b=Playroom.btn(sign,ch,()=>{
          if(ch===target){
            b.classList.add('found');sfx('yay');msg.textContent='みつけた！　'+ch;
            sign.querySelectorAll('button').forEach(x=>x.disabled=true);
          }else{
            msg.textContent='「'+target+'」の さいごの せんを みよう';
            playLast[target]();sfx('pop');
          }
        });
      }
    });
  }
  return {myWord,sign};
})();
