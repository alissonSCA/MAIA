// ===================== LOUSA: o slide inteiro vira área de escrita =====================
// Uso: Lousa.init({stage, slides, atual: ()=>índice do slide visível})
// - Escreve em qualquer lugar do slide (caneta com pressão via Windows Ink, ou mouse).
//   Controles (barrinhas, botões, campos) continuam clicáveis; o resto do slide é lousa.
// - Cada slide guarda a própria escrita; ao voltar, ela continua lá.
// - Botões da caneta XPPen: um alterna preto/vermelho, o outro liga a borracha
//   (aperte e solte = liga/desliga; segure enquanto escreve = apaga só naquele traço).
//   Padrão: clique direito = cor, clique do meio = borracha, teclas C e E.
//   Se o driver mandar outra coisa, ensine na página lousa-teste.html (a escolha fica salva no navegador).
// - Teclas: Ctrl+Z desfaz, Delete limpa o slide, H esconde/mostra a barrinha da lousa.
window.Lousa=(()=>{
const PRETO="#1A1A1A", VERMELHO="#E50012";
const PADRAO={cor:'b2', borr:'b4'}, EXTRA_COR=['kC'], EXTRA_BORR=['b32','kE'];
const ESP=6, ESP_BORR=56;      // espessura do traço e da borracha, em px do palco (1920x1080)
const css=`
  html,body,#stage,#stage *{touch-action:none;}
  #stage{user-select:none;-webkit-user-select:none;}
  #lousa-cv{position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none;z-index:50;}
  #lousa-cur{position:absolute;left:0;top:0;pointer-events:none;border-radius:50%;z-index:52;display:none;transform:translate(-50%,-50%);box-sizing:border-box;}
  #lousa-tb{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:8px;align-items:center;z-index:51;
    background:rgba(255,255,255,.9);border:1px solid #e2e8e4;border-radius:14px;padding:6px 10px;user-select:none;opacity:.55;transition:opacity .2s;}
  #lousa-tb:hover{opacity:1}
  #lousa-tb span{display:inline-block;width:26px;height:26px;border-radius:50%;cursor:pointer;border:2px solid #fff;box-shadow:0 0 0 2px #cfd8d3;}
  #lousa-tb span.on{box-shadow:0 0 0 3px #192C42;}
  #lousa-tb b{font:700 16px Arimo,Arial,sans-serif;color:#718084;cursor:pointer;padding:4px 8px;border-radius:8px;background:#f2f5f3;}
  #lousa-tb b.on{background:#ffd9b8;color:#2C3D4B;}
  #lousa-tb.oculta{display:none}
  /* gabarito revelado (cartão .fq) e gráfico que vem junto (.gq0) ficam por cima do rascunho; ao voltar, o rascunho reaparece */
  .slide .card.fq.shown, .slide:has(.fq.shown) .gq0{z-index:60;}`;
function init({stage, slides, atual}){
  document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);
  stage.insertAdjacentHTML('beforeend',`<canvas id="lousa-cv"></canvas><div id="lousa-cur"></div><div id="lousa-tb">
    <span data-c="${PRETO}" class="on" style="background:${PRETO}"></span><span data-c="${VERMELHO}" style="background:${VERMELHO}"></span>
    <b data-a="borracha">borracha</b><b data-a="desfazer">desfazer</b><b data-a="limpar">limpar slide</b></div>`);
  const cv=stage.querySelector('#lousa-cv'), ctx=cv.getContext('2d'), cur=stage.querySelector('#lousa-cur'), tb=stage.querySelector('#lousa-tb');
  const bBorr=tb.querySelector('[data-a=borracha]');
  let S=0;  // resolução do canvas (pixels por px do palco)
  function dim(){const r=stage.getBoundingClientRect(); const s=Math.min(2,Math.max(1,r.width/1920*devicePixelRatio));
    if(Math.abs(s-S)>0.01){S=s; cv.width=Math.round(1920*S); cv.height=Math.round(1080*S); redesenha();}}
  const tracos=slides.map(()=>[]);   // escrita de cada slide
  let ultSlide=-1, cor=PRETO, borr=false, at=null, segurando=false, usou=false;
  const T=()=>tracos[atual()];
  const pos=e=>{const r=stage.getBoundingClientRect();return [(e.clientX-r.left)*1920/r.width,(e.clientY-r.top)*1080/r.height];};
  const larg=(t,pr)=>t.borr?ESP_BORR:ESP*(0.55+0.9*pr);
  const pr=e=>(e.pointerType==='pen'&&e.pressure>0)?e.pressure:0.5;
  function desenha(t,ini=1){const p=t.p; if(!p.length) return;
    ctx.save(); ctx.scale(S,S); ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.globalCompositeOperation=t.borr?'destination-out':'source-over'; ctx.strokeStyle=t.c; ctx.fillStyle=t.c;
    if(p.length<3){ctx.beginPath();ctx.arc(p[0][0],p[0][1],larg(t,p[0][2])/2,0,7);ctx.fill();}
    else for(let i=Math.max(1,ini);i<p.length-1;i++){
      const a=i===1?p[0]:[(p[i-1][0]+p[i][0])/2,(p[i-1][1]+p[i][1])/2], b=[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];
      ctx.lineWidth=larg(t,p[i][2]); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.quadraticCurveTo(p[i][0],p[i][1],b[0],b[1]); ctx.stroke();}
    ctx.restore();}
  function redesenha(){ctx.clearRect(0,0,cv.width,cv.height); (tracos[atual()]||[]).forEach(t=>desenha(t));}
  function ui(){tb.querySelectorAll('span').forEach(x=>x.classList.toggle('on',!borr&&x.dataset.c===cor)); bBorr.classList.toggle('on',borr);}
  function cursor(e){const q=pos(e), d=borr?ESP_BORR:9; cur.style.display='block';
    cur.style.left=q[0]+'px'; cur.style.top=q[1]+'px'; cur.style.width=cur.style.height=d+'px';
    cur.style.background=borr?'rgba(255,217,184,.35)':cor; cur.style.border=borr?'2px solid #D9822B':'none';}
  const controle=el=>el.closest('input,button,select,textarea,a,#lousa-tb,[data-controle]');
  // troca de slide: redesenha a escrita do slide novo
  setInterval(()=>{if(atual()!==ultSlide){ultSlide=atual(); at=null; cur.style.display="none"; redesenha();}},60);
  addEventListener('resize',()=>setTimeout(dim,50)); dim();

  stage.addEventListener('dragstart',e=>e.preventDefault());
  stage.addEventListener('pointerdown',e=>{ if((e.button!==0&&e.button!==-1)||controle(e.target)) return;
    stage.setPointerCapture(e.pointerId); cursor(e);
    const q=pos(e); at={p:[[...q,pr(e)]],s:[...q],c:cor,borr:borr||!!(e.buttons&32)}; if(segurando) usou=true;
    T().push(at); desenha(at); e.preventDefault();});
  stage.addEventListener('pointermove',e=>{ if(e.pointerType==='pen'||at) cursor(e); const t=at; if(!t) return;
    const ev=e.getCoalescedEvents?e.getCoalescedEvents():[e], n0=t.p.length;
    ev.forEach(k=>{const q=pos(k), s=t.s; s[0]=s[0]*0.45+q[0]*0.55; s[1]=s[1]*0.45+q[1]*0.55;
      const u=t.p[t.p.length-1]; if(Math.hypot(s[0]-u[0],s[1]-u[1])>0.8) t.p.push([s[0],s[1],pr(k)]);});
    if(t.p.length>2) desenha(t,Math.max(1,n0-1));});
  const fim=()=>{const t=at; if(t){t.p.push([...t.s,t.p[t.p.length-1][2]]); redesenha();} at=null;};
  stage.addEventListener('pointerup',fim); stage.addEventListener('pointercancel',fim);
  stage.addEventListener('pointerleave',()=>{cur.style.display='none';});

  tb.querySelectorAll('span').forEach(b=>b.onclick=()=>{cor=b.dataset.c; borr=false; ui();});
  bBorr.onclick=()=>{borr=!borr; ui();};
  const desfaz=()=>{T().pop(); redesenha();}, limpa=()=>{T().length=0; redesenha();};
  tb.querySelector('[data-a=desfazer]').onclick=desfaz; tb.querySelector('[data-a=limpar]').onclick=limpa;

  // botões da caneta: borda de subida/descida dos bits de "buttons" (2 lateral/direito, 4 meio, 32 borracha)
  let SIG={...PADRAO}; try{SIG=JSON.parse(localStorage.getItem('lousaSig'))||SIG;}catch(_){}
  function sinal(sig,apertou){
    const ehCor=sig===SIG.cor||EXTRA_COR.includes(sig), ehBorr=sig===SIG.borr||EXTRA_BORR.includes(sig);
    if(ehCor&&apertou){cor=cor===PRETO?VERMELHO:PRETO; borr=false; ui();}
    else if(ehBorr){ if(apertou){borr=!borr; segurando=true; usou=false;} else {if(segurando&&usou) borr=!borr; segurando=false;} ui();}
    if(cur.style.display==='block'){cur.style.background=borr?'rgba(255,217,184,.35)':cor; cur.style.border=borr?'2px solid #D9822B':'none';
      cur.style.width=cur.style.height=(borr?ESP_BORR:9)+'px';}}
  let ant=0;
  const botoes=e=>{const b=e.buttons&~1, sub=b&~ant, des=ant&~b; ant=b;
    [2,4,8,16,32].forEach(bit=>{if(sub&bit) sinal('b'+bit,true); if(des&bit) sinal('b'+bit,false);});};
  ['pointerdown','pointermove','pointerup'].forEach(t=>addEventListener(t,botoes,true));
  addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('auxclick',e=>e.preventDefault());
  addEventListener('mousedown',e=>{if(e.button===1) e.preventDefault();});
  addEventListener('keydown',e=>{ if(e.target.tagName==='INPUT'&&e.target.type!=='range') return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){desfaz(); e.preventDefault(); return;}
    if(e.ctrlKey||e.metaKey||e.altKey) return;
    if(e.key==='Delete'){limpa(); return;}
    if(e.key.toLowerCase()==='h'){tb.classList.toggle('oculta'); return;}
    if(!e.repeat) sinal('k'+e.key.toUpperCase(),true);});
  addEventListener('keyup',e=>{ if(!e.ctrlKey&&!e.metaKey&&!e.altKey) sinal('k'+e.key.toUpperCase(),false);});
}
return {init};
})();
