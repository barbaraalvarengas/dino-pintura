const Dino = { go: v => { document.body.dataset.view = v } }; // o que os jogos compartilham
{
const $ = s => document.querySelector(s), W = 1600, H = 1200;
const paper = $('#paper'), paint = $('#paint'), lines = $('#lines'), layer = $('#layer'), panel = $('#panel');
const mk = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
const back = mk(); // cópia da pintura antes do traço atual
paint.width = lines.width = W; paint.height = lines.height = H;
const px = paint.getContext('2d', { willReadFrequently: true }), bx = back.getContext('2d', { willReadFrequently: true }), lx = lines.getContext('2d');
const COLORS = ['#ff4b4b', '#ff8a2b', '#ffd23f', '#6cc24a', '#2f8f4e', '#4cc9b0', '#5bb8e8', '#2f62c9', '#8d5fd3', '#ff8fbd', '#9a5f35', '#f5cfa0', '#8c8c99', '#2b2230'];
const NAMES = ['vermelho', 'laranja', 'amarelo', 'verde', 'verde escuro', 'turquesa', 'azul claro', 'azul', 'roxo', 'rosa', 'marrom', 'bege', 'cinza', 'preto'];
const SIZES = [18, 42, 84];
const embedded = window.top !== window.self;
const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;

/* ---------- memória do iPad ---------- */
const ls = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} } };
/* recomeça do zero, uma vez só: apaga o que foi feito nos testes antes de entregar o jogo. Só mude o número se for para apagar tudo de novo! */
if (ls.get('dino.versao') !== '3') {
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('dino.')) localStorage.removeItem(k) } catch {}
  ls.set('dino.versao', '3'); ls.set('dino.zerar', Date.now()); // as pinturas saem logo abaixo
}
const mem = new Map();
const dbp = new Promise(ok => {
  try {
    const r = indexedDB.open('dino-pintura', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('obras', { keyPath: 'id' });
    r.onsuccess = () => {
      const db = r.result, ate = +ls.get('dino.zerar'); if (!ate) return ok(db);
      try { // só as pinturas de antes da limpeza
        const t = db.transaction('obras', 'readwrite'), c = t.objectStore('obras').openCursor();
        c.onsuccess = () => { const k = c.result; if (!k) return; if (!(k.value.t > ate)) k.delete(); k.continue() };
        t.oncomplete = () => { ls.set('dino.zerar', null); ok(db) }; t.onerror = t.onabort = () => ok(db);
      } catch { ok(db) }
    };
    r.onerror = r.onblocked = () => ok(null);
  } catch { ok(null) }
});
const op = async (mode, fn, alt) => {
  const db = await dbp; if (!db) return alt();
  return new Promise((ok, no) => {
    const t = db.transaction('obras', mode), q = fn(t.objectStore('obras'));
    t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error);
  });
};
const store = {
  put: o => op('readwrite', s => s.put(o), () => mem.set(o.id, o)),
  get: id => op('readonly', s => s.get(id), () => mem.get(id)),
  del: id => op('readwrite', s => s.delete(id), () => mem.delete(id)),
  all: () => op('readonly', s => s.getAll(), () => [...mem.values()]),
};
try { navigator.storage?.persist?.() } catch {}

/* ---------- som e voz ---------- */
let ac, mute = ls.get('dino.mudo') === '1';
const tone = (f, to, d, type = 'sine', at = 0) => {
  if (mute) return;
  try {
    ac ||= new (window.AudioContext || webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
  } catch {}
};
const snd = {
  tambor: n => { tone(n % 2 ? 150 : 105, 45, .2, 'triangle'); tone(n % 2 ? 420 : 300, 120, .04, 'square') },
  dor: () => [330, 294, 233].forEach((f, i) => tone(f, f * .92, .3, 'triangle', i * .28)),
  nhac: () => [0, .17, .34].forEach(a => { tone(260, 90, .08, 'square', a); tone(900, 300, .04, 'triangle', a + .03) }),
  moeda: () => { tone(1320, 1320, .09, 'triangle'); tone(1760, 1760, .28, 'triangle', .08) },
  bolha: () => tone(500 + Math.random() * 500, 1100 + Math.random() * 500, .07),
  agua: () => { for (let i = 0; i < 3; i++) tone(1500 + Math.random() * 1200, 500, .05, 'triangle', i * .03) },
  ninar: () => [392, 330, 392, 330, 294, 262].forEach((f, i) => tone(f, f, .5, 'sine', i * .48)),
  ficha: () => { tone(2100, 2000, .09, 'triangle'); tone(2700, 2600, .3, 'triangle', .07); [0, .16, .27, .35].forEach((a, i) => tone(1500 - i * 170, 1100 - i * 150, .06, 'square', .2 + a)) }, // a moeda bate e desce rolando
  sobe: p => { tone(420 + p * 700, 470 + p * 760, .055, 'square'); tone(1500, 900, .02, 'triangle', .035) }, // um minuto a mais (p de 0 a 1)
  premio: () => { [784, 988, 1175, 1568, 1175, 1568, 1976].forEach((f, i) => tone(f, f, .16, 'triangle', i * .085)); for (let i = 0; i < 9; i++) tone(2200 + (i % 3) * 380, 2100 + (i % 3) * 380, .1, 'triangle', .62 + i * .06) }, // sininhos e moedinhas
  toc: n => { tone(210 + n * 45, 80, .1, 'square'); tone(900 + n * 120, 300, .05, 'triangle', .01) }, crac: () => { for (let i = 0; i < 5; i++) tone(500 + Math.random() * 900, 120, .06, 'square', i * .035) }, pop: () => tone(320, 760, .13), tap: () => tone(520, 620, .07), boing: () => tone(200, 540, .22, 'triangle'), undo: () => tone(600, 260, .15), yay: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .2, 'triangle', i * .1)) };
/* voz gravada (inglês): toca uma lista de gravações, uma depois da outra */
let gravadas = null, tocando = null, filaVoz = 0; const prontas = {};
const carregaVoz = () => gravadas ||= fetch('img/ingles.json').then(r => r.json()).catch(() => { gravadas = null; return {} });
const voz = async nomes => {
  const eu = ++filaVoz; try { tocando?.stop() } catch {} tocando = null; if (mute || !nomes.length) return;
  try {
    speechSynthesis?.cancel(); ac ||= new (window.AudioContext || webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // a voz sai mesmo com o iPad no silencioso
    const g = await carregaVoz();
    for (const n of nomes) { // número: pausa em ms
      if (n > 0) { await new Promise(ok => setTimeout(ok, n)); if (eu !== filaVoz) return; continue }
      if (!g[n]) continue; const som = prontas[n] ||= await ac.decodeAudioData(Uint8Array.from(atob(g[n]), c => c.charCodeAt(0)).buffer); if (eu !== filaVoz || mute) return;
      await new Promise(ok => { const s = ac.createBufferSource(); s.buffer = som; s.connect(ac.destination); s.onended = ok; s.start(); tocando = s; (window.__voz ||= []).push(n); if (window.__voz.length > 40) window.__voz.shift() }); if (eu !== filaVoz) return;
      await new Promise(ok => setTimeout(ok, 220)); if (eu !== filaVoz) return;
    }
  } catch {}
};
voz.carrega = carregaVoz;
const speak = t => {
  voz([]);
  if (mute || !window.speechSynthesis) return;
  try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = .85;
    const v = speechSynthesis.getVoices().find(v => /^pt[-_]BR/i.test(v.lang)); if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch {}
};

Object.assign(Dino, { ls, snd, speak, voz, palm: e => palm(e), tracando: () => !!stroke });

/* ---------- estado ---------- */
let cur = null, tool = 'balde', color = COLORS[3], size = SIZES[1], stickers = [], sel = -1, undo = [], wall = null, dirty = false, timer, chain = Promise.resolve();
const imgs = {};
const toImg = svg => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) });
const carrega = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src });
const loadStickers = Promise.all(Object.entries(STICKERS).map(async ([k, v]) => { imgs[k] = await toImg(v) }));

/* ---------- salvar ---------- */
const compose = (w, h) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.scale(w / W, h / H); x.drawImage(paint, 0, 0); x.drawImage(lines, 0, 0);
  for (const s of stickers) { x.save(); x.translate(s.x, s.y); x.rotate(s.r); x.drawImage(imgs[s.k], -s.w / 2, -s.w / 2, s.w, s.w); x.restore() }
  return c;
};
// Meu Dino: a pintura só do bicho, sem fundo (feita ao sair da pintura, para não pesar em cada traço)
const recorteBicho = () => {
  if (!cur.saindo) return cur.pronto || {};
  const c = compose(W, H), x = c.getContext('2d'), im = x.getImageData(0, 0, W, H), d = im.data, f = cur.fora; let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let j = 0, i = 0; j < H; j++) for (let k = 0; k < W; k++, i++) if (f[i]) { d[i * 4] = 43; d[i * 4 + 1] = 34; d[i * 4 + 2] = 48; d[i * 4 + 3] = f[i] - 1 } else { if (k < x0) x0 = k; if (k > x1) x1 = k; if (j < y0) y0 = j; y1 = j }
  x.putImageData(im, 0, 0); const w = x1 - x0 + 1, h = y1 - y0 + 1, e = Math.min(1, 800 / Math.max(w, h)), o = Object.assign(document.createElement('canvas'), { width: Math.round(w * e), height: Math.round(h * e) }), ox = o.getContext('2d');
  ox.imageSmoothingQuality = 'high'; ox.drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height); return cur.pronto = { img: o.toDataURL('image/png'), w: o.width, h: o.height };
};
const save = () => {
  clearTimeout(timer); if (!dirty || !cur) return chain;
  if (stroke && !document.hidden) { timer = setTimeout(save, 350); return chain } // não trava no meio do traço
  dirty = false;
  const rec = { id: cur.id, dino: cur.dino, ...(cur.fora && { bicho: true, ...recorteBicho() }), stickers: JSON.parse(JSON.stringify(stickers)), thumb: compose(480, 360).toDataURL('image/jpeg', .85), t: Date.now() };
  const blob = new Promise(ok => paint.toBlob(ok, 'image/png'));
  chain = chain.then(async () => { rec.png = await (await blob).arrayBuffer(); await store.put(rec) }).catch(() => { dirty = true });
  return chain;
};
const touch = () => { dirty = true; ls.set('dino.aberta', cur.id); clearTimeout(timer); timer = setTimeout(save, 350); $('#undo').disabled = !undo.length };

/* ---------- desfazer ---------- */
const remember = e => { undo.push(e); let b = 0; for (let i = undo.length - 1; i >= 0; i--) { b += undo[i].img ? undo[i].img.data.length : 200; if (b > 9e7 && i < undo.length - 1) { undo.splice(0, i + 1); break } } };
const commit = (x0, y0, x1, y1) => {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1));
  if (x1 <= x0 || y1 <= y0) return;
  remember({ img: bx.getImageData(x0, y0, x1 - x0, y1 - y0), x: x0, y: y0 });
  bx.clearRect(x0, y0, x1 - x0, y1 - y0); bx.drawImage(paint, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); touch();
};
const restore = () => { px.clearRect(0, 0, W, H); px.drawImage(back, 0, 0) };
const snapStickers = () => JSON.stringify(stickers);
const doUndo = () => {
  if (stroke) cancelStroke();
  const e = undo.pop(); if (!e) return;
  if (e.img) { px.putImageData(e.img, e.x, e.y); bx.putImageData(e.img, e.x, e.y) } else { stickers = JSON.parse(e.s); sel = -1; drawStickers() }
  snd.undo(); touch();
};

/* ---------- parte do desenho: tudo que está cercado pelas mesmas linhas ---------- */
const open_ = (a, b) => a >= 0 && b >= 0 && a < W && b < H && wall[b * W + a] < 128;
let parte = null; // última parte usada, para não procurar de novo a cada traço
const acharParte = (x, y) => {
  x = Math.round(x); y = Math.round(y); const open = open_;
  if (!open(x, y)) { // tocou em cima da linha: acha o espaço mais próximo
    let hit; for (let r = 2; r < 44 && !hit; r += 2) for (let a = 0; a < 16; a++) { const i = Math.round(x + r * Math.cos(a * Math.PI / 8)), j = Math.round(y + r * Math.sin(a * Math.PI / 8)); if (open(i, j)) { hit = [i, j]; break } }
    if (!hit) return null; [x, y] = hit;
  }
  if (parte?.wall === wall && parte.seen[y * W + x]) return parte;
  const seen = new Uint8Array(W * H), st = [x, y]; let x0 = W, y0 = H, x1 = 0, y1 = 0;
  while (st.length) {
    const b = st.pop(); let a = st.pop(); const row = b * W;
    if (seen[row + a]) continue;
    while (a > 0 && wall[row + a - 1] < 128 && !seen[row + a - 1]) a--;
    let up = false, dn = false; if (a < x0) x0 = a; if (b < y0) y0 = b; if (b > y1) y1 = b;
    for (; a < W && wall[row + a] < 128 && !seen[row + a]; a++) {
      seen[row + a] = 1;
      if (b > 0) { const o = wall[row - W + a] < 128 && !seen[row - W + a]; if (o && !up) st.push(a, b - 1); up = o }
      if (b < H - 1) { const o = wall[row + W + a] < 128 && !seen[row + W + a]; if (o && !dn) st.push(a, b + 1); dn = o }
    }
    if (a > x1) x1 = a;
  }
  const w = Math.max(1, x1 - x0), h = y1 - y0 + 1, m = Object.assign(document.createElement('canvas'), { width: w, height: h }), mx = m.getContext('2d', { willReadFrequently: true }), d = mx.createImageData(w, h);
  const q = new Uint32Array(d.data.buffer);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (seen[(j + y0) * W + i + x0]) q[j * w + i] = 0xff000000;
  mx.putImageData(d, 0, 0);
  if (parte) parte.m.width = parte.m.height = 0; // devolve a memória
  const g = Object.assign(document.createElement('canvas'), { width: w + 8, height: h + 8 }), gx = g.getContext('2d', { willReadFrequently: true });
  for (const [i, j] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]]) gx.drawImage(m, 4 + i, 4 + j); // entra um pouco por baixo da linha
  const t = gx.getImageData(0, 0, w + 8, h + 8).data, dentro = new Uint8Array((w + 8) * (h + 8)); for (let i = 0; i < dentro.length; i++) dentro[i] = t[i * 4 + 3] > 127 ? 1 : 0;
  return parte = { wall, seen, dentro, m: g, x: x0 - 4, y: y0 - 4, w: w + 8, h: h + 8 };
};

/* ---------- balde ---------- */
const fill = (x, y) => {
  const p = acharParte(x, y); if (!p) return;
  const c = Object.assign(document.createElement('canvas'), { width: p.w, height: p.h }), cx = c.getContext('2d');
  cx.drawImage(p.m, 0, 0); cx.globalCompositeOperation = 'source-in'; cx.fillStyle = color; cx.fillRect(0, 0, p.w, p.h);
  px.drawImage(c, p.x, p.y); commit(p.x - 1, p.y - 1, p.x + p.w + 1, p.y + p.h + 1); snd.pop();
};

/* ---------- pincel, borracha e Apple Pencil ---------- */
let stroke = null, penAt = -1e9, penDown = false;
const palm = e => e.pointerType === 'touch' && (penDown || performance.now() - penAt < 5000 || Math.max(e.width, e.height) > 110);
const pos = e => { const r = paint.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H] };
const width = e => (tool === 'borracha' ? size * 1.5 : size) * (e.pointerType === 'pen' && e.pressure > 0 ? .45 + 1.1 * e.pressure : 1);
// O traço é feito ponto a ponto aqui mesmo, só no pedacinho que mudou: copiar imagens inteiras a cada movimento atrasa no iPad.
const cob = new Uint8Array(W * H); // quanto o traço atual cobre cada ponto (0 a 255)
let suja = null, quadro = 0; // pedaço que falta mostrar
const limpaCob = s => { const [a, b, c, d] = s.b, x0 = Math.max(0, Math.floor(a)), x1 = Math.min(W, Math.ceil(c)); if (x1 > x0) for (let y = Math.max(0, Math.floor(b)), f = Math.min(H, Math.ceil(d)); y < f; y++) cob.fill(0, y * W + x0, y * W + x1) };
const cancelStroke = () => { cancelAnimationFrame(quadro); quadro = 0; suja = null; limpaCob(stroke); stroke = null; restore() };
const risco = (p, ax, ay, bx_, by_, raio) => { // um pedacinho reto, de ponta redonda, só dentro da parte
  const m = raio + 1, x0 = Math.max(p.x, 0, Math.floor(Math.min(ax, bx_) - m)), x1 = Math.min(p.x + p.w, W, Math.ceil(Math.max(ax, bx_) + m)), y0 = Math.max(p.y, 0, Math.floor(Math.min(ay, by_) - m)), y1 = Math.min(p.y + p.h, H, Math.ceil(Math.max(ay, by_) + m));
  if (x1 <= x0 || y1 <= y0) return;
  const dx = bx_ - ax, dy = by_ - ay, q = dx * dx + dy * dy || 1, cheio = Math.max(0, raio - .5) ** 2, fora = (raio + .5) ** 2;
  for (let y = y0; y < y1; y++) {
    const l = y * W, k = (y - p.y) * p.w - p.x, vy = y + .5 - ay;
    for (let x = x0; x < x1; x++) {
      if (cob[l + x] === 255 || !p.dentro[k + x]) continue;
      const vx = x + .5 - ax; let u = (vx * dx + vy * dy) / q; u = u < 0 ? 0 : u > 1 ? 1 : u;
      const ex = vx - u * dx, ey = vy - u * dy, e = ex * ex + ey * ey; if (e >= fora) continue;
      const c = e <= cheio ? 255 : (raio + .5 - Math.sqrt(e)) * 255 | 0; if (c > cob[l + x]) cob[l + x] = c;
    }
  }
  suja = suja ? [Math.min(suja[0], x0), Math.min(suja[1], y0), Math.max(suja[2], x1), Math.max(suja[3], y1)] : [x0, y0, x1, y1];
};
const mostraTraco = () => { // uma vez por quadro: pintura de antes + traço
  quadro = 0; const s = stroke; if (!suja || !s) return;
  const [x0, y0, x1, y1] = suja, w = x1 - x0, h = y1 - y0, im = bx.getImageData(x0, y0, w, h), d = im.data, [r, g, b] = s.cor, apaga = s.tool === 'borracha'; suja = null;
  for (let j = 0, i = 0; j < h; j++) for (let x = (y0 + j) * W + x0, f = x + w; x < f; x++, i += 4) {
    const c = cob[x]; if (!c) continue;
    if (apaga) d[i + 3] = d[i + 3] * (255 - c) / 255;
    else if (c === 255) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255 }
    else { const a = c / 255, v = d[i + 3] / 255 * (1 - a), n = a + v; d[i] = (r * a + d[i] * v) / n; d[i + 1] = (g * a + d[i + 1] * v) / n; d[i + 2] = (b * a + d[i + 2] * v) / n; d[i + 3] = n * 255 }
  }
  px.putImageData(im, x0, y0);
};
// o traço só aparece dentro da parte onde começou, mesmo que a mão escape
const extend = (x, y, w, fim) => {
  const s = stroke;
  if (!s.p) { // começou em cima da linha: espera entrar em uma parte
    if (!fim && !open_(Math.round(x), Math.round(y))) { Object.assign(s, { x, y, mx: x, my: y }); return }
    s.p = acharParte(x, y); if (!s.p) return;
  }
  const mx = (s.x + x) / 2, my = (s.y + y) / 2; s.w += (w - s.w) * .4;
  const n = Math.min(24, Math.max(1, Math.ceil((Math.hypot(s.x - s.mx, s.y - s.my) + Math.hypot(mx - s.x, my - s.y)) / 10)));
  for (let i = 1, a = s.mx, b = s.my; i <= n; i++) { const t = i / n, v = 1 - t, c = v * v * s.mx + 2 * v * t * s.x + t * t * mx, d = v * v * s.my + 2 * v * t * s.y + t * t * my; risco(s.p, a, b, c, d, s.w / 2); a = c; b = d }
  const p = s.w + 4; s.b = [Math.min(s.b[0], s.x - p, mx - p), Math.min(s.b[1], s.y - p, my - p), Math.max(s.b[2], s.x + p, mx + p), Math.max(s.b[3], s.y + p, my + p)];
  Object.assign(s, { x, y, mx, my }); quadro ||= requestAnimationFrame(mostraTraco);
};
const endStroke = () => { const s = stroke; if (!s) return; if (s.tool === 'balde') { stroke = null; fill(s.x, s.y); return } extend(s.x, s.y, s.w, true); cancelAnimationFrame(quadro); mostraTraco(); limpaCob(s); stroke = null; if (s.p) commit(...s.b) };
paint.addEventListener('pointerdown', e => {
  if (e.pointerType === 'pen') { penDown = true; penAt = performance.now(); if (stroke && stroke.type === 'touch') cancelStroke() }
  if (palm(e) || stroke || e.button > 0) return;
  if (tool === 'adesivo') { select(-1); return }
  try { paint.setPointerCapture(e.pointerId) } catch {}
  const [x, y] = pos(e), w = width(e);
  stroke = { id: e.pointerId, type: e.pointerType, tool, x, y, mx: x, my: y, w, b: [x, y, x, y], cor: [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)) };
  if (tool !== 'balde') extend(x + .1, y, w);
});
paint.addEventListener('pointermove', e => {
  if (e.pointerType === 'pen' && penDown) penAt = performance.now();
  if (!stroke || e.pointerId !== stroke.id || stroke.tool === 'balde') return;
  const ev = e.getCoalescedEvents?.() || []; for (const c of ev.length ? ev : [e]) extend(...pos(c), width(c));
});
const up = e => {
  if (e.pointerType === 'pen') { penDown = false; penAt = performance.now() }
  if (!stroke || e.pointerId !== stroke.id) return;
  if (e.type === 'pointercancel') cancelStroke(); else endStroke();
};
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, up);

/* ---------- adesivos ---------- */
const place = (n, s) => { n.style.cssText = `left:${s.x / W * 100}%;top:${s.y / H * 100}%;width:${s.w / W * 100}%;transform:translate(-50%,-50%) rotate(${s.r}rad)` };
const drawStickers = () => {
  layer.innerHTML = stickers.map((s, i) => `<div class="stk${i === sel ? ' sel' : ''}" data-i="${i}">${STICKERS[s.k]}<button class="rm" aria-label="Tirar adesivo"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button class="gr" aria-label="Aumentar e girar"><svg viewBox="0 0 24 24"><path d="M5 12V5h7M19 12v7h-7M5 5l14 14"/></svg></button></div>`).join('');
  [...layer.children].forEach((n, i) => place(n, stickers[i]));
};
const select = i => { sel = i; [...layer.children].forEach((n, j) => n.classList.toggle('sel', j === i)) };
let drag = null; const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const base = () => {
  const s = drag.s, p = [...drag.pts.values()];
  drag.o = { x: s.x, y: s.y, w: s.w, r: s.r, p: p.map(q => [...q]) };
};
const startDrag = (e, i, mode, before) => {
  drag = { i, s: stickers[i], mode, before, pts: new Map([[e.pointerId, pos(e)]]), moved: false }; base();
};
layer.addEventListener('pointerdown', e => {
  if (e.pointerType === 'pen') { penDown = true; penAt = performance.now() }
  if (palm(e)) return;
  const n = e.target.closest('.stk'); if (!n) return;
  if (drag) { if (drag.mode === 'move' && drag.pts.size < 2) { drag.pts.set(e.pointerId, pos(e)); base() } return }
  const i = +n.dataset.i;
  if (e.target.closest('.rm')) { remember({ s: snapStickers() }); stickers.splice(i, 1); sel = -1; drawStickers(); snd.undo(); touch(); return }
  const mode = e.target.closest('.gr') ? 'size' : 'move', before = snapStickers();
  select(i); startDrag(e, i, mode, before);
});
window.addEventListener('pointermove', e => {
  if (!drag || !drag.pts.has(e.pointerId)) return;
  const q = pos(e); drag.pts.set(e.pointerId, q);
  const { s, o } = drag, p = [...drag.pts.values()];
  if (!drag.moved && Math.hypot(q[0] - o.p[0][0], q[1] - o.p[0][1]) < 6 && p.length < 2) return;
  drag.moved = true;
  const turn = (a, b, c, d) => { const l0 = Math.hypot(...a.map((v, i) => v - b[i])), l1 = Math.hypot(...c.map((v, i) => v - d[i])); s.w = clamp(o.w * l1 / Math.max(l0, 1), 90, 1100); s.r = o.r + Math.atan2(d[1] - c[1], d[0] - c[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]) };
  if (drag.mode === 'size') turn([o.x, o.y], o.p[0], [o.x, o.y], q);
  else {
    const c = a => a.reduce((m, v) => [m[0] + v[0] / a.length, m[1] + v[1] / a.length], [0, 0]), a = c(o.p), b = c(p);
    s.x = o.x + b[0] - a[0]; s.y = o.y + b[1] - a[1];
    if (!drag.fresh) { s.x = clamp(s.x, 20, W - 20); s.y = clamp(s.y, 20, H - 20) }
    if (p.length > 1) turn(o.p[0], o.p[1], p[0], p[1]);
  }
  place(layer.children[drag.i], s);
});
const dropSticker = e => {
  if (e.pointerType === 'pen') { penDown = false; penAt = performance.now() }
  if (!drag || !drag.pts.has(e.pointerId)) return;
  drag.pts.delete(e.pointerId); if (drag.pts.size) { base(); return }
  const d = drag, s = d.s; drag = null; layer.classList.remove('fresh');
  if (d.fresh) {
    if (s.x < 0 || s.y < 0 || s.x > W || s.y > H) { s.x = W / 2 + (Math.random() - .5) * 500; s.y = H / 2 + (Math.random() - .5) * 300 } // só tocou: cai no meio do papel
    snd.boing();
  }
  if (d.fresh || d.moved) { remember({ s: d.before }); touch() }
  drawStickers();
};
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, dropSticker);

/* ---------- painel de cores e adesivos ---------- */
const drawPanel = () => {
  panel.className = tool === 'adesivo' ? 'stks' : 'cols';
  panel.innerHTML = tool === 'adesivo'
    ? Object.keys(STICKERS).map(k => `<button class="pick" data-k="${k}" aria-label="Adesivo ${k}">${STICKERS[k]}</button>`).join('')
    : `<div class="sizes">${SIZES.map((s, i) => `<button data-s="${s}" aria-pressed="${s === size}" aria-label="Pincel ${['fino', 'médio', 'grosso'][i]}"><i style="width:${10 + i * 12}px;height:${10 + i * 12}px;background:${tool === 'borracha' ? '#fff' : color}"></i></button>`).join('')}</div>` +
      COLORS.map((c, i) => `<button class="cor" data-c="${c}" style="--c:${c}" aria-pressed="${c === color}" aria-label="${NAMES[i]}"></button>`).join('');
  document.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === tool));
  $('#tip').style.setProperty('--c', color); layer.classList.toggle('on', tool === 'adesivo');
};
panel.addEventListener('pointerdown', e => {
  if (e.pointerType === 'pen') { penDown = true; penAt = performance.now() }
  const b = e.target.closest('.pick'); if (!b || drag || stickers.length > 59) return;
  const before = snapStickers(), [x, y] = pos(e);
  stickers.push({ k: b.dataset.k, x, y, w: 300, r: 0 }); sel = stickers.length - 1; layer.classList.add('fresh'); drawStickers();
  try { b.releasePointerCapture(e.pointerId) } catch {}
  startDrag(e, sel, 'move', before); drag.fresh = true;
});
panel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.c) { color = b.dataset.c; if (tool === 'borracha') tool = 'pincel'; ls.set('dino.cor', color) }
  else if (b.dataset.s) { size = +b.dataset.s; if (tool === 'balde') tool = 'pincel' } else return;
  snd.tap(); drawPanel();
});
document.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', () => { tool = b.dataset.tool; sel = -1; drawStickers(); snd.tap(); drawPanel() }));
$('#undo').addEventListener('click', doUndo);

/* ---------- abrir, voltar, galeria ---------- */
const open = async rec => {
  const d = [...PAGINAS, ...ANTIGOS].find(d => d.id === rec.dino); if (!d) return home();
  await loadStickers;
  const art = await (d.foto ? carrega(`img/${d.id}-${rec.bicho ? 'bicho' : 'linha'}.png`) : toImg(dinoSVG(d, false)));
  lx.clearRect(0, 0, W, H); lx.drawImage(art, 0, 0, W, H);
  const im = lx.getImageData(0, 0, W, H), a = im.data; wall = new Uint8Array(W * H);
  for (let i = 0, j = 0; i < a.length; i += 4, j++) { const v = a[i + 3] ? clamp(Math.round((255 - a[i + 1]) * 255 / 221), 0, 255) : 0; a[i] = 43; a[i + 1] = 34; a[i + 2] = 48; a[i + 3] = v; wall[j] = v }
  let fora = null;
  if (rec.bicho) { // fora do bicho não se pinta. fora: 0 = dentro; senão, 1 + a força da linha ali
    fora = new Uint8Array(W * H); const st = [0];
    while (st.length) { const i = st.pop(), k = i % W; if (fora[i] || wall[i] >= 128) continue; fora[i] = 1 + wall[i]; if (k) st.push(i - 1); if (k < W - 1) st.push(i + 1); if (i >= W) st.push(i - W); if (i < W * (H - 1)) st.push(i + W) }
    for (let i = 0; i < fora.length; i++) if (fora[i]) wall[i] = 255;
  }
  lx.putImageData(im, 0, 0);
  px.clearRect(0, 0, W, H);
  if (rec.png) { const u = URL.createObjectURL(new Blob([rec.png], { type: 'image/png' })), i = new Image(); await new Promise(ok => { i.onload = i.onerror = ok; i.src = u }); try { px.drawImage(i, 0, 0) } catch {} URL.revokeObjectURL(u) }
  bx.clearRect(0, 0, W, H); bx.drawImage(paint, 0, 0);
  cur = { id: rec.id, dino: rec.dino, fora, pronto: rec.img && { img: rec.img, w: rec.w, h: rec.h } }; $('#pintar').classList.toggle('so-bicho', !!fora); stickers = rec.stickers || []; sel = -1; undo = []; dirty = false; tool = 'balde';
  $('#undo').disabled = true; drawStickers(); drawPanel(); Dino.go('pintar'); fit();
};
const gallery = async () => {
  const all = (await store.all().catch(() => [])).filter(o => !o.bicho).sort((a, b) => b.t - a.t);
  $('#obras').innerHTML = all.map(o => `<div class="obra"><button data-id="${o.id}" aria-label="Continuar pintura"><img alt="" src="${o.thumb}"></button><button class="lixo" data-del="${o.id}" aria-label="Segure para apagar"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg></button></div>`).join('');
  $('#galeria').hidden = !all.length;
  // cada cartão mostra a última pintura dele; sem pintura, só as linhas
  $('#dinos').innerHTML = PAGINAS.map(d => { const o = all.find(o => o.dino === d.id); return `<div><button data-d="${d.id}"${o ? ` data-obra="${o.id}"` : ''}>${o ? `<img alt="" src="${o.thumb}">` : capaBranca(d)}<b>${d.nome}</b></button>${o ? `<button class="nova" data-nova="${d.id}" aria-label="Pintar ${d.nome} de novo, em uma folha nova"><svg viewBox="0 0 24 24"><path fill="#fff" d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M12.500 11.500v6M9.500 14.500h6"/></svg></button>` : ''}</div>` }).join('');
};
const home = async () => {
  if (stroke) endStroke(); if (cur?.fora) { cur.saindo = dirty = true; await save(); cur = null; ls.set('dino.aberta', null); Dino.abre('bicho'); return }
  await save(); cur = null; ls.set('dino.aberta', null); await gallery(); Dino.go('quadros') };
for (const b of ['#casa', '#pronto-bicho']) $(b).addEventListener('click', () => { snd.tap(); home() });
Object.assign(Dino, { pinta: r => open(r), obra: id => store.get(id).catch(() => null) });
$('#dinos').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = PAGINAS.find(d => d.id === (b.dataset.d || b.dataset.nova)); snd.tap(); speak(d.fala);
  const r = b.dataset.obra && await store.get(b.dataset.obra).catch(() => null); // já pintou: continua a mesma
  await open(r || { id: 'o' + Date.now(), dino: d.id }); if (r) ls.set('dino.aberta', r.id);
});
$('#obras').addEventListener('click', async e => { const b = e.target.closest('[data-id]'); if (!b) return; snd.tap(); const r = await store.get(b.dataset.id); if (r) { await open(r); ls.set('dino.aberta', r.id) } });
let hold; const letGo = () => { clearTimeout(hold); document.querySelectorAll('.lixo.on').forEach(n => n.classList.remove('on')) };
$('#obras').addEventListener('pointerdown', e => { const b = e.target.closest('.lixo'); if (!b) return; b.classList.add('on'); hold = setTimeout(async () => { await store.del(b.dataset.del); snd.undo(); gallery() }, 1500) });
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, letGo);

/* ---------- guardar no app Fotos ---------- */
const foto = $('#foto'); foto.hidden = embedded;
foto.addEventListener('click', () => compose(W, H).toBlob(async b => {
  const f = new File([b], 'dino.png', { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] });
    else { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: 'dino.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
    snd.yay();
  } catch {}
}));

/* ---------- som, tamanho, gestos ---------- */
const sons = document.querySelectorAll('.som'), drawMute = () => { sons.forEach(b => b.setAttribute('aria-pressed', !mute)); document.body.classList.toggle('mudo', mute) }; // o mesmo botão em todas as telas
sons.forEach(b => b.addEventListener('click', () => { mute = !mute; ls.set('dino.mudo', mute ? '1' : '0'); if (mute) { voz([]); try { speechSynthesis.cancel() } catch {} } drawMute(); snd.tap() })); drawMute();
const fit = () => { const m = $('#mesa'), w = m.clientWidth - 12, h = m.clientHeight - 12, k = Math.min(w / W, h / H); paper.style.width = Math.floor(W * k) + 'px'; paper.style.height = Math.floor(H * k) + 'px' };
const ro = new ResizeObserver(fit); ro.observe($('#mesa'));
// nos botões não: a Apple Pencil treme um pouquinho a cada toque, e segurar esse movimento cancelava o clique
$('#pintar').addEventListener('touchmove', e => { if (!e.target.closest('button') || drag) e.preventDefault() }, { passive: false });
/* toque da Apple Pencil nos botões: se o iPad não mandar o clique (mão apoiada, caneta que escorrega), o jogo mesmo clica */
let bico = null, engole = 0;
document.addEventListener('pointerdown', e => { if (e.pointerType === 'pen') { const b = e.target.closest?.('button'); bico = b && { b, id: e.pointerId, x: e.clientX, y: e.clientY } } }, true);
document.addEventListener('pointercancel', e => { if (bico?.id === e.pointerId) bico = null }, true);
document.addEventListener('pointerup', e => {
  const t = bico; if (!t || t.id !== e.pointerId) return;
  if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > 40) { bico = null; return }
  setTimeout(() => { if (bico !== t) return; bico = null; if (t.b.isConnected) { engole = performance.now() + 350; t.b.click() } }, 80);
}, true);
document.addEventListener('click', e => { if (!e.isTrusted) return; if (performance.now() < engole && e.pointerType !== 'mouse') { e.stopPropagation(); e.preventDefault() } else bico = null }, true);
$('#mesa').addEventListener('touchstart', e => { if (!e.target.closest('button')) e.preventDefault() }, { passive: false });
for (const t of ['gesturestart', 'contextmenu', 'dragstart', 'selectstart', 'dblclick']) document.addEventListener(t, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault() }, { passive: false });
const leave = () => { if (stroke) endStroke(); save() };
document.addEventListener('visibilitychange', () => { if (document.hidden) leave() }); window.addEventListener('pagehide', leave);

/* ---------- instalar e funcionar sem internet ---------- */
const aviso = $('#aviso');
if (!embedded && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  if (!standalone) aviso.textContent = 'Para instalar: toque em Compartilhar e depois em Adicionar à Tela de Início.';
  navigator.serviceWorker.register('sw.js').then(r => { const ve = () => r.update().catch(() => {}); ve(); document.addEventListener('visibilitychange', () => { if (!document.hidden) ve() }) }).then(() => navigator.serviceWorker.ready).then(() => { if (standalone) aviso.textContent = 'Pronto para usar sem internet' }).catch(() => {});
}

/* ---------- começar: volta para a pintura que estava aberta ---------- */
const c0 = ls.get('dino.cor'); if (COLORS.includes(c0)) color = c0;
Dino.paraCasa = async () => { // volta à tela inicial de qualquer lugar; a pintura aberta fica salva
  if (stroke) endStroke(); if (cur) { await save(); cur = null; ls.set('dino.aberta', null); await gallery() } Dino.abre('inicio');
};
Dino.start = async () => { const id = ls.get('dino.aberta'), r = id && await store.get(id).catch(() => null); if (r) await open(r); else { await gallery(); Dino.go('inicio') } };
}
