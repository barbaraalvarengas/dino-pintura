{
/* ---------- Meu Dino: escolhe, pinta, dá um nome e cuida. Nunca morre nem foge: sem cuidado, só fica com vontade de alguma coisa ---------- */
const $ = s => document.querySelector(s), { ls, snd, speak, abre, palm } = Dino;
// boca e olho: posição no desenho (%); r: tamanho do olho (% da largura); come: o que ele gosta
const TIPOS = {
  rex3: { boca: [80, 37], olho: [67.6, 17.2], r: 6, come: ['carne'] }, braquio3: { boca: [16, 22], olho: [23.5, 11.2], r: 5, come: ['folha', 'fruta'] },
  trice3: { boca: [83, 64], olho: [76, 45], r: 4.8, come: ['folha', 'fruta'] }, estego3: { boca: [92, 56], olho: [85, 44.8], r: 4.6, come: ['folha', 'fruta'] },
  ptero3: { boca: [42, 50], olho: [51.5, 31], r: 4.9, come: ['peixe'] }, anquilo3: { boca: [13, 65], olho: [20.5, 48], r: 4.7, come: ['folha', 'fruta'] },
  parassauro3: { boca: [11, 35], olho: [21.8, 23.5], r: 5, come: ['folha', 'fruta'] }, espino3: { boca: [17, 39], olho: [26.3, 20.5], r: 3.9, come: ['peixe', 'carne'] },
  paqui3: { boca: [13, 42], olho: [21.8, 29], r: 5.2, come: ['folha', 'fruta'] }, raptor3: { boca: [15, 25], olho: [23, 10.8], r: 4.4, come: ['carne'] },
  plesio3: { boca: [11, 30], olho: [18.8, 14.2], r: 4.2, come: ['peixe'] }, diplodoco: { boca: [23, 18.5], olho: [18, 9], r: 4.2, come: ['folha', 'fruta'] },
  alossauro: { boca: [15, 32], olho: [20.7, 15], r: 3.6, come: ['carne'] },
};
const ELES = DINOS.filter(d => TIPOS[d.id]);
const COMIDAS = {
  carne: ['carne', st(pt('M128 128L162 160C156 178 178 192 184 176C200 168 186 148 170 152L138 118Z', '#fff6dc') + pt('M24 62C36 14 104 10 134 52C158 88 150 126 126 134C84 146 10 122 24 62Z', '#c4683a') + pt('M48 62C60 40 88 38 104 54', 'none'))],
  peixe: ['peixe', PICS.peixe], folha: ['folhas', STICKERS.folha],
  fruta: ['fruta', st(pt('M100 66C60 40 18 66 26 118C34 170 74 192 100 178C126 192 166 170 174 118C182 66 140 40 100 66Z', '#ff4b4b') + pt('M100 66Q98 40 112 22', 'none') + pt('M110 42Q136 12 160 30Q144 58 110 42Z', '#6cc24a'))],
};
const ESPONJA = st(pt('M22 78Q22 52 48 52H152Q178 52 178 78V138Q178 164 152 164H48Q22 164 22 138Z', '#ffd23f') + [[58, 88, 9], [100, 80, 7], [142, 92, 10], [76, 130, 8], [122, 128, 11], [156, 136, 6]].map(([x, y, r]) => pt(el(x, y, r), '#e0a92a')).join(''));
const CHUVEIRO = st(pt('M150 20Q176 20 176 48V178', 'none') + pt('M150 20Q104 20 100 66', 'none') + pt('M48 104Q48 62 100 62T152 104Z', '#8c9bb0') + ['M64 124L58 144', 'M88 124L85 150', 'M112 124L115 150', 'M136 124L142 144'].map(d => `<path d="${d}" fill="none" stroke="#4aaee8" stroke-width="9"/>`).join(''));
const BOLA = st(pt(el(100, 100, 78), '#ff4b4b') + pt('M100 22C62 62 62 138 100 178C138 138 138 62 100 22Z', '#fff') + pt(el(100, 100, 17), '#ffd23f'));
const LUA = st(pt('M128 24C70 34 40 92 64 140C88 188 150 190 178 150C130 158 92 110 128 24Z', '#ffd23f') + pt('M158 40l6 14 14 6-14 6-6 14-6-14-14-6 14-6z', '#fff'));
const CORACAO = st(pt('M100 172C20 116 24 40 70 40Q92 40 100 64Q108 40 130 40C176 40 180 116 100 172Z', '#ff5d7d'));
// cada cuidado: nome, figura, cor do medidor, em quantas horas o medidor esvazia, o que ele diz
const CUIDA = {
  fome: ['COMIDA', COMIDAS.carne[1], '#ff8a2b', 9, 'está com fome!'], banho: ['BANHO', ESPONJA, '#4aaee8', 22, 'quer tomar banho!'],
  sono: ['DORMIR', LUA, '#8d5fd3', 16, 'está com sono!'], alegria: ['BRINCAR', BOLA, '#58b947', 11, 'quer brincar!'],
};
const QUER = .5, CRESCE = 24, NAMAO = 20; // abaixo disto ele pede; cuidados até ficar grande; segundos para dormir tudo
const Nome = () => m.nome[0] + m.nome.slice(1).toLowerCase(), anda = (n, q, ms, o = {}) => n.animate?.(q, { duration: ms, easing: 'ease-out', ...o });
let m = null; try { m = JSON.parse(ls.get('dino.bicho')) } catch {} // { dino, nome, xp, fome, banho, sono, alegria (0 a 1), t, dorme }
if (!m || !TIPOS[m.dino]) m = null;
let foto = null, modo = null, mao = null, vez = 0, pele = '#fff', dentro = [], espuma = null, enxagua = false, pediu = null, pediuEm = 0, salvo = 0, ocupado = false, carinho = null;
const corpo = $('#b-corpo'), guarda = () => { salvo = performance.now(); if (m) ls.set('dino.bicho', JSON.stringify(m)) };
const passaTempo = () => { // também conta o tempo com o jogo fechado, mas nunca abaixo de zero
  const agora = Date.now(), h = Math.max(0, agora - m.t) / 36e5; m.t = agora;
  if (m.dorme) m.sono = Math.min(1, m.sono + h * 3600 / NAMAO);
  for (const k in CUIDA) if (!(m.dorme && k === 'sono')) m[k] = Math.max(0, m[k] - h / CUIDA[k][3]);
};

/* ---------- figura na tela inicial ---------- */
const cartaz = () => { const s = $('[data-go=bicho] span'); s.innerHTML = foto ? `<img class="bicho" alt="" src="${foto.img}">` : only(ELES[0], 'filter:hue-rotate(200deg)') };

/* ---------- 1: escolher   2: pintar   3: o ovo racha e o bebê nasce   4: nome ---------- */
const escolhe = () => {
  $('#b-nome').textContent = 'Escolha seu dino!'; $('#b-pinta').hidden = true;
  corpo.innerHTML = `<div class="b-escolha">${ELES.map(d => `<button data-novo="${d.id}">${only(d)}${d.nome}</button>`).join('')}</div>`; speak('Escolha o seu dinossauro!');
};
const nomeia = () => {
  $('#b-nome').textContent = 'Qual é o nome dele?'; $('#b-pinta').hidden = false; let n = m.nome || '';
  corpo.innerHTML = `<div class="b-nomear"><img alt="" src="${foto.img}"><div class="b-visor"></div><div class="b-letras">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => `<button data-l="${l}">${l}</button>`).join('')}<button data-l="apaga" aria-label="Apagar">⌫</button></div><button class="b-ok">PRONTO!</button></div>`;
  const mostra = () => { $('.b-visor').textContent = n || ' '; $('.b-ok').disabled = !n }; mostra(); speak('Qual é o nome dele?');
  $('.b-letras').addEventListener('click', e => { const l = e.target.closest('button')?.dataset.l; if (!l) return; if (l === 'apaga') { n = n.slice(0, -1); snd.undo() } else if (n.length < 10) { n += l; snd.tap(); speak(l.toLowerCase()) } mostra() });
  $('.b-ok').addEventListener('click', () => {
    if (!n) return; const novo = !m.nome; m.nome = n; if (novo) Object.assign(m, { xp: 0, fome: .3, banho: .65, sono: .8, alegria: .55, t: Date.now(), dorme: false });
    guarda(); snd.premio(); casa(); speak(`Oi! Eu sou ${Nome()}!`); pediuEm = performance.now();
  });
};
const nasce = () => { // o ovo do martelinho, com o bebê das cores que ele pintou
  const eu = vez; $('#b-nome').textContent = ''; $('#b-pinta').hidden = true;
  Dino.nasceu(() => { m.nasceu = true; guarda(); if (eu === vez) nomeia() }, { nome: 'BEBÊ', fala: 'O seu bebê!', svg: `<img class="bicho" alt="" src="${foto.img}">` });
};
const pintar = async () => { const r = await Dino.obra('bicho'); await Dino.pinta(r && r.dino === m.dino ? r : { id: 'bicho', dino: m.dino, bicho: true }); if (!r) speak('Pinte o seu dinossauro!') };

/* ---------- a casinha ---------- */
const cofre = () => { $('#b-moedas').innerHTML = `${Dino.MOEDA}<b>${Dino.moedas()}</b>`; $('#b-moedas').hidden = false };
const semMoeda = () => { $('.b-tray').innerHTML = `<button class="b-ok" data-ir="1">${Dino.MOEDA} GANHAR MOEDINHAS</button>`; speak('Acabaram as moedinhas! Vamos jogar para ganhar mais?') };
const medidores = () => { for (const k in CUIDA) $(`#cuidados [data-c=${k}] i`)?.style.setProperty('--v', m[k].toFixed(3)) };
const tamanho = () => { // cresce com os cuidados
  const q = $('#quintal'), p = $('#pet'); if (!q || !foto) return; const g = .62 + .38 * Math.min(1, m.xp / CRESCE), a = foto.w / foto.h, w = Math.min(q.clientWidth * .74, q.clientHeight * .7 * a) * g;
  p.style.width = w + 'px'; p.style.height = w / a + 'px';
};
new ResizeObserver(tamanho).observe(corpo);
const casa = () => {
  $('#b-nome').textContent = m.nome; $('#b-pinta').hidden = false; cofre(); modo = null; espuma = null; ocupado = false; pediu = null;
  corpo.innerHTML = `<div id="quintal"><div id="pet"><div class="corpo"><img alt="" src="${foto.img}"><div class="lama" style="-webkit-mask-image:url(${foto.img});mask-image:url(${foto.img})"></div></div></div><div class="noite"></div><div class="b-tray"></div></div>
    <div id="cuidados">${Object.entries(CUIDA).map(([k, [n, f, c]]) => `<button data-c="${k}" aria-pressed="false" style="--c:${c}">${f}<span>${n}</span><i></i></button>`).join('')}</div>`;
  tamanho(); passaTempo(); medidores(); humor(); if (m.dorme) deita(); else setTimeout(() => { if (modo === null && !m.dorme) pede() }, 1500);
};
const humor = () => { const p = $('#pet'); if (!p) return; p.classList.toggle('triste', !m.dorme && Math.min(m.fome, m.banho, m.sono, m.alegria) < .12); $('.lama').style.opacity = m.banho < .55 ? Math.min(1, .45 + (.55 - m.banho) * 1.4) : 0 };
const pose = (c, ms) => { const p = $('#pet'); if (!p) return; p.classList.remove('come', 'nao', 'pula'); void p.offsetWidth; p.classList.add(c); setTimeout(() => p.classList.remove(c), ms) };
const ponto = k => { const [x, y] = TIPOS[m.dino][k], r = $('#pet').getBoundingClientRect(), q = $('#quintal').getBoundingClientRect(), b = q.left + $('#quintal').clientLeft, t = q.top + $('#quintal').clientTop; return [r.left - b + r.width * x / 100, r.top - t + r.height * y / 100] }; // dentro do quintal
const local = e => { const q = $('#quintal'), r = q.getBoundingClientRect(); return [e.clientX - r.left - q.clientLeft, e.clientY - r.top - q.clientTop] };
const voa = (svg, x, y, dy = -90, ms = 1000) => { const n = document.createElement('div'); n.className = 'voa'; n.innerHTML = svg; n.style.left = x + 'px'; n.style.top = y + 'px'; $('#quintal').append(n); anda(n, [{ transform: 'translate(-50%,-50%) scale(.4)' }, { transform: `translate(-50%,-50%) translateY(${dy}px)`, opacity: 0 }], ms); setTimeout(() => n.remove(), ms - 20) };
const pede = () => { // o balãozinho do que ele mais quer
  $('.balao')?.remove(); if (m.dorme || modo) return; const k = Object.keys(CUIDA).sort((a, b) => m[a] - m[b])[0]; if (m[k] >= QUER) { pediu = null; return }
  const b = document.createElement('button'), [x, y] = ponto('olho'), q = $('#quintal'), l = TIPOS[m.dino].olho[0] < 50 ? 1 : -1; b.className = 'balao'; b.dataset.c = k; b.setAttribute('aria-label', CUIDA[k][0]); b.innerHTML = k === 'fome' ? COMIDAS[TIPOS[m.dino].come[0]][1] : CUIDA[k][1]; q.append(b);
  const r = b.offsetWidth / 2 + 8; b.style.left = Math.min(q.clientWidth - r, Math.max(r, x + l * $('#pet').offsetWidth * .3)) + 'px'; b.style.top = Math.max(r, y - r * 1.5) + 'px';
  if (pediu !== k || performance.now() - pediuEm > 40000) { pediu = k; pediuEm = performance.now(); speak(`${Nome()} ${CUIDA[k][4]}`) }
};
const cuidou = (k, antes, fala) => { // cuidado completo: festa e, se ele precisava mesmo, cresce um pouquinho
  m[k] = 1; const [x, y] = ponto('olho'); for (let i = 0; i < 6; i++) setTimeout(() => { if ($('#quintal')) voa(CORACAO, x + (Math.random() - .5) * 160, y + (Math.random() - .5) * 60) }, i * 110);
  snd.yay(); pose('pula', 600); let cresceu = false; if (antes < .75) { m.xp++; cresceu = m.xp <= CRESCE && m.xp % 6 === 0 }
  guarda(); medidores(); humor(); tamanho(); speak(cresceu ? `${fala} E olha: ${Nome()} cresceu!` : fala); if (cresceu) setTimeout(snd.premio, 700);
};
const escolheModo = k => {
  if (ocupado) return; const eu = ++vez; if (m.dorme) { if (k === 'sono') acorda(); else { snd.undo(); speak(`Shhh! ${Nome()} está dormindo.`) } return }
  snd.tap(); espuma = null; document.querySelectorAll('.espuma').forEach(n => n.remove()); modo = modo === k ? null : k; $('.balao')?.remove();
  document.querySelectorAll('#cuidados button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === modo)); const t = $('.b-tray'); t.innerHTML = '';
  if (!modo) { setTimeout(() => { if (eu === vez && $('#quintal')) pede() }, 600); return }
  if (k === 'sono') { modo = null; document.querySelectorAll('#cuidados button').forEach(b => b.setAttribute('aria-pressed', false)); if (m.sono > .95) { pose('pula', 600); speak(`${Nome()} não está com sono!`); return } m.antes = m.sono; m.dorme = true; guarda(); snd.ninar(); speak(`Boa noite, ${Nome()}!`); deita(); return }
  if ((k === 'fome' || k === 'banho') && !Dino.moedas()) { semMoeda(); return } // brincar, dormir e carinho são de graça
  if (k === 'fome') { t.innerHTML = Object.entries(COMIDAS).map(([c, [n, f]]) => `<button class="b-item" data-come="${c}" aria-label="${n}">${f}</button>`).join(''); speak(`O que ${Nome()} come?`) }
  else if (k === 'banho') { enxagua = false; preparaEspuma(); t.innerHTML = `<button class="b-item" data-banho="1" aria-label="Esponja">${ESPONJA}</button>`; speak('Esfregue a espuma!') }
  else { m.antesA = m.alegria; t.innerHTML = `<button class="b-item" data-bola="1" aria-label="Bola">${BOLA}</button>`; speak('Jogue a bola!') }
};

/* dormir: apaga a luz e fecha os olhos (a pálpebra usa a cor que ele pintou) */
const deita = () => {
  $('.balao')?.remove(); $('.b-tray').innerHTML = ''; $('#quintal').classList.add('dormindo'); const p = $('#pet'), [x, y] = TIPOS[m.dino].olho, r = TIPOS[m.dino].r; p.classList.add('dorme'); p.classList.remove('triste');
  p.querySelector('.corpo').insertAdjacentHTML('beforeend', `<svg class="olho-fechado" viewBox="-50 -50 100 100" style="left:${x}%;top:${y}%;width:${r * 2.1}%;aspect-ratio:1"><circle r="48" fill="${pele}"/><path d="M-36 0Q0 34 36 0M-24 14L-32 28M0 18V34M24 14L32 28" fill="none" stroke="#2b2230" stroke-width="9" stroke-linecap="round"/></svg>`);
  const z = document.createElement('div'); z.className = 'b-zzz'; z.innerHTML = '<i>z</i><i>z</i><i>Z</i>'; const [a, b] = ponto('olho'), l = x < 50 ? 1 : -1; z.style.left = Math.max(10, a + l * 50 - (l < 0 ? 90 : 0)) + 'px'; z.style.top = Math.max(0, b - 90) + 'px'; $('#quintal').append(z);
  $('#cuidados [data-c=sono]').setAttribute('aria-pressed', true); $('#cuidados [data-c=sono] span').textContent = 'ACORDAR';
};
const acorda = () => {
  const cheio = m.sono >= .98, antes = m.antes ?? 1; m.dorme = false; delete m.antes; guarda(); $('#quintal').classList.remove('dormindo'); $('.b-zzz')?.remove(); $('.olho-fechado')?.remove(); $('#pet').classList.remove('dorme');
  $('#cuidados [data-c=sono]').setAttribute('aria-pressed', false); $('#cuidados [data-c=sono] span').textContent = 'DORMIR'; humor();
  if (cheio) cuidou('sono', antes, `Bom dia, ${Nome()}!`); else { snd.boing(); speak(`${Nome()} acordou!`) } depoisPede();
};
const depoisPede = () => { const eu = vez; setTimeout(() => { if (eu === vez && $('#quintal') && document.body.dataset.view === 'bicho') pede() }, 3500) };

/* comida */
const oferece = (c, n) => {
  const [bx, by] = ponto('boca'), gosta = TIPOS[m.dino].come, r = n.getBoundingClientRect(), q = $('#quintal').getBoundingClientRect(), f = document.createElement('div'); f.className = 'voa'; f.innerHTML = COMIDAS[c][1]; const s = r.width; f.style.cssText = `width:${s}px;height:${s}px;left:${bx}px;top:${by}px`;
  const dx = r.left + s / 2 - q.left - bx, dy = r.top + s / 2 - q.top - by; n.style.transform = ''; ocupado = true; $('#quintal').append(f); const eu = vez, espera = (g, ms) => setTimeout(() => { if (eu === vez && f.isConnected) g() }, ms), T = 'translate(-50%,-50%)';
  if (m.fome >= .97) { ocupado = false; f.remove(); pose('nao', 500); speak(`${Nome()} está de barriga cheia!`); return }
  anda(f, [{ transform: `${T} translate(${dx}px,${dy}px)` }, { transform: `${T} scale(.75)` }], 350, { fill: 'forwards' });
  if (!gosta.includes(c)) { espera(() => { pose('nao', 500); snd.undo(); anda(f, [{ transform: `${T} scale(.75)` }, { transform: `${T} translate(${dx}px,${dy}px)` }], 450, { fill: 'forwards' }); speak(`Eca! ${Nome()} gosta de ${gosta.map(g => COMIDAS[g][0]).join(' e ')}.`) }, 400); espera(() => { ocupado = false; f.remove() }, 900); return }
  if (!Dino.gasta(1)) { ocupado = false; f.remove(); semMoeda(); return } // cada comida custa uma moedinha
  cofre(); snd.moeda();
  espera(() => { pose('come', 1200); snd.nhac(); anda(f, [{ transform: `${T} scale(.75)` }, { transform: `${T} scale(.5)` }, { transform: `${T} scale(.28)` }, { transform: `${T} scale(0)` }], 750, { fill: 'forwards', easing: 'steps(3)' }) }, 380);
  espera(() => { ocupado = false; f.remove(); const antes = m.antesF ??= m.fome; m.fome = Math.min(1, m.fome + .34); if (m.fome >= .97) { delete m.antesF; cuidou('fome', antes, `Que delícia! ${Nome()} está de barriga cheia!`); termina() } else { guarda(); medidores(); humor(); if (!Dino.moedas()) semMoeda() } }, 1250);
};
const termina = () => { const eu = vez; setTimeout(() => { if (eu === vez && modo && $('#quintal')) { $('.b-tray').innerHTML = ''; modo = null; document.querySelectorAll('#cuidados button').forEach(b => b.setAttribute('aria-pressed', false)); depoisPede() } }, 1400) };

/* banho: esfregar tudo e depois enxaguar */
const NX = 9, NY = 7; // o corpo dividido em quadradinhos
const preparaEspuma = () => { espuma = new Map(); for (const i of dentro) espuma.set(i, null) };
const esfrega = (px, py) => {
  if (!espuma || ocupado) return; const p = $('#pet'), r = p.getBoundingClientRect(), x = (px - r.left) / r.width, y = (py - r.top) / r.height, perto = Math.max(.13, 46 / r.width), a = r.width / r.height; let mudou = false;
  for (const [i, n] of espuma) {
    const cx = (i % NX + .5) / NX, cy = (Math.floor(i / NX) + .5) / NY; if (Math.hypot(cx - x, (cy - y) / a) > perto) continue;
    if (!enxagua && !n) { const b = document.createElement('div'); b.className = 'espuma'; b.style.cssText = `left:${cx * 100}%;top:${cy * 100}%;width:${15 + (i * 7 % 5)}%`; $('#pet .corpo').append(b); anda(b, [{ transform: 'translate(-50%,-50%) scale(.2)' }, { transform: 'translate(-50%,-50%)' }], 200); espuma.set(i, b); mudou = true }
    else if (enxagua && n) { n.remove(); espuma.delete(i); mudou = true }
  }
  if (enxagua) { const [lx, ly] = local({ clientX: px, clientY: py }); for (let i = 0; i < 2; i++) { const g = document.createElement('div'); g.className = 'gota'; g.style.cssText = `left:${lx + (Math.random() - .5) * 60}px;top:${ly + 20}px`; $('#quintal').append(g); anda(g, [{ transform: 'none' }, { transform: 'translateY(110px)', opacity: 0 }], 420); setTimeout(() => g.remove(), 400) } }
  if (!mudou) return; enxagua ? snd.agua() : snd.bolha();
  if (!enxagua && [...espuma.values()].filter(Boolean).length >= espuma.size * .85) { enxagua = true; Dino.gasta(1); cofre(); for (const [i, n] of espuma) if (!n) espuma.delete(i); $('.lama').style.opacity = 0; solta(); $('.b-tray').innerHTML = `<button class="b-item" data-banho="1" aria-label="Chuveiro">${CHUVEIRO}</button>`; snd.pop(); speak('Agora a água!') }
  else if (enxagua && espuma.size <= 1) { for (const n of espuma.values()) n?.remove(); espuma = null; enxagua = false; solta(); $('.b-tray').innerHTML = ''; cuidou('banho', m.banho, `${Nome()} está limpinho!`); termina() }
};

/* bola: ele cabeceia de volta */
const joga = n => {
  ocupado = true; const [x, y] = ponto('olho'), r = n.getBoundingClientRect(), q = $('#quintal').getBoundingClientRect(), dx = q.left + x - r.left - r.width / 2, dy = q.top + y - r.top - r.height / 2 - 20, eu = vez, s = n.querySelector('svg'); n.style.transform = '';
  anda(s, [{ transform: 'none', easing: 'ease-out' }, { transform: `translate(${dx * .5}px,${dy - 50}px) rotate(200deg)`, offset: .3, easing: 'ease-in' }, { transform: `translate(${dx}px,${dy}px) rotate(360deg)`, offset: .5, easing: 'ease-out' }, { transform: `translate(${dx * .5}px,${dy - 70}px) rotate(180deg)`, offset: .72, easing: 'ease-in' }, { transform: 'none' }], 1300); snd.tap();
  setTimeout(() => { if (eu === vez && $('#quintal')) { pose('pula', 560); snd.boing() } }, 560);
  setTimeout(() => { ocupado = false; if (eu !== vez || !$('#quintal')) return; m.alegria = Math.min(1, m.alegria + .2); if (m.alegria >= .99 && m.antesA !== undefined) { const a = m.antesA; delete m.antesA; cuidou('alegria', a, `${Nome()} adorou brincar!`); termina() } else { guarda(); medidores(); humor(); voa(CORACAO, x, y - 30) } }, 1350);
};

/* carinho: passar o dedo nele */
const acaricia = e => {
  const [x, y] = local(e), r = $('#pet').getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { carinho.x = x; carinho.y = y; return }
  carinho.d += Math.hypot(x - carinho.x, y - carinho.y); carinho.x = x; carinho.y = y; if (carinho.d < 70) return;
  carinho.d = 0; carinho.n++; voa(CORACAO, x, y - 20); snd.pop(); m.alegria = Math.min(1, m.alegria + .02); medidores(); if (carinho.n === 5) { pose('pula', 560); speak('Que carinho gostoso!') }
};

/* ---------- dedo e Pencil ---------- */
const solta = () => { if (!mao) return; mao.n.classList.remove('mao'); mao.n.style.transform = ''; mao = null };
corpo.addEventListener('pointerdown', e => {
  if (!e.target.closest('#quintal') || palm(e) || mao || carinho) return; const n = e.target.closest('.b-item');
  if (n) { if (ocupado) return; mao = { n, id: e.pointerId, x: e.clientX, y: e.clientY, andou: false }; n.classList.add('mao'); snd.tap(); return }
  if (!modo && !m.dorme && !e.target.closest('.balao')) { const [x, y] = local(e); carinho = { id: e.pointerId, x, y, d: 40, n: 0 } }
});
window.addEventListener('pointermove', e => {
  if (carinho?.id === e.pointerId) { if ($('#pet')) acaricia(e); return }
  if (!mao || e.pointerId !== mao.id) return; const dx = e.clientX - mao.x, dy = e.clientY - mao.y; if (Math.hypot(dx, dy) > 12) mao.andou = true; mao.n.style.transform = `translate(${dx}px,${dy}px)`;
  if (mao.n.dataset.banho) for (const c of e.getCoalescedEvents?.() || [e]) esfrega(c.clientX, c.clientY);
});
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, e => {
  if (carinho?.id === e.pointerId) { if (carinho.n) guarda(); carinho = null }
  if (!mao || e.pointerId !== mao.id) return; const { n, andou } = mao, r = $('#pet')?.getBoundingClientRect(), c = n.getBoundingClientRect(); mao.n.classList.remove('mao'); mao = null;
  const x = c.left + c.width / 2, y = c.top + c.height / 2, perto = r && x > r.left - 60 && x < r.right + 60 && y > r.top - 60 && y < r.bottom; // tocar também vale; arrastar precisa chegar nele
  if (t === 'pointerup' && n.isConnected && !ocupado && (!andou || perto || n.dataset.bola)) { if (n.dataset.come) oferece(n.dataset.come, n); else if (n.dataset.bola) joga(n); else if (!andou) speak(enxagua ? 'Passe a água nele!' : 'Esfregue ele com a esponja!') }
  n.style.transform = '';
});
corpo.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.novo) { snd.tap(); const d = ELES.find(d => d.id === b.dataset.novo); m = { dino: d.id, nome: '' }; guarda(); await pintar(); speak(`${d.fala}! Agora pinte ele!`) }
  else if (b.dataset.ir) { snd.tap(); abre('inicio') }
  else if (b.dataset.c) escolheModo(b.dataset.c);
});
$('#b-pinta').addEventListener('click', () => { if (ocupado || !m) return; snd.tap(); pintar() });

/* ---------- abrir a tela ---------- */
const leFoto = async () => { // a figura pintada, a cor da pele perto do olho e quais quadradinhos são corpo
  const r = m && await Dino.obra('bicho'); if (!r?.img || r.dino !== m.dino) { foto = null; return }
  foto = { img: r.img, w: r.w, h: r.h }; const i = new Image(); await new Promise(ok => { i.onload = i.onerror = ok; i.src = r.img }); const c = document.createElement('canvas'); c.width = r.w; c.height = r.h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
  const T = TIPOS[m.dino], d = x.getImageData(0, 0, r.w, r.h).data, le = (a, b) => { const k = (Math.min(r.h - 1, Math.max(0, Math.round(b))) * r.w + Math.min(r.w - 1, Math.max(0, Math.round(a)))) * 4; return d.slice(k, k + 4) }, conta = {};
  for (const f of [1.35, 1.55, 1.8]) for (let a = 0; a < 24; a++) { const [R, G, B, A] = le(T.olho[0] / 100 * r.w + Math.cos(a / 3.82) * T.r / 100 * r.w * f, T.olho[1] / 100 * r.h + Math.sin(a / 3.82) * T.r / 100 * r.w * f); if (A > 250 && !(R < 60 && G < 52 && B < 66)) { const k = `rgb(${R},${G},${B})`; conta[k] = (conta[k] || 0) + 1 } }
  pele = Object.entries(conta).sort((a, b) => b[1] - a[1])[0]?.[0] || '#fff';
  dentro = []; for (let k = 0; k < NX * NY; k++) if (le((k % NX + .5) / NX * r.w, (Math.floor(k / NX) + .5) / NY * r.h)[3] > 200) dentro.push(k);
};
const antes = Dino.aoAbrir; Dino.aoAbrir = v => {
  antes?.(v); vez++; mao = carinho = null; ocupado = false; espuma = null; modo = null; corpo.innerHTML = ''; $('#b-moedas').hidden = true; if (v === 'inicio') cartaz();
  if (v !== 'bicho') return; const eu = vez; $('#b-nome').textContent = '';
  leFoto().then(() => { if (eu !== vez) return; if (!m) escolhe(); else if (!foto) pintar(); else if (!m.nome) (m.nasceu ? nomeia : nasce)(); else casa() });
};
setInterval(() => {
  if (document.body.dataset.view !== 'bicho' || !$('#quintal') || document.hidden) return; passaTempo(); medidores(); if (!ocupado && !espuma) humor(); if (performance.now() - salvo > 8000) guarda();
  if (m.dorme && m.sono >= 1) acorda(); else if (!modo && !m.dorme && !ocupado && !$('.balao') && performance.now() - pediuEm > 20000) pede();
}, 1000);
document.addEventListener('visibilitychange', () => { if (m?.nome && document.hidden) guarda() });

const comeca = Dino.start;
Dino.start = async () => { await leFoto().catch(() => {}); await comeca(); cartaz(); if (document.body.dataset.view === 'inicio' && ls.get('dino.tela') === 'bicho') abre('bicho') };
}
