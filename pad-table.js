/* Original small instruments for the pads, the sound shelf and the timing editor. */
window.PadTable=(()=>{
 'use strict';
 const faces=[
  '<ellipse cx="52" cy="85" rx="34" ry="6" fill="#473252" opacity=".13"/><path d="M13 34V69Q52 98 91 69V34" fill="#ff8174"/><path d="M17 44L30 76 40 48 51 80 65 48 75 75 87 43" fill="none" stroke="#ffebb3" stroke-width="6"/><ellipse cx="52" cy="34" rx="39" ry="14" fill="#ffe794"/><ellipse cx="52" cy="32" rx="31" ry="8" stroke="none" fill="#fff8e6"/><path d="M23 9L46 31M81 9 60 31" fill="none" stroke-width="6"/><circle cx="46" cy="31" r="8" fill="#e85470"/><circle cx="60" cy="31" r="8" fill="#68d2cb"/>',
  '<path d="M43 24V15A9 9 0 1 1 61 15V24" fill="none" stroke-width="8"/><circle cx="52" cy="74" r="13" fill="#e8894a"/><path d="M14 71Q26 59 26 44A26 26 0 0 1 78 44Q78 60 90 71C92 82 12 82 14 71Z" fill="#ffd86a"/><path d="M26 66H78M37 39Q39 31 46 30" stroke="#fffbe1" stroke-width="6"/><path d="M9 33L15 38M8 52H15M95 33 89 38M96 52H89" fill="none" stroke-width="5"/>',
  '<path d="M35 35L26 37Q16 40 24 52L48 79Q55 90 68 87Q84 83 87 65L91 53Q93 46 86 44Q83 44 79 50L78 54 65 19C62 12 54 15 55 21L56 25 51 16C46 10 39 14 41 21L43 25 38 20C32 15 26 21 30 27Z" fill="#f0aa6b"/><g transform="translate(13 1) rotate(6 36 50)"><path d="M24 37L17 30Q11 25 7 31Q5 35 11 41L14 46C7 40 1 48 7 55L28 80Q39 92 56 85Q68 79 69 63L70 46Q70 38 63 39Q59 39 57 46L55 51 38 19C34 13 26 16 29 23L32 30 26 22C20 16 14 22 18 28Z" fill="#ffcf97"/><path d="M14 46L27 59M24 37L35 50M32 30L44 45M55 51Q46 54 45 65" stroke="#aa6040" fill="none" stroke-width="3"/></g><path d="M14 9L20 16M71 6 67 12M90 17 81 22" stroke="#c84d42" stroke-width="5"/>',
  '<rect x="32" y="7" width="40" height="54" rx="20" fill="#caabfa"/><path d="M17 40A35 32 0 0 0 87 40M52 73V86M35 86H69" fill="none" stroke-width="6"/><path d="M39 24H47M39 33H47M57 24H65M57 33H65" stroke="white"/>'
 ];
 function icon(i){return '<svg aria-hidden="true" class="pd-art" viewBox="0 0 104 96" fill="none" stroke="#412852" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+faces[i]+'</svg>'}
 function editor(steps,gaps,pictures,accept){
   const {d,row,msg}=Fine.panel('おとの あいだを かえよう');
   d.classList.add('interval161');msg.textContent='せんが ながいと　つぎの おとが おそいよ';
   let preview=gaps.slice();
   const lines=[];
   for(let i=1;i<steps.length;i++){
     const line=document.createElement('div');line.className='pair161';row.append(line);
     const art=n=>'<span class="pair-note">'+icon(pictures[n])+'<b>'+String(steps[n]+1)+'</b></span>';
     line.innerHTML=art(i-1)+'<div class="between"><strong></strong><i><em></em></i></div>'+art(i);
     const label=line.querySelector('strong'),meter=line.querySelector('em');
     const minus=Playroom.btn(line,'−',()=>change(-100)),plus=Playroom.btn(line,'＋',()=>change(100));
     minus.setAttribute('aria-label',i+'つめの あとを 0.1びょう みじかく');
     plus.setAttribute('aria-label',i+'つめの あとを 0.1びょう ながく');
     function draw(){
       label.textContent=preview[i]?(preview[i]/1000).toFixed(2)+' びょう':'いっしょに';
       meter.style.width=(preview[i]/20)+'%';
       minus.disabled=preview[i]<=0;plus.disabled=preview[i]>=2000;
     }
     function change(ms){preview[i]=Math.max(0,Math.min(2000,preview[i]+ms));draw()}
     lines.push(draw);draw()
   }
   const foot=document.createElement('div');foot.className='pad-foot';row.append(foot);
   Playroom.btn(foot,'↶ もとどおり',()=>{preview=gaps.slice();lines.forEach(fn=>fn())});
   Playroom.btn(foot,'✓ きめる',()=>{accept(preview);d.close()}).className='accept'
 }
 return {icon,editor}
})();