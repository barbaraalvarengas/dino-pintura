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
const SETA = l => `<svg class="seta" viewBox="0 0 20 20"><path d="${l < 0 ? 'M15 3V17L4 10Z' : 'M5 3V17L16 10Z'}" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`; // desenhada: o iPad troca o caractere da setinha por um emoji azul
const figura = n => `<img alt="" draggable="false" src="img/loja-${n}.webp">`, ESPONJA = figura('esponja'), CHUVEIRO = figura('chuveiro'), BOLA = figura('bola'), LUA = figura('lua'), ESTRELINHA = figura('brilho'), TENDA = figura('lojinha'), CASINHA = figura('casa'), CORACAO = figura('coracao');
const COMIDAS = { carne: ['carne', figura('carne')], peixe: ['peixe', figura('peixe')], folha: ['folhas', figura('folhas')], fruta: ['fruta', figura('maca')] };
// cada cuidado: nome, figura, cor do medidor, em quantas horas o medidor esvazia, o que ele diz
const CUIDA = {
  fome: ['COMIDA', COMIDAS.carne[1], '#ff8a2b', 9, 'está com fome!'], banho: ['BANHO', ESPONJA, '#4aaee8', 22, 'quer tomar banho!'],
  sono: ['DORMIR', LUA, '#8d5fd3', 16, 'está com sono!'], alegria: ['BRINCAR', BOLA, '#58b947', 11, 'quer brincar!'],
};
const QUER = .5, CRESCE = 24, NAMAO = 40; // abaixo disto ele pede; cuidados até ficar grande; segundos para dormir tudo
const Nome = () => m.nome[0] + m.nome.slice(1).toLowerCase(), anda = (n, q, ms, o = {}) => n.animate?.(q, { duration: ms, easing: 'ease-out', ...o });
const TURMA = 3; let outros = [], retratos = {}; // até 3 dinos: m é o que está na tela, outros esperam descansando (dino.outros); cada um tem a sua pintura (obra) e a sua roupa (usa)
let m = null; const leBicho = () => { m = null; try { m = JSON.parse(ls.get('dino.bicho')) } catch {} if (!m || !TIPOS[m.dino]) m = null; try { outros = JSON.parse(ls.get('dino.outros')) || [] } catch { outros = [] } outros = outros.filter(o => TIPOS[o?.dino]) }; leBicho(); // { dino, nome, xp, fome, banho, sono, alegria (0 a 1), t, dorme }
const I = LOJA.ITENS, DOENTE = 2.5; // doces seguidos (menos o que o tempo já apagou) que dão dor de barriga
let L = null; const leLoja = () => { L = null; try { L = JSON.parse(ls.get('dino.loja')) } catch {} L = { cenario: LOJA.LAR, tem: [], usa: {}, quintal: {}, despensa: {}, ...L } }; leLoja(); // { tem: [], usa: { cabeca, olho, pescoco }, quintal: { id: [x, y] }, despensa: { id: quantos } }
const tenho = i => i.usa ? !!m?.roupa?.includes(i.id) : L.tem.includes(i.id); // acessório é de cada dino (m.roupa), para comprar de novo; brinquedo, passeio e quintal são da turma (L.tem)
const separaRoupa = () => { // compras antigas, quando os acessórios eram de todos: ficam com quem está usando; os que ninguém usa, com o dino da tela
  const velhos = L.tem.filter(k => I[k]?.usa); if (!m || !velhos.length) return;
  for (const k of velhos) { const veste = [[m, L.usa], ...outros.map(o => [o, o.usa || {}])].filter(([, u]) => u[I[k].usa] === k).map(([o]) => o); for (const o of veste.length ? veste : [m]) o.roupa = [...new Set([...(o.roupa || []), k])] }
  L.tem = L.tem.filter(k => !velhos.includes(k)); ls.set('dino.outros', JSON.stringify(outros)); ls.set('dino.bicho', JSON.stringify(m)); ls.set('dino.loja', JSON.stringify(L));
}; separaRoupa();
const guardaL = () => Dino.infinito || ls.set('dino.loja', JSON.stringify(L)), naDespensa = () => Object.keys(L.despensa).filter(k => L.despensa[k] > 0 && I[k]?.aba === 'comida');
let leva = null, foto = null, modo = null, mao = null, vez = 0, pele = '#fff', dentro = [], espuma = null, enxagua = false, seca = false, banhoAntes = 1, escovou = 0, escovaEm = null, pediu = null, pediuEm = 0, salvo = 0, ocupado = false, carinho = null;
const obraDe = o => o.obra || 'bicho', guardaOutros = () => Dino.infinito || ls.set('dino.outros', JSON.stringify(outros));
const corpo = $('#b-corpo'), guarda = () => { salvo = performance.now(); if (m && !Dino.infinito) ls.set('dino.bicho', JSON.stringify(m)) };
const passaTempo = () => { // também conta o tempo com o jogo fechado, mas nunca abaixo de zero
  const agora = Date.now(), h = Math.max(0, agora - m.t) / 36e5; m.t = agora;
  if (m.dorme) m.sono = Math.min(1, m.sono + h * 3600 / NAMAO);
  m.doce = Math.max(0, (m.doce || 0) - h / 3);
  for (const k in CUIDA) if (!(m.dorme && k === 'sono')) m[k] = Math.max(0, m[k] - h / CUIDA[k][3]);
};

/* ---------- figura na tela inicial ---------- */
const cartaz = () => { const s = $('[data-go=bicho] span'); s.innerHTML = foto ? `<img class="bicho" alt="" src="${foto.img}">` : only(ELES[0], 'filter:hue-rotate(200deg)') };

/* ---------- 1: escolher   2: pintar   3: o ovo racha e o bebê nasce   4: nome ---------- */
const escolhe = () => { // com m, é um amigo novo
  $('#b-nome').textContent = m ? 'Mais um dino!' : 'Escolha seu dino!'; $('#b-pinta').hidden = true; $('#b-moedas').hidden = true;
  corpo.innerHTML = `${m ? `<button class="b-ok b-desiste" data-volta="1">${SETA(-1)}VOLTAR</button>` : ''}<div class="b-escolha">${ELES.map(d => `<button data-novo="${d.id}">${only(d)}${d.nome}</button>`).join('')}</div>`; speak(m ? 'Escolha mais um dinossauro!' : 'Escolha o seu dinossauro!');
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
const pintar = async () => { const r = await Dino.obra(obraDe(m)); await Dino.pinta(r && r.dino === m.dino ? r : { id: obraDe(m), dino: m.dino, bicho: true }); if (!r) speak('Pinte o seu dinossauro!') };

/* ---------- a casinha ---------- */
/* roupa: cada peça vai no lugar certo do corpo, também no provador da loja */
const medalha = () => {
  const a = foto.w / foto.h, [ax, ay, bx, by, cx, cy, r] = LOJA.MEDALHA[m.dino], R = r * a * 1.25, X = cx * a, topo = cy - R * 1.15, f = n => n.toFixed(2);
  const fita = (x, y) => { x *= a; const d = Math.hypot(X - x, topo - y), ux = (X - x) / d, uy = (topo - y) / d, l = (de, w, c) => `<path d="M${f(x + ux * de)} ${f(y + uy * de)}L${f(X)} ${f(topo)}" stroke="${c}" stroke-width="${f(w)}"/>`; return l(R * .36, R * .92, '#111') + l(R * .36, R * .6, '#ff3b30') + l(R * .36, R * .22, '#1e90ff') };
  const estrela = Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? .27 : .6, t = Math.PI * (i / 5 - .5); return `${f(X + R * q * Math.cos(t))} ${f(cy + R * q * Math.sin(t))}` }).join(' ');
  return `<div class="roupa p-pescoco" style="inset:0"><svg viewBox="0 0 ${f(100 * a)} 100" style="width:100%;height:100%;overflow:visible" fill="none" stroke-linejoin="round" stroke-linecap="round">${fita(ax, ay)}${fita(bx, by)}<g stroke="#111" stroke-width="${f(R * .19)}"><rect x="${f(X - R * .4)}" y="${f(topo - R * .22)}" width="${f(R * .8)}" height="${f(R * .5)}" rx="${f(R * .18)}" fill="#ffd400"/><circle cx="${f(X)}" cy="${f(cy)}" r="${f(R)}" fill="#ffe000"/><polygon points="${estrela}" fill="#fff27a" stroke-width="${f(R * .1)}"/></g></svg></div>`;
};
// óculos: o dino está de lado, então aparece uma lente, no olho, e a haste até atrás da cabeça
const oculos = p => {
  const a = foto.w / foto.h, T = TIPOS[m.dino], d = T.boca[0] > T.olho[0] ? 1 : -1, [x, y] = T.olho, R = T.r * a, f = n => n.toFixed(2), D = `M${f((x - d * T.r * 1.25) * a)} ${f(y)}L${f(LOJA.HASTE[m.dino] * a)} ${f(y - R * .15)}`;
  return `<div class="roupa p-olho" style="inset:0"><svg viewBox="0 0 ${f(100 * a)} 100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" fill="none" stroke-linecap="round"><path d="${D}" stroke="#111" stroke-width="${f(R * .62)}"/><path d="${D}" stroke="${p.cor}" stroke-width="${f(R * .28)}"/></svg><div style="position:absolute;left:${x}%;top:${y}%;width:${T.r * 5.4}%;transform:translate(${d > 0 ? -25 : -75}%,-50%);clip-path:inset(0 ${d > 0 ? '53% 0 0' : '0 0 53%'})">${p.fig}</div></div>`;
};
// cachecol: enrolado no pescoço, nos mesmos pontos da fita da medalha
const cachecol = () => {
  const a = foto.w / foto.h, [ax, ay, bx, by, , , r] = LOJA.MEDALHA[m.dino], f = n => n.toFixed(2), p = [ax * a, ay], q = [bx * a, by], d = Math.hypot(p[0] - q[0], p[1] - q[1]), e = Math.max(r * a * 1.9, d * .32), c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + d * .34 + e * .3], k = [(p[0] + 2 * c[0] + q[0]) / 4, (p[1] + 2 * c[1] + q[1]) / 4], s = p[0] < q[0] ? 1 : -1, n = [k[0] + s * e * .25, k[1]], fim = [n[0] + s * e * .3, n[1] + e * 1.75];
  const faixa = (D, L) => [['#111', L * 1.2], ['#ffe000', L], ['#1e90ff', L]].map(([cor, l], i) => `<path d="${D}" stroke="${cor}" stroke-width="${f(l)}"${i === 2 ? ` stroke-dasharray="${f(L * .5)} ${f(L * .5)}" stroke-dashoffset="${f(L * .25)}"` : ''}/>`).join('');
  const franja = [-.36, -.12, .12, .36].map(t => `<path d="M${f(fim[0] + t * e * .85)} ${f(fim[1])}v${f(e * .3)}" stroke="#111" stroke-width="${f(e * .3)}" stroke-linecap="round"/><path d="M${f(fim[0] + t * e * .85)} ${f(fim[1] - e * .1)}v${f(e * .4)}" stroke="#ffe000" stroke-width="${f(e * .15)}" stroke-linecap="round"/>`).join('');
  return `<div class="roupa p-pescoco" style="inset:0"><svg viewBox="0 0 ${f(100 * a)} 100" style="width:100%;height:100%;overflow:visible" fill="none">${franja}${faixa(`M${f(n[0])} ${f(n[1])}L${f(fim[0])} ${f(fim[1])}`, e * .8)}<path d="M${f(p[0])} ${f(p[1])}Q${f(c[0])} ${f(c[1])} ${f(q[0])} ${f(q[1])}" stroke="#111" stroke-width="${f(e * 1.2)}" stroke-linecap="round"/><path d="M${f(p[0])} ${f(p[1])}Q${f(c[0])} ${f(c[1])} ${f(q[0])} ${f(q[1])}" stroke="#ffe000" stroke-width="${f(e)}" stroke-linecap="round"/><path d="M${f(p[0])} ${f(p[1])}Q${f(c[0])} ${f(c[1])} ${f(q[0])} ${f(q[1])}" stroke="#1e90ff" stroke-width="${f(e)}" stroke-dasharray="${f(e * .5)} ${f(e * .5)}" stroke-dashoffset="${f(e * .25)}"/></svg></div>`;
};
const veste = u => ['pescoco', 'olho', 'cabeca'].map(k => {
  const p = I[u[k]]; if (!p) return ''; let x, y, w, g = 0, ax = .5, ay = .5, e = p.escala || 1;
  if (p.id === 'medalha') return medalha(); if (p.id === 'cachecol') return cachecol(); if (k === 'olho') return oculos(p);
  if (p.id === 'astronauta') { [x, y, w] = LOJA.CAPACETE[m.dino]; ay = .51; e = 1 } else if (k === 'cabeca') { [x, y, w, g] = LOJA.TOPO[m.dino]; ay = p.base || .82 }
  else { [x, y, w, g] = LOJA.PESCOCO[m.dino]; ay = p.meio }
  return `<div class="roupa p-${k}" style="left:${x}%;top:${y}%;width:${w * e}%;transform-origin:${ax * 100}% ${ay * 100}%;transform:translate(${-ax * 100}%,${-ay * 100}%) rotate(${g}deg)">${p.fig}</div>`;
}).join('');
const sobra = u => { const p = I[u.cabeca], a = foto.w / foto.h; if (!p) return 0; const [x, y, w] = p.id === 'astronauta' ? LOJA.CAPACETE[m.dino] : LOJA.TOPO[m.dino]; return Math.max(0, w / 100 * (p.id === 'astronauta' ? 1 : p.escala || 1) * a * p.r * (p.id === 'astronauta' ? .51 : p.base || .82) - y / 100) }; // quanto o chapéu passa do alto do desenho
const cofre = () => { $('#b-moedas').innerHTML = `${Dino.MOEDA}<b>${Dino.infinito ? '∞' : Dino.moedas()}</b>`; $('#b-moedas').hidden = false };
const semMoeda = () => { $('.b-tray').innerHTML = `<button class="b-ok" data-ir="1">${Dino.MOEDA} GANHAR MOEDINHAS</button>`; speak('Acabaram as moedinhas! Vamos jogar para ganhar mais?') };
const medidores = () => { for (const k in CUIDA) $(`#cuidados [data-c=${k}] i`)?.style.setProperty('--v', m[k].toFixed(3)) };
const tamanho = () => { // cresce com os cuidados
  const q = $('#quintal'), p = $('#pet'); if (!q || !foto) return; const g = .62 + .38 * Math.min(1, m.xp / CRESCE), a = foto.w / foto.h, W = q.clientWidth, H = q.clientHeight; let w = Math.min(W * (q.querySelector('.movel') ? .5 : .74), Math.min(H * .66, H * .7 / (1 + sobra(L.usa))) * a) * g, x = W / 2, b = H * .21;
  for (const n of q.querySelectorAll('.movel')) { const i = I[n.dataset.m], [u, v] = L.quintal[i.id], h = Math.min(H * i.alto, W * .3 * i.r); n.style.cssText = `width:${h / i.r}px;height:${h}px;left:${u * W}px;top:${v * H}px;z-index:${v > .8 ? 1 : 'auto'}` }
  const cama = m.dorme && q.querySelector('[data-m=caminha]'); if (cama) { const [u, v] = L.quintal.caminha; w = Math.min(cama.offsetWidth * 1.02, cama.offsetHeight * .85 * a); x = u * W; b = H - v * H + cama.offsetHeight * .3 } // dorme na caminha
  const F = quadro(); for (const n of q.querySelectorAll('.toque')) { const [c, d, e, f] = K[L.cenario].toque[n.dataset.toque]; n.style.cssText = `left:${F.x + c * F.w}px;top:${F.y + d * F.h}px;width:${(e - c) * F.w}px;height:${(f - d) * F.h}px` }
  const leito = m.dorme && K[L.cenario]?.cama; if (leito) { w = Math.min(leito[2] * F.w, .34 * F.h * a); x = Math.max(w / 2 + 4, F.x + leito[0] * F.w); b = H - F.y - leito[1] * F.h } // dorme na cama do quarto
  p.classList.toggle('na-cama', !!(cama || leito)); p.style.left = x + 'px'; p.style.bottom = b + 'px'; p.style.width = w + 'px'; p.style.height = w / a + 'px';
};
new ResizeObserver(() => { tamanho(); manequim() }).observe(corpo);
const K = LOJA.COMODOS, emCasa = () => L.cenario in K; // o resto é passeio
if (!K[L.cenario] && !I[L.cenario]) L.cenario = LOJA.LAR;
const quadro = () => { const q = $('#quintal'), W = q.clientWidth, H = q.clientHeight, e = Math.max(W / 1448, H / 1086), [x, y] = K[L.cenario]?.pos || [50, 72]; return { w: 1448 * e, h: 1086 * e, x: (W - 1448 * e) * x / 100, y: (H - 1086 * e) * y / 100 } }; // onde o desenho do fundo cai na tela
const muda = (k, lado = 0) => { vez++; L.cenario = k; guardaL(); casa(); if (lado) anda($('#quintal'), [{ transform: `translateX(${lado * 90}px)`, opacity: .2 }, { transform: 'none', opacity: 1 }], 260) };
const setinha = lado => { // passa para o cômodo do lado
  if (ocupado) return; if (m.dorme) { snd.undo(); speak(`Shhh! ${Nome()} está dormindo.`); return } const o = Object.keys(K), k = o[(o.indexOf(L.cenario) + lado + o.length) % o.length]; snd.tap(); muda(k, lado); pediuEm = performance.now(); speak(K[k].nome.toLowerCase());
};
const mexe = k => { // tocar nas coisas desenhadas no cômodo
  if (ocupado) return; const c = { geladeira: 'fome', chuveiro: 'banho', cama: 'sono', bau: 'alegria' }[k]; if (c) return escolheModo(c, true);
  if (m.dorme) { snd.undo(); speak(`Shhh! ${Nome()} está dormindo.`); return } if (modo) return; if (k === 'pia') return dentes(); if (k === 'armario') return abreArmario();
  const Q = quadro(), [a, b, c2, d] = K[L.cenario].toque[k], x = Q.x + (a + c2) / 2 * Q.w, y = Math.max(40, Q.y + (b + (d - b) * .45) * Q.h); $('.balao')?.remove(); pose('pula', 560);
  if (k === 'sofa') { snd.boing(); speak('Que sofá macio!'); voa(CORACAO, x, y) } else { [0, 160, 320].forEach(t => setTimeout(snd.agua, t)); for (let i = 0; i < 9; i++) { const g = document.createElement('div'); g.className = 'gota'; g.style.cssText = `left:${x + (i - 4) * 12}px;top:${y}px`; $('#quintal').append(g); anda(g, [{ transform: 'none' }, { transform: `translate(${(i - 4) * 6}px,-40px)`, offset: .45 }, { transform: `translate(${(i - 4) * 9}px,30px)`, opacity: 0 }], 750); setTimeout(() => g.remove(), 730) } speak('Xixi no vaso! Muito bem!') } depoisPede();
};
const moveis = () => L.cenario !== 'selva' ? '' : Object.keys(L.quintal).sort((a, b) => L.quintal[a][1] - L.quintal[b][1]).map(k => `<button class="movel" data-m="${k}" aria-label="${I[k].nome}">${I[k].fig}</button>`).join('');
const turma = () => `<div class="b-turma">${outros.map(o => `<button data-amigo="${obraDe(o)}" aria-label="${o.nome}">${retratos[obraDe(o)] ? `<img alt="" src="${retratos[obraDe(o)]}">` : only(DINOS.find(d => d.id === o.dino))}<b>${o.nome || '?'}</b></button>`).join('')}${outros.length < TURMA - 1 ? '<button data-mais="1" aria-label="Mais um dinossauro">+</button>' : ''}</div>`;
const troca = async k => { // quem chega vem do descanso: não passou fome enquanto esperava
  const i = outros.findIndex(o => obraDe(o) === k); if (i < 0 || ocupado || mao) return; const eu = ++vez, o = outros[i], agora = Date.now(); ocupado = true; snd.pop(); passaTempo();
  outros[i] = { ...m, usa: L.usa }; const { usa, ...novo } = o; m = novo; L.usa = usa || {}; if (m.dorme) { m.sono = Math.min(1, m.sono + Math.max(0, agora - m.t) / 1e3 / NAMAO); L.cenario = 'quarto' } m.t = agora; guardaOutros(); guarda(); guardaL();
  await leFoto(); if (eu !== vez) return; ocupado = false; if (!foto) return pintar(); if (!m.nome) return (m.nasceu ? nomeia : nasce)();
  casa(); pediuEm = performance.now(); anda($('#pet .corpo'), [{ transform: 'scale(.6)', opacity: .2 }, { transform: 'scale(1.06)', offset: .7 }, { transform: 'none' }], 420); speak(m.dorme ? `Shhh! ${Nome()} está dormindo.` : `Oi! Eu sou ${Nome()}!`);
};
const casa = () => {
  $('#b-nome').textContent = m.nome; $('#b-pinta').hidden = !!Dino.infinito; cofre(); modo = null; espuma = null; ocupado = false; pediu = null;
  corpo.innerHTML = `<div id="quintal" class="cena" style="background-image:${(K[L.cenario] || I[L.cenario]).fundo};background-position:${(K[L.cenario]?.pos || [50, 72]).join('% ')}%"><div id="toques">${Object.keys(K[L.cenario]?.toque || {}).map(t => `<button class="toque" data-toque="${t}" aria-label="${t}"></button>`).join('')}</div><div id="moveis">${moveis()}</div><div id="pet"><div class="corpo"><img alt="" src="${foto.img}"><div class="lama" style="-webkit-mask-image:url(${foto.img});mask-image:url(${foto.img})"></div>${veste(L.usa)}</div></div><div class="noite"></div>${turma()}<div class="b-tray"></div>${emCasa() ? `<div class="b-comodo"><button data-lado="-1" aria-label="Cômodo anterior">${SETA(-1)}</button><b>${K[L.cenario].nome}</b><button data-lado="1" aria-label="Próximo cômodo">${SETA(1)}</button></div>` : ''}${emCasa() ? /sala|selva/.test(L.cenario) && L.tem.some(i => I[i]?.aba === 'cenario') ? `<button class="b-ok b-passeio" data-loja="cenario">PASSEAR${SETA(1)}</button>` : '' : `<button class="b-ok b-passeio" data-lar="1">${CASINHA}CASA</button>`}</div>
    <div id="cuidados">${Object.entries(CUIDA).map(([k, [n, f, c]]) => `<button data-c="${k}" aria-pressed="false" style="--c:${c}">${f}<span>${n}</span><i></i></button>`).join('')}<button data-loja="comida" style="--c:#ff4f93">${TENDA}<span>LOJA</span></button></div>`;
  tamanho(); passaTempo(); medidores(); humor(); if (m.dorme) deita(); else setTimeout(() => { if (modo === null && !m.dorme) pede() }, 1500);
};
const humor = () => { const p = $('#pet'); if (!p) return; p.classList.toggle('doente', !!m.doente); if (!m.doente) $('.termometro')?.remove(); else if (!$('.termometro')) { const [x, y] = TIPOS[m.dino].boca, e = x < 50; p.querySelector('.corpo').insertAdjacentHTML('beforeend', `<div class="termometro" style="left:${x}%;top:${y}%;transform:translate(${e ? -85 : -15}%,-50%)${e ? '' : ' scaleX(-1)'}">${TERMOMETRO}</div>`) } p.classList.toggle('triste', !m.dorme && Math.min(m.fome, m.banho, m.sono, m.alegria) < .12); $('.lama').style.opacity = m.banho < .55 ? Math.min(1, .45 + (.55 - m.banho) * 1.4) : 0 };
const pose = (c, ms) => { const p = $('#pet'); if (!p) return; p.classList.remove('come', 'nao', 'pula'); void p.offsetWidth; p.classList.add(c); setTimeout(() => p.classList.remove(c), ms) };
const ponto = k => { const [x, y] = TIPOS[m.dino][k], r = $('#pet').getBoundingClientRect(), q = $('#quintal').getBoundingClientRect(), b = q.left + $('#quintal').clientLeft, t = q.top + $('#quintal').clientTop; return [r.left - b + r.width * x / 100, r.top - t + r.height * y / 100] }; // dentro do quintal
const local = e => { const q = $('#quintal'), r = q.getBoundingClientRect(); return [e.clientX - r.left - q.clientLeft, e.clientY - r.top - q.clientTop] };
const voa = (svg, x, y, dy = -90, ms = 1000) => { const n = document.createElement('div'); n.className = 'voa'; n.innerHTML = svg; n.style.left = x + 'px'; n.style.top = y + 'px'; $('#quintal').append(n); anda(n, [{ transform: 'translate(-50%,-50%) scale(.4)' }, { transform: `translate(-50%,-50%) translateY(${dy}px)`, opacity: 0 }], ms); setTimeout(() => n.remove(), ms - 20) };
const pede = () => { // o balãozinho do que ele mais quer
  if (ocupado || !$('#pet')) return;  $('.balao')?.remove(); if (m.dorme || modo) return; const k = m.doente ? 'remedio' : Object.keys(CUIDA).sort((a, b) => m[a] - m[b])[0]; if (k !== 'remedio' && m[k] >= QUER) { pediu = null; return }
  const b = document.createElement('button'), [x, y] = ponto('olho'), q = $('#quintal'), l = TIPOS[m.dino].olho[0] < 50 ? 1 : -1; b.className = 'balao'; b.dataset.c = k; b.setAttribute('aria-label', k === 'remedio' ? 'REMÉDIO' : CUIDA[k][0]); b.innerHTML = k === 'remedio' ? XAROPE : k === 'fome' ? COMIDAS[TIPOS[m.dino].come[0]][1] : CUIDA[k][1]; q.append(b);
  const r = b.offsetWidth / 2 + 8; b.style.left = Math.min(q.clientWidth - r, Math.max(r, x + l * $('#pet').offsetWidth * (L.usa.cabeca ? .5 : .3))) + 'px'; b.style.top = Math.max(r, y - r * 1.5) + 'px';
  if (pediu !== k || performance.now() - pediuEm > 40000) { pediu = k; pediuEm = performance.now(); speak(k === 'remedio' ? `${Nome()} está com dor de barriga! Ele precisa de remédio.` : `${Nome()} ${CUIDA[k][4]}`) }
};
const cuidou = (k, antes, fala) => { // cuidado completo: festa e, se ele precisava mesmo, cresce um pouquinho
  m[k] = 1; const [x, y] = ponto('olho'); for (let i = 0; i < 6; i++) setTimeout(() => { if ($('#quintal')) voa(CORACAO, x + (Math.random() - .5) * 160, y + (Math.random() - .5) * 60) }, i * 110);
  snd.yay(); pose('pula', 600); let cresceu = false; if (antes < .75) { m.xp++; cresceu = m.xp <= CRESCE && m.xp % 6 === 0 }
  guarda(); medidores(); humor(); tamanho(); speak(cresceu ? `${fala} E olha: ${Nome()} cresceu!` : fala); if (cresceu) setTimeout(snd.premio, 700);
};
const escolheModo = (k, aqui) => { // aqui: sem trocar de cômodo
  if (ocupado) return; if (m.doente && !m.dorme && (k === 'fome' || k === 'alegria')) k = 'remedio';
  if (k === 'remedio' && !L.despensa.xarope) { abreLoja('remedio', `${Nome()} está com dor de barriga! Vamos comprar o remédio?`); return }
  const la = !aqui && !m.dorme && emCasa() && modo !== k && Object.keys(K).find(c => K[c].cuida === k); if (la && la !== L.cenario && !(k === 'alegria' && L.cenario === 'selva')) { const o = Object.keys(K); muda(la, Math.sign(o.indexOf(la) - o.indexOf(L.cenario))) } // cada cuidado no seu cômodo
  const eu = ++vez; if (m.dorme) { if (k === 'sono') acorda(); else { snd.undo(); speak(`Shhh! ${Nome()} está dormindo.`) } return }
  snd.tap(); espuma = null; enxagua = seca = false; document.querySelectorAll('.espuma,.pingo').forEach(n => n.remove()); modo = modo === k ? null : k; $('.balao')?.remove();
  document.querySelectorAll('#cuidados button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === modo)); const t = $('.b-tray'); t.innerHTML = ''; $('#quintal').classList.toggle('no-banho', modo === 'banho');
  if (!modo) { setTimeout(() => { if (eu === vez && $('#quintal')) pede() }, 600); return }
  if (k === 'sono') { modo = null; document.querySelectorAll('#cuidados button').forEach(b => b.setAttribute('aria-pressed', false)); if (m.sono > .95) { pose('pula', 600); speak(`${Nome()} não está com sono!`); return } m.antes = m.sono; m.dorme = true; guarda(); snd.ninar(); speak(`Boa noite, ${Nome()}!`); deita(); return }
  if (k === 'remedio') { t.innerHTML = `<button class="b-item" data-cura="1" aria-label="Remédio">${XAROPE}</button>`; bandeja(); speak(`Dê o remédio para ${Nome()}!`); return }
  if ((k === 'fome' && !naDespensa().length || k === 'banho') && !Dino.moedas()) { semMoeda(); return } // brincar, dormir e carinho são de graça
  if (k === 'fome') { pratos(); speak(`O que ${Nome()} come?`) }
  else if (k === 'banho') { enxagua = seca = false; preparaEspuma(); t.innerHTML = [['esponja', 'Esponja'], ['sabonete', 'Sabonete'], ['shampoo', 'Xampu']].map(([k, n]) => `<button class="b-item" data-banho="1" aria-label="${n}">${figura(k)}</button>`).join(''); speak('Esfregue a espuma!') }
  else { m.antesA = m.alegria; t.innerHTML = `<button class="b-item" data-bola="1" aria-label="Bola">${BOLA}</button>` + L.tem.filter(i => I[i]?.aba === 'brinca').map(i => `<button class="b-item" data-brinca="${i}" aria-label="${I[i].nome}">${I[i].fig}</button>`).join(''); speak(t.children.length > 1 ? 'Escolha um brinquedo!' : 'Jogue a bola!') }
  bandeja();
};

/* dormir: apaga a luz e fecha os olhos (a pálpebra usa a cor que ele pintou) */
const deita = () => {
  $('.balao')?.remove(); $('.b-tray').innerHTML = ''; $('#quintal').classList.add('dormindo'); const p = $('#pet'), [x, y] = TIPOS[m.dino].olho, r = TIPOS[m.dino].r; p.classList.add('dorme'); p.classList.remove('triste');
  p.querySelector('.corpo').insertAdjacentHTML('beforeend', `<svg class="olho-fechado" viewBox="-50 -50 100 100" style="left:${x}%;top:${y}%;width:${r * 2.1}%;aspect-ratio:1"><circle r="48" fill="${pele}"/><path d="M-36 0Q0 34 36 0M-24 14L-32 28M0 18V34M24 14L32 28" fill="none" stroke="#2b2230" stroke-width="9" stroke-linecap="round"/></svg>`);
  const z = document.createElement('div'); z.className = 'b-zzz'; z.innerHTML = '<i>z</i><i>z</i><i>Z</i>'; const [a, b] = ponto('olho'), l = x < 50 ? 1 : -1; z.style.left = Math.max(10, a + l * 50 - (l < 0 ? 90 : 0)) + 'px'; z.style.top = Math.max(0, b - 90) + 'px'; $('#quintal').append(z);
  $('#cuidados [data-c=sono]').setAttribute('aria-pressed', true); $('#cuidados [data-c=sono] span').textContent = 'ACORDAR'; tamanho();
  setTimeout(() => { if (!z.isConnected) return; const [a, b] = ponto('olho'); z.style.left = Math.max(10, a + l * 40 - (l < 0 ? 90 : 0)) + 'px'; z.style.top = Math.max(0, b - 90) + 'px' }, 900);
};
const acorda = () => {
  const cheio = m.sono >= .98, antes = m.antes ?? 1; m.dorme = false; delete m.antes; guarda(); $('#quintal').classList.remove('dormindo'); $('.b-zzz')?.remove(); $('.olho-fechado')?.remove(); $('#pet').classList.remove('dorme');
  $('#cuidados [data-c=sono]').setAttribute('aria-pressed', false); $('#cuidados [data-c=sono] span').textContent = 'DORMIR'; humor(); tamanho();
  if (cheio) cuidou('sono', antes, `Bom dia, ${Nome()}!`); else { snd.boing(); speak(`${Nome()} acordou!`) } depoisPede();
};
const depoisPede = () => { const eu = vez; setTimeout(() => { if (eu === vez && $('#quintal') && document.body.dataset.view === 'bicho') pede() }, 3500) };

/* comida */
const bandeja = () => { const t = $('.b-tray'); t?.style.setProperty('--n', Math.max(1, t.children.length)) };
const pratos = () => { $('.b-tray').innerHTML = (Dino.moedas() ? Object.entries(COMIDAS).map(([c, [n, f]]) => `<button class="b-item" data-come="${c}" aria-label="${n}">${f}</button>`).join('') : '') + naDespensa().map(c => `<button class="b-item" data-come="${c}" aria-label="${I[c].nome}">${I[c].fig}<b>${L.despensa[c]}</b></button>`).join(''); bandeja() }; // as especiais já foram pagas na loja
const adoece = () => { m.doente = true; m.doce = 0; delete m.antesF; guarda(); medidores(); humor(); snd.dor(); pose('nao', 500); $('.b-tray').innerHTML = ''; modo = null; document.querySelectorAll('#cuidados button').forEach(b => b.setAttribute('aria-pressed', false)); speak(`Ai, ai, ai! ${Nome()} comeu doce demais e ficou com dor de barriga!`); pediu = 'remedio'; pediuEm = performance.now(); depoisPede() };
const cura = n => { // o remédio voa até a boca e ele sara
  const [bx, by] = ponto('boca'), r = n.getBoundingClientRect(), q = $('#quintal').getBoundingClientRect(), f = document.createElement('div'), eu = vez, T = 'translate(-50%,-50%)'; f.className = 'voa'; f.innerHTML = XAROPE; f.style.cssText = `width:${r.width}px;height:${r.width}px;left:${bx}px;top:${by}px`; ocupado = true; n.style.transform = ''; n.style.opacity = 0; $('#quintal').append(f);
  anda(f, [{ transform: `${T} translate(${r.left + r.width / 2 - q.left - bx}px,${r.top + r.height / 2 - q.top - by}px)` }, { transform: `${T} scale(.8)`, offset: .4 }, { transform: `${T} scale(.8) rotate(-25deg)`, offset: .8 }, { transform: `${T} scale(.1)` }], 1300, { fill: 'forwards' }); setTimeout(() => snd.nhac(), 600);
  setTimeout(() => { if (eu !== vez || !f.isConnected) return; ocupado = false; f.remove(); m.doente = false; m.doce = 0; L.despensa.xarope = 0; guardaL(); cuidou('alegria', 1, `Oba! ${Nome()} sarou! Doce é gostoso, mas só um pouquinho!`); termina() }, 1350);
};
const oferece = (c, n) => {
  const [bx, by] = ponto('boca'), gosta = TIPOS[m.dino].come, r = n.getBoundingClientRect(), q = $('#quintal').getBoundingClientRect(), f = document.createElement('div'); f.className = 'voa'; const E = I[c], fig = E ? E.fig : COMIDAS[c][1], bom = E ? !E.come || gosta.includes(E.come) : gosta.includes(c); f.innerHTML = fig; const s = r.width; f.style.cssText = `width:${s}px;height:${s}px;left:${bx}px;top:${by}px`;
  const dx = r.left + s / 2 - q.left - bx, dy = r.top + s / 2 - q.top - by; n.style.transform = ''; ocupado = true; $('#quintal').append(f); const eu = vez, espera = (g, ms) => setTimeout(() => { if (eu === vez && f.isConnected) g() }, ms), T = 'translate(-50%,-50%)';
  if (m.fome >= .97 && !E?.doce) { ocupado = false; f.remove(); pose('nao', 500); speak(`${Nome()} está de barriga cheia!`); return }
  anda(f, [{ transform: `${T} translate(${dx}px,${dy}px)` }, { transform: `${T} scale(.75)` }], 350, { fill: 'forwards' });
  if (!bom) { espera(() => { pose('nao', 500); snd.undo(); anda(f, [{ transform: `${T} scale(.75)` }, { transform: `${T} translate(${dx}px,${dy}px)` }], 450, { fill: 'forwards' }); speak(`Eca! ${Nome()} gosta de ${gosta.map(g => COMIDAS[g][0]).join(' e ')}.`) }, 400); espera(() => { ocupado = false; f.remove() }, 900); return }
  if (E) { L.despensa[c]--; guardaL() } else if (!Dino.gasta(1)) { ocupado = false; f.remove(); semMoeda(); return } // a comida simples custa uma moedinha
  cofre(); snd.moeda();
  espera(() => { pose('come', 1200); snd.nhac(); anda(f, [{ transform: `${T} scale(.75)` }, { transform: `${T} scale(.5)` }, { transform: `${T} scale(.28)` }, { transform: `${T} scale(0)` }], 750, { fill: 'forwards', easing: 'steps(3)' }) }, 380);
  espera(() => { ocupado = false; f.remove(); const antes = m.antesF ??= m.fome; m.fome = Math.min(1, m.fome + (E ? E.enche : .34)); if (E) { m.alegria = Math.min(1, m.alegria + E.alegra); const [x, y] = ponto('olho'); for (let i = 0; i < Math.round(E.alegra * 7); i++) setTimeout(() => { if (eu === vez && $('#quintal')) voa(CORACAO, x + (Math.random() - .5) * 120, y - 20) }, i * 130) }
    if (E?.doce) { m.doce = (m.doce || 0) + 1; if (m.doce >= DOENTE) { adoece(); return } } else m.doce = Math.max(0, (m.doce || 0) - 1); // comida de verdade ajuda a barriga
    const aviso = E?.doce && m.doce >= DOENTE - 1 ? ' Mas chega de doce, senão a barriga dói!' : ''; if (m.fome >= .97) { delete m.antesF; cuidou('fome', antes, `Que delícia! ${Nome()} está de barriga cheia!${aviso}`); termina() } else { guarda(); medidores(); humor(); if (aviso) speak(aviso.trim()); if (Dino.moedas() || naDespensa().length) { if (E) pratos() } else semMoeda() } }, 1250);
};
const termina = () => { const eu = vez; setTimeout(() => { if (eu === vez && modo && $('#quintal')) { $('.b-tray').innerHTML = ''; modo = null; document.querySelectorAll('#cuidados button').forEach(b => b.setAttribute('aria-pressed', false)); depoisPede() } }, 1400) };

/* banho: esfregar tudo e depois enxaguar */
const NX = 9, NY = 7; // o corpo dividido em quadradinhos
const preparaEspuma = () => { espuma = new Map(); for (const i of dentro) espuma.set(i, null) };
let caixa = null, caixaEm = -1e9, gotas = [], gotaEm = 0, gotaN = 0, somEm = 0;
const chove = (px, py) => { // as mesmas 18 gotas, sempre reaproveitadas e movidas só por transform: criar gotas novas a cada movimento travava o banho
  const t = performance.now(); if (t - gotaEm < 32) return; gotaEm = t; const q = $('#quintal');
  if (gotas[0]?.parentNode !== q) { gotas = Array.from({ length: 18 }, () => { const g = document.createElement('div'); g.className = 'gota chuva'; return g }); q.append(...gotas) }
  for (let i = 0; i < 2; i++) { const g = gotas[gotaN++ % gotas.length], x = px + (Math.random() - .5) * 60, y = py + 20; anda(g, [{ transform: `translate(${x}px,${y}px)`, opacity: 1 }, { transform: `translate(${x}px,${y + 110}px)`, opacity: 0 }], 260) }
};
const esfrega = (px, py) => {
  if (!espuma || ocupado) return; const t = performance.now(); if (t - caixaEm > 120 || !caixa) { const q = $('#quintal'), f = q.getBoundingClientRect(); caixa = { r: $('#pet').getBoundingClientRect(), x: f.left + q.clientLeft, y: f.top + q.clientTop }; caixaEm = t } // medir a tela é caro: no máximo 8 vezes por segundo
  const r = caixa.r, x = (px - r.left) / r.width, y = (py - r.top) / r.height, perto = Math.max(.13, 46 / r.width), a = r.width / r.height; let mudou = false;
  for (const [i, n] of espuma) {
    const cx = (i % NX + .5) / NX, cy = (Math.floor(i / NX) + .5) / NY; if (Math.hypot(cx - x, (cy - y) / a) > perto) continue;
    if (!enxagua && !seca && !n) { const b = document.createElement('div'); b.className = 'espuma'; b.style.cssText = `left:${cx * 100}%;top:${cy * 100}%;width:${15 + (i * 7 % 5)}%`; $('#pet .corpo').append(b); anda(b, [{ transform: 'translate(-50%,-50%) scale(.2)' }, { transform: 'translate(-50%,-50%)' }], 200); espuma.set(i, b); mudou = true }
    else if ((enxagua || seca) && n) { n.remove(); espuma.delete(i); mudou = true }
  }
  if (enxagua) chove(px - caixa.x, py - caixa.y);
  if (!mudou) return; if (t - somEm > 90) { somEm = t; enxagua ? snd.agua() : snd.bolha() }
  if (!enxagua && !seca && [...espuma.values()].filter(Boolean).length >= espuma.size * .85) { enxagua = true; Dino.gasta(1); cofre(); for (const [i, n] of espuma) if (!n) espuma.delete(i); $('.lama').style.opacity = 0; solta(); $('.b-tray').innerHTML = `<button class="b-item" data-banho="1" aria-label="Chuveiro">${CHUVEIRO}</button>`; snd.pop(); speak('Agora a água!') }
  else if (enxagua && espuma.size <= 1) { // limpo: falta secar
    for (const n of espuma.values()) n?.remove(); enxagua = false; seca = true; banhoAntes = m.banho; m.banho = Math.max(m.banho, .92); guarda(); medidores(); solta(); espuma = new Map();
    dentro.forEach((i, j) => { if (j % 2) return; const b = document.createElement('div'); b.className = 'pingo'; b.style.cssText = `left:${(i % NX + .5) / NX * 100}%;top:${(Math.floor(i / NX) + .5) / NY * 100}%`; $('#pet .corpo').append(b); espuma.set(i, b) });
    $('.b-tray').innerHTML = `<button class="b-item" data-banho="1" aria-label="Toalha">${figura('toalha')}</button>`; bandeja(); snd.pop(); speak('Agora seque com a toalha!');
  } else if (seca && espuma.size <= 1) { for (const n of espuma.values()) n?.remove(); espuma = null; seca = false; solta(); $('.b-tray').innerHTML = ''; cuidou('banho', banhoAntes, `${Nome()} está limpinho!`); termina() }
};

/* dentes: na pia do banheiro, é de graça */
const dentes = () => { vez++; $('.balao')?.remove(); modo = 'dentes'; escovou = 0; escovaEm = null; $('.b-tray').innerHTML = `<button class="b-item" data-escova="1" aria-label="Escova de dentes">${figura('escova')}</button>`; bandeja(); snd.agua(); speak('Vamos escovar os dentes!') };
const escova = (px, py) => {
  if (modo !== 'dentes') return; const [bx, by] = ponto('boca'), [x, y] = local({ clientX: px, clientY: py }); if (Math.hypot(x - bx, y - by) > Math.max(70, $('#pet').offsetWidth * .2)) return;
  const anda1 = escovaEm ? Math.min(60, Math.hypot(x - escovaEm[0], y - escovaEm[1])) : 0, n = Math.floor(escovou / 40); escovaEm = [x, y]; escovou += anda1; // conta a distância escovada, não os sinais do dedo
  if (Math.floor(escovou / 40) > n) { snd.bolha(); const b = document.createElement('div'), r = TIPOS[m.dino].boca; b.className = 'espuma'; b.style.cssText = `left:${r[0] + (n * 35 % 13) - 6}%;top:${r[1] + (n * 25 % 11) - 5}%;width:${5 + n % 4}%`; $('#pet .corpo').append(b) }
  if (escovou < 480) return; solta(); document.querySelectorAll('.espuma').forEach(n => n.remove()); $('.b-tray').innerHTML = ''; for (let i = 0; i < 5; i++) setTimeout(() => { if ($('#quintal')) voa(ESTRELINHA, bx + (i - 2) * 26, by - 10) }, i * 90);
  m.alegria = Math.min(1, m.alegria + .05); guarda(); medidores(); snd.yay(); pose('pula', 560); speak('Dentes limpinhos!'); termina();
};

/* bola: ele cabeceia de volta */
const joga = n => {
  ocupado = true; const [x, y] = ponto('olho'), r = n.getBoundingClientRect(), q = $('#quintal').getBoundingClientRect(), dx = q.left + x - r.left - r.width / 2, dy = q.top + y - r.top - r.height / 2 - 20, eu = vez, s = n.querySelector('svg,img'); n.style.transform = '';
  anda(s, [{ transform: 'none', easing: 'ease-out' }, { transform: `translate(${dx * .5}px,${dy - 50}px) rotate(200deg)`, offset: .3, easing: 'ease-in' }, { transform: `translate(${dx}px,${dy}px) rotate(360deg)`, offset: .5, easing: 'ease-out' }, { transform: `translate(${dx * .5}px,${dy - 70}px) rotate(180deg)`, offset: .72, easing: 'ease-in' }, { transform: 'none' }], 1300); snd.tap();
  setTimeout(() => { if (eu === vez && $('#quintal')) { pose('pula', 560); snd.boing() } }, 560);
  setTimeout(() => { ocupado = false; if (eu !== vez || !$('#quintal')) return; alegra(n.dataset.brinca ? .34 : .2) }, 1350);
};
const alegra = q => { m.antesA ??= m.alegria; m.alegria = Math.min(1, m.alegria + q); if (m.alegria >= .99) { const a = m.antesA; delete m.antesA; cuidou('alegria', a, `${Nome()} adorou brincar!`); modo ? termina() : depoisPede() } else { guarda(); medidores(); humor(); const [x, y] = ponto('olho'); voa(CORACAO, x, y - 30); if (!modo) depoisPede() } };

/* brinquedos da loja */
const brinca = n => {
  const k = n.dataset.brinca; n.style.transform = ''; if (k === 'futebol') return joga(n);
  ocupado = true; const eu = vez, q = $('#quintal'), p = $('#pet'), W = q.clientWidth, H = q.clientHeight, Q = q.getBoundingClientRect(), r = n.getBoundingClientRect(), x0 = r.left - Q.left + r.width / 2, y0 = r.top - Q.top + r.height / 2, f = n.querySelector('img'), T = 'translate(-50%,-50%)', em = (ms, g) => setTimeout(() => { if (eu === vez && q.isConnected) g() }, ms);
  const solto = (w, x, y) => { const d = document.createElement('div'); d.className = 'voa'; d.innerHTML = I[k].fig; d.style.cssText = `width:${w}px;height:${w}px;left:${x}px;top:${y}px`; q.append(d); f.style.opacity = 0; return d }; let ms = 2800;
  if (k === 'bolhas') {
    speak('Estoure as bolhas!'); ms = 4200;
    for (let i = 0; i < 14; i++) em(i * 160, () => { const b = document.createElement('div'), s = 46 + i * 17 % 44; b.className = 'bolha'; b.style.cssText = `left:${x0}px;top:${y0 - 40}px;width:${s}px;height:${s}px`; q.append(b); snd.bolha(); anda(b, [{ transform: `${T} scale(.3)` }, { transform: `${T} translate(${(i * 37 % 100 / 100 - .5) * W * .75}px,${-H * (.35 + i * 29 % 40 / 100)}px)` }], 2600, { fill: 'forwards' }); setTimeout(() => b.remove(), 2900) }); em(900, () => pose('pula', 560)); em(2300, () => pose('pula', 560));
  } else if (k === 'pipa') {
    const w = Math.min(H * .32, W * .24), x = TIPOS[m.dino].olho[0] < 50 ? W * .84 : W * .16, d = solto(w, x, H * .24), v = [x0 - x, y0 - H * .24]; snd.boing(); ms = 3400;
    anda(d, [{ transform: `${T} translate(${v[0]}px,${v[1]}px) scale(.5)` }, { transform: `${T} rotate(-14deg)`, offset: .25 }, { transform: `${T} translate(-18px,14px) rotate(12deg)`, offset: .42 }, { transform: `${T} translate(16px,-12px) rotate(-14deg)`, offset: .6 }, { transform: `${T} translate(-12px,8px) rotate(10deg)`, offset: .78 }, { transform: `${T} translate(${v[0]}px,${v[1]}px) scale(.5)` }], ms, { easing: 'linear', fill: 'forwards' }); em(900, () => pose('pula', 560)); em(1900, () => pose('pula', 560)); em(ms, () => d.remove());
  } else if (k === 'ursinho') {
    const [x, y] = ponto('boca'), w = Math.min(H * .28, W * .2), d = solto(w, x, y + w * .55), v = [x0 - x, y0 - y - w * .55]; snd.pop();
    anda(d, [{ transform: `${T} translate(${v[0]}px,${v[1]}px) scale(.6)` }, { transform: T, offset: .18 }, { transform: `${T} rotate(-9deg)`, offset: .36 }, { transform: `${T} rotate(9deg)`, offset: .54 }, { transform: `${T} rotate(-9deg)`, offset: .7 }, { transform: T, offset: .84 }, { transform: `${T} translate(${v[0]}px,${v[1]}px) scale(.6)` }], ms, { easing: 'linear', fill: 'forwards' }); for (let i = 0; i < 5; i++) em(600 + i * 300, () => { voa(CORACAO, x + (i % 2 ? 40 : -40), y - 10); snd.pop() }); em(500, () => speak('Abraço apertado!')); em(ms, () => d.remove());
  } else if (k === 'tambor') {
    [0, 300, 600, 750, 900, 1200, 1500, 1800, 1950, 2100].forEach((t, i) => em(t, () => { snd.tambor(i); anda(f, [{ transform: 'scale(1.18,.86)' }, { transform: 'none' }], 140); if (i % 3 === 0) pose('pula', 540) }));
  } else { // skate: ele sobe e passeia
    const w = p.offsetWidth, d = document.createElement('div'), v = Math.min(W * .24, (W - w) / 2 + w * .1); d.className = 'no-skate'; d.innerHTML = I.skate.fig; p.append(d); f.style.opacity = 0; ms = 3200; const X = (x, y = -w * .16, g = 0) => ({ transform: `translate(-50%) translate(${x}px,${y}px) rotate(${g}deg)` });
    anda(p, [X(0), X(-v, undefined, -4), X(0, -w * .3, 6), X(v, undefined, 4), X(0, -w * .3, -6), X(0)], ms, { easing: 'ease-in-out' }); [0, 640, 1280, 1920, 2560].forEach(t => em(t, snd.boing)); em(ms, () => d.remove());
  }
  em(ms, () => { ocupado = false; f.style.opacity = ''; alegra(.34) });
};

/* quintal: tocar em uma coisa faz ele ir brincar nela; arrastar muda de lugar */
const RUMO = { // caminho pelo desenho (x e pé, de 0 a 1), giro e tamanho; larg: tamanho dele em relação ao desenho
  piscina: { larg: .62, ms: 3600, p: [[.5, -.35], [.5, .46], [.4, .44, -5], [.6, .47, 5], [.42, .45, -5], [.5, .46], [.5, -.35]] },
  escorregador: { larg: .5, ms: 3000, p: [[.1, .95], [.3, .2], [.54, .19], [.54, .19], [.7, .6, 12], [.84, .97]] },
  balanco: { larg: .42, ms: 3600, p: [[.66, .81], [.6, .78, 13], [.72, .78, -13], [.6, .78, 13], [.72, .78, -13], [.66, .81]] },
  casinha: { larg: .42, ms: 3600, p: [[.47, 1.02], [.47, .9, 0, .7], [.47, .86, 0, .01], [.47, .86, 0, .01], [.47, .86, 0, .01], [.47, 1.02]] },
};
const visita = k => {
  if (ocupado || modo) return; if (k === 'caminha') return escolheModo('sono', true); if (m.dorme) { snd.undo(); speak(`Shhh! ${Nome()} está dormindo.`); return } if (m.doente) return escolheModo('remedio');
  const [x, y] = ponto('olho'); if (k === 'flores') { $('.balao')?.remove(); pose('pula', 560); snd.pop(); voa(CORACAO, x, y - 20); speak('Que cheirinho bom!'); m.alegria = Math.min(1, m.alegria + .02); medidores(); depoisPede(); return }
  $('.balao')?.remove(); ocupado = true; const eu = ++vez, R = RUMO[k], n = $(`[data-m=${k}]`), p = $('#pet'), q = $('#quintal'), w = n.offsetWidth, h = n.offsetHeight, [u, v] = L.quintal[k], W = q.clientWidth, H = q.clientHeight, s = Math.min(w * R.larg / p.offsetWidth, h * R.larg * 1.3 / p.offsetHeight), em = (t, g) => setTimeout(() => { if (eu === vez && q.isConnected) g() }, t);
  const casaDele = { transform: 'translate(-50%) translate(0px,0px) rotate(0deg) scale(1)' }, quadros = R.p.map(([a, b, g = 0, z = 1]) => ({ transform: `translate(-50%) translate(${u * W - w / 2 + a * w - W / 2}px,${v * H - h + b * h - H * .79}px) rotate(${g}deg) scale(${s * z})` })); p.classList.add('indo'); anda(p, [casaDele, ...quadros, casaDele], R.ms, { easing: 'ease-in-out' }); snd.boing();
  const t = i => R.ms * i / (R.p.length + 1);
  if (k === 'piscina') { const c = document.createElement('div'); c.className = 'frente'; c.innerHTML = I.piscina.fig; c.style.cssText = `width:${w}px;height:${h}px;left:${u * W}px;top:${v * H}px`; em(t(1.6), () => q.append(c)); em(t(6.2), () => c.remove()); for (let i = 2; i < 7; i++) em(t(i), () => { snd.agua(); for (let j = 0; j < 6; j++) { const g = document.createElement('div'); g.className = 'gota'; g.style.cssText = `left:${u * W + (j - 2.5) * w * .15}px;top:${v * H - h * .75}px`; q.append(g); anda(g, [{ transform: 'none' }, { transform: `translate(${(j - 2.5) * 12}px,-46px)`, offset: .45 }, { transform: `translate(${(j - 2.5) * 20}px,20px)`, opacity: 0 }], 600); setTimeout(() => g.remove(), 580) } }) }
  if (k === 'escorregador') em(t(4), () => { snd.undo(); speak('Uhuuu!') }); if (k === 'balanco') [2, 3, 4, 5].forEach(i => em(t(i), snd.pop)); if (k === 'casinha') { em(t(2.6), () => speak(`Cadê ${Nome()}?`)); em(t(5.6), () => { speak('Achou!'); snd.yay() }) }
  em(R.ms, () => { ocupado = false; p.classList.remove('indo'); alegra(.25) });
};

/* ---------- a lojinha ---------- */
let aba = 'comida', quer = null, querEm = 0;
const manequim = () => { // o provador: mostra como fica antes de comprar
  const c = $('.manequim'); if (!c || !foto) return; const i = I[quer], u = i?.usa ? { ...L.usa, [i.usa]: i.id } : L.usa, P = $('.provador'), a = foto.w / foto.h, v = $('.provador .b-ok'); let w = P.clientWidth * .8, h = P.clientHeight - v.offsetHeight - 40; if (getComputedStyle(P).flexDirection === 'row') { w = P.clientWidth - v.offsetWidth - 90; h = P.clientHeight - 24 }
  w = Math.min(w, h / (1 + sobra(u)) * a); c.style.width = w + 'px'; c.style.height = w / a + 'px'; c.innerHTML = `<img alt="" src="${foto.img}">${veste(u)}`; P.style.backgroundImage = (i?.aba === 'cenario' ? i : K[L.cenario] || I[L.cenario]).fundo;
};
const vitrine = () => {
  document.querySelectorAll('.loja nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.aba === aba)); cofre();
  $('.prateleira').innerHTML = Object.values(I).filter(i => aba === 'armario' ? i.usa && tenho(i) : i.aba === aba).map(i => {
    const meu = !i.preco || tenho(i), falta = i.preco - Dino.moedas(), n = L.despensa[i.id] || 0, preco = `${Dino.MOEDA}${i.preco}`;
    const placa = eca(i) ? 'NÃO COME' : meu ? (i.usa ? (L.usa[i.usa] === i.id ? 'TIRAR' : 'USAR') : i.aba === 'cenario' ? (L.cenario === i.id || !i.preco && emCasa() ? 'AQUI!' : i.preco ? 'PASSEAR' : 'VOLTAR') : i.aba === 'quintal' ? (L.quintal[i.id] ? 'GUARDAR' : 'COLOCAR') : 'É SEU!') : quer !== i.id ? preco : falta > 0 ? `FALTA${falta > 1 ? 'M' : ''} ${falta}` : `COMPRAR ${preco}`;
    return `<button data-item="${i.id}" class="${eca(i) ? 'eca' : meu ? 'meu' : falta > 0 ? 'caro' : ''}${quer === i.id ? ' quer' : ''}">${i.fig}<span>${i.nome}</span>${i.alegra ? `<em>${CORACAO.repeat(Math.max(1, Math.round(i.alegra * 6.7)))}</em>` : ''}<b>${placa}</b>${n ? `<u>${n}</u>` : ''}</button>`;
  }).join(''); manequim();
};
const abreLoja = (a = 'comida', fala = 'Bem-vindo à lojinha!') => {
  if (ocupado) return; snd.tap(); vez++; modo = null; espuma = null; mao = carinho = leva = null; aba = a; quer = null; $('#b-nome').textContent = 'LOJINHA'; $('#b-pinta').hidden = true;
  corpo.innerHTML = `<div class="loja"><div class="provador cena"><div class="manequim"></div><button class="b-ok" data-volta="1">${SETA(-1)}VOLTAR</button></div><div class="balcao"><nav>${Object.entries(LOJA.ABAS).map(([k, n]) => `<button data-aba="${k}">${Object.values(I).find(i => i.aba === k).fig}<span>${n}</span></button>`).join('')}</nav><div class="prateleira"></div></div></div>`;
  vitrine(); speak(fala);
};
const abreArmario = () => { if (!m.roupa?.length) return abreLoja('cabeca', 'O guarda-roupa está vazio! Vamos comprar um chapéu?'); abreLoja('armario', `O que ${Nome()} vai vestir?`); $('#b-nome').textContent = 'GUARDA-ROUPA'; $('.loja nav').hidden = true }; // só o que já é dele
const vai = k => { muda(k); pediuEm = performance.now(); speak(k === LOJA.LAR ? 'Lar, doce lar!' : `Oba! ${Nome()} foi passear ${I[k].la}!`) };
const eca = i => !!i.come && !TIPOS[m.dino].come.includes(i.come); // comida que a espécie dele não come
const escolheItem = k => {
  const i = I[k], nome = i.fala || i.nome.toLowerCase();
  if (!i.preco || tenho(i)) {
    quer = null; snd.tap(); if (i.aba === 'cenario') { vai(k); return } if (i.usa) { if (L.usa[i.usa] === k) delete L.usa[i.usa]; else { L.usa[i.usa] = k; speak('Que lindo!') } } else if (i.aba === 'quintal') { if (L.quintal[k]) { delete L.quintal[k]; speak('Guardei!') } else { L.quintal[k] = [...i.lugar]; L.cenario = 'selva'; speak('Coloquei no quintal!') } } else speak(`${nome}! Já é seu!`);
    guardaL(); vitrine(); return;
  }
  if (eca(i)) { snd.undo(); quer = null; vitrine(); anda($(`[data-item=${k}]`), [0, -9, 9, -7, 7, 0].map(x => ({ transform: `translateX(${x}px)` })), 420); speak(`Eca! ${Nome()} não come ${nome}. Ele gosta de ${TIPOS[m.dino].come.map(c => COMIDAS[c][0]).join(' e ')}.`); return }
  if (k === 'xarope' && !m.doente) { snd.undo(); speak(`${Nome()} não está doente. Não precisa de remédio!`); return }
  const falta = i.preco - Dino.moedas(), conta = `${i.preco} moedinhas`;
  if (quer !== k) { quer = k; querEm = performance.now(); snd.tap(); vitrine(); speak(`${nome}! Custa ${conta}.${falta > 0 ? falta > 1 ? ` Faltam ${falta}.` : ' Falta uma.' : ''}`); return } // o primeiro toque só mostra
  if (falta > 0) { snd.undo(); speak(`${falta > 1 ? `Faltam ${falta} moedinhas` : 'Falta uma moedinha'}! Vamos jogar para ganhar mais?`); return }
  if (performance.now() - querEm < 700 || !Dino.gasta(i.preco)) return; // toque duplo sem querer não compra
  quer = null; snd.premio();
  if (i.aba === 'comida' || i.aba === 'remedio') L.despensa[k] = (L.despensa[k] || 0) + 1; else if (i.usa) { m.roupa = [...(m.roupa || []), k]; L.usa[i.usa] = k; guarda() } else { L.tem.push(k); if (i.aba === 'quintal') { L.quintal[k] = [...i.lugar]; L.cenario = 'selva' } }
  guardaL(); vitrine(); if (i.aba === 'cenario') { vai(k); return } if (k === 'xarope') { const eu = vez; speak('Remédio de verdade, só um adulto pode dar!'); setTimeout(() => { if (eu === vez) { casa(); escolheModo('remedio') } }, 3200) } else speak(i.aba === 'comida' ? `Oba! Guardei para ${Nome()} comer!` : `Oba! ${nome}! É seu!`);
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
  if (!e.target.closest('#quintal') || palm(e) || mao || carinho || leva) return; const bo = e.target.closest('.bolha'); if (bo) { voa(ESTRELINHA, ...local(e), -30, 400); bo.remove(); snd.pop(); return }
  const mv = e.target.closest('.movel'); if (mv) { if (!modo && !ocupado) leva = { n: mv, k: mv.dataset.m, id: e.pointerId, x: e.clientX, y: e.clientY, de: L.quintal[mv.dataset.m], andou: false }; return }
  const n = e.target.closest('.b-item');
  if (n) { if (ocupado) return; mao = { n, id: e.pointerId, x: e.clientX, y: e.clientY, andou: false }; n.classList.add('mao'); snd.tap(); return }
  if (!modo && !m.dorme && !e.target.closest('.balao,.b-turma,.b-passeio,.b-comodo,.toque')) { const [x, y] = local(e); carinho = { id: e.pointerId, x, y, d: 40, n: 0 } }
});
window.addEventListener('pointermove', e => {
  if (leva?.id === e.pointerId) { const q = $('#quintal'), dx = e.clientX - leva.x, dy = e.clientY - leva.y; if (Math.hypot(dx, dy) > 12) leva.andou = true; if (!q || !leva.andou || !leva.n.isConnected) return; const v = (n, a, b) => Math.min(b, Math.max(a, n)); L.quintal[leva.k] = [v(leva.de[0] + dx / q.clientWidth, .06, .94), v(leva.de[1] + dy / q.clientHeight, .5, .99)]; leva.n.classList.add('levando'); leva.n.style.left = L.quintal[leva.k][0] * q.clientWidth + 'px'; leva.n.style.top = L.quintal[leva.k][1] * q.clientHeight + 'px'; return }
  if (carinho?.id === e.pointerId) { if ($('#pet')) acaricia(e); return }
  if (!mao || e.pointerId !== mao.id) return; const dx = e.clientX - mao.x, dy = e.clientY - mao.y; if (Math.hypot(dx, dy) > 12) mao.andou = true; mao.n.style.transform = `translate(${dx}px,${dy}px)`;
  if (mao.n.dataset.banho) for (const c of e.getCoalescedEvents?.() || [e]) { esfrega(c.clientX, c.clientY); if (!mao) break } else if (mao.n.dataset.escova) for (const c of e.getCoalescedEvents?.() || [e]) { escova(c.clientX, c.clientY); if (!mao) break }
});
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, e => {
  if (leva?.id === e.pointerId) { const { k, andou } = leva; leva = null; if (!$('#moveis')) return; if (andou) { guardaL(); snd.pop(); $('#moveis').innerHTML = moveis(); tamanho() } else if (t === 'pointerup') visita(k); return }
  if (carinho?.id === e.pointerId) { if (carinho.n) guarda(); carinho = null }
  if (!mao || e.pointerId !== mao.id) return; const { n, andou } = mao, r = $('#pet')?.getBoundingClientRect(), c = n.getBoundingClientRect(); mao.n.classList.remove('mao'); mao = null;
  const x = c.left + c.width / 2, y = c.top + c.height / 2, perto = r && x > r.left - 60 && x < r.right + 60 && y > r.top - 60 && y < r.bottom; // tocar também vale; arrastar precisa chegar nele
  if (t === 'pointerup' && n.isConnected && !ocupado && (!andou || perto || n.dataset.bola || n.dataset.brinca)) { if (n.dataset.brinca) brinca(n); else if (n.dataset.cura) cura(n); else if (n.dataset.come) oferece(n.dataset.come, n); else if (n.dataset.bola) joga(n); else if (!andou) speak(n.dataset.escova ? 'Leve a escova até a boca dele!' : seca ? 'Passe a toalha nele!' : enxagua ? 'Passe a água nele!' : 'Esfregue ele com a esponja!') }
  n.style.transform = '';
});
corpo.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.novo) { snd.tap(); const d = ELES.find(d => d.id === b.dataset.novo); if (m) { // amigo novo: o atual fica descansando
      const usadas = [m, ...outros].map(obraDe), obra = ['bicho', 'bicho2', 'bicho3'].find(o => !usadas.includes(o)); if (!obra || Dino.infinito) return; vez++; guarda(); outros.push({ ...m, usa: L.usa }); guardaOutros(); m = { dino: d.id, nome: '', obra }; L.usa = {}; L.cenario = LOJA.LAR; guardaL();
    } else m = { dino: d.id, nome: '' }; guarda(); await pintar(); speak(`${d.fala}! Agora pinte ele!`) }
  else if (b.dataset.amigo) troca(b.dataset.amigo);
  else if (b.dataset.mais) { if (ocupado || mao) return; if (Dino.infinito) { snd.undo(); speak('Para ter mais um dinossauro, saia do teste primeiro.'); return } snd.tap(); vez++; modo = null; espuma = null; escolhe() }
  else if (b.dataset.ir) { snd.tap(); abre('inicio') }
  else if (b.dataset.lado) setinha(+b.dataset.lado);
  else if (b.dataset.toque) mexe(b.dataset.toque);
  else if (b.dataset.lar) { if (ocupado) return; if (m.dorme) { snd.undo(); speak(`Shhh! ${Nome()} está dormindo.`); return } snd.tap(); vai(LOJA.LAR) }
  else if (b.dataset.loja) { if (b.dataset.loja === 'cenario' && m.dorme) { snd.undo(); speak(`Shhh! ${Nome()} está dormindo.`) } else abreLoja(b.dataset.loja, b.dataset.loja === 'cenario' ? 'Onde vamos passear?' : undefined) }
  else if (b.dataset.volta) { snd.tap(); vez++; casa() }
  else if (b.dataset.aba) { snd.tap(); aba = b.dataset.aba; quer = null; vitrine(); $('.prateleira').scrollTop = 0; speak(LOJA.ABAS[aba].toLowerCase()) }
  else if (b.dataset.item) escolheItem(b.dataset.item);
  else if (b.dataset.c) escolheModo(b.dataset.c);
});
$('#b-pinta').addEventListener('click', () => { if (ocupado || !m) return; snd.tap(); pintar() });

/* ---------- abrir a tela ---------- */
const leFoto = async () => { // a figura pintada, a cor da pele perto do olho e quais quadradinhos são corpo
  retratos = {}; for (const o of outros) { const r = await Dino.obra(obraDe(o)); if (r?.img && r.dino === o.dino) retratos[obraDe(o)] = r.img }
  const r = m && await Dino.obra(obraDe(m)); if (!r?.img || r.dino !== m.dino) { foto = null; return }
  foto = { img: r.img, w: r.w, h: r.h }; const i = new Image(); await new Promise(ok => { i.onload = i.onerror = ok; i.src = r.img }); const c = document.createElement('canvas'); c.width = r.w; c.height = r.h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
  const T = TIPOS[m.dino], d = x.getImageData(0, 0, r.w, r.h).data, le = (a, b) => { const k = (Math.min(r.h - 1, Math.max(0, Math.round(b))) * r.w + Math.min(r.w - 1, Math.max(0, Math.round(a)))) * 4; return d.slice(k, k + 4) }, conta = {};
  for (const f of [1.35, 1.55, 1.8]) for (let a = 0; a < 24; a++) { const [R, G, B, A] = le(T.olho[0] / 100 * r.w + Math.cos(a / 3.82) * T.r / 100 * r.w * f, T.olho[1] / 100 * r.h + Math.sin(a / 3.82) * T.r / 100 * r.w * f); if (A > 250 && !(R < 60 && G < 52 && B < 66)) { const k = `rgb(${R},${G},${B})`; conta[k] = (conta[k] || 0) + 1 } }
  pele = Object.entries(conta).sort((a, b) => b[1] - a[1])[0]?.[0] || '#fff';
  dentro = []; for (let k = 0; k < NX * NY; k++) if (le((k % NX + .5) / NX * r.w, (Math.floor(k / NX) + .5) / NY * r.h)[3] > 200) dentro.push(k);
};
const antes = Dino.aoAbrir; Dino.aoAbrir = v => {
  antes?.(v); vez++; mao = carinho = leva = null; ocupado = false; espuma = null; modo = null; corpo.innerHTML = ''; $('#b-moedas').hidden = true; if (v === 'inicio') cartaz();
  if (v !== 'bicho') return; for (const k in K) new Image().src = `img/cena-${k}.webp`; const eu = vez; $('#b-nome').textContent = '';
  leFoto().then(() => { if (eu !== vez) return; if (!m) escolhe(); else if (!foto) pintar(); else if (!m.nome) (m.nasceu ? nomeia : nasce)(); else casa() });
};
// teste do adulto (código da maquininha): moedinhas infinitas, e nada do que acontece com o bichinho fica guardado
Dino.testa = sim => { if (sim) guarda(); Dino.infinito = sim; if (!sim) { leBicho(); leLoja() } if (document.body.dataset.view === 'bicho') Dino.aoAbrir('bicho') };
setInterval(() => {
  if (document.body.dataset.view !== 'bicho' || !$('#quintal') || document.hidden) return; passaTempo(); medidores(); if (!ocupado && !espuma) humor(); if (performance.now() - salvo > 8000) guarda();
  if (m.dorme && m.sono >= 1) acorda(); else if (!modo && !m.dorme && !ocupado && !$('.balao') && performance.now() - pediuEm > 20000) pede();
}, 1000);
document.addEventListener('visibilitychange', () => { if (m?.nome && document.hidden) guarda() });

const comeca = Dino.start;
Dino.start = async () => { await leFoto().catch(() => {}); await comeca(); cartaz(); if (document.body.dataset.view === 'inicio' && ls.get('dino.tela') === 'bicho') abre('bicho') };
}
