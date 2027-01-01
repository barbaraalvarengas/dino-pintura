{
const $ = s => document.querySelector(s), { ls, snd, speak, abre, mix } = Dino;
const ATE = [10, 20, 30], SOBE = 10; // tamanho dos resultados; acertos de primeira para aumentar
const OPS = { mais: ['+', 'mais'], menos: ['−', 'menos'], vezes: ['×', 'vezes'] };
const COXINHA = st(pt('M128 128L162 160C156 178 178 192 184 176C200 168 186 148 170 152L138 118Z', '#fff6dc') + pt('M24 62C36 14 104 10 134 52C158 88 150 126 126 134C84 146 10 122 24 62Z', '#c9703a') + pt('M50 62Q64 38 92 42', 'none'));
let nv = Math.min(2, Math.max(0, parseInt(ls.get('dino.conta.nivel'), 10) || 0)), certos = parseInt(ls.get('dino.conta.ok'), 10) || 0;
let jogo = 'mais', q = null, erros = 0, livre = false, contados = 0, ultima = '', tempos = [];
const sorte = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const depois = (f, ms) => tempos.push(setTimeout(f, ms));
const para = () => { tempos.forEach(clearTimeout); tempos = [] };

/* ---------- menu ---------- */
const O1 = PICS.ovo, pinta = (k, h) => { $(`${k} span`).innerHTML = `<div class="soma">${h}</div>` };
pinta('[data-go=contas]', `${O1}+${O1}`); pinta('[data-conta=mais]', `${O1}+${O1}`); pinta('[data-conta=menos]', `${COXINHA}−`); pinta('[data-conta=vezes]', `2×${PICS.ninho}`); pinta('[data-conta=tudo]', '+ − ×');
const menu = () => { $('#ate').innerHTML = ATE.map((n, i) => `<button data-i="${i}" aria-pressed="${i === nv}" aria-label="Contas até ${n}">${n}</button>`).join('') };
$('#ate').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; nv = +b.dataset.i; certos = 0; ls.set('dino.conta.nivel', nv); ls.set('dino.conta.ok', 0); snd.tap(); menu() });
document.querySelectorAll('[data-conta]').forEach(b => b.addEventListener('click', () => { snd.tap(); joga(b.dataset.conta) }));
$('#sair-conta').addEventListener('click', () => { snd.tap(); abre('contas') });
const antes = Dino.aoAbrir; Dino.aoAbrir = v => { antes?.(v); para(); if (v === 'contas') menu() };
const joga = o => { jogo = o; abre('conta'); ls.set('dino.tela', 'conta:' + o); nova() };

/* ---------- inventar a conta ---------- */
const inventa = op => {
  if (op === 'mais') { const r = [() => sorte(3, 10), () => sorte(8, 20), () => sorte(16, 30)][nv](), m = [9, 10, 15][nv], a = sorte(Math.max(1, r - m), Math.min(m, r - 1)); return { op, a, b: r - a, r } }
  if (op === 'menos') { const a = [() => sorte(3, 10), () => sorte(10, 20), () => sorte(18, 30)][nv](), b = sorte(1, Math.min(a - 1, 10)); return { op, a, b, r: a - b } }
  const max = ATE[nv], pares = []; for (let a = 2; a <= 5; a++) for (let b = nv ? 2 : 1; b <= 5 + (nv > 1); b++) if (a * b <= max && a * b >= [2, 6, 12][nv]) pares.push([a, b]);
  const [a, b] = pares[sorte(0, pares.length - 1)]; return { op, a, b, r: a * b };
};
const item = (svg, k = '') => `<button class="item ${k}" aria-label="Contar">${svg}</button>`;
const grupo = (n, svg, k, larg) => `<div class="grupo ${k}" style="--c:${Math.min(n, larg || (n === 4 ? 2 : n < 4 ? n : n < 7 ? 3 : n < 9 ? 4 : 5))}">${item(svg).repeat(n)}</div>`;
const cabe = () => { // os maiores desenhos que cabem na tela
  const g = $('#grupos'); if (!g.clientHeight) return;
  for (let i = 120; i >= 22; i -= 3) { g.style.setProperty('--i', i + 'px'); const f = g.getBoundingClientRect(), k = [...g.children].map(x => x.getBoundingClientRect()); if (k.every(r => r.top >= f.top && r.bottom <= f.bottom && r.left >= f.left && r.right <= f.right)) break }
};
const roConta = new ResizeObserver(cabe); roConta.observe($('#grupos'));

/* ---------- rodada ---------- */
const pergunta = () => speak(`Quanto é ${q.a} ${OPS[q.op][1]} ${q.b}?`);
const nova = () => {
  para(); const op = jogo === 'tudo' ? Object.keys(OPS)[sorte(0, 2)] : jogo;
  let k, voltas = 0; do { q = inventa(op); k = op + q.a + '.' + q.b } while (k === ultima && ++voltas < 20); ultima = k;
  erros = 0; contados = 0; livre = false; Dino.ovo();
  const g = $('#grupos');
  if (op === 'mais') g.innerHTML = grupo(q.a, PICS.ovo, '') + '<b class="sinal">+</b>' + grupo(q.b, PICS.ovo, 'chega');
  else if (op === 'vezes') g.innerHTML = grupo(q.b, PICS.ovo, '').repeat(q.a);
  else g.innerHTML = grupo(q.a, COXINHA, 'prato', innerWidth > innerHeight ? (q.a > 20 ? 8 : q.a > 10 ? 7 : 5) : q.a > 20 ? 6 : 5) + `<div class="guloso">${perto(only(DINOS[0]), '110 60 1280 1050', 18)}</div>`;
  $('#formula').innerHTML = `${q.a} ${OPS[op][0]} ${q.b} = <i>?</i>`;
  const ops = new Set([q.r]); let d = 1; while (ops.size < (nv > 1 ? 4 : 3)) { const v = q.r + (Math.random() < .5 ? -1 : 1) * (d > 12 ? d - 11 : sorte(1, 3)); if (v >= 0) ops.add(v); d++ }
  $('#respostas').innerHTML = mix([...ops]).map(n => `<button data-r="${n}">${n}</button>`).join('');
  cabe(); g.querySelectorAll('img').forEach(i => i.complete || i.addEventListener('load', cabe)); depois(pergunta, 300); Dino.comecou(); // o T-Rex só ganha altura quando a imagem chega
  if (op === 'menos') depois(() => { // o T-Rex come os últimos
    [...g.querySelectorAll('.item')].slice(-q.b).forEach((n, i) => { n.style.animationDelay = i * .08 + 's'; n.classList.add('ido'); n.querySelector('b')?.remove(); n.disabled = true });
    contados = 0; g.querySelectorAll('.item b').forEach(b => b.remove()); g.querySelector('.guloso').classList.add('nhac'); snd.boing(); livre = true; Dino.comecou();
  }, 1500); else livre = true;
};
const marca = n => { if (n.querySelector('b')) return; n.insertAdjacentHTML('beforeend', `<b>${++contados}</b>`); n.classList.add('conta'); snd.tap(); speak(String(contados)) };
$('#grupos').addEventListener('click', e => { const n = e.target.closest('.item'); if (n && livre && !n.disabled) marca(n) }); // contar com o dedo
$('#ouvir-conta').addEventListener('click', pergunta);
const ajuda = () => { // depois de dois erros, conta junto com ele
  contados = 0; const l = [...document.querySelectorAll('#grupos .item:not(.ido)')]; l.forEach(n => { n.querySelector('b')?.remove(); n.classList.remove('conta') });
  l.forEach((n, i) => depois(() => { if (livre) marca(n) }, 500 + i * Math.min(750, 15000 / l.length)));
};
$('#respostas').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !livre || b.classList.contains('nao')) return;
  if (+b.dataset.r !== q.r) { b.classList.add('nao'); erros++; snd.undo(); if (Dino.chutou()) { livre = false; para(); Dino.castiga(nova); return } if (erros === 2) ajuda(); return }
  if (!erros) Dino.pensou(); livre = false; para(); b.classList.add('sim'); const i = $('#formula i'); i.textContent = q.r; i.classList.add('sim');
  if (!erros && nv < ATE.length - 1 && ++certos >= SOBE) { nv++; certos = 0; ls.set('dino.conta.nivel', nv) } ls.set('dino.conta.ok', certos);
  const choca = Dino.quebra(); snd.yay(); depois(() => speak(`${q.a} ${OPS[q.op][1]} ${q.b} é igual a ${q.r}`), 350);
  depois(() => choca ? Dino.nasceu(nova) : nova(), 3000);
});

/* ---------- reabrir onde estava ---------- */
const comeca = Dino.start;
Dino.start = async () => {
  await comeca(); if (document.body.dataset.view !== 'inicio') return;
  let t = ls.get('dino.tela') || ''; if (t === 'contas') abre('contas'); else if (t.startsWith('conta:') && (t = t.slice(6)) in { ...OPS, tudo: 1 }) joga(t);
};
}
