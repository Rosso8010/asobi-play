'use strict';
window.Play167=(()=>{
 const {btn,el,sheet}=Play166;
 async function trim(p,ac,done){
   const {d,body}=sheet('おとの はじめと おわり'),label=el('output','','よみこみちゅう');body.append(label);
   try{
    const c=ac(),buffer=p.buffer||await new Promise(async (ok,no)=>{try{c.decodeAudioData(await p.blob.arrayBuffer(),ok,no)}catch(e){no(e)}});
    if(!d.open)return;
    const samples=buffer.getChannelData(0),wave=el('canvas','trim167');wave.width=560;wave.height=140;
    const g=wave.getContext('2d'),levels=[];
    for(let x=0;x<560;x++){let amp=0;for(let j=Math.floor(x*samples.length/560);j<(x+1)*samples.length/560;j++)amp=Math.max(amp,Math.abs(samples[j]||0));levels.push(amp)}
    const peak=Math.max(.002,...levels),n=samples.length,min=Math.floor(.06*buffer.sampleRate);
    function range(name,v){
      const input=el('input','trim167');input.type='range';input.min=0;input.max=n;input.value=v;
      input.setAttribute('aria-label',name);body.append(el('b','',name),input);input.oninput=()=>{stop();draw()};return input
    }
    body.append(wave);const a=range('はじめ',0),b=range('おわり',n);
    let source;
    const stop=()=>{if(source){source.stop();source=null}};d.addEventListener('close',stop);
    function draw(){
      const l=+a.value,r=+b.value;a.max=r-min;b.min=l+min;
      label.textContent=((r-l)/buffer.sampleRate).toFixed(2)+' びょう';
      g.clearRect(0,0,560,140);
      levels.forEach((v,x)=>{const h=Math.max(2,v*138/peak);g.fillStyle=x*n/560<l||x*n/560>r?'#b2c3ca':'#0c8479';g.fillRect(x,70-h/2,1,h)})
    }
    body.append(btn('よはくを へらす',()=>{
     const first=levels.findIndex(v=>v>peak*.07),last=levels.slice().reverse().findIndex(v=>v>peak*.07);if(first<0)return;
     a.max=n;b.min=0;a.value=Math.max(0,first*n/560-min);b.value=Math.min(n,(560-last)*n/560+min);stop();draw()
    }),btn('▶ きく',()=>{stop();if(!musicEnabled()){label.textContent='おとが オフだよ';return}
      source=c.createBufferSource();source.buffer=buffer;const gain=c.createGain();gain.gain.value=.75*(PREF.volume??1);source.connect(gain);gain.connect(c.destination);source.start(0,a.value/buffer.sampleRate,(b.value-a.value)/buffer.sampleRate)
    }),btn('この ながさで のこす',()=>{
      const k=b.value-a.value,rate=buffer.sampleRate,ch=Math.min(2,buffer.numberOfChannels),size=k*2*ch;
      const raw=new ArrayBuffer(44+size),v=new DataView(raw);
      for(const [idx,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])Array.from(str).forEach((s,j)=>v.setUint8(idx+j,s.charCodeAt(0)));
      for(const [i,m] of [[4,36+size],[16,16],[24,rate],[28,rate*ch*2],[40,size]])v.setUint32(i,m,true);
      for(const [i,m] of [[20,1],[22,ch],[32,2*ch],[34,16]])v.setUint16(i,m,true);
      for(let h=0;h<ch;h++){const data=buffer.getChannelData(h);for(let j=0;j<k;j++)v.setInt16(44+2*(j*ch+h),Math.max(-1,Math.min(1,data[+a.value+j]))*32767,true)}
      const blob=new Blob([raw],{type:'audio/wav'});done({blob,url:URL.createObjectURL(blob),dur:k/rate});d.close()
    },'go166'));draw()
   }catch{label.textContent='この おとは おおきさを よみとれなかったよ'}
 }
 return {trim}
})();