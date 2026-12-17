// Use the same lines for captions, device narration and the VOICEVOX clip index.
window.Coach = (() => {
  'use strict';
  const cheers={
  "quick": [
    "やったー！",
    "おみごと！",
    "ばっちり！",
    "すごーい！",
    "だいせいかい！",
    "やるねー！",
    "ブラボー！",
    "ぴったり！",
    "さすが！",
    "ナイス！",
    "きまった！",
    "さいこう！"
  ],
  "happy": [
    "やったね！ だいせいかい！",
    "わあ！ おみごとなのだ！",
    "すごい！ ぴったりだよ！",
    "やっほー！ できたね！",
    "きらきらの はなまる！",
    "やったー！ ハイタッチ！",
    "おおっ！ ばっちりだね！",
    "そのこたえ、だいせいかい！",
    "すてき！ ほしが ひかったよ！",
    "わあ！ うれしいのだ！",
    "すごーい！ はくしゅ！",
    "ピンポーン！ おみごと！"
  ],
  "retry": [
    "やった！ もういちど ためせたね！",
    "かんがえなおして できたね！",
    "みつけた！ そのこたえだよ！",
    "ためして みつけた！ すごい！",
    "やったね！ さいごまで かんがえたね！",
    "すごい！ こんどは ぴったり！"
  ],
  "hint": [
    "ヒントを つかって できたね！",
    "いい さくせん！ だいせいかい！",
    "やったね！ いっしょに とけたね！",
    "てがかりを みつけたね！",
    "ヒントが やくにたったね！",
    "おおっ！ ときかた みつけたね！"
  ],
  "minus": [
    "マイナスも ばっちり！",
    "すごい！ そこが ゴール！",
    "やったー！ その ばしょだよ！",
    "かずの みち、だいせいこう！",
    "ぴったり！ そこなのだ！",
    "マイナスの ぼうけん、せいこう！"
  ],
  "streak": [
    "またまた せいかい！",
    "のってるねー！ すごい！",
    "おおっ！ れんぞく せいかい！",
    "また できた！ やったね！",
    "つづけて せいかい！ ブラボー！",
    "わあ！ つぎつぎ とけたね！"
  ],
  "five": [
    "５もん クリア！ はなまる いっぱい！",
    "やったー！ ５もん できたのだ！",
    "５もん せいかい！ おまつりだー！",
    "すごーい！ ５もんに だいはくしゅ！",
    "ばんざーい！ ５もん できたね！",
    "キラキラの ほし、５もん クリア！"
  ]
};
  const tips={
  "warm": [
    "あかい まるから、ひとつずつ おしてみよう！",
    "つぎは、まだ かずの ない まるを おそう！",
    "ぜんぶ おせたね！ さいごの かずは なにかな？"
  ],
  "right": [
    "たすときは、みぎへ すすもう！",
    "きいろい ゼロの みぎは、プラスだよ。"
  ],
  "left": [
    "ひくときは、ひだりへ すすもう！",
    "きいろい ゼロの ひだりは、マイナスだよ。"
  ],
  "arrived": [
    "ついたね！ やじるしの したの かずを みてみよう！"
  ],
  "missingAdd": [
    "はじめの かずから、こたえまで かぞえてみよう！",
    "なんかい すすんだかな？ それが しかくに はいるよ。"
  ],
  "missingSub": [
    "はじめの かずから、ひとつずつ もどってみよう！",
    "いくつ へらすと、みぎの かずに なるかな？"
  ],
  "add": [
    "ひだりの かずから、いっしょに かぞえよう！",
    "みぎの かずだけ、ひとつずつ ふやしてみよう！"
  ],
  "sub": [
    "はじめの かずを おぼえてね。",
    "みぎの かずだけ、ひとつずつ もどってみよう！"
  ],
  "mul": [
    "おなじ かずの まとまりを つくろう！",
    "ひだりの かずを、みぎの かずの ぶんだけ たしてみよう！"
  ],
  "largeMul": [
    "ひだりの かずを、じゅうの まとまりと、のこりに わけよう！",
    "それぞれに みぎの かずを かけて、さいごに あわせよう！"
  ],
  "div": [
    "みぎの かずで、ひとつの グループを つくろう！",
    "グループが いくつ できるか、かぞえてみよう！"
  ],
  "tenAdd": [
    "じゅうの まとまりを みてみよう！",
    "じゅうずつ ふやそう。いちの くらいは そのままだよ！"
  ],
  "tenSub": [
    "みぎの かずには、じゅうが いくつ あるかな？",
    "じゅうずつ へらそう。いちの くらいは そのままだよ！"
  ],
  "crossAdd": [
    "つぎの じゅうの まとまりまで、あと いくつかな？",
    "そこまで たしたら、のこりの ぶんを たそう！"
  ],
  "crossSub": [
    "まず、ひだりの かずの いちの くらいだけ ひいてみよう！",
    "きりの いい かずに なったね。のこりを ひこう！"
  ],
  "dots": [
    "ひだりの まるから かぞえてみよう！",
    "ひとつずつ ゆびで おってみよう！"
  ],
  "letter": [
    "もじの まがった ところを よくみてみよう！",
    "せんの むきや ながさを くらべてみよう！"
  ],
  "listen": [
    "もういちど きいてみよう！",
    "はじめの おとに ちゅうもくしてね！"
  ],
  "second": [
    "ことばを ゆっくり いってみよう！",
    "ふたつめの おとに ちゅうもくしてね！"
  ],
  "first": [
    "ことばを ゆっくり いってみよう！",
    "いちばん はじめの おとは なにかな？"
  ],
  "kanji": [
    "もんだいの えや ことばを みてみよう！",
    "「きく」で、しかくに はいる ことばを さがそう！"
  ],
  "detail": [
    "せんの むきや ながさを くらべてみよう！",
    "かどや まるい ところに ちゅうもく！"
  ],
  "rush": [
    "かぞえた とき、あとに でるのは？",
    "かぞえた とき、さきに でるのは？",
    "チェックの ない りんごを さわろう！",
    "ゆびで いっぴきずつ かぞえよう！",
    "いちばん ちいさい かずから さがそう！",
    "ひとつ きめて、あと いくつかな？",
    "いちばん おおきい かずから さがそう！",
    "てんを ひとつずつ かぞえよう！",
    "ひとつずつ ペアに してみよう！",
    "まるくて、まんなかが あいてるよ！",
    "ふたりに ひとつずつ くばってみよう！",
    "おなじ かたちを さがそう！",
    "エー、ビー、シー。つづきを いってみよう！",
    "おおもじと こもじを ひとつずつ！",
    "うえの いろと くらべてみよう！",
    "かどの ない かたちは どれかな？",
    "まるの はしから はしまでを くらべよう！",
    "みみや しっぽを みてみよう！",
    "ひとつずつ どうぶつの かおを みよう！",
    "ぬれない ために なにを つかうかな？",
    "うごく いきものを さがそう！",
    "からだの よこに はねが あるかな？",
    "はじめから じゅんばんに みてみよう！",
    "いくつずつ ふえているかな？",
    "いまの かずから、じゅうまで かぞえよう！",
    "みぎてを あげてみよう！",
    "つづけて かぞえてみよう！"
  ]
};
  const bags=new Map(), previous=new Map();
  function draw(group){
    let bag=bags.get(group);
    if(!bag?.length){
      bag=cheers[group].map((_,i)=>i);
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]];
      }
      bags.set(group,bag);
    }
    // Across shuffle boundaries, keep the last half of this category out of rotation.
    const recent=previous.get(group)||[];
    const i=bag.findIndex(n=>!recent.includes(n));
    const [n]=bag.splice(i,1);
    recent.push(n);
    if(recent.length>cheers[group].length/2)recent.shift();
    previous.set(group,recent);
    return {text:cheers[group][n],keys:['@'+group+n],group};
  }
  function praise({quick,five,retry,help,minus,streak=0}={}){
    return draw(quick?'quick':five?'five':retry?'retry':help?'hint':streak>1&&streak%3===0?'streak':
      minus&&streak%2===1?'minus':'happy');
  }
  function lines(group){
    return tips[group].map((text,i)=>({text,keys:['@'+group+i]}));
  }
  function hints(q){
    const {a,b,m}=q,add=m==='add';
    if(q.warm)return lines('warm').slice(0,2);
    if(q.signed)return lines(add?'right':'left');
    if(q.missing)return lines(add?'missingAdd':'missingSub');
    if(m==='div')return lines('div');
    if(m==='mul')return lines(a>=10?'largeMul':'mul');
    if(b<10){
      if(a>=10&&a%10>0&&(add?a%10+b>=10:a%10<b))return lines(add?'crossAdd':'crossSub');
      return lines(m);
    }
    const ones=b%10,tens=b-ones;
    if(!ones)return lines(add?'tenAdd':'tenSub');
    return [
      {text:b+'を、'+tens+'と '+ones+'に わけてみよう！',keys:['@split'+b]},
      {text:a+(add?'に、まず '+tens+'を たしてみよう！':'から、まず '+tens+'を ひいてみよう！'),keys:[String(a),'@'+(add?'plus':'take')+tens]},
      {text:'のこりの '+ones+(add?'を たすと、どうなるかな？':'を ひくと、どうなるかな？'),keys:['@'+(add?'lastPlus':'lastTake')+ones]}
    ];
  }
  function speak(line,done){
    RushStudio.say(line.text,'ja-JP',line.group?1.08:.91,{keys:line.keys,done});
  }
  function buttonStep(button,list,show){
    let i=0;
    button.onclick=()=>{
      const line=list[i];
      show(line.text);
      speak(line);
      i=(i+1)%list.length;
      button.textContent=i?'つぎの ヒント':'もういちど';
    };
  }
  // Rush has its own numbering. Timed and listening tasks must keep their audio cues clear.
  const clueMap={"0":0,"1":1,"6":2,"7":3,"8":4,"9":5,"10":6,"11":7,"12":8,"13":9,"14":10,"15":11,"16":11,"17":12,"18":12,"19":13,"24":15,"25":14,"26":16,"27":17,"28":17,"29":18,"55":19,"56":20,"57":21,"59":22,"60":23,"61":24,"62":25,"63":26};
  function rushTip(i){
    if(i>=2&&i<=5)return lines(['add','sub','mul','missingAdd'][i-2])[0];
    if(i===20)return lines('detail')[1];
    const n=clueMap[i];
    return n==null?null:{text:tips.rush[n],keys:['@rush'+n]};
  }
  return {praise,hints,lines,speak,buttonStep,rushTip};
})();
