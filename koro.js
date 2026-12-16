'use strict';
window.createKoro=function(){
  var stage=$('#koro-stage'),cv=$('#koro-cv'),ctx=ctxOf();
  function ctxOf(){return $('#koro-cv').getContext('2d');}
  var TOOLS=[
    {id:'ball', lbl:'ボール'},
    {id:'rail', lbl:'レール'},
    {id:'block', lbl:'ブロック'},
    {id:'plank', lbl:'いた'},
    {id:'rampL',  lbl:'さか↘'},
    {id:'rampR',  lbl:'さか↙'},
    {id:'tramp', lbl:'ジャンプ'},
    {id:'beltR', lbl:'ベルト→'},
    {id:'beltL', lbl:'←ベルト'},
    {id:'fan', lbl:'ファン'},
    {id:'hopR',lbl:'みぎとび'},{id:'hopL',lbl:'ひだりとび'},
    {id:'pop',lbl:'あわ'},{id:'bumper',lbl:'グミ'},{id:'note',lbl:'おんぷ'},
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
      {t:'tramp',x:Math.round(W*0.38),y:FLOOR-26,locked:true},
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
      {t:'tramp',x:Math.max(10,Math.round(W*0.15)-40),y:FLOOR-26,locked:true},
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
  const worlds=new Image(); worlds.src='./koro-worlds.webp';
  const toolsText={rail:'すすみたい むきに せんを ひこう！',ball:'すきな ところを タップして おとそう',block:'しかくい かべで とめよう',plank:'すきまに はしを かけよう',rampL:'みぎに ころがる さか',rampR:'ひだりに ころがる さか',tramp:'おちた ちからで はねるよ',beltR:'みぎへ はこぶよ',beltL:'ひだりへ はこぶよ',fan:'うえに かぜを おくるよ',warp:'ふたつ おくと つながるよ',goal:'かごに はいると ゴール！',erase:'けしたい パーツを タップ',hopR:'みぎへ ぴょん！',hopL:'ひだりへ ぴょん！',pop:'あわで まっすぐ うえへ',bumper:'ぶつかった むきに はねかえすよ',note:'とおると おとが なるよ'};
  const newStart=STAGES.length;
  // Coordinates are centres. The optional sockets are suggestions, never a win condition.
  const R='hopR',L='hopL',U='pop',B='bumper',N='note',P='warp';
  function marker([t,x,y]){const d=dims(t);return {t,x:x-d.w/2,y:y-d.h/2};}
  function level(title,hint,x,y,gx,gy,fixed,plan=[]){
    STAGE_TITLES.push(title);
    STAGES.push({name:String(STAGES.length+1),hint,plan:plan.map(marker),sp:()=>({x,y}),
      build:()=>[...fixed,['star',gx,gy]].map(row=>({...marker(row),locked:true}))});
  }
  // The launch pads give a repeatable arc. Try a direction, then link two arcs.
  level('みぎへ ぴょん','みぎに とぶよ。ころがして みよう',160,64,400,328,[[R,160,360],[N,280,254]]);
  level('もどりみち','ひだりに とぶ だいを おこう',780,72,540,338,[[N,660,264]],[[L,780,370]]);
  level('おとの はし','もうひとつ みぎへ とぼう',184,66,664,354,[[R,184,386],[N,304,280],[N,544,280]],[[R,424,386]]);
  level('ふたつの やま','おんぷを ふたつ あつめてね',824,60,344,308,[[N,704,234],[N,464,234],['block',704,384],['block',464,384]],[[L,824,340],[L,584,340]]);
  // Elastic bumpers reverse an incoming ball. Portals preserve its velocity.
  level('グミの ちから','まるい グミで はねかえろう',260,220,260,62,[[B,260,434],[N,260,148]]);
  level('たかい おやつ','したに グミを おいて うえの おんぷへ',700,235,700,72,[[N,700,154],['plank',700,493]],[[B,700,426]]);
  level('おかしの トンネル','ワープの さきで はねよう',168,68,730,72,[[P,168,238],[P,730,248],[N,730,144]],[[B,730,433]]);
  level('ビスケット ばし','みぎに とんでから グミで うえへ',172,64,764,64,[[N,292,214],[P,412,288],[P,764,240],[N,764,152]],[[R,172,320],[B,764,430]]);
  level('あわに のって','あわに ふれると うえに すすむよ',468,244,468,64,[[U,468,348],[N,468,155]]);
  level('さんごの まど','ワープの でぐちに あわを おこう',192,80,704,92,[[N,192,196],[P,192,354],[P,704,284],[N,704,174]],[[U,704,365]]);
  level('うみの うた','あわで のぼって ワープの なかへ',168,258,702,82,[[P,168,130],[P,702,270],[N,702,169],[N,168,200]],[[U,168,362],[U,702,356]]);
  level('しんかいの たび','ひだりに ふたつ とんで あわを さがそう',824,68,145,67,[[N,704,249],[N,464,249],[P,344,323],[P,145,262],[N,145,144]],[[L,824,355],[L,584,355],[U,145,340]]);
  level('ながれぼし','みぎへ つないで ３つの おんぷを ならそう',120,60,840,334,[[N,240,260],[N,480,260],[N,720,260]],[[R,120,366],[R,360,366],[R,600,366]]);
  level('つきの むこう','はねて ワープ。つぎは ひだりへ',160,225,490,350,[[N,160,154],[P,160,85],[P,730,130],[N,610,276]],[[B,160,435],[L,730,382]]);
  level('ほしの はしご','あわで ワープへ。ふたつの やまを こえよう',128,246,790,338,[[P,128,110],[P,310,122],[N,430,264],[N,670,264],['block',430,380],['block',670,380]],[[U,128,358],[R,310,370],[R,550,370]]);
  level('にじの フィナーレ','４つの おんぷを あつめて ほしへ',120,62,835,65,[[N,240,220],[N,480,220],[P,600,294],[P,710,244],[N,710,176],[P,710,92],[P,835,252],[N,835,155]],[[R,120,326],[R,360,326],[B,710,446],[U,835,352]]);
  let history=[],drafts={},ghost=null,selectedPage=0;
  // Rail points use the board's 960 x 540 coordinates, independent of the screen.
  // Store only the sampled stroke. Drawing, erasing and motion share the same smoothed path.
  const railCache=new WeakMap();
  function validStroke(a){
    return Array.isArray(a)&&a.length>=4&&a.length<=1536&&a.length%2===0&&
      a.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=(i%2?FLOOR:W))&&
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
      b.rail=hit.rail;b.at=hit.at;b.smile=.32;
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
    if(pts.length&&Math.hypot(a-pts[pts.length-2],b-pts[pts.length-1])<(final?2:5))return;
    // Keep the whole gesture, including its end, even on a high sampling rate stylus.
    if(pts.length>=1536)pts.splice(2,pts.length-4,...pts.slice(2,-2).filter((_,i)=>i%4<2));
    pts.push(a,b);railCache.delete(pts);
  }
  function finishStroke(e){
    extendStroke(e,true);
    const {stroke:pts,before}=drag;drag=null;
    if(railShape(pts).length<22){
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
    say('せんを タップで ぎゃくむき！');
  }
  function makeRail(pts){return {t:'rail',x:pts[0],y:pts[1],pts};}
  // Finished rails are immutable. Reversing creates a new one, so undo can share points.
  function copyPart(p){return p.t==='rail'?p:{t:p.t,x:p.x,y:p.y};}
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
  const courseKey='asobi-koro-build-v1';
  const themes=['#139276','#ba4c59','#147ca0','#6249af'];
  const zone=()=>mode<0?0:mode<newStart?Math.floor(mode/7):Math.floor((mode-newStart)/4);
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
      const v=JSON.parse(localStorage.getItem(courseKey)||'{}');
      if(v.drafts)for(const [key,list] of Object.entries(v.drafts)){
        if(!Number.isInteger(+key)||+key< -1||+key>=STAGES.length||!Array.isArray(list))continue;
        drafts[+key]=list.filter(p=>p&&TOOLS.some(t=>t.id===p.t)&&!['erase','ball'].includes(p.t)&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&(p.t!=='rail'||validStroke(p.pts))).slice(0,160).map(p=>p.t==='rail'?makeRail(p.pts):copyPart(p));
      }
      if(Number.isInteger(v.mode)&&v.mode>=-1&&v.mode<STAGES.length)return v.mode;
    }catch(_){}
    return -1;
  }
  function snapshot(){return parts.filter(p=>!p.locked).map(copyPart);}
  function restore(arr){parts=parts.filter(p=>p.locked).concat(arr);balls=[];ghost=null;}
  function commit(before,keepBalls=false){
    if(JSON.stringify(before)===JSON.stringify(snapshot()))return;
    if(mode>=0&&!keepBalls)balls=[];
    history.push(before);if(history.length>40)history.shift();undoBtn.disabled=false;
    ghost=null;saveBuild();brief();
  }
  function cancelDrag(){if(drag?.stroke){drag=null;return;}if(drag){const active=balls;restore(drag.before);drag=null;balls=active;}}
  undoBtn.onclick=()=>{cancelDrag();if(history.length){restore(history.pop());saveBuild();brief();sfx('click');}undoBtn.disabled=!history.length;};
  function say(str){if(sys.textContent!==str)sys.textContent=str;}
  function notes(){return parts.filter(p=>p.t===N&&p.locked);}
  function brief(){
    const total=notes().length;
    const score=total?'♪ '+notes().filter(p=>balls[0]?.notes.has(p)).length+'/'+total+'　':'';
    say(score+(mode<0?toolsText[tool]:tool==='ball'?current().hint:toolsText[tool]));
  }
  function hint(){
    if(tool==='rail'){say('せんに ふれると やじるしへ！ なぞって のぼれるよ');return;}
    if(!hasLevel()){
      say(mode<0?'パーツを えらんで おこう。ゆびで ひっぱると うごくよ':current().hint+'　べつの みちでも OK！');
      return;
    }
    const missing=current().plan.find(t=>!parts.some(p=>p.t===t.t&&Math.hypot(p.x-t.x,p.y-t.y)<18));
    if(!missing){ghost=null;setTool('ball');say('ころがして おんぷを あつめよう！');return;}
    ghost=missing;setTool(ghost.t);say('てんせんを タップして '+TOOLS.find(t=>t.id===ghost.t).lbl+' を おこう');
  }
  hintBtn.onclick=hint;
  const map=document.createElement('dialog'),krMapBtn=$('#kr-map-btn');
  map.className='koro-book';map.setAttribute('aria-label','コースえらび');
  document.body.appendChild(map);
  function clearedStageCount(){return STAGES.filter((_,i)=>cleared[i]).length;}
  function showBook(page){
    const tile=i=>'<button data-kr-mode="'+i+'" class="'+(cleared[i]?'won ':'')+(mode===i?'here':'')+'"><b>'+(i+1)+'</b><span>'+STAGE_TITLES[i]+'</span>'+(cleared[i]?'<i>★</i>':'')+'</button>';
    const group=(z,from,to)=>'<section style="--zone:'+themes[z]+'"><h3 class="world'+z+'"><span>'+zones[z]+'</span></h3><div>'+STAGES.slice(from,to).map((_,i)=>tile(i+from)).join('')+'</div></section>';
    map.innerHTML='<header><strong>コロコロ　★ '+clearedStageCount()+' / '+STAGES.length+'</strong><button data-close>とじる</button></header>'+
      '<nav><button data-kr-mode="-1">じゆうに つくる</button><button data-book="0" aria-pressed="'+(!page)+'">1 〜 26</button><button data-book="1" aria-pressed="'+!!page+'">NEW　27 〜 42</button></nav>'+
      '<main>'+zones.map((_,z)=>page?group(z,newStart+4*z,newStart+4*z+4):group(z,z*7,Math.min(z*7+7,newStart))).join('')+'</main>';
    if(!map.open)map.showModal();map.scrollTop=0;
  }
  krMapBtn.onclick=()=>{cancelDrag();showBook(mode<0||hasLevel()?1:0);};
  map.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-book'))return showBook(+b.dataset.book);
    map.close();
    if(b.hasAttribute('data-kr-mode'))loadStage(+b.dataset.krMode);
  };
  function updateChips(){
    $('#kr-fresh').classList.toggle('hidden',mode>=0);
    krMapBtn.textContent='コース '+(mode<0?'えらび':String(mode+1))+' ▾';
    $('#kr-stars').textContent='★ '+clearedStageCount()+'/'+STAGES.length;
    $('#kr-label').textContent=mode<0?'じゆうに つくる':(mode+1)+'　'+STAGE_TITLES[mode];
    $('#scr-koro').style.setProperty('--biome',themes[zone()]);
  }
  function loadStage(m){
    cancelDrag();mode=m;balls=[];history=[];ghost=null;acc=0;undoBtn.disabled=true;
    parts=m<0?[]:current().build();spawnPt=m<0?{x:68,y:38}:current().sp();
    if(drafts[m])restore(drafts[m].map(p=>({...p})));
    else if(m<0)starter();
    updateChips();setTool('ball');setPage(hasLevel()?1:0);saveBuild();
  }
  function dims(t){
    if(t===R||t===L)return {w:96,h:32};
    if(t===B)return {w:62,h:62};
    if(t===N)return {w:44,h:44};
    if(t===U)return {w:52,h:52};
    if(t==='block')return{w:64,h:64};
    if(t==='plank')return{w:176,h:22};
    if(t==='tramp')return{w:132,h:26};
    if(t==='beltR'||t==='beltL')return{w:150,h:20};
    if(t==='fan')  return{w:84,h:26};
    if(t==='warp') return{w:46,h:46};
    if(t==='goal') return{w:82,h:58};
    if(t==='star') return{w:52,h:52};
    return{w:116,h:116}; // ramps
  }
  let scale=1,ox=0,oy=0,back=null;
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    W=960;H=540;FLOOR=H-12;
    const d=Math.min(window.devicePixelRatio||1,2);
    scale=Math.min(w/W,h/H);ox=(w-scale*W)/2;oy=(h-scale*H)/2;
    cv.width=Math.round(w*d);cv.height=Math.round(h*d);
    ctx.setTransform(scale*d,0,0,scale*d,ox*d,oy*d);
    if(!started){started=true;loadStage(readBuild());}
    back=null;
  }
  new ResizeObserver(resize).observe(stage);
  function point(e){const rect=cv.getBoundingClientRect();return{x:(e.clientX-rect.left-ox)/scale,y:(e.clientY-rect.top-oy)/scale};}
  function screenPoint(x,y){const r=cv.getBoundingClientRect();return [r.left+ox+x*scale,r.top+oy+y*scale];}
  function starter(){
    parts=[{t:'rampL',x:24,y:96},{t:'plank',x:140,y:212},{t:'rampL',x:314,y:212},
      marker([N,225,185]),marker([R,540,440]),marker([N,660,334]),{t:'goal',x:792,y:FLOOR-58}];
  }
  const tl=$('#kr-tools'),toolBtns={},sets=[['block','plank','rampL','rampR','tramp','beltR','beltL','fan'],[R,L,U,B,N,'warp','goal']];
  function setPage(n){
    selectedPage=n;
    for(const t of TOOLS){
      toolBtns[t.id].hidden=!['ball','rail','erase'].includes(t.id)&&(!sets[n].includes(t.id)||(mode>=0&&t.id==='goal'));
    }
    document.querySelectorAll('#kr-pages button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
    tl.scrollLeft=0;
  }
  function setTool(id){
    if(drag)cancelDrag();
    tool=id;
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
  $('#kr-next').onclick=()=>{win.classList.add('hidden');loadStage(mode<STAGES.length-1?mode+1:-1);};
  $('#kr-stay').onclick=()=>win.classList.add('hidden');
  $('#kr-reset').onclick=()=>{balls=[];brief();sfx('pop');};
  function resetLayout(original){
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
    if(mode>=0)balls=[];
    balls.push({x:clamp(x,14,W-14),y:clamp(y,16,FLOOR-16),vx:0,vy:0,r:14,spin:0,warpCd:0,notes:new Set(),trail:[],delay:0,smile:0});
    if(balls.length>8)balls.shift();brief();sfx('pop');
  }
  function hitPart(x,y){
    for(let i=parts.length-1;i>=0;i--){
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
    if(['block','plank','beltL','beltR','tramp','rampL','rampR'].includes(p.t)){
      for(const o of parts){
        if(o===p||!['block','plank','beltL','beltR','tramp','rampL','rampR'].includes(o.t))continue;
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
  cv.addEventListener('pointerdown',e=>{
    if(drag||e.button!==0||!started)return;
    const {x,y}=point(e);
    if(x<0||x>W||y<0||y>H)return;
    if(tool==='rail'){
      drag={pid:e.pointerId,stroke:[],before:snapshot()};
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
    if(drag.stroke){
      for(const sample of e.getCoalescedEvents?.()||[])extendStroke(sample);
      extendStroke(e);return;
    }
    const {x,y}=point(e);place(drag.p,x-drag.dx,y-drag.dy);
  });
  cv.addEventListener('pointerup',e=>{
    if(!drag||drag.pid!==e.pointerId)return;
    if(drag.stroke){finishStroke(e);return;}
    const prev=drag.before;drag=null;commit(prev);
  });
  ['pointercancel','lostpointercapture'].forEach(type=>cv.addEventListener(type,e=>{if(drag?.pid===e.pointerId)cancelDrag();}));
  window.addEventListener('blur',cancelDrag);
  function leave(){cancelDrag();map.close();win.classList.add('hidden');}
  function actionPart(b,p,d){
    const dx=b.x-p.x-d.w/2,dy=b.y-p.y-d.h/2,dist=Math.hypot(dx,dy);
    if(p.t===R||p.t===L){
      if(Math.abs(dx)<=48&&dy>=-30&&dy<=0&&b.vy>0){
        b.x=p.x+d.w/2;b.y=p.y-b.r;b.vx=p.t===R?400:-400;b.vy=-510;
        b.smile=.5;sfxThrottle('boing');
      }
    }else if(p.t===U&&dist<=39&&b.vy>=0&&b.delay<=0){
      b.x=p.x+d.w/2;b.vx=0;b.vy=-950;b.delay=.7;b.smile=.6;sfxThrottle('boing');
    }else if(p.t===B&&dist<=b.r+31&&dist>.001){
      const nx=dx/dist,ny=dy/dist,v=b.vx*nx+b.vy*ny;
      b.x+=nx*(b.r+31-dist);b.y+=ny*(b.r+31-dist);
      if(v<0){const boost=Math.max(1100,-v*1.05)-v;b.vx+=nx*boost;b.vy+=ny*boost;b.smile=.42;sfxThrottle('boing');}
    }else if(p.t===N&&dist<=39&&!b.notes.has(p)){
      b.notes.add(p);b.smile=.5;
      if(PREF.sound)try{const f=523.25*2**([0,4,7,12][(b.notes.size-1)%4]/12);tone(f,0,.32,'sine',.13,ac().currentTime);}catch(_){}
      brief();
    }
  }
  /* --- physics --- */
  function colBox(b,x,y,w,h,rest,fric,tr,belt){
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
      if(tr&&ny<-0.6){
        b.vy=-Math.min(1290,Math.max(Math.abs(b.vy)*1.12,540));
        b.smile=.45;
        sfxThrottle('boing');
        return;
      }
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
    if([R,L,B,N,U].includes(p.t)){actionPart(b,p,d);return;}
    if(p.t==='block'){colBox(b,p.x,p.y,d.w,d.h,0.3,0.997,false);}
    else if(p.t==='plank'){colBox(b,p.x,p.y,d.w,d.h,0.25,0.997,false);}
    else if(p.t==='tramp'){colBox(b,p.x,p.y,d.w,d.h,0.3,0.997,true);}
    else if(p.t==='beltR'){colBox(b,p.x,p.y,d.w,d.h,0.2,0.997,false,1);}
    else if(p.t==='beltL'){colBox(b,p.x,p.y,d.w,d.h,0.2,0.997,false,-1);}
    else if(p.t==='fan'){colBox(b,p.x,p.y,d.w,d.h,0.3,0.99,false);}
    else if(p.t==='goal'){
      colBox(b,p.x,p.y,9,d.h,0.2,0.99,false);
      colBox(b,p.x+d.w-9,p.y,9,d.h,0.2,0.99,false);
      colBox(b,p.x,p.y+d.h-8,d.w,8,0.1,0.9,false);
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
  function step(dt){
    var i,j;
    for(i=0;i<balls.length;i++){
      var b=balls[i];
      b.delay-=dt;b.smile-=dt;
      if(!PREF.calm&&(!b.trail.length||Math.hypot(b.x-b.trail[b.trail.length-1].x,b.y-b.trail[b.trail.length-1].y)>10)){
        b.trail.push({x:b.x,y:b.y});if(b.trail.length>9)b.trail.shift();
      }
      if(ride(b,dt)){
        for(const p of parts)if(p.t===N)actionPart(b,p,dims(N));
        continue;
      }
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
      // ファンの かぜ (上むきエレベーター)
      for(j=0;j<parts.length;j++){
        var fp=parts[j];
        if(fp.t!=='fan')continue;
        var fd=dims('fan');
        if(b.x>fp.x-6&&b.x<fp.x+fd.w+6){
          var dyF=fp.y-b.y;
          if(dyF>0&&dyF<320){
            b.vy-=2600*dt;
            if(b.vy<-760)b.vy=-760;
          }
        }
      }
      // ワープ (2こで1くみ、おいたじゅん)
      if(b.warpCd>0)b.warpCd-=dt;
      if(b.warpCd<=0||hasLevel()){
        var warps=[];
        for(j=0;j<parts.length;j++)if(parts[j].t==='warp')warps.push(parts[j]);
        for(j=0;j+1<warps.length;j+=2){
          var wa=warps[j],wb=warps[j+1];
          if(b.warpCd>0&&b.lastWarp===wa)continue;
          var ax=wa.x+23,ay=wa.y+23,bx2=wb.x+23,by2=wb.y+23;
          var da=(b.x-ax)*(b.x-ax)+(b.y-ay)*(b.y-ay);
          var db=(b.x-bx2)*(b.x-bx2)+(b.y-by2)*(b.y-by2);
          if(da<28*28||db<28*28){
            b.x=da<28*28?bx2:ax;b.y=da<28*28?by2:ay;
            // In the new puzzles a tunnel drops the ball straight out. Older courses keep momentum.
            if(hasLevel()){b.vx=0;b.vy=65;b.delay=0;}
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
            if(notes().some(p=>!b3.notes.has(p))){say('♪ まだの おんぷを とおってみよう');continue;}
            b3.dead=true; got=true; stars++;

            CONF.burst(...screenPoint(sx,sy),55);
          }
        }
      }
    }
    if(got){
      sfx('yay');
      if(mode>=0){
        if(!cleared[mode]){PLAY_STARS.earn('koro','stage:'+mode,1);cleared[mode]=true;saveCleared();}
        updateChips();
        $('#kr-ovl-txt').textContent='★ '+(mode+1)+'　'+STAGE_TITLES[mode]+'　クリア！';
        $('#kr-next').textContent=(mode<STAGES.length-1)?'つぎの ステージ ▶':'🛠 フリーで あそぶ';
        $('#kr-ovl').classList.remove('hidden');
      }
    }
    balls=balls.filter(function(b2){return !b2.dead;});
  }
  var acc=0;
  function tick(dt){
    if(!started||PlayLevel.paused()||map.open||!win.classList.contains('hidden'))return;
    acc=Math.min(.08,acc+dt*[.62,1,1.28][PlayLevel.value('koro')+1]);
    var st=1/120,n=0;
    while(acc>=st&&n<10){if(!drag)step(st); acc-=st; n++;}
    draw();
  }
  function drawPart(p){
    var d=dims(p.t);
    if([R,L,B,N,U].includes(p.t)){badge(ctx,p.t,p.x+d.w/2,p.y+d.h/2,balls.some(b=>b.notes.has(p)));return;}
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
    }else if(p.t==='tramp'){
      ctx.fillStyle='#f48fb1'; rr(ctx,p.x,p.y,d.w,d.h,10); ctx.fill();
      ctx.strokeStyle='#c2185b'; ctx.lineWidth=2;
      for(var i=1;i<5;i++){
        ctx.beginPath(); ctx.moveTo(p.x+i*d.w/5,p.y+4); ctx.lineTo(p.x+i*d.w/5,p.y+d.h-4); ctx.stroke();
      }
    }else if(p.t==='beltR'||p.t==='beltL'){
      var dir=(p.t==='beltR')?1:-1;
      ctx.fillStyle='#546e7a'; rr(ctx,p.x,p.y,d.w,d.h,10); ctx.fill();
      ctx.strokeStyle='#cfd8dc'; ctx.lineWidth=2.5;
      var off=((Date.now()/40)%22)*dir;
      for(var bx3=14;bx3<d.w-8;bx3+=22){
        var ax2=p.x+((bx3+off)%(d.w-16)+(d.w-16))%(d.w-16)+8;
        ctx.beginPath();
        ctx.moveTo(ax2-4*dir,p.y+4); ctx.lineTo(ax2+4*dir,p.y+d.h/2); ctx.lineTo(ax2-4*dir,p.y+d.h-4);
        ctx.stroke();
      }
    }else if(p.t==='fan'){
      ctx.fillStyle='#4dd0e1'; rr(ctx,p.x,p.y,d.w,d.h,8); ctx.fill();
      ctx.strokeStyle='#00838f'; ctx.lineWidth=2; rr(ctx,p.x,p.y,d.w,d.h,8); ctx.stroke();
      var ph=(Date.now()/300)%1;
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
      ctx.rotate((Date.now()/400)%6.29);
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
  function badge(c,t,x,y,lit){
    c.save();c.translate(x,y);
    const color=t===B?'#dd468b':t===U?'#049fc2':t===N?(lit?'#129068':'#754cd0'):t===R?'#008c78':'#2863c3';
    const pad=t===R||t===L;
    c.fillStyle=color;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();
    if(pad)rr(c,-48,-16,96,32,14);else c.arc(0,0,t===B?31:t===U?26:22,0,7);
    c.fill();c.stroke();
    if(pad){
      if(t===L)c.scale(-1,1);
      c.lineCap='round';c.lineJoin='round';c.lineWidth=4;
      for(const n of [-18,0,18]){
        c.beginPath();c.moveTo(n-6,-6);c.lineTo(n+5,-6);c.lineTo(n+5,5);c.moveTo(n+5,-6);c.lineTo(n-6,5);c.stroke();
      }
    }else{
      c.strokeStyle='#ffffff86';c.lineWidth=3;c.beginPath();c.arc(0,0,t===B?24:t===U?20:17,3.4,4.8);c.stroke();
      c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';c.font='900 32px sans-serif';
      c.fillText(t===B?'✦':t===U?'↑':lit?'✓':'♪',0,1);
    }
    c.restore();
  }
  function ToolIcon(canvas,t){
    const c=canvas.getContext('2d');c.translate(56,35);
    if(t==='ball'){face(c,0,0,33);return;}
    if(t==='rail'){drawRail(c,[-42,13,-21,-17,7,-5,21,13,40,-15]);return;}
    if([N,B,U,R,L].includes(t)){if(t===N)c.scale(1.3,1.3);badge(c,t,0,0,false);return;}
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
    for(const p of parts)if(p.t!=='rail'&&p.t!==N&&p.t!=='star'&&p.t!=='goal')drawPiece(p);
    for(const p of parts)if(p.t==='rail')drawRail(ctx,p.pts,balls.some(b=>b.rail===p));
    if(drag?.stroke)drawRail(ctx,drag.stroke,false,true);
    for(const p of parts)if(p.t===N||p.t==='star'||p.t==='goal')drawPiece(p);
    if(!balls.length)face(ctx,spawnPt.x,Math.max(22,spawnPt.y),22);
    if(ghost){
      const d=dims(ghost.t);
      ctx.save();ctx.globalAlpha=.48;drawPart(ghost);ctx.globalAlpha=1;
      ctx.setLineDash([8,6]);ctx.lineWidth=4;ctx.strokeStyle='#302753';rr(ctx,ghost.x-7,ghost.y-7,d.w+14,d.h+14,13);ctx.stroke();ctx.restore();
    }
    for(const b of balls){
      if(!PREF.calm)for(let i=0;i<b.trail.length;i++){
        const q=b.trail[i];ctx.fillStyle='#fffc';ctx.beginPath();ctx.arc(q.x,q.y,1+i*.55,0,7);ctx.fill();
      }
      face(ctx,b.x,b.y,17,b);
    }
  }
  return {resize,tick,leave,dbg:()=>({balls,parts,mode,W,H,FLOOR,scale,ox,oy,spawnPt,ghost})};
};
