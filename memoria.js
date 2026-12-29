{
const $ = s => document.querySelector(s), { ls, snd, speak, abre, mix, twin } = Dino;
const PARES = [3, 4, 6, 8, 10], SOBE = 2; // tamanhos do jogo; mesas completas para aumentar
let tam = Math.min(PARES.length - 1, Math.max(0, parseInt(ls.get('dino.mem.tam'), 10) || 0)), feitas = parseInt(ls.get('dino.mem.feitas'), 10) || 0;
let modo = 'dinos', cartas = [], abertas = [], relogio, livre = false;
const acha = id => DINOS.find(d => d.id === id || d.base === id);
const dino = id => perto(only(acha(id)), '20 10 1520 1140', 17);
const VERSO = PICS.pata;
// carta: { p: par, t: 'dino' | 'fig' | 'txt', ok }
const cara = c => c.t === 'dino' ? dino(c.p) : c.t === 'fig' ? PICS[c.p] : WORDS.find(w => w.k === c.p).t;
const nome = p => modo === 'dinos' ? acha(p).fala : WORDS.find(w => w.k === p).t.toLowerCase();

/* ---------- menu ---------- */
$('[data-go=memoria] span').innerHTML = `<div class="duas"><i class="carta fechada">${VERSO}</i><i class="carta">${dino('rex2')}</i></div>`;
$('[data-mem=dinos] span').innerHTML = `<div class="duas">${['braquio2', 'braquio2'].map(d => `<i class="carta">${dino(d)}</i>`).join('')}</div>`;
$('[data-mem=palavras] span').innerHTML = `<div class="duas"><i class="carta">${PICS.gato}</i><i class="carta" style="font-style:normal">GATO</i></div>`;
const menu = () => { $('#pares').innerHTML = PARES.map((n, i) => `<button data-i="${i}" aria-pressed="${i === tam}" aria-label="${n} pares">${n}</button>`).join('') };
const guarda = () => ls.set('dino.mem.mesa', JSON.stringify({ modo, cartas }));
$('#pares').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tam = +b.dataset.i; feitas = 0; ls.set('dino.mem.tam', tam); ls.set('dino.mem.feitas', 0); snd.tap(); menu() });
document.querySelectorAll('[data-mem]').forEach(b => b.addEventListener('click', () => { snd.tap(); modo = b.dataset.mem; nova() }));
$('#sair-mem').addEventListener('click', () => { snd.tap(); abre('memoria') });
Dino.aoAbrir = v => { clearTimeout(relogio); if (v === 'memoria') menu() };

/* ---------- mesa ---------- */
const nova = () => {
  const n = PARES[tam]; let ps;
  if (modo === 'dinos') ps = mix(DINOS).slice(0, n).map(d => d.id);
  else { ps = []; for (const w of mix(WORDS.filter(w => w.n <= Dino.nivel() && w.t.length < 8))) if (ps.length < n && !ps.some(p => twin(p, w.k))) ps.push(w.k) }
  cartas = mix(ps.flatMap(p => modo === 'dinos' ? [{ p, t: 'dino' }, { p, t: 'dino' }] : [{ p, t: 'fig' }, { p, t: 'txt' }]));
  mostra(true);
};
const vira = (i, on) => {
  const b = $('#cartas').children[i], c = cartas[i]; if (!b) return;
  b.className = `carta${on ? '' : ' fechada'}${c.ok ? ' par' : ' vira'}`; b.innerHTML = on ? cara(c) : VERSO;
  b.style.fontSize = c.t === 'txt' ? `calc(var(--s) * ${Math.min(.34, 1.12 / cara(c).length).toFixed(3)})` : '';
  b.setAttribute('aria-label', on ? nome(c.p) : 'Carta fechada');
};
const placar = () => { const t = cartas.length / 2, ja = cartas.filter(c => c.ok).length / 2; $('#achados').innerHTML = Array.from({ length: t }, (_, i) => STICKERS.ovo.replace('<svg ', `<svg class="${i < ja ? 'ja' : ''}" `)).join('') };
const cabe = () => { // escolhe as colunas que deixam as cartas maiores
  const m = $('#cartas'), w = m.clientWidth, h = m.clientHeight, n = cartas.length, g = 12; if (!w || !h || !n) return;
  let melhor = [0, 1]; for (let c = 2; c <= n; c++) { const l = Math.ceil(n / c), s = Math.min((w - g * (c - 1)) / c, (h - 8 - g * (l - 1)) / l, 250); if (n % c === 0 ? s > melhor[0] : s > melhor[0] * 1.15) melhor = [s, c] }
  m.style.setProperty('--s', Math.floor(melhor[0]) + 'px'); m.style.setProperty('--c', melhor[1]);
};
const roMem = new ResizeObserver(cabe); roMem.observe($('#cartas'));
const mostra = espia => {
  abre('mesa-mem'); abertas = []; livre = false; guarda(); placar();
  $('#cartas').innerHTML = cartas.map((_, i) => `<button data-i="${i}"></button>`).join(''); cabe();
  cartas.forEach((_, i) => vira(i, true));
  relogio = setTimeout(() => { cartas.forEach((c, i) => c.ok || vira(i, false)); livre = true }, espia ? cartas.length * 600 : 2000); // deixa espiar antes de fechar: de 3,6 s (6 cartas) a 12 s (20 cartas)
};
const fecha = () => { clearTimeout(relogio); abertas.forEach(i => vira(i, false)); abertas = [] };
$('#cartas').addEventListener('click', e => {
  const b = e.target.closest('[data-i]'); if (!b || !livre) return; const i = +b.dataset.i;
  if (cartas[i].ok || (abertas.length < 2 && abertas.includes(i))) return;
  if (abertas.length === 2) fecha(); // não precisa esperar as duas fecharem
  abertas.push(i); vira(i, true); snd.tap(); if (abertas.length < 2) return;
  const [a, c] = abertas;
  if (cartas[a].p !== cartas[c].p) { relogio = setTimeout(fecha, 2200); return }
  cartas[a].ok = cartas[c].ok = true; abertas = []; vira(a, true); vira(c, true); placar(); guarda(); snd.pop(); speak(nome(cartas[a].p));
  if (cartas.every(c => c.ok)) fim();
});
const fim = () => {
  livre = false; ls.set('dino.mem.mesa', null);
  if (tam < PARES.length - 1 && ++feitas >= SOBE) { tam++; feitas = 0; ls.set('dino.mem.tam', tam) } ls.set('dino.mem.feitas', feitas);
  const festa = Dino.ganhou(nova); setTimeout(() => snd.yay(), 300); relogio = setTimeout(festa, 1900);
};

/* ---------- reabrir a mesma mesa ---------- */
const comeca = Dino.start;
Dino.start = async () => {
  await comeca(); if (document.body.dataset.view !== 'inicio') return;
  const t = ls.get('dino.tela'); if (t === 'memoria') return abre('memoria'); if (t !== 'mesa-mem') return;
  try { const m = JSON.parse(ls.get('dino.mem.mesa')); modo = m.modo; cartas = m.cartas; cartas.forEach(cara); if (cartas.length) return mostra(false) } catch {}
  abre('memoria');
};
}
