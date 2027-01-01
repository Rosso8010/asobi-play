(function(){
  'use strict';
  var specs=[{name:'asobi-artworks-v1',store:'works',keyPath:'id'},{name:'asobi-studio-v1',store:'drafts'},{name:'asobi-uta-album-v1',store:'recordings',keyPath:'id',autoIncrement:true}];
  function open(s){return new Promise(function(ok,no){var r=indexedDB.open(s.name,1);r.onupgradeneeded=function(){r.result.createObjectStore(s.store,s.keyPath?{keyPath:s.keyPath,autoIncrement:!!s.autoIncrement}:undefined);};r.onsuccess=function(){ok(r.result);};r.onerror=function(){no(r.error);};});}
  function read(s){return open(s).then(function(db){return new Promise(function(ok,no){var rows=[],tx=db.transaction(s.store,'readonly'),q=tx.objectStore(s.store).openCursor();q.onsuccess=function(){var c=q.result;if(c){rows.push({key:c.key,value:c.value});c.continue();}};tx.oncomplete=function(){db.close();ok(rows);};tx.onerror=tx.onabort=function(){db.close();no(tx.error||new Error('記録を読み込めません'));};});});}
  function replace(s,rows){return open(s).then(function(db){return new Promise(function(ok,no){var tx=db.transaction(s.store,'readwrite'),st=tx.objectStore(s.store);st.clear();rows.forEach(function(r){if(s.keyPath)st.put(r.value);else st.put(r.value,r.key);});tx.oncomplete=function(){db.close();ok();};tx.onabort=tx.onerror=function(){db.close();no(tx.error||new Error('記録を復元できません'));};});});}
  function putWork(row){return open(specs[0]).then(function(db){return new Promise(function(ok,no){var tx=db.transaction('works','readwrite');tx.objectStore('works').put(row);tx.oncomplete=function(){db.close();if(window.PLAY_STARS)PLAY_STARS.artwork(row);ok(row);};tx.onabort=tx.onerror=function(){db.close();no(tx.error||new Error('作品を保存できません。空き容量を確認してください'));};});});}
  function encodeBlob(blob){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok({$blob:r.result,type:blob.type});};r.onerror=function(){no(r.error);};r.readAsDataURL(blob);});}
  function encode(v){if(v instanceof Blob)return encodeBlob(v);if(Array.isArray(v))return Promise.all(v.map(encode));if(v&&typeof v==='object'){var out={};return Promise.all(Object.keys(v).map(function(k){return encode(v[k]).then(function(x){out[k]=x;});})).then(function(){return out;});}return Promise.resolve(v);}
  function decode(v){if(v&&typeof v==='object'&&Object.prototype.hasOwnProperty.call(v,'$blob')){if(typeof v.$blob!=='string'||!/^data:audio\/[a-z0-9.+-]+(?:;codecs=[a-z0-9.,-]+)?;base64,/i.test(v.$blob))throw new Error('録音データが不正です');var parts=v.$blob.split(','),raw=atob(parts[1]),a=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);return new Blob([a],{type:parts[0].slice(5,parts[0].indexOf(';'))});}if(Array.isArray(v))return v.map(decode);if(v&&typeof v==='object'){var out=Object.create(null);Object.keys(v).forEach(function(k){if(k==='__proto__'||k==='constructor'||k==='prototype')throw new Error('記録のキーが不正です');out[k]=decode(v[k]);});return out;}return v;}
  function allowed(k){return /^(asobi-|mofu-wars-)/.test(k)&&k!=='asobi-restore-safety-v1';}
  function local(){var out={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(allowed(k))out[k]=localStorage.getItem(k);}return out;}
  const padSpec={name:'asobi-chosen-pads-v1',store:'sounds'};
  const pages={name:'asobi-sketch-v1',store:'pages'};
  const hasPads=b=>b.format===2||b.format===4;
  const pageCount=rows=>rows.filter(r=>r.key.includes('/')&&r.value).length;
  function validatePages(rows){
    const used=new Set(),kinds=['sphere','cube','cylinder','cone','donut','ufo','apple','monster','planet','cake','fish','robot','egg','pumpkin','chest','moon','rocket','flower','cloud','turtle'];
    if(!Array.isArray(rows)||rows.length>26)throw Error('下書きの数が不正です');
    for(const row of rows){
      const {key,value:v}=row;
      const [type,id,...extra]=String(key).split('/');
      const bad=()=>{throw Error('ぬりえ・3Dの下書きが不正です')};
      const valid=id=>type==='coloring'?/^[0-3]$/.test(String(id)):type==='draw3d'&&kinds.includes(id);
      if(typeof key!=='string'||used.has(key)||extra.length)bad();used.add(key);
      if(id===undefined){if(!v||!valid(v.id)||(v.thumb&&!/^data:image\/jpeg;base64,/.test(v.thumb)))bad();continue}
      if(!valid(id))bad();
      if(v===null)continue;
      if(type==='coloring'){if(typeof v!=='string'||!/^data:image\/png;base64,/.test(v))bad();continue}
      if(!v||v.shape!==id||!Number.isFinite(v.yaw)||!Number.isFinite(v.pitch)||!Array.isArray(v.strokes))bad();
      for(const s of v.strokes)if(!s||!/^#[\da-f]{6}$/i.test(s.c)||!Number.isFinite(s.w)||s.w<=0||s.w>128||!Array.isArray(s.p)||!s.p.every(a=>Array.isArray(a)&&a.length===6&&a.every(Number.isFinite)))bad()
    }
  }
  const targets=withPads=>withPads?specs.concat(padSpec):specs;
  async function capture(withPads=false){
    await NextPlay.ready;
    const a=await Promise.all(targets(withPads).concat(pages).map(read));
    return {app:'asobi-full-backup',format:withPads?4:3,createdAt:new Date().toISOString(),settings:local(),pages:a.pop(),stores:a}
  }
  function validate(box){if(!box||box.app!=='asobi-full-backup'||![1,2,3,4].includes(box.format)||!box.settings||Array.isArray(box.settings)||typeof box.settings!=='object'||!Array.isArray(box.stores)||box.stores.length!==(hasPads(box)?4:3))throw new Error('このアプリの作品バックアップではありません');if(box.format>=3)validatePages(box.pages);if(box.settings['asobi-world-v1']&&window.WORLD_CORE)WORLD_CORE.read({getItem:function(k){return box.settings[k]||null;}});var keys=Object.keys(box.settings);if(keys.length>300)throw new Error('記録項目が多すぎます');keys.forEach(function(k){if(!allowed(k)||typeof box.settings[k]!=='string'||box.settings[k].length>8000000)throw new Error('学習記録が不正です');});box.stores.forEach(function(rows,i){if(!Array.isArray(rows)||rows.length>5000)throw new Error('作品数が多すぎます');var used=new Set();rows.forEach(function(r){if(!r||!r.value||(typeof r.key!=='string'&&typeof r.key!=='number')||used.has(r.key))throw new Error('保存データが不正です');used.add(r.key);if(i===0){var w=r.value;if(w.id!==r.key||typeof w.title!=='string'||w.title.length>200||typeof w.img!=='string'||!/^data:image\/(png|jpeg|webp);base64,/.test(w.img))throw new Error('作品画像が不正です');if(w.payload&&w.payload.format===1&&window.OE&&OE.validate)OE.validate(w.payload);if(w.payload&&w.payload.card){var m=w.payload.card;if(typeof m.name!=='string'||m.name.length>40||typeof m.description!=='string'||m.description.length>180||['berry','sky','rainbow'].indexOf(m.frame)<0)throw new Error('カード情報が不正です');}}if(i===1){if(r.key!=='current')throw new Error('下書きが不正です');if(window.OE&&OE.validate)OE.validate(r.value);}if(i===3){
        const p=r.value;
        if(p.history!==undefined&&(!Array.isArray(p.history)||p.history.some(h=>!h||h.i!==r.key||!Number.isFinite(h.dur)||h.dur<0||h.dur>120||typeof h.uid!=='string'||!(h.blob instanceof Blob||typeof h.blob?.$blob==='string'||Number.isInteger(h.sample)&&h.sample>=0&&h.sample<10))))throw Error('パッドの履歴が不正です');
        const sample=Number.isInteger(p.sample)&&p.sample>=0&&p.sample<=9&&!p.blob;
        const clip=p.sample==null&&p.blob&&(p.blob instanceof Blob||typeof p.blob.$blob==='string');
        if(!Number.isInteger(r.key)||r.key<0||r.key>=10||p.i!==r.key||!Number.isFinite(p.dur)||p.dur<0||p.dur>120||!(sample||clip))throw Error('パッドの音が不正です');
      }if(i===2){var a=r.value;if(a.id!==r.key||!Number.isSafeInteger(a.id)||typeof a.name!=='string'||a.name.length>200||!Number.isFinite(a.dur)||a.dur<0||!a.blob||(!(a.blob instanceof Blob)&&typeof a.blob.$blob!=='string'))throw new Error('録音データが不正です');}});});return box;}
  function verifyImages(box){var images=[];for(const r of box.format>=3?box.pages:[]){
      if(r.key.startsWith('coloring/')&&r.value)images.push({src:r.value});
      if(r.value?.thumb)images.push({src:r.value.thumb})
    }box.stores[0].forEach(function(r){images.push({src:r.value.img});var p=r.value.payload;if(p&&p.format===1)p.layers.forEach(function(l){images.push({src:l.image,w:p.width,h:p.height});});});box.stores[1].forEach(function(r){r.value.layers.forEach(function(l){images.push({src:l.image,w:r.value.width,h:r.value.height});});});return images.reduce(function(chain,item){return chain.then(function(){return new Promise(function(ok,no){var im=new Image();im.onload=function(){if(im.width*im.height>16000000||(item.w&&(im.width!==item.w||im.height!==item.h))){no(new Error('画像の大きさが不正です'));return;}ok();};im.onerror=function(){no(new Error('壊れた画像があるため復元を中止しました'));};im.src=item.src;});});},Promise.resolve()).then(function(){return box;});}
  function download(blob,name){if(!blob)throw new Error('書き出しに失敗しました');var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name.replace(/[\\/:*?"<>|]/g,'-');document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},60000);}
  function status(t){var e=document.getElementById('full-backup-status');if(e)e.textContent=t;}
  var working=false;
  function exportAll(){const includePads=document.getElementById('export-pads')?.checked===true,includeTrash=document.getElementById('export-trash')?.checked===true;if(working)return Promise.resolve();working=true;status('作品・下書き・録音をまとめています…');return Promise.resolve().then(function(){return window.OE&&OE.saveDraft?OE.saveDraft():null;}).then(()=>capture(includePads)).then(data=>{
    data.includeTrash=includeTrash;
    if(!includeTrash)data.stores[0]=data.stores[0].filter(r=>!r.value.deletedAt);
    return encode(data);
  }).then(function(box){var blob=new Blob([JSON.stringify(box)],{type:'application/json'});if(blob.size>100*1024*1024)throw new Error('バックアップが100MBを超えました。録音やカードを個別に書き出してください。端末の記録は変更していません。');download(blob,'あそびのくに-作品バックアップ-'+new Date().toISOString().slice(0,10)+'.json');status('書き出しを開始しました。「ファイル」で保存先を確認してください。');return true;}).catch(function(e){status('書き出せませんでした：'+e.message);return false;}).finally(function(){working=false;});}
  function writeLocal(data){Object.keys(local()).forEach(function(k){localStorage.removeItem(k);});Object.keys(data).forEach(function(k){localStorage.setItem(k,data[k]);});}
  function apply(box){const list=targets(hasPads(box)).slice();if(box.format>=3)list.push(pages);var old;return capture(hasPads(box)).then(function(safety){old=safety;return encode(safety);}).then(function(encoded){download(new Blob([JSON.stringify(encoded)],{type:'application/json'}),'復元前の記録.json');return list.reduce(function(p,s,i){return p.then(function(){return replace(s,s===pages?box.pages:box.stores[i]);});},Promise.resolve());}).then(function(){writeLocal(box.settings);}).catch(function(error){if(!old)throw error;return list.reduce(function(p,s,i){return p.then(function(){return replace(s,s===pages?old.pages:old.stores[i]);});},Promise.resolve()).then(function(){writeLocal(old.settings);throw error;},function(){throw new Error('復元と元の状態への復旧に失敗しました。「復元前の記録」を保管し、アプリを閉じずに空き容量を確認してください。');});});}
  function init(){var parent=document.querySelector('#settings-ovl .settings-actions');if(!parent)return;var box=document.createElement('section');box.className='full-backup';box.innerHTML='<strong>作品もいっしょに保存</strong><p class="inventory" aria-live="polite"></p><label><input type="checkbox" id="export-trash"> 最近消した作品も含める</label><label><input id="export-pads" type="checkbox"> 📦 保存したパッド音も含める</label><p>絵・おえかき・ぬりえ・3Dの下書き・歌のアルバムと記録を保存します。パッドは選んだときだけ。声を含むファイルの共有にご注意ください。</p>';
    const padOption=box.querySelector('#export-pads');
    const trashOption=box.querySelector('#export-trash');
    let serial=0;
    const summarize=async()=>{
      const ticket=++serial;
      try{
        const data=await capture(true);if(ticket!==serial)return;
        const removed=data.stores[0].filter(x=>x.value.deletedAt).length;
        box.querySelector('.inventory').textContent='記録 '+Object.keys(data.settings).length+'件　🎨 絵 '+data.stores[0].filter(x=>!x.value.deletedAt).length+'件 ／ 最近消した絵 '+removed+'件'+(trashOption.checked?'（含める）':'（対象外）')+'　✎ 下書き '+data.stores[1].length+'件　ぬりえ '+pageCount(data.pages.filter(r=>r.key.startsWith('coloring/')))+'件　3D '+pageCount(data.pages.filter(r=>r.key.startsWith('draw3d/')))+'件　下書き目安 '+(new Blob([JSON.stringify([data.pages,data.stores[1]])]).size/1048576).toFixed(1)+' MB　🎤 歌 '+data.stores[2].length+'件　📦 パッド '+data.stores[3].length+'音'+(padOption.checked?'（含める）':'（対象外）');
      }catch{status('保存件数を確認できませんでした')}
    };
    document.getElementById('settings-open').addEventListener('click',()=>{padOption.checked=trashOption.checked=false;summarize()});
    padOption.onchange=trashOption.onchange=summarize;var exp=document.createElement('button');exp.textContent='📦 作品もまとめて書き出す';exp.addEventListener('click',exportAll);box.appendChild(exp);var imp=document.createElement('button');imp.textContent='📥 作品バックアップから復元';var input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.hidden=true;imp.addEventListener('click',function(){if(!working)input.click();});box.appendChild(imp);box.appendChild(input);var message=document.createElement('p');message.id='full-backup-status';message.setAttribute('role','status');box.appendChild(message);var trash=document.createElement('button');trash.textContent='↶ 最近消した作品を戻す';trash.addEventListener('click',function(){read(specs[0]).then(function(rows){var deleted=rows.filter(function(r){return r.value.deletedAt;});if(!deleted.length){status('消した作品はありません');return;}if(!confirm(deleted.length+'作品を元に戻しますか？'))return;return deleted.reduce(function(p,r){return p.then(function(){delete r.value.deletedAt;return putWork(r.value);});},Promise.resolve()).then(function(){summarize();status('消した作品を元に戻しました。作品展を開き直してください。');});}).catch(function(e){status(e.message);});});box.appendChild(trash);document.getElementById('set-backup').closest('.settings-parent').append(box);
    input.addEventListener('change',function(){var f=input.files[0];if(!f)return;if(f.size>100*1024*1024){status('100MBを超えるファイルは読み込めません');input.value='';return;}working=true;status('バックアップを確認しています…');f.text().then(function(t){return validate(JSON.parse(t));}).then(function(b){return decode(b);}).then(function(b){validate(b);return verifyImages(b);}).then(async function(b){
      const existing=await capture(hasPads(b));
      const keepTrash=b.includeTrash===false;
      if(keepTrash){
        const incoming=new Set(b.stores[0].map(x=>x.key));
        for(const r of existing.stores[0])if(r.value.deletedAt&&!incoming.has(r.key))b.stores[0].push(r);
        validate(b);
      }
      const summary=['学習記録と設定','作品','下書き','歌','パッド'].map((label,i)=>{
        if(i===4&&!hasPads(b))return 'パッドは変更しません';
        const keys=data=>i?data.stores[i-1].map(r=>r.key):Object.keys(data.settings);
        const before=new Set(keys(existing)),after=new Set(keys(b));
        const same=[...after].filter(k=>before.has(k)).length;
        return label+'　追加 '+(after.size-same)+' ／ 置換 '+same+' ／ 削除 '+(before.size-same);
      });
      summary.push(b.format>=3?'ぬりえ・3Dの下書き '+pageCount(existing.pages)+'件 → '+pageCount(b.pages)+'件（置き換え）':'ぬりえ・3Dの下書きはそのままです');
      summary.push(keepTrash?'最近消した作品はこの端末に残します（同じIDは復元内容を優先）。':'最近消した作品も含めて置き換えます。');
      if(!confirm(summary.join('\n')+'\nバックアップの内容に置き換えます。復元前の記録も、最近消した絵や録音を含めて書き出します。続けますか？')){status('復元を取り消しました');return;}return Promise.resolve(window.OE&&OE.saveDraft?OE.saveDraft():null).then(function(){return apply(b);}).then(function(){if(window.OE&&OE.suspend)OE.suspend();status('復元しました。アプリを開き直してください。');imp.disabled=true;exp.disabled=true;input.disabled=true;var reload=document.createElement('button');reload.textContent='開き直して完了';reload.addEventListener('click',function(){location.reload();});box.appendChild(reload);});}).catch(function(e){status('復元できませんでした：'+e.message);}).finally(function(){working=false;input.value='';});});
  }
  window.ASOBI_BACKUP={nextCardNumber:function(){return read(specs[0]).then(function(rows){return rows.reduce(function(n,r){var m=r.value.payload&&r.value.payload.card;return Math.max(n,m&&Number.isSafeInteger(m.number)?m.number:0);},0)+1;});},putWork:putWork,exportAll:exportAll,download:download,validate:validate,decode:decode};
  window.addEventListener('DOMContentLoaded',init);
})();
