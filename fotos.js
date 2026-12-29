// Desenhos prontos (imagens em docs/img): <id>-linha.png para pintar, <id>-mini.png no cartão ainda sem pintar, <id>-cor.webp no quebra-cabeça, <id>-so.webp só o bicho.
// troca: o desenho antigo que ele substitui (que continua abrindo as pinturas já salvas). Sem troca: espécie nova, precisa de fala (o nome completo). As cenas (festa etc.) só aparecem na Pintura.
const FOTOS = [
  { id: 'rex3', troca: 'rex2' },
  { id: 'braquio3', troca: 'braquio2' },
  { id: 'trice3', troca: 'trice2' },
  { id: 'estego3', troca: 'estego2' },
  { id: 'ptero3', troca: 'ptero2' },
  { id: 'bebe3', troca: 'bebe2' },
  { id: 'anquilo3', troca: 'anquilo' },
  { id: 'parassauro3', troca: 'parassauro' },
  { id: 'espino3', troca: 'espino' },
  { id: 'paqui3', troca: 'paqui' },
  { id: 'raptor3', troca: 'raptor' },
  { id: 'plesio3', troca: 'plesio' },
  { id: 'diplodoco', fala: 'Diplodoco' },
  { id: 'alossauro', fala: 'Alossauro' },
  { id: 'festa3', troca: 'festa' },
  { id: 'familia3', troca: 'familia' },
  { id: 'espaco3', troca: 'espaco' },
];
for (const f of FOTOS) {
  const velho = PAGINAS.find(d => d.id === f.troca), novo = { nome: velho?.nome, fala: velho?.fala, ...f, base: velho?.base || f.troca || f.id, foto: true };
  if (!velho) { PAGINAS.splice(DINOS.length, 0, novo); DINOS.push(novo); continue }
  ANTIGOS.push(velho); PAGINAS[PAGINAS.indexOf(velho)] = novo;
  if (DINOS.includes(velho)) DINOS[DINOS.indexOf(velho)] = novo;
}
for (const d of DINOS) if (!/beb/i.test(d.fala)) d.nome = d.fala.toUpperCase(); // o nome de verdade, inteiro: ele conhece todos
const capaBranca = d => d.foto ? `<img alt="" src="img/${d.id}-mini.png">` : dinoSVG(d, false);
const capa = d => d.foto ? `<img alt="" src="img/${d.id}-cor.webp">` : dinoSVG(d, true);
