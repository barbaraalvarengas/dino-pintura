/* ---------- inglês: ouve a palavra e toca na figura. A voz é gravada (img/ingles.json, feita por desenhos/ferramentas/vozes.py), nunca a do aparelho ---------- */
{
const $ = s => document.querySelector(s), { ls, snd, abre, mix } = Dino;
const TEMAS = { // palavra em inglês : figura
  animais: 'cat:gato frog:sapo duck:pato bear:urso fish:peixe pig:porco cow:vaca mouse:rato lion:leao bee:abelha rabbit:coelho snake:cobra turtle:tartaruga sheep:ovelha zebra:zebra panda:panda elephant:elefante giraffe:girafa butterfly:borboleta penguin:pinguim whale:baleia octopus:polvo dinosaur:dino snail:caracol crocodile:jacare ladybug:joaninha seal:foca',
  cores: 'red blue green yellow orange pink purple black white brown',
  numeros: 'one two three four five six seven eight nine ten',
  comidas: 'apple:maca banana:banana cake:bolo milk:leite egg:ovo bread:pao cheese:queijo carrot:cenoura strawberry:morango grapes:uva watermelon:melancia corn:milho pear:pera pineapple:abacaxi popcorn:pipoca ice_cream:sorvete lollipop:pirulito coconut:coco',
  casa: 'ball:bola house:casa book:livro bed:cama key:chave door:porta chair:cadeira table:mesa box:caixa cup:copo clock:relogio pencil:lapis window:janela robot:robo kite:pipa balloon:balao gift:presente bell:sino candle:vela fork:garfo plate:prato sofa:sofa scissors:tesoura hammer:martelo ladder:escada map:mapa suitcase:mala castle:castelo',
  natureza: 'sun:sol moon:lua star:estrela flower:flor tree:arvore cloud:nuvem fire:fogo leaf:folha rock:pedra ice:gelo bone:osso volcano:vulcao island:ilha mushroom:cogumelo planet:planeta nest:ninho',
  transporte: 'car:carro bus:onibus boat:barco train:trem airplane:aviao rocket:foguete motorcycle:moto wheel:roda spaceship:nave',
  corpo: 'hand:mao foot:pe eye:olho mouth:boca tooth:dente heart:coracao hat:chapeu sock:meia shirt:blusa boot:bota glove:luva crown:coroa ring:anel sunglasses:oculos',
};
const CORES = ['#ee2f2a', '#2f7fe0', '#3faa3c', '#ffd51f', '#ff8a1a', '#ff86c0', '#8d4fd0', '#1d1b22', '#ffffff', '#8a5530']; // na ordem de TEMAS.cores
const tinta = c => `<svg viewBox="0 0 200 200" stroke="#2b2230" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path fill="${c}" d="M22 62C14 34 44 22 62 32C74 8 112 8 122 28C146 12 182 28 176 56C192 66 190 92 176 98V132Q176 145 164 145T152 132V116Q152 106 143 106T134 116V172Q134 187 120 187T106 172V122Q106 112 97 112T88 122V142Q88 154 77 154T66 142V114Q66 105 57 105T48 112V118Q47 128 37 127T27 116V98C8 92 8 70 22 62Z"/><path d="M44 62Q48 46 64 46" fill="none" stroke="#fff" stroke-width="9" opacity="${c === '#ffffff' ? 0 : .75}"/></svg>`; // tinta derramando
for (const t in TEMAS) TEMAS[t] = TEMAS[t].split(' ').map((p, i) => { const [w, k] = p.split(':'), en = w.replace('_', ' '); return { en, svg: k ? PICS[k] : t === 'cores' ? tinta(CORES[i]) : `<b class="numero">${i + 1}</b>` } });
$('#devagar-en').innerHTML = PICS.tartaruga;
const ELOGIOS = ['very good!', 'good job!', 'great!', 'well done!'], COMECA = 7, MAIS = 6; // palavras de cada tema no começo; a cada quantos acertos de primeira entra mais uma em cada tema
let certas = Math.max(0, parseInt(ls.get('dino.en'), 10) || 0), atual = null, tema = '', erros = 0, livre = false, recentes = [], volta = [], tempos = []; // volta: palavras erradas, que aparecem de novo logo depois
const depois = (f, ms) => tempos.push(setTimeout(f, ms)), para = () => { tempos.forEach(clearTimeout); tempos = [] };
const diz = (...l) => Dino.voz(l);
$('[data-go=ingles] span').innerHTML = `<div class="ola">${PICS.gato}<i class="letra">CAT</i></div>`;
Dino.ingles = () => { recentes = []; volta = []; tema = ''; abre('escuta'); nova() }; // sem escolher nada: todos os temas misturados
$('#sair-en').addEventListener('click', () => { snd.tap(); abre('inicio') });
const antes = Dino.aoAbrir; Dino.aoAbrir = v => { antes?.(v); para(); Dino.voz([]); if (v === 'escuta') Dino.voz.carrega() };

const nova = () => {
  para(); erros = 0; Dino.ovo(); const pool = t => TEMAS[t].slice(0, COMECA + Math.floor(certas / MAIS)); volta.forEach(v => v.falta--);
  const r = volta.find(v => v.falta <= 0); if (r) { volta = volta.filter(v => v !== r); atual = r.w; tema = r.tema }
  else { tema = mix(Object.keys(TEMAS).filter(t => t !== tema))[0]; atual = mix(pool(tema).filter(w => !recentes.includes(w.en) && !volta.some(v => v.w === w)))[0] || mix(pool(tema))[0] }
  recentes = [...recentes, atual.en].slice(-20);
  const ops = mix([atual, ...mix(pool(tema).filter(w => w !== atual)).slice(0, 2)]); // as outras são do mesmo tema: precisa entender a palavra
  const p = $('#palavra-en'); p.hidden = true; p.textContent = atual.en.toUpperCase(); p.style.setProperty('--n', Math.max(4, atual.en.length));
  $('#figs-en').innerHTML = ops.map(w => `<button data-w="${w.en}" aria-label="Figura">${w.svg}</button>`).join('');
  livre = true; depois(() => diz(atual.en), 350);
};
$('#fala-en').addEventListener('click', () => { if (atual) diz(atual.en) });
$('#devagar-en').addEventListener('click', () => { if (atual) diz(atual.en + '~') });
$('#figs-en').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !livre || b.classList.contains('nao')) return;
  if (b.dataset.w !== atual.en) {
    b.classList.add('nao'); b.insertAdjacentHTML('beforeend', `<em>${b.dataset.w.toUpperCase()}</em>`); snd.undo(); para(); if (!erros++) volta.push({ w: atual, tema, falta: 3 }); // aqui não há castigo: ele ainda está aprendendo
    depois(() => diz(b.dataset.w, 450, atual.en + '~'), 350); if (erros === 2) $(`#figs-en [data-w="${atual.en}"]`).classList.add('mexe'); return;
  }
  livre = false; para(); b.classList.remove('mexe'); b.classList.add('sim'); if (!erros) { certas++; if (!Dino.infinito) ls.set('dino.en', certas) }
  const choca = Dino.quebra(); snd.yay(); $('#palavra-en').hidden = false; // a palavra escrita só aparece depois de acertar
  depois(() => diz(atual.en, mix(ELOGIOS)[0]), 450); depois(() => choca ? Dino.nasceu(nova) : nova(), 3300);
});
}
