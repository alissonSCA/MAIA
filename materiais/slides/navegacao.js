// Carregue por último: navegação, ajuste à tela e lousa.
// ---------- navegação ------------------------------------------------------
let cur=0;
function show(i){cur=Math.max(0,Math.min(slides.length-1,i));slides.forEach((s,k)=>s.classList.toggle('on',k===cur));
  try{history.replaceState(null,'','#'+(cur+1));}catch(_){}}
function tog(f,on){f.classList.toggle('shown',on); if(f.dataset.with) slides[cur].querySelectorAll(f.dataset.with).forEach(g=>g.classList.toggle('shown',on));}
function next(){const f=slides[cur].querySelector('.frag:not(.shown):not(g)'); if(f) tog(f,true); else show(cur+1);}
function prev(){const f=[...slides[cur].querySelectorAll('.frag.shown:not(g)')].pop(); if(f) tog(f,false); else show(cur-1);}
addEventListener('keydown',e=>{ if(e.target.tagName==='INPUT') return;
  if(['ArrowRight','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();next();}
  else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();prev();}
  else if(e.key==='f'||e.key==='F'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();}
  else if(e.key==='Home') show(0); else if(e.key==='End') show(slides.length-1);});
function fit(){const s=Math.min(innerWidth/1920,innerHeight/1080),st=document.getElementById('stage');
  st.style.transform=`translate(${(innerWidth-1920*s)/2}px,${(innerHeight-1080*s)/2}px) scale(${s})`;}
addEventListener('resize',fit); fit();
show((parseInt(location.hash.slice(1))||1)-1);
Lousa.init({stage:document.getElementById('stage'), slides, atual:()=>cur});
setTimeout(()=>document.getElementById('help').style.display='none',4000);
