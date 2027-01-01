/* Keep regular home taps instant. Instructions are opt-in and work offline. */
window.addEventListener('DOMContentLoaded',()=>{
  const tips={

  "journey": "きょうの 10もんに ちょうせん！ だいぼうけんは つづきから あそべるよ。",
  "spark": "スイッチを ひとつずつ おして、どこが かわるか みてみよう。",
  "mix": "えのぐを ひとしずく。ゆびで くるくる まぜて、おてほんの いろに ちかづけよう。",
  "oekaki": "すきな いろで かいてみよう。ゆび 2ほんで えを おおきく できるよ。",
  "ear": "おとを きいて、けんばんを おしてみよう。なんどでも ききなおせるよ。",
  "piano": "すきな きょくを えらんで、ひかる けんばんを おしてみよう。",
  "uta": "こえを とって、きいてみよう。どんな こえに へんしんするかな？",
  "sampler": "ポンで えんそう。ながおしで ３・２・１！ ●で こえを だして、はなすと ほぞん。６びょうまで とれるよ。",
  "kazu": "すうじを えらんで、ブロックを ならべよう。たてに つむと どうなるかな？",
  "keisan": "たしざんや ひきざんに ちょうせん！ まよったら いっしょに かんがえよう。",
  "calc": "すうじと プラスを おして、もうひとつ すうじを おそう。イコールで こたえが でるよ。",
  "bakery": "きみは パンやさん。おかねを くらべて、おつりを わたそう。",
  "koro": "ゆびで みちを かいて、ボールを ゴールまで ころがそう。",
  "quest": "つぎつぎに あそびが でてくるよ。むずかしい ときは パスしても いいよ。",
  "shop": "あつめた ほしで ガチャポンを まわそう。なにが でるかな？",
  "abc": "おおきな アルファベットを、ゆびで なぞってみよう。",
  "hiragana": "ひらがなを えらんで、ひかる ところから なぞってみよう。",
  "katakana": "カタカナを えらんで、ひかる ところから なぞってみよう。",
  "kanji": "かんじを ひとかくずつ なぞろう。よみかたも きけるよ。",
  "collection": "ガチャポンの なかまを みてみよう。どんな おたからが あるかな？"
};
  // The original twenty narration IDs are positional. Keep their order stable.
  tips.romaji='ほしのこと てがみを おくろう！ ひかる キーを じゅんに おそう。キーボードでも できるよ。';
  const launch=document.createElement('button');
  launch.className='guide-launch';launch.type='button';launch.textContent='？ あそびかた';
  launch.setAttribute('aria-haspopup','dialog');
  launch.addEventListener('pointerdown',e=>e.stopPropagation());
  document.querySelector('.home-brand').append(launch);
  const panel=document.createElement('dialog');panel.className='guide-book';
  panel.setAttribute('aria-label','あそびかた');
  panel.innerHTML=`<header><b>どれで あそぶ？</b><button type="button" aria-label="とじる">✕</button></header>
    <div class="guide-detail"><div></div><section><h2></h2><p aria-live="polite"></p></section></div>
    <div class="guide-do"><button>♪ もういちど</button><button>これで あそぶ →</button></div>
    <div class="guide-icons"></div>`;
  const grid=panel.querySelector('.guide-icons'),[again,play]=panel.querySelectorAll('.guide-do button');
  document.body.append(panel);
  let current;
  const tell=()=>RushStudio.say(tips[current],'ja-JP',.95,current==='romaji'?{}:{keys:['?guide'+Object.keys(tips).indexOf(current)]});
  function pick(b){
    current=b.dataset.mode;
    for(const t of grid.children)t.setAttribute('aria-pressed',String(t===b));
    panel.querySelector('.guide-detail div').replaceChildren(b.firstElementChild.cloneNode(true));
    panel.querySelector('h2').textContent=b.getAttribute('aria-label');
    panel.querySelector('p').textContent=tips[current];
    panel.scrollTop=0;tell();
  }
  for(const card of [...document.querySelectorAll('.home-grid .home-card'),document.querySelector('#shortcut-romaji')]){
    const b=document.createElement('button');
    b.dataset.mode=card.dataset.go;
    b.setAttribute('aria-label',card.querySelector('.card-name').textContent);
    b.style.setProperty('--tint',card.style.getPropertyValue('--paper'));
    b.append(card.querySelector('svg').cloneNode(true));
    b.onclick=()=>pick(b);grid.append(b);
  }
  again.onclick=tell;
  panel.querySelector('header button').onclick=()=>panel.close();
  panel.oncancel=()=>RushStudio.stop();
  panel.onclose=()=>{if(cur==='home')RushStudio.stop()};
  play.onclick=()=>{panel.close();show(current)};
  launch.onclick=()=>{
    let last=document.querySelector('.home-card.recent')?.dataset.go;
    if(!last)try{last=localStorage.getItem('asobi-last-mode-v1')}catch{}
    again.hidden=!PREF.speech;
    panel.showModal();pick([...grid.children].find(b=>b.dataset.mode===last)||grid.firstElementChild);
  };
});
