(function () {
  'use strict';
  var WIDTH=1000, HEIGHT=750;
  function canvas(w,h){var c=document.createElement('canvas');c.width=w||WIDTH;c.height=h||HEIGHT;return c;}
  function image(src){return new Promise(function(ok,no){var im=new Image();im.onload=function(){ok(im);};im.onerror=function(){no(new Error('画像を読み込めません'));};im.src=src;});}
  function button(text,fn){var b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b;}
  function database(){return new Promise(function(ok,no){var r=indexedDB.open('asobi-studio-v1',1);r.onupgradeneeded=function(){r.result.createObjectStore('drafts');};r.onsuccess=function(){ok(r.result);};r.onerror=function(){no(r.error);};});}
  async function draftIO(value){
    const db=await database();
    try{
      return await new Promise((ok,no)=>{
        const tx=db.transaction('drafts',value?'readwrite':'readonly');
        const store=tx.objectStore('drafts');
        const req=value?store.put(value,'current'):store.get('current');
        tx.oncomplete=()=>ok(req.result);
        tx.onerror=tx.onabort=()=>no(tx.error||new Error('保存できません'));
      })
    }finally{db.close()}
  }
  var kanaDictionary=null,kanaDictionaryRequest;
  function loadKanaDictionary(){
    if(!kanaDictionaryRequest)kanaDictionaryRequest=fetch('studio-kana-dictionary.json').then(function(response){
      if(!response.ok)throw new Error('辞書を読み込めません');
      return response.json();
    }).then(function(data){kanaDictionary=data;return data;}).catch(function(){kanaDictionaryRequest=null;return null;});
    return kanaDictionaryRequest;
  }
  var entryID=0;
  function addKanaKeys(name,box,options){
    options=options||{};
    box=box||name.closest('.studio-dialog');
    box.classList.add('kana-host');
    // A card has two fields but just one set of keys, cursor and candidates.
    var fields=options.fields||[name];
    var keys=document.createElement('details'),summary=document.createElement('summary'),grid=document.createElement('div'),actions=document.createElement('div'),choices=document.createElement('div');
    keys.className='studio-kana';summary.textContent='あいうえお';keys.appendChild(summary);
    grid.className='studio-kana-grid';actions.className='studio-kana-actions';choices.className='studio-kana-actions';choices.setAttribute('aria-label','変換候補');
    keys.appendChild(grid);keys.appendChild(actions);keys.appendChild(choices);
    var holder=document.createElement('div');
    holder.className='studio-keyboard';
    (options.after||name.parentNode).after(holder);
    if(box.classList.contains('studio-dialog'))box.parentNode.classList.add('studio-writing');
    // A direct tap starts a normal browser edit. Only the optional kana pad
    // ever makes a field read-only. No programmatic focusing on open.
    box.dataset.keyboard='device';
    fields.forEach(function(field){if(!field.id)field.id='studio-entry-'+(++entryID);field.dataset.textEntry='';});
    function usingDevice(){return box.dataset.keyboard==='device';}
    function setMode(device){
      // Only fields in the same editor share the selected input mode.
      var active=document.activeElement;
      if(box.contains(active)&&active.matches('input,textarea')&&(!device||active.readOnly))active.blur();
      box.dataset.keyboard=device?'device':'kana';
      box.querySelectorAll('[data-text-entry]').forEach(function(field){
        // Read-only only while the child explicitly uses the kana panel.
        // The pad edits the same value with setRangeText, including selections.
        field.readOnly=!device;
      });

      box.querySelectorAll('.studio-kana').forEach(function(panel){panel.open=!device&&panel===keys;});
      box.querySelectorAll('.studio-kana-actions[aria-label]').forEach(function(c){c.replaceChildren();});
    }
    function showRecipient(field){
      deviceButton.htmlFor=field.id;
      if(fields.length===1)return;
      fields.forEach(function(f){f.parentNode.classList.toggle('is-writing164',f===field)});
      deviceButton.setAttribute('aria-controls',field.id);
      summary.setAttribute('aria-controls',field.id);
      var caption=field===fields[0]?'なまえ':'せつめい';
      deviceButton.setAttribute('aria-label',caption+'を 端末キーボードで かく');
      summary.setAttribute('aria-label',caption+'を あいうえおで かく')
    }
    function openKeys(){
      if(this?.matches?.('input,textarea')&&name!==this){
        name=this;capture();showRecipient(name);
      }
      if(usingDevice())return;
      if(!grid.firstChild)showKeys();
      box.querySelectorAll('.studio-kana').forEach(function(other){other.open=other===keys;});
      loadKanaDictionary();
    }
    // The keyboard control is a real label for the original editable field.
    // Leave focus to the browser's own label activation. In particular, never
    // open another input window, rewrite the field or defer focus to a timer.
    var deviceButton=document.createElement('label');
    deviceButton.className='studio-device';
    deviceButton.textContent='端末キーボード';
    deviceButton.tabIndex=0;
    deviceButton.setAttribute('role','button');
    deviceButton.addEventListener('click',function(){
      capture();
      if(!usingDevice())setMode(true);
    });
    deviceButton.addEventListener('keydown',function(e){
      if(e.key==='Enter'||e.key===' '){e.preventDefault();deviceButton.click();}
    });
    var fastLetters=button('ABC 123',function(){
      capture();setMode(false);alphabet=1;
      showKeys();openKeys();
    });
    fastLetters.className='studio-letters';
    fastLetters.setAttribute('aria-label','えいごと すうじ');
    holder.append(keys,fastLetters,deviceButton);
    var tip=document.createElement('small');
    tip.textContent='かきたい ところを タップ。キーが でないときは「あいうえお」か「ABC 123」';
    holder.appendChild(tip);
    summary.addEventListener('click',function(e){
      if(keys.open&&!alphabet){e.preventDefault();capture();setMode(true);return;}
      if(alphabet){alphabet=0;extra=false;kanaToggle.textContent='が・ゃ・っ';abcToggle.textContent='ABC 123';showKeys()}
      e.preventDefault();
      capture();
      setMode(false);
      openKeys();
      name.scrollIntoView({block:box.classList.contains('word-editor')?'start':'nearest'});
    });
    fields.forEach(function(field){
      field.addEventListener('focus',openKeys);
      field.addEventListener('click',openKeys);
    });
    showRecipient(name);
    var words={'なまえ':['名前'],'そら':['空'],'ほし':['星'],'にじ':['虹'],'ねこ':['猫'],'いぬ':['犬'],'うさぎ':['兎'],'りゅう':['竜','龍'],'きょうりゅう':['恐竜'],'でんしゃ':['電車'],'ひこうき':['飛行機'],'くるま':['車'],'おうち':['お家'],'あそび':['遊び'],'たのしい':['楽しい']};
    WORLD_CORE.kanji.forEach(function(pair){var list=words[pair[1]]||(words[pair[1]]=[]);if(list.indexOf(pair[0])<0)list.push(pair[0]);});
    var position=name.value.length,end=position,extra=false;
    function capture(){position=name.selectionStart;end=name.selectionEnd;choices.replaceChildren();}
    fields.forEach(function(field){
      ['input','click','keyup','select'].forEach(function(event){
        field.addEventListener(event,function(e){
          if(name!==field)return;
          // A delayed select from setRangeText must not erase new conversion choices.
          if(event==='select'&&position===field.selectionStart&&end===field.selectionEnd)return;
          if(event!=='keyup'||e.key!==' ')capture();
        });
      });
    });
    function replace(value,start,stop){
      if(name.value.length-(stop-start)+value.length>name.maxLength)return;
      name.setRangeText(value,start,stop,'end');
      name.dispatchEvent(new Event('input',{bubbles:true}));
    }
    function showKeys(){
      grid.replaceChildren();
      holder.dataset.letters=String(!!alphabet);
      kanaToggle.hidden=!!alphabet;abcToggle.hidden=!alphabet;
      abcToggle.textContent=alphabet===1?'こもじ abc':'おおもじ ABC';

      if(alphabet){
        var rows=['1234567890','QWERTYUIOP','ASDFGHJKL-','ZXCVBNM+!?'];
        if(alphabet===2)rows=rows.map(function(row){return row.toLowerCase()});
        rows.forEach(function(row,y){Array.from(row).forEach(function(ch,x){
          var key=button(ch,function(){replace(ch,position,end)});
          key.dataset.kana=ch;key.style.gridColumn=x+1;key.style.gridRow=y+1;grid.appendChild(key);
        })});
        return;
      }
      var columns=extra?['がぎぐげご','ざじずぜぞ','だぢづでど','ばびぶべぼ','ぱぴぷぺぽ','ぁぃぅぇぉ','ゃ ゅ ょ','っー   ']:['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','や ゆ よ','らりるれろ','わ を ん'];
      columns.forEach(function(column,index){
        Array.from(column).forEach(function(ch,row){
          if(ch===' ')return;
          var key=button(ch,function(){replace(ch,position,end);});
          key.dataset.kana=ch;
          key.style.gridColumn=10-index;key.style.gridRow=row+1;grid.appendChild(key);
        });
      });
    }
    function convert(){
      var selected=name.value.slice(position,end),match=selected?selected.match(/^[ぁ-ゖー]+$/):name.value.slice(0,position).match(/[ぁ-ゖー]+$/);
      if(!match)return false;
      var reading=match[0],from=selected?position:position-reading.length,to=end,snapshot=name.value,cursor=position;
      function renderCandidates(){
        var text=reading,start=from;
        function lookup(k){return (words[k]||[]).concat(kanaDictionary&&kanaDictionary[k]||[]);}
        var found=lookup(text);
        if(!found.length&&!selected){
          for(var i=1;i<reading.length-1;i++){
            found=lookup(reading.slice(i));
            if(found.length){text=reading.slice(i);start=from+i;break;}
          }
        }
        var kata=text.replace(/[ぁ-ゖ]/g,function(ch){return String.fromCharCode(ch.charCodeAt(0)+96);});
        choices.replaceChildren();
        Array.from(new Set(found.concat([kata]))).slice(0,10).forEach(function(word){
          if(word!==text)choices.appendChild(button(word,function(){replace(word,start,to);}));
        });
      }
      renderCandidates();
      if(!kanaDictionary)loadKanaDictionary().then(function(data){
        if(data&&keys.open&&name.value===snapshot&&position===cursor&&end===to&&choices.children.length)renderCandidates();
      });
      return true;
    }
    var alphabet=0;
    var kanaToggle=button('が・ゃ・っ',function(){
      if(alphabet){alphabet=0;extra=false}else extra=!extra;
      this.textContent=extra?'あ・い・う':'が・ゃ・っ';abcToggle.textContent='ABC 123';showKeys()
    });
    var abcToggle=button('ABC 123',function(){
      alphabet=alphabet===1?2:1;
      showKeys()
    });
    actions.append(kanaToggle,abcToggle);
    actions.appendChild(button('⌫ けす',function(){
      var start=position;
      if(position===end&&position>0){
        var before=name.value.slice(0,position);
        var last=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('ja').segment(before)).pop().segment:Array.from(before).pop();
        start-=last.length;
      }
      replace('',start,end);
    }));
    if(options.clear)actions.appendChild(button('ぜんぶ けす',function(){replace('',0,name.value.length);}));
    actions.appendChild(button('スペース／変換',function(){if(!convert())replace(' ',position,end);}));
    actions.appendChild(button('空白',function(){replace(' ',position,end);}));
    if(!options.compact)['、','。'].forEach(function(ch){actions.appendChild(button(ch,function(){replace(ch,position,end);}));});
    fields.forEach(function(field){
      field.addEventListener('keydown',function(e){
        if(!usingDevice()&&e.key===' '&&!e.isComposing&&e.keyCode!==229){capture();if(convert())e.preventDefault();}
      });
    });
  }
  window.KanaPad={attach:addKanaKeys};
  // One ink engine for free drawing and colouring. Neither caller can edit
  // the other paper, its line art, layers or undo stack. All coordinates
  // here are intrinsic pixels. No screen metrics or persistence live here.
  const armAngles=Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)]);
  const StudioInk=window.StudioInk=(()=>{
    function stroke(x,a,b,{size,inkCopies,width:WIDTH,height:HEIGHT}){
      const tap=a.x===b.x&&a.y===b.y;
      x.beginPath();
      const path=(ax,ay,bx,by)=>{
        if(tap){x.moveTo(bx+size/2,by);x.arc(bx,by,size/2,0,Math.PI*2)}
        else{x.moveTo(ax,ay);x.lineTo(bx,by)}
      };
      path(a.x,a.y,b.x,b.y);
      if(inkCopies===2)path(WIDTH-a.x,a.y,WIDTH-b.x,b.y);
      else if(inkCopies===6){
        const mx=WIDTH/2,my=HEIGHT/2,ax=a.x-mx,ay=a.y-my,bx=b.x-mx,by=b.y-my;
        for(let i=1;i<6;i++){
          const [co,si]=armAngles[i];
          path(mx+ax*co-ay*si,my+ax*si+ay*co,mx+bx*co-by*si,my+bx*si+by*co)
        }
      }
      if(tap)x.fill();else x.stroke()
    }
    function shape(ctx,kind,a,b,{size,color,opacity}){
      var r=Math.max(6,size*1.35);
      ctx.save();ctx.beginPath();ctx.globalAlpha=opacity;ctx.lineWidth=size;ctx.lineCap='round';ctx.strokeStyle=color;ctx.fillStyle=color;
      if(kind==='line'){ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
      else if(kind==='circle'){ctx.arc(a.x,a.y,Math.hypot(b.x-a.x,b.y-a.y),0,Math.PI*2);ctx.stroke();}
      else{
        ctx.translate(b.x,b.y);
        if(kind==='dot')ctx.arc(0,0,r,0,Math.PI*2);
        else if(kind==='square')ctx.rect(-r,-r,r*2,r*2);
        else if(kind==='heart'){
          ctx.moveTo(0,r);ctx.bezierCurveTo(-r*2,-r*.4,-r*.75,-r*1.5,0,-r*.45);
          ctx.bezierCurveTo(r*.75,-r*1.5,r*2,-r*.4,0,r);
        }else{
          var star=kind==='star',count=star?10:3;
          for(var i=0;i<count;i++){
            var angle=i*Math.PI*2/count-Math.PI/2,reach=star&&i%2?r*.45:r;
            if(i)ctx.lineTo(Math.cos(angle)*reach,Math.sin(angle)*reach);
            else ctx.moveTo(Math.cos(angle)*reach,Math.sin(angle)*reach);
          }
        }
        ctx.closePath();ctx.fill();
      }
      ctx.restore();
    }
    // One pair of small sampling surfaces per active stroke. Keep the CPU paint
    // surface in its original colour pipeline when it is sampled by another
    // canvas. Reusing the patches also avoids allocating a canvas on every move.
    function samplePatch(ink,name,side){
      const owner=ink.strokeOwner||ink;
      let sample=owner[name];
      if(!sample||sample.canvas.width!==side){
        sample=owner[name]=canvas(side,side).getContext('2d',{willReadFrequently:true});
      }else sample.clearRect(0,0,side,side);
      return sample;
    }
    function brush(a,b,ink){
      const {size,color,opacity,tool,stamp,lastStamp,editPixels}=ink;
      if(tool==='mix'){
        const radius=Math.max(18,Math.round(size)),distance=Math.hypot(b.x-a.x,b.y-a.y),steps=Math.max(1,Math.ceil(distance/Math.max(2,radius*.5)));
        for(let step=1;step<=steps;step++)mixAt(a.x+(b.x-a.x)*step/steps,a.y+(b.y-a.y)*step/steps,radius,ink);
        return;
      }
      var x=editPixels();x.save();if(tool==='stamp'){if(lastStamp&&Math.hypot(b.x-lastStamp.x,b.y-lastStamp.y)<Math.max(30,size*2)){x.restore();return;}x.globalAlpha=opacity;x.font=Math.max(32,size*3)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(stamp,b.x,b.y);ink.lastStamp=b;x.restore();return;}x.lineCap='round';x.lineJoin='round';x.lineWidth=size;x.globalAlpha=opacity;x.strokeStyle=color;x.fillStyle=color;if(tool==='rainbow'){x.strokeStyle=x.fillStyle='hsl('+((Date.now()/8)%360)+',80%,60%)';}if(tool==='eraser')x.globalCompositeOperation='destination-out';

      if(tool==='blur'||tool==='smudge'){
        var rad=Math.max(6,Math.round(size/2));
        if(tool==='smudge'&&a.x===b.x&&a.y===b.y){x.restore();return;}
        x.beginPath();x.arc(b.x,b.y,rad,0,Math.PI*2);x.clip();
        if(tool==='blur'){
          const patch=samplePatch(ink,'blurSource',rad*2);
          const side=Math.max(2,Math.round(rad/4)),small=samplePatch(ink,'blurTile',side);
          patch.drawImage(x.canvas,rad-b.x,rad-b.y);
          small.drawImage(patch.canvas,0,0,side,side);
          x.globalAlpha=opacity*.8;
          x.drawImage(small.canvas,b.x-rad,b.y-rad,rad*2,rad*2);
        }else{
          const pulled=samplePatch(ink,'smudgeTile',rad*2);
          pulled.drawImage(x.canvas,rad-a.x,rad-a.y);
          x.globalAlpha=opacity*.75;
          x.drawImage(pulled.canvas,b.x-rad,b.y-rad);
        }
      }
      else stroke(x,a,b,ink);x.restore();}
    function mixAt(cx,cy,r,{mixSource,width:WIDTH,height:HEIGHT,opacity,editPixels,allow}){
      if(!mixSource)return;
      const left=Math.max(0,Math.floor(cx-r)),top=Math.max(0,Math.floor(cy-r));
      const w=Math.min(WIDTH,Math.ceil(cx+r))-left,h=Math.min(HEIGHT,Math.ceil(cy+r))-top;
      if(w<1||h<1)return;
      const src=mixSource.data,stride=Math.max(1,Math.floor(r/9));
      const samples=new Map(),rr=r*r;
      let first=-1;
      for(let y=top;y<top+h;y+=stride)for(let x=left;x<left+w;x+=stride){
        const d2=((x+.5-cx)**2+(y+.5-cy)**2)/rr,i=(y*WIDTH+x)*4;
        if(d2>=1||src[i+3]<10||(allow&&!allow(i/4)))continue;
        const key=(src[i]<<16)|(src[i+1]<<8)|src[i+2];
        samples.set(key,(samples.get(key)||0)+src[i+3]*(1-d2));
      }
      // Carry the first pigment across a gap. Do not mark bare paper.
      if(!samples.size)return;
      const m=mixSource;
      // Ignore low-coverage fringe colours created by canvas antialiasing.
      let mass=0,dominant=first,big=0;
      for(const [key,w] of samples){mass+=w;if(w>big){dominant=key;big=w}}
      first=dominant;
      const apart=(a,b)=>Math.max(Math.abs((a>>16)-(b>>16)),Math.abs((a>>8&255)-(b>>8&255)),Math.abs((a&255)-(b&255)))>14;
      let secondary=0,weight=0,nearby;
      for(const [key,w] of samples)if(apart(key,first)){secondary+=w;if(w>weight){weight=w;nearby=key}}
      // A grazing contact shouldn't replace a strong mix with nearly pure paint.
      let varied=secondary>mass*.12;
      if(!varied&&m.pick!=null){
        if(apart(first,m.pick)&&(m.second==null||apart(first,m.second)||m.carry<.08)){
          samples.clear();samples.set(first,1);samples.set(m.pick,1);m.second=first;
          varied=true;
        }
      }
      if(m.pick==null)m.pick=first;
      if(varied){
        m.partner=first!==m.pick?first:nearby??m.second;
        const fresh=Atelier.blendPixels(samples);
        const alpha=Math.min(.72,secondary/mass||.72);
        m.ink=m.ink?fresh.map((v,k)=>v*alpha+m.ink[k]*(1-alpha)):fresh;
        mixSource.carry=1;
      }else{
        mixSource.carry*=.93;
        if(!mixSource.ink||mixSource.carry<.08)return;
      }
      // Leave the source layer shared with undo until two different pigments have actually met.
      if(!m.ctx)m.ctx=editPixels();
      const ctx=m.ctx;
      const patch=ctx.getImageData(left,top,w,h),dst=patch.data;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=((top+y)*WIDTH+left+x)*4,j=(y*w+x)*4;
        if(!src[i+3]||(allow&&!allow(i/4)))continue;
        const d2=((left+x+.5-cx)**2+(top+y+.5-cy)**2)/rr;
        if(d2>=1)continue;
        const edge=Math.min(1,(1-d2)*1.55);
        const strength=edge*edge*(3-2*edge)*opacity*mixSource.carry;
        const empty=!dst[j+3];
        if(strength<=0)continue;
        for(let k=0;k<3;k++){
          const base=empty?src[i+k]:dst[j+k];
          dst[j+k]=base+(mixSource.ink[k]-base)*(empty?1:strength);
        }
        if(dst[j+3]<src[i+3])dst[j+3]+=Math.round((src[i+3]-dst[j+3])*strength);
      }
      ctx.putImageData(patch,left,top);
      mixSource.changed=true;mixSource.lastInk=m.ink;
    }
    return Object.freeze({shape,brush})
  })();
  window.createStudio=function(){
    var screen=document.getElementById('scr-oekaki'),stage=document.getElementById('oe-stage'),view=document.getElementById('oe-cv'),vctx=view.getContext('2d');
    var mixSource=null;
    // Reflections and rotations exist only for the pen path. Never transform imported pictures.
    let inkCopies=1;
    const inkModes=[];
    function inkMode(n){
      inkCopies=n;
      inkModes.forEach((b,i)=>{
        const current=[1,2,6][i]===n;
        b.setAttribute('aria-pressed',String(current));
        if(current)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
      });
      screen.dataset.copies=n;
    }
    // Paper guides are painted on the viewport only, after compositing.
    function guides(s){
      if(inkCopies===1)return;
      vctx.save();vctx.beginPath();vctx.rect(0,0,WIDTH,HEIGHT);vctx.clip();
      vctx.translate(WIDTH/2,HEIGHT/2);
      vctx.setLineDash([6/s,5/s]);vctx.lineWidth=1.6/s;vctx.strokeStyle='rgba(24,118,130,.55)';
      vctx.beginPath();
      if(inkCopies===2){vctx.moveTo(0,-HEIGHT/2);vctx.lineTo(0,HEIGHT/2)}
      else for(const [co,si] of armAngles){vctx.moveTo(0,0);vctx.lineTo(si*1600,-co*1600)}
      vctx.stroke();
      vctx.setLineDash([]);vctx.beginPath();vctx.arc(0,0,4.5/s,0,Math.PI*2);
      vctx.stroke();vctx.restore()
    }
    var layers=[],active=1,tool='pen',stamp='🐶',lastStamp=null,color='#ee6677',size=14,opacity=1,zoom=1,angle=0,pan={x:0,y:0},history=[],future=[],pointer=null,selection=null,floating=null,pointers={},gesture=null,ready=false,busy=false,revision=0,savedRevision=-1,saveTimer=null,saveChain=Promise.resolve(),workChain=Promise.resolve(),artId=null,cardMeta=null,editingCard=false;
    var toolbar=document.getElementById('oe-tools');toolbar.innerHTML='';
    var status=document.createElement('div');status.className='studio-status';status.setAttribute('role','status');stage.appendChild(status);
    var side=document.createElement('aside');side.className='studio-panel hidden';side.setAttribute('aria-label','どうぐとレイヤー');stage.appendChild(side);
    function note(t){status.textContent=t;}
    function layer(name){return {name:name,visible:true,opacity:1,canvas:canvas()};}
    function current(){return layers[active];}
    // Undo snapshots share the unchanged canvases. Fork a layer only before its first edit.
    const frozen=new WeakSet(),encoded=new WeakMap();
    function editPixels(){
      const l=current();
      if(frozen.has(l.canvas)){
        const old=l.canvas;l.canvas=canvas();l.canvas.getContext('2d').drawImage(old,0,0)
      }
      encoded.delete(l.canvas);
      return l.canvas.getContext('2d')
    }
    function layerPNG(c){
      if(!encoded.has(c)){
        const png=c.toDataURL('image/png');
        if(!png.startsWith('data:image/png;base64,')||png.length<30)throw new Error('絵を読み込めません');
        encoded.set(c,png)
      }
      return encoded.get(c)
    }
    let readFailed=false;
    function pack(){return {format:1,width:WIDTH,height:HEIGHT,layers:layers.map(function(l){return {name:l.name,visible:l.visible,opacity:l.opacity,image:layerPNG(l.canvas)};}),active:active,artId:artId,card:cardMeta};}
    function validate(p){if(!p||p.format!==1||!['1000x750','750x1000','900x900'].includes(p.width+'x'+p.height)||!Array.isArray(p.layers)||!p.layers.length||p.layers.length>6)throw new Error('この作品の形式には対応していません');p.layers.forEach(function(l){if(!l||typeof l.name!=='string'||l.name.length>60||typeof l.visible!=='boolean'||!Number.isFinite(l.opacity)||l.opacity<0||l.opacity>1||typeof l.image!=='string'||l.image.length>16000000||!/^data:image\/png;base64,/.test(l.image))throw new Error('作品データが不正です');});}
    function unpack(p){validate(p);return Promise.all(p.layers.map(function(l){return image(l.image).then(function(im){if(im.width!==p.width||im.height!==p.height)throw new Error('画像サイズが不正です');var n=layer(l.name);n.canvas.width=p.width;n.canvas.height=p.height;n.visible=l.visible;n.opacity=l.opacity;n.canvas.getContext('2d').drawImage(im,0,0);
      // Preserve the exact PNG until this layer is edited. Decoding and repacking a
      // transparent edge can otherwise change non-opaque pixels after reopening.
      encoded.set(n.canvas,l.image);return n;});})).then(function(a){WIDTH=p.width;HEIGHT=p.height;layers=a;active=Math.min(a.length-1,Math.max(0,Number(p.active)||0));artId=typeof p.artId==='string'?p.artId:null;cardMeta=p.card||null;selection=null;floating=null;render();layerUI();});}
    function snapshot(){
      return {layers:layers.map(l=>{frozen.add(l.canvas);return {...l}}),active};
    }
    function remember(){if(busy||!ready)return;history.push(snapshot());if(history.length>6)history.shift();future=[];updateButtons();}
    function restore(s){layers=s.layers;active=s.active;selection=null;floating=null;render();layerUI();changed();}
    function changed(){queueCardGlow();revision++;render();updateButtons();clearTimeout(saveTimer);if(readFailed){note('したがきは そのまま。「ほぞん」で さくひんに のこせるよ');return}saveTimer=setTimeout(autosave,650);note('✎ へんこうあり · じどうほぞんします');}
    function autosave(){if(pointer||gesture){saveTimer=setTimeout(autosave,400);return}saveDraft()}
    let pendingSave=-1;
    const retry=button('したがき 未ほぞん　↻ もういちど',()=>{
      retry.disabled=true;
      saveDraft().catch(()=>{}).finally(()=>retry.disabled=false)
    });
    retry.hidden=true;retry.id='oe-retry161';
    function saveDraft(){
      clearTimeout(saveTimer);
      if(!ready||readFailed)return Promise.resolve();
      commitSelection();
      const r=revision;
      if(savedRevision===r||pendingSave===r)return saveChain;
      pendingSave=r;
      // Take an immutable snapshot now. Reuse a queued write when hide/pagehide/leave overlap.
      let data,error;
      try{data=pack();validate(data)}catch(e){error=e}
      saveChain=saveChain.catch(()=>{}).then(()=>{
        if(error)throw error;
        return draftIO(data)
      }).then(()=>{
        savedRevision=r;retry.hidden=true;
        note(revision===r?'✓ したがき ほぞんずみ':'✎ つづきを ほぞんします')
      }).catch(()=>{
        retry.hidden=false;
        note('このまま とじずに、あきようりょうを みてね');
        throw new Error('下書きの保存に失敗しました')
      }).finally(()=>{if(pendingSave===r)pendingSave=-1});
      saveChain.catch(()=>{});
      return saveChain
    }
    function composite(){var c=canvas(),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,WIDTH,HEIGHT);layers.forEach(function(l){if(l.visible){x.globalAlpha=l.opacity;x.drawImage(l.canvas,0,0);}});x.globalAlpha=1;return c;}
    // The paper doesn't move inside a stroke. Invalidate on layout changes, before and after a gesture.
    let paperBounds=null;
    function forgetBounds(){paperBounds=null}
    screen.addEventListener('scroll',forgetBounds,true);
    if(window.ResizeObserver){
      const watch=new ResizeObserver(forgetBounds);watch.observe(stage);watch.observe(view)
    }
    function fit(r){return Math.min((r.width-32)/WIDTH,(r.height-58)/HEIGHT)*zoom;}
    function render(){
      if(renderJob){cancelAnimationFrame(renderJob);renderJob=0}
      if(!layers.length)return;
      var r=pointer&&paperBounds?paperBounds.stage:stage.getBoundingClientRect();
      colorGuide(r);if(!r.width||!r.height)return;var d=Math.min(devicePixelRatio||1,1.5);if(view.width!==Math.round(r.width*d)||view.height!==Math.round(r.height*d)){view.width=Math.round(r.width*d);view.height=Math.round(r.height*d);}vctx.setTransform(d,0,0,d,0,0);vctx.clearRect(0,0,r.width,r.height);vctx.save();vctx.translate(r.width/2+pan.x,r.height/2+pan.y);vctx.rotate(angle);var s=fit(r);vctx.scale(s,s);vctx.translate(-WIDTH/2,-HEIGHT/2);vctx.fillStyle='#accac0';vctx.fillRect(0,4/s,WIDTH,HEIGHT);vctx.fillStyle='#fff';vctx.fillRect(0,0,WIDTH,HEIGHT);layers.forEach(function(l){if(l.visible){vctx.globalAlpha=l.opacity;vctx.drawImage(l.canvas,0,0);}});vctx.globalAlpha=1;guides(s);if(floating){vctx.save();vctx.translate(floating.x+floating.w/2,floating.y+floating.h/2);vctx.rotate(floating.angle);vctx.drawImage(floating.canvas,-floating.w/2,-floating.h/2,floating.w,floating.h);vctx.restore();}if(pointer&&pointer.shape){vctx.save();vctx.beginPath();vctx.rect(0,0,WIDTH,HEIGHT);vctx.clip();drawGeometry(vctx,pointer.shape,pointer.start,pointer.p);vctx.restore();}if(selection){vctx.strokeStyle='#3259b8';vctx.lineWidth=2/s;vctx.setLineDash([8/s,5/s]);vctx.strokeRect(selection.x,selection.y,selection.w,selection.h);}vctx.restore();}
    function point(e){
      if(!paperBounds||e.type==='pointerdown'||e.type==='pointerup'){
        paperBounds={view:view.getBoundingClientRect(),stage:stage.getBoundingClientRect()}
      }
      var r=paperBounds.view,x=e.clientX-r.left-r.width/2-pan.x,y=e.clientY-r.top-r.height/2-pan.y,s=fit(paperBounds.stage),co=Math.cos(-angle),si=Math.sin(-angle);return{x:(x*co-y*si)/s+WIDTH/2,y:(x*si+y*co)/s+HEIGHT/2};}
    function inside(p){return p.x>=0&&p.y>=0&&p.x<WIDTH&&p.y<HEIGHT;}
    function commitSelection(){if(!floating)return;var x=editPixels();x.save();x.translate(floating.x+floating.w/2,floating.y+floating.h/2);x.rotate(floating.angle);x.drawImage(floating.canvas,-floating.w/2,-floating.h/2,floating.w,floating.h);x.restore();floating=null;selection=null;render();}
    function lift(){if(!selection||floating)return;var r=selection;if(r.w<2||r.h<2)return;var c=canvas(Math.ceil(r.w),Math.ceil(r.h));c.getContext('2d').drawImage(current().canvas,r.x,r.y,r.w,r.h,0,0,c.width,c.height);editPixels().clearRect(r.x,r.y,r.w,r.h);floating={canvas:c,x:r.x,y:r.y,w:r.w,h:r.h,angle:0};}
    function drawGeometry(ctx,kind,a,b){StudioInk.shape(ctx,kind,a,b,{color,size,opacity})}
    function brush(a,b){
      const ink={width:WIDTH,height:HEIGHT,inkCopies,color,size,opacity,tool,stamp,lastStamp,mixSource,editPixels,strokeOwner:pointer};
      StudioInk.brush(a,b,ink);lastStamp=ink.lastStamp
    }
    // Read one transparent composite per gesture, never the white paper.
    // A new layer can pick up colour from below without modifying those layers.
    // A small travelling paint sample is a sibling of the canvas: exporting, stamping, saving and undo never capture it.
    let dab,swatches,dabText;
    const rgbKey=value=>'#'+value.toString(16).padStart(6,'0');
    function colorGuide(r){
      const finger=pointer?.drawing&&mixSource&&pointers[pointer.id];
      if(!finger){if(dab&&!dab.hidden)dab.hidden=true;return}
      if(!dab){
        dab=document.createElement('div');dab.className='dab164';dab.setAttribute('aria-hidden','true');
        dab.innerHTML='<i></i><b>＋</b><i></i><b>→</b><i></i><span></span>';
        swatches=dab.querySelectorAll('i');dabText=dab.lastChild;stage.appendChild(dab)
      }
      const m=mixSource,step=m.changed?'2':m.pick==null?'0':'1';
      const ink=m.changed?Atelier.kit.hex(m.lastInk.map(Math.round)):'';
      const colors=[m.pick==null?'':rgbKey(m.pick),m.partner==null?'':rgbKey(m.partner),ink];
      if(dab.dataset.step!==step){
        dab.dataset.step=step;
        dabText.textContent=step==='0'?'いろに さわろう':step==='1'?'もう ひといろ':'まざった！'
      }
      if(dab.dataset.ink!==ink)dab.dataset.ink=ink;
      swatches.forEach((dot,i)=>{
        if(dot.dataset.hex===colors[i])return;
        dot.dataset.hex=colors[i];dot.style.backgroundColor=colors[i];dot.textContent=colors[i]?'':'？'
      });
      const x=Math.round(Math.min(r.width-99,Math.max(99,finger.x-r.left))),y=finger.y-r.top;
      const top=y<115?y+53:y-111;
      dab.style.transform='translate3d('+(x-91)+'px,'+Math.round(Math.max(5,Math.min(r.height-74,top)))+'px,0)';
      if(dab.hidden)dab.hidden=false
    }
    function sampleLayers(){
      const ctx=canvas().getContext('2d',{willReadFrequently:true});
      layers.slice(0,active+1).forEach(l=>{
        if(l.visible && l.opacity>0){ctx.globalAlpha=l.opacity;ctx.drawImage(l.canvas,0,0);}
      });
      try{return {data:ctx.getImageData(0,0,WIDTH,HEIGHT).data,ink:null,carry:0,changed:false}}
      finally{ctx.canvas.width=1;ctx.canvas.height=1}
    }
    function bucket(p){var src=composite().getContext('2d').getImageData(0,0,WIDTH,HEIGHT).data,x=editPixels(),dest=x.getImageData(0,0,WIDTH,HEIGHT),data=dest.data,seed=Math.floor(p.y)*WIDTH+Math.floor(p.x),base=Array.prototype.slice.call(src,seed*4,seed*4+4),seen=new Uint8Array(WIDTH*HEIGHT),queue=new Int32Array(WIDTH*HEIGHT),head=0,tail=1,n=parseInt(color.slice(1),16),rgb=[n>>16,(n>>8)&255,n&255];queue[0]=seed;seen[seed]=1;
      function visit(i){if(seen[i])return;seen[i]=1;var j=i*4;if(Math.abs(src[j]-base[0])+Math.abs(src[j+1]-base[1])+Math.abs(src[j+2]-base[2])<80)queue[tail++]=i;}
      while(head<tail){var i=queue[head++],j=i*4;data[j]=rgb[0];data[j+1]=rgb[1];data[j+2]=rgb[2];data[j+3]=Math.round(opacity*255);if(i%WIDTH)visit(i-1);if(i%WIDTH<WIDTH-1)visit(i+1);if(i>=WIDTH)visit(i-WIDTH);if(i<WIDTH*(HEIGHT-1))visit(i+WIDTH);}x.putImageData(dest,0,0);
    }
    function gestureState(){var a=Object.keys(pointers).map(function(k){return pointers[k];});if(a.length<2)return null;return{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.max(1,Math.hypot(a[1].x-a[0].x,a[1].y-a[0].y)),a:Math.atan2(a[1].y-a[0].y,a[1].x-a[0].x)};}
    let renderJob=0;
    function scheduleRender(){if(!renderJob)renderJob=requestAnimationFrame(()=>{renderJob=0;render()})}
    function cancelDrawing(){
      if(renderJob){cancelAnimationFrame(renderJob);renderJob=0}
      if(pointer?.drawing&&pointer.before){
        layers=pointer.before.image.layers;active=pointer.before.image.active;
        history=pointer.before.history;future=pointer.before.future;updateButtons();
      }
      if(pointer?.selecting){selection=null;history.pop();updateButtons()}
      if(pointer?.moving&&floating){Object.assign(floating,pointer.origin);Object.assign(selection,pointer.origin)}
      pointer=null;mixSource=null;forgetBounds();render()
    }
    view.addEventListener('pointerdown',function(e){if(!ready||busy)return;e.preventDefault();pointers[e.pointerId]={x:e.clientX,y:e.clientY};try{view.setPointerCapture(e.pointerId);}catch(ignore){}if(Object.keys(pointers).length===2){cancelDrawing();var g=gestureState();gesture={start:g,zoom:zoom,angle:angle,pan:{x:pan.x,y:pan.y}};render();return;}if(gesture)return;var p=point(e);if(tool==='pan'){pointer={id:e.pointerId,p:p,screen:{x:e.clientX,y:e.clientY},pan:{x:pan.x,y:pan.y}};return;}if(!inside(p)){note('しろい かみに かこう');return;}
      if(!current().visible||!current().opacity){note('えがくレイヤーの目をひらいてね');return;}if(tool==='select'){if(floating){pointer={id:e.pointerId,p:p,moving:true,origin:{x:floating.x,y:floating.y}};return;}commitSelection();remember();selection={x:p.x,y:p.y,w:0,h:0};pointer={id:e.pointerId,p:p,start:p,selecting:true};return;}commitSelection();
      if(tool==='line'||tool==='circle'){pointer={id:e.pointerId,start:p,p:p,shape:tool};render();return;}
      const before={history:history.slice(),future};
      remember();before.image=history.at(-1);
      pointer={id:e.pointerId,p:p,drawing:true,before,beforeMix:tool==='mix'?before:null};
      if(tool==='shapeStamp'){drawGeometry(editPixels(),stampChoice.value,p,p);render();return;}lastStamp=null;mixSource=tool==='mix'?sampleLayers():null;if(tool==='bucket')bucket(p);else brush(p,p);render();});
    view.addEventListener('pointermove',function(e){if(pointers[e.pointerId])pointers[e.pointerId]={x:e.clientX,y:e.clientY};if(gesture){var g=gestureState();if(!g)return;zoom=Math.max(.35,Math.min(5,gesture.zoom*g.d/gesture.start.d));angle=gesture.angle+g.a-gesture.start.a;pan.x=gesture.pan.x+g.x-gesture.start.x;pan.y=gesture.pan.y+g.y-gesture.start.y;scheduleRender();return;}if(!pointer||pointer.id!==e.pointerId)return;var p=point(e);if(tool==='pan'){pan.x=pointer.pan.x+e.clientX-pointer.screen.x;pan.y=pointer.pan.y+e.clientY-pointer.screen.y;}else if(pointer.selecting){selection={x:Math.max(0,Math.min(pointer.start.x,p.x)),y:Math.max(0,Math.min(pointer.start.y,p.y)),w:Math.min(WIDTH,Math.max(pointer.start.x,p.x))-Math.max(0,Math.min(pointer.start.x,p.x)),h:Math.min(HEIGHT,Math.max(pointer.start.y,p.y))-Math.max(0,Math.min(pointer.start.y,p.y))};}else if(pointer.moving&&floating){floating.x+=p.x-pointer.p.x;floating.y+=p.y-pointer.p.y;selection.x=floating.x;selection.y=floating.y;}else if(pointer.drawing&&tool!=='bucket'&&tool!=='shapeStamp'){var smooth={x:pointer.p.x+(p.x-pointer.p.x)*.65,y:pointer.p.y+(p.y-pointer.p.y)*.65};brush(pointer.p,smooth);p=smooth;}pointer.p=p;scheduleRender();});
    function end(e){delete pointers[e.pointerId];if(gesture){if(!Object.keys(pointers).length){gesture=null;render()}return;}if(!pointer||pointer.id!==e.pointerId)return;
      if(e.type!=='pointerup'){cancelDrawing();return}
      if(pointer.selecting){lift();note('選んだ絵をドラッグ。選択どうぐで大きさ・回転を変えられます');}var edited=pointer.drawing||pointer.moving;
      if(pointer.shape&&e.type==='pointerup'){
        var finish=point(e);
        if(Math.hypot(finish.x-pointer.start.x,finish.y-pointer.start.y)>=2){
          remember();drawGeometry(editPixels(),pointer.shape,pointer.start,finish);edited=true;
        }
      }
      if(pointer.drawing&&['pen','eraser','rainbow'].includes(tool)){
        const p=point(e);
        if(Math.hypot(p.x-pointer.p.x,p.y-pointer.p.y)>.25)brush(pointer.p,p)
      }
      if(pointer.beforeMix&&mixSource&&e.type==='pointerup')brush(pointer.p,point(e));
      if(pointer.beforeMix&&mixSource?.changed){
        const result=Atelier.kit.hex(mixSource.lastInk.map(Math.round));
        chip(result);note('まざったよ！ 「まぜた いろ」で つかえるよ');
        try{localStorage.setItem('asobi-last-mixed',result)}catch{}
      }
      if(pointer.beforeMix&&mixSource&&!mixSource.changed){
        history=pointer.beforeMix.history;future=pointer.beforeMix.future;updateButtons();
        edited=false;note('２つの いろを かいて つなぐように なぞってね');
      }
      pointer=null;mixSource=null;forgetBounds();if(edited){changed();}else render();}
    view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);view.addEventListener('lostpointercapture',end);
    var toolLabel=document.createElement('strong');toolLabel.className='studio-active-tool';toolLabel.textContent='✏ ペン 選択中';toolLabel.setAttribute('aria-live','polite');
    var toolExample=document.createElement('canvas');toolExample.width=178;toolExample.height=25;toolExample.hidden=true;
    const strip=document.createElement('div');strip.className='studio-tool-strip';
    strip.append(toolLabel,toolExample,retry);toolbar.before(strip);
    var toolHint={line:'はしから はしへ ドラッグ',circle:'まんなかから 外へ ドラッグ',shapeStamp:'図形をえらんで 紙をタップ',blur:'せんの ふちを なでる',smudge:'いろを そとへ ひっぱる',mix:'いろから いろへ ゆびで くるくる'};
    function explainTool(label){
      if(!['pen','eraser','rainbow'].includes(tool)&&inkCopies!==1)inkMode(1);
      var hint=toolHint[tool]||(inkCopies===2?'ひだりと みぎに おなじ せん':inkCopies===6?'まんなかの まわりに ６つの せん':'');
      toolLabel.textContent=label+(hint?' · '+hint:' 選択中');
      var hasExample=tool==='blur'||tool==='smudge'||tool==='mix';
      toolExample.hidden=!hasExample;stampChoice.hidden=tool!=='shapeStamp';
      if(!hasExample)return;
      var x=toolExample.getContext('2d');x.clearRect(0,0,178,25);
      x.fillStyle='#ef404d';x.fillRect(3,4,32,17);
      if(tool==='mix'){x.fillStyle='#2e77e4';x.fillRect(35,4,32,17);}
      x.font='17px sans-serif';x.fillStyle='#ffffff';x.fillText('→',78,19);
      if(tool==='blur'){
        var soft=x.createLinearGradient(104,0,159,0);
        soft.addColorStop(0,'rgba(240,75,104,0)');soft.addColorStop(.35,'#ef404d');soft.addColorStop(.65,'#ef404d');soft.addColorStop(1,'rgba(240,75,104,0)');
        x.fillStyle=soft;x.fillRect(104,4,55,17);
      }else if(tool==='smudge'){
        x.fillStyle='#ef404d';x.beginPath();x.moveTo(104,4);x.lineTo(130,4);x.lineTo(172,12);x.lineTo(130,21);x.lineTo(104,21);x.fill();
      }else{
        x.fillStyle='#ef404d';x.fillRect(104,4,17,17);x.fillStyle='#8c50bb';x.fillRect(121,4,30,17);x.fillStyle='#2e77e4';x.fillRect(151,4,17,17);
      }
      toolExample.setAttribute('aria-label',hint+'の見本');
    }
    var toolButtons={};[['pen','✏ ペン'],['line','╱ 直線'],['circle','○ 丸'],['shapeStamp','◆ 図形スタンプ'],['eraser','▱ けす'],['bucket','▣ バケツ'],['select','▧ えらぶ'],['pan','✋ うごかす'],['blur','◌ ぼかす'],['smudge','〰 のばす'],['mix','◐ まぜる']].forEach(function(t){var b=button(t[1],function(){commitSelection();tool=t[0];Object.keys(toolButtons).forEach(function(k){toolButtons[k].setAttribute('aria-pressed',k===tool?'true':'false');});explainTool(t[1]);note(toolHint[tool]?'': '２本指で拡大・回転できます');render();});b.dataset.tool=t[0];b.setAttribute('aria-pressed',t[0]===tool?'true':'false');toolbar.appendChild(b);toolButtons[t[0]]=b;});
    var stampChoice=document.createElement('select');stampChoice.setAttribute('aria-label','図形スタンプの形');stampChoice.hidden=true;
    [['dot','● 丸'],['square','■ 四角'],['triangle','▲ 三角'],['star','★ 星'],['heart','♥ ハート']].forEach(function(shape){
      var option=document.createElement('option');option.value=shape[0];option.textContent=shape[1];stampChoice.appendChild(option);
    });
    toolButtons.shapeStamp.after(stampChoice);
    function extraTool(id,label){var b=button(label,function(){commitSelection();tool=id;Object.keys(toolButtons).forEach(function(k){toolButtons[k].setAttribute('aria-pressed',k===tool?'true':'false');});explainTool(label);note(label);});toolButtons[id]=b;b.setAttribute('aria-pressed','false');side.appendChild(b);return b;}
    extraTool('rainbow','🌈 にじいろペン');extraTool('stamp','★ スタンプ');
    var stamps=document.createElement('details'),summary=document.createElement('summary');summary.textContent='スタンプをえらぶ';stamps.appendChild(summary);Array.from('🐶🐱🐭🐰🦊🐻🐼🐸🐵🐥🦁🐮🐷🐨🦄🐟🐬🐙🦋🐞🦖🦕🌸🌷🌻🍀🌈⭐🌙☀️☁️⛄❄️🔥🍎🍌🍓🍉🍦🍩🍰🍭🚗🚌🚒🚂✈️🚀⛵⚽🏀🎈🎁🎀🎵🎹🥁👑💎💖✨😀😆😍😺🤖👻').forEach(function(ch){stamps.appendChild(button(ch,function(){stamp=ch;toolButtons.stamp.click();}));});side.appendChild(stamps);
    var colorInput=document.createElement('input');colorInput.type='color';colorInput.value=color;colorInput.setAttribute('aria-label','いろ');colorInput.addEventListener('input',function(){color=colorInput.value;if(tool==='mix')toolButtons.pen.click();});toolbar.appendChild(colorInput);
    toolButtons.pen.after(colorInput);
    const effects=document.createElement('div');
    effects.className='studio-effects basic';
    effects.setAttribute('role','group');
    effects.setAttribute('aria-label','ぬった いろを かえる');
    effects.append(toolButtons.mix,toolButtons.blur,toolButtons.smudge);
    toolbar.appendChild(effects);
    function range(label,min,max,value,fn,parent){var box=document.createElement('label');box.textContent=label;var r=document.createElement('input');r.type='range';r.min=min;r.max=max;r.value=value;r.setAttribute('aria-label',label);r.addEventListener('input',function(){fn(Number(r.value));});box.appendChild(r);(parent||side).appendChild(box);return r;}
    range('ふとさ',2,100,size,function(v){size=v;},toolbar).parentElement.classList.add('basic','line-size');
    var clearAll=button('全消し',function(){if(!ready||busy)return;confirmDialog('全部のレイヤーの絵を消す？','保存済みのカードは消えません。この紙の絵を全消しします。「ひとつ戻す」で取り消せます。',function(){commitSelection();remember();layers.forEach(function(l){l.canvas=canvas();});selection=null;floating=null;changed();return Promise.resolve();},'全消しする');});clearAll.dataset.action='clear-all';toolbar.appendChild(clearAll);
    toolbar.appendChild(button('☷ どうぐ',function(){side.classList.toggle('hidden');}));
    side.appendChild(button('× とじる',function(){side.classList.add('hidden');}));
    var intro=document.createElement('p');intro.textContent='レイヤーは上から重なります。２本指で拡大・回転。';side.appendChild(intro);
    range('ペンのこさ',5,100,100,function(v){opacity=v/100;});
    var layerOpacity;var layerBox=document.createElement('div');layerBox.className='studio-layers';side.appendChild(layerBox);
    function layerUI(){if(layerOpacity)layerOpacity.value=Math.round(current().opacity*100);layerBox.innerHTML='';layers.slice().reverse().forEach(function(l,rev){var i=layers.length-1-rev,row=document.createElement('div');row.className='studio-layer'+(i===active?' selected':'');row.appendChild(button(l.visible?'◉':'○',function(){commitSelection();remember();l.visible=!l.visible;layerUI();changed();}));row.appendChild(button(l.name,function(){commitSelection();active=i;layerUI();}));row.appendChild(button('↑',function(){if(i===layers.length-1)return;commitSelection();remember();layers.splice(i,1);layers.splice(i+1,0,l);active=i+1;layerUI();changed();}));layerBox.appendChild(row);});}
    side.appendChild(button('＋ レイヤー',function(){if(layers.length>=6){note('この端末では６枚までです');return;}commitSelection();remember();layers.push(layer('レイヤー '+(layers.length+1)));active=layers.length-1;layerUI();changed();}));
    layerOpacity=range('レイヤーのこさ',0,100,100,function(v){commitSelection();if(!side.dataset.opacityEdit){remember();side.dataset.opacityEdit='1';}current().opacity=v/100;changed();});side.addEventListener('change',function(){delete side.dataset.opacityEdit;});
    side.appendChild(button('レイヤーを削除',function(){if(layers.length===1){note('最後の１枚は残します');return;}if(!confirm('選んでいるレイヤーを削除しますか？ 元に戻すこともできます。'))return;commitSelection();remember();layers.splice(active,1);active=Math.min(active,layers.length-1);layerUI();changed();}));
    side.appendChild(button('選んだ絵を大きく',function(){if(!floating)return;floating.w*=1.15;floating.h*=1.15;selection.w=floating.w;selection.h=floating.h;render();}));side.appendChild(button('選んだ絵を小さく',function(){if(!floating)return;floating.w/=1.15;floating.h/=1.15;selection.w=floating.w;selection.h=floating.h;render();}));side.appendChild(button('選んだ絵を回転 ↻',function(){if(!floating)return;floating.angle+=Math.PI/12;render();}));side.appendChild(button('選択を確定 ✓',function(){commitSelection();changed();}));
    side.appendChild(button('表示をもどす ⤢',function(){zoom=1;angle=0;pan={x:0,y:0};render();}));
    var redo=button('↪ やりなおす',function(){if(!future.length||busy)return;commitSelection();history.push(snapshot());restore(future.pop());});toolbar.prepend(redo);toolbar.prepend(document.getElementById('oe-undo'));var fresh=document.getElementById('oe-clear');fresh.classList.add('studio-new');side.appendChild(fresh);var modeNav=document.createElement('nav');modeNav.className='studio-mode-tabs';modeNav.setAttribute('aria-label','お絵描きのモード');for(const [n,label] of [[1,'じゆう'],[2,'かがみ'],[6,'おはな']]){
      const b=button(label,()=>{
        if(!ready||busy||pointer||gesture)return;
        inkMode(n);
        toolButtons.pen.click();
        note(n===1?'すきな せんを かこう':n===2?'てんせんの よこに はねを かいてみよう':'まんなかの そばに ひとひら かこう');
        sfx('drop')
      });
      b.dataset.inkMode=String(n);inkModes.push(b);modeNav.append(b)
    }
    inkMode(1);
    const print=button('✿ もよう',function(){
      if(!ready||busy||pointer)return;
      Discovery.print(function(pattern){
        if(!ready||busy||!current().visible||!current().opacity)return false;
        commitSelection();remember();
        const d=Math.min(WIDTH,HEIGHT)*.94;
        editPixels().drawImage(pattern,(WIDTH-d)/2,(HEIGHT-d)/2,d,d);
        changed();return true;
      });
    });
    print.id='oe-pattern';modeNav.appendChild(print);document.querySelectorAll('#scr-oekaki .oe-modebtn').forEach(function(b){modeNav.appendChild(b);});document.querySelector('#scr-oekaki .topbar').after(modeNav);
    // Keep the full toolbar available without filling the first drawing screen.
    const lastPaint=button('まぜた いろ',()=>{toolButtons.pen.click();colorInput.value=color=lastPaint.dataset.hex;colorInput.dispatchEvent(new Event('input',{bubbles:true}));note('まぜた いろで かこう')});
    lastPaint.className='paint-chip';lastPaint.hidden=true;
    function chip(hex){
      if(!/^#[0-9a-f]{6}$/i.test(hex))return;
      lastPaint.dataset.hex=hex;lastPaint.style.setProperty('--chip',hex);lastPaint.hidden=false;
      document.dispatchEvent(new CustomEvent('paintChip',{detail:hex}));
    }
    document.addEventListener('paintChip',e=>{
      if(!/^#[0-9a-f]{6}$/i.test(e.detail))return;
      lastPaint.dataset.hex=e.detail;lastPaint.style.setProperty('--chip',e.detail);lastPaint.hidden=false;
    });
    const shelf=button('◧ いろだな',()=>{
      const d=Playroom.dialog('いろと もよう'),row=d.querySelector('.play-row');
      PaintLab.fabric({d,row,color,last:lastPaint.dataset.hex,
        use:ink=>OE.usePaint(ink),
        swap:()=>{toolbar.classList.toggle('left157');try{localStorage.setItem('asobi-left-tools',toolbar.classList.contains('left157')?'1':'0')}catch{}},
        place:sample=>{
        if(!ready||busy||pointer||!current().visible||!current().opacity){d.querySelector('p').textContent='かける レイヤーを えらんでね';return}
        commitSelection();
        const preview=canvas(640,Math.round(640*HEIGHT/WIDTH)),base=composite(),ctx=preview.getContext('2d');
        row.before(preview);preview.className='paper158';row.replaceChildren();
        d.classList.add('placing');d.querySelector('h2').textContent='どこに おす？';
        let scale=.42,angle=0,x=.5,y=.5,finger=null;
        function stamp(g,w,h){
          const a=w*scale,b=a*164/256;
          g.save();g.translate(w*x,h*y);g.rotate(angle);g.drawImage(sample,-a/2,-b/2,a,b);g.restore()
        }
        function paint(){
          const w=preview.width,h=preview.height,vertical=Math.abs(Math.sin(angle))>.5;
          const rx=scale*(vertical?164/256:1)/2,ry=scale*w/h*(vertical?1:164/256)/2;
          x=Math.max(rx,Math.min(1-rx,x));y=Math.max(ry,Math.min(1-ry,y));
          ctx.globalAlpha=1;ctx.drawImage(base,0,0,w,h);ctx.globalAlpha=.68;stamp(ctx,w,h);
          ctx.globalAlpha=1;ctx.strokeStyle='#00756a';ctx.setLineDash([6,4]);ctx.strokeRect(w*(x-rx),h*(y-ry),w*rx*2,h*ry*2)
        }
        preview.onpointerdown=e=>{if(finger!==null)return;finger=e.pointerId;preview.setPointerCapture(finger);preview.onpointermove(e)};
        preview.onpointermove=e=>{if(finger!==e.pointerId)return;const r=preview.getBoundingClientRect();x=(e.clientX-r.left)/r.width;y=(e.clientY-r.top)/r.height;paint()};
        preview.onlostpointercapture=()=>finger=null;
        Playroom.btn(row,'大小',()=>{scale=scale===.42?.24:.42;paint()});
        Playroom.btn(row,'↻ まわす',()=>{angle+=Math.PI/2;paint()});
        Playroom.btn(row,'やめる',()=>d.close());
        Playroom.btn(row,'✓ ここに おす',()=>{
          if(!ready||busy||pointer||!current().visible)return;
          remember();stamp(editPixels(),WIDTH,HEIGHT);changed();d.close()
        });
        d.addEventListener('close',()=>{base.width=preview.width=1},{once:true});
        d.querySelector('p').textContent='かみの うえで うごかしてね';paint()
      }});
    });shelf.className='basic';shelf.id='oe-shelf157';toolbar.append(shelf);
    try{toolbar.classList.toggle('left157',localStorage.getItem('asobi-left-tools')==='1')}catch{}
    const more=button('もっと ＋',()=>layout(!toolbar.classList.contains('simple')));
    toolbar.classList.add('paint-tools');
    redo.classList.add('basic','oe-redo161');
    const keep=[toolButtons.pen,colorInput,toolButtons.eraser,document.getElementById('oe-undo')];
    keep.forEach(b=>b.classList.add('basic'));
    const challenge=button('えの おだい',()=>{
      const d=Playroom.dialog('なにを かこう？');
      const row=d.querySelector('.play-row');
      ['はっぱに かおを かこう','かいがらの おうち','つきに のったら？','ききゅうで どこへ？'].forEach((title,i)=>{
        const b=Playroom.btn(row,title,()=>{
          stage.querySelector('.sketch-guide')?.remove();
          const tag=Playroom.btn(stage,title+' ×',()=>tag.remove());
          tag.className='sketch-guide';tag.prepend(Garden.toy(12+i));d.close();
        });
        b.className='sketch-choice';b.prepend(Garden.toy(12+i))
      });
    });challenge.classList.add('basic');toolbar.append(lastPaint,challenge,more);more.classList.add('basic');
    function layout(simple){
      if(simple){if(!['pen','eraser','mix'].includes(tool))toolButtons.pen.click();side.classList.add('hidden')}
      toolbar.classList.toggle('simple',simple);more.textContent=simple?'もっと ＋':'すっきり';
      more.setAttribute('aria-expanded',String(!simple));
      try{localStorage.setItem('asobi-draw-layout',simple?'simple':'all')}catch{}
      requestAnimationFrame(()=>{if(cur==='oekaki')render()});
    }
    let compact=true;
    try{compact=localStorage.getItem('asobi-draw-layout')!=='all';chip(localStorage.getItem('asobi-last-mixed'))}catch{}
    layout(compact);
    Fine.tools(toolbar,()=>[tool,color,size,opacity,stamp]);
    function updateButtons(){document.getElementById('oe-undo').disabled=!history.length||busy;redo.disabled=!future.length||busy;}
    document.getElementById('oe-undo').addEventListener('click',function(){if(!history.length||busy)return;commitSelection();future.push(snapshot());restore(history.pop());});
    document.getElementById('oe-clear').textContent='＋ あたらしい絵';document.getElementById('oe-clear').addEventListener('click',function(){if(!ready||busy)return;const d=Playroom.dialog('あたらしい かみ');d.querySelector('p').textContent='いまの えを ほぞんしてから はじめるよ';
      const row=d.querySelector('.play-row');row.classList.add('paper-menu');
      for(const [name,w,h] of [['たて',750,1000],['よこ',1000,750],['ましかく',900,900]]){
        const b=Playroom.btn(row,name,async()=>{
          row.querySelectorAll('button').forEach(x=>x.disabled=true);
          try{
            await saveDraft();
            const blank=canvas().toDataURL('image/png');
            if(cardMeta||artId||layers.some(l=>l.canvas.toDataURL('image/png')!==blank))await saveWork();
            d.close();
            WIDTH=w;HEIGHT=h;history=[];future=[];layers=[layer('背景'),layer('色'),layer('線')];active=2;artId=null;cardMeta=null;zoom=1;angle=0;pan={x:0,y:0};layerUI();changed();await saveDraft()}
          catch{note('ほぞん できませんでした。あきようりょうを みてね');d.close()}
        });
        b.style.setProperty('--paper',w+' / '+h);
      }
    });
    let idea=0;
    document.getElementById('oe-idea').onclick=function(){
      const specific={mix:3,smudge:4,blur:5};
      ModeCoach.tip('art',specific[tool]??(idea++%3),note);
    };
    document.getElementById('oe-save').addEventListener('click',function(){saveWork().then(function(work){note('✓ さくひんてんに保存しました');if(cur==='oekaki'){
        ModeCoach.praise('yayArt');
        try{
          if(!localStorage.getItem('asobi-first-art-tour')){
            const {d,msg,row}=Fine.panel('ほぞん できたよ！');
            const image=document.createElement('img');image.src=work.img;image.className='saved-picture';image.alt='ほぞんした え';row.before(image);
            msg.textContent='「さくひん」で また かけるよ。カードに すると「カードちょう」に ならぶよ';
            Playroom.btn(row,'さくひん',()=>{d.close();show('gallery')});
            Playroom.btn(row,'カードにする',()=>{d.close();cardBtn.click()});
            Playroom.btn(row,'カードちょう',()=>{d.close();bookBtn.click()});
            localStorage.setItem('asobi-first-art-tour','1');
          }
        }catch{}
      }}).catch(function(e){note(e.message);});});
    // Reuse the draft layers at thumbnail resolution only when a gesture is committed.
    const corner=document.createElement('button'),thumb=canvas(92,68);
    corner.id='corner166';corner.setAttribute('aria-label','えを のこす・カード・さくひん');corner.append(thumb);
    const holder=document.querySelector('#oe-stage');holder.append(corner);corner.append('さくひん');
    function mini166(){
      const ctx=thumb.getContext('2d'),s=Math.min(92/WIDTH,68/HEIGHT);
      ctx.clearRect(0,0,92,68);
      layers.forEach(l=>{if(l.visible){ctx.globalAlpha=l.opacity;ctx.drawImage(l.canvas,(92-s*WIDTH)/2,(68-s*HEIGHT)/2,s*WIDTH,s*HEIGHT)}});
    }
    corner.onclick=()=>{
      if(!ready||busy||pointer||gesture)return;
      const {body,d}=Play166.sheet('この えを どうする？');
      const preview=canvas(276,204);preview.className='draft167';preview.getContext('2d').drawImage(thumb,0,0,276,204);
      body.append(preview,Play166.btn('つづきを かく',()=>d.close(),'go166'));
      for(const [name,a] of [['えを のこす',()=>document.getElementById('oe-save').click()],['カードにする',()=>cardBtn.click()],['さくひんを みる',()=>show('gallery')]]){
        body.append(Play166.btn(name,()=>{d.close();a()}))
      }
    };
    var cardGlowTimer;
    function queueCardGlow(){
      mini166();
      clearTimeout(cardGlowTimer);
      cardBtn.classList.remove('studio-card-ready');
      if(cardMeta)return;
      cardGlowTimer=setTimeout(function(){
        if(!ready||busy||pointer||gesture||cur!=='oekaki')return;
        var sample=canvas(48,36),ctx=sample.getContext('2d'),pixels=0;
        layers.forEach(function(l){if(l.visible&&l.opacity>0){ctx.globalAlpha=l.opacity;ctx.drawImage(l.canvas,0,0,48,36);}});
        var data=ctx.getImageData(0,0,48,36).data;
        for(var i=3;i<data.length;i+=4)if(data[i]>=32&&++pixels>=8){
          cardBtn.classList.add('studio-card-ready');break;
        }
      },1600);
    }
    view.addEventListener('pointerdown',function(){
      clearTimeout(cardGlowTimer);cardBtn.classList.remove('studio-card-ready');
    });
    view.addEventListener('pointerup',queueCardGlow);
    view.addEventListener('pointercancel',queueCardGlow);
    var cardBtn=button('▣ カードにする',function(){if(!ready||busy)return;clearTimeout(cardGlowTimer);cardBtn.classList.remove('studio-card-ready');commitSelection();saveDraft().then(function(){editCard();}).catch(function(e){note(e.message);});});cardBtn.className='studio-primary';document.getElementById('oe-save').after(cardBtn);
    var bookBtn=button('▦ カードちょう',openBook);document.querySelector('#scr-oekaki .topbar .spacer').before(bookBtn);
    function saveWork(meta,updateCard){workChain=workChain.catch(function(){}).then(function(){if(!ready)throw new Error('読み込み中です');commitSelection();var p=pack(),c=composite(),img=c.toDataURL('image/png');p.card=meta||null;return (p.card&&!p.card.number?ASOBI_BACKUP.nextCardNumber().then(function(n){p.card.number=n;}):Promise.resolve()).then(function(){var id=(updateCard||(!meta&&!cardMeta))&&artId||Date.now()+'-'+Math.floor(Math.random()*1000000);p.artId=id;var row={id:id,at:Date.now(),kind:'free',title:p.card?p.card.name:'じゆうおえかき',img:img,payload:p};return window.ASOBI_BACKUP.putWork(row).then(function(){artId=id;cardMeta=p.card;editingCard=false;revision++;return saveDraft();}).then(function(){return row;});});});return workChain;}
    function dialog(title){var ov=document.createElement('div');ov.className='studio-overlay';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',title);var box=document.createElement('section');box.className='studio-dialog';var head=document.createElement('header'),h=document.createElement('h2');h.textContent=title;head.appendChild(h);var previous=document.activeElement;function close(){ov.remove();document.removeEventListener('keydown',key);if(previous&&previous.focus)previous.focus();}head.appendChild(button('× とじる',close));box.appendChild(head);ov.appendChild(box);document.body.appendChild(ov);function key(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}if(e.key==='Tab'){var a=Array.prototype.slice.call(box.querySelectorAll('button,input,textarea,select')).filter(function(x){return !x.disabled;});if(!a.length)return;if(e.shiftKey&&document.activeElement===a[0]){a[a.length-1].focus();e.preventDefault();}else if(!e.shiftKey&&document.activeElement===a[a.length-1]){a[0].focus();e.preventDefault();}}}document.addEventListener('keydown',key);head.querySelector('button').focus();return{box:box,close:close,overlay:ov};}
    function confirmDialog(title,text,fn,confirmLabel){var d=dialog(title),p=document.createElement('p');p.textContent=text;d.box.appendChild(p);var yes=button(confirmLabel||'保存して はじめる',function(){yes.disabled=true;Promise.resolve().then(fn).then(d.close).catch(function(e){p.textContent=e.message;yes.disabled=false;});});d.box.appendChild(yes);}
    function prepareCardEditor(box,preview,name,description,frame,message,save){
      var entry=document.createElement('div'),fields=document.createElement('div'),art=document.createElement('div');
      var tools=document.createElement('div'),selector=document.createElement('label');
      box.classList.add('caption164');
      box.parentElement.classList.add('caption-layer164');
      entry.className='card-entry164';fields.className='caption-fields164';art.className='my-picture164';
      name.id='oe-card-name164';description.id='oe-card-words164';
      name.parentElement.firstChild.nodeValue='なまえ';
      description.parentElement.firstChild.nodeValue='せつめい';
      name.placeholder='あとでも OK';description.placeholder='どんな もの？';
      name.autocomplete=description.autocomplete='off';name.enterKeyHint='next';
      name.onkeydown=function(e){
        if(e.key!=='Enter'||e.isComposing||e.keyCode===229)return;
        e.preventDefault();description.focus()
      };
      preview.alt='カードにする え';
      art.append(preview);fields.append(name.parentElement,description.parentElement);
      entry.append(art,fields);
      tools.className='card-controls164';
      selector.append('わく',frame);
      frame.onchange=function(){art.dataset.frame=frame.value};frame.onchange();
      message.setAttribute('role','status');message.textContent='なまえは あとで かえられるよ';
      tools.append(selector,message,save);box.append(entry,tools);
      addKanaKeys(name,box,{fields:[name,description],after:entry});
    }
    function editCard(){var previous=editingCard?cardMeta:null,d=dialog(previous?'カードを編集':'じぶんの カードをつくる'),preview=document.createElement('img');preview.src=composite().toDataURL();preview.className='studio-card-preview';d.box.appendChild(preview);function field(label,tag,max,value){var l=document.createElement('label');l.textContent=label;var e=document.createElement(tag);e.maxLength=max;e.value=value||'';l.appendChild(e);d.box.appendChild(l);return e;}var name=field('なまえ（あとでもOK）','input',40,previous&&previous.name),description=field('どんなもの？','textarea',180,previous&&previous.description),frame=document.createElement('select');frame.setAttribute('aria-label','カードのわく');var frames=[['berry','いちご'],['sky','ほしぞら'],['rainbow','にじ']];[['auto','🎲 おまかせ']].concat(frames).forEach(function(a){var o=document.createElement('option');o.value=a[0];o.textContent=a[1];frame.appendChild(o);});frame.value=previous?previous.frame:'auto';d.box.appendChild(frame);var message=document.createElement('p');message.textContent='名前はあとから変えられます。絵はそのまま残ります。';d.box.appendChild(message);var save=button(previous?'✓ カードを更新':'✓ カードちょうに しまう',function(){save.disabled=true;saveWork({name:name.value.trim()||'ななしのカード',description:description.value.trim(),frame:frame.value==='auto'?frames[Math.floor(Math.random()*frames.length)][0]:frame.value,number:previous&&previous.number,createdAt:previous&&previous.createdAt||Date.now()},!!previous).then(function(row){d.close();celebrateCard(row);note('✓ カードができた！');}).catch(function(e){message.classList.add('write-error164');message.textContent=e.message;save.disabled=false;});});prepareCardEditor(d.box,preview,name,description,frame,message,save);}
    var examples=[{name:'いちごドラゴン',description:'いちごをたべると、ピンクのひをはく。',frame:'berry',sample:0},{name:'そらとぶおうち',description:'よるになると、おつきさまへあそびにいく。',frame:'sky',sample:1},{name:'にじジュース',description:'のむと、すきないろのくもにのれる。',frame:'rainbow',sample:2}];
    function sampleArt(i){var c=canvas(),x=c.getContext('2d');x.fillStyle=['#fff3df','#e9f5ff','#fff5f5'][i];x.fillRect(0,0,WIDTH,HEIGHT);x.lineWidth=9;x.lineJoin='round';x.lineCap='round';function shape(points,fill){x.beginPath();points.forEach(function(p,j){if(j)x.lineTo(p[0],p[1]);else x.moveTo(p[0],p[1]);});x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle='#654d65';x.stroke();}function oval(px,py,rx,ry,fill){x.beginPath();x.ellipse(px,py,rx,ry,.03,0,Math.PI*2);x.fillStyle=fill;x.fill();x.strokeStyle='#654d65';x.stroke();}
      if(i===0){shape([[343,440],[215,295],[398,350]],'#ffb5ad');shape([[590,402],[714,245],[690,473]],'#ffb5ad');oval(510,480,175,146,'#ee6e80');oval(620,300,123,109,'#ef7786');shape([[555,220],[570,139],[613,202]],'#f5c24d');shape([[665,203],[721,151],[710,246]],'#f5c24d');shape([[367,501],[217,565],[398,565]],'#ef7786');oval(472,496,83,105,'#ffd8a8');oval(575,606,52,25,'#ef7786');oval(425,604,52,24,'#ef7786');oval(584,286,10,14,'#3e3546');oval(665,283,10,14,'#3e3546');x.beginPath();x.arc(626,312,32,.1,Math.PI-.1);x.stroke();shape([[761,326],[812,285],[806,339],[863,320],[822,378]],'#ff98c2');}
      if(i===1){shape([[288,427],[145,352],[189,478],[295,505]],'#fff');shape([[708,420],[846,338],[813,489],[703,512]],'#fff');shape([[307,350],[691,346],[699,609],[304,614]],'#ffd88a');shape([[260,354],[499,152],[743,355]],'#ed8795');shape([[445,614],[445,461],[551,458],[553,612]],'#af91cf');shape([[340,409],[406,407],[407,476],[341,477]],'#a7e1eb');shape([[585,406],[651,409],[650,477],[586,475]],'#a7e1eb');x.fillStyle='#f7d661';x.beginPath();x.arc(786,155,55,0,Math.PI*2);x.fill();x.fillStyle='#e9f5ff';x.beginPath();x.arc(812,135,51,0,Math.PI*2);x.fill();}
      if(i===2){shape([[374,287],[632,290],[601,624],[404,621]],'#fff');var cs=['#ef7e99','#f7b95d','#e5d574','#8acba7','#7abadd','#b699d5'];cs.forEach(function(cl,j){x.fillStyle=cl;x.fillRect(414+j*2,318+j*46,180-j*4,48);});shape([[414,621],[601,624],[630,291],[374,287]],'rgba(255,255,255,.13)');x.strokeStyle='#67b6b1';x.lineWidth=21;x.beginPath();x.moveTo(541,417);x.lineTo(594,190);x.lineTo(692,156);x.stroke();oval(367,291,69,69,'#ffbb70');x.strokeStyle='#fff';x.lineWidth=8;x.beginPath();x.moveTo(349,249);x.lineTo(385,328);x.moveTo(326,294);x.lineTo(411,287);x.stroke();}
      x.fillStyle='#9c8ba2';x.font='28px sans-serif';x.fillText('じぶんの せかいを かいてみよう',50,710);return c.toDataURL('image/png');}
    var sampleImages=null;
    function celebrateCard(row){
      var d=dialog('カードができた！'),stage=document.createElement('div');
      d.box.classList.add('studio-reveal-dialog');stage.className='studio-reveal-stage';
      var art=document.createElement('img');art.src=row.img;art.alt='';art.className='studio-reveal-art';
      var card=document.createElement('img');card.alt=row.payload.card.name;card.className='studio-reveal-card';
      stage.appendChild(art);stage.appendChild(card);d.box.appendChild(stage);
      const bag=button('🛍 パンやの ふくろに つかう',async()=>{
        if(bag.disabled)return;
        bag.disabled=true;
        try{
          await saveDraft();localStorage.setItem('asobi-bag-card',String(row.id));d.close();show('bakery')
        }catch{bag.disabled=false;bag.textContent='ほぞんできなかったよ'}
      });
      bag.classList.add('bag-link157');d.box.appendChild(bag);
      d.box.appendChild(button('カードちょうへ',function(){d.close();openBook();}));
      drawCard(row,'No. '+String(row.payload.card.number).padStart(3,'0')).then(function(c){
        card.onload=function(){stage.classList.add('studio-reveal-playing');};
        card.src=c.toDataURL('image/png');
      }).catch(function(){art.alt=row.payload.card.name;});
    }
    var cardTrim;
    function drawCard(row,number){var m=row.payload.card,c=canvas(600,850),x=c.getContext('2d'),pal={berry:['#5e163f','#c95777'],sky:['#142747','#416caa'],rainbow:['#143f42','#378a80']},cs=pal[m.frame]||pal.berry,g=x.createLinearGradient(0,0,600,850);g.addColorStop(0,'#fbdf8c');g.addColorStop(.18,cs[1]);g.addColorStop(.48,cs[0]);g.addColorStop(.84,cs[1]);g.addColorStop(1,'#e6bc61');x.fillStyle=g;x.fillRect(0,0,600,850);
      x.save();x.globalAlpha=.18;
      for(var band=-850;band<600;band+=46){
        x.fillStyle=band%3===0?'#fff5ad':'#fff';
        x.beginPath();x.moveTo(band,850);x.lineTo(band+17,850);x.lineTo(band+867,0);x.lineTo(band+850,0);x.fill();
      }
      x.restore();
      var gold=x.createLinearGradient(0,0,580,850);
      gold.addColorStop(0,'#83501a');gold.addColorStop(.26,'#fff5ac');gold.addColorStop(.53,'#b97926');gold.addColorStop(.74,'#fff1a6');gold.addColorStop(1,'#96601e');
      x.strokeStyle=gold;x.lineWidth=12;x.strokeRect(7,7,586,836);
      [25,575].forEach(function(px){[25,825].forEach(function(py){x.save();x.translate(px,py);x.rotate(Math.PI/4);x.fillStyle=gold;x.fillRect(-10,-10,20,20);x.restore();});});
x.lineWidth=5;x.strokeStyle='#e7c974';x.strokeRect(13,13,574,824);x.strokeStyle='#fff0b1';x.lineWidth=2;x.strokeRect(25,25,550,800);x.fillStyle=cs[0];x.fillRect(34,35,532,84);x.fillStyle='#fff1c8';x.font='bold 30px sans-serif';var title=m.name;while(x.measureText(title).width>465&&title.length>1)title=title.slice(0,-1);x.fillText(title,49,82);x.font='16px sans-serif';x.fillText('ORIGINAL ART  /  '+(number||'MY COLLECTION'),49,108);for(var i=0;i<5;i++){x.fillStyle='#f6d673';x.beginPath();x.arc(450+i*22,137,7,0,Math.PI*2);x.fill();}return image(row.img).then(function(im){x.fillStyle=gold;x.fillRect(32,155,536,404);x.fillStyle='#fff';x.fillRect(39,162,522,390);var fit=Math.min(522/im.width,390/im.height),iw=im.width*fit,ih=im.height*fit;x.drawImage(im,300-iw/2,357-ih/2,iw,ih);x.fillStyle='#fbf1d4';x.fillRect(34,578,532,188);x.strokeStyle='#d5b45d';x.lineWidth=3;x.strokeRect(34,578,532,188);x.fillStyle='#4b3540';x.font='bold 19px sans-serif';x.fillText('✦  じぶんだけのものがたり',50,610);x.fillStyle='#a07937';x.fillRect(50,622,500,2);x.fillStyle='#4b3540';x.font='21px sans-serif';var text=m.description||'まだ ひみつの カード',line='',y=646;Array.from(text).forEach(function(ch){if(ch==='\n'||x.measureText(line+ch).width>495){if(y<=742)x.fillText(line,50,y);line=ch==='\n'?'':ch;y+=25;}else line+=ch;});if(line&&y<=742)x.fillText(line,50,y);x.fillStyle='#fff2bf';x.font='17px sans-serif';x.fillText('ASOBI  •  ARTIST COLLECTION',38,800);x.textAlign='right';x.fillText('✦ '+String(m.number||number||1),560,800);
      if(!cardTrim)cardTrim=image('studio-card-filigree.webp').catch(function(){return null;});
      return cardTrim.then(function(trim){
        if(trim){
          // Keep the generated foil at the perimeter so it cannot cover the art or text.
          x.save();x.beginPath();x.rect(0,0,600,850);x.rect(31,50,538,754);x.clip('evenodd');
          x.drawImage(trim,0,0,600,850);x.restore();
        }
        return c;
      });
    });}
    function openBook(){if(!sampleImages)sampleImages=examples.map(function(e){return sampleArt(e.sample);});var d=dialog('カードちょう'),tabs=document.createElement('nav'),grid=document.createElement('div'),msg=document.createElement('p');grid.className='studio-book';d.box.classList.add('studio-book-dialog');d.box.appendChild(tabs);d.box.appendChild(msg);d.box.appendChild(grid);var page=0,rows=[],sample=false,loading=0;
      var prev=button('◀ まえ',function(){page=Math.max(0,page-1);paint();}),next=button('つぎ ▶',function(){page++;paint();});
      function paint(){grid.classList.remove('page-turn');void grid.offsetWidth;grid.classList.add('page-turn');grid.innerHTML='';var data=sample?examples.map(function(m,i){return{id:'sample-'+i,img:sampleImages[i],at:0,payload:{card:m}};}):rows;page=Math.min(page,Math.max(0,Math.ceil(data.length/6)-1));msg.textContent=sample?'おてほん３枚 · 自分の枚数には入りません':data.length+'まい · '+(page+1)+'ページ';prev.disabled=page===0;next.disabled=(page+1)*6>=data.length;if(!data.length){var empty=document.createElement('p');empty.textContent='さいしょの１まいを つくろう！';grid.appendChild(empty);}data.slice(page*6,page*6+6).forEach(function(row,j){var m=row.payload.card,b=button('',function(){detail(row,sample,page*6+j+1);});b.className='studio-card frame-'+m.frame;var im=document.createElement('img');im.alt=m.name;drawCard(row,'No. '+String(m.number||page*6+j+1).padStart(3,'0')).then(function(c){im.src=c.toDataURL('image/png');}).catch(function(){im.src=row.img;});var n=document.createElement('strong');n.textContent=m.name;var tag=document.createElement('small');tag.textContent=(sample?'おてほん':'No. '+String(m.number||page*6+j+1).padStart(3,'0'))+' · タップでひらく';b.appendChild(im);b.setAttribute('aria-label',m.name+'・カードを開く');b.appendChild(tag);grid.appendChild(b);});for(var slot=data.slice(page*6,page*6+6).length;slot<6;slot++){var pocket=document.createElement('div');pocket.className='studio-empty-pocket';pocket.textContent='◇';pocket.setAttribute('aria-label','空のカードポケット');grid.appendChild(pocket);}}
      tabs.appendChild(button('じぶんのカード',function(){sample=false;page=0;paint();}));tabs.appendChild(button('おてほん３枚',function(){sample=true;page=0;paint();}));tabs.appendChild(button('＋ えをかく',d.close));d.box.appendChild(prev);d.box.appendChild(next);msg.textContent='よみこみちゅう…';var token=++loading;ARTSAVE.all().then(function(a){if(token!==loading)return;rows=a.filter(function(w){return w.payload&&w.payload.card;});paint();}).catch(function(){msg.textContent='カードを読み込めません。閉じてもう一度開いてください。';});
      function detail(row,isSample,number){var dd=dialog(isSample?'おてほん':row.payload.card.name),im=document.createElement('img'),text=document.createElement('p');im.alt=row.payload.card.name;drawCard(row,'No. '+String(row.payload.card.number||number).padStart(3,'0')).then(function(c){im.src=c.toDataURL('image/png');}).catch(function(){im.src=row.img;});im.className='studio-card-preview';text.textContent=row.payload.card.description;dd.box.classList.add('studio-card-detail');dd.box.appendChild(im);dd.box.appendChild(text);dd.box.appendChild(button('🔊 よんで',function(){if(window.speak)speak(row.payload.card.name+'。'+row.payload.card.description,'ja-JP',.9);}));if(isSample){dd.box.appendChild(button('じぶんのカードをつくる',function(){dd.close();d.close();note('すきなものを かいてみよう！');}));return;}
        const stamp=button('パンやの ふくろに つかう',()=>{
          try{
            if(localStorage.getItem('asobi-bag-card')===String(row.id))localStorage.removeItem('asobi-bag-card');
            else localStorage.setItem('asobi-bag-card',String(row.id));
            mark();
            text.textContent=stamp.getAttribute('aria-pressed')==='true'?'この えが パンの ふくろに つくよ！':'いつもの ふくろに もどしたよ';
          }catch{ text.textContent='いまは ほぞん できないよ' }
        });
        function mark(){
          const on=localStorage.getItem('asobi-bag-card')===String(row.id);
          stamp.setAttribute('aria-pressed',String(on));
          stamp.textContent=on?'✓ いつもの ふくろに もどす':'パンやの ふくろに つかう';
        }
        try{mark()}catch{}
        dd.box.appendChild(stamp);
        dd.box.appendChild(button('画像で保存',function(){drawCard(row,'No. '+String(row.payload.card.number||number).padStart(3,'0')).then(function(c){c.toBlob(function(blob){ASOBI_BACKUP.download(blob,'カード-'+row.payload.card.name+'.png');},'image/png');}).catch(function(){text.textContent='画像を書き出せませんでした';});}));
        dd.box.appendChild(button('つづきをかく・名前を変える',function(){if(busy)return;busy=true;saveDraft().then(function(){return saveWork();}).then(function(){return unpack(Object.assign({},row.payload,{artId:row.id}));}).then(function(){history=[];future=[];editingCard=true;revision++;dd.close();d.close();changed();}).catch(function(e){text.textContent=e.message;}).finally(function(){busy=false;updateButtons();});}));
      }
    }
    side.appendChild(button('原画をPNGで保存',function(){commitSelection();composite().toBlob(function(b){ASOBI_BACKUP.download(b,'おえかき.png');},'image/png');}));
    side.appendChild(button('作品バックアップ',function(){note('作品をまとめています…');ASOBI_BACKUP.exportAll().then(function(ok){note(ok?'書き出しを開始しました。「ファイル」で確認してください':'書き出せませんでした。設定のメッセージを確認してください');});}));
    var input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';input.hidden=true;side.appendChild(input);side.appendChild(button('画像をレイヤーに追加',function(){if(layers.length>=6){note('レイヤーは６枚までです');return;}input.click();}));input.addEventListener('change',function(){var f=input.files[0];if(!f)return;if(f.size>12*1024*1024){note('画像は12MB以下にしてください');input.value='';return;}var url=URL.createObjectURL(f);image(url).then(function(im){commitSelection();remember();var l=layer('とりこみ');var s=Math.min(WIDTH/im.width,HEIGHT/im.height);l.canvas.getContext('2d').drawImage(im,(WIDTH-im.width*s)/2,(HEIGHT-im.height*s)/2,im.width*s,im.height*s);layers.push(l);active=layers.length-1;layerUI();changed();}).catch(function(){note('この画像は読み込めません');}).finally(function(){URL.revokeObjectURL(url);input.value='';});});
    layers=[layer('背景'),layer('色'),layer('線')];active=2;busy=true;draftIO().then(function(p){if(p)return unpack(p);}).then(function(){savedRevision=revision;ready=true;busy=false;layerUI();render();updateButtons();queueCardGlow();note('しろい かみに ゆびで かこう');}).catch(function(){readFailed=true;ready=true;busy=false;layerUI();render();note('前の下書きを読み込めません。バックアップを確認してください');});
    document.addEventListener('visibilitychange',function(){if(document.hidden)flushDrawing()});window.addEventListener('pagehide',flushDrawing);
    function flushDrawing(){if(pointer||renderJob)cancelDrawing();pointers={};gesture=null;saveDraft().catch(()=>{})}
    return {usePaint:function(hex){if(!/^#[0-9a-f]{6}$/i.test(hex))return;chip(hex);try{localStorage.setItem('asobi-last-mixed',hex)}catch{}toolButtons.pen.click();colorInput.value=color=hex;colorInput.dispatchEvent(new Event('input',{bubbles:true}));note('まぜた いろで かいてみよう！');},suspend:function(){ready=false;busy=true;clearTimeout(saveTimer);note('復元しました。アプリを開き直してください');},resize:function(){forgetBounds();render();queueCardGlow();},leave:function(){clearTimeout(cardGlowTimer);cardBtn.classList.remove('studio-card-ready');if(pointer||renderJob)cancelDrawing();pointers={};gesture=null;saveDraft().catch(function(){});},saveDraft:saveDraft,validate:validate,pack:pack,openBook:openBook};
  };
})();
