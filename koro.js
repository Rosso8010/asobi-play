'use strict';
window.createKoro=function(){
  var stage=$('#koro-stage'),cv=$('#koro-cv'),ctx=ctxOf();
  function ctxOf(){return $('#koro-cv').getContext('2d');}
  var TOOLS=[
    {id:'ball', lbl:'ボール'},
    {id:'rail', lbl:'レール'},
    {id:'tramp',lbl:'トランポリン'},
    {id:'block', lbl:'ブロック'},
    {id:'plank', lbl:'いた'},
    {id:'rampL',  lbl:'さか↘'},
    {id:'rampR',  lbl:'さか↙'},
    {id:'beltR', lbl:'ベルト→'},
    {id:'beltL', lbl:'←ベルト'},
    {id:'fan', lbl:'ファン'},
    {id:'note',lbl:'おんぷ'},
    {id:'warp', lbl:'ワープ'},
    {id:'goal', lbl:'ゴール'},
    {id:'erase', lbl:'けす'}
  ];
  var W=0,H=0,FLOOR=0,tool='ball',parts=[],balls=[],drag=null,stars=0,started=false;

  var mode=-1; // -1=フリー, 0〜=ステージ
  var cleared=[];
  try{cleared=JSON.parse(localStorage.getItem('asobi-clear')||'[]');}catch(e){}
  if(!Array.isArray(cleared))cleared=[];
  function saveCleared(){try{localStorage.setItem('asobi-clear',JSON.stringify(cleared));}catch(e){}}
  var spawnPt=null;
  var STAGES=[
    {name:'①',hint:'さかに ボールを おとして ⭐に タッチ!',
     sp:function(){return{x:70,y:30};},build:function(){return[
      {t:'rampL',x:40,y:80,locked:true},
      {t:'star',x:Math.min(560,W-120),y:FLOOR-52,locked:true}];}},
    {name:'②',hint:'いたで はしを かけて ⭐まで!',
     sp:function(){return{x:60,y:Math.max(20,Math.round(H*0.42)-180)};},build:function(){return[
      {t:'rampL',x:16,y:Math.round(H*0.42)-116,locked:true},
      {t:'plank',x:132,y:Math.round(H*0.42),locked:true},
      {t:'plank',x:Math.round(W*0.66),y:Math.round(H*0.42),locked:true},
      {t:'star',x:Math.round(W*0.66)+80,y:Math.round(H*0.42)-52,locked:true}];}},
    {name:'③',hint:'トランポリンで たかく ジャンプして ⭐に タッチ!',
     sp:function(){return{x:Math.round(W*0.44)+26,y:30};},build:function(){return[
      {...flat(448,FLOOR-20),locked:true},
      {t:'star',x:Math.round(W*0.44),y:Math.max(80,FLOOR-330),locked:true}];}},
    {name:'④',hint:'さかと いたを つないで したの ⭐まで!',
     sp:function(){return{x:60,y:20};},build:function(){return[
      {t:'rampL',x:16,y:40,locked:true},
      {t:'rampR',x:Math.round(W*0.62),y:Math.round(H*0.34),locked:true},
      {t:'star',x:Math.round(W*0.12),y:FLOOR-52,locked:true}];}},
    {name:'⑤',hint:'ジグザグ コースを かんせいさせて ⭐まで!',
     sp:function(){return{x:40,y:Math.max(16,Math.round(H*0.22)-170)};},build:function(){return[
      {t:'rampL',x:0,y:Math.round(H*0.22)-116,locked:true},
      {t:'plank',x:116,y:Math.round(H*0.22),locked:true},
      {t:'plank',x:Math.round(W*0.35),y:Math.round(H*0.44),locked:true},
      {t:'plank',x:0,y:Math.round(H*0.66),locked:true},
      {t:'star',x:Math.round(W*0.8),y:FLOOR-52,locked:true}];}},
    {name:'⑥',hint:'たかいところから おとすほど おおきく はねるよ!',
     sp:function(){return{x:Math.max(30,Math.round(W*0.15))+26,y:24};},build:function(){return[
      {...flat(170,FLOOR-20),locked:true},
      {t:'star',x:Math.max(30,Math.round(W*0.15)),y:Math.max(50,FLOOR-430),locked:true}];}},
    {name:'⑦',hint:'かべを とびこえて むこうの ⭐へ!',
     sp:function(){return{x:60,y:30};},build:function(){return[
      {t:'block',x:Math.round(W*0.45),y:FLOOR-64,locked:true},
      {t:'block',x:Math.round(W*0.45),y:FLOOR-128,locked:true},
      {t:'block',x:Math.round(W*0.45),y:FLOOR-192,locked:true},
      {t:'star',x:Math.round(W*0.7),y:FLOOR-52,locked:true}];}},
    {name:'⑧',hint:'こんどは みぎから ひだりへ!',
     sp:function(){return{x:W-70,y:20};},build:function(){return[
      {t:'rampR',x:W-132,y:40,locked:true},
      {t:'plank',x:Math.round(W*0.55),y:Math.round(H*0.4),locked:true},
      {t:'star',x:Math.round(W*0.12),y:FLOOR-52,locked:true}];}},
    {name:'⑨',hint:'トンネルを くぐって ⭐まで!',
     sp:function(){return{x:60,y:20};},build:function(){return[
      {t:'rampL',x:16,y:FLOOR-128,locked:true},
      {t:'plank',x:Math.round(W*0.4),y:FLOOR-56,locked:true},
      {t:'plank',x:Math.round(W*0.4)+176,y:FLOOR-56,locked:true},
      {t:'star',x:Math.round(W*0.75),y:FLOOR-52,locked:true}];}},
    {name:'⑩',hint:'とおくの ⭐まで じぶんの コースを つくろう!',
     sp:function(){return{x:30,y:20};},build:function(){return[
      {t:'rampL',x:0,y:60,locked:true},
      {t:'block',x:Math.round(W*0.5),y:FLOOR-64,locked:true},
      {t:'star',x:W-90,y:FLOOR-52,locked:true}];}},
    {name:'⑪',hint:'🌀ワープに はいると どうなる?',
     sp:function(){return{x:60,y:Math.max(16,FLOOR-260)};},build:function(){return[
      {t:'rampL',x:16,y:FLOOR-128,locked:true},
      {t:'warp',x:Math.round(W*0.3),y:FLOOR-46,locked:true},
      {t:'warp',x:Math.round(W*0.72),y:70,locked:true},
      {t:'star',x:Math.round(W*0.72)-3,y:FLOOR-52,locked:true}];}},
    {name:'⑫',hint:'💨ファンの かぜに のって ⭐まで!',
     sp:function(){return{x:Math.round(W*0.45)+42,y:30};},build:function(){return[
      {t:'fan',x:Math.round(W*0.45),y:FLOOR-26,locked:true},
      {t:'star',x:Math.round(W*0.45)+16,y:Math.max(80,FLOOR-300),locked:true}];}},
    {name:'⑬',hint:'ベルトの みちを つないで ⭐まで!',
     sp:function(){return{x:60,y:Math.max(16,Math.round(H*0.5)-180)};},build:function(){return[
      {t:'rampL',x:16,y:Math.round(H*0.5)-116,locked:true},
      {t:'beltR',x:132,y:Math.round(H*0.5),locked:true},
      {t:'beltR',x:282,y:Math.round(H*0.5),locked:true},
      {t:'plank',x:Math.round(W*0.75),y:Math.round(H*0.5),locked:true},
      {t:'star',x:Math.round(W*0.75)+80,y:Math.round(H*0.5)-52,locked:true}];}},
    {name:'⑭',hint:'ぎゃくむきベルトに まけるな! (むずかしい)',
     sp:function(){return{x:40,y:20};},build:function(){return[
      {t:'beltL',x:Math.round(W*0.35),y:FLOOR-20,locked:true},
      {t:'beltL',x:Math.round(W*0.35)+150,y:FLOOR-20,locked:true},
      {t:'star',x:Math.round(W*0.85),y:FLOOR-52,locked:true}];}},
    {name:'⑮',hint:'ベルトで ボールを ファンまで はこべ! (むずかしい)',
     sp:function(){return{x:60,y:30};},build:function(){return[
      {t:'block',x:Math.round(W*0.8),y:FLOOR-64,locked:true},
      {t:'block',x:Math.round(W*0.8),y:FLOOR-128,locked:true},
      {t:'block',x:Math.round(W*0.8),y:FLOOR-192,locked:true},
      {t:'block',x:Math.round(W*0.8),y:FLOOR-256,locked:true},
      {t:'fan',x:Math.round(W*0.8)-96,y:FLOOR-26,locked:true},
      {t:'star',x:Math.round(W*0.8)-50,y:FLOOR-256-56,locked:true}];}},
    {name:'⑯',hint:'ぜんぶの わざを つかえ! グランドフィナーレ!',
     sp:function(){return{x:Math.round(W*0.08)+23,y:Math.max(16,FLOOR-220)};},build:function(){return[
      {t:'block',x:Math.round(W*0.55),y:FLOOR-64,locked:true},
      {t:'block',x:Math.round(W*0.55),y:FLOOR-128,locked:true},
      {t:'block',x:Math.round(W*0.55),y:FLOOR-192,locked:true},
      {t:'warp',x:Math.round(W*0.08),y:Math.max(40,FLOOR-320),locked:true},
      {t:'warp',x:Math.round(W*0.72),y:50,locked:true},
      {t:'star',x:Math.round(W*0.72),y:FLOOR-52,locked:true}];}},
    {name:'⑰',hint:'そらの こうさてん! うえからも したからも いけるよ',
     sp:function(){return{x:55,y:Math.max(24,FLOOR-340)};},build:function(){return[
      {t:'rampL',x:12,y:Math.max(56,FLOOR-285),locked:true},
      {t:'block',x:Math.round(W*0.48),y:FLOOR-64,locked:true},
      {t:'block',x:Math.round(W*0.48),y:FLOOR-128,locked:true},
      {t:'block',x:Math.round(W*0.48),y:FLOOR-192,locked:true},
      {t:'plank',x:Math.round(W*0.62),y:Math.max(80,FLOOR-245),locked:true},
      {t:'star',x:Math.round(W*0.84),y:Math.max(45,FLOOR-315),locked:true}];}},
    {name:'⑱',hint:'ふたつの とうを こえよう! とぶ? のぼる? ワープする?',
     sp:function(){return{x:48,y:30};},build:function(){return[
      {t:'block',x:Math.round(W*0.31),y:FLOOR-64,locked:true},
      {t:'block',x:Math.round(W*0.31),y:FLOOR-128,locked:true},
      {t:'block',x:Math.round(W*0.31),y:FLOOR-192,locked:true},
      {t:'block',x:Math.round(W*0.66),y:FLOOR-64,locked:true},
      {t:'block',x:Math.round(W*0.66),y:FLOOR-128,locked:true},
      {t:'block',x:Math.round(W*0.66),y:FLOOR-192,locked:true},
      {t:'star',x:Math.round(W*0.49),y:Math.max(52,FLOOR-300),locked:true}];}},
    {name:'⑲',hint:'ぎゃくかぜの たに! ベルトの うえ・そら・ワープ どれでいく?',
     sp:function(){return{x:W-58,y:Math.max(25,FLOOR-210)};},build:function(){return[
      {t:'rampR',x:W-132,y:Math.max(45,FLOOR-155),locked:true},
      {t:'beltR',x:Math.round(W*0.53),y:FLOOR-20,locked:true},
      {t:'beltR',x:Math.round(W*0.53)-150,y:FLOOR-20,locked:true},
      {t:'beltR',x:Math.round(W*0.53)-300,y:FLOOR-20,locked:true},
      {t:'star',x:Math.round(W*0.08),y:FLOOR-52,locked:true}];}},
    {name:'⑳',hint:'ワープの へや! いりぐちを つかっても じぶんで みちを つくってもOK',
     sp:function(){return{x:55,y:Math.max(30,FLOOR-170)};},build:function(){return[
      {t:'warp',x:Math.round(W*0.12),y:FLOOR-46,locked:true},
      {t:'warp',x:Math.round(W*0.48),y:Math.max(55,FLOOR-330),locked:true},
      {t:'block',x:Math.round(W*0.57),y:FLOOR-64,locked:true},
      {t:'block',x:Math.round(W*0.57),y:FLOOR-128,locked:true},
      {t:'block',x:Math.round(W*0.57),y:FLOOR-192,locked:true},
      {t:'star',x:Math.round(W*0.84),y:Math.max(65,FLOOR-280),locked:true}];}},
    {name:'㉑',hint:'くもの かいだん! はしでも ジャンプでも かぜでも のぼれるよ',
     sp:function(){return{x:45,y:30};},build:function(){return[
      {t:'plank',x:Math.round(W*0.08),y:FLOOR-82,locked:true},
      {t:'plank',x:Math.round(W*0.37),y:Math.max(90,FLOOR-205),locked:true},
      {t:'plank',x:Math.round(W*0.67),y:Math.max(48,FLOOR-325),locked:true},
      {t:'star',x:Math.round(W*0.82),y:Math.max(28,FLOOR-385),locked:true}];}},
    {name:'㉒',hint:'とうだいの てっぺんへ! ぐるぐるみちも いっきのぼりも できる',
     sp:function(){return{x:55,y:30};},build:function(){return[
      {t:'block',x:Math.round(W*0.7),y:FLOOR-64,locked:true},
      {t:'block',x:Math.round(W*0.7),y:FLOOR-128,locked:true},
      {t:'block',x:Math.round(W*0.7),y:FLOOR-192,locked:true},
      {t:'block',x:Math.round(W*0.7),y:FLOOR-256,locked:true},
      {t:'block',x:Math.round(W*0.7),y:FLOOR-320,locked:true},
      {t:'star',x:Math.round(W*0.7)+6,y:Math.max(20,FLOOR-382),locked:true}];}},
    {name:'㉓',hint:'そらとぶ しまを わたれ! どの しまを とおるかは じゆう',
     sp:function(){return{x:48,y:Math.max(22,FLOOR-340)};},build:function(){return[
      {t:'rampL',x:10,y:Math.max(58,FLOOR-285),locked:true},
      {t:'plank',x:Math.round(W*0.24),y:Math.max(100,FLOOR-245),locked:true},
      {t:'plank',x:Math.round(W*0.51),y:Math.max(65,FLOOR-320),locked:true},
      {t:'plank',x:Math.round(W*0.73),y:Math.max(125,FLOOR-185),locked:true},
      {t:'star',x:Math.round(W*0.86),y:FLOOR-52,locked:true}];}},
    {name:'㉔',hint:'ベルトこうじょう! ながれに のるか べつの みちを つくるか えらぼう',
     sp:function(){return{x:W-55,y:26};},build:function(){return[
      {t:'beltL',x:Math.round(W*0.66),y:Math.max(65,FLOOR-290),locked:true},
      {t:'beltR',x:Math.round(W*0.42),y:Math.max(105,FLOOR-190),locked:true},
      {t:'beltL',x:Math.round(W*0.18),y:FLOOR-20,locked:true},
      {t:'block',x:Math.round(W*0.54),y:FLOOR-64,locked:true},
      {t:'block',x:Math.round(W*0.54),y:FLOOR-128,locked:true},
      {t:'star',x:Math.round(W*0.08),y:Math.max(44,FLOOR-330),locked:true}];}},
    {name:'㉕',hint:'みっつの しま! はし・ジャンプ・ワープを すきに くみあわせよう',
     sp:function(){return{x:42,y:30};},build:function(){return[
      {t:'plank',x:Math.round(W*0.06),y:FLOOR-88,locked:true},
      {t:'plank',x:Math.round(W*0.39),y:Math.max(95,FLOOR-220),locked:true},
      {t:'plank',x:Math.round(W*0.72),y:Math.max(46,FLOOR-350),locked:true},
      {t:'star',x:Math.round(W*0.82),y:Math.max(25,FLOOR-410),locked:true}];}},
    {name:'㉖',hint:'さいごの だいめいろ! みちは ひとつじゃない。じぶんの ひっさつコースで!',
     sp:function(){return{x:50,y:Math.max(24,FLOOR-250)};},build:function(){return[
      {t:'rampL',x:8,y:Math.max(70,FLOOR-195),locked:true},
      {t:'beltL',x:Math.round(W*0.25),y:FLOOR-20,locked:true},
      {t:'block',x:Math.round(W*0.48),y:FLOOR-64,locked:true},
      {t:'block',x:Math.round(W*0.48),y:FLOOR-128,locked:true},
      {t:'block',x:Math.round(W*0.48),y:FLOOR-192,locked:true},
      {t:'fan',x:Math.round(W*0.6),y:FLOOR-26,locked:true},
      {t:'warp',x:Math.round(W*0.7),y:Math.max(55,FLOOR-315),locked:true},
      {t:'warp',x:Math.round(W*0.84),y:62,locked:true},
      {t:'star',x:Math.round(W*0.86),y:Math.max(28,FLOOR-395),locked:true}];}}
  ];
  var STAGE_TITLES=['はじめの坂','橋をかけよう','大ジャンプ','坂つなぎ','ジグザグ','空までジャンプ','壁こえ','右から左へ','トンネル','自由コース','ワープ入門','風にのろう','ベルトの道','逆ベルト','風の塔','グランド技','空の交差点','二つの塔','逆風の谷','ワープの部屋','雲の階段','灯台のぼり','空飛ぶ島','ベルト工場','三つの島','大迷路'];
  const zones=['かぜの おか','おかしの くに','あわの うみ','ほしぞら'];
  const worlds=new Image();worlds.decoding='async';worlds.onload=()=>invalidate();
  const toolsText={rail:'すすみたい むきに せんを ひこう！',ball:'すきな ところを タップして おとそう',block:'しかくい かべで とめよう',plank:'すきまに はしを かけよう',rampL:'みぎに ころがる さか',rampR:'ひだりに ころがる さか',tramp:'ゆびで せんを ひこう。ななめも できるよ！',beltR:'みぎへ はこぶよ',beltL:'ひだりへ はこぶよ',fan:'うえに かぜを おくるよ',warp:'ふたつ おくと つながるよ',goal:'かごに はいると ゴール！',erase:'けしたい パーツを タップ',note:'とおると おとが なるよ'};
  const newStart=STAGES.length;
  // Coordinates are centres. The optional sockets are suggestions, never a win condition.
  const N='note',P='warp',F='fan';
  function marker(row){
    if(!Array.isArray(row))return {...row};
    const [t,x,y]=row,d=dims(t);
    return {t,x:x-d.w/2,y:y-d.h/2};
  }
  function level(title,hint,x,y,gx,gy,fixed,plan=[]){
    STAGE_TITLES.push(title);
    STAGES.push({name:String(STAGES.length+1),hint,plan:plan.map(marker),sp:()=>({x,y}),
      build:()=>[...fixed,['star',gx,gy]].map(row=>({...marker(row),locked:true}))});
  }
  // Each hint supplies just one line or fan. Either direction works for drawing.
  const slope=(x,y,sign=1)=>spring(x-80,y-sign*40,x+80,y+sign*40);
  const flat=(x,y)=>spring(x-90,y,x+90,y);
  level('ななめに ぴょん','ころがして どっちに とぶか みよう',160,130,620,324,
    [slope(160,345),[N,380,240]]);
  level('もどりみち','みぎを たかく ひこう',800,130,340,324,
    [[N,580,240]],[slope(800,345,-1)]);
  level('おとの はし','みぎを ひくく ひこう',174,155,634,349,
    [[N,312,274],[N,524,304],['block',420,405]],[slope(174,370)]);
  level('ふたつの やま','つぎは よこに ひいて もういちど',840,130,138,251,
    [slope(840,345,-1),[N,620,240],[N,255,258]],[flat(383,345)]);
  level('たかい おやつ','まっすぐ うえへ とぼう',260,220,260,89,
    [flat(260,340),[N,260,155]]);
  level('ビスケット ばし','よこに ひいて おんぷを ならそう',700,235,700,106,
    [[N,700,170],['plank',700,474]],[flat(700,360)]);
  level('おかしの トンネル','ワープの さきで はねよう',168,68,730,94,
    [[P,168,238],[P,730,204],[N,730,151]],[flat(730,340)]);
  level('キャンディ カーブ','ワープの さきに ななめの せん',176,69,292,324,
    [[N,176,171],[P,176,287],[P,752,163],[N,532,240]],[slope(752,345,-1)]);
  level('かぜに のって','ファンの かぜで のぼるよ',468,244,468,64,
    [[F,468,391],[N,468,155]]);
  level('さんごの まど','でぐちの したに ファンを おこう',192,80,704,92,
    [[N,192,196],[P,192,354],[P,704,262],[N,704,174]],[[F,704,400]]);
  level('うみの うた','ふたつの かぜで ワープしよう',168,258,702,82,
    [[P,168,122],[P,702,260],[N,702,169],[N,168,200]],[[F,168,395],[F,702,390]]);
  level('しんかいの たび','とんだ さきの かぜを さがそう',810,130,145,67,
    [[N,590,240],[P,350,324],[P,145,262],[N,145,144]],[slope(810,345,-1),[F,145,398]]);
  level('ながれぼし','ななめと よこで ふたつの やま',120,130,825,251,
    [[N,336,240],[N,520,285],[N,730,257]],[slope(120,345),flat(577,345)]);
  level('つきの むこう','はねて ワープ。つぎは ひだりへ',160,225,270,324,
    [[N,160,154],[P,160,85],[P,730,162],[N,510,240]],[flat(160,340),slope(730,345,-1)]);
  level('ほしの はしご','かぜで ワープ。つぎは ふたつの やま',78,246,864,256,
    [[P,78,110],[P,160,150],[N,380,240],[N,740,265],['block',410,380]],[[F,78,395],slope(160,345),flat(617,345)]);
  level('にじの フィナーレ','４つの おんぷを あつめて ほしへ',120,130,835,65,
    [[N,252,254],[N,480,269],[P,580,324],[P,710,231],[N,710,166],[P,710,92],[P,835,252],[N,835,155]],
    [slope(120,345),flat(710,340),[F,835,390]]);
  // The first two books keep their original indices so clears and builds still match.
  const railStart=STAGES.length;
  function route(name,hint,budget,x,y,gx,gy,...fixed){
    level(name,hint,x,y,gx,gy,fixed);
    STAGES.at(-1).budget=budget;
  }
  route('はじめの せん','ボールから おんぷを とおって ほしへ',620,170,170,655,310,[N,410,240]);
  route('さかのぼり','みぎから ひだりへ のぼろう',720,812,365,228,115,[N,520,240],['block',530,410]);
  route('やまの てっぺん','おんぷで むきを かえよう',860,105,355,790,325,[N,444,123],['block',444,326]);
  route('かぜの ふきぬけ','おちる ちからで さいしょの おんぷへ',650,178,70,736,285,[N,178,246],[N,465,285],['plank',500,455]);
  route('ドーナツの あな','あなを でたら みぎへ',360,141,70,817,345,[N,141,180],[P,141,305],[P,552,180],[N,685,262]);
  route('チョコの たに','たにの おくで おりかえそう',905,165,104,805,110,[N,485,384],[N,670,222],['block',478,225]);
  route('まほうの スプーン','かぜで あがったら せんに のろう',410,230,286,564,165,[F,230,390],[N,230,191],[N,408,130]);
  route('ゼリーの しま','はねた あとの おんぷから ほしへ',330,140,130,845,160,slope(140,345),[N,360,240],[N,600,324]);
  route('もぐって ふわり','したの あなから でて のぼろう',430,795,68,195,105,[N,795,167],[P,795,295],[P,475,363],[N,335,234]);
  route('さんごの アーチ','３つの おんぷで アーチを つくろう',900,125,370,815,370,[N,290,220],[N,470,105],[N,650,220],['block',470,360]);
  route('うみの ひきしお','おちる みちを ２かい つかおう',510,180,50,275,400,[N,180,146],[P,180,240],[P,720,78],[N,720,272],[N,500,340]);
  route('ふたごの しお','ふたつの あなを くぐった さきは？',390,117,64,200,151,[N,117,174],[P,117,298],[P,805,78],[N,805,204],[P,805,335],[P,500,232],[N,350,191]);
  route('ながれる ほし','ななめに とんで おんぷを むすぼう',350,820,130,100,135,slope(820,345,-1),[N,600,240],[N,360,324],[N,230,230]);
  route('つきの つりばし','かぜに のって ワープ。つぎは ひだりへ',420,179,248,393,268,[F,179,395],[N,179,197],[P,179,105],[P,747,130],[N,560,202]);
  route('ほしの ジグザグ','ふたつの かどで むきを かえよう',1120,130,125,825,398,[N,362,374],[N,594,106],[N,718,261],['block',478,249]);
  route('ぎんが てつどう','かぜと ワープを つないで さいごの ほしへ',370,117,253,190,345,[F,117,398],[N,117,186],[P,117,95],[P,815,89],[N,815,187],[P,815,304],[P,485,188],[N,336,266]);
  // World coordinates, never device pixels. Drawing a curve costs its full sampled path.
  const fixedLengths=new Map();
  function allowance(i){
    if(i<0)return Infinity;
    if(i>=railStart)return STAGES[i].budget;
    if(i>=newStart)return [490,420,380,360,220,200,185,175,165,160,155,150,145,140,135,130][i-newStart];
    if(!fixedLengths.has(i)){
      const start=STAGES[i].sp(),star=STAGES[i].build().find(p=>p.t==='star');
      fixedLengths.set(i,Math.ceil((Math.hypot(start.x-star.x-26,start.y-star.y-26)+Math.max(64,250-8*i))/10)*10)
    }
    return fixedLengths.get(i);
  }
  const costs=new WeakMap();
  function cost(pts){
    if(costs.has(pts))return costs.get(pts);
    let n=0;
    for(let i=2;i<pts.length;i+=2)n+=Math.hypot(pts[i]-pts[i-2],pts[i+1]-pts[i-1]);
    costs.set(pts,n);return n;
  }
  const used=()=>parts.reduce((sum,p)=>sum+(p.t==='rail'&&!p.locked?cost(p.pts):0),0);
  const meter=document.createElement('div');
  meter.className='kr-meter';
  meter.innerHTML='<b>レール</b><span class="kr-tape" role="meter" aria-label="のこりの レール" aria-valuemin="0"><i></i></span><strong></strong>';
  stage.after(meter);
  const ruler=document.createElement('button');
  ruler.type='button';ruler.textContent='ものさし';
  try{ruler.setAttribute('aria-pressed',localStorage.getItem('asobi-koro-ruler')==='1')}catch{}
  ruler.onclick=()=>{
    const on=ruler.getAttribute('aria-pressed')!=='true';
    ruler.setAttribute('aria-pressed',on);
    try{localStorage.setItem('asobi-koro-ruler',on?'1':'0')}catch{}
    if(on)setTool('rail');
  };
  meter.append(ruler);
  let clueNote=null,showDrop=false;
  const tape=meter.querySelector('.kr-tape'),fill=tape.firstChild,amount=meter.querySelector('strong');
  const mark=document.createElement('span');mark.className='mark158';tape.append(mark);
  const meterLabel=meter.firstElementChild;
  let lastGauge='',lastLength='',coveredShape=null,nearNotes=[];
  function gauge(){
    // The previous route and all finished rails are fixed while drawing.
    const track=drag?.stroke||drag?.endRail;
    const cap=allowance(mode),rest=track?drag.available-drag.distance:cap-used();
    const remaining=Math.max(0,Math.floor(rest+.000001));
    const free=mode<0,over=rest<-.000001;
    if(track&&lastGauge===remaining&&!over)return;
    lastGauge=track?remaining:'';
    if(!track){
      nearNotes=[];coveredShape=null;
      if(meterLabel.classList.contains('railProbe163')){
        meterLabel.classList.remove('railProbe163');meterLabel.textContent='レール'
      }
    }
    mark.hidden=mode<0||!oldRun||!allowance(mode);
    if(!mark.hidden){mark.style.left=Math.max(1,Math.min(99,100*(1-oldRun.len/allowance(mode))))+'%';mark.title='まえ '+Math.round(oldRun.len)}

    meter.classList.toggle('low',!free&&rest<cap*.2);
    meter.classList.toggle('free',free);ruler.hidden=free;
    const text=free?'∞ つかいほうだい':over?'あと '+Math.ceil(-rest)+' けそう':'のこり '+remaining+' / '+cap;
    if(!track)tape.setAttribute('aria-valuemax',free?1:cap);
    if(lastLength!==text){
      amount.textContent=lastLength=text;
      tape.setAttribute('aria-valuenow',free?1:remaining);
      tape.setAttribute('aria-valuetext',text)
    }
    fill.style.transform='scaleX('+(free?1:Math.max(0,rest/cap))+')';
    launch.disabled=over;
  }
  let history=[],drafts={},ghost=null,selectedPage=0;
  // A spring is a single segment, independent of drawing direction.
  function spring(x,y,x2,y2){return {t:'tramp',x,y,x2,y2};}
  function springPoint(e){
    const {x,y}=point(e);
    return {x:Math.round(clamp(x,10,W-10)),y:Math.round(clamp(y,10,FLOOR-10))};
  }
  function nearSegment(p,x,y){
    const dx=p.x2-p.x,dy=p.y2-p.y;
    const t=clamp(((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy||1),0,1);
    return {dx:x-p.x-t*dx,dy:y-p.y-t*dy,t};
  }
  function matches(p,g,tolerance){
    if(p.t!==g.t)return false;
    const close=(x,y,a,b)=>Math.hypot(x-a,y-b)<=tolerance;
    if(p.t!=='tramp')return close(p.x,p.y,g.x,g.y);
    return (close(p.x,p.y,g.x,g.y)&&close(p.x2,p.y2,g.x2,g.y2))||
      (close(p.x,p.y,g.x2,g.y2)&&close(p.x2,p.y2,g.x,g.y));
  }
  function startSpring(e){
    const pt=springPoint(e);
    let index=-1,anchor=pt,r=Math.min(42,21/scale);
    // Either pin can be moved without disturbing the other end.
    for(let i=parts.length-1;i>=0;i--){
      const p=parts[i];
      if(p.locked||p.t!=='tramp')continue;
      for(const [x,y,x2,y2] of [[p.x,p.y,p.x2,p.y2],[p.x2,p.y2,p.x,p.y]]){
        const d=Math.hypot(pt.x-x,pt.y-y);
        if(d<r){r=d;index=i;anchor={x:x2,y:y2};}
      }
    }
    drag={pid:e.pointerId,index,before:snapshot(),pt,anchor,line:spring(anchor.x,anchor.y,pt.x,pt.y)};
    cv.setPointerCapture(e.pointerId);
  }
  function moveSpring(e){
    const pt=springPoint(e),p=drag.line;
    // The preview can snap to either orientation. Always rebuild it from
    // the actual pin, so the next move or pointerup cannot lose the start.
    p.x=drag.anchor.x;p.y=drag.anchor.y;p.x2=pt.x;p.y2=pt.y;
    if(ghost&&matches(p,ghost,Math.min(64,40/scale)))Object.assign(p,ghost);
  }
  function finishSpring(e){
    moveSpring(e);
    const {index,before,line:p,pt}=drag;drag=null;
    const end=springPoint(e);
    if(Math.hypot(end.x-pt.x,end.y-pt.y)<5||Math.hypot(p.x-p.x2,p.y-p.y2)<24){
      say('ゆびを すべらせて せんを ひこう');return;
    }
    if(index<0&&before.length>=160){say('パーツが いっぱい！ ひとつ けしてみよう');return;}
    if(index>=0){
      const old=parts[index];
      if(Math.abs(Math.sin(Math.atan2(old.y2-old.y,old.x2-old.x)-Math.atan2(p.y2-p.y,p.x2-p.x)))>.035)tilted.add(p);
    }
    if(index<0)parts.push(p);else parts[index]=p;
    commit(before,true);sfx('pop');say('はしの まるを うごかして かたむけよう');
  }
  const impacts=new WeakMap(),tilted=new WeakSet();let lastJump=null;
  function bounceSpring(b,p){
    const radius=b.r+6;
    if(b.x<Math.min(p.x,p.x2)-radius||b.x>Math.max(p.x,p.x2)+radius||
       b.y<Math.min(p.y,p.y2)-radius||b.y>Math.max(p.y,p.y2)+radius)return;
    const {dx,dy,t}=nearSegment(p,b.x,b.y);
    const d=Math.hypot(dx,dy);
    if(d>radius)return;
    const speed=Math.hypot(b.vx,b.vy);
    const nx=d>1e-6?dx/d:speed?-b.vx/speed:0,ny=d>1e-6?dy/d:speed?-b.vy/speed:-1;
    b.x+=nx*(radius-d);b.y+=ny*(radius-d);
    const vn=b.vx*nx+b.vy*ny;
    if(vn>=0)return;
    // Elastic reflection with a little lift. Grazing a spring should not launch a rocket.
    const gain=clamp(speed*1.08,Math.min(900,-vn*3.5+190),1290)/speed;
    b.vx=(b.vx-2*vn*nx)*gain;b.vy=(b.vy-2*vn*ny)*gain;
    if(b===trailBall){sample(b,'jump');noteStep(b,'spring',p)}
    b.smile=.52;
    if(tilted.has(p))lastJump={p,time:performance.now(),angle:Math.atan2(b.vy,b.vx),x:p.x+(p.x2-p.x)*t,y:p.y+(p.y2-p.y)*t};
    if(!PREF.calm)impacts.set(p,{time:performance.now(),t,nx,ny});
    sfxThrottle('boing');
  }
  function drawSpring(c,p,style=''){
    const dx=p.x2-p.x,dy=p.y2-p.y,len=Math.hypot(dx,dy);
    const hit=impacts.get(p),age=hit?(performance.now()-hit.time)/320:1;
    const flex=age<1&&!PREF.calm?Math.sin(age*3*Math.PI)*(1-age)**2*13:0;
    c.save();c.lineCap='round';c.lineJoin='round';
    c.beginPath();c.moveTo(p.x,p.y);
    if(flex)c.quadraticCurveTo(p.x+dx*hit.t-hit.nx*flex*2,p.y+dy*hit.t-hit.ny*flex*2,p.x2,p.y2);
    else c.lineTo(p.x2,p.y2);
    const dotted=style==='hint';
    if(dotted)c.setLineDash([9,12]);
    const ink=dotted?'#633490':'#a52258';
    for(const [width,color] of [[18,'#fff'],[14,ink],[9,dotted?'#e1baff':age<1?'#ffbc4f':'#ff5785'],[2,'#fff7d9']]){
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    c.setLineDash([]);
    for(const [x,y] of [[p.x,p.y],[p.x2,p.y2]]){
      for(const [r,color] of [[12,'white'],[10,ink],[7,p.locked?'#fcda88':'#ffbbcb'],[3,ink]]){
        c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=color;c.fill();
      }
    }
    // Show the reflected direction of a vertical drop while aiming.
    if((style==='preview'||dotted||style==='icon')&&len>22&&Math.abs(dx)>len*.12){
      const theta=Math.atan2(dy,dx)*2-Math.PI/2;
      c.translate(p.x+dx/2,p.y+dy/2);c.rotate(theta);
      const tip=style==='icon'?30:46;
      c.beginPath();c.moveTo(12,0);c.lineTo(tip,0);c.moveTo(tip-9,-8);c.lineTo(tip,0);c.lineTo(tip-9,8);
      c.lineWidth=9;c.strokeStyle='white';c.stroke();c.lineWidth=5;c.strokeStyle=ink;c.stroke();
    }
    c.restore();
  }
  function loadPart(p){
    if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return null;
    const {t,x,y,x2,y2}=p;
    if(t==='rail')return validStroke(p.pts)?makeRail(p.pts):null;
    // Convert previous builds once when read. Keep the original v1 save untouched.
    if(t==='hopR'||t==='hopL'){
      if(t==='hopR'&&x===492&&y===424)return spring(432,418,600,458);
      const tilt=t==='hopR'?24:-24;
      return spring(x,y+6-tilt,x+96,y+6+tilt);
    }
    if(t==='bumper'||t==='pop')return spring(x,y+6,x+(t==='pop'?52:62),y+6);
    if(t==='tramp'){
      if(x2===undefined&&y2===undefined)return spring(x,y+6,x+132,y+6);
      if(![x,y,x2,y2].every(Number.isFinite)||Math.min(x,x2)<0||Math.min(y,y2)<0||
        Math.max(x,x2)>W||Math.max(y,y2)>FLOOR||Math.hypot(x-x2,y-y2)<24)return null;
      return spring(x,y,x2,y2);
    }
    return TOOLS.some(a=>a.id===t)&&!['erase','ball'].includes(t)?{t,x,y}:null;
  }
  // Rail points use the board's 960 x 540 coordinates, independent of the screen.
  // Store only the sampled stroke. Drawing, erasing and motion share the same smoothed path.
  const railCache=new WeakMap();
  function validStroke(a){
    return Array.isArray(a)&&a.length>=4&&a.length<=1536&&a.length%2===0&&
      a.every((v,i)=>Number.isFinite(v)&&v>=0&&v<=(i%2?FLOOR:W))&&
      a.some((v,i)=>i>1&&v!==a[i%2]);
  }
  function railShape(pts){
    const saved=railCache.get(pts);
    if(saved)return saved;
    let x=pts[0],y=pts[1],length=0,left=x,right=x,top=y,bottom=y;
    const segments=[],path=new Path2D();
    path.moveTo(x,y);
    function line(a,b){
      const dx=a-x,dy=b-y,len=Math.hypot(dx,dy);
      if(len<.01)return;
      segments.push({x,y,ux:dx/len,uy:dy/len,len,start:length});
      length+=len;x=a;y=b;path.lineTo(x,y);
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    for(let i=2;i<pts.length-2;i+=2){
      const a=pts[i],b=pts[i+1];
      line((pts[i-2]+3*a)/4,(pts[i-1]+3*b)/4);
      line((3*a+pts[i+2])/4,(3*b+pts[i+3])/4);
    }
    line(pts[pts.length-2],pts[pts.length-1]);
    const shape={segments,path,length,left,right,top,bottom};
    railCache.set(pts,shape);
    return shape;
  }
  function railContact(rail,x,y,r){
    const shape=railShape(rail.pts);
    if(x<shape.left-r||x>shape.right+r||y<shape.top-r||y>shape.bottom+r)return null;
    let hit=null,best=r*r;
    for(const s of shape.segments){
      const dx=x-s.x,dy=y-s.y,along=clamp(dx*s.ux+dy*s.uy,0,s.len);
      const dist=(dx-along*s.ux)**2+(dy-along*s.uy)**2;
      // Where a loop meets itself, start with the earlier pass.
      if(dist<best||(!hit&&dist===best)){best=dist;hit={rail,at:s.start+along,dist};}
    }
    return hit;
  }
  function onRail(shape,d){
    let lo=0,hi=shape.segments.length-1;
    while(lo<hi){
      const mid=(lo+hi+1)>>1;
      if(shape.segments[mid].start<=d)lo=mid;else hi=mid-1;
    }
    const s=shape.segments[lo],t=clamp(d-s.start,0,s.len);
    return {x:s.x+s.ux*t,y:s.y+s.uy*t,ux:s.ux,uy:s.uy};
  }
  function ride(b,dt){
    if(b.rail&&!parts.includes(b.rail))b.rail=null;
    if(!b.rail){
      let hit=null;
      for(let i=parts.length-1;i>=0;i--){
        const p=parts[i];if(p.t!=='rail')continue;
        // Do not recapture at the exit until the ball has actually left this rail.
        if(p===b.exited){
          if(railContact(p,b.x,b.y,b.r+12))continue;
          b.exited=null;
        }
        const h=railContact(p,b.x,b.y,b.r+7);
        if(h&&(!hit||h.dist<hit.dist))hit=h;
      }
      if(!hit)return false;
      b.rail=hit.rail;b.at=hit.at;b.smile=.32;noteStep(b,'rail',b.rail);
      b.speed=clamp(Math.hypot(b.vx,b.vy)*.75,320,480);
      sfxThrottle('star');
    }
    const shape=railShape(b.rail.pts);
    b.at=Math.min(b.at+dt*b.speed,shape.length);
    const q=onRail(shape,b.at);
    b.x=q.x;b.y=q.y;b.vx=b.speed*q.ux;b.vy=b.speed*q.uy;
    b.spin+=b.vx*dt/b.r;
    if(b.at>=shape.length){b.exited=b.rail;b.rail=null;}
    return true;
  }
  function extendStroke(e,final=false){
    const pts=drag.stroke,{x,y}=point(e);
    const a=Math.round(clamp(x,14,W-14)),b=Math.round(clamp(y,14,FLOOR-14));
    if(drag.full)return;
    let dx=a-pts.at(-2),dy=b-pts.at(-1),len=Math.hypot(dx,dy);
    if(pts.length&&len<(final?2:5))return;
    if(pts.length>1530)pts.splice(2,pts.length-4,...pts.slice(2,-2).filter((_,i)=>i%4<2));
    if(!pts.length){pts.push(a,b);return}
    const remaining=Math.max(0,drag.available-drag.distance);
    // Limit corner cutting when iPad delivers only a few touch points.
    // Insert collinear samples while drawing. Prior saved points and lengths remain intact.
    const span=Math.min(remaining,len);
    if(span>36){
      const u=pts.at(-2),v=pts.at(-1),t=Math.min(32,span*.5);
      pts.push(u+dx*t/len,v+dy*t/len);
      if(span>64)pts.push(u+dx*(span-t)/len,v+dy*(span-t)/len)
    }
    if(len>=remaining){
      drag.full=true;
      if(remaining>.000001)pts.push(a-dx*(1-remaining/len),b-dy*(1-remaining/len));
      drag.distance+=remaining;say('レールを つかったよ。けすと もどるよ');
    }else{pts.push(a,b);drag.distance+=len;}
    railCache.delete(pts);
  }
  function finishStroke(e){
    extendStroke(e,true);
    const {stroke:pts,before,full}=drag;drag=null;gauge();
    if(full&&pts.length===2){say('レールが ないよ。けすか もどしてね');return;}
    if(railShape(pts).length<22&&!(full&&railShape(pts).length>=1)){
      const old=parts.slice().reverse().find(p=>p.t==='rail'&&railContact(p,pts[0],pts[1],Math.max(16,15/scale)));
      if(!old){say('ゆびで ながく せんを ひこう');return;}
      const flipped=[];
      for(let i=old.pts.length-2;i>=0;i-=2)flipped.push(old.pts[i],old.pts[i+1]);
      const p=makeRail(flipped);
      parts[parts.indexOf(old)]=p;
      commit(before);say('むきが かわったよ！');sfx('click');return;
    }
    if(before.length>=160){say('パーツが いっぱい！ ひとつ けしてみよう');return;}
    parts.push(makeRail(pts));commit(before,true);sfx('pop');
    say(full?'レールは ここまで！ けすと もどるよ':'せんを タップで ぎゃくむき！');
  }
  function makeRail(pts){return {t:'rail',x:pts[0],y:pts[1],pts};}
  // Finished rails are immutable. Reversing creates a new one, so undo can share points.
  function copyPart(p){return p.t==='rail'||p.t==='tramp'?p:{t:p.t,x:p.x,y:p.y};}
  function drawRail(c,pts,active=false,preview=false){
    const shape=railShape(pts);
    c.save();c.lineJoin='round';c.lineCap='round';
    if(preview)c.globalAlpha=.8;
    for(const [width,color] of [[20,'#ffffff'],[15,active?'#cf621c':'#075c79'],[11,active?'#ffa535':'#14b8a6']]){
      c.strokeStyle=color;c.lineWidth=width;c.stroke(shape.path);
    }
    c.fillStyle='#fff';c.strokeStyle=active?'#cc5909':'#075c79';c.lineWidth=3;
    c.beginPath();c.arc(pts[0],pts[1],7,0,2*Math.PI);c.fill();c.stroke();
    if(shape.length>0){
      const n=Math.max(1,Math.floor(shape.length/68));
      for(let i=1;i<=n;i++){
        const end=i===n,p=onRail(shape,shape.length*i/n);
        c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.uy,p.ux));
        c.beginPath();
        if(end){
          c.moveTo(7,0);c.lineTo(-10,-11);c.lineTo(-7,0);c.lineTo(-10,11);c.closePath();
          c.lineWidth=7;c.strokeStyle='white';c.stroke();c.strokeStyle=active?'#cc5909':'#075c79';c.lineWidth=3;c.stroke();
          c.fillStyle='#ffda53';c.fill();
        }else{
          c.moveTo(-4,-4);c.lineTo(2,0);c.lineTo(-4,4);c.strokeStyle='white';c.lineWidth=3;c.stroke();
        }
        c.restore();
      }
    }
    c.restore();
  }
  const courseKey='asobi-koro-build-v2';
  const themes=['#139276','#ba4c59','#147ca0','#6249af'];
  const zone=()=>mode<0?0:mode<newStart?Math.floor(mode/7):Math.floor(((mode-newStart)%16)/4);
  const hasLevel=()=>mode>=newStart;
  const current=()=>STAGES[mode];
  const sys=$('#kr-brief'), hintBtn=$('#kr-hint'), undoBtn=$('#kr-undo'), launch=$('#kr-start');
  function saveBuild(){
    if(!started)return;
    drafts[mode]=snapshot();
    try{localStorage.setItem(courseKey,JSON.stringify({mode,drafts}));}catch(_){say('いまは この がめんだけで あそべます');}
  }
  function readBuild(){
    try{
      const v=JSON.parse(localStorage.getItem(courseKey)||localStorage.getItem('asobi-koro-build-v1')||'{}');
      if(v.drafts)for(const [key,list] of Object.entries(v.drafts)){
        if(!Number.isInteger(+key)||+key< -1||+key>=STAGES.length||!Array.isArray(list))continue;
        drafts[+key]=list.map(loadPart).filter(Boolean).slice(0,160);
      }
      if(Number.isInteger(v.mode)&&v.mode>=-1&&v.mode<STAGES.length)return v.mode;
    }catch(_){}
    return 0;
  }
  function snapshot(){return parts.filter(p=>!p.locked).map(copyPart);}
  function restore(arr){parts=parts.filter(p=>p.locked).concat(arr);balls=[];ghost=null;}
  function commit(before,keepBalls=false){
    if(JSON.stringify(before)===JSON.stringify(snapshot()))return;
    if(mode>=0&&!keepBalls)balls=[];
    history.push(before);if(history.length>40)history.shift();undoBtn.disabled=false;
    ghost=null;saveBuild();brief();
  }
  function cancelDrag(){if(drag?.endRail||drag?.stroke||drag?.line){drag=null;gauge();invalidate();return;}if(drag){const active=balls;restore(drag.before);drag=null;balls=active;}}
  undoBtn.onclick=()=>{if(replay)compare.click();cancelDrag();if(history.length){restore(history.pop());saveBuild();brief();sfx('click');}undoBtn.disabled=!history.length;};
  function say(str){if(sys.textContent!==str)sys.textContent=str;}
  function notes(){return parts.filter(p=>p.t===N&&p.locked);}
  function brief(){
    gauge();
    const total=notes().length;
    const score=total?'♪ '+notes().filter(p=>balls[0]?.notes.has(p)).length+'/'+total+'　':'';
    const guide=mode<0?toolsText[tool]:tool==='ball'||(tool==='rail'&&mode>=railStart)?current().hint:toolsText[tool];
    say(launch.disabled?'まえの レールが ながいよ。けして みじかく しよう':score+guide);
  }
  function hint(){
    if(mode>=railStart&&clueNote&&(mode!==52||showDrop)){
      clueNote=null;showDrop=false;brief();return;
    }
    if(mode>=railStart&&trailBall){
      const missed=notes().find(p=>!trailBall.notes.has(p));
      if(missed){
        showDrop=clueNote===missed&&!showDrop;
        clueNote=missed;
        const tip=showDrop?current().hint:'この おんぷに とどくかな？';
        say(tip);RushStudio.say(tip);return;
      }
    }
    if(tool==='rail'&&mode>=0&&allowance(mode)-used()<1){
      const msg='レールが ないよ。せんを けすと また ひけるよ';say(msg);RushStudio.say(msg);return;
    }
    if(mode>=railStart){
      showDrop=!!clueNote&&mode===52;clueNote=notes()[0];
      const tip=showDrop?'おんぷの うえから おちて みよう':current().hint;
      say(tip);RushStudio.say(tip);return;
    }
    if(tool==='rail'){
      if(mode<0)ModeCoach.tip('roll',0,say);
      else{const clue='レールを けすと、そのぶん また ひけるよ';say(clue);RushStudio.say(clue)}
      return;
    }
    if(!hasLevel()){
      if(tool==='tramp'){ModeCoach.tip('roll',1,say);return;}
      if(mode<0)ModeCoach.tip('roll',parts.length?3:2,say);
      else ModeCoach.tip('slope',mode,say);
      return;
    }
    const missing=current().plan.find(t=>!parts.some(p=>matches(p,t,5)));
    if(!missing){ghost=null;setTool('ball');ModeCoach.tip('roll',4,say);return;}
    ghost=missing;setTool(ghost.t);
    if(ghost.t==='tramp'){ModeCoach.tip('roll',5,say);return;}
    ModeCoach.tip('roll',6);
    say('てんせんを タップして '+TOOLS.find(t=>t.id===ghost.t).lbl+' を おこう');
  }
  hintBtn.onclick=hint;
  const map=document.createElement('dialog'),krMapBtn=$('#kr-map-btn');
  map.addEventListener('close',()=>{if(!map.open)map.replaceChildren()});
  map.className='koro-book';map.setAttribute('aria-label','コースえらび');
  document.body.appendChild(map);
  function clearedStageCount(){return STAGES.filter((_,i)=>cleared[i]).length;}
  function littleCourse(i){
    const stage=STAGES[i],s=stage.sp();
    const drawing=stage.build().map(p=>{
      const {w,h}=dims(p.t);
      if(p.t==='star')return '<circle fill="#f4ad23" stroke="#99611f" stroke-width="12" cx="'+(p.x+26)+'" cy="'+(p.y+26)+'" r="44"/>';
      if(p.t==='tramp')return '<path stroke="#ad4a77" stroke-width="25" d="M'+p.x+' '+p.y+'L'+p.x2+' '+p.y2+'"/>';
      if(p.t==='rail')return '<polyline fill="none" stroke="#178f87" stroke-width="22" points="'+p.pts.join(' ')+'"/>';
      const path=p.t==='rampL'?'M0 0L116 116H0Z':p.t==='rampR'?'M116 0V116H0Z':p.t==='fan'?'M42 -110L-16 -38H20V20H64V-38H100Z':'M0 0H'+w+'V'+Math.max(h,32)+'H0Z';
      return '<path fill="'+(p.t==='fan'?'#449bec':'#318a80')+'" transform="translate('+p.x+' '+p.y+')" d="'+path+'"/>';
    }).join('');
    return '<svg aria-hidden="true" class="preview-course" viewBox="-15 -20 990 585"><rect x="0" y="510" width="960" height="26" fill="#94ccb0"/>'+drawing+'<circle fill="#ee4f46" cx="'+s.x+'" cy="'+s.y+'" r="40"/></svg>'
  }
  function showBook(page){
    const tile=i=>'<button data-kr-mode="'+i+'" class="'+(cleared[i]?'won ':'')+(mode===i?'here':'')+'"><b>'+(i+1)+'</b>'+littleCourse(i)+'<span>'+STAGE_TITLES[i]+'<small>レール '+allowance(i)+'</small></span>'+(cleared[i]?'<i>⚑</i>':'')+'</button>';
    const group=(z,from,to)=>'<section style="--zone:'+themes[z]+'"><h3 class="world'+z+'"><span>'+zones[z]+'</span></h3><div>'+STAGES.slice(from,to).map((_,i)=>tile(i+from)).join('')+'</div></section>';
    map.innerHTML='<header><strong>コロコロ　⚑ '+clearedStageCount()+' / '+STAGES.length+'</strong>'+(mode<0&&!clearedStageCount()?'<button data-kr-mode="0">🔴 １から</button><button data-kr-mode="42">〰️ レール 43から</button>':'')+'<button data-close>とじる</button></header>'+
      '<nav><button data-kr-mode="-1">じゆう ∞</button>'+['1 〜 26','27 〜 42','レール 43 〜 '+STAGES.length].map((s,j)=>'<button data-book="'+j+'" aria-pressed="'+(page===j)+'">'+s+'</button>').join('')+'</nav>'+
      '<main>'+zones.map((_,z)=>{const first=(page===2?railStart:newStart)+4*z;return page?group(z,first,first+4):group(z,z*7,Math.min(z*7+7,newStart))}).join('')+'</main>';
    if(!map.open)map.showModal();map.scrollTop=0;
  }
  krMapBtn.onclick=()=>{cancelDrag();showBook(mode>=railStart?2:hasLevel()?1:0);};
  map.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-book'))return showBook(+b.dataset.book);
    map.close();
    if(b.hasAttribute('data-kr-mode'))loadStage(+b.dataset.krMode);
  };
  function updateChips(){
    $('#kr-fresh').classList.toggle('hidden',mode>=0);
    krMapBtn.textContent='コース '+(mode<0?'えらび':String(mode+1))+' ▾';
    $('#kr-stars').textContent='⚑ '+clearedStageCount()+'/'+STAGES.length;
    $('#kr-label').textContent=mode<0?'じゆうに つくる':(mode+1)+'　'+STAGE_TITLES[mode];
    $('#scr-koro').style.setProperty('--biome',themes[zone()]);
  }
  // Read-only observation of the newest launch. The record never steers a ball.
  let notebook=null,log=null;
  function noteStep(b,key,part,from){
    if(b===trailBall&&log)log.add(key,b,part,from)
  }
  function sample(b,event){
    const tail=trace.at(-1);
    if(!event&&tail&&(b.x-tail.x)**2+(b.y-tail.y)**2<=64)return;
    if(trace.length===1200)RollBook.thin(trace);
    trace.push({x:b.x,y:b.y,jump:event==='jump',warp:event==='warp',n:++log.n});
    findFork();if(trace.length===3)trailButton.hidden=false
  }
  let trailBall=null,trace=[],previousTrace=[],showTrace=false;
  const trailButton=document.createElement('button');trailButton.id='kr-trace';trailButton.textContent='さっきの みち';
  launch.before(trailButton);
  function toggleTrace(on){showTrace=on;trailButton.setAttribute('aria-pressed',String(on));trailButton.textContent=on?'みちを かくす':'さっきの みち';}
  trailButton.hidden=true;
  trailButton.onclick=()=>{toggleTrace(!showTrace);if(showTrace)say('むらさきの みちと くらべよう')};
  // Compare only the first fork. Playback reads path samples and never changes the simulation.
  const compare=document.createElement('button');
  compare.id='kr-compare';compare.hidden=true;compare.textContent='▶ くらべる';
  meter.append(compare);
  const lens166=document.createElement('div');lens166.id='fork166';stage.append(lens166);lens166.hidden=true;
  const speed166=Playroom.btn(lens166,'½ ゆっくり',()=>{
    if(!replay)return;
    replay.slow=!replay.slow;
    speed166.textContent=replay.slow?'▶ ふつう':'½ ゆっくり';
    if(replay.pause)pause.click()
  });
  Playroom.btn(lens166,'◎ わかれめ',()=>{
    if(!replay)return;
    replay.time=(fork-replay.from)/12;replay.pause=true;replay.shown=-1;
    pause.textContent='▶ つづき';invalidate()
  });
  let spot166=null;
  Playroom.btn(lens166,'✎ ここを なおす',()=>{
    spot166=trace[fork];compare.click();balls=[];setTool('rail');toggleTrace(true);invalidate();
    say('◎ から ちがう みちを ひこう')
  });
  cv.addEventListener('pointerdown',()=>{spot166=null});
  let replay=null,fork=-1,lastLayout=[],changedPart=null;
  let oldRun=null,activeRun=null;
  function savePair(run){
    if(mode<0||!run)return true;
    // A bounded, optional ghost route. Never trade a saved layout for its replay.
    const key='asobi-rail-pair-v1-'+mode,base={parts:run.parts,len:run.len,goal:run.goal};
    if(run.trace?.length>2){
      const trail=run.trace.slice(0,1200).map(p=>[Math.round(p.x),Math.round(p.y),p.warp?2:p.jump?1:0,p.n]);
      try{localStorage.setItem(key,JSON.stringify({...base,trail}));return true}catch{}
    }
    try{localStorage.setItem(key,JSON.stringify(base));return true}
    catch{say('ほぞん できなかったよ。このまま あそぼう');return false}
  }
  function readPair(){
    if(mode<0)return;
    try{
      const r=JSON.parse(localStorage.getItem('asobi-rail-pair-v1-'+mode));
      if(!r||!Array.isArray(r.parts)||r.parts.length>160||!Number.isFinite(r.len)||r.len<0||!r.parts.every(loadPart))return;
      oldRun={parts:r.parts.map(loadPart),len:r.len,goal:!!r.goal,trace:[]};
      if(Array.isArray(r.trail)&&r.trail.length>2&&r.trail.length<=1200&&r.trail.every(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<10000&&Math.abs(p[1])<10000)){
        previousTrace=oldRun.trace=r.trail.map(([x,y,jump,n],i)=>({x,y,jump:jump===1,warp:jump===2,n:Number.isSafeInteger(n)?n:i+1}));
        trailButton.hidden=false;
      }
      swap.hidden=JSON.stringify(oldRun.parts)===JSON.stringify(snapshot());
      swap.textContent='⇄ '+Math.round(r.len)+' の みち'
    }catch{}
  }
  const swap=Playroom.btn(meter,'⇄ まえの コース',()=>{
    if(!oldRun||drag)return;
    if(replay)compare.click();
    const before=snapshot(),other=oldRun;
    oldRun=activeRun&&JSON.stringify(activeRun.parts)===JSON.stringify(before)?activeRun:{parts:before,len:used(),trace:[],goal:false};
    if(!savePair(oldRun)){oldRun=other;return}
    activeRun=other;restore(other.parts.map(copyPart));commit(before);trace=other.trace;log=null;trailBall=null;notebook.reset();
    previousTrace=oldRun.trace;lastLayout=[];balls=[];toggleTrace(true);resetReplay();
    swap.textContent='⇄ '+Math.round(oldRun.len)+' の みち';brief();invalidate();sfx('drop')
  });
  swap.id='kr-swap157';swap.hidden=true;
  const pause=Playroom.btn(meter,'Ⅱ とめる',()=>{
    if(!replay)return;
    if(replay.time*12>=replay.to-replay.from){replay.time=0;replay.pause=false}
    else replay.pause=!replay.pause;
    pause.textContent=replay.pause?'▶ つづき':'Ⅱ とめる';invalidate()
  });
  pause.id='kr-pause157';pause.hidden=true;
  function resetReplay(){
    pause.hidden=true;lens166.hidden=true;spot166=null;replay=null;fork=-1;compare.hidden=true;compare.textContent='▶ くらべる';
  }
  function findFork(){
    if(fork>=0||!previousTrace.length)return;
    const i=trace.length-1,a=trace[i],b=previousTrace[Math.min(i,previousTrace.length-1)];
    if(i>=1&&(a.n===b.n||i>=previousTrace.length)&&Math.hypot(a.x-b.x,a.y-b.y)>24){fork=i;compare.hidden=false}
  }
  compare.onclick=()=>{
    if(replay){replay=null;lens166.hidden=true;pause.hidden=true;swap.hidden=!oldRun;compare.textContent='▶ くらべる';brief();return}
    if(fork<0)return;
    cancelDrag();
    lens166.hidden=false;speed166.hidden=!!PREF.calm;speed166.textContent='½ ゆっくり';pause.hidden=!!PREF.calm;pause.textContent='Ⅱ とめる';swap.hidden=true;
    replay={from:Math.max(0,fork-14),to:Math.min(Math.max(trace.length,previousTrace.length)-1,fork+24),time:0};
    compare.textContent='もどる';say(changedPart?'オレンジは かえた ところ。むらさきは まえ、みどりは いま':'むらさきの てんせんは まえ。みどりは いま');
  };
  function compareDraw(){
    const {from,to,time}=replay;
    const at=PREF.calm?fork:Math.min(to,from+Math.floor(time*12));
    ctx.save();ctx.fillStyle='#fffdf4ba';ctx.fillRect(0,0,W,H);
    if(changedPart){
      const p=changedPart;
      ctx.save();ctx.strokeStyle='#ea6a11';ctx.lineCap='round';ctx.lineWidth=8;
      if(p.pts||p.x2!=null){
        const pts=p.pts||[p.x,p.y,p.x2,p.y2];
        ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.stroke();
      }else{const size=dims(p.t);rr(ctx,p.x-6,p.y-6,size.w+12,size.h+12,12);ctx.stroke()}
      ctx.restore();
    }
    for(const [samples,col,dash] of [[previousTrace,'#783bba',[10,8]],[trace,'#007964',[]]]){
      const last=Math.min(at,samples.length-1),p=samples[last],q=samples[Math.min(fork,samples.length-1)];
      ctx.strokeStyle=col;ctx.lineWidth=6;ctx.lineCap='round';ctx.setLineDash(dash);ctx.beginPath();
      for(let j=from;j<=last;j++){
        const cur=samples[j],prev=samples[j-1];
        if(j===from||cur.warp||Math.hypot(cur.x-prev.x,cur.y-prev.y)>70)ctx.moveTo(cur.x,cur.y);
        else ctx.lineTo(cur.x,cur.y)
      }
      ctx.stroke();ctx.setLineDash([]);ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(q.x,q.y,27,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(p.x,p.y,14,0,Math.PI*2);ctx.fill();ctx.strokeStyle='white';ctx.stroke();
    }
    ctx.restore();
  }
  const albumButton=document.createElement('button'),album=document.createElement('dialog'),slotKey='asobi-rail-album-v1-';
  albumButton.id='kr-album';albumButton.textContent='▤ さくひん';albumButton.className='actbtn';krMapBtn.after(albumButton);
  album.className='railAlbum';document.body.append(album);
  const replayCard=document.createElement('canvas');replayCard.width=replayCard.height=1;
  replayCard.className='winningTrack';replayCard.setAttribute('aria-label','ボールが とおった みち');
  $('#kr-ovl-txt').before(replayCard);
  function mini(c,layout,line=[]){
    c.width=960;c.height=540;const g=c.getContext('2d');
    const sky=g.createLinearGradient(0,0,0,540);sky.addColorStop(0,'#9be3ff');sky.addColorStop(1,'#fffcda');g.fillStyle=sky;g.fillRect(0,0,960,540);
    g.fillStyle='#65bba0';g.fillRect(0,524,960,16);g.lineCap='round';g.lineJoin='round';
    for(const p of layout){
      g.lineWidth=14;g.strokeStyle=p.t==='rail'?'#167b91':'#e64886';g.fillStyle=p.t==='star'?'#ffb200':p.t==='fan'?'#68a2e7':'#079787';
      g.beginPath();
      if(p.pts){for(let i=0;i<p.pts.length;i+=2)g.lineTo(p.pts[i],p.pts[i+1]);g.stroke()}
      else if(p.t==='tramp'){g.moveTo(p.x,p.y);g.lineTo(p.x2,p.y2);g.stroke()}
      else if(p.t==='star'){g.font='bold 91px sans-serif';g.fillText('★',p.x-20,p.y+57)}
      else if(p.t.startsWith('ramp')){g.moveTo(p.x,p.y+116);g.lineTo(p.x+116,p.y+116);g.lineTo(p.x+(p.t==='rampR'?116:0),p.y);g.fill()}
      else {const d=dims(p.t);g.fillRect(p.x,p.y,d.w,d.h)}
    }
    g.beginPath();let prev;
    for(const p of line){if(!prev||p.warp||Math.hypot(p.x-prev.x,p.y-prev.y)>70)g.moveTo(p.x,p.y);else g.lineTo(p.x,p.y);prev=p}
    g.lineWidth=17;g.strokeStyle='white';g.stroke();g.strokeStyle='#e1503d';g.lineWidth=10;g.setLineDash([12,19]);g.stroke();
    face(g,line[0]?.x??68,line[0]?.y??38,31)
  }
  albumButton.onclick=()=>{
    cancelDrag();album.innerHTML='<h2>わたしの コース</h2><section></section><button>とじる</button>';
    album.querySelector('button').onclick=()=>album.close();
    for(let i=0;i<3;i++){
      const slot=document.createElement('article'),key=slotKey+i;album.querySelector('section').append(slot);
      let data=null,stored=false;
      try{const raw=localStorage.getItem(key);stored=raw!==null;if(stored){let arr=JSON.parse(raw);if(Array.isArray(arr)&&arr.length<=160&&arr.every(loadPart))data=arr.map(loadPart)}}catch{stored=true}
      slot.innerHTML='<b>コース '+(i+1)+'</b><canvas></canvas><button>ここに ほぞん</button><button>ひらく</button>';
      const [write,open]=slot.querySelectorAll('button');mini(slot.querySelector('canvas'),data||[]);
      open.disabled=!data;open.onclick=()=>{if(!data||mode!==-1)return;const prev=snapshot();restore(data);commit(prev);setTool('ball');album.close();say('ひらいたよ。↶ もどす で まえの コースへ')};
      write.onclick=()=>{
        if(mode!==-1||stored&&!confirm('この コースに かきかえる？'))return;
        try{localStorage.setItem(key,JSON.stringify(snapshot()));album.close();say('コース '+(i+1)+' を ほぞんしたよ！');sfx('star')}catch{write.textContent='ほぞん できなかったよ'}
      };
    }
    album.showModal()
  };
  let launched=0,lastImpact=0,impact=null;
  function loadStage(m){
    launched=0;impact=null;albumButton.hidden=m>=0;
    oldRun=activeRun=null;swap.hidden=true;resetReplay();lastLayout=[];changedPart=null;clueNote=null;showDrop=false;
    trace=[];previousTrace=[];trailBall=null;log=null;notebook.reset();toggleTrace(false);trailButton.hidden=true;
    RushStudio.stop();
    cancelDrag();mode=m;balls=[];history=[];ghost=null;acc=0;undoBtn.disabled=true;
    parts=m<0?[]:current().build();spawnPt=m<0?{x:68,y:38}:current().sp();
    if(drafts[m])restore(drafts[m].map(p=>({...p})));
    else if(m<0)starter();
    if(m>=0)readPair();
    updateChips();setTool(m>=railStart?'rail':'ball');setPage(hasLevel()?1:0);saveBuild();
  }
  function dims(t){
    if(t===N)return {w:44,h:44};
    if(t==='block')return{w:64,h:64};
    if(t==='plank')return{w:176,h:22};
    if(t==='beltR'||t==='beltL')return{w:150,h:20};
    if(t==='fan')  return{w:84,h:26};
    if(t==='warp') return{w:46,h:46};
    if(t==='goal') return{w:82,h:58};
    if(t==='star') return{w:52,h:52};
    return{w:116,h:116}; // ramps
  }
  let scale=1,ox=0,oy=0,back=null;
  function resize(){
    if(!$('#scr-koro').classList.contains('active'))return;
    // Prepare chips and tools before reading dimensions. Their size changes the stage.
    if(!started){
      worlds.src='./koro-worlds.webp';
      notebook=RollBook.mount({meter,why,read:()=>log,face,dims,invalidate});
      W=960;H=540;FLOOR=H-12;started=true;loadStage(readBuild());
    }
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    const d=Math.min(window.devicePixelRatio||1,2);
    if(started&&cv.width===Math.round(w*d)&&cv.height===Math.round(h*d)&&back)return;
    scale=Math.min(w/W,h/H);ox=(w-scale*W)/2;oy=(h-scale*H)/2;
    cv.width=Math.round(w*d);cv.height=Math.round(h*d);
    ctx.setTransform(scale*d,0,0,scale*d,ox*d,oy*d);
    back=null;invalidate();
  }
  new ResizeObserver(resize).observe(stage);
  function point(e){const rect=cv.getBoundingClientRect();return{x:(e.clientX-rect.left-ox)/scale,y:(e.clientY-rect.top-oy)/scale};}
  function screenPoint(x,y){const r=cv.getBoundingClientRect();return [r.left+ox+x*scale,r.top+oy+y*scale];}
  function starter(){
    parts=[{t:'rampL',x:24,y:96},{t:'plank',x:140,y:212},{t:'rampL',x:314,y:212},
      marker([N,225,185]),spring(432,418,600,458),marker([N,660,334]),{t:'goal',x:792,y:FLOOR-58}];
  }
  const tl=$('#kr-tools'),toolBtns={},sets=[['block','plank','rampL','rampR'],['beltR','beltL',N,'warp','goal']];
  function setPage(n){
    selectedPage=n;
    for(const t of TOOLS){
      toolBtns[t.id].hidden=!['ball','rail','tramp','fan','erase'].includes(t.id)&&(!sets[n].includes(t.id)||(mode>=0&&t.id==='goal'));
    }
    document.querySelectorAll('#kr-pages button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
    Feel.rewind(tl,true);
  }
  function setTool(id){
    invalidate();if(replay)compare.click();
    if(drag)cancelDrag();
    tool=id;tl.classList.toggle('starter167',mode===0&&id==='ball');
    if(ghost&&ghost.t!==id)ghost=null;
    const group=sets.findIndex(s=>s.includes(id));if(group!==-1&&group!==selectedPage)setPage(group);
    TOOLS.forEach(t=>{const b=toolBtns[t.id];b.classList.toggle('sel',t.id===id);b.setAttribute('aria-pressed',t.id===id);});
    brief();
  }
  for(const t of TOOLS){
    const b=document.createElement('button');
    b.className='tbtn';b.dataset.part=t.id;
    b.innerHTML='<canvas width="112" height="70" aria-hidden="true"></canvas><span>'+t.lbl+'</span>';
    b.onclick=()=>{sfx('click');setTool(t.id);};
    ToolIcon(b.firstChild,t.id);
    toolBtns[t.id]=b;tl.appendChild(b);
  }
  document.querySelectorAll('#kr-pages button').forEach((b,i)=>b.onclick=()=>{setTool('ball');setPage(i);});
  const win=$('#kr-ovl');
  $('#kr-next').onclick=()=>{dismiss();loadStage(mode<STAGES.length-1?mode+1:-1);};
  const why=document.createElement('div'),remix=document.createElement('button');
  why.id='kr-why';why.setAttribute('role','status');$('#kr-ovl-txt').after(why);
  remix.id='kr-remix';remix.textContent='↝ べつの みち';$('#kr-stay').before(remix);
  function dismiss(){
    win.classList.add('hidden');replayCard.width=replayCard.height=1;invalidate()
  }
  $('#kr-stay').onclick=dismiss;
  remix.onclick=()=>{
    if(activeRun&&used()>0&&!savePair(activeRun))return;
    dismiss();setTool('rail');sfx('pop');toggleTrace(true);say('さっきと ちがう みちを ひこう！');
    if(trace.length){previousTrace=trace;trace=[]}
    if(activeRun&&used()>0){
      oldRun=activeRun;swap.hidden=false;swap.textContent='⇄ '+Math.round(oldRun.len)+' の みち';
      const before=snapshot();restore(before.filter(p=>p.t!=='rail'));commit(before);say('みじかい せんでも とどくかな？')
    }
  };
  album.addEventListener('close',()=>album.replaceChildren());
  $('#kr-reset').onclick=()=>{if(replay)compare.click();balls=[];brief();sfx('pop');};
  function resetLayout(original){
    if(replay)compare.click();
    cancelDrag();
    if(!confirm(original?'はじめの かたちに もどす？':'じぶんで おいた パーツを ぜんぶ けす？'))return;
    const prev=snapshot();restore([]);
    if(original&&mode<0)starter();
    commit(prev);say('もどす で もとに もどせるよ');
  }
  $('#kr-fresh').onclick=()=>resetLayout(true);
  $('#kr-clear').onclick=()=>resetLayout(false);
  launch.onclick=()=>{cancelDrag();setTool('ball');spawnBall(spawnPt.x,spawnPt.y);};
  function spawnBall(x,y){
    if(launch.disabled){say('レールを へらしてね');return;}
    resetReplay();
    launched=performance.now();impact=null;
    if(mode>=0)balls=[];
    balls.push({x:clamp(x,14,W-14),y:clamp(y,16,FLOOR-16),vx:0,vy:0,r:14,spin:0,warpCd:0,notes:new Set(),trail:[],smile:0});
    if(mode>=0&&activeRun?.trace.length>2&&(!oldRun?.goal||activeRun.goal)){oldRun=activeRun;savePair(oldRun)}
    swap.hidden=!oldRun||mode<0;
    if(oldRun)swap.textContent='⇄ '+Math.round(oldRun.len)+' の みち';
    const layout=parts.filter(p=>!p.locked).map(({t,x,y,x2,y2,pts})=>({t,x,y,x2,y2,pts:pts?.slice()}));
    if(trace.length>2){
      previousTrace=trace;
      const diff=(a,b)=>a.filter(p=>!b.some(v=>JSON.stringify(v)===JSON.stringify(p)));
      const added=diff(layout,lastLayout),gone=diff(lastLayout,layout);
      changedPart=added.length<=1&&gone.length<=1?(added[0]||gone[0]):null;
    }
    lastLayout=layout;
    clueNote=null;showDrop=false;trailBall=balls.at(-1);trace=[];activeRun=mode>=0?{parts:snapshot(),len:used(),trace,goal:false}:null;toggleTrace(previousTrace.length>2);trailButton.hidden=!previousTrace.length;
    log=notebook.start(trailBall,trace,parts);
    if(balls.length>8)balls.shift();brief();sfx('pop');
  }
  function hitPart(x,y){
    for(let i=parts.length-1;i>=0;i--){
      if(parts[i].t==='tramp'){
        if(tool==='erase'&&!parts[i].locked){
          const {dx,dy}=nearSegment(parts[i],x,y);
          if(Math.hypot(dx,dy)<=Math.max(16,17/scale))return i;
        }
        continue;
      }
      if(parts[i].t==='rail'){
        if(tool==='erase'&&railContact(parts[i],x,y,Math.max(15,16/scale)))return i;
        continue;
      }
      const p=parts[i],d=dims(p.t),pad=Math.max(5,18/scale-d.h/2);
      if(!p.locked&&x>=p.x-6&&x<=p.x+d.w+6&&y>=p.y-pad&&y<=p.y+d.h+pad)return i;
    }
    return -1;
  }
  const snap=v=>Math.round(v/8)*8;
  function place(p,x,y){
    const d=dims(p.t);
    p.x=snap(x);p.y=snap(y);
    if(['block','plank','beltL','beltR','rampL','rampR'].includes(p.t)){
      for(const o of parts){
        if(o===p||!['block','plank','beltL','beltR','rampL','rampR'].includes(o.t))continue;
        const od=dims(o.t);
        const left=Math.abs(p.x+d.w-o.x)<18,right=Math.abs(p.x-o.x-od.w)<18;
        if(!left&&!right)continue;
        const target=o.y+(right&&o.t==='rampL'||left&&o.t==='rampR'?od.h:0)-(right&&p.t==='rampR'||left&&p.t==='rampL'?d.h:0);
        if(Math.abs(p.y-target)<18){p.x=right?o.x+od.w:o.x-d.w;p.y=target;break;}
      }
    }
    const socket=hasLevel()&&current().plan.find(t=>p.t===t.t&&Math.hypot(p.x-t.x,p.y-t.y)<(ghost===t?55:26));
    if(socket){p.x=socket.x;p.y=socket.y;}
    p.x=clamp(p.x,0,W-d.w);p.y=clamp(p.y,0,FLOOR-d.h);
  }
  // Only replace the tail on release. Saved courses, cancellation and undo keep immutable rails.
  function adjustTip(e){
    const {x,y}=point(e),d=drag,pts=d.endRail.pts;
    if(!d.tail&&Math.hypot(x-d.startX,y-d.startY)<7/scale)return;
    const left=d.base.at(-2),top=d.base.at(-1),dx=clamp(x,14,W-14)-left,dy=clamp(y,14,FLOOR-14)-top;
    const len=Math.max(1,Math.hypot(dx,dy)),span=Math.min(d.limit,len);
    d.tail=d.base.concat(left+dx*span/len,top+dy*span/len);d.distance=cost(d.tail);
    gauge();invalidate()
  }
  let edgeTouch=null;
  function trackEdge(e){
    const {x,y}=point(e);
    edgeTouch={pid:e.pointerId,out:x<0||x>W||y<0||y>FLOOR};
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    window.addEventListener(type,e=>{if(edgeTouch?.pid===e.pointerId)edgeTouch=null},true);
  window.addEventListener('blur',()=>edgeTouch=null);
  cv.addEventListener('pointerdown',e=>{
    if(replay||drag||e.button!==0||!started)return;
    const {x,y}=point(e);
    trackEdge(e);if(edgeTouch.out)return;
    if(tool==='tramp'){startSpring(e);return;}
    if(tool==='rail'){
      const endRail=parts.slice().reverse().find(p=>p.t==='rail'&&!p.locked&&Math.hypot(x-p.pts.at(-2),y-p.pts.at(-1))<=22/scale);
      if(endRail){
        const pts=endRail.pts,available=allowance(mode)-used()+cost(pts);
        let j=pts.length-4;
        while(j>0&&Math.hypot(pts[j]-pts.at(-2),pts[j+1]-pts.at(-1))<64)j-=2;
        const base=pts.slice(0,j+2);
        drag={endRail,base,available,distance:cost(pts),limit:Math.max(0,available-cost(base)),pid:e.pointerId,before:snapshot(),startX:x,startY:y};
        cv.setPointerCapture(e.pointerId);return
      }
      drag={pid:e.pointerId,stroke:[],distance:0,available:allowance(mode)-used(),before:snapshot()};
      extendStroke(e);cv.setPointerCapture(e.pointerId);return;
    }
    const i=hitPart(x,y),before=snapshot();
    if(tool==='erase'){if(i>=0){parts.splice(i,1);commit(before);sfx('pop');}return;}
    if(tool==='ball'&&i<0){if(mode>=0||Math.hypot(x-spawnPt.x,y-spawnPt.y)<32)spawnBall(spawnPt.x,spawnPt.y);else spawnBall(x,y);return;}
    const d=dims(tool),onHint=ghost&&Math.hypot(x-ghost.x-d.w/2,y-ghost.y-d.h/2)<53;
    let p=parts[i];
    if(!p||onHint){
      if(parts.filter(p=>!p.locked).length>=160){say('パーツが いっぱい！ ひとつ けしてみよう');return;}
      p={t:tool};place(p,x-d.w/2,y-d.h/2);parts.push(p);
    }
    drag={p,dx:x-p.x,dy:y-p.y,pid:e.pointerId,before};
    cv.setPointerCapture(e.pointerId);sfx('click');
  });
  cv.addEventListener('pointermove',e=>{
    if(!drag||drag.pid!==e.pointerId)return;
    trackEdge(e);if(edgeTouch.out)return;
    drag.lastInside={clientX:e.clientX,clientY:e.clientY};
    if(drag.endRail){adjustTip(e);return}
    if(drag.line){moveSpring(e);return;}
    if(drag.stroke){
      for(const sample of e.getCoalescedEvents?.()||[])extendStroke(sample);
      extendStroke(e);if(mode>=0)gauge();return;
    }
    const {x,y}=point(e);place(drag.p,x-drag.dx,y-drag.dy);
  });
  cv.addEventListener('pointerup',e=>{
    if(!drag||drag.pid!==e.pointerId)return;
    const {x,y}=point(e);
    if(x<0||x>W||y<0||y>FLOOR){
      if(!drag.lastInside&&(drag.line||drag.stroke)){cancelDrag();return;}
      e=drag.lastInside||e;
    }
    if(drag.endRail){
      adjustTip(e);const d=drag;drag=null;
      const pts=d.tail||d.endRail.pts.reduceRight((a,v,i,b)=>i%2?a.concat(b[i-1],v):a,[]);
      if(cost(pts)>=22){
        parts[parts.indexOf(d.endRail)]=makeRail(pts);commit(d.before);toggleTrace(true);sfx('drop');
        say(d.tail?'はしを なおしたよ！ ころがそう':'むきが かわったよ！')
      }
      gauge();invalidate();return
    }
    if(drag.line){finishSpring(e);return;}
    if(drag.stroke){finishStroke(e);return;}
    const prev=drag.before;drag=null;commit(prev);sfx('drop');
  });
  ['pointercancel','lostpointercapture'].forEach(type=>cv.addEventListener(type,e=>{if(drag?.pid===e.pointerId)cancelDrag();}));
  window.addEventListener('blur',cancelDrag);
  function leave(){
    notebook?.close();album.close();if(replay)compare.click();cancelDrag();map.close();dismiss();
    if(back)back.width=back.height=1;
    back=null;cv.width=cv.height=1;
  }
  function actionPart(b,p,d){
    const dx=b.x-p.x-d.w/2,dy=b.y-p.y-d.h/2,dist=Math.hypot(dx,dy);
    if(p.t===N&&dist<=39&&!b.notes.has(p)){
      b.notes.add(p);b.smile=.5;noteStep(b,'note',p);
      if(PREF.sound&&PREF.volume)try{const f=523.25*2**([0,4,7,12][(b.notes.size-1)%4]/12);tone(f,0,.32,'sine',.13,ac().currentTime);}catch(_){}
      brief();
    }
  }
  /* --- physics --- */
  function colBox(b,x,y,w,h,rest,fric,belt){
    var cx=clamp(b.x,x,x+w),cy=clamp(b.y,y,y+h);
    var dx=b.x-cx,dy=b.y-cy,d2=dx*dx+dy*dy;
    if(d2>b.r*b.r)return;
    var nx,ny,depth;
    if(d2>0.0001){
      var d=Math.sqrt(d2); nx=dx/d; ny=dy/d; depth=b.r-d;
    }else{
      var l=b.x-x,rt=x+w-b.x,tp=b.y-y,bt=y+h-b.y,m=Math.min(l,rt,tp,bt);
      if(m===tp){nx=0;ny=-1;depth=tp+b.r;}
      else if(m===bt){nx=0;ny=1;depth=bt+b.r;}
      else if(m===l){nx=-1;ny=0;depth=l+b.r;}
      else{nx=1;ny=0;depth=rt+b.r;}
    }
    b.x+=nx*depth; b.y+=ny*depth;
    if(belt&&ny<-0.5){b.vx=b.vx*0.9+belt*300*0.1;} // ベルトが よこに はこぶ
    var vn=b.vx*nx+b.vy*ny;
    if(vn<0){
      var tx=-ny,ty=nx;
      var vt=(b.vx*tx+b.vy*ty)*fric;
      var vn2=-vn*rest;
      b.vx=vn2*nx+vt*tx; b.vy=vn2*ny+vt*ty;
      if(vn<-280)sfxThrottle('tak');
    }
  }
  function colSeg(b,x1,y1,x2,y2,rest,fric){
    var ex=x2-x1,ey=y2-y1,L2=ex*ex+ey*ey;
    if(!L2)return;
    var t=clamp(((b.x-x1)*ex+(b.y-y1)*ey)/L2,0,1);
    var cx=x1+ex*t,cy=y1+ey*t;
    var dx=b.x-cx,dy=b.y-cy,d2=dx*dx+dy*dy;
    if(d2>b.r*b.r||d2<0.0001)return;
    var d=Math.sqrt(d2),nx=dx/d,ny=dy/d,depth=b.r-d;
    b.x+=nx*depth; b.y+=ny*depth;
    var vn=b.vx*nx+b.vy*ny;
    if(vn<0){
      var tx=-ny,ty=nx;
      var vt=(b.vx*tx+b.vy*ty)*fric;
      var vn2=-vn*rest;
      b.vx=vn2*nx+vt*tx; b.vy=vn2*ny+vt*ty;
      if(vn<-280)sfxThrottle('tak');
    }
  }
  function collidePart(b,p){
    if(p.t==='rail')return;
    var d=dims(p.t);
    if(p.t==='tramp'){bounceSpring(b,p);return;}
    if(p.t===N){actionPart(b,p,d);return;}
    if(p.t==='block'){colBox(b,p.x,p.y,d.w,d.h,0.3,0.997);}
    else if(p.t==='plank'){colBox(b,p.x,p.y,d.w,d.h,0.25,0.997);}
    else if(p.t==='beltR'){colBox(b,p.x,p.y,d.w,d.h,0.2,0.997,1);}
    else if(p.t==='beltL'){colBox(b,p.x,p.y,d.w,d.h,0.2,0.997,-1);}
    else if(p.t==='fan'){colBox(b,p.x,p.y,d.w,d.h,0.3,0.99);}
    else if(p.t==='goal'){
      colBox(b,p.x,p.y,9,d.h,0.2,0.99);
      colBox(b,p.x+d.w-9,p.y,9,d.h,0.2,0.99);
      colBox(b,p.x,p.y+d.h-8,d.w,8,0.1,0.9);
    }
    else if(p.t==='rampL'){
      colSeg(b,p.x,p.y,p.x+d.w,p.y+d.h,0.15,0.998);
      colSeg(b,p.x,p.y,p.x,p.y+d.h,0.2,0.99);
      colSeg(b,p.x,p.y+d.h,p.x+d.w,p.y+d.h,0.2,0.99);
    }
    else if(p.t==='rampR'){
      colSeg(b,p.x,p.y+d.h,p.x+d.w,p.y,0.15,0.998);
      colSeg(b,p.x+d.w,p.y,p.x+d.w,p.y+d.h,0.2,0.99);
      colSeg(b,p.x,p.y+d.h,p.x+d.w,p.y+d.h,0.2,0.99);
    }
  }
  // Compare the recorded path with the next untouched target, not a guessed solution.
  function gapAtRest(b){
    const target=notes().find(p=>!b.notes.has(p))||parts.find(p=>p.t==='star');
    if(!target)return;
    const note=target.t===N,x=target.x+(note?22:26),y=target.y+(note?22:26);
    const best=log.closest.get(target)||b;
    const dx=x-best.x,dy=y-best.y;
    const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'みぎ':'ひだり'):(dy>0?'した':'うえ');
    say('○から '+dir+'に '+(note?'♪ まだの おんぷ':'★ ほし')+'。どこを かえる？');
    b.gap={x,y,px:best.x,py:best.y,target};
    log.miss(b.gap,dir);if(b.exited){toggleTrace(true);if(!drag)setTool('rail');say('レールの ○を ひっぱって なおそう！')}
  }
  function markGap({x,y,px,py}){
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    for(const border of [true,false]){
      ctx.strokeStyle=border?'#fff':'#9c4f18';ctx.lineWidth=border?10:5;
      ctx.setLineDash([]);ctx.beginPath();ctx.arc(x,y,36,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.arc(px,py,14,0,Math.PI*2);ctx.stroke();
      const t=Math.atan2(y-py,x-px),dist=Math.hypot(x-px,y-py);
      if(dist>58){
        ctx.save();ctx.translate(px,py);ctx.rotate(t);
        ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(dist-38,0);ctx.setLineDash([2,13]);ctx.stroke();
        if(dist>89){
          ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(dist-57,-10);ctx.lineTo(dist-43,0);ctx.lineTo(dist-57,10);ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function step(dt){
    var i,j;
    for(i=0;i<balls.length;i++){
      var b=balls[i];
      b.smile-=dt;
      if(b===trailBall){sample(b);log.watch(b)}
      if(!PREF.calm&&(!b.trail.length||Math.hypot(b.x-b.trail[b.trail.length-1].x,b.y-b.trail[b.trail.length-1].y)>10)){
        b.trail.push({x:b.x,y:b.y});if(b.trail.length>9)b.trail.shift();
      }
      if(ride(b,dt)){
        b.railUsed=true;
        for(const p of parts)if(p.t===N)actionPart(b,p,dims(N));
        continue;
      }
      const vx0=b.vx,vy0=b.vy;
      b.vy=clamp(b.vy+1700*dt,-1360,1360);b.vx=clamp(b.vx,-1180,1180);
      b.x+=b.vx*dt; b.y+=b.vy*dt;
      b.spin+=(b.vx/b.r)*dt;
      if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)*.36;}
      if(b.x<b.r){b.x=b.r; b.vx=Math.abs(b.vx)*0.5;}
      if(b.x>W-b.r){b.x=W-b.r; b.vx=-Math.abs(b.vx)*0.5;}
      if(b.y>FLOOR-b.r){
        b.y=FLOOR-b.r;
        if(b.vy>0)b.vy=-b.vy*0.42;
        b.vx*=0.994;
        if(Math.abs(b.vy)<45)b.vy=0;
      }
      for(j=0;j<parts.length;j++)collidePart(b,parts[j]);
      if(b===trailBall){
        if(Math.hypot(vx0-b.vx,vy0-b.vy)>217&&performance.now()-lastImpact>130){
          lastImpact=performance.now();impact={x:b.x,y:b.y,a:Math.atan2(b.vy-vy0,b.vx-vx0)};
          sfxThrottle('tak');b.smile=.24
        }
      }
      // ファンの かぜ (上むきエレベーター)
      let fanHere=null;
      for(j=0;j<parts.length;j++){
        var fp=parts[j];
        if(fp.t!=='fan')continue;
        var fd=dims('fan');
        if(b.x>fp.x-6&&b.x<fp.x+fd.w+6){
          var dyF=fp.y-b.y;
          if(dyF>0&&dyF<320){
            if(b===trailBall&&!fanHere){fanHere=fp;if(b.fan!==fp)noteStep(b,'fan',fp)}
            b.vy-=2600*dt;
            if(b.vy<-760)b.vy=-760;
          }
        }
      }
      b.fan=fanHere;
      // ワープ (2こで1くみ、おいたじゅん)
      if(b.warpCd>0)b.warpCd-=dt;
      if(b.warpCd<=0||hasLevel()){
        var entry=null;
        for(j=0;j<parts.length;j++){
          if(parts[j].t!=='warp')continue;
          if(!entry){entry=parts[j];continue}
          var wa=entry,wb=parts[j];entry=null;
          if(b.warpCd>0&&b.lastWarp===wa)continue;
          var ax=wa.x+23,ay=wa.y+23,bx2=wb.x+23,by2=wb.y+23;
          var da=(b.x-ax)*(b.x-ax)+(b.y-ay)*(b.y-ay);
          var db=(b.x-bx2)*(b.x-bx2)+(b.y-by2)*(b.y-by2);
          if(da<28*28||db<28*28){
            if(b===trailBall)sample(b,'in');
            b.x=da<28*28?bx2:ax;b.y=da<28*28?by2:ay;
            if(b===trailBall){noteStep(b,'warp',wa,trace.at(-1));sample(b,'warp');b.fan=null}
            // In the new puzzles a tunnel drops the ball straight out. Older courses keep momentum.
            if(hasLevel()){b.vx=0;b.vy=65;}
            b.lastWarp=wa;b.warpCd=hasLevel() ? .9 : .7;b.trail=[];sfxThrottle('boing');break;
          }
        }
      }
    }
    for(i=0;i<balls.length;i++)for(j=i+1;j<balls.length;j++){
      var a=balls[i],c=balls[j];
      if(a.rail||c.rail)continue;
      var dx=c.x-a.x,dy=c.y-a.y,d2=dx*dx+dy*dy,min=a.r+c.r;
      if(d2<min*min&&d2>0.0001){
        var d=Math.sqrt(d2),nx=dx/d,ny=dy/d,ov=(min-d)/2;
        a.x-=nx*ov; a.y-=ny*ov; c.x+=nx*ov; c.y+=ny*ov;
        var rel=(a.vx-c.vx)*nx+(a.vy-c.vy)*ny;
        if(rel>0){
          var im=rel*0.9;
          a.vx-=im*nx; a.vy-=im*ny; c.vx+=im*nx; c.vy+=im*ny;
        }
      }
    }
    // goals & stars
    var got=false;
    for(j=0;j<parts.length;j++){
      var p=parts[j];
      if(p.t==='goal'){
        var g=dims('goal');
        for(i=0;i<balls.length;i++){
          var bb=balls[i];
          if(bb.x>p.x+13&&bb.x<p.x+g.w-13&&bb.y>p.y+16&&bb.y<p.y+g.h){
            if(bb===trailBall){sample(bb,'goal');noteStep(bb,'goal',p)}
            bb.dead=true; got=true; stars++;

            CONF.burst(...screenPoint(bb.x,p.y),55);say('ゴール！　'+stars+' かい');
          }
        }
      }else if(p.t==='star'){
        var sx=p.x+26,sy=p.y+26;
        for(i=0;i<balls.length;i++){
          var b3=balls[i];
          var ddx=b3.x-sx,ddy=b3.y-sy;
          if(ddx*ddx+ddy*ddy<42*42){
            if(parts.some(p=>p.t===N&&p.locked&&!b3.notes.has(p))){
              if(!b3.gap){noteStep(b3,'missing',p);say('♪ まだの おんぷを とおってみよう')}
              continue;
            }
            if(b3===trailBall){sample(b3,'goal');noteStep(b3,'goal',p)}
            b3.dead=true; got=true; stars++;
            const notesHit=b3.notes.size;
            why.textContent=(b3.railUsed?'↝ レール':mode===0?'◩ さか':'● ボール')+(notesHit?' → ♪ '+notesHit+'こ':'')+' → ★ ゴール！';
            if(activeRun){activeRun.goal=true;if(!oldRun)savePair(activeRun)}
            remix.hidden=mode<0;
            remix.textContent=used()>0?'↝ みじかい みち':'↝ べつの みち';
            if(used()>0||oldRun?.goal){
              const length=document.createElement('small');
              length.textContent='せんの ながさ　'+Math.round(used())+(oldRun?.goal?' ／ まえは '+Math.round(oldRun.len):'');
              why.append(length)
            }

            CONF.burst(...screenPoint(sx,sy),55);
          }
        }
      }
    }
    if(got){
      sfx('yay');
      if(mode>=0){
        if(win.classList.contains('hidden'))ModeCoach.praise('yayRoll');
        if(!cleared[mode]){PLAY_STARS.earn('koro','stage:'+mode,1);cleared[mode]=true;saveCleared();}
        updateChips();
        if(log)notebook.draw(replayCard,log);else mini(replayCard,parts,trace);$('#kr-ovl-txt').textContent='⚑ '+(mode+1)+'　'+STAGE_TITLES[mode]+'　クリア！';
        $('#kr-next').textContent=(mode<STAGES.length-1)?'つぎの ステージ ▶':'🛠 フリーで あそぶ';
        $('#kr-ovl').classList.remove('hidden');
      }
    }
    if(got)balls=balls.filter(function(b2){return !b2.dead;});
    if(mode>=0&&trailBall&&balls[0]===trailBall){
      const b=trailBall;
      b.wait=!b.rail&&Math.hypot(b.vx,b.vy)<10?(b.wait||0)+dt:0;
      if(b.wait===0&&b.gap){b.gap=null;log.gap=null}
      else if(b.wait>.8&&!b.gap)gapAtRest(b);
    }
  }
  var acc=0;
  // Idle courses have no physics to advance. Invalidate before the next frame on input.
  let nextIdle=0;
  function invalidate(){
    nextIdle=0;
    if(cur==='koro'&&started)wakeGameLoop()
  }
  function needsFrame(){
    if(!started||PlayLevel.paused()||notebook.open||album.open||map.open||!win.classList.contains('hidden'))return false;
    if(replay)return !replay.pause;
    return nextIdle!==Infinity
  }
  for(const type of ['pointerdown','pointerup','pointercancel','lostpointercapture','click','keydown'])
    $('#scr-koro').addEventListener(type,invalidate,{capture:true,passive:true});
  // Native dialog close doesn't bubble. Observe it on capture, including Escape
  // and the pace sheet outside the game section. The shared loop coalesces wakes.
  document.addEventListener('close',()=>{if(cur==='koro')invalidate()},true);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cur==='koro')invalidate()});
  function tick(dt){
    if(!started||PlayLevel.paused()||notebook.open||album.open||map.open||!win.classList.contains('hidden'))return;
    if(replay){
      if(!replay.pause)replay.time+=dt*(replay.slow?.5:1);
      if(!replay.pause&&replay.time*12>=replay.to-replay.from){replay.pause=true;pause.textContent='▶ もういちど'}
      if(!replay.pause||!replay.shown||replay.shown!==replay.time||!back){draw();compareDraw();replay.shown=replay.time}
      return;
    }
    // Only an inert, single ball resting on the floor can sleep. A slow drift still simulates.
    const still=balls.length===1&&trailBall?.gap&&trailBall.vx===0&&trailBall.vy===0&&trailBall.y===FLOOR-trailBall.r&&!trailBall.rail;
    if((!balls.length||still)&&!drag){
      const now=performance.now();
      if(back&&now<nextIdle&&back.z===zone()&&back.ready===worlds.naturalWidth)return;
      const moving=!Feel.still()&&parts.some(p=>['warp','beltR','beltL','fan'].includes(p.t));
      nextIdle=moving?now+(Feel.light()?65:32):Infinity;acc=0;draw();return;
    }
    nextIdle=0;
    acc=Math.min(.08,acc+dt*[.62,1,1.28][PlayLevel.value('koro')+1]);
    var st=1/120,n=0;
    while(acc>=st&&n<10){if(!drag)step(st); acc-=st; n++;if(!balls.length||!win.classList.contains('hidden'))break;}
    draw();
  }
  function drawPart(p){
    var d=dims(p.t);
    if(p.t===N){badge(ctx,p.x+d.w/2,p.y+d.h/2,balls.some(b=>b.notes.has(p)));return;}
    if(p.t==='block'){
      ctx.fillStyle='#ffb74d'; rr(ctx,p.x,p.y,d.w,d.h,8); ctx.fill();
      ctx.strokeStyle='#ef8f00'; ctx.lineWidth=3; rr(ctx,p.x,p.y,d.w,d.h,8); ctx.stroke();
      ctx.strokeStyle='rgba(239,143,0,.5)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(p.x+6,p.y+d.h/2); ctx.lineTo(p.x+d.w-6,p.y+d.h/2); ctx.stroke();
    }else if(p.t==='plank'){
      const wood=ctx.createLinearGradient(0,p.y,0,p.y+d.h);wood.addColorStop(0,'#ffebaa');wood.addColorStop(.45,'#edb56a');wood.addColorStop(1,'#c68645');
      ctx.fillStyle=wood;rr(ctx,p.x,p.y,d.w,d.h,6);ctx.fill();
      for(const i of [10,d.w-10]){ctx.fillStyle='#9c6733';ctx.beginPath();ctx.arc(p.x+i,p.y+11,3,0,7);ctx.fill();}
      ctx.strokeStyle='#6d4c41'; ctx.lineWidth=2; rr(ctx,p.x,p.y,d.w,d.h,6); ctx.stroke();
    }else if(p.t==='beltR'||p.t==='beltL'){
      var dir=(p.t==='beltR')?1:-1;
      ctx.fillStyle='#546e7a'; rr(ctx,p.x,p.y,d.w,d.h,10); ctx.fill();
      ctx.strokeStyle='#cfd8dc'; ctx.lineWidth=2.5;
      var off=Feel.still()?0:((Date.now()/40)%22)*dir;
      for(var bx3=14;bx3<d.w-8;bx3+=22){
        var ax2=p.x+((bx3+off)%(d.w-16)+(d.w-16))%(d.w-16)+8;
        ctx.beginPath();
        ctx.moveTo(ax2-4*dir,p.y+4); ctx.lineTo(ax2+4*dir,p.y+d.h/2); ctx.lineTo(ax2-4*dir,p.y+d.h-4);
        ctx.stroke();
      }
    }else if(p.t==='fan'){
      ctx.fillStyle='#4dd0e1'; rr(ctx,p.x,p.y,d.w,d.h,8); ctx.fill();
      ctx.strokeStyle='#00838f'; ctx.lineWidth=2; rr(ctx,p.x,p.y,d.w,d.h,8); ctx.stroke();
      var ph=Feel.still()?.45:(Date.now()/300)%1;
      ctx.strokeStyle='rgba(77,208,225,'+(0.6-ph*0.4)+')'; ctx.lineWidth=3;
      for(var wl=0;wl<3;wl++){
        var wx=p.x+16+wl*26;
        var wy=p.y-8-ph*40;
        ctx.beginPath();
        ctx.moveTo(wx,wy); ctx.quadraticCurveTo(wx+7,wy-16,wx,wy-32); ctx.quadraticCurveTo(wx-7,wy-48,wx,wy-64);
        ctx.stroke();
      }
    }else if(p.t==='warp'){
      var wi=0,cnt2=0;
      for(var pi=0;pi<parts.length;pi++){
        if(parts[pi].t==='warp'){if(parts[pi]===p)wi=cnt2; cnt2++;}
      }
      var hues=[280,190,30,120];
      var hu=hues[Math.floor(wi/2)%4];
      ctx.strokeStyle='hsl('+hu+',70%,55%)'; ctx.lineWidth=4;
      ctx.beginPath(); ctx.arc(p.x+23,p.y+23,20,0,6.29); ctx.stroke();
      ctx.save();
      ctx.translate(p.x+23,p.y+23);
      if(!Feel.still())ctx.rotate((Date.now()/400)%6.29);
      ctx.font='26px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('🌀',0,1);
      ctx.restore();
    }else if(p.t==='goal'){
      ctx.fillStyle='#ffd54f';
      ctx.fillRect(p.x,p.y,9,d.h);
      ctx.fillRect(p.x+d.w-9,p.y,9,d.h);
      ctx.fillRect(p.x,p.y+d.h-8,d.w,8);
      ctx.strokeStyle='#f9a825'; ctx.lineWidth=2;
      ctx.strokeRect(p.x,p.y,d.w,d.h);
      ctx.font='22px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('⭐',p.x+d.w/2,p.y-14);
    }else if(p.t==='star'){
      ctx.translate(p.x+26,p.y+26);
      ctx.lineJoin='round';ctx.beginPath();
      for(let i=0;i<10;i++){const r=i%2?15:26,a=i*Math.PI/5;ctx.lineTo(Math.sin(a)*r,-Math.cos(a)*r);}
      ctx.closePath();ctx.strokeStyle='#fff';ctx.lineWidth=9;ctx.stroke();
      ctx.strokeStyle='#e99a16';ctx.lineWidth=4;ctx.stroke();
      const g=ctx.createLinearGradient(0,-18,0,20);g.addColorStop(0,'#fff36b');g.addColorStop(1,'#ffbd1b');ctx.fillStyle=g;ctx.fill();
      ctx.fillStyle='#492934';for(const x of [-7,7]){ctx.beginPath();ctx.arc(x,-1,2.4,0,7);ctx.fill();}
      ctx.strokeStyle='#492934';ctx.lineWidth=2.5;ctx.lineCap='round';ctx.beginPath();ctx.arc(0,2,3.5,.3,2.84);ctx.stroke();
    }else{
      const g=ctx.createLinearGradient(0,p.y,0,p.y+d.h);g.addColorStop(0,'#95efe0');g.addColorStop(1,'#20b692');
      ctx.fillStyle=g;ctx.strokeStyle='#157c73';ctx.lineWidth=4;ctx.lineJoin='round';
      ctx.beginPath();
      if(p.t==='rampL'){
        ctx.moveTo(p.x,p.y); ctx.lineTo(p.x+d.w,p.y+d.h); ctx.lineTo(p.x,p.y+d.h);
      }else{
        ctx.moveTo(p.x+d.w,p.y); ctx.lineTo(p.x+d.w,p.y+d.h); ctx.lineTo(p.x,p.y+d.h);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  function face(c,x,y,r,b){
    c.save();c.translate(x,y);c.scale(r/20,r/20);
    const tilt=b?clamp(b.vx/1800,-.32,.32)+Math.sin(b.spin)*.08:-.12;
    const g=c.createRadialGradient(-8,-11,1,0,2,23);
    g.addColorStop(0,'#ff8373');g.addColorStop(.55,'#ff463e');g.addColorStop(1,'#d92939');
    c.fillStyle=g;c.strokeStyle='#fffefa';c.lineWidth=2;c.beginPath();c.arc(0,0,19,0,7);c.fill();c.stroke();
    c.rotate(tilt);c.fillStyle='#fff9';c.beginPath();c.ellipse(-7,-11,4.6,3,-.56,0,7);c.fill();
    c.lineWidth=2.3;c.strokeStyle='#301b31';c.lineCap='round';
    for(const k of [-1,1]){
      c.fillStyle='#ff9794';c.beginPath();c.ellipse(k*11,5,3.6,2.3,0,0,7);c.fill();
      c.fillStyle='#301b31';c.beginPath();
      if(b&&b.smile>0){c.arc(k*8,1,2.7,Math.PI,2*Math.PI);c.stroke();}
      else{c.arc(k*8,0,2.8,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(k*8-.8,-1,.85,0,7);c.fill();}
    }
    c.beginPath();if(b&&b.vy>630){c.ellipse(0,5,2,2.6,0,0,7);c.fill();}
    else{c.moveTo(-3.4,3.2);c.quadraticCurveTo(0,8,3.4,3.2);c.stroke();}
    c.restore();
  }
  function badge(c,x,y,lit){
    c.save();c.translate(x,y);
    c.fillStyle=lit?'#129068':'#754cd0';c.strokeStyle='#fff';c.lineWidth=3;
    c.beginPath();c.arc(0,0,22,0,7);c.fill();c.stroke();
    c.strokeStyle='#ffffff86';c.lineWidth=3;c.beginPath();c.arc(0,0,17,3.4,4.8);c.stroke();
    c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';c.font='900 32px sans-serif';
    c.fillText(lit?'✓':'♪',0,1);c.restore();
  }
  function ToolIcon(canvas,t){
    const c=canvas.getContext('2d');c.translate(56,35);
    if(t==='ball'){face(c,0,0,33);return;}
    if(t==='rail'){drawRail(c,[-42,13,-21,-17,7,-5,21,13,40,-15]);return;}
    if(t==='tramp'){drawSpring(c,spring(-40,-5,40,21),'icon');return;}
    if(t===N){c.scale(1.3,1.3);badge(c,0,0,false);return;}
    if(t==='erase'){c.rotate(-.55);c.fillStyle='#ff879e';rr(c,-33,-18,66,36,8);c.fill();c.fillStyle='#387bba';c.fillRect(-15,-18,30,36);return;}
    const old=ctx,d=dims(t),k=Math.min(100/d.w,55/d.h);
    ctx=c;c.scale(k,k);drawPart({t,x:-d.w/2,y:-d.h/2});ctx=old;
  }
  function scenery(){
    if(!back||back.z!==zone()||back.ready!==worlds.naturalWidth){
      back=document.createElement('canvas');back.width=cv.width;back.height=cv.height;
      back.z=zone();back.ready=worlds.naturalWidth;
      const c=back.getContext('2d'),z=back.z;
      c.fillStyle='#dff7ff';c.fillRect(0,0,back.width,back.height);
      if(back.ready){
        const ratio=back.width/back.height;
        const sh=Math.min(508,764/ratio),sw=Math.min(764,508*ratio);
        c.drawImage(worlds,z%2*768+2+(764-sw)/2,Math.floor(z/2)*512+510-sh,sw,sh,0,0,back.width,back.height);
      }
    }
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(back,0,0);ctx.restore();
    if(oy>5||ox>5){
      ctx.fillStyle='#ffffff65';ctx.fillRect(0,0,W,H);
      ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.strokeRect(0,0,W,H);
    }
    ctx.fillStyle=themes[zone()];ctx.fillRect(0,FLOOR,W,H-FLOOR);
    ctx.fillStyle='#fffa';ctx.fillRect(0,FLOOR,W,3);
  }
  function draw(){
    if(!W)return;
    scenery();
    const now=performance.now(),time=(now-launched)/590;
    ctx.save();
    if(!drag&&!replay&&balls.length===1&&!Feel.still()&&!Feel.light()&&time>0&&time<1){
      const z=1+.035*Math.sin(Math.PI*time)**2;
      ctx.translate(trailBall.x*(1-z),trailBall.y*(1-z));ctx.scale(z,z)
    }
    if(spot166&&tool==='rail'&&!replay){
      ctx.save();ctx.lineWidth=5;ctx.strokeStyle='#ff7a22';ctx.beginPath();ctx.arc(spot166.x,spot166.y,23,0,Math.PI*2);ctx.stroke();ctx.restore()
    }
    if(mode===0&&tool==='ball'&&!balls.length&&!drag&&!trace.length&&parts.every(p=>p.locked)){
      ctx.save();ctx.lineCap='round';ctx.strokeStyle='white';ctx.lineWidth=13;
      ctx.beginPath();ctx.moveTo(70,58);ctx.lineTo(70,89);ctx.lineTo(145,168);ctx.quadraticCurveTo(199,216,231,300);ctx.stroke();
      ctx.strokeStyle='#19768d';ctx.lineWidth=7;ctx.setLineDash([4,17]);ctx.stroke();ctx.setLineDash([]);
      ctx.beginPath();ctx.moveTo(206,286);ctx.lineTo(231,300);ctx.lineTo(240,273);ctx.stroke();
      ctx.fillStyle='#094f70';ctx.strokeStyle='#fff';ctx.lineWidth=4;rr(ctx,115,6,174,52,26);ctx.fill();ctx.stroke();
      ctx.fillStyle='white';ctx.font='bold 25px sans-serif';ctx.fillText('◀ タッチ！',133,41);ctx.restore()
    }
    if(drag?.p){
      const p=drag.p,d=dims(p.t);ctx.save();ctx.lineWidth=3;ctx.strokeStyle='#0b526f';ctx.setLineDash([10,8]);ctx.beginPath();
      ctx.moveTo(p.x+d.w/2,p.y+d.h);ctx.lineTo(p.x+d.w/2,FLOOR);ctx.moveTo(0,p.y);ctx.lineTo(W,p.y);ctx.stroke();ctx.restore()
    }
    if(edgeTouch){
      ctx.save();ctx.lineWidth=9;ctx.strokeStyle='#fff';ctx.strokeRect(5,5,W-10,FLOOR-10);
      ctx.lineWidth=5;ctx.strokeStyle=edgeTouch.out?'#ed902b':'#0ab4a3';ctx.strokeRect(5,5,W-10,FLOOR-10);ctx.restore();
    }
    if(showTrace){
      const path=previousTrace.length?previousTrace:trace;
      ctx.save();ctx.globalAlpha=.56;ctx.lineWidth=4;ctx.strokeStyle='#723986';ctx.setLineDash([5,9]);ctx.beginPath();
      for(let i=0;i<path.length;i++){
        const p=path[i],prev=path[i-1];
        if(!prev||p.warp||Math.hypot(prev.x-p.x,prev.y-p.y)>70)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)
      }
      ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#ffc038';
      for(const p of path)if(p.jump){ctx.beginPath();ctx.arc(p.x,p.y,7,0,7);ctx.fill();ctx.stroke()}
      ctx.restore();
    }
    // Show the rail over obstacles it crosses, leaving notes and goals visible.
    function drawPiece(p){
      ctx.save();
      ctx.shadowColor='#15416d36';ctx.shadowOffsetY=3;ctx.shadowBlur=3;
      drawPart(p);ctx.shadowColor='transparent';
      const d=dims(p.t);
      if(p.locked&&p.t!=='star'&&p.t!==N){
        ctx.fillStyle='#3c444b95';ctx.strokeStyle='#fff';ctx.lineWidth=1.4;
        ctx.beginPath();ctx.arc(p.x+d.w/2,p.y+d.h-6,4,0,7);ctx.fill();ctx.stroke();
      }
      if(drag?.p===p){ctx.lineWidth=3;ctx.strokeStyle='#eb9829';rr(ctx,p.x-4,p.y-4,d.w+8,d.h+8,9);ctx.stroke();}
      ctx.restore();
    }
    for(const p of parts)if(p.t!=='rail'&&p.t!=='tramp'&&p.t!==N&&p.t!=='star'&&p.t!=='goal')drawPiece(p);
    for(const p of parts)if(p.t==='rail'){
      const pts=drag?.endRail===p&&drag.tail||p.pts;
      drawRail(ctx,pts,balls.some(b=>b.rail===p));
      const last=trailBall?.gap&&trailBall.exited===p;
      if(!replay&&!p.locked&&(tool==='rail'||last)){
        ctx.save();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.fillStyle=last?'#ff9245':'#0b7d79';
        ctx.beginPath();ctx.arc(pts.at(-2),pts.at(-1),last?21:13,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.fillStyle='#fff';ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.fillText('↗',pts.at(-2),pts.at(-1)+6);ctx.restore()
      }
    }
    for(const p of parts)if(p.t==='tramp'&&parts[drag?.index]!==p)drawSpring(ctx,p);
    if(lastJump&&parts.includes(lastJump.p))Fine.jump(ctx,lastJump);
    if(ghost?.t==='tramp')drawSpring(ctx,ghost,'hint');
    if(drag?.line)drawSpring(ctx,drag.line,'preview');
    function railOverlay(){
      const pts=drag.stroke;

      if(pts.length<4)return;
      const n=Math.max(0,Math.floor(drag.available-drag.distance+.000001));
      const px=pts.at(-2),py=pts.at(-1);
      const target=mode>=0&&ruler.getAttribute('aria-pressed')==='true'&&
          (parts.find(p=>p.t==='goal')||parts.find(p=>p.t==='star'));
      // Preview intersections of this line, not an award or a prediction about the ball.
      // Work on the smoothed polyline only once after all coalesced touch samples.
      const shape=railShape(pts);
      if(mode>=railStart&&coveredShape!==shape){
        coveredShape=shape;
        const pins=notes();
        nearNotes=pins.filter(p=>railContact({pts},p.x+22,p.y+22,39));
        if(pins.length){
          const text='せんの うえ ♪ '+nearNotes.length+' / '+pins.length;
          if(meterLabel.textContent!==text){
            meterLabel.textContent=text;meterLabel.classList.add('railProbe163')
          }
        }
      }
      const width=target?305:158,height=target?76:44;
      const goalSize=target&&dims(target.t),tx=target&&target.x+goalSize.w/2,ty=target&&target.y+goalSize.h/2;
      // Prefer the space above the fingertip. Keep the goal, notes and ball in view.
      const leftEdge=width/2+10,rightEdge=W-leftEdge,rise=63+height/2;
      let x=clamp(px,leftEdge,rightEdge),y=py<height+70?py+rise:py-rise;
      const covered=(cx,cy)=>{
        const hides=(x0,y0,r)=>Math.abs(x0-cx)<width/2+r&&Math.abs(y0-cy)<height/2+r;
        let score=0;
        // Protect the dotted ruler and the last bend, especially where the tape runs out.
        if(target){
          const dx=tx-px,dy=ty-py,ax=px-cx,ay=py-cy,rx=width/2+12,ry=height/2+12;
          if(Math.abs(2*ax+dx)<=2*rx+Math.abs(dx)&&Math.abs(2*ay+dy)<=2*ry+Math.abs(dy)
             &&Math.abs(dx*ay-dy*ax)<=Math.abs(dx)*ry+Math.abs(dy)*rx)score+=9;
          for(let i=shape.segments.length-1;i>=0&&shape.segments[i].start>shape.length-190;i--){
            const part=shape.segments[i];if(hides(part.x,part.y,14)){score+=5;break}
          }
        }
        for(const p of parts){
          if(p.t==='star'&&hides(p.x+26,p.y+26,38))score+=50;
          else if(p.t==='goal'&&hides(p.x+dims('goal').w/2,p.y+dims('goal').h/2,52))score+=50;
          else if(p.t===N&&hides(p.x+22,p.y+22,27))score++;
        }
        for(const b of balls)if(hides(b.x,b.y,20))score+=3;
        if(!balls.length&&hides(spawnPt.x,spawnPt.y,31))score+=3;
        return score;
      };
      let cost=covered(x,y);
      if(cost){
        const other=px>W/2?leftEdge:rightEdge,opposite=px>W/2?rightEdge:leftEdge;
        for(const [a,b] of [[x,2*py-y],[other,y],[opposite,y],[other,H/2],[opposite,H/2],[other,height/2+10],[opposite,height/2+10]]){
          if(b<height/2+4||b>H-height/2-4)continue;
          const score=covered(a,b);
          if(score<cost){cost=score;x=a;y=b;if(!score)break}
        }
      }
      ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
      for(const p of nearNotes){
        const mx=p.x+22,my=p.y+22;
        ctx.beginPath();ctx.arc(mx,my,31,0,Math.PI*2);
        ctx.strokeStyle='#fff';ctx.lineWidth=9;ctx.stroke();
        ctx.strokeStyle='#493790';ctx.lineWidth=5;ctx.stroke();
        for(let i=0;i<4;i++){
          const a=i*Math.PI/2,u=Math.cos(a),v=Math.sin(a);
          ctx.beginPath();ctx.moveTo(mx+u*36,my+v*36);ctx.lineTo(mx+u*45,my+v*45);
          ctx.strokeStyle='#fff';ctx.lineWidth=8;ctx.stroke();
          ctx.strokeStyle='#493790';ctx.lineWidth=4;ctx.stroke()
        }
      }
      if(target){
        const left=Math.ceil(Math.hypot(tx-px,ty-py)),unit=(width-148)/Math.max(80,left,n);
        // A straight ruler to the centre, not a prediction of the physics.
        const enough=n>=left,k=enough?1:n/left,mx=px+(tx-px)*k,my=py+(ty-py)*k;
        ctx.strokeStyle='#0a665f';ctx.lineWidth=4;ctx.setLineDash([4,11]);ctx.beginPath();
        ctx.moveTo(px,py);ctx.lineTo(mx,my);ctx.stroke();
        if(!enough){
          ctx.strokeStyle='#a44219';ctx.setLineDash([14,8]);ctx.beginPath();
          ctx.moveTo(mx,my);ctx.lineTo(tx,ty);ctx.stroke();ctx.setLineDash([]);
          ctx.save();ctx.translate(mx,my);ctx.rotate(Math.atan2(ty-py,tx-px));
          ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(0,11);ctx.lineWidth=11;ctx.strokeStyle='white';ctx.stroke();
          ctx.lineWidth=6;ctx.strokeStyle='#a44219';ctx.stroke();ctx.restore()
        }
        ctx.setLineDash([]);ctx.strokeStyle='#175177';ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(tx,ty,33,0,Math.PI*2);ctx.stroke();
        ctx.fillStyle='#fcfeff';ctx.strokeStyle='#185e76';rr(ctx,x-width/2,y-height/2,width,height,18);ctx.fill();ctx.stroke();
        ctx.font='bold 22px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
        for(const [i,label,val,col] of [[0,'のこり',n,'#056654'],[1,target.t==='goal'?'ゴール':'★ まで',left,'#994017']]){
          const row=y-16+i*32,base=x-width/2+135;ctx.fillStyle=col;ctx.fillText(label+' '+val,x-width/2+12,row,118);
          ctx.fillStyle='#dce9eb';ctx.fillRect(base,row-8,width-148,16);
          ctx.fillStyle=col;ctx.fillRect(base,row-8,val*unit,16);
          ctx.fillStyle='#fff';for(let j=50;j<val;j+=50)ctx.fillRect(base+j*unit,row-8,1,6)
        }
      }else{
        ctx.fillStyle=drag.full?'#96431c':'#07556b';ctx.strokeStyle='white';ctx.lineWidth=3;
        rr(ctx,x-width/2,y-height/2,width,height,22);ctx.fill();ctx.stroke();
        ctx.font='bold 21px sans-serif';ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(mode<0?'∞  '+Math.round(drag.distance):drag.full?'ここまで！':'のこり '+n,x,y+1);
      }
      ctx.restore();
    }
    if(drag?.stroke)drawRail(ctx,drag.stroke,drag.full,true);
    for(const p of parts)if(p.t===N||p.t==='star'||p.t==='goal')drawPiece(p);
    if(clueNote&&parts.includes(clueNote)){
      ctx.save();ctx.translate(clueNote.x+22,clueNote.y+22);ctx.strokeStyle='#fff';ctx.lineWidth=9;
      ctx.beginPath();ctx.arc(0,0,29,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='#ec8216';ctx.lineWidth=5;ctx.stroke();
      if(showDrop&&mode===52){
        ctx.strokeStyle='#087193';ctx.lineCap='round';
        for(let j=0;j<3;j++){
          const dy=-86+j*17+(PREF.calm?0:performance.now()/75%15);
          ctx.beginPath();ctx.moveTo(-8,dy);ctx.lineTo(0,dy+6);ctx.lineTo(8,dy);ctx.stroke();
        }
      }
      ctx.restore();
    }
    if(!balls.length){
      face(ctx,spawnPt.x,Math.max(29,spawnPt.y),mode===0?29:23);
      if(mode===0&&tool==='rail'&&!drag&&!parts.some(p=>p.t==='rail')){
        const x=spawnPt.x,y=spawnPt.y;
        ctx.save();ctx.strokeStyle='#066b77';ctx.lineWidth=7;ctx.lineCap='round';
        ctx.setLineDash([5,11]);ctx.beginPath();ctx.moveTo(x+23,y+24);ctx.bezierCurveTo(x+90,y+81,x+111,y+21,x+185,y+94);ctx.stroke();
        ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(x+165,y+92);ctx.lineTo(x+185,y+94);ctx.lineTo(x+185,y+75);ctx.stroke();ctx.restore()
      }
    }
    if(mode===0&&!drag){
      const target=parts.find(p=>p.t==='star');
      if(target){
        ctx.save();ctx.translate(target.x+26,target.y+26);
        ctx.strokeStyle='#fff';ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,38,0,7);ctx.stroke();
        ctx.lineWidth=4;ctx.strokeStyle='#e18a24';ctx.stroke();
        ctx.fillStyle='#12665c';rr(ctx,-60,-100,120,44,22);ctx.fill();ctx.fillStyle='white';ctx.font='bold 23px sans-serif';ctx.textAlign='center';ctx.fillText('ゴール',0,-70);ctx.restore()
      }
    }
    if(ghost&&ghost.t!=='tramp'){
      const d=dims(ghost.t);
      ctx.save();ctx.globalAlpha=.48;drawPart(ghost);ctx.globalAlpha=1;
      ctx.setLineDash([8,6]);ctx.lineWidth=4;ctx.strokeStyle='#302753';rr(ctx,ghost.x-7,ghost.y-7,d.w+14,d.h+14,13);ctx.stroke();ctx.restore();
    }
    if(!drag&&!replay&&balls[0]?.gap&&parts.includes(balls[0].gap.target))markGap(balls[0].gap);
    for(const b of balls){
      if(!PREF.calm)for(let i=0;i<b.trail.length;i++){
        const q=b.trail[i];ctx.fillStyle='#fffc';ctx.beginPath();ctx.arc(q.x,q.y,1+i*.55,0,7);ctx.fill();
      }
      if(mode>=0&&b.wait>.8){
        ctx.save();ctx.fillStyle='#70457e';const x=clamp(b.x,74,W-74),y=b.y<90?b.y+64:b.y-62;rr(ctx,x-69,y-22,138,44,20);ctx.fill();
        ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText('とまった',x,y+7);ctx.restore()
      }
      face(ctx,b.x,b.y,mode===0?22:19,b);
    }
    if(impact&&!Feel.still()&&now-lastImpact<210&&balls.length){
      const t=(now-lastImpact)/210;ctx.save();ctx.translate(impact.x,impact.y);ctx.rotate(impact.a-1.8);
      ctx.lineCap='round';ctx.lineWidth=6;ctx.strokeStyle='#ffa22c';ctx.globalAlpha=1-t;
      for(let i=0;i<5;i++){ctx.rotate(.6);ctx.beginPath();ctx.moveTo(22+t*16,0);ctx.lineTo(36+t*30,0);ctx.stroke()}ctx.restore()
    }
    ctx.restore();
    if(drag?.stroke)railOverlay();
  }
  return {resize,tick,leave,needsFrame,stageCount:STAGES.length,dbg:()=>({budget:allowance(mode),used:used(),balls,parts,mode,W,H,FLOOR,scale,ox,oy,spawnPt,ghost})};
};
