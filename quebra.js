{
const $ = s => document.querySelector(s), { ls, snd, speak, abre, mix } = Dino;
const NIVEIS = [[4, 2], [4, 3], [5, 4], [6, 5]]; // colunas x linhas
const IW = 1600, IH = 1200, FIGURAS = PAGINAS.filter(d => d.foto); // tamanho interno da figura; só as já coloridas
const imagem = id => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `img/${id}-cor.webp` });
const lista = k => { try { return JSON.parse(ls.get(k)) || [] } catch { return [] } };
let nv = Math.min(NIVEIS.length - 1, Math.max(0, parseInt(ls.get('dino.q.nv'), 10) || 0));
const POR_OVO = 2; // quebra-cabeças montados para ganhar um ovo
let mesa = null, pecas = [], pega = null, vez = 0, relogio, geo = null;

/* ---------- recorte das peças ---------- */
// o encaixe entre duas peças é sempre o mesmo para as duas: um lado sai, o outro entra
const lado = (s, r, c, d) => { let h = s ^ (r * 73856093) ^ (c * 19349663) ^ (d * 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) & 1 ? 1 : -1 };
const borda = (x, X, Y, dx, dy, L, u, s) => { // de (X,Y) andando L na direção (dx,dy); s>0 sai para fora
  const p = (a, b) => [X + dx * a + dy * b * s, Y + dy * a - dx * b * s], m = L / 2;
  if (s) {
    x.lineTo(...p(m - .1 * u, 0));
    x.bezierCurveTo(...p(m - .06 * u, .02 * u), ...p(m - .07 * u, .06 * u), ...p(m - .1 * u, .1 * u));
    x.bezierCurveTo(...p(m - .2 * u, .27 * u), ...p(m + .2 * u, .27 * u), ...p(m + .1 * u, .1 * u));
    x.bezierCurveTo(...p(m + .07 * u, .06 * u), ...p(m + .06 * u, .02 * u), ...p(m + .1 * u, 0));
  }
  x.lineTo(...p(L, 0));
};
const contorno = (x, C, R, s, r, c, X, Y) => { // o formato da peça, com o canto em (X,Y)
  const w = IW / C, h = IH / R, u = Math.min(w, h); x.beginPath(); x.moveTo(X, Y);
  borda(x, X, Y, 1, 0, w, u, r ? lado(s, r, c, 0) : 0);
  borda(x, X + w, Y, 0, 1, h, u, c < C - 1 ? lado(s, r, c + 1, 1) : 0);
  borda(x, X + w, Y + h, -1, 0, w, u, r < R - 1 ? -lado(s, r + 1, c, 0) : 0);
  borda(x, X, Y + h, 0, -1, h, u, c ? -lado(s, r, c, 1) : 0); x.closePath();
};
const recorta = (img, C, R, s, r, c) => {
  const w = IW / C, h = IH / R, m = Math.min(w, h) * .25, n = document.createElement('canvas'); n.width = w + 2 * m; n.height = h + 2 * m;
  const x = n.getContext('2d'); contorno(x, C, R, s, r, c, m, m);
  x.save(); x.clip(); x.drawImage(img, m - c * w, m - r * h, IW, IH); x.restore();
  x.strokeStyle = INK; x.lineWidth = 6; x.lineJoin = 'round'; x.stroke();
  return n;
};

/* ---------- escolher a figura ---------- */
imagem('rex3').then(i => { // figura do botão, na tela inicial
  const n = document.createElement('canvas'), x = n.getContext('2d'), w = IW / 2, h = IH / 2, m = h * .25; n.width = IW + 330; n.height = IH + 260;
  for (const [r, c, a, b, g] of [[0, 0, 0, 0, 0], [1, 0, 0, 0, 0], [1, 1, 0, 0, 0], [0, 1, 170, -40, .14]]) { const p = recorta(i, 2, 2, 5, r, c); x.save(); x.translate(60 + c * w + w / 2 + a, 190 + r * h + h / 2 + b); x.rotate(g); x.drawImage(p, -w / 2 - m, -h / 2 - m); x.restore() }
  $('[data-go=quebra] span').append(n);
}).catch(() => {});
const menu = () => {
  $('#pecas').innerHTML = NIVEIS.map(([c, r], i) => `<button data-i="${i}" aria-pressed="${i === nv}" aria-label="${c * r} peças">${c * r}</button>`).join('');
  const f = lista('dino.q.feitos'); // clarinha até montar no nível escolhido
  $('#figuras').innerHTML = FIGURAS.map(d => `<button data-d="${d.id}"${f.includes(d.id + ':' + nv) ? '' : ' class="falta"'} aria-label="${d.fala}">${capa(d)}${f.includes(d.id + ':' + nv) ? `<i>${STICKERS.estrela}</i>` : ''}<b>${d.nome}</b></button>`).join('');
};
$('#pecas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; nv = +b.dataset.i; ls.set('dino.q.nv', nv); snd.tap(); menu() });
$('#figuras').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = FIGURAS.find(d => d.id === b.dataset.d), [c, r] = NIVEIS[nv]; snd.tap(); speak(d.fala);
  try { const q = JSON.parse(ls.get('dino.q.mesa')); if (q?.id === d.id && q.nv === nv && q.ok.length && q.ok.length < c * r) return monta(q) } catch {} // ficou pela metade: continua
  monta({ id: d.id, nv, s: Math.floor(Math.random() * 1e9), ordem: mix([...Array(c * r).keys()]), ok: [] });
});
$('#sair-q').addEventListener('click', () => { snd.tap(); abre('quebra') });
const antes = Dino.aoAbrir; Dino.aoAbrir = v => { antes?.(v); vez++; clearTimeout(relogio); pega = null; if (v === 'quebra') menu(); if (v !== 'mesa-q') { $('#campo').innerHTML = ''; pecas = []; mesa = null } };

/* ---------- mesa ---------- */
const guarda = () => ls.set('dino.q.mesa', mesa && JSON.stringify(mesa));
const poe = p => { // no lugar certo, na bandeja ou na mão
  const { C, R, bx, by, cw, ch, m, vagas, k } = geo, n = p.n;
  let x, y, e = 1;
  if (p.ok) { x = bx + (p.c + .5) * cw; y = by + (p.r + .5) * ch } else if (pega?.p === p) [x, y] = pega.xy; else { [x, y] = vagas[p.vaga]; e = k }
  n.style.width = cw + 2 * m + 'px'; n.style.height = ch + 2 * m + 'px';
  n.style.transform = `translate(${x - cw / 2 - m}px,${y - ch / 2 - m}px) scale(${e})`;
};
const arruma = () => { // tabuleiro o maior possível, bandeja ao lado (deitado) ou embaixo (em pé)
  const f = $('#campo'), W = f.clientWidth, H = f.clientHeight; if (!W || !H || !mesa) return;
  const [C, R] = NIVEIS[mesa.nv], n = C * R, deitado = W > H, g = 14;
  const bw = Math.floor(deitado ? Math.min(W * .6, (H - 8) * 4 / 3) : Math.min(W - 8, H * .56 * 4 / 3)), bh = bw * .75, cw = bw / C, ch = bh / R, m = Math.min(cw, ch) * .25;
  const T = deitado ? [bw + g, 0, W - bw - g, H] : [0, bh + g, W, H - bh - g], pw = cw + 2 * m, ph = ch + 2 * m;
  let k = 0, l = 1; for (let c = 1; c <= n; c++) { const e = Math.min(1, T[2] / c / pw, T[3] / Math.ceil(n / c) / ph); if (e > k + .001) { k = e; l = c } }
  const li = Math.ceil(n / l), by = deitado ? (H - bh) / 2 : 4, bx = deitado ? 4 : (W - bw) / 2;
  geo = { C, R, bx, by, cw, ch, m, k, vagas: Array.from({ length: n }, (_, i) => [T[0] + T[2] * (i % l + .5) / l, T[1] + T[3] * (Math.floor(i / l) + .5) / li]) };
  const q = $('#quadro'); if (q) q.style.cssText = `left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px;--c:${C};--r:${R}`;
  pecas.forEach(poe);
};
const monta = async m => {
  abre('mesa-q'); const eu = vez; mesa = m; guarda(); $('#campo').innerHTML = `<div id="quadro"><img alt="" src="img/${m.id}-cor.webp"></div>`; pecas = []; arruma();
  let img; try { img = await imagem(m.id) } catch { if (eu === vez) abre('quebra'); return }
  if (eu !== vez) return;
  const [C, R] = NIVEIS[m.nv];
  pecas = m.ordem.map((i, vaga) => { const r = Math.floor(i / C), c = i % C, n = recorta(img, C, R, m.s, r, c), p = { i, r, c, vaga, n, ok: m.ok.includes(i) }; n.className = 'peca' + (p.ok ? ' ok' : ''); n.dataset.i = i; $('#campo').append(n); return p });
  arruma(); if (pecas.every(p => p.ok)) fim();
};
new ResizeObserver(arruma).observe($('#campo'));

/* ---------- arrastar ---------- */
const onde = e => { const r = $('#campo').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
$('#campo').addEventListener('pointerdown', e => {
  const alvo = e.target.closest('.peca'), solta = Dino.palm(e); if (!alvo || solta || e.button > 0) return;
  if (pega) { if (e.pointerType !== 'pen' || pega.tipo !== 'touch') return; larga(true) } // a caneta vale mais que a mão
  const p = pecas.find(p => p.n === alvo); if (!p || p.ok) return;
  pega = { p, id: e.pointerId, tipo: e.pointerType, xy: onde(e) }; p.n.classList.add('mao'); $('#quadro').classList.remove('ver'); snd.tap(); poe(p);
});
window.addEventListener('pointermove', e => { if (pega?.id === e.pointerId) { pega.xy = onde(e); poe(pega.p) } });
const larga = volta => {
  const { p, xy } = pega, { bx, by, cw, ch } = geo; pega = null; p.n.classList.remove('mao');
  const dx = Math.abs(xy[0] - bx - (p.c + .5) * cw), dy = Math.abs(xy[1] - by - (p.r + .5) * ch);
  if (!volta && dx < cw * .5 && dy < ch * .5) { // perto do lugar: encaixa sozinha
    p.ok = true; mesa.ok.push(p.i); p.n.classList.add('ok'); snd.pop(); guarda();
  } else if (!volta && xy[0] > bx && xy[0] < bx + cw * geo.C && xy[1] > by && xy[1] < by + ch * geo.R) snd.undo();
  poe(p); if (p.ok && pecas.every(p => p.ok)) fim();
};
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, e => { if (pega?.id === e.pointerId) larga(t === 'pointercancel') });
$('#espia').addEventListener('click', () => { const q = $('#quadro'); if (!q || !mesa) return; snd.tap(); q.classList.toggle('ver') }); // fica até ele pegar uma peça (ou tocar no olho de novo)

/* ---------- terminou ---------- */
const fim = () => {
  const d = FIGURAS.find(d => d.id === mesa.id), k = mesa.id + ':' + mesa.nv, f = lista('dino.q.feitos'), nova = !f.includes(k); if (nova) { f.push(k); ls.set('dino.q.feitos', JSON.stringify(f)) }
  Dino.ganha(Math.round(mesa.ok.length / 2)); // 4, 6, 10 ou 15 moedinhas
  const todas = nova && FIGURAS.every(d => f.includes(d.id + ':' + mesa.nv)), subiu = todas && mesa.nv < NIVEIS.length - 1; // montou todas: passa de nível, e lá começam todas clarinhas
  if (subiu) { nv = mesa.nv + 1; ls.set('dino.q.nv', nv) }
  ls.set('dino.q.mesa', null); $('#quadro').classList.remove('ver'); $('#quadro').classList.add('pronto');
  const feitos = (parseInt(ls.get('dino.q.ovo'), 10) || 0) + 1, temOvo = feitos >= POR_OVO; if (!Dino.infinito) ls.set('dino.q.ovo', temOvo ? 0 : feitos);
  const segue = () => {
    abre('quebra'); if (!todas) return; const [c, r] = NIVEIS[nv]; snd.premio(); $('#quebra').scrollTop = 0;
    if (subiu) $('#pecas [aria-pressed=true]').classList.add('subiu');
    speak(subiu ? `Uau! Você montou todos! Agora são ${c * r} peças!` : 'Uau! Você montou todos os quebra-cabeças!');
  }, festa = temOvo ? Dino.ganhou(segue) : segue; snd.yay(); speak(d.fala); relogio = setTimeout(festa, 2800);
};

/* ---------- reabrir a mesma mesa ---------- */
const comeca = Dino.start;
Dino.start = async () => {
  await comeca(); if (document.body.dataset.view !== 'inicio') return;
  const t = ls.get('dino.tela'); if (t !== 'quebra' && t !== 'mesa-q') return;
  try { const m = t === 'mesa-q' && JSON.parse(ls.get('dino.q.mesa')); if (m && NIVEIS[m.nv] && FIGURAS.some(d => d.id === m.id)) return monta(m) } catch {}
  abre('quebra');
};
}
