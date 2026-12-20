/* Hand-drawn vector toys. Artwork is self-contained for offline use. */
(function(){
  'use strict';
  const ink='#313655',coral='#ff625e',sun='#ffc53e',jade='#1ebcaa',blue='#438ae7',lilac='#8a6cde',pink='#f66c96',white='#fff';
  const g=(x,y,a,svg,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${svg}</g>`;
  const rect=(x,y,w,h,r,f,b=white,t=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${b}" stroke-width="${t}"/>`;
  const ball=(x,y,r,f,b='none',t=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${b}" stroke-width="${t}"/>`;
  const path=(d,f='none',b='none',w=4)=>`<path d="${d}" fill="${f}" stroke="${b}" stroke-linejoin="round" stroke-linecap="round" stroke-width="${w}"/>`;
  const line=(d,c=white,w=4)=>path(d,'none',c,w);
  const text=(x,y,n,c,size)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial, Meiryo, sans-serif" font-weight="900" font-size="${size}" fill="${c}">${n}</text>`;
  const face=(x,y,s=1)=>g(x,y,0,ball(-13,0,4,ink)+ball(13,0,4,ink)+line('M-5 5 Q0 12 5 5',ink,3)+line('M-20 7h4m32 0h4','#ff9a93',4),s);
  const sparkle=(x,y,c=white,s=1)=>g(x,y,0,path('M0-11Q2-2 10 0Q2 2 0 11Q-2 2-10 0Q-2-2 0-11',c),s);
  const star=(x,y,s=1,a=0,look=face(0,1,1.13))=>g(x,y,a,path('M-6-37Q0-49 7-37L17-21 36-17Q49-15 40-5L26 10 28 30Q29 42 17 37L0 29-18 37Q-30 42-28 29L-26 10-40-5Q-49-16-35-18L-16-21Z',sun,white,5)+line('M-33-11L-19-14M-10-20L-2-33','#fff29a',5)+look,s);
  function castle(){
    const tower=side=>g(90+side*41,52,0,rect(-15,4,30,47,6,'#fff5d7',white,3)+path('M-23 7L-3-25Q0-30 4-25L23 7Z',side<0?coral:lilac,white,4)+rect(-6,18,12,18,6,blue,'none'));
    return line('M90 5v31',white,4)+path('M91 5L115 11 91 18',coral,white,2)+tower(-1)+tower(1)+rect(57,57,66,44,7,'#fff7db')+path('M52 61L90 19 128 61Z',blue,white,5);
  }
  const app=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="1024" height="1024"><defs><linearGradient id="sky" x2=".2" y2="1"><stop stop-color="#1476c9"/><stop offset="1" stop-color="#42e3cd"/></linearGradient></defs><rect width="180" height="180" fill="url(#sky)"/>`+
    ball(8,144,35,'#b2f9ee')+ball(167,145,41,'#b2f9ee')+path('M0 155Q90 103 180 155V180H0Z','#219f9b')+
    sparkle(24,36,sun,1.1)+sparkle(150,27,white,.84)+sparkle(156,62,white,.45)+ball(44,22,3,white)+ball(134,43,3,sun)+
    g(-17,20,0,castle(),1.19)+g(0,4,0,star(90,103,1.24,-7))+sparkle(30,145,white,.6)+sparkle(153,139,sun,.88)+'</svg>';
  if(typeof module!=='undefined'&&module.exports){module.exports=app;return;}
  // The familiar outline stays the same, only the expression and gesture change.
  const moods={watch:'みまもる',think:'いっしょに かんがえる',listen:'みみを すます',idea:'ひらめいた',joy:'よろこぶ'};
  function expression(mood){
    const cheeks=line('M-22 7h5m34 0h5','#ff8d78',4);
    const eyes=(x,y)=>[-13,13].map(k=>ball(k+x,y,4.5,ink)+ball(k+x-1,y-1.4,1.4,white)).join('');
    const looks={
      watch:eyes(0,0)+line('M-5 5Q0 12 5 5',ink,3),
      think:eyes(2,-3)+line('M-4 7q4-2 8 0M-17-11l8-2',ink,3),
      listen:line('M-17 0q4 4 8 0M9 0q4 4 8 0M-4 6Q0 10 4 6',ink,3.2),
      idea:eyes(0,-2)+ball(0,7,4,ink),
      joy:line('M-18 0q5-10 10 0M8 0q5-10 10 0',ink,3.6)+path('M-8 4Q0 6 8 4C6 18-6 18-8 4',ink)+path('M-5 10Q0 7 5 10Q0 16-5 10','#ff9586')
    };
    return g(0,1,0,cheeks+looks[mood],1.1);
  }
  function friend(mood='watch',color=''){
    const scarf=/^#[0-9a-f]{6}$/i.test(color)?path('M64 75 Q85 73 97 80L91 85 94 92Q72 88 64 77Z',color,white,2)+path('M34 70Q56 78 78 69L79 79Q57 90 33 79Z',color,white,2)+ball(71,78,6,color,white,2)+line('M39 74l7 2','#ffffff99',2):'';
    const marks={
      watch:'',
      think:ball(87,28,3,white,lilac,2)+ball(98,16,5,white,lilac,2),
      listen:line('M91 25V9l13-3v15',ink,3)+ball(87,25,5,lilac,white,1.5)+ball(100,22,5,blue,white,1.5),
      idea:line('M82 21l5-12m4 18 12-7m-6 16 11 1',white,8)+line('M82 21l5-12m4 18 12-7m-6 16 11 1','#ff9828',4),
      joy:sparkle(14,23,'#fff',1.25)+sparkle(14,23,sun,.9)+sparkle(94,16,'#fff',1.3)+sparkle(94,16,pink,1)+sparkle(101,82,jade,.7)
    };
    return '<svg viewBox="0 0 112 112" aria-hidden="true"><g class="buddy-body">'+
      star(56,56,1.1,mood==='think'?12:mood==='listen'?-15:-6,expression(mood))+scarf+'</g><g class="buddy-marks">'+marks[mood]+'</g></svg>';
  }
  function react(el,mood='watch'){
    if(!el||!moods[mood])return;
    el.dataset.mood=mood;
    if(!el.querySelector('img'))el.innerHTML=friend(mood,el.closest('#scr-journey')?window.Journey?.scarf():'');
    el.setAttribute('aria-label',(el.querySelector('img')?'じぶんの絵':'ほしのこ')+'　'+moods[mood]);
    el.classList.toggle('still',!!window.PREF?.calm||matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  window.TravelArt={friend,react,star:'<svg viewBox="0 0 112 112" aria-hidden="true">'+star(56,56,1.1,-6)+'</svg>',castle:'<g transform="translate(-90 -55)">'+castle()+'</g>'};
  const cube=(x,y,a,n,c)=>g(x,y,a,rect(-26,-26,52,52,11,c)+line('M-17-15h12','#ffffff88',5)+text(0,15,n,white,34));
  const note=(x,y,s,c,a)=>g(x,y,a,line('M0 0V-33L12-30',c,6)+ball(-6,0,9,c),s);
  const key=(x,y,c,t)=>g(x,y,0,rect(-19,-19,38,38,10,c,white,3)+text(0,10,t,white,31));
  const pencil=(x,y,a,c)=>g(x,y,a,rect(-11,-46,22,64,4,c)+path('M-11 18H11L0 41Z','#ffe8be',white,3)+path('M-5 32H5L0 42Z',ink)+line('M-5-35V10','#ffffff75',4)+line('M-9-31H9',white,4));
  const book=(letter,c,accessory)=>g(89,61,-7,rect(-40,-45,80,91,12,c)+rect(-30,-38,63,74,8,'#fff9e9','none')+line('M-34-29h-10m10 20h-10m10 20h-10m10 20h-10',ink,4)+text(1,17,letter,c,50))+accessory;
  const mic=g(90,60,27,rect(-14,-10,28,64,10,lilac)+ball(0,-19,32,pink,white)+line('M-25-7h50M-18-36q7-8 17-7','#fff9',6)+face(0,-21,.81)+rect(-4,23,8,13,4,sun,'none'));
  const toyBall=(x,y,r,c)=>ball(x,y,r,c,white,3)+ball(x-r*.32,y-r*.45,r*.21,'#fff9');
  // Sheet music garden. Each lesson has its own silhouette and pitch cue.
  window.TravelArt.course=n=>'<svg aria-hidden="true" viewBox="'+(n%4*313.5+3)+' '+(Math.floor(n/4)*313.5+3)+' 307.5 307.5" style="overflow:hidden"><image width="1254" height="1254" href="./songbook-v1.webp"/></svg>';
  const icons={
    spark:line('M48 92Q90 108 132 92',ink,8)+rect(17,65,51,29,11,coral)+rect(112,65,51,29,11,blue)+ball(42,79,7,white)+path('M137 70L147 86H127Z',white)+star(90,45,.9,6),
    journey:castle()+star(90,76,.95,-7),
    kazu:cube(62,82,-7,'1',coral)+cube(116,82,5,'2',jade)+cube(91,34,8,'3',sun),
    keisan:g(86,62,-9,key(-20,-20,jade,'+')+key(22,-20,pink,'−')+key(-20,22,blue,'×')+key(22,22,lilac,'='))+star(133,86,.46,9),
    calc:g(87,59,8,rect(-37,-51,74,102,14,blue)+rect(-29,-43,58,30,6,'#c4f5ea',ink,2)+face(0,-30,.8)+Array.from({length:9},(_,i)=>rect(-29+i%3*20,-6+Math.floor(i/3)*17,16,13,4,i%3===2?sun:white,'none')).join('')),
    koro:line('M24 51Q87 137 150 44',white,20)+line('M24 51Q87 137 150 44',jade,12)+toyBall(89,57,30,coral)+face(90,57,1)+line('M35 22l11 12M54 13l6 11',sun,6),
    abc:g(80,57,-12,rect(-34,-43,68,86,10,blue)+text(0,18,'A',white,57))+g(118,79,12,rect(-26,-27,52,54,10,sun)+text(0,13,'B',ink,37)),
    hiragana:book('あ','#e65376',g(132,82,14,ball(0,0,22,coral,white,3)+path('M0-20Q1-38 19-31Q16-18 0-20',jade)+face(0,0,.72))),
    katakana:book('ア','#3279d2',g(130,72,22,path('M-21-8L-16-28-3-17 10-18 22-28 22 3C22 30-23 30-21-8Z',sun,white,3)+face(0,-1,.8)+line('M-16 4h-10m42 0h10',ink,2))),
    kanji:book('山','#177f79',pencil(134,63,24,sun)),
    oekaki:pencil(59,66,-27,coral)+pencil(87,56,2,sun)+pencil(118,65,29,jade)+g(87,86,-4,rect(-36,-17,72,37,11,lilac)+face(0,-3,.88)),
    uta:mic+note(134,49,.8,sun,18)+note(47,72,.67,jade,-12),
    piano:g(88,76,-6,rect(-58,-29,116,62,10,lilac)+Array.from({length:7},(_,i)=>rect(-51+i*15,-21,13,46,3,white,'none')).join('')+[1,2,4,5,6].map(i=>rect(-56+i*15,-21,9,26,2,ink,'none')).join(''))+note(74,32,.88,pink,9)+note(114,28,.6,blue,15),
    sampler:g(90,61,8,rect(-46,-48,92,96,14,ink)+Array.from({length:9},(_,i)=>rect(-37+i%3*26,-37+(i/3|0)*26,22,22,6,[coral,sun,jade,blue,lilac,pink,jade,pink,sun][i],'none')).join('')+line('M-32-32h5m21 26h5m21 27h5','#fffa',3)),
    quest:g(88,54,-9,rect(-15,22,30,27,7,ink)+line('M-11 35H11',white,3)+path('M-15 26C-16 8-37 11-37-14A37 37 0 0 1 37-14C37 10 17 8 15 26Z',sun,white)+face(0,-9,1.15)+line('M-25-23Q-20-33-10-35','#fff8c2',6))+line('M29 19l10 10m107-10l-9 10M26 57l13-2m101-1l13 5','#f79923',6),
    bakery:g(95,60,-4,rect(-40,-42,77,74,11,jade)+rect(-29,-33,54,22,5,'#e7fff4','none')+text(-1,-17,'¥ 120',ink,16)+rect(-50,19,100,27,8,'#148977')+line('M-15 31H15',white,5)+[-23,-1,21].map(x=>ball(x,5,6,sun)).join(''))+g(49,72,-24,rect(-28,-22,56,46,17,'#ffad4c')+line('M-12-17v10M0-17v10M12-17v10','#fff6c9',5)+face(0,3,.82))+ball(136,88,18,sun,white)+text(136,95,'¥','#784719',20),
    shop:rect(50,59,80,49,12,coral)+ball(90,44,38,'#cbfbfc',white)+toyBall(71,47,12,jade)+toyBall(92,60,14,sun)+toyBall(110,46,11,lilac)+toyBall(90,33,13,pink)+rect(57,10,66,13,6,coral)+ball(90,89,14,white)+line('M82 93l16-8',ink,6),
    collection:rect(36,91,108,14,4,blue)+[49,76,103,130].map(x=>rect(x-8,48,16,44,4,'#ffe4a8')).join('')+path('M28 49L90 12 152 49Z',lilac,white)+star(90,33,.5),
  };
  window.addEventListener('DOMContentLoaded',()=>{
    const tiles=Array.from(document.querySelectorAll('.home-grid .home-card'));
    const order=['journey','spark','mix','oekaki','ear','piano','uta','sampler','kazu','keisan','calc','bakery','koro','quest','shop','abc','hiragana','katakana','kanji','collection'];
    const colors=['#9fe6ed','#b5efce','#ffdab3','#ffd6de','#cfcbff','#d3ddff','#ffe0ef','#c6f1e6','#ffebac','#c9f0e6','#cce5ff','#ffe4aa','#ffd7c3','#ffe69d','#ffdbeb','#c7e7ff','#ffdcde','#e4defc','#c6f0e7','#ebdbff'];
    order.forEach((id,i)=>{
      const tile=tiles.find(t=>t.dataset.go===id),art=tile.querySelector('.big');
      tile.style.setProperty('--paper',colors[i]);
      tile.parentElement.appendChild(tile);
      art.setAttribute('aria-hidden','true');
      if(icons[id])art.innerHTML=`<svg viewBox="0 0 180 120">${icons[id]}</svg>`;
      art.querySelector('svg').insertAdjacentHTML('afterbegin',sparkle(22,38,white,.82)+sparkle(152,78,white,1)+ball(143,19,4,white)+ball(34,87,3,white));
    });
  });
})();
