// Funções comuns dos slides: gráficos, rodapé e barrinha de passos.
const NAVY="#192C42", INK="#2C3D4B", GREEN="#289E4B", GRAY="#718084", ORANGE="#D9822B", RED="#E50012", BLUE="#2B78C2";
const slides=[...document.querySelectorAll('.slide')];
// rodapé padrão
slides.forEach((s,i)=>{ if(s.classList.contains('cover')) return;
  let d='';for(let r=0;r<3;r++)for(let c=0;c<5;c++)d+=`<i style="left:${23*c}px;top:${23*r}px"></i>`;
  s.insertAdjacentHTML('beforeend',`<div class="dots">${d}</div><div class="foot-txt">${document.body.dataset.rodape}</div><img class="foot-ifce" src="ifce.png" alt="IFCE">
  <div class="num">${i+1}</div>`);});
const fmt=v=>(Math.round(v*100)/100).toString().replace('.',',').replace('-','−');
const sgn=v=>(v>0?'+':'')+fmt(v);
// barrinha contínua: arredonda a 2 casas e "gruda" nos múltiplos de 0,5 quando chega perto
const V=el=>{let v=+el.value;const s=Math.round(v*2)/2;if(Math.abs(v-s)<0.04)v=s;return Math.round(v*100)/100;};
// f(x) = a(x − h)² + k escrita como se lê
function fq(A,h,k,nome='f(x)'){
  const a=A==1?'':A==-1?'−':fmt(A);
  const q=h==0?'x²':h>0?`(x − ${fmt(h)})²`:`(x + ${fmt(-h)})²`;
  const kk=k==0?'':k>0?` + ${fmt(k)}`:` − ${fmt(-k)}`;
  return `${nome} = ${a}${q}${kk}`;}

// f(x) = ax² + bx + c escrita como se lê
function fg(a,b,c){const t=(v,s)=>v==0?'':(v>0?' + ':' − ')+(Math.abs(v)==1&&s?'':fmt(Math.abs(v)))+s;
  let r=(a==1?'':a==-1?'−':fmt(a))+'x²'+t(b,'x')+t(c,'');return '= '+r;}

// ---------- gráfico em SVG -------------------------------------------------
function plot(svg,{xr=[-3,3],yr=[-1,5],ticksX=[],ticksY=[],title='',xl='x',yl='y'}={}){
  const W=+svg.getAttribute('width'),H=+svg.getAttribute('height');
  const L=70,R=W-50,T=title?76:36,B=H-50;
  const X=x=>L+(x-xr[0])*(R-L)/(xr[1]-xr[0]), Y=y=>B-(y-yr[0])*(B-T)/(yr[1]-yr[0]);
  const id='c'+Math.random().toString(36).slice(2);
  let base=`<defs><clipPath id="${id}"><rect x="${L}" y="${T}" width="${R-L}" height="${B-T}"/></clipPath></defs>
   <rect x="0" y="0" width="${W}" height="${H}" rx="30" fill="#fff"/>`;
  if(title) base+=`<text x="28" y="44" font-size="22" font-weight="700" fill="${GREEN}">${title}</text>`;
  const ay=(yr[0]<=0&&yr[1]>=0)?Y(0):B, ax=(xr[0]<=0&&xr[1]>=0)?X(0):L;
  ticksY.forEach(t=>base+=`<line x1="${L}" y1="${Y(t)}" x2="${R}" y2="${Y(t)}" stroke="#eef2ef" stroke-width="1"/>
     <text x="${ax-12}" y="${Y(t)+6}" font-size="18" fill="${GRAY}" text-anchor="end">${fmt(t)}</text>`);
  ticksX.forEach(t=>base+=`<line x1="${X(t)}" y1="${ay-6}" x2="${X(t)}" y2="${ay+6}" stroke="${GRAY}" stroke-width="2"/>
     <text x="${X(t)}" y="${ay+28}" font-size="18" fill="${GRAY}" text-anchor="middle">${fmt(t)}</text>`);
  base+=`<line x1="${L}" y1="${ay}" x2="${R}" y2="${ay}" stroke="${GRAY}" stroke-width="2"/>
   <line x1="${ax}" y1="${T}" x2="${ax}" y2="${B}" stroke="${GRAY}" stroke-width="2"/>
   <text x="${R+8}" y="${ay+6}" font-size="22" fill="${NAVY}">${xl}</text>
   <text x="${ax+8}" y="${T-8}" font-size="22" fill="${NAVY}">${yl}</text>`;
  const P={X,Y,xr,yr,
    draw(e){svg.innerHTML=base+`<g clip-path="url(#${id})">${e.clip||''}</g>`+(e.top||'');},
    curve(f,x0,x1,c=GREEN,w=5,dash=''){let d='';const n=120;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;
        d+=(i?'L':'M')+X(x).toFixed(1)+' '+Y(f(x)).toFixed(1);}
      return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''} stroke-linecap="round"/>`;},
    pt(x,y,c=GREEN,lab='',hollow=false,dx=16,dy=-14){return `<circle cx="${X(x)}" cy="${Y(y)}" r="10" fill="${hollow?'#fff':c}" stroke="${c}" stroke-width="4"/>`+
      (lab?`<text x="${X(x)+dx}" y="${Y(y)+dy}" font-size="22" font-weight="700" fill="${c}" ${dx<0?'text-anchor="end"':''}>${lab}</text>`:'');},
    seg(x0,y0,x1,y1,c=GRAY,w=2,dash='6 6'){return `<line x1="${X(x0)}" y1="${Y(y0)}" x2="${X(x1)}" y2="${Y(y1)}" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;},
    sq(x,y,lab=''){return `<rect x="${X(x)-12}" y="${Y(y)-12}" width="24" height="24" fill="${ORANGE}"/>`+(lab?`<text x="${X(x)+20}" y="${Y(y)+8}" font-size="22" font-weight="700" fill="${ORANGE}">${lab}</text>`:'');}
  };
  return P;
}

const relu=z=>Math.max(0,z), sig=z=>1/(1+Math.exp(-z)), th=z=>Math.tanh(z), L2=Math.log(2);
const hl=(P,y,c,lab)=>P.seg(P.xr[0],y,P.xr[1],y,c,2,'8 8')+(lab?`<text x="${P.X(P.xr[1])-8}" y="${P.Y(y)-8}" text-anchor="end" font-size="20" fill="${c}">${lab}</text>`:'');
const svgEl=id=>document.getElementById(id);
const circ=(x,y,r,f,s='#fff',w=4,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}" ${extra}/>`;
const txt=(x,y,t,sz=26,c=NAVY,anc='middle',wt=700)=>`<text x="${x}" y="${y}" font-size="${sz}" font-weight="${wt}" fill="${c}" text-anchor="${anc}">${t}</text>`;
const arrowDefs=`<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${GRAY}"/></marker></defs>`;
const arr=(x1,y1,x2,y2,c=GRAY,w=3)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" marker-end="url(#ah)"/>`;

// ---------- utilidades das páginas novas ------------------------------------
const furo=(P,x,y,c=GREEN)=>`<circle cx="${P.X(x)}" cy="${P.Y(y)}" r="11" fill="#fff" stroke="${c}" stroke-width="4"/>`;
const F=(v,n=2)=>{let s=(+v).toFixed(n); if(n>0) s=s.replace(/0+$/,'').replace(/\.$/,''); return s.replace('.',',').replace('-','−');};
// janela com a mesma escala nos dois eixos (círculo fica redondo)
function eqr(svg,cx,cy,halfY,title=true){const W=+svg.getAttribute('width'),H=+svg.getAttribute('height');
  const r=(W-120)/(H-50-(title?76:36));return {xr:[cx-halfY*r,cx+halfY*r],yr:[cy-halfY,cy+halfY]};}
// curvas de nível por marching squares
function contour(P,f,k,c=GREEN,w=3,n=90){const [x0,x1]=P.xr,[y0,y1]=P.yr,dx=(x1-x0)/n,dy=(y1-y0)/n;let d='';
  const g=[];for(let i=0;i<=n;i++){g[i]=[];for(let j=0;j<=n;j++)g[i][j]=f(x0+i*dx,y0+j*dy)-k;}
  const it=(a,b)=>a/(a-b);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=g[i][j],b=g[i+1][j],cc=g[i+1][j+1],e=g[i][j+1];const pts=[];
    const X0=x0+i*dx,Y0=y0+j*dy;
    if((a>0)!=(b>0))pts.push([X0+it(a,b)*dx,Y0]);
    if((b>0)!=(cc>0))pts.push([X0+dx,Y0+it(b,cc)*dy]);
    if((e>0)!=(cc>0))pts.push([X0+it(e,cc)*dx,Y0+dy]);
    if((a>0)!=(e>0))pts.push([X0,Y0+it(a,e)*dy]);
    for(let q=0;q+1<pts.length;q+=2)d+=`M${P.X(pts[q][0]).toFixed(1)} ${P.Y(pts[q][1]).toFixed(1)}L${P.X(pts[q+1][0]).toFixed(1)} ${P.Y(pts[q+1][1]).toFixed(1)}`;}
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;}
// seta em coordenadas do gráfico
let _ah=0;
function seta(P,x0,y0,x1,y1,c=RED,w=5){const id='ah'+(_ah++);
  return `<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker></defs>`+
    `<line x1="${P.X(x0)}" y1="${P.Y(y0)}" x2="${P.X(x1)}" y2="${P.Y(y1)}" stroke="${c}" stroke-width="${w}" marker-end="url(#${id})"/>`;}
const tx=(P,x,y,t,c=NAVY,sz=22,anc='start',dx=0,dy=0)=>`<text x="${P.X(x)+dx}" y="${P.Y(y)+dy}" font-size="${sz}" font-weight="700" fill="${c}" text-anchor="${anc}">${t}</text>`;
// ---------- barrinha "onde estamos": use data-passos no body e data-passo no slide ----------
const PASSOS=(document.body.dataset.passos||'').split('|').filter(Boolean);
slides.forEach(s=>{const p=+s.dataset.passo||0;if(!p)return;
  s.insertAdjacentHTML('beforeend',`<div class="passos">${PASSOS.map((t,i)=>`<span class="${i+1===p?'on':''}">${t}</span>`).join('')}</div>`);});
