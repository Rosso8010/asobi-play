'use strict';
// A route journal for the latest launch. It is discarded on a new course.
window.RollBook=(()=>{
  const captions={
    start:['しゅっぱつ','どんな みちに なるかな？'],
    rail:['レール','せんに のった！　かいた むきに すすむよ'],
    fan:['かぜ','かぜが したから おしているよ'],
    spring:['ジャンプ','はねた！　せんの かたむきで むきが かわるよ'],
    note:['おんぷ','おんぷに とどいたよ'],
    warp:['ワープ','まるい あなから もう１つの あなへ！'],
    missing:['もうすこし','ほしに ついたよ。まだの おんぷは どこ？'],
    miss:['あと すこし',''],
    goal:['ゴール','みちが つながった！'],
    now:['ここまで','いま ここに いるよ']
  };
  const glyph={
    start:'<circle cx="20" cy="21" r="16" fill="#ff7161"/><path d="M14 19v1m12-1v1m-10 4q4 6 8 0"/>',
    rail:'<path stroke="#168780" stroke-width="7" d="M5 26Q5 10 16 19T35 13"/><path d="m26 14 9-4 2 10"/>',
    fan:'<rect x="3" y="29" width="34" height="8" rx="4" fill="#9bdbe9"/><path stroke="#11718c" d="M20 23V4l-6 6m6-6 6 6m-17 14L6 14m25 10 3-10"/>',
    spring:'<path stroke="#d64477" stroke-width="7" d="M5 35 35 28"/><path d="m6 5 13 18L31 7l-2 10m2-10-10 2"/>',
    note:'<path stroke="#7045bd" stroke-width="5" d="M19 29V4q20 6 10 17"/><ellipse cx="13" cy="30" rx="9" ry="7" stroke="none" fill="#7045bd"/>',
    warp:'<g stroke="#7045bd"><ellipse rx="12" ry="9" cx="15" cy="12"/><ellipse rx="12" ry="9" cx="25" cy="29"/><path d="M15 11 25 31l2-7m-2 7-7-2"/></g>',
    missing:'<circle cx="20" cy="20" r="16" stroke="#a15116" fill="#ffe6a2"/><path d="M20 10v11m0 7v1"/>',
    miss:'<circle cx="10" cy="24" r="7" fill="#ffae50"/><path d="M20 21 36 9l-2 9m2-9-9-1"/>',
    goal:'<path fill="#ffcc3d" d="M20 2 26 14 39 16 30 25 32 38 20 32 8 38 10 25 1 16 14 14Z"/>'
  };
  const svg=key=>'<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="#233b4e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+(glyph[key]||glyph.start)+'</svg>';
  function thin(trace){
    // Keep the launch and recent seconds at their original density. Preserve teleports.
    const end=trace.length-240;
    let write=200,removed=0;
    for(let i=200;i<end;i++){
      const a=trace[i],b=trace[i+1];
      if(i%2&&!a.jump&&!a.warp&&!b.warp){removed++;continue}
      trace[write++]=a;
    }
    if(!removed){
      // A loop made entirely of collisions or portals. Mark an explicit break.
      write=end-180;trace[end].warp=true;
    }
    trace.splice(write,end-write)
  }
  function mount({meter,why,face,dims,read,invalidate}){
    const panel=document.createElement('dialog'),tab=document.createElement('button'),review=document.createElement('button');
    panel.id='kr-journal';panel.setAttribute('aria-labelledby','kr-journal-title');
    panel.innerHTML='<header><b id="kr-journal-title">ボールの たび</b><output></output><button>とじる</button></header>'+
      '<canvas aria-label="ボールが とおった ばしょ" width="1" height="1"></canvas>'+
      '<label class="journey164"><span>↔ みちを たどる</span><input type="range" min="0" step="1" aria-label="ボールの とおった みちを たどる"></label>'+
      '<div><button aria-label="まえの ばしょ">‹</button><strong role="status"></strong><button aria-label="つぎの ばしょ">›</button></div><nav aria-label="とおった じゅんばん"></nav>';
    document.body.append(panel);
    const one=s=>panel.querySelector(s),nav=one('nav'),board=one('canvas'),prev=one('div button'),next=one('div button:last-child');
    const track=one('input');
    let entries=[],buttons=[],at=0,samples=[],frame=0,initial=null;
    function indexAt(n){
      let lo=0,hi=samples.length-1;
      while(lo<hi){
        const mid=(hi+lo+1)>>1;
        if(samples[mid].n<=n)lo=mid;else hi=mid-1
      }
      return lo
    }
    function placeHead(point){
      track.value=String(point);
      track.style.setProperty('--travel164',(point/Math.max(1,Number(track.max))*100)+'%');
      track.setAttribute('aria-valuetext',one('strong').textContent+'　'+Math.round(point/Math.max(1,Number(track.max))*100)+'％')
    }
    function seek(){
      frame=0;
      const book=read();if(!panel.open||!book||!samples.length)return;
      const index=+track.value,pt=samples[index];
      if(!pt)return;
      // Real vertices only: there is no motion through a portal or extrapolation
      // across the gaps in long traces. Highlight the latest cause on this path.
      let near=0;
      for(let i=1;i<entries.length;i++){
        const e=entries[i];
        if(e.n<=pt.n&&e.n>=entries[near].n&&(e.key!=='miss'||e.n===pt.n))near=i
      }
      const item=entries[near];
      if(at!==near)select(near);
      const exact=pt.n===item.n;
      if(!exact)one('strong').textContent=captions[item.key][0]+' から　'+(pt.warp?'ワープ！':index===samples.length-1?'ここまで':'ボールの みち');
      else one('strong').textContent=item.caption||captions[item.key][1];
      placeHead(index);
      draw(board,book,exact?item:pt)
    }
    function flush(){
      if(frame){cancelAnimationFrame(frame);frame=0;seek()}
    }
    track.onpointerdown=()=>{initial={at,value:+track.value}};
    track.onpointercancel=()=>{
      if(!initial)return;
      cancelAnimationFrame(frame);frame=0;
      const v=initial;initial=null;
      if(v.value===indexAt(entries[v.at]?.n))choose(v.at);
      else{track.value=v.value;seek()}
    };
    track.onchange=flush;
    track.oninput=()=>{if(!frame)frame=requestAnimationFrame(seek)};
    track.onpointerup=()=>{initial=null;flush()};
    function select(i){
      at=Math.min(entries.length-1,Math.max(0,i));
      const e=entries[at];
      prev.disabled=!at;next.disabled=at===entries.length-1;
      buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===at)));
      if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=buttons[at].offsetLeft-(nav.clientWidth-buttons[at].offsetWidth)/2;
      one('output').textContent=(at+1)+' / '+entries.length;
      one('strong').textContent=e.caption||captions[e.key][1];
    }
    function choose(i){
      if(!entries.length)return;
      if(frame){cancelAnimationFrame(frame);frame=0}
      initial=null;select(i);
      const e=entries[at];placeHead(indexAt(e.n));draw(board,read(),e)
    }
    function show(){
      const book=read();if(!book||panel.open)return;
      entries=book.items.slice();
      if(book.gap)entries.push(book.gap);
      else if(entries.at(-1).key!=='goal')entries.push({key:'now',x:book.ball.x,y:book.ball.y,n:book.n});
      samples=[book.items[0],...book.line];
      if(samples.length>1&&samples[1].n===0)samples.shift();
      track.max=String(Math.max(1,samples.length-1));track.disabled=samples.length<2;
      nav.replaceChildren();
      buttons=entries.map((e,i)=>{
        const b=document.createElement('button');
        b.innerHTML=svg(e.key)+'<span>'+captions[e.key][0]+'</span>';
        b.onclick=()=>{choose(i);sfx('click')};nav.append(b);return b
      });
      one('b').textContent=book.shortened?'ボールの たび　さいきんの みち':'ボールの たび';
      panel.showModal();choose(entries.length-1)
    }
    function clear(){
      if(frame)cancelAnimationFrame(frame);
      frame=0;initial=null;samples=[];
      board.width=board.height=1;nav.replaceChildren();entries=[];buttons=[];invalidate()
    }
    function close(){if(panel.open)panel.close();clear()}
    one('header button').onclick=close;
    panel.onclose=()=>{if(!panel.open)clear()};
    prev.onclick=()=>{choose(at-1);sfx('click')};next.onclick=()=>{choose(at+1);sfx('click')};
    tab.id='kr-log';tab.hidden=true;tab.innerHTML=svg('start')+'たびの あと';
    review.id='kr-winlog';review.innerHTML=svg('start')+'みちを みる';
    meter.append(tab);why.after(review);tab.onclick=review.onclick=show;
    function reset(){tab.hidden=true;close()}
    function start(ball,line,parts){
      const targets=parts.filter(p=>p.t==='star'||p.locked&&p.t==='note');
      const closest=new Map(targets.map(p=>[p,{d:Infinity,x:ball.x,y:ball.y}]));
      const items=[{key:'start',x:ball.x,y:ball.y,n:0}];
      tab.hidden=false;
      return {
        n:0,ball,line,items,closest,parts:parts.map(p=>({...p})),
        watch(b){
          for(const p of targets){
            if(b.notes.has(p))continue;
            const a=closest.get(p),r=p.t==='star'?26:22,d=(p.x+r-b.x)**2+(p.y+r-b.y)**2;
            if(d<a.d){a.d=d;a.x=b.x;a.y=b.y;a.n=this.n}
          }
        },
        add(key,b,part,from){
          const last=items.at(-1);
          if(last.key===key&&last.part===part&&this.n-last.n<9)return;
          if(items.length>=20){items.splice(1,1);this.shortened=true}
          const item={key,x:b.x,y:b.y,part,n:this.n,from};
          if(key==='note')item.caption='♪ '+b.notes.size+'こめの おんぷに とどいたよ！';
          if(key==='goal')this.gap=null;
          items.push(item)
        },
        miss(gap,dir){
          const note=gap.target.t==='note';
          this.gap={key:'miss',x:gap.px,y:gap.py,n:closest.get(gap.target).n,gap,caption:'ここから '+dir+'に '+(note?'♪ おんぷ':'★ ほし')+'。どう つなぐ？'}
        }
      }
    }
    function draw(canvas,book,e){
      if(canvas.width!==1040||canvas.height!==620){canvas.width=1040;canvas.height=620}
      const c=canvas.getContext('2d'),{line,parts}=book;
      c.setTransform(1,0,0,1,40,40);c.setLineDash([]);c.lineCap='round';c.lineJoin='round';
      const bg=c.createLinearGradient(0,-40,0,540);
      bg.addColorStop(0,'#c3ecfb');bg.addColorStop(1,'#fffbdf');c.fillStyle=bg;c.fillRect(-40,-40,1040,620);
      function path(pts,col,width=7,dash=[]){
        c.beginPath();c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=width;
        for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
        c.stroke();c.setLineDash([])
      }
      function dot(x,y,r,color){c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,7);c.fill()}
      function mark(x,y,text,color){
        c.fillStyle=color;c.font='900 44px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y)
      }
      c.strokeStyle='#ffffff70';c.lineWidth=2;
      for(let x=0;x<961;x+=60)path([x,-40,x,530],'#ffffff80',2);
      for(let y=0;y<541;y+=60)path([-40,y,1000,y],'#ffffff80',2);
      path([-40,528,1000,528],'#69b9a5',7);
      for(const p of parts){
        const {x,y,t}=p,{w,h}=dims(t),a=x+w/2,b=y+h/2;
        if(t==='tramp'){path([x,y,p.x2,p.y2],'white',24);path([x,y,p.x2,p.y2],'#db3971',14);continue}
        if(p.pts){path(p.pts,'#147585',20);path(p.pts,'#8ae9ce',10);continue}
        if(t==='note'||t==='warp'||t==='star'){
          dot(a,b,32,'white');
          if(t==='star'){mark(a,b,'★','#a05205');mark(a,b-3,'★','#f2ad06')}
          else{dot(a,b,28,t==='warp'?'#8150bc':'#5946af');mark(a,b,t==='warp'?'◎':'♪','white')}
          continue
        }
        if(t==='fan')for(const v of [-25,0,25]){path([a+v,y-13,a+v,y-55],'#2b87bd',5);path([a+v-8,y-46,a+v,y-57,a+v+8,y-46],'#2b87bd',5)}
        c.beginPath();c.fillStyle=t==='fan'?'#2a87b5':'#5da497';
        if(t.startsWith('ramp')){c.moveTo(x,y+h);c.lineTo(x+w,y+h);c.lineTo(t==='rampL'?x:x+w,y)}
        else if(t==='goal'){path([x,y,x,y+h,x+w,y+h,x+w,y],'#1b8a68',14);continue}
        else c.roundRect(x,y,w,h,8);
        c.fill();
        if(t.startsWith('belt'))mark(a,b,t==='beltL'?'←':'→','#fff')
      }
      function route(n,color,width,dash){
        c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);let last;
        for(const p of line){
          if(p.n>n)break;
          if(!last||p.warp)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);
          last=p
        }
        c.stroke();c.setLineDash([])
      }
      route(Infinity,'white',18,[]);route(Infinity,'#407284',7,[6,14]);
      route(e?e.n:Infinity,'#cf483a',10,[]);
      for(const p of parts){
        if(p.t!=='note'&&p.t!=='warp')continue;
        const r=p.t==='note'?22:23,x=p.x+r,y=p.y+r;
        dot(x,y,30,'white');dot(x,y,26,p.t==='note'?'#5946af':'#8150bc');mark(x,y,p.t==='note'?'♪':'◎','white')
      }
      if(e?.from){c.beginPath();c.strokeStyle='#c04936';c.lineWidth=6;c.arc(e.from.x,e.from.y,39,0,7);c.stroke()}
      if(e?.gap){
        const {x,y,px,py}=e.gap;
        c.strokeStyle='#8d4d1e';c.lineWidth=6;c.beginPath();c.arc(x,y,40,0,7);c.stroke();
        const r=Math.hypot(px-x,py-y);
        if(r>80){
          c.save();c.translate(px,py);c.rotate(Math.atan2(y-py,x-px));
          path([20,0,r-45,0],'#fff',15);path([20,0,r-45,0],'#90481e',8,[2,16]);
          path([r-63,-12,r-45,0,r-63,12],'#90481e',7);c.restore()
        }
      }
      const pos=e||book.items.at(-1);
      if(pos.key==='warp'||pos.key==='goal'||pos.key==='note'){
        const up=pos.y<68?1:-1;
        dot(pos.x,pos.y+up*64,27,'white');mark(pos.x,pos.y+up*64,pos.key==='warp'?'◎':pos.key==='goal'?'★':'♪',pos.key==='goal'?'#de8618':'#5946af')
      }
      dot(pos.x,pos.y,38,'white');face(c,pos.x,pos.y,33,{smile:pos.key==='goal'?1:0,vy:0,vx:0,spin:0});
      if(pos.key!=='start'&&Math.hypot(book.items[0].x-pos.x,book.items[0].y-pos.y)>53){const start=book.items[0];dot(start.x,start.y,14,'white');dot(start.x,start.y,9,'#db4c3a')}
    }
    return {get open(){return panel.open},reset,close,start,draw}
  }
  return {mount,thin}
})();