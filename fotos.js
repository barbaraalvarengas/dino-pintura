// Desenhos prontos (imagens em docs/img): <id>-linha.png para pintar, <id>-cor.webp no cartão, <id>-so.webp só o bicho.
// troca: o desenho antigo que ele substitui (que continua abrindo as pinturas já salvas). Sem troca: espécie nova, precisa de nome e fala.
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
  { id: 'diplodoco', nome: 'DIPLO', fala: 'Diplodoco' },
  { id: 'alossauro', nome: 'ALO', fala: 'Alossauro' },
];
for (const f of FOTOS) {
  const i = DINOS.findIndex(d => d.id === f.troca), velho = DINOS[i], novo = { nome: velho?.nome, fala: velho?.fala, ...f, base: velho?.base || f.troca || f.id, foto: true };
  if (velho) { ANTIGOS.push(velho); DINOS[i] = novo; PAGINAS[PAGINAS.indexOf(velho)] = novo } else { PAGINAS.splice(DINOS.length, 0, novo); DINOS.push(novo) }
}
const capa = d => d.foto ? `<img alt="" src="img/${d.id}-cor.webp">` : dinoSVG(d, true);
