/* ---------- lojinha do Meu Dino: o que se vende, quanto custa e onde cada coisa fica no corpo de cada dinossauro ---------- */
const XAROPE = st(pt('M70 14H122V46H70Z', '#fff') + pt('M76 46H116V62Q144 70 144 96V172Q144 188 128 188H64Q48 188 48 172V96Q48 70 76 62Z', '#c4683a') + pt('M48 98H144V156H48Z', '#fff') + `<path d="M96 108V146M77 127H115" stroke="#ff4b4b" stroke-width="15"/>` + pt('M158 116Q144 92 158 72Q172 60 184 74Q194 96 174 114L176 180Q168 190 162 180Z', '#c9c4d8') + pt(el(170, 90, 10, 14), '#ff5d9a'));
const TERMOMETRO = st('<g transform="rotate(-62 100 100)">' + pt('M86 24Q86 8 100 8T114 24V128Q130 138 130 158A30 30 0 0 1 70 158Q70 138 86 128Z', '#fff') + pt(el(100, 158, 15), '#ff4b4b') + '<path d="M100 150V56" stroke="#ff4b4b" stroke-width="11"/></g>');
const LOJA = (() => {
  const L = { ABAS: { comida: 'COMIDAS', cabeca: 'CHAPÉUS', enfeite: 'ENFEITES', brinca: 'BRINQUEDOS', quintal: 'QUINTAL', cenario: 'PASSEIOS', remedio: 'REMÉDIO' }, ITENS: {} };
  const poe = (aba, l) => l.forEach(([id, nome, preco, o]) => L.ITENS[id] = { id, aba, nome, preco, fig: `<img alt="" draggable="false" src="img/loja-${id}.webp">`, ...o });
  // come: quem gosta (vazio: todos). enche e alegra: de 0 a 1. doce: em excesso dá dor de barriga
  poe('comida', [['espetinho', 'ESPETINHO', 3, { come: 'carne', enche: .5, alegra: .15 }], ['camarao', 'CAMARÃO', 3, { come: 'peixe', enche: .5, alegra: .15 }], ['melancia', 'MELANCIA', 3, { come: 'fruta', enche: .5, alegra: .15 }], ['sorvete', 'SORVETE', 4, { enche: .25, alegra: .3, doce: true }], ['pizza', 'PIZZA', 5, { enche: .6, alegra: .3 }], ['bolo', 'BOLO', 6, { enche: .35, alegra: .45, doce: true }]]);
  // r: altura dividida pela largura do desenho; escala: tamanho em relação à cabeça
  poe('cabeca', [['bone', 'BONÉ', 8, { r: .841 }], ['festa', 'FESTA', 8, { r: 1.268, escala: .8, fala: 'Chapéu de festa' }], ['cowboy', 'COWBOY', 12, { r: .609, escala: 1.25, fala: 'Chapéu de cáubói' }], ['pirata', 'PIRATA', 15, { r: .882, escala: 1.12, base: .62, fala: 'Chapéu de pirata' }], ['astronauta', 'ASTRONAUTA', 20, { r: .898, fala: 'Capacete de astronauta' }], ['coroa', 'COROA', 30, { r: .759, base: .9 }]].map(([a, b, c, o]) => [a, b, c, { ...o, usa: 'cabeca' }]));
  poe('enfeite', [['redondos', 'ÓCULOS', 8, { usa: 'olho', cor: '#ffd800', fala: 'Óculos redondos' }], ['sol', 'ÓCULOS DE SOL', 10, { usa: 'olho', cor: '#ff3b30' }], ['estrela', 'ESTRELA', 12, { usa: 'olho', cor: '#c04dff', fala: 'Óculos de estrela' }], ['gravata', 'GRAVATA', 8, { usa: 'pescoco', meio: .5 }], ['cachecol', 'CACHECOL', 10, { usa: 'pescoco', escala: 1.15, meio: .3 }], ['medalha', 'MEDALHA', 20, { usa: 'pescoco', escala: .8, meio: .1 }]]);
  poe('brinca', [['bolhas', 'BOLHAS', 10, { fala: 'Bolhas de sabão' }], ['futebol', 'BOLA', 12, { fala: 'Bola de futebol' }], ['pipa', 'PIPA', 12], ['ursinho', 'URSINHO', 15], ['tambor', 'TAMBOR', 15], ['skate', 'SKATE', 25, { fala: 'Isqueite' }]]);
  // lugar: onde aparece (meio e pé, de 0 a 1); alto: altura em relação ao quintal
  poe('quintal', [['flores', 'FLORES', 8, { lugar: [.3, .95], alto: .22, r: 1.126 }], ['caminha', 'CAMINHA', 15, { lugar: [.14, .96], alto: .32, r: 1.029 }], ['balanco', 'BALANÇO', 20, { lugar: [.88, .77], alto: .52, r: 1.009 }], ['piscina', 'PISCINA', 20, { lugar: [.84, .95], alto: .25, r: .759 }], ['escorregador', 'ESCORREGADOR', 25, { lugar: [.7, .76], alto: .4, r: .884 }], ['casinha', 'CASINHA', 40, { lugar: [.14, .75], alto: .48, r: .914 }]]);
  // passeios: a figura é img/cena-<nome>.webp (4:3, chão a partir de uns 65% da altura). O primeiro é a casa dele, de graça
  poe('cenario', [['sala', 'CASA', 0], ['praia', 'PRAIA', 20, { la: 'na praia' }], ['parque', 'PARQUE', 25, { fala: 'Parque dos dinossauros', la: 'no parque dos dinossauros' }], ['neve', 'NEVE', 25, { la: 'na neve' }], ['cachoeira', 'CACHOEIRA', 25, { la: 'na cachoeira' }], ['vulcao', 'VULCÃO', 30, { la: 'no vulcão' }]]); Object.values(L.ITENS).filter(i => i.aba === 'cenario').forEach(i => { i.fundo = `url(img/cena-${i.id}.webp)`; i.fig = `<div class="cena" style="background-image:${i.fundo}"></div>` });
  poe('remedio', [['xarope', 'REMÉDIO', 4, { fig: XAROPE }]]);
  // x, y (% do desenho), largura (% da largura), giro. Confira com desenhos/ferramentas/prova.py
  // a casa: um cômodo para cada cuidado, na ordem das setinhas. pos: parte da imagem que aparece (em pé corta os lados, deitado corta em cima e embaixo)
  // toque: lugares do desenho que respondem ao dedo [esquerda, alto, direita, pé, de 0 a 1]. cama: onde ele deita [meio, pé, largura]
  L.LAR = 'sala'; L.COMODOS = {
    cozinha: { nome: 'COZINHA', cuida: 'fome', pos: [8, 65], toque: { geladeira: [.03, .1, .23, .69] } },
    banheiro: { nome: 'BANHEIRO', cuida: 'banho', pos: [100, 65], toque: { privada: [.11, .31, .27, .7], pia: [.36, .35, .61, .7], chuveiro: [.725, .04, 1, .67] } },
    sala: { nome: 'SALA', cuida: 'alegria', pos: [50, 42], toque: { sofa: [.325, .25, .73, .605] } },
    quarto: { nome: 'QUARTO', cuida: 'sono', pos: [0, 50], toque: { cama: [0, .26, .3, .7], bau: [.565, .375, .77, .625], armario: [.775, .03, 1, .64] }, cama: [.155, .6, .27] },
    selva: { nome: 'QUINTAL', pos: [50, 72], toque: {} },
  }; for (const k in L.COMODOS) L.COMODOS[k].fundo = `url(img/cena-${k}.webp)`;
  L.TOPO = { rex3: [66, 5, 36, 4], braquio3: [23, 3, 30, -4], trice3: [71, 6, 26, 0], estego3: [85, 37, 19, 4], ptero3: [49, 21, 19, -14], anquilo3: [18, 33, 24, -8], parassauro3: [18, 18, 22, -22], espino3: [25, 15, 20, 0], paqui3: [23, 4, 30, 0], raptor3: [20, 4, 25, 0], plesio3: [18, 5, 21, 0], diplodoco: [18.5, 3, 20, 0], alossauro: [19, 8, 20, 0] };
  L.PESCOCO = { rex3: [67, 50, 24, 0], braquio3: [23, 33, 24, 0], trice3: [70, 75, 18, 0], estego3: [79, 60, 13, 0], ptero3: [50, 56, 13, 0], anquilo3: [23, 75, 16, 0], parassauro3: [23, 45, 17, 0], espino3: [31, 43, 15, 0], paqui3: [26, 51, 19, 0], raptor3: [29, 37, 16, 0], plesio3: [25, 40, 14, 0], diplodoco: [9, 30, 16, 0], alossauro: [29, 33, 15, 0] };
  // medalha: a fita dá a volta no pescoço. Uma ponta (x, y), a outra (x, y), meio da medalha (x, y) e raio (% da largura)
  L.MEDALHA = { rex3: [49.5, 36, 71, 46, 63.5, 66, 5], braquio3: [32.5, 29, 14, 30, 19, 46, 5], trice3: [58.5, 66, 73, 69, 66.5, 87, 3.8], estego3: [75.5, 45, 81, 56, 79.5, 74, 3.4], ptero3: [44.5, 54, 55.5, 50, 49.5, 73, 3.1], anquilo3: [22, 67, 35.5, 72, 28.5, 90, 3.6], parassauro3: [27, 42, 16, 43, 21, 58, 4], espino3: [38, 38, 28.5, 41, 33, 57, 3.6], paqui3: [33, 37, 19.5, 47, 26, 62, 4.2], raptor3: [36, 30, 24, 34, 29, 48, 3.8], plesio3: [32, 32, 22, 36, 29, 57, 3.7], diplodoco: [3.5, 28, 13.5, 28, 8, 42, 3.7], alossauro: [40, 20, 28, 31, 36, 50, 3.6] };
  // óculos: onde acaba a haste, atrás da cabeça (x, %)
  L.HASTE = { rex3: 51.3, braquio3: 35.1, trice3: 62.5, estego3: 76.9, ptero3: 58.8, anquilo3: 33.7, parassauro3: 30.1, espino3: 34.8, paqui3: 32.6, raptor3: 33.8, plesio3: 27.6, diplodoco: 12.2, alossauro: 30.5 };
  // capacete: meio do vidro e largura
  L.CAPACETE = { rex3: [73, 24, 74], braquio3: [21, 15, 47], trice3: [78, 48, 52], estego3: [88, 49, 33], ptero3: [47, 37, 40], anquilo3: [17, 53, 40], parassauro3: [17, 28, 42], espino3: [21, 27, 48], paqui3: [20, 30, 50], raptor3: [18, 16, 44], plesio3: [15, 20, 38], diplodoco: [21, 12, 34], alossauro: [17, 21, 42] };
  return L;
})();
