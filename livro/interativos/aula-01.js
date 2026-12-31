// Partes interativas da Aula 1. Sem bibliotecas externas.
(() => {
  const $ = id => document.getElementById(id);
  const br = (n, c = 1) => n.toFixed(c).replace('.', ',').replace('-', '−');
  const NS = 'http://www.w3.org/2000/svg';
  const el = (pai, tag, at, txt) => { const e = document.createElementNS(NS, tag);
    for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; pai.appendChild(e); return e; };
  const NAVY = '#183047', TEAL = '#176c73', AMBER = '#b57929', GRADE = '#dfe8ea', CINZA = '#5c6f7d';

  // ---------- 1. imagem ----------
  const TONS = [0, 85, 170, 255];
  const INI = ['00000000','00333300','03000030','03200230','03000030','03022030','00333300','00000000']
    .map(l => [...l].map(c => TONS[+c]));
  let M = INI.map(l => [...l]);
  const tab = document.createElement('table'); tab.className = 'px-num'; tab.setAttribute('aria-label', 'Números da imagem'); $('px-num').append(tab);
  const cel = [], num = [];
  M.forEach((l, i) => { cel[i] = []; num[i] = []; const tr = tab.insertRow();
    l.forEach((_, j) => { const b = document.createElement('button'); b.type = 'button';
      b.onclick = () => { const p = TONS.findIndex(t => t > M[i][j]); M[i][j] = p < 0 ? 0 : TONS[p]; pinta();
        $('px-msg').textContent = `Linha ${i + 1}, coluna ${j + 1}: agora vale ${M[i][j]}.`; };
      $('px-img').appendChild(b); cel[i][j] = b; num[i][j] = tr.insertCell(); }); });
  const pinta = () => M.forEach((l, i) => l.forEach((v, j) => { cel[i][j].style.background = `rgb(${v},${v},${v})`;
    cel[i][j].setAttribute('aria-label', `linha ${i + 1}, coluna ${j + 1}, valor ${v}`); num[i][j].textContent = v; }));
  const ACAO = {
    inv: [v => 255 - v, 'Cada valor virou 255 menos ele mesmo.'],
    cla: [v => Math.min(255, v + 60), 'Somamos 60 a cada valor. Quem passaria de 255 parou em 255.'],
    lim: [() => 0, 'Todos os valores são 0. Clique para desenhar.'] };
  document.querySelectorAll('#px [data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a;
    if (a === 'ini') { M = INI.map(l => [...l]); $('px-msg').textContent = 'A imagem voltou ao início.'; }
    else { M = M.map(l => l.map(ACAO[a][0])); $('px-msg').textContent = ACAO[a][1]; }
    pinta(); });
  pinta(); $('px-msg').textContent = 'São 8 linhas e 8 colunas: 64 números.';

  // ---------- eixos ----------
  const X0 = 42, Y0 = 280, W = 280, H = 260;
  const eixos = (s, mx, my, px, py, tx, ty) => { const X = v => X0 + v / mx * W, Y = v => Y0 - v / my * H;
    for (let v = 0; v <= mx; v += px) { el(s, 'line', {x1: X(v), x2: X(v), y1: Y0, y2: Y0 - H, stroke: GRADE});
      el(s, 'text', {x: X(v), y: Y0 + 16, 'text-anchor': 'middle', 'font-size': 12, fill: CINZA}, v); }
    for (let v = 0; v <= my; v += py) { el(s, 'line', {x1: X0, x2: X0 + W, y1: Y(v), y2: Y(v), stroke: GRADE});
      el(s, 'text', {x: X0 - 8, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: CINZA}, v); }
    el(s, 'text', {x: X0 + W / 2, y: 314, 'text-anchor': 'middle', 'font-size': 13, fill: NAVY}, tx);
    el(s, 'text', {x: 12, y: Y0 - H / 2, 'text-anchor': 'middle', 'font-size': 13, fill: NAVY, transform: `rotate(-90 12 ${Y0 - H / 2})`}, ty);
    return [X, Y]; };

  // ---------- 2. gostos ----------
  const F = [['Fuga Total', 5, 1], ['Rir é Fácil', 1, 5], ['Dupla Confusão', 4, 4], ['Tarde Calma', 1, 1]];
  const g = $('gs-s'), [GX, GY] = eixos(g, 5, 5, 1, 1, 'ação', 'comédia');
  const lin = el(g, 'line', {stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '5 4'});
  F.forEach(([n, a, c]) => { el(g, 'circle', {cx: GX(a), cy: GY(c), r: 6, fill: TEAL});
    const fim = a > 3; el(g, 'text', {x: GX(a) + (fim ? 6 : 10), y: GY(c) - 10, 'text-anchor': fim ? 'end' : 'start', 'font-size': 13, fill: NAVY}, n); });
  const eu = el(g, 'circle', {r: 8, fill: AMBER, stroke: '#fff', 'stroke-width': 2});
  const gosto = () => { const a = +$('gs-a').value, c = +$('gs-c').value;
    $('gs-va').textContent = br(a); $('gs-vc').textContent = br(c);
    const o = F.map(([n, x, y]) => ({n, x, y, q: (x - a) ** 2 + (y - c) ** 2})).sort((p, q) => p.q - q.q);
    eu.setAttribute('cx', GX(a)); eu.setAttribute('cy', GY(c));
    const emp = o.filter(f => f.q === o[0].q);
    for (const [k, v] of [['x1', GX(a)], ['y1', GY(c)], ['x2', GX(o[0].x)], ['y2', GY(o[0].y)]]) lin.setAttribute(k, v);
    $('gs-l').replaceChildren(...o.map(f => { const li = document.createElement('li'); li.textContent = `${f.n}: distância ${br(Math.sqrt(f.q), 2)}`; return li; }));
    $('gs-msg').textContent = emp.length > 1 ? `Empate entre ${emp.map(f => f.n).join(' e ')}!` : `Recomendação: ${o[0].n}.`; };
  $('gs-a').oninput = $('gs-c').oninput = gosto; gosto();

  // ---------- 3. reta ----------
  const P = [[1, 3], [2, 5], [3, 5], [4, 7], [5, 7], [6, 9]], n = P.length;
  const r = $('rt-s'), [RX, RY] = eixos(r, 7, 10, 1, 2, 'horas de estudo', 'nota');
  const cp = el(el(r, 'defs', {}), 'clipPath', {id: 'rt-c'}); el(cp, 'rect', {x: X0, y: Y0 - H, width: W, height: H});
  const cam = el(r, 'g', {'clip-path': 'url(#rt-c)'});
  const er = P.map(() => el(cam, 'line', {stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '4 3'}));
  const ret = el(cam, 'line', {stroke: TEAL, 'stroke-width': 3});
  P.forEach(([x, y]) => el(r, 'circle', {cx: RX(x), cy: RY(y), r: 5, fill: NAVY}));
  const custo = (a, b) => P.reduce((s, [x, y]) => s + (a * x + b - y) ** 2, 0) / n;
  // menor erro possível com os passos dos controles
  let otimo = Infinity; for (let i = -10; i <= 30; i++) for (let j = 0; j <= 80; j++) otimo = Math.min(otimo, custo(i / 10, j / 10));
  let melhor = Infinity;
  const reta = () => { const a = +$('rt-a').value, b = +$('rt-b').value, e = custo(a, b); melhor = Math.min(melhor, e);
    $('rt-va').textContent = br(a); $('rt-vb').textContent = br(b); $('rt-e').textContent = br(e, 2); $('rt-m').textContent = br(melhor, 2);
    for (const [k, v] of [['x1', RX(0)], ['y1', RY(b)], ['x2', RX(7)], ['y2', RY(7 * a + b)]]) ret.setAttribute(k, v);
    P.forEach(([x, y], i) => { for (const [k, v] of [['x1', RX(x)], ['x2', RX(x)], ['y1', RY(y)], ['y2', RY(a * x + b)]]) er[i].setAttribute(k, v); });
    $('rt-msg').textContent = e <= otimo + 1e-9 ? 'Este é o menor valor possível com estes controles!' : e < otimo + 0.15 ? 'Muito perto do melhor ajuste.' : 'Dá para diminuir o erro. Mude um número de cada vez.'; };
  $('rt-a').oninput = $('rt-b').oninput = reta; reta();
})();
