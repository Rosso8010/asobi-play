(function(root){
 'use strict';
 function wrap(n){return((n%1440)+1440)%1440;}
 function label(n){n=wrap(n);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
 function model(target,initial){
  if(!Number.isInteger(target)||target<0||target>=1440||target%5||!Number.isInteger(initial)||initial%5)throw Error('時計は５分刻みの時刻を指定してください');
  var total=initial,held=false,restAt=null,done=false;
  return {target:target,value:function(){return wrap(total);},angles:function(){return{minute:total*6,hour:total*.5};},press:function(){held=true;restAt=null;},shift:function(direction){if(done)return;if(direction!==1&&direction!==-1)throw Error('時計の向きが不正です');total+=direction*5;restAt=null;},release:function(now){held=false;restAt=wrap(total)===target?now:null;},progress:function(now){return restAt===null||held?0:Math.max(0,Math.min(1,(now-restAt)/2000));},check:function(now){if(done||held||restAt===null||wrap(total)!==target||now-restAt<2000)return false;done=true;return true;}};
 }
 function parse(text){var m=/^(\d{1,2}):(\d{2})$/.exec(text||'');return m&&+m[1]<24&&+m[2]<60&&+m[2]%5===0?+m[1]*60+(+m[2]):null;}
 function create(options){
  var clock=options.clock,rng=options.rng||Math.random,params=new URLSearchParams(location.search),specified=parse(params.get('clockTarget')),target=specified===null?Math.floor(rng()*24)*60+Math.floor(rng()*12)*5:specified,offset=(options.pace<0?[-10,-15,5,10,15,-5]:options.pace>0?[-355,195,235,-250,285,-315]:[-125,-85,-55,65,95,135])[Math.floor(rng()*6)],m=model(target,target+offset),alive=true,finished=false,repeat=null,heldDir=0,rootNode,hourHand,minuteHand,readout,meter,message,buttons=[];
  function node(tag,cls,text){var e=document.createElement(tag);e.className=cls||'';if(text!==undefined)e.textContent=text;return e;}
  function svgNode(tag,attrs){var e=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.keys(attrs||{}).forEach(function(k){e.setAttribute(k,attrs[k]);});return e;}
  function draw(){if(!rootNode)return;var value=m.value(),angles=m.angles();rootNode.dataset.minutes=String(value);rootNode.dataset.target=String(target);hourHand.setAttribute('transform','rotate('+angles.hour+' 160 160)');minuteHand.setAttribute('transform','rotate('+angles.minute+' 160 160)');readout.textContent=(value<720?'午前 ':'午後 ')+(Math.floor(value/60)%12||12)+':'+String(value%60).padStart(2,'0');readout.setAttribute('aria-label','いまの時刻 '+readout.textContent);}
  function clearRepeat(){if(repeat!==null)clock.clearTimeout(repeat);repeat=null;}
  let settleTimer=null,pressed=null,owner=null;
  function settle(){
    if(!alive||finished||!rootNode)return;
    const progress=m.progress(clock.now());
    meter.firstChild.style.width=progress*100+'%';
    if(m.check(clock.now())){
      finished=true;buttons.forEach(b=>b.disabled=true);message.textContent='はりが あったね！';options.win();
    }else if(m.value()===target&&!heldDir)settleTimer=clock.setTimeout(settle,50)
  }
  function release(){
    if(!alive||!heldDir)return;
    heldDir=0;owner=pressed=null;clearRepeat();m.release(clock.now());
    buttons.forEach(b=>b.classList.remove('held'));rootNode.dataset.held='false';
    const same=m.value()===target;
    rootNode.classList.toggle('aligned',same);
    message.textContent=same?'ぴったり！ そのまま…':'みじかい はりは「じ」　ながい はりは「ふん」';
    if(same)settle()
  }
  function press(direction,b,units,pointer=null){
    if(heldDir||!alive||finished||clock.isPaused())return;
    clock.clearTimeout(settleTimer);clearRepeat();owner=pointer;pressed=b;heldDir=direction;m.press();
    meter.firstChild.style.width='0%';rootNode.classList.remove('aligned');
    rootNode.dataset.held='true';b.classList.add('held');
    function step(){
      for(let j=0;j<units;j++)m.shift(direction);
      draw();message.textContent=m.value()===target?'ぴったり！ はなそう':units===12?'１じかんで ながい はりが ひとまわり':'５ふんずつ うごくよ'
    }
    step();
    function again(){
      if(!alive||pressed!==b||m.value()===target)return;
      step();repeat=clock.setTimeout(again,units===12?330:155)
    }
    repeat=clock.setTimeout(again,495);
  }
  function control(text,direction,units){
    const b=node('button','clock-turn',text);b.type='button';b.dataset.direction=String(direction);
    b.dataset.minutes=String(5*units);
    b.setAttribute('aria-label',(units===12?'１じかん':'５ふん')+(direction===1?' すすめる':' もどす'));
    b.onpointerdown=e=>{
      if(heldDir||e.button!==0||!e.isPrimary)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);press(direction,b,units,e.pointerId)
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(owner===e.pointerId)release()};
    b.onclick=e=>{if(!e.detail&&!heldDir){press(direction,b,units);release()}};
    b.onkeydown=e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)press(direction,b,units)}
    };
    b.onkeyup=e=>{if((e.key===' '||e.key==='Enter')&&pressed===b){e.preventDefault();release()}};
    b.onblur=()=>{if(pressed===b&&!owner)release()};buttons.push(b);return b
  }
  return {instr:(target<720?'午前 ':'午後 ')+(Math.floor(target/60)%12||12)+':'+String(target%60).padStart(2,'0')+'に しよう',mount:function(container){
   rootNode=node('section','clock-game');container.appendChild(rootNode);var targetNode=node('div','clock-mission');targetNode.appendChild(node('small','','24じかんで '+label(target)));rootNode.appendChild(targetNode);
   var dialWrap=node('div','clock-dial-wrap'),dial=svgNode('svg',{viewBox:'0 0 320 320',role:'img','aria-label':'長いオレンジの分針と短い青の時針が連動する時計'});dialWrap.appendChild(dial);rootNode.appendChild(dialWrap);dial.appendChild(svgNode('circle',{cx:160,cy:160,r:154,fill:'#be8b36',stroke:'#ffe1a0','stroke-width':5}));dial.appendChild(svgNode('circle',{cx:160,cy:160,r:145,fill:'#fffbed',stroke:'#6e5029','stroke-width':2}));
   for(var i=0;i<60;i++){var a=i*Math.PI/30,r=i%5===0?128:135;dial.appendChild(svgNode('line',{x1:160+Math.sin(a)*r,y1:160-Math.cos(a)*r,x2:160+Math.sin(a)*141,y2:160-Math.cos(a)*141,stroke:i%5===0?'#405a66':'#aab4ac','stroke-width':i%5===0?3:1}));}
   for(var h=1;h<=12;h++){var angle=h*Math.PI/6,t=svgNode('text',{x:160+Math.sin(angle)*109,y:160-Math.cos(angle)*109+9,'text-anchor':'middle',fill:'#294955','font-size':27,'font-weight':'bold','font-family':'sans-serif'});t.textContent=String(h);dial.appendChild(t);var minute=svgNode('text',{x:160+Math.sin(angle)*82,y:160-Math.cos(angle)*82+4,'text-anchor':'middle',fill:'#854413','font-size':15,'font-family':'sans-serif'});minute.textContent=String(h*5%60).padStart(2,'0');dial.appendChild(minute);}
   hourHand=svgNode('g',{'class':'clock-hour'});hourHand.appendChild(svgNode('line',{x1:160,y1:173,x2:160,y2:88,stroke:'#245f83','stroke-width':11,'stroke-linecap':'round'}));minuteHand=svgNode('g',{'class':'clock-minute'});minuteHand.appendChild(svgNode('line',{x1:160,y1:176,x2:160,y2:48,stroke:'#df7436','stroke-width':7,'stroke-linecap':'round'}));dial.appendChild(hourHand);dial.appendChild(minuteHand);dial.appendChild(svgNode('circle',{cx:160,cy:160,r:10,fill:'#e7b947',stroke:'#fff1bd','stroke-width':3}));readout=node('output','clock-current');readout.setAttribute('aria-live','off');var monitor=node('div','clock-monitor');monitor.appendChild(node('small','','いまのじこく'));monitor.appendChild(readout);rootNode.appendChild(monitor);
   const controls=node('div','clock-controls');
   controls.append(control('↶ １じかん',-1,12),control('↶ ５ふん',-1,1),control('５ふん ↷',1,1),control('１じかん ↷',1,12));
   rootNode.appendChild(controls);message=node('div','clock-settle','みじかい はりは「じ」　ながい はりは「ふん」');
   message.setAttribute('role','status');rootNode.appendChild(message);
   meter=node('div','clock-settle-meter');meter.appendChild(node('i'));rootNode.appendChild(meter);
   const guide=svgNode('g',{'class':'clock-guide161','aria-hidden':'true'});
   for(const [value,r,col] of [[target*.5,75,'#164663'],[target*6,115,'#aa4d10']]){
     guide.appendChild(svgNode('path',{d:'M160 160v-'+r,transform:'rotate('+value+' 160 160)',stroke:col,'stroke-width':6,'stroke-dasharray':'5 7','stroke-linecap':'round',fill:'none'}));
   }
   dial.insertBefore(guide,hourHand);
   document.addEventListener('visibilitychange',release);window.addEventListener('resize',release);window.addEventListener('blur',release);
   draw();
  },guide(on){rootNode?.classList.toggle('with-example',on)},
  stop(){
    alive=false;heldDir=0;clearRepeat();clock.clearTimeout(settleTimer);
    document.removeEventListener('visibilitychange',release);window.removeEventListener('resize',release);window.removeEventListener('blur',release);
  },state(){return{target,value:m.value(),held:heldDir,angles:m.angles()}}};
 }
 var api={model:model,parse:parse,label:label,create:create};root.CLOCK_GAME=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
