{
/* ---------- maquininha de fichas: o adulto dá as fichas, a criança coloca, cada uma vale 20 minutos ---------- */
const $ = s => document.querySelector(s), { ls, snd, speak } = Dino;
const VALE = 20 * 60, SEGURA = 2500, AVISO = 120, MAX = 9; // segundos por ficha; ms segurando; segundos que faltam no aviso; fichas esperando
const CODIGO = '2580'; // para o adulto testar sem gastar o tempo da criança
const FICHAS = {
  cafe: ['TOMOU CAFÉ', '#a5673f', '<path fill="#fff" d="M30 42h34v18q0 14-14 14h-6q-14 0-14-14z"/><path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" d="M64 47h5q7 0 7 7t-7 7h-6M40 35q-4-5 0-10M53 35q-4-5 0-10"/>', 'Tomou café da manhã!'],
  bem: ['SE COMPORTOU', '#ff6a4d', '<path fill="#fff" d="M50 76C10 50 22 24 38 26q9 1 12 10 3-9 12-10c16-2 28 24-12 50z"/>', 'Se comportou bem!'],
  port: ['PORTUGUÊS', '#3fa9f5', '<text x="50" y="62">ABC</text>', 'Fez a tarefa de português!'],
  mat: ['MATEMÁTICA', '#58b947', '<text x="50" y="62">1+2</text>', 'Fez a tarefa de matemática!'],
};
const moeda = k => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#ffc93c" stroke="#2b2230" stroke-width="5"/><circle cx="50" cy="50" r="35" fill="${FICHAS[k][1]}" stroke="#2b2230" stroke-width="4"/>${FICHAS[k][2]}</svg>`;
const t = $('#maquina'), caixa = $('#maquina-caixa'), hoje = () => new Date().toDateString();
let resta = Math.max(0, parseFloat(ls.get('dino.tempo')) || 0); // segundos; 0: acabou
let teste = !!navigator.webdriver, digitos = '', manha = false; // modo de teste: não conta tempo e acaba ao fechar o jogo (os testes automáticos já abrem nele); manha: primeira vez do dia
let fichas = []; try { fichas = (JSON.parse(ls.get('dino.fichas')) || []).filter(k => FICHAS[k]) } catch {}
let antes = performance.now(), salvo = 0, dedo, avisou = resta <= AVISO, mao = null, pondo = false;
const minutos = () => Math.ceil(resta / 60) + ' min';
const guarda = () => { ls.set('dino.tempo', resta.toFixed(0)); ls.set('dino.fichas', fichas.length ? JSON.stringify(fichas) : null) };
const relogio = () => { const b = $('#relogio b'), x = teste ? 'TESTE' : minutos(); if (b.textContent !== x) b.textContent = x };
const PORTA = '<button id="porta">Adulto: segure aqui</button>';
const mostra = tela => {
  t.className = tela; t.hidden = false; document.body.classList.add('maq'); mao = null; relogio();
  if (tela === 'adulto') caixa.innerHTML = `<h2>Dar fichas</h2><p>Cada ficha vale ${VALE / 60} minutos</p><div class="dar">${Object.keys(FICHAS).map(k => `<button data-dar="${k}">${moeda(k)}<b>${FICHAS[k][0]}</b><i>${fichas.filter(f => f === k).length || ''}</i></button>`).join('')}</div>
    <button class="grande" data-faz="pronto">Pronto</button><div class="outros"><button data-faz="zera">Zerar tempo e fichas</button></div>`;
  else if (tela === 'codigo') caixa.innerHTML = `<h2>Código</h2><div class="pontos">${'<i></i>'.repeat(CODIGO.length)}</div><div class="teclas">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}">${n}</button>`).join('')}</div><div class="outros"><button data-faz="pronto">Voltar</button></div>`;
  else caixa.innerHTML = `<h2>${resta === 0 || manha ? fichas.length ? 'Coloque suas fichas!' : manha ? 'Vamos ganhar fichas?' : 'Os ovinhos foram dormir!' : 'Maquininha do tempo'}</h2>
    <div class="maqui"><div class="visor">${minutos()}</div><div class="janela">${PICS.ninho}${resta === 0 ? '<span class="zzz"><i>z</i><i>z</i><i>Z</i></span>' : ''}</div><div class="fenda"><i></i></div></div>
    <div class="bandeja">${fichas.map((k, i) => `<button class="ficha" data-i="${i}" aria-label="${FICHAS[k][0]}">${moeda(k)}<b>${FICHAS[k][0]}</b></button>`).join('')}</div>
    ${resta === 0 ? '' : '<button class="grande" data-faz="brincar">BRINCAR!</button>'}<div class="outros">${PORTA}<button data-faz="codigo">Código</button></div>`;
};
const fecha = () => { t.hidden = true; caixa.innerHTML = ''; document.body.classList.remove('maq'); antes = performance.now() };

/* ---------- o tempo passando ---------- */
const ocupado = () => !$('#nasceu').hidden || $('.ladrao') || Dino.tracando(); // deixa terminar o que é só um instante
const passa = () => {
  const agora = performance.now(), d = Math.min(2, (agora - antes) / 1000); antes = agora; // iPad dormindo ou fora do jogo não gasta o tempo
  if (teste || !resta || document.hidden || !t.hidden) return;
  manha = false; resta = Math.max(.01, resta - d); relogio(); if (agora - salvo > 5000) { salvo = agora; guarda() }
  if (resta <= .02) { if (ocupado()) return; resta = 0; guarda(); mostra('maquina'); speak('Acabou o tempo! Os ovinhos foram dormir.'); return }
  if (!avisou && resta <= AVISO) { avisou = true; const a = $('#falta'); a.hidden = false; snd.boing(); if (!ocupado()) speak('Faltam dois minutos!'); setTimeout(() => { a.hidden = true }, 6000) }
};
setInterval(passa, 1000);
document.addEventListener('visibilitychange', () => { antes = performance.now(); if (document.hidden) guarda(); else abriu() });
window.addEventListener('pagehide', guarda);

/* ---------- colocar a ficha: arrastar ou só tocar ---------- */
const coloca = n => {
  const k = fichas[+n.dataset.i]; if (!k || pondo) return;
  const de = Math.ceil(resta / 60); pondo = true; fichas.splice(+n.dataset.i, 1); resta += VALE; manha = false; avisou = false; guarda(); // salva antes da animação
  const f = $('#maquina .fenda').getBoundingClientRect(), s = n.querySelector('svg'), r = s.getBoundingClientRect(), x = f.left + f.width / 2 - r.left - r.width / 2, y = f.top + f.height / 2 - r.top - r.height / 2;
  n.classList.add('indo'); s.animate?.([{ transform: 'none' }, { transform: `translate(${x}px,${y}px)`, offset: .7 }, { transform: `translate(${x}px,${y}px) scaleX(.05)` }], { duration: 600, easing: 'ease-in-out', fill: 'forwards' });
  setTimeout(() => { // a ficha entrou: o visor sobe de minuto em minuto
    snd.ficha(); n.style.visibility = 'hidden'; $('#maquina .maqui')?.classList.add('gira');
    const ate = Math.ceil(resta / 60); let m = de;
    setTimeout(function sobe() {
      if (m < ate) { m++; const v = $('#maquina .visor'); if (v) v.textContent = m + ' min'; snd.sobe(1 - (ate - m) / (ate - de)); setTimeout(sobe, 75); return }
      pondo = false; snd.premio(); relogio();
      if (!t.hidden && t.className === 'maquina') { mostra('maquina'); $('#maquina .maqui').classList.add('ganhou') }
      setTimeout(() => { if (!pondo) speak(`${FICHAS[k][3]} Mais ${VALE / 60} minutos!`) }, 1200);
    }, 550);
  }, 620);
};
const larga = () => { clearTimeout(dedo); $('#porta')?.classList.remove('on') };
t.addEventListener('pointerdown', e => {
  if (e.target.closest('#porta')) { larga(); $('#porta').classList.add('on'); dedo = setTimeout(() => { snd.pop(); mostra('adulto') }, SEGURA); return }
  const n = e.target.closest('.ficha'); if (!n || mao || pondo) return;
  mao = { n, id: e.pointerId, x: e.clientX, y: e.clientY }; n.classList.add('mao'); snd.tap();
});
window.addEventListener('pointermove', e => { if (mao && e.pointerId === mao.id) mao.n.style.transform = `translate(${e.clientX - mao.x}px,${e.clientY - mao.y}px)` });
for (const ev of ['pointerup', 'pointercancel']) window.addEventListener(ev, e => {
  larga(); if (!mao || e.pointerId !== mao.id) return;
  const { n } = mao; mao = null; n.classList.remove('mao'); if (ev === 'pointerup' && n.isConnected) coloca(n); else n.style.transform = '';
});
$('#relogio').addEventListener('click', () => { teste = false; Dino.testa?.(false); snd.tap(); mostra('maquina') });
caixa.addEventListener('click', e => {
  const b = e.target.closest('[data-dar],[data-faz],[data-n]'); if (!b || pondo) return; const f = b.dataset.faz;
  if (b.dataset.dar) { if (fichas.length >= MAX) return; fichas.push(b.dataset.dar); snd.pop(); guarda(); mostra('adulto'); return }
  if (b.dataset.n) {
    digitos += b.dataset.n; snd.tap(); const p = $('#maquina .pontos'); [...p.children].forEach((n, i) => n.classList.toggle('on', i < digitos.length));
    if (digitos.length < CODIGO.length) return;
    const certo = digitos === CODIGO; digitos = ''; if (certo) { teste = true; Dino.testa?.(true); relogio(); snd.pop(); fecha() } else { snd.undo(); mostra('codigo') }
    return;
  }
  snd.tap();
  if (f === 'pronto') mostra('maquina');
  else if (f === 'zera') { fichas = []; resta = 0; guarda(); mostra('adulto') }
  else if (f === 'codigo') { digitos = ''; mostra('codigo') }
  else fecha();
});
const abriu = () => { // sem tempo, ou na primeira vez do dia, o jogo abre na maquininha; o tempo que sobrou continua valendo
  if (teste) return;
  if (ls.get('dino.dia') !== hoje()) { ls.set('dino.dia', hoje()); manha = true; if (t.hidden || t.className === 'maquina') mostra('maquina') } else if (resta === 0 && t.hidden) mostra('maquina');
};
relogio(); abriu();
}
