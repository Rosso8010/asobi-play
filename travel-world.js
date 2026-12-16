/* Illustrated landscapes for the 100 chapters. All art is local vector geometry. */
(function(root){
 'use strict';
 // sky, horizon, far ridge, near ridge, floor, path, landmark
 const worlds=[
 ['つるのジャングル','8be4db','fff9c2','78c6a0','248e78','14695b','ffe292','jungle'],
 ['雲の上の王国','5aa9ee','f2fbff','c2e4ff','96caf6','779cdb','ffffff','clouds'],
 ['もくもく火山','734f81','ffa35c','bc6264','773e54','432f49','ffbb5c','volcano'],
 ['きらめく氷山','59b6e4','e9feff','a1dcf5','5cb7df','357cb6','edffff','ice'],
 ['サンゴの海','1275b9','3fdad1','329fc3','155a92','123f79','fcdfa2','reef'],
 ['サボテンの砂漠','58c7df','fff2b6','eda35c','e67442','bc5340','ffe29b','desert'],
 ['きのこの森','90c9b6','fff4b9','87b890','537d6c','344d58','ffdc91','mushroom'],
 ['さくらの里','a8dcf5','fff6f0','d2afcd','bf769d','8a607d','ffe0eb','cherry'],
 ['おかしの谷','e6abed','fff1c9','faadbf','d17799','925777','ffe6b3','candy'],
 ['星くずの宇宙','151d53','804da0','6b589d','46326e','2e2256','ffde83','space'],
 ['からくり工場','779bb5','ffddb0','8f99a2','596278','313d5d','ffcc75','gear'],
 ['ひまわり高原','6cc8f1','fff8ce','a5cb73','72af56','3e825a','ffe49c','flowers'],
 ['水晶のどうくつ','252955','7358a0','694a8b','41376c','212042','75f4ff','crystal'],
 ['月夜の竹林','263b6d','8595be','3b7281','205765','173849','ebeea1','bamboo'],
 ['風車の丘','7ccde8','ffffe0','b6d987','73b675','3e876e','ffdf9b','wind'],
 ['夕やけの港','c2668f','ffd77b','c57972','694c76','48426e','ffc98b','harbor'],
 ['かぼちゃの村','513b75','ffa758','9b5762','5e4354','342644','ffc560','pumpkin'],
 ['虹のたき','70c6dc','f8ffd1','86c6a1','478f7d','216f71','ffec9b','falls'],
 ['音の遊園地','6878ce','ffc4bd','a080c6','68549c','383d78','ffe598','fair'],
 ['ひかりのお城','71b9e3','fff0be','a7c8be','649785','32697c','ffe389','castle']
 ];
 const times=['','あさやけ','夕ぐれ','月あかり','オーロラ'];
 const title=page=>[times[Math.floor(page/20)],worlds[page%20][0]].filter(Boolean).join('の ');
 function course(page){
   let seed=(page+1)*98731;
   const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
   let x=50;
   return Array.from({length:10},(_,i)=>({
     x:i===0?x:(x+=78+Math.round(rand()*36)),y:Math.round(60+(i%2?1:-1)*(4+rand()*10))
   }));
 }

 const circ=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const p=(d,c,b='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${b}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const wire=(d,c,w=4)=>p(d,'none',c,w);
 const g=(x,y,s,body,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${body}</g>`;
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const white='#fff',gold='#ffca49',red='#f56551',pine='#176d63',mint='#55c788';
 const cloud=c=>box(-80,-16,160,32,c,16)+circ(-32,-14,29,c)+circ(10,-28,38,c)+circ(45,-8,24,c);
 const shine=c=>p('M0-14Q2-2 11 0Q2 2 0 14Q-2 2-11 0Q-2-2 0-14',c);
 const flag=c=>wire('M0 0V-45','#553e52',4)+p('M2-45L42-32L2-19Z',c);
 const tree=(c,d)=>p('M-10 0L-5-110H5L13 0Z','#845338')+circ(-23,-93,35,d)+circ(24,-95,40,d)+circ(0,-133,46,c)+circ(-25,-123,25,c)+circ(33,-108,24,c);
 const palm=()=>wire('M0 0Q-35-75 0-151','#985c35',18)+many(7,i=>g(0,-150,.96,p('M0 0Q29-65 102-4L78-7L78 1L50-8L55 1Z',i%2?pine:mint),i*37-117))+circ(1,-144,12,'#96552b')+circ(-17,-141,10,'#b26032');
 const crystal=(c)=>p('M-24 0L-31-91L0-143L32-90L23 0Z',c)+p('M0-143L32-90L23 0H5L10-89Z','#2247ae55')+p('M-31-91L0-143L10-89Z','#ffffffcd')+wire('M-21-79L-18-32','#ffffff9b',6);
 const wheel=(n,r,c)=>many(n,i=>g(0,0,1,box(-7,-r,14,r,c,5),i*360/n));
 function prop(k,c,d){
   switch(k){
    case 'jungle':return palm()+g(16,-205,.9,oval(0,0,22,34,'#244963')+circ(0,-24,22,'#294664')+oval(5,-4,15,26,'#ffeab8')+p('M5-27Q56-49 54-14L6-12Z','#ffaf35')+circ(1,-31,4,'#172136'));
    case 'clouds':return g(0,-166,1,wire('M-37 17L-14 72H14L37 17','#80534d',4)+box(-18,67,36,25,'#92512c',4)+p('M0-66C-86-66-67 10-21 46H21C67 10 86-66 0-66',red)+p('M0-66C-35-63-36-8-9 46H9C36-8 35-63 0-66',gold)+oval(-30,-38,7,12,'#fff9'));
    case 'volcano':return p('M-150 0L-38-163H38L150 0Z','#553550')+p('M-64-124L-38-163H38L73-112L31-139L46-56L0-134L-56-58L-27-138Z','#ff6241')+oval(0,-164,39,9,'#ffda4f')+many(5,i=>circ((i%2?1:-1)*(8+i*5),-186-i*21,16+i*4,'#574665a6'))+many(4,i=>circ(-51+i*29,-208+i%3*16,4,gold));
    case 'ice':case 'crystal':return g(-27,0,.82,crystal(k==='ice'?white:'#ff96e7'),-23)+crystal(k==='ice'?'#c9f7ff':'#72e8fc')+g(33,0,.7,crystal(k==='ice'?'#b6e9ff':'#aa99ff'),21)+g(19,-109,1,shine(white));
    case 'reef':return wire('M0 0V-143M0-64Q-49-53-49-108M0-92Q45-82 45-138M-50-80L-75-109','#ff8674',19)+g(14,-176,1,p('M-26 0L-57-17V17Z',gold)+oval(0,0,34,22,gold)+wire('M0-18V18',white,9)+circ(19,-6,4,d));
    case 'desert':return wire('M0 0V-149M0-46Q-54-42-54-77V-98M0-85Q47-82 47-113V-132',pine,25)+wire('M-6-23V-135',mint,4)+circ(0,-165,12,red);
    case 'mushroom':return box(-21,-100,42,100,'#ffeac1',17)+p('M-77-65Q0-245 77-65Q0-39-77-65',red)+circ(-30,-97,11,white)+circ(12,-119,15,white)+circ(41,-80,8,white)+box(-9,-32,18,32,'#855354',9);
    case 'cherry':return tree('#ffbfdb','#ed89b1')+many(6,i=>circ((i-3)*16,-121+Math.cos(i*4)*18,6,'#fff4fb'));
    case 'candy':return wire('M0 0L0-107','#fff6d2',14)+circ(0,-125,59,'#fff5ed')+wire('M-53-127A53 53 0 1 1 1-73A39 39 0 1 1 42-113A27 27 0 1 1 12-142Q-5-139 4-125','#ff6889',14);
    case 'space':return g(0,-123,1,circ(0,0,58,'#e99279')+wire('M-50-13Q0 0 54-9','#ffcc84',13)+p('M-57-6C-179 10-20 47 88 9Q118-5 56-8Q109 9 9 14Q-123 19-57-6','#ffe791'),-20);
    case 'gear':return box(-9,-120,18,120,c)+g(0,-116,1,wheel(12,83,gold)+circ(0,0,64,'#e99749')+circ(0,0,43,'#ffce67')+circ(0,0,22,d));
    case 'flowers':return wire('M0 0V-122',pine,11)+g(0,-110,1,wheel(15,62,gold)+circ(0,0,33,'#955733')+circ(-8,-8,10,'#c88248'))+g(15,-38,1,oval(0,0,30,11,pine),-33);
    case 'bamboo':return many(3,i=>g((i-1)*36,0,1,box(-7,-202,14,202,i%2?mint:pine,6)+many(4,j=>box(-10,-49*j-37,20,6,'#9ad88f',2))+p('M0-139Q16-161 54-160L10-130Q37-130 42-110Z',mint),i*8-9));
    case 'wind':return p('M-38 0L-24-116H24L38 0Z','#fff5dc')+p('M-40-115L0-163L40-115Z',red)+g(0,-114,1,many(4,i=>g(0,0,1,p('M0 0V-84H20V-28Z',white,'#947858',2),i*90+30))+circ(0,0,9,red));
    case 'harbor':return p('M-33 0L-21-166H21L33 0Z',white)+box(-25,-124,50,31,red)+box(-29,-57,58,31,red)+box(-29,-175,58,28,gold)+p('M-42-175L0-210L42-175Z',red)+p('M18-163L235-228V-115Z','#fffacd59');
    case 'pumpkin':return wire('M0-73Q-10-117 12-126',pine,13)+oval(0,-54,78,56,'#f18023')+oval(0,-54,40,56,'#ffb030')+p('M-45-56L-28-82L-13-56ZM13-56L28-82L45-56ZM-34-39Q0-23 34-39Q0 4-34-39','#633051');
    case 'falls':return box(-62,-178,124,178,'#308e9b',9)+p('M-32-178H30Q24-110 45 0H-47Z','#89eeff')+wire('M-20-169L-29-10M13-164L27-22',white,6)+cloud('#e0fffd');
    case 'fair':return wire('M-40 0L0-118L40 0',white,9)+g(0,-118,1,circ(0,0,84,'#fffc')+circ(0,0,78,d)+many(10,i=>g(0,0,1,wire('M0 0V-86',white,4)+circ(0,-82,14,i%2?gold:red),36*i))+circ(0,0,19,gold));
    default:return g(0,-64,1.65,root.TravelArt?.castle||'');
   }
 }
 function view(page){
   const [,top,light,far,near,floor,path,k]=worlds[page%20],season=Math.floor(page/20);
   const h='#'+near,b='#'+floor,a='#'+far;
   const sky=['#'+top,'#f59791','#f37d78','#212a68','#17356c'][season],horizon=['#'+light,'#fff2bf','#ffb172','#9d93c9','#5cd9bf'][season];
   const stars=season>2||['space','bamboo','crystal'].includes(k);
   const hill=(y,c)=>p('M-100 570V'+y+many(7,i=>'q100 '+(-100+Math.cos(i*2+page)*56)+' 200 0')+'V570Z',c);
   const fit=body=>'<g class="scenery">'+body+'</g>';
   const decor=fit(prop(k,h,b));
   const skyArt=(stars?many(34,i=>g(12+(i*173)%995,17+(i*83)%230,.18+(i%5)*.085,shine('#fffae1'))):'')+
     (season===4?wire('M-90 150Q200-60 455 105T1140 43','#9affa85c',65):'')+
     (k==='reef'?many(20,i=>circ(i*131%1000,i*71%380,3+i%6,'#c6ffff6b')):g(735,94,1,fit(circ(0,0,63,'#fffded44')+circ(0,0,49,stars?'#fffada':'#ffea94'))))+
     (['reef','space','crystal'].includes(k)?'':g(191,100,.9,cloud('#ffffffac'))+g(592,147,.58,cloud('#ffffffa0'))+g(936,67,.74,cloud('#fff9')));
   const special=k==='falls'?['#f88785','#ffe488','#63cdad','#90cfff'].map((c,i)=>wire('M390 270a188 188 0 0 1 376 0',c,50-12*i)).join(''):
     k==='ice'?many(6,i=>g(i*175+65,318,.9+i%3*.34,p('M-135 0L0-164L129 0Z','#94cdea')+p('M-80-66L0-164L69-79L15-98L-7-68L-41-91Z',white))):
     k==='jungle'?many(8,i=>g(i*148-20,274,.8+i%3*.23,fit(tree('#59b488','#35967e')))):
     k==='clouds'?many(10,i=>g(i*121,260+i%2*55,1.45,cloud('#f4faff'))):'';
   let scene=skyArt+hill(258,a)+special+hill(333,h)+g(820,320,1.16,decor)+g(123,349,.85,decor)+hill(458,b);
   if(k==='jungle'||k==='bamboo')scene+=many(4,i=>g(i%2?956:35,0,1,wire('M-30-10Q10 224 78-30',pine,5)+many(5,j=>g(0,j*22,.88,oval(0,0,24,9,j%2?mint:pine),j%2?25:-25)),i*17));
   if(k==='clouds')scene+=many(9,i=>g(128*i,514+i%2*16,1.46,cloud(white)));
   if(k==='volcano')scene+=p('M0 476Q169 452 390 498T1000 464V540H0Z','#e84835')+wire('M-15 481Q169 452 390 498T1010 464','#ffb43d',13);
   if(k==='ice'||k==='crystal')scene+=many(5,i=>g(22+i*241,556,.46+.32*(i%2),decor));
   if(k==='cherry'||k==='flowers'||k==='mushroom')scene+=many(18,i=>g(i*61,540,.25+.19*(i%2),decor));
   scene+=many(24,i=>g((i*239+31)%1000,412+i*47%110,(i%3)*.17+.4,shine(i%2?'#fff8':'#ffe090')));
   return `<svg class="trip-view" viewBox="0 0 1000 540" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="trip-sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".66" stop-color="${horizon}"/></linearGradient></defs>${box(0,0,1000,540,'url(#trip-sky)')}${scene}</svg>`;
 }
 // Each crossing has its own mounting, finish and name. The objects belong to the 20 landscapes.
 const objects=['みつばの はっぱ','くもの はね','ほのおの ルビー','ゆきの けっしょう','しんじゅの かい','サボテンの はな','みずたま きのこ','さくらの はな','うずまき キャンディ','わっかの ほし','おうごんの はぐるま','ひまわり','すいしょうの かけら','たけの ふえ','かざぐるま','いかり','かぼちゃ ランタン','にじの しずく','おんぷ','おしろの かぎ'];
 const finishes=['','あさひの ','あかねの ','つきの ','オーロラの '];
 const stories=['あめが やむと、つるの さきで きらり。','くもの すきまから ふわりと おちてきたよ。','ひやすと あかい ひかりが のこったよ。','ひかりに かざすと ６ほんの うでが みえるよ。','なみの おとを そっと しまって おこう。','すなの うえに ひとつだけ さいていたよ。','かさの もよう、いくつ あるかな？','はるの かぜが とどけて くれたよ。','まんなかまで ぐるぐる たどれるかな？','わっかを すべって うちゅうを ひとまわり。','かちっ かちっ。なにを うごかすのかな？','おひさまに むかって せのびしたよ。','どうくつの おくで ひかりを みつけたよ。','たぬきが おしえてくれた つきよの うた。','おかの てっぺんで かぜを つかまえたよ。','ふねを とめて、ゆうやけを みたよ。','くらい よみちも これで あかるいね。','たきの しぶきに にじが かかったよ。','かんらんしゃの てっぺんで きこえた おと。','どんな とびらが ひらくかな？'];
 function treasure(page){
   const k=page%20,j=Math.floor(page/20);
   return {name:finishes[j]+objects[k],story:stories[k],title:title(page),series:j};
 }
 function medal(page){
   const k=page%20,j=Math.floor(page/20);
   const [rim,shade,lace]=[['#ffcf50','#b96323','#ff795a'],['#ffb590','#c25265','#e44a81'],['#ff8263','#9b4265','#ffdc69'],['#b2c9ff','#50518c','#787bde'],['#78eadb','#147b98','#96a2ff']][j];
   const leaf=(a,s)=>g(0,26,s,p('M0 0Q-43-28 0-67Q41-37 0 0','#26b794')+p('M0 0V-67Q41-37 0 0','#148571')+wire('M0-3V-54M0-20L-12-34M0-33L11-46','#dcfb86',3),a);
   const petals=(n,c)=>many(n,i=>g(0,0,1,oval(0,-20,10,17,c)+oval(-3,-25,3,7,'#fff7'),i*360/n));
   const petalGold=circ(0,0,10,gold)+circ(-3,-3,4,'#fff9a8');
   let toy;
   switch(k){
     case 0:toy=leaf(-51,.72)+leaf(51,.72)+leaf(0,1)+wire('M0 22L0 35',pine,6);break;
     case 1:toy=g(0,0,1,p('M0 31Q-43-27 0-40Q21-37 18-10L7 3L18-1Q12 26 0 31','#faffff','#648cce',3)+p('M0 31Q16 4 0-38Q2 7-12 13','#bddafa')+wire('M0-25V39M0-5L-11-15M0 15L10 5','#74aecb',3),36);break;
     case 2:toy=p('M-38-8L-22-28H22L38-8L0 35Z','#e13a42')+p('M-38-8H38L22-28H-22Z','#ff8972')+p('M-16-8L0 35L17-8Z','#ff6246')+p('M-16-8L0-28L17-8Z','#ffe388')+p('M17-8H38L0 35','#b71b49')+wire('M-27-12L-17-22H-12',white,4);break;
     case 3:toy=many(6,i=>g(0,0,1,wire('M0 0V-35M-10-27L0-17L10-27','#3c9ce0',6)+circ(0,-35,4,'#81e1f6'),i*60))+circ(0,0,10,'#63cfec')+circ(0,0,5,white);break;
     case 4:toy=many(7,i=>g(0,23,1,oval(0,-28,10,28,i%2?'#ec7295':'#ffa9ae'),(i-3)*13))+oval(0,20,24,10,'#c0598a')+circ(0,10,14,white)+circ(4,14,7,'#d3ddff');break;
     case 5:toy=wire('M0 30V-22M0 15Q-25 15-25-6M0 5Q25 5 25-15',pine,15)+wire('M-3 25V-16',mint,4)+g(0,-25,.46,petals(6,'#ec7295')+petalGold);break;
     case 6:toy=box(-12,-5,24,40,'#ffcf7d',9)+p('M-34 4Q0-70 34 4Q0 18-34 4',red)+circ(-14,-5,6,white)+circ(3,-20,7,white)+circ(16,0,4,white);break;
     case 7:toy=many(5,i=>g(0,0,1,p('M0 0Q-25-12-9-35L0-29L9-35Q25-12 0 0','#fa80a6')+wire('M0 0V-16','#ffe3d7',3),i*72))+petalGold;break;
     case 8:toy=g(0,0,1,wire('M0-3V38','#945249',8)+circ(0,-9,28,'#ef4779')+wire('M-23-9A23 23 0 1 1 0 14A17 17 0 1 1 17-4A11 11 0 1 1 1-14Q-6-9 1-6','#fff6dd',6),25);break;
     case 9:toy=g(0,54,.44,prop('space'));break;
     case 10:toy=wheel(10,38,'#d58622')+circ(0,0,30,gold)+circ(0,0,17,'#a9572c')+circ(0,0,11,'#fff1c1');break;
     case 11:toy=petals(12,gold)+circ(0,0,18,'#96502c')+many(8,i=>g(0,0,1,circ(0,-11,2,'#e79c54'),i*45));break;
     case 12:toy=g(-14,28,.36,crystal('#fc81c0'),-20)+g(14,28,.34,crystal('#6bdaec'),22)+g(0,29,.49,crystal('#9674e4'));break;
     case 13:toy=g(0,0,1,box(-9,-37,18,74,'#5eae5a',4)+box(-7,-34,4,68,'#c1e881',2)+many(3,i=>box(-11,-31+i*27,22,5,'#eeaa3a',2))+many(4,i=>circ(1,-17+i*11,3,'#224e54')),40);break;
     case 14:toy=wire('M0 2V37','#83504c',6)+many(4,i=>g(0,0,1,p('M0 0L-33-16L0-35Z',[red,gold,mint,'#669ce2'][i])+p('M0 0L-33-16L-10-16Z','#0002'),i*90))+circ(0,0,7,'#fff');break;
     case 15:toy=circ(0,-25,12,'#40649c')+circ(0,-25,6,white)+wire('M0-13V30M-17-6H17M-29 9Q0 51 29 9','#40649c',8)+p('M-38 16L-33 0L-17 9ZM38 16L33 0L17 9Z','#40649c');break;
     case 16:toy=g(0,27,.46,prop('pumpkin'));break;
     case 17:toy=p('M0-39C-6-21-33-8-27 13C-20 44 20 44 27 13C33-8 6-21 0-39','#2bbdd9')+many(3,i=>wire('M-22 '+(7+i*6)+'Q0 '+(-15+i*6)+' 22 '+(7+i*6),[red,gold,'#b0ffbe'][i],5))+oval(-9,-11,4,9,'#fffd');break;
     case 18:toy=wire('M-16 16V-21L24-30V6','#6d4cbe',8)+wire('M-16-11L24-20','#9979db',5)+oval(-24,18,13,11,'#c75ba4')+oval(15,10,13,11,'#745ad2');break;
     default:toy=g(0,0,1,wire('M0-9V38M0 29H14M0 17H9','#c07c16',9)+circ(0,-19,20,'#ed9c17')+circ(0,-19,15,gold)+g(0,-19,.85,shine(white)),-38);
   }
   const border=many(12,i=>g(0,0,1,circ(0,-44,2,'#fff9'),i*30));
   const pin=[circ(0,0,5,white),g(0,0,.7,shine(white)),p('M0-6L6 0L0 6L-6 0Z',white),circ(0,0,6,white)+circ(3,-2,5,shade),many(5,i=>g(0,0,1,circ(0,-4,3,white),72*i))][j];
   return '<svg class="charm" viewBox="-62 -60 124 132" aria-hidden="true">'+
     g(0,0,1,p('M-30 27L-37 65L-16 56L0 69L16 56L37 65L30 27',lace,white,3)+wire('M-18 36L-23 54M18 36L23 54','#fff8',3))+
     circ(0,3,53,white)+circ(0,3,50,shade)+circ(0,0,50,rim)+border+circ(0,0,40,shade)+circ(0,1,39,'#fffae9')+toy+
     circ(0,46,10,shade)+g(0,46,1,pin)+g(-40,-28,.91,shine(white))+g(39,23,.62,shine(white))+'</svg>';
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={worlds,title,course,view,treasure,medal};return;}
 root.TravelWorld={worlds,course,title,view,treasure,medal};
})(typeof window==='undefined'?globalThis:window);
