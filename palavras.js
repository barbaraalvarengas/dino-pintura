{
const $ = s => document.querySelector(s), { ls, snd, speak, palm, go } = Dino;
const STEPS = 7, UP = 8, COLLECT = DINOS.length * 4; // acertos por ovo, acertos de primeira para subir de nível, tamanho da coleção
const num = (k, d) => { const n = parseInt(ls.get(k), 10); return Number.isFinite(n) ? n : d };
let nivel = Math.min(3, Math.max(1, num('dino.nivel', 1))), sobe = num('dino.sobe', 0), racha = num('dino.racha', 0) % STEPS;
let modo = 'ler', atual, recentes = [], erros = 0, livre = false, vez = 0;
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const twin = (a, b) => TWINS.some(t => t.includes(a) && t.includes(b));
// coleção: lista de "espécie:cor", para não mudar quando entrarem espécies novas
const chave = d => d.base || d.id;
let itens; try { itens = JSON.parse(ls.get('dino.itens')) } catch {}
if (!Array.isArray(itens)) itens = Array.from({ length: Math.min(num('dino.colecao', 0), 48) }, (_, n) => `${chave(DINOS[n % 12])}:${Math.floor(n / 12)}`);
let ultimo = itens.at(-1);
// dinos raros: 8 desenhos especiais, bem difíceis de achar. Pelo menos RARO.antes ovos comuns entre um e outro; depois, uma chance em RARO.sorte por ovo; e no ovo RARO.certo ele vem com certeza
const RARO = { antes: 8, sorte: 12, certo: 25 };
const RAROS = [['rex3', 'T-REX DOURADO', 'T-Rex dourado'], ['trice3', 'TRICERÁTOPS ARCO-ÍRIS', 'Tricerátops arco-íris'], ['braquio3', 'BRAQUIOSSAURO GALÁXIA', 'Braquiossauro galáxia'], ['estego3', 'ESTEGOSSAURO DE CRISTAL', 'Estegossauro de cristal'], ['ptero3', 'PTERODÁCTILO DE FOGO', 'Pterodáctilo de fogo'], ['raptor3', 'VELOCIRAPTOR NEON', 'Velociraptor neon'], ['espino3', 'ESPINOSSAURO TROVÃO', 'Espinossauro trovão'], ['parassauro3', 'PARASSAUROLOFO DE DOCE', 'Parassaurolofo de doce']];
let raros; try { raros = JSON.parse(ls.get('dino.raros')) } catch {}
if (!Array.isArray(raros)) raros = [];
// uma vez só, a pedido dos pais: o raro que um adulto achou sem querer volta para o ovo e é o próximo a nascer
if (!ls.get('dino.devolveu')) { ls.set('dino.devolveu', '1'); if (raros.length) { ls.set('dino.reservado', raros.pop()); ls.set('dino.raros', JSON.stringify(raros)) } }
let espera = num('dino.espera', 0); // ovos comuns desde o último raro
const raro = k => { const [id, nome, fala] = RAROS.find(r => r[0] === k); return { nome, fala, raro: true, svg: `<img class="bicho" alt="" src="img/raro-${id}.webp">` } };
const nasceRaro = () => { // sorteia; se vier, já guarda
  const faltam = RAROS.map(r => r[0]).filter(k => !raros.includes(k)); if (!faltam.length) return false;
  const reservado = ls.get('dino.reservado'); ls.set('dino.reservado', null);
  espera++; const vem = faltam.includes(reservado) || espera >= RARO.certo || (espera > RARO.antes && Math.random() * RARO.sorte < 1);
  if (vem) { const k = faltam.includes(reservado) ? reservado : mix(faltam)[0]; raros.push(k); ultimo = 'raro:' + k; espera = 0; ls.set('dino.raros', JSON.stringify(raros)) }
  ls.set('dino.espera', espera); return vem;
};
const nasceNovo = () => { // primeiro as espécies que ele ainda não tem, depois as outras cores
  if (Dino.infinito) { ultimo = `${chave(mix(DINOS)[0])}:0`; return } // teste do adulto: não gasta os ovos da criança
  if (nasceRaro()) return;
  let k; for (let c = 0; c < 4 && !k; c++) k = DINOS.map(d => `${chave(d)}:${c}`).find(x => !itens.includes(x));
  if (k) itens.push(k); ultimo = k || itens[Math.floor(Math.random() * itens.length)];
  ls.set('dino.itens', JSON.stringify(itens)); ls.set('dino.colecao', itens.length);
};
const nasc = k => { const [e, c] = k.split(':'); if (e === 'raro') return raro(c); const d = DINOS.find(d => chave(d) === e) || DINOS[0]; return { nome: d.nome, fala: d.fala, svg: only(d, +c ? `filter:hue-rotate(${c * 80}deg)` : '') } };

/* ---------- menus ---------- */
const tiles = t => [...t].map(c => `<i class="letra" style="font-style:normal">${c}</i>`).join('');
document.querySelector('[data-go=quadros] span').innerHTML = only(DINOS[2]);
document.querySelector('[data-go=palavras] span').innerHTML = `<div class="mini">${PICS.ovo}<div>${tiles('OVO')}</div></div>`;
document.querySelector('[data-modo=ler] span').innerHTML = `<div class="mini"><div>${tiles('SOL')}</div>${PICS.sol}</div>`;
document.querySelector('[data-modo=montar] span').innerHTML = `<div class="mini">${PICS.bola}<div>${tiles('B')}<i class="letra" style="background:#fff8;border-style:dashed;box-shadow:none"></i>${tiles('LA')}</div></div>`;
const menu = () => {
  $('#niveis').innerHTML = [1, 2, 3].map(n => `<button data-n="${n}" aria-pressed="${n === nivel}" aria-label="Nível ${n}">${n}</button>`).join('');
};
const colecao = () => {
  const total = itens.length;
  $('#raros').innerHTML = RAROS.map(([k]) => raros.includes(k) ? `<button class="tem" data-raro="${k}" aria-label="${raro(k).fala}">${raro(k).svg}</button>` : `<div>${raro(k).svg}<b>?</b></div>`).join('');
  $('#quantos').textContent = `${total} de ${COLLECT}`; $('#ovinhos b').textContent = total + raros.length || '';
  $('#colecao').innerHTML = Array.from({ length: Math.max(total, COLLECT) }, (_, i) => i < total ? `<button class="tem" data-i="${i}" aria-label="${nasc(itens[i]).fala}">${nasc(itens[i]).svg}</button>` : `<div>${PICS.ovo.replace('<svg ', '<svg style="opacity:.35" ')}</div>`).join('');
};
// todos os lugares de uma vez, do maior tamanho que couber sem rolar a tela
const cabeColecao = () => {
  const c = $('#colecao'), m = $('#ovos'), W = c.clientWidth, n = c.children.length; if (!W) return;
  const H = m.clientHeight - (c.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop) - parseFloat(getComputedStyle(m).paddingBottom), g = 7;
  let k = 4; for (; k < n; k++) { const w = (W - g * (k - 1)) / k; if ((w * .75 + g) * Math.ceil(n / k) <= H || (W - g * k) / (k + 1) < 46) break }
  c.style.setProperty('--k', k);
};
new ResizeObserver(cabeColecao).observe($('#colecao')); window.addEventListener('resize', cabeColecao);
const abre = v => { vez++; tiraLadrao(); chutes = 0; if (v === 'palavras') menu(); if (v === 'inicio' || v === 'ovos') colecao(); Dino.aoAbrir?.(v); ls.set('dino.tela', v === 'inicio' || v === 'ovos' || v === 'quadros' ? null : v); go(v) };
$('#jogos').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; snd.tap(); speak(b.querySelector(':scope>b').textContent.toLowerCase()); b.dataset.go === 'memoria' ? Dino.memoria() : b.dataset.go === 'ingles' ? Dino.ingles() : abre(b.dataset.go) });
$('#ovinhos i').innerHTML = PICS.ovo; $('#ovinhos').addEventListener('click', () => { snd.tap(); speak('meus ovos'); abre('ovos') });
document.querySelectorAll('.volta').forEach(b => b.addEventListener('click', () => { snd.tap(); abre('inicio') }));
$('#niveis').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; nivel = +b.dataset.n; sobe = 0; ls.set('dino.nivel', nivel); ls.set('dino.sobe', 0); snd.tap(); menu() });
$('#colecao').addEventListener('click', e => { const b = e.target.closest('.tem'); if (b) { snd.boing(); speak(nasc(itens[+b.dataset.i]).fala) } });
$('#raros').addEventListener('click', e => { const b = e.target.closest('.tem'); if (b) { snd.boing(); speak(raro(b.dataset.raro).fala) } else if (e.target.closest('#raros>div')) { snd.tap(); speak('Dino raro! Continue jogando para achar.') } });
document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => { snd.tap(); joga(b.dataset.modo) }));
$('#sair').addEventListener('click', () => { snd.tap(); abre('palavras') });
$('#ouvir').addEventListener('click', () => { if (atual) speak(atual.t.toLowerCase()) });

/* ---------- moedinhas: ganha nos jogos, gasta com o Meu Dino ---------- */
const MOEDA = emSvg('moeda', 2, 2, 196, 196);
let moedas = Math.max(0, num('dino.moedas', 5)); // começa com 5 de presente
const ganha = n => { // Dino.infinito: teste do adulto, não mexe no que é da criança
  if (!Dino.infinito) { moedas += n; ls.set('dino.moedas', moedas) }
  setTimeout(() => { document.querySelector('.ganhou-moeda')?.remove(); const e = document.createElement('div'); e.className = 'ganhou-moeda'; e.innerHTML = `${MOEDA}<b>+${n}</b>`; document.body.append(e); snd.moeda(); setTimeout(() => e.remove(), 1500) }, 650);
};
const gasta = n => { if (Dino.infinito) return true; if (moedas < n) return false; moedas -= n; ls.set('dino.moedas', moedas); return true };

/* ---------- ovo que vai rachando ---------- */
const RACHAS = ['M88 72L109 98L131 76', 'M88 72L66 96L50 74L36 84', 'M131 76L149 96L162 86', 'M66 96L58 122L78 138L70 160', 'M109 98L122 122L106 142L120 166', 'M88 72L96 50L84 32M149 96L142 118L154 134']; // uma por acerto; no sétimo ele choca
const rachado = n => PICS.ovo.replace('</svg>', RACHAS.slice(0, n).map(d => `<path d="${d}" fill="none" stroke="#fdeec0" stroke-width="14" stroke-linecap="butt"/>`).join('') + RACHAS.slice(0, n).map(d => `<path d="${d}" fill="none" stroke-width="6"/>`).join('') + '</svg>');
const ovo = () => { for (const o of document.querySelectorAll('.ovo-topo')) o.innerHTML = rachado(racha) };

/* ---------- quem fica só chutando rápido quebra uma moedinha e, se continuar, chama o ladrão de ovos. Nunca quem erra pensando ---------- */
const RAPIDO = 1800, CHUTES = 2, AVISOS = 2; // erro em menos tempo que isto (ms) desde a pergunta ou o erro anterior é chute; quantos chutes quebram uma moedinha; quantas moedinhas antes do ladrão
const LADROES = [['raptor', 13, 28, 1], ['alossauro', 13, 32, 1], ['rex', 80, 37, -1]]; // quem, onde fica a boca (%), de que lado entra (1 = direita)
let chutes = 0, marco = 0, avisos = 0;
const comecou = () => { marco = performance.now() }; // a pergunta apareceu
const chutou = (limite = CHUTES) => { const t = performance.now(), rapido = t - marco < RAPIDO; marco = t; if (rapido) chutes++; return chutes >= limite };
const pensou = () => { if (performance.now() - marco >= RAPIDO) chutes = avisos = 0 }; // acertou de primeira e com calma: esquece os chutes
const castiga = volta => { if (++avisos > AVISOS) { avisos = 0; rouba(volta) } else parteMoeda(volta) };
const parteMoeda = volta => { // a moedinha racha, parte ao meio e cai; depois vem outra pergunta
  const eu = ++vez, n = document.createElement('div'), tinha = moedas > 0, espera = (f, ms) => setTimeout(() => { if (eu === vez) f() }, ms); chutes = 0; if (tinha) gasta(1);
  const metade = (l, c) => `<div class="metade ${l}" style="clip-path:polygon(${c})">${MOEDA}</div>`;
  n.className = 'ladrao quebrou'; n.innerHTML = `<div class="moedona">${metade('esq', '0 0,54% 0,43% 22%,57% 42%,42% 62%,55% 80%,47% 100%,0 100%')}${metade('dir', '54% 0,100% 0,100% 100%,47% 100%,55% 80%,42% 62%,57% 42%,43% 22%')}<svg class="racha" viewBox="0 0 100 100"><path d="M54 2L43 22L57 42L42 62L55 80L47 98" fill="none" stroke="#2b2230" stroke-width="4" stroke-linejoin="round" pathLength="1"/></svg></div><b>A MOEDINHA<br>QUEBROU!</b>`;
  document.body.append(n); const m = n.querySelector('.moedona');
  anda(m, [{ transform: 'translateY(-60vh) rotate(-200deg)' }, { transform: 'none', offset: .6 }, { transform: 'translateY(-34px)', offset: .8 }, { transform: 'none' }], 700); snd.boing();
  espera(() => { m.classList.add('rachou'); snd.toc(3); anda(m, [0, -1, 1, -1, 1, -.5, 0].map(k => ({ transform: `translateX(${k * 9}px) rotate(${k * 4}deg)` })), 500) }, 850);
  espera(() => {
    n.classList.add('pegou'); snd.crac(); speak('Ops! A moedinha quebrou. Olhe com calma, sem pressa!');
    for (const [q, s] of [['.esq', -1], ['.dir', 1]]) anda(n.querySelector(q), [{ transform: 'none' }, { transform: `translate(${s * 34}%,-16%) rotate(${s * 22}deg)`, offset: .3 }, { transform: `translate(${s * 62}%,75vh) rotate(${s * 80}deg)` }], 1500, { easing: 'ease-in', fill: 'forwards' });
    for (let i = 0; i < 12; i++) { const c = document.createElement('i'), a = Math.random() * 6.3, d = 90 + Math.random() * 130; m.append(c); anda(c, [{ transform: 'none' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 50}px)`, offset: .5 }, { transform: `translate(${Math.cos(a) * d * 1.4}px,${Math.sin(a) * d + 260}px) rotate(300deg)`, opacity: 0 }], 1000, { fill: 'forwards' }) }
  }, 1400);
  espera(() => { tiraLadrao(); volta() }, 4800);
};
const rouba = volta => {
  const eu = ++vez, acha = id => DINOS.find(d => d.id.startsWith(id)), [id, bx, by, s] = mix(LADROES)[0], d = acha(id), w = innerWidth, n = document.createElement('div');
  chutes = 0; racha = 0; ls.set('dino.racha', 0); // perde só as rachaduras deste ovo; a coleção não muda
  n.className = 'ladrao'; n.innerHTML = `<div class="boca"><div class="corre" style="transform-origin:0 100%"><div class="quem" style="left:0;top:0;transform:translate(-${bx}%,-${by}%)">${only(d)}</div></div></div><div class="presa">${PICS.ovo}</div><b>O ${d.nome}<br>LEVOU O OVO!</b>`;
  document.body.append(n); document.querySelectorAll('.ovo-topo').forEach(o => o.style.visibility = 'hidden');
  const boca = n.querySelector('.boca'), presa = n.querySelector('.presa'), espera = (f, ms) => setTimeout(() => { if (eu === vez) f() }, ms), fora = s * (w * .5 + 700);
  anda(presa, [{ transform: `translate(-50%,-50%) translateY(-${innerHeight * .4}px) scale(.5)` }, { transform: 'translate(-50%,-50%)', offset: .6 }, { transform: 'translate(-50%,-50%) translateY(-30px)', offset: .8 }, { transform: 'translate(-50%,-50%)' }], 650); snd.boing();
  anda(boca, [{ transform: `translateX(${fora}px)` }, { transform: `translateX(${fora}px)`, offset: .3 }, { transform: 'none' }], 1500);
  espera(() => { boca.append(presa); n.classList.add('pegou'); snd.crac(); speak(`Ei! O ${d.fala} levou o ovo! Olhe com calma para ganhar outro.`) }, 1500);
  espera(() => { boca.style.transform = `translateX(${fora}px) scaleX(-1)`; anda(boca, [{ transform: 'scaleX(-1)' }, { transform: `translateX(${fora}px) scaleX(-1)` }], 1000, { easing: 'ease-in' }); snd.undo() }, 2100);
  espera(() => { tiraLadrao(); volta(); for (const o of document.querySelectorAll('.ovo-topo')) anda(o, [{ transform: 'translateY(-110px)' }, { transform: 'none', offset: .6 }, { transform: 'translateY(-14px)', offset: .8 }, { transform: 'none' }], 700) }, 5600);
};
const tiraLadrao = () => { document.querySelectorAll('.ladrao').forEach(n => n.remove()); document.querySelectorAll('.ovo-topo').forEach(o => o.style.visibility = '') };

/* ---------- rodada ---------- */
const joga = m => { modo = m; abre('jogo'); ls.set('dino.tela', m); $('#nasceu').hidden = true; proxima() };
const proxima = () => {
  const pool = WORDS.filter(w => w.n <= nivel && !recentes.includes(w.t)), novas = pool.filter(w => w.n === nivel);
  const fonte = novas.length && Math.random() < .75 ? novas : pool;
  atual = fonte[Math.floor(Math.random() * fonte.length)];
  recentes = [...recentes, atual.t].slice(-20); erros = 0; livre = true; vez++; ovo(); comecou();
  (modo === 'ler' ? ler : montar)();
};
const quebra = () => { // racha mais um pouco o ovo; diz se ele chocou. Salva antes da festa
  const choca = racha + 1 >= STEPS; racha = (racha + 1) % STEPS; if (choca) nasceNovo();
  ls.set('dino.racha', racha); if (!choca) ovo(); ganha(1);
  for (const o of document.querySelectorAll('.ovo-topo')) { o.classList.remove('treme'); void o.offsetWidth; o.classList.add('treme') }
  return choca;
};
const acertou = () => {
  if (!erros) pensou(); livre = false; const minha = vez, palavra = atual.t.toLowerCase();
  if (erros === 0 && nivel < 3 && ++sobe >= UP) { nivel++; sobe = 0; ls.set('dino.nivel', nivel) }
  ls.set('dino.sobe', sobe);
  const choca = quebra();
  snd.yay(); setTimeout(() => { if (minha === vez) speak(palavra) }, 350);
  setTimeout(() => { if (minha !== vez) return; choca ? nasceu(proxima) : proxima() }, 2000);
};
let depois = null, especial = null; // especial: quem nasce, quando não é da coleção (Meu Dino)
/* o ovo gigante: ele bate com o martelinho até abrir */
const GOLPES = 5, FENDAS = ['M88 72L109 98L131 76', 'M88 72L66 96L50 74L36 84M131 76L149 96L162 86', 'M66 96L58 122L78 138L70 160M88 72L96 50L84 32', 'M109 98L122 122L106 142L120 166M96 50L116 40M58 122L38 130M122 122L146 130'];
const MARTELO = emSvg('martelo', 14, 0, 185, 200);
let golpes = 0, bateuEm = 0;
const cascao = n => { // o ovo com n golpes
  const ovo = PICS.ovo.replace('</svg>', FENDAS.slice(0, n).map(d => `<path d="${d}" fill="none" stroke="#fdeec0" stroke-width="13" stroke-linecap="butt"/>`).join('') + FENDAS.slice(0, n).map(d => `<path d="${d}" fill="none" stroke-width="5"/>`).join('') + '</svg>');
  $('#ovao .cima').innerHTML = $('#ovao .baixo').innerHTML = ovo;
};
const anda = (n, quadros, ms, o = {}) => n.animate?.(quadros, { duration: ms, easing: 'ease-out', ...o });
$('#nasceu').addEventListener('pointerdown', e => { // vale tocar em qualquer lugar da tela: ainda falta mira
  const tela = $('#nasceu'), agora = performance.now(); if (!tela.classList.contains('fechado') || agora - bateuEm < 130) return;
  bateuEm = agora; const o = $('#ovao'), r = o.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
  if (Math.hypot(x - 50, y - 52) > 42) { x = 50; y = 45 }
  golpes++; const m = $('#martelo'); m.classList.remove('espera'); m.style.left = x - 12 + '%'; m.style.top = y - 12 + '%'; // a cabeça do martelo cai no lugar do toque
  anda(m, [{ transform: 'rotate(48deg)' }, { transform: 'rotate(-6deg)', offset: .35 }, { transform: 'rotate(26deg)' }], 230); m.style.transform = 'rotate(26deg)';
  const f = 4 + golpes * 2; for (const n of o.querySelectorAll('.metade')) anda(n, [0, -1, 1, -.7, .7, -.3, 0].map(k => ({ transform: `translateX(${k * f}px) rotate(${k * f / 3}deg)` })), 320);
  for (let i = 0; i < 6; i++) { const c = document.createElement('i'), a = Math.random() * 6.3, d = 60 + Math.random() * 90; c.className = 'casquinha'; c.style.left = x - 3 + '%'; c.style.top = y - 3 + '%'; o.append(c); anda(c, [{ transform: 'none' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 40}px) rotate(200deg)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(a) * d * 1.5}px,${Math.sin(a) * d + 170}px) rotate(420deg) scale(.5)`, opacity: 0 }], 700); setTimeout(() => c.remove(), 680) }
  try { navigator.vibrate?.(35) } catch {}
  snd.toc(golpes); if (golpes < GOLPES) cascao(golpes); else choca();
});
const choca = () => { // as duas metades voam e o dinossauro aparece
  const t = $('#nasceu'), n = especial || nasc(ultimo); snd.crac(); $('#martelo').remove(); t.classList.replace('fechado', 'abrindo'); festeja(n);
  anda($('#ovao .cima'), [{ transform: 'none' }, { transform: 'translateY(-75%) rotate(-28deg)', opacity: 1, offset: .7 }, { transform: 'translateY(-95%) rotate(-40deg)', opacity: 0 }], 750, { fill: 'forwards' });
  anda($('#ovao .baixo'), [{ transform: 'none' }, { transform: 'translateY(70%) rotate(8deg)', opacity: 1, offset: .7 }, { transform: 'translateY(90%) rotate(12deg)', opacity: 0 }], 750, { fill: 'forwards' });
  setTimeout(() => t.classList.remove('abrindo'), 1700); // só então aparece a seta: quem está martelando rápido não pula a festa
};
const nasceu = (f, quem = null) => {
  depois = f; especial = quem; golpes = 0; const t = $('#nasceu'); t.classList.remove('abrindo'); t.classList.add('fechado'); const ouro = !!(quem || nasc(ultimo)).raro; t.classList.toggle('raro', ouro);
  $('#ovao').innerHTML = `<div class="metade baixo"></div><div class="metade cima"></div><div id="martelo" class="espera">${MARTELO}</div>`; cascao(0);
  $('#brilho').innerHTML = ''; t.hidden = false; snd.boing(); speak(ouro ? 'Uau! Um ovo dourado! Bata no ovo!' : 'Bata no ovo!');
};
const festeja = n => {
  const cores = ['#ffd23f', '#6cc24a', '#5bb8e8', '#fff', '#a484e0'];
  $('#bebe').innerHTML = n.svg; $('#nome').textContent = n.nome;
  $('#brilho').innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cores[i % 5]};animation-delay:${Math.random() * 1.2}s"></i>`).join('');
  snd.yay(); speak((n.raro ? 'Uau! Um dino raro! ' : 'Nasceu! ') + n.fala);
};
$('#segue').addEventListener('click', () => { snd.tap(); $('#nasceu').hidden = true; depois?.() });
Object.assign(Dino, { MOEDA, ganha, gasta, moedas: () => Dino.infinito ? Infinity : moedas, comecou, chutou, pensou, castiga, abre, mix, twin, ovo, quebra, nasceu: (f, quem) => nasceu(f, quem), mostraRaro: () => nasceu(null, raro(mix(RAROS)[0][0])), nivel: () => nivel, ganhou: f => { nasceNovo(); return () => nasceu(f) } }); // salva já; a festa vem depois
const errou = () => { erros++; snd.undo(); if (chutou(modo === 'montar' ? 3 : CHUTES)) { livre = false; castiga(proxima); return } if (erros === 2) speak(atual.t.toLowerCase()) }; // na segunda, a voz ajuda

/* ---------- ler: palavra -> figura ---------- */
const ler = () => {
  const outras = mix(WORDS.filter(w => w.n <= nivel && w !== atual && !twin(w.k, atual.k)));
  if (nivel > 1) outras.sort((a, b) => (b.t[0] === atual.t[0]) - (a.t[0] === atual.t[0])); // começa igual: precisa ler até o fim
  const ops = [atual]; for (const w of outras) if (ops.length < (nivel > 2 ? 4 : 3) && !ops.some(o => twin(o.k, w.k))) ops.push(w);
  $('#cena-jogo').innerHTML = `<div class="palavra" style="--n:${atual.t.length}">${atual.t}</div><div class="figs">${mix(ops).map(w => `<button data-w="${w.t}" aria-label="Figura">${PICS[w.k]}</button>`).join('')}</div>`;
};
$('#cena-jogo').addEventListener('click', e => {
  const b = e.target.closest('[data-w]'); if (!b || !livre || b.classList.contains('nao')) return;
  if (b.dataset.w === atual.t) { b.classList.add('sim'); acertou() } else { b.classList.add('nao'); errou() }
});

/* ---------- montar: arrastar (ou tocar) as letras ---------- */
let pega = null;
const montar = () => {
  const certas = [...atual.t]; // só as letras da palavra: sobrar letra confunde
  let mist; do mist = mix(certas); while (mist.join('') === atual.t);
  $('#cena-jogo').innerHTML = `<div class="foto">${PICS[atual.k]}</div><div class="casas" style="--n:${certas.length}">${certas.map(c => `<i data-c="${c}">${c}</i>`).join('')}</div><div class="letras" style="--n:${mist.length}">${mist.map(c => `<button class="letra" data-l="${c}">${c}</button>`).join('')}</div>`;
  pega = null; const minha = vez; setTimeout(() => { if (minha === vez && !$('#jogo').hidden) speak(atual.t.toLowerCase()) }, 300);
};
const encaixa = (b, casa) => {
  if (casa && casa.dataset.c === b.dataset.l) {
    casa.classList.remove('dica'); casa.classList.add('ok'); b.classList.add('usada'); b.disabled = true; snd.pop();
    if (!$('.casas i:not(.ok)')) { $('.foto').classList.add('sim'); acertou() }
  } else if (casa) {
    errou(); b.classList.remove('treme'); b.animate?.([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], 350);
    if (erros >= 2) document.querySelectorAll('.casas i:not(.ok)').forEach(i => i.classList.add('dica')); // mostra as letras bem clarinhas
  }
};
$('#cena-jogo').addEventListener('pointerdown', e => {
  const b = e.target.closest('.letra'); if (!b || !livre || pega || palm(e) || b.classList.contains('usada')) return;
  try { b.setPointerCapture(e.pointerId) } catch {}
  pega = { b, id: e.pointerId, x: e.clientX, y: e.clientY, longe: false }; b.classList.add('pega');
  b.getAnimations?.().forEach(a => a.cancel()); // se ainda estava tremendo, a letra passa a seguir o dedo
});
window.addEventListener('pointermove', e => {
  if (!pega || e.pointerId !== pega.id) return;
  const x = e.clientX - pega.x, y = e.clientY - pega.y; if (Math.hypot(x, y) > 10) pega.longe = true;
  if (pega.longe) pega.b.style.transform = `translate(${x}px,${y}px) scale(1.1)`;
});
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, e => {
  if (!pega || e.pointerId !== pega.id) return;
  const { b, longe } = pega; pega = null; b.classList.remove('pega');
  const r = b.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2; b.style.transform = '';
  if (t === 'pointercancel' || !livre) return;
  const vagas = [...document.querySelectorAll('.casas i:not(.ok)')]; let casa = vagas[0]; // só tocou: vai para o próximo espaço
  if (longe) { const perto = vagas.map(v => { const q = v.getBoundingClientRect(); return [Math.hypot(q.x + q.width / 2 - cx, q.y + q.height / 2 - cy), v] }).sort((a, b) => a[0] - b[0])[0]; casa = perto && perto[0] < r.width * .95 ? perto[1] : null }
  encaixa(b, casa);
});
$('#jogo').addEventListener('touchmove', e => { if (!e.target.closest('button') || e.target.closest('.letras')) e.preventDefault() }, { passive: false });

/* ---------- reabrir onde estava ---------- */
const comeca = Dino.start;
Dino.start = async () => { colecao(); await comeca(); if (document.body.dataset.view === 'pintar') return; const t = ls.get('dino.tela'); if (t === 'ler' || t === 'montar') joga(t); else if (t === 'palavras') abre('palavras') };
}
