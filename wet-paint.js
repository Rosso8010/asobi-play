/* Pigment on a glazed dish. CPU surface, single pointer and no ongoing render loop. */
(function(){
  'use strict';
  const clips=new Map(),pending=new Map();
  function preload(ids=['drop','rub','wash','score']){
    if(!PREF.sound)return;
    for(const id of ids){
      if(clips.has(id)||pending.has(id))continue;
      pending.set(id,fetch('./audio/'+(id==='roll'||id==='open'?'capsule-':'paint-')+id+'.mp3').then(r=>{
        if(!r.ok)throw Error('unavailable');return r.arrayBuffer();
      }).then(data=>ac().decodeAudioData(data)).then(b=>clips.set(id,b))
        .catch(()=>{}).finally(()=>pending.delete(id)));
    }
  }
  let lastRub=-1,phrase=null;
  function sample(c,t,id,v){
    const clip=clips.get(id);
    if(!clip)return false;
    if(id==='rub'&&t-lastRub<.135)return true;
    const src=c.createBufferSource(),gain=c.createGain();
    src.buffer=clip;src.connect(gain);gain.connect(Feel.output(c));
    const rate=id==='drop'?.88+v*.067:id==='rub'?.83+.46*v:1;
    src.playbackRate.value=rate;
    if(id==='rub'){
      lastRub=t;
      gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.125+.12*v,t+.02);
      gain.gain.linearRampToValueAtTime(0,t+.21);
      src.start(t,Math.random()<.5?.052:.62);src.stop(t+.22);
    }else{
      if(id==='score'||id==='roll'){
        if(phrase)try{phrase.stop();}catch(_){}
        phrase=src;
      }
      gain.gain.value=id==='drop'?.48:id==='score'?.29:id==='roll'?.23:.38;
      src.start(t);
    }
    return true;
  }
  function leave(){
    if(phrase)try{phrase.stop();}catch(_){}
    phrase=null;
  }
  let noise=null,lastSwish=0;
  function sound(kind,v=1){
    if(!PREF.sound)return;
    try{
      const c=ac(), t=c.currentTime;
      if(sample(c,t,kind,v))return;
      if(kind==='roll'||kind==='open'){sfx('pop');return;}
      if(kind==='rub' && t-lastSwish<.055)return;
      if(kind==='rub')lastSwish=t;
      if(!noise){
        noise=c.createBuffer(1,Math.round(c.sampleRate*.55),c.sampleRate);
        const a=noise.getChannelData(0);
        for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1;
      }
      function play(hz,end,dur,amp,delay=0,air=false){
        const src=air?c.createBufferSource():c.createOscillator(),g=c.createGain(),start=t+delay;
        let pitch;
        if(air){
          src.buffer=noise;
          const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=1.3;
          src.connect(f);f.connect(g);pitch=f.frequency;
        }else{src.connect(g);pitch=src.frequency;}
        pitch.setValueAtTime(hz,start);pitch.exponentialRampToValueAtTime(end,start+dur*.72);
        g.gain.setValueAtTime(.0001,start);
        g.gain.exponentialRampToValueAtTime(amp,start+(air?.028:.006));
        g.gain.exponentialRampToValueAtTime(.0001,start+dur);
        g.connect(Feel.output(c));
        if(air)src.start(start,Math.random()*.15);else src.start(start);
        src.stop(start+dur+.008);
      }
      if(kind==='drop'){
        play(260,100,.13,.11);play(440+v*35,1180,.14,.032,.04);play(1100,290,.15,.09,0,true);
      }else if(kind==='rub'){
        play(260+v*300,830+v*470,.24,.04+v*.044,0,true);
        if(Math.random()<.28)play(240+Math.random()*85,490,.09,.012);
      }else if(kind==='wash')play(1450,200,.36,.13,0,true);
      else (v===100?[523,659,784,1047]:v>=90?[523,659,784]:[523,659]).forEach((f,i)=>{
        play(f,f,.46,.06,.085*i);play(f*2,f*2,.2,.011,.085*i);
      });
    }catch(_){/* Sound is optional. */}
  }
  // Only the geometry is constant. Pigment, stroke memory and pixels stay unique to the dish.
  let surface167;
  function dish(button,changed,save=()=>{}){
    const canvas=button.querySelector('canvas'),ctx=canvas.getContext('2d'),indicator=button.querySelector('.stir-fill');
    const n=canvas.width=canvas.height=240,N=n*n,row=n*4,mid=n/2;
    const out=ctx.createImageData(n,n),pixels=out.data;
    let field=new Float32Array(4*N),next=new Float32Array(4*N),mass=0,progress=1,ink;
    const stamps=[],radii=surface167?.radii||new Float32Array(N),edge=surface167?.edge||new Float32Array(N);
    let finger=null,prev=null,frame=0;
    const starts=surface167?.starts||new Int32Array(n),ends=surface167?.ends||new Int32Array(n);
    if(!surface167){
    starts.fill(n);
    for(let i=0;i<N;i++){
      let x=i%n-mid,y=(i/n|0)-mid;
      radii[i]=Math.sqrt(x*x+y*y);edge[i]=Math.max(0,1-(x*x+y*y)/13225);
      if(edge[i]){
        const line=i/n|0;
        if(starts[line]===n)starts[line]=i%n;
        ends[line]=i%n+1;
      }
    }
    surface167={radii,edge,starts,ends}}
    // Integrate each stroke sample, but only composite once per display refresh.
    function present(){
      if(!frame)frame=requestAnimationFrame(()=>{frame=0;render();});
    }
    function render(){
      if(frame){cancelAnimationFrame(frame);frame=0;}
      // Surface gradients provide rim shadows, wet ridges and reflected light.
      const a=field;
      for(let i=row+4;i<a.length-row-4;i+=4){
        const h=a[i+3];
        if(h<.008){pixels[i+3]=0;continue;}
        const dx=(a[i-1]-a[i+7])*6,dy=(a[i+3-row]-a[i+3+row])*6;
        const d=1/Math.sqrt(1+dx*dx+dy*dy);
        const diffuse=(.84-.35*dx-.46*dy)*d;
        const spec=Math.max(0,(.918-.196*dx-.344*dy)*d);
        const lobe=spec*spec*spec*spec,shine=lobe*lobe*lobe*lobe;
        const gloss=shine*shine*shine*.8;
        const bright=(.73+.32*diffuse)*(1-gloss);
        for(let k=0;k<3;k++)pixels[i+k]=a[i+k]*bright+255*gloss;
        pixels[i+3]=Math.min(255,h*1170);
      }
      ctx.putImageData(out,0,0);
    }
    // Keep undo lossless. Empty edges and unchanged runs of a row need no new pixel buffer.
    function snapshot(){
      if(stamps.length>=24)stamps.shift();
      const old=stamps.at(-1)?.rows,rows=[];
      if(mass)for(let y=0;y<n;y++){
        const end=(y+1)*row;
        let left=y*row,right=end;
        while(left<end&&field[left]===0)left++;
        if(left===end)continue;
        while(right>left&&field[right-1]===0)right--;
        const copy=old?.[y];
        if(copy&&copy.at===left&&copy.data.length===right-left){
          let i=left;
          for(;i<right&&copy.data[i-left]===field[i];i++);
          if(i===right){rows[y]=copy;continue}
        }
        rows[y]={at:left,data:field.slice(left,right)}
      }
      stamps.push({rows,mass,progress,ink});
    }
    function push(rgb,goal,mixed,rebuilding=false){
      if(!rebuilding)snapshot();
      const angle=mass*2.4+.24, offset=mass===0?0:mass===1?47:45+mass%4*7;
      const x0=mid+offset*Math.cos(angle),y0=mid+offset*Math.sin(angle);
      const r=mass===0?54:38-(mass%4);
      ink=goal; progress=mixed?1:0;
      // Beyond 1.018 radii even the largest ripple is outside the droplet.
      const pad=Math.ceil(r*1.02),xmin=Math.max(1,Math.floor(x0-pad)),xmax=Math.min(n-2,Math.ceil(x0+pad));
      const ymin=Math.max(1,Math.floor(y0-pad)),ymax=Math.min(n-2,Math.ceil(y0+pad));
      for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
        const i=(y*n+x)*4,dx=(x-x0)/r,dy=(y-y0)/r;
        const v=1-dx*dx-dy*dy+.035*Math.sin(dx*6+angle)*Math.cos(dy*7);
        if(v<=0||!edge[i/4])continue;
        const w=field[i+3]?Math.min(1,v*12):1;
        for(let k=0;k<3;k++)field[i+k]+=(rgb[k]-field[i+k])*w;
        field[i+3]=Math.min(1.7,field[i+3]*.7+Math.sqrt(v)*.92+.07*v*Math.cos(dx*7+dy*3));
      }
      mass++;if(!rebuilding)render();
    }
    function half(){
      snapshot();
      mass/=2;next.fill(0);
      for(let i=0;i<N;i++){
        const x=Math.round(mid+(i%n-mid)*1.4142),y=Math.round(mid+((i/n|0)-mid)*1.4142);
        if(x<0||x>=n||y<0||y>=n)continue;
        const k=(y*n+x)*4;
        for(let j=0;j<4;j++)next[i*4+j]=field[k+j];
      }
      [field,next]=[next,field];render();
    }
    function undo(){
      const old=stamps.pop();if(!old)return;
      field.fill(0);for(const part of old.rows)if(part)field.set(part.data,part.at);
      mass=old.mass;progress=old.progress;ink=old.ink;render();
    }
    function clear(){stamps.length=0;field.fill(0);mass=0;progress=1;render();}
    function mix(from,to,replay=false,gain=1){
      if(!mass)return;
      const mx=to.x-from.x,my=to.y-from.y,len=Math.hypot(mx,my);
      if(len<.35)return;
      const ox=to.x-mid,oy=to.y-mid,dist=Math.hypot(ox,oy);
      if(dist>121)return;
      const spin=Math.max(-.4,Math.min(.4,(ox*my-oy*mx)/4000));
      const turns=Math.abs(spin),old=progress;
      if(!replay)progress=Math.min(1,old+gain*(len*.48+turns*35)/375);
      if(old!==progress)indicator?.setAttribute('stroke-dasharray',progress*100+' 100');
      const blend=old===1?1:(progress-old)/(1-old);
      const c=Math.min(1,24/len),a=field,b=next;
      const fillRadius=Math.min(94,44+mass*6), flow=Math.min(1,len/14);
      const finished=blend===1;
      const ir=ink[0],ig=ink[1],ib=ink[2];
      const decay=1-.075*flow;
      // Every writer keeps alpha zero beyond the dish. Iterate only its interior.
      for(let y=0;y<n;y++){
       const dy=y-to.y,dy2=dy*dy,limit=ends[y];
       for(let x=starts[y],i=y*n+x;x<limit;x++,i++){
        const j=i*4,dx=x-to.x;
        const weight=Math.max(0,1-(dx*dx+dy2)/4600);
        const drag=weight*weight*c*.9;
        // Backtrace a local pull and a distance-dependent rotation in the dish.
        const rot=spin*edge[i]*1.55,co=1-.5*rot*rot;
        let sx=mid+(x-mid)*co+(y-mid)*rot-mx*drag,sy=mid+(y-mid)*co-(x-mid)*rot-my*drag;
        sx=Math.max(1,Math.min(n-2,sx));sy=Math.max(1,Math.min(n-2,sy));
        const u=sx|0,v=sy|0,k=(v*n+u)*4,fx=sx-u,fy=sy-v;
        const w0=(1-fx)*(1-fy)*a[k+3],w1=fx*(1-fy)*a[k+7],w2=(1-fx)*fy*a[k+row+3],w3=fx*fy*a[k+row+7];
        const h=w0+w1+w2+w3,body=Math.max(0,Math.min(1,(fillRadius-radii[i])/13));
        const ridge=(weight*weight*(.57-weight))*.38*flow;
        b[j+3]=Math.min(1.5,Math.max(0,(h*decay+body*.057*flow)*(1+ridge)*Math.min(1,edge[i]*8)));
        if(!b[j+3])continue;
        if(finished||h<=.0001){
          b[j]=ir;b[j+1]=ig;b[j+2]=ib;continue;
        }
        for(let m=0;m<3;m++){
          const p=k+m;
          const value=(w0*a[p]+w1*a[p+4]+w2*a[p+row]+w3*a[p+row+4])/h;
          b[j+m]=value+(ink[m]-value)*blend;
        }
      }
      }
      field=b;next=a;
      if(old<1&&progress===1)changed();
    }
    const blade=button.querySelector('.paint-knife');
    let rect,outer,gain=1;
    function measure(){
      rect=canvas.getBoundingClientRect();outer=button.getBoundingClientRect();
      // A large portrait bowl must also respond to a small circle made by a fingertip.
      gain=Math.max(1,Math.min(1.65,rect.width/345))
    }
    function point(e){
      const r=rect;
      blade.style.transform='translate('+(e.clientX-outer.left)+'px,'+(e.clientY-outer.top)+'px) translate(-50%,-10%) rotate(-33deg)';
      const dx=n*(e.clientX-r.x)/r.width-mid,dy=n*(e.clientY-r.y)/r.height-mid;
      const scale=Math.max(1,Math.hypot(dx,dy)/102);
      return {x:mid+dx/scale,y:mid+dy/scale};
    }
    button.addEventListener('pointerdown',e=>{
      if(finger!==null||!mass||e.button!==0)return;
      button.classList.add('stirring');blade.style.left=blade.style.top='0px';finger=e.pointerId;measure();prev=point(e);button.setPointerCapture(finger);
      window.addEventListener('resize',release);
      window.addEventListener('blur',release);
      window.addEventListener('scroll',measure,true);
      document.addEventListener('lostpointercapture',stop,true);
    });
    button.addEventListener('pointermove',e=>{
      if(finger!==e.pointerId||!mass)return;
      const p=point(e),dist=Math.hypot(p.x-prev.x,p.y-prev.y);
      if(dist<.7)return;
      if(dist<112 && Math.hypot(p.x-mid,p.y-mid)<=121){
        mix(prev,p,false,gain);present();sound('rub',Math.min(1,dist/17));
      }
      prev=p;
    });
    const stop=e=>{if(finger===e.pointerId){
      finger=null;
      window.removeEventListener('resize',release);
      window.removeEventListener('blur',release);
      window.removeEventListener('scroll',measure,true);
      document.removeEventListener('lostpointercapture',stop,true);
      button.classList.remove('stirring');blade.style.left='';blade.style.top='';blade.style.transform='';
      if(button.isConnected)save()
    }};
    // A captured button can disappear on navigation before lostpointercapture reaches it.
    function release(){if(finger!==null)stop({pointerId:finger})}
    for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,stop);
    // Keyboard and assistive technology activation.
    button.addEventListener('click',e=>{
      if(e.detail||!mass)return;
      const pos=a=>({x:mid+56*Math.cos(a),y:mid+56*Math.sin(a)});
      for(let i=1;i<=7;i++)mix(pos((i-1)*.36),pos(i*.36));
      render();save();sound('rub',.6);
    });
    // Rebuild pigment quantity and blend ratio. Do not persist the large pixel buffers.
    function restore(counts,palette,goal,ratio){
      clear();
      counts.forEach((v,i)=>{for(let j=0;j<Math.ceil(v);j++)push(palette[i],goal,false,true);});
      stamps.length=0;mass=counts.reduce((a,b)=>a+b,0);
      if(!mass)return;
      progress=0;ink=goal;
      // Restore the swirl without triggering a new attempt or saving pixel data.
      const pos=a=>({x:mid+56*Math.cos(a),y:mid+56*Math.sin(a)});
      for(let i=1;i<=Math.round(ratio*12);i++)mix(pos((i-1)*.46),pos(i*.46),true);
      progress=ratio;
      for(let j=0;j<field.length;j+=4)if(field[j+3]){
        for(let k=0;k<3;k++)field[j+k]+=(ink[k]-field[j+k])*progress;
      }
      render();
    }
    return {push,undo,half,clear,restore,release,ratio:()=>progress,hasUndo:()=>stamps.length>0,ready:()=>progress===1};
  }
  window.StudioSound={preload,sound,leave};
  window.WetPaint={dish};
})();
