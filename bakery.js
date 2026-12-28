/* Bakery till. All values are whole yen. The till is separate from the star wallet. */
const BakeryTill=(()=>{
  const sum=a=>a.reduce((s,n)=>s+n,0),pick=a=>a[Math.floor(Math.random()*a.length)];
  const tender=[1,5,10,50,100,500,1000];
  const stock=(q,n)=>(n===1000?4:12)+q.stored.filter(v=>v===n).length-q.tray.filter(v=>v===n).length-q.returned.filter(v=>v===n).length;
  function split(value,denoms){
    const out=[];
    for(const d of denoms.slice().reverse())while(value>=d){out.push(d);value-=d}
    if(value)throw Error('Unrepresentable payment');
    return out;
  }
  function choices(n,step){
    const first=n-step*Math.min(Math.floor((n-1)/step),Math.floor(Math.random()*3));
    const a=[first,first+step,first+2*step];
    for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a;
  }
  // Prices are tied to a product for a whole course. Two breads share a tag on purpose.
  const prices=[[50,60,70,40,40],[60,70,80,90,90],[120,140,150,130,130],
    [87,73,96,68,68],[170,120,130,180,180],[80,120,150,100,100]];
  function order(level,index,style='easy',previous=null){
    const menu=prices[level-1],kind=index<3?index:pick([0,1,2]);
    const first=index===0;
    let product=first?[0,2,2,0,1,0][level-1]:pick([0,1,2,3,4]);
    if(previous&&previous[0]===product)product=(product+1)%5;
    const addFruit=previous&&previous.length<3;
    const ids=addFruit?[...previous,2]:level===6?[[0,1],[3,4],[0,0,2],[2,3],[1,1],[0,4],[2,2,3]][index%7]:[product];
    if(previous&&!addFruit&&level===6&&same(previous,ids))ids[0]=(ids[0]+1)%5;
    const items=ids.map(i=>menu[i]),total=sum(items);
    let payment,extra=0;
    if(level<=2)payment=total+[0,-1,1][kind]*(level===1?10:pick([10,20,30]));
    if(level===3)payment=[200,total,100][kind];
    if(level===4)payment=[100,Math.floor(total/10)*10,total][kind];
    if(level===5){
      payment=[100,90,100,150,150][product];extra=kind===1?total-payment:product===0?100:50;
    }
    if(level===6)payment=[500,total-50,1000,total][index<4?index:pick([0,1,2,3])];
    if(addFruit){payment=level===1?total:Math.ceil(total/100)*100;extra=0}
    if(payment<total&&!extra)extra=level===6&&index>3&&Math.random()<.5?100:total-payment;
    const cash=split(payment,level===1&&!addFruit?[10]:[1,5,10,50,100,500,1000]);
    const shelf=[...new Set(ids)];
    if((shelf.length<2||style==='full')&&(ids.includes(3)||ids.includes(4)))shelf.push(...[3,4].filter(n=>!shelf.includes(n)));
    for(const n of [0,1,2,3,4])if(!shelf.includes(n)&&shelf.length<(style==='easy'?2:5))shelf.push(n);
    shelf.sort((a,b)=>a-b);
    const fast=style==='till';
    return {level,style,items,ids,total,menu,shelf,
      slots:[],selected:fast?ids.slice():[],packed:fast?ids.map((_,i)=>i):[],paid:[],incoming:style==='play'?[]:cash,extra,initial:payment,
      returned:[],tray:[],stored:[],phase:style==='play'?'order':fast?(level===6?'total':'receive'):'pick',
      options:choices(total,10),added:false};
  }
  const same=(a,b)=>a.length===b.length&&a.slice().sort().join()===b.slice().sort().join();
  function delta(q){return sum(q.paid)-q.total}
  function answer(q){
    const d=delta(q);
    switch(q.phase){
      case 'total':return q.total;
      case 'compare':return d<0?'short':d===0?'exact':'over';
      case 'ask':return -d;
      case 'change':return d;
    }
  }
  function pending(q){
    const a=q.paid.slice();
    for(const v of q.stored)a.splice(a.indexOf(v),1);
    return a;
  }
  function settle(q){q.phase=pending(q).length?'store':'hand'}
  // Moving money changes one physical item, never the whole denomination.
  function moveCash(q,op,index,bin){
    if(!tender.includes(bin)||!Number.isInteger(index)||index<0)return false;
    const out=q.phase==='change',amounts=out?q.tray:q.incoming,side=out?'traySides':'inputSides';
    if(!q[side]||q[side].length!==amounts.length)q[side]=amounts.map((_,i)=>i);
    const sides=q[side];
    if(op==='deposit'&&q.phase==='receive'&&q.incoming[index]===bin){
      q.incoming.splice(index,1);sides.splice(index,1);q.paid.push(bin);q.stored.push(bin);
      if(!q.incoming.length)q.phase='compare';
    }else if(op==='stash'&&q.phase==='store'&&pending(q)[index]===bin){
      q.stored.push(bin);settle(q);
    }else if(op==='coin'&&q.phase==='change'&&stock(q,bin)>0&&q.tray.length<36){
      sides.push(stock(q,bin)+tender.indexOf(bin));q.tray.push(bin);
    }else if(op==='remove'&&q.phase==='change'&&q.tray[index]===bin){
      q.tray.splice(index,1);sides.splice(index,1);
    }else if(op==='spend'&&q.phase==='wallet'&&q.incoming.length<16&&sum(q.paid)+sum(q.incoming)+bin<=2000){
      sides.push(16-q.incoming.filter(n=>n===bin).length+tender.indexOf(bin));q.incoming.push(bin);
    }else if(op==='retrieve'&&q.phase==='wallet'&&q.incoming[index]===bin){
      q.incoming.splice(index,1);sides.splice(index,1);
    }else return false;
    return true;
  }
  function take(q,a){
    const d=delta(q);
    switch(q.phase){
      case 'done':return false;
      case 'order':
        if(a!=='ordered'||!q.ids.length)return false;
        q.items=q.ids.map(n=>q.menu[n]);q.total=sum(q.items);q.options=choices(q.total,10);
        q.initial=0;q.extra=0;q.phase='pick';return true;
      case 'wallet':
        if(a!=='offer'||!q.incoming.length)return false;
        if(!q.added)q.initial=sum(q.incoming);else q.extra=sum(q.incoming);
        q.phase='receive';return true;
      case 'pick':
        if(a!=='wrap'||!same(q.selected,q.ids))return false;
        q.phase='bag';return true;
      case 'bag':
        if(a==='unbag')return q.packed.pop()!=null;
        if(a==='shelf'&&!q.packed.length){q.phase='pick';return true}
        if(Number.isInteger(a)&&a>=0&&a<q.selected.length&&!q.packed.includes(a)){
          q.packed.push(a);return true;
        }
        if(a!=='pack'||!same(q.packed.map(i=>q.selected[i]),q.ids))return false;
        q.phase=q.level===6?'total':q.style==='play'?'wallet':'receive';return true;
      case 'receive':case 'store':return false;
      case 'hand':
        if(a!=='hand'||q.incoming.length||q.packed.length!==q.ids.length||d!==sum(q.returned)||!same(q.paid,q.stored)||!same(q.ids,q.selected))return false;
        q.phase='done';return true;
      case 'change':
        if(a!=='pay'||sum(q.tray)!==d)return false;
        q.returned=q.tray;q.tray=[];settle(q);return true;
    }
    if(a!==answer(q))return false;
    if(q.phase==='total')q.phase=q.style==='play'?'wallet':q.incoming.length?'receive':'compare';
    else if(q.phase==='ask'){
      q.added=true;
      q.incoming=q.style==='play'?[]:split(q.extra,tender);
      q.phase=q.style==='play'?'wallet':'receive';
    }else if(d<0&&q.level===1){
      q.added=true;q.incoming=q.style==='play'?[]:split(q.extra,tender);
      q.phase=q.style==='play'?'wallet':'receive';
    }else if(d<0){q.phase='ask';q.options=choices(-d,q.level===4||d%10?1:10)}
    else if(d)q.phase='change';else settle(q);
    return true;
  }
  return {sum,coins:()=>tender.slice(),split,order,delta,answer,take,pending,same,moveCash,stock,tender};
})();
