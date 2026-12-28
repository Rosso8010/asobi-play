'use strict';
const Fine158=(()=>{
  function line(row,from,to){
    const [a,b]=[from,to].map(n=>Number(String(n).replace(/[−－]/g,'-')));
    if(![a,b].every(Number.isFinite)||a===b)return;
    const m=Math.max(4,Math.abs(a),Math.abs(b)),pos=n=>215+180*n/m;
    const dir=Math.sign(b-a),x=pos(b);
    let ticks='';
    for(const n of new Set(m<=6?Array.from({length:2*m+1},(_,i)=>i-m):[-m,0,m])){
      ticks+='<path stroke="#558397" stroke-width="2" d="M'+pos(n)+' 52v15"/><text x="'+pos(n)+'" y="88">'+n+'</text>'
    }
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('line158');svg.setAttribute('viewBox','0 0 430 98');
    svg.innerHTML='<g font-size="17" text-anchor="middle" fill="#193758"><path stroke="#436c88" stroke-width="3" d="M25 58H405"/><path stroke="#229578" stroke-width="4" d="M215 31V70"/>'+ticks+'<circle cx="'+pos(a)+'" cy="57" r="6" fill="#304386"/><path d="M'+pos(a)+' 43H'+x+'l'+(-8*dir)+' -7m0 14l'+(8*dir)+' -7" stroke-width="4" fill="none" stroke="#c94a21"/><text y="22" x="215">'+a+' → '+b+'</text><circle cx="'+x+'" cy="57" r="7" fill="#e95a28"/></g>';
    row.before(svg);if(!Feel.still()&&!PREF.calm)svg.querySelector('circle:last-child').animate?.([{transform:'translateX('+(pos(a)-x)+'px)'},{transform:'translateX(0)'}],{duration:460})
  }
  function lab(){Tinker.lab()}
  return {line,lab}
})();
