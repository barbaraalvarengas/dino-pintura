// Figuras das palavras (papel de 200x200) e lista de palavras por nível.
const only = d => dinoSVG({ shapes: d.shapes.slice(4).filter(([p]) => !p.includes('c-60 0-70-80')) }, true);
const inner = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const rabo = () => { // braquiossauro em branco, só com o rabo colorido
  const d = { shapes: DINOS[1].shapes.slice(5, -1) };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 60 1340 1060" stroke="${INK}" stroke-width="18" stroke-linejoin="round" stroke-linecap="round"><clipPath id="so-rabo"><path d="M0 400H455V1000H0Z"/></clipPath>${inner(dinoSVG(d, false))}<g clip-path="url(#so-rabo)">${inner(dinoSVG({ shapes: [[d.shapes[2][0], '#ff5a5a']] }, true))}</g><path d="M200 330V560M110 470L200 570L290 470" fill="none" stroke="#ff5a5a" stroke-width="44"/></svg>`;
};
const PICS = {
  sol: st([0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M88 40L100 10L112 40Z" fill="#ff8a2b" transform="rotate(${a} 100 100)"/>`).join('') + pt(el(100, 100, 52), '#ffd23f') + '<path d="M82 92v8M118 92v8M82 114q18 18 36 0" fill="none"/>'),
  lua: st(pt('M122 16C60 20 24 62 30 112C36 164 88 194 138 176C158 169 172 156 180 140C132 148 96 122 92 84C89 54 102 30 122 16Z', '#ffe08a') + pt(el(62, 104, 9), '#f5c451') + pt(el(94, 150, 11), '#f5c451') + pt('M150 40L156 56L172 58L160 69L164 86L150 77L136 86L140 69L128 58L144 56Z', '#fff')),
  uva: st(pt('M100 52Q98 30 112 12', 'none') + pt('M104 40C126 14 160 18 176 40C156 58 124 60 104 40Z', '#57b04a') + [[58, 74], [100, 70], [142, 74], [78, 106], [122, 106], [100, 140], [60, 110], [140, 110], [80, 140], [120, 140], [100, 170]].map(([x, y]) => pt(el(x, y, 22), '#8d5fd3')).join('')),
  bola: st(pt(el(100, 100, 82), '#fff') + pt('M100 18C60 40 50 80 100 100C120 60 118 34 100 18Z', '#ff4b4b') + pt('M181 94C150 64 116 66 100 100C140 124 166 120 181 94Z', '#ffd23f') + pt('M144 169C152 130 136 104 100 100C94 140 112 164 144 169Z', '#5bb8e8') + pt('M44 160C82 158 104 138 100 100C58 98 38 120 44 160Z', '#6cc24a')),
  casa: st(pt('M134 30H158V70H134Z', '#9a5f35') + pt('M36 88H164V180H36Z', '#ffe9a8') + pt('M14 96L100 20L186 96Z', '#ff5a5a') + pt('M84 180V126Q100 112 116 126V180Z', '#9a5f35') + pt('M48 112H72V136H48ZM128 112H152V136H128Z', '#5bb8e8')),
  bolo: st(pt('M94 30H106V66H94Z', '#5bb8e8') + pt('M100 28C86 18 98 8 100 2C104 8 114 18 100 28Z', '#ffd23f') + pt('M30 90H170V168Q100 190 30 168Z', '#c98a55') + pt('M30 90Q30 64 100 62Q170 64 170 90V108Q160 128 148 110Q136 136 120 112Q104 140 88 112Q74 134 60 110Q44 128 30 108Z', '#ff9ac0') + pt(el(62, 82, 7), '#ff4b4b') + pt(el(138, 82, 7), '#ff4b4b')),
  sapo: st(pt('M20 170C10 140 40 120 60 130L70 178H26ZM180 170C190 140 160 120 140 130L130 178H174Z', '#4f9e4b') + pt('M34 110C34 60 166 60 166 110C170 160 140 182 100 182C60 182 30 160 34 110Z', '#6cc24a') + pt(el(62, 56, 26), '#6cc24a') + pt(el(138, 56, 26), '#6cc24a') + pt(el(62, 54, 13), '#fff') + pt(el(138, 54, 13), '#fff') + pt(el(63, 55, 5), INK) + pt(el(137, 55, 5), INK) + pt('M56 104Q100 140 144 104', 'none') + pt('M66 150Q100 128 134 150Q124 182 100 182Q76 182 66 150Z', '#e4f7b8')),
  pato: st(pt('M84 168V190M112 168V190M74 190H96M102 190H124', 'none') + pt('M28 104C54 120 74 108 92 104C82 92 76 78 80 58C86 26 134 22 146 54C152 74 142 88 134 98C160 118 154 170 102 172C52 174 26 144 28 104Z', '#ffd23f') + pt('M145 54Q176 50 184 66Q168 80 145 74Z', '#ff8a2b') + pt(el(118, 54, 6, 8), INK) + pt('M66 126Q96 112 122 126Q112 156 86 152Q70 148 66 126Z', '#ffb03a')),
  rabo: rabo(),
  ninho: st(pt(el(66, 84, 26, 34), '#fff6dc') + pt(el(134, 84, 26, 34), '#fff6dc') + pt(el(100, 76, 28, 38), '#d9f3ff') + pt('M12 98Q100 124 188 98Q190 172 100 178Q10 172 12 98Z', '#b57a4a') + pt('M24 122Q60 146 104 134M80 158Q130 166 172 128M110 124L150 146M40 150L74 138', 'none')),
  dente: st(pt('M100 40C124 14 176 20 176 70C176 110 160 120 154 160C150 188 130 190 126 160C122 130 78 130 74 160C70 190 50 188 46 160C40 120 24 110 24 70C24 20 76 14 100 40Z', '#fff') + '<path d="M78 76v8M122 76v8M80 98q20 18 40 0" fill="none"/>'),
  peixe: st(pt('M136 100L188 56Q176 100 188 146Z', '#ff8a2b') + pt('M76 52Q100 14 126 60ZM80 150Q100 182 120 142Z', '#ff8a2b') + pt('M12 102C40 34 118 40 148 100C118 164 40 168 12 102Z', '#5bb8e8') + pt('M74 58Q98 100 74 146', 'none') + pt(el(48, 88, 7, 9), INK) + pt('M26 118Q38 126 50 118', 'none')),
  lava: st(pt('M20 130C20 96 60 104 66 70C70 44 92 50 92 74C94 96 112 92 112 60C112 20 146 22 146 58C146 100 186 96 184 136C182 176 140 184 100 184C56 184 20 172 20 130Z', '#ff5a2b') + pt('M46 142C50 122 80 130 90 116C100 108 116 126 134 118C156 116 164 136 154 150C138 168 54 170 46 142Z', '#ffd23f') + pt(el(40, 70, 12), '#ff8a2b') + pt(el(172, 48, 10), '#ff8a2b') + pt(el(78, 24, 9), '#ffd23f')),
  arvore: st(pt('M84 190Q92 150 84 116H116Q108 150 116 190Z', '#9a5f35') + pt('M100 14C130 10 146 32 142 48C176 48 188 84 166 104C158 134 120 134 104 122C78 138 40 130 36 104C10 86 24 48 58 48C56 28 74 12 100 14Z', '#57b04a') + pt(el(70, 80, 10), '#ff4b4b') + pt(el(126, 72, 10), '#ff4b4b') + pt(el(102, 104, 10), '#ff4b4b')),
  dino: only(DINOS[0]),
  ovo: STICKERS.ovo, flor: STICKERS.flor, osso: STICKERS.osso, pata: STICKERS.pegada, folha: STICKERS.folha, coroa: STICKERS.coroa,
  estrela: STICKERS.estrela, vulcao: STICKERS.vulcao, coracao: STICKERS.coracao, oculos: STICKERS.oculos, chapeu: STICKERS.cartola,
};
// palavra, figura, nível
const WORDS = [
  ...'OVO SOL LUA UVA DINO PATA BOLA CASA BOLO FLOR'.split(' ').map(w => [w, w.toLowerCase(), 1]),
  ...'OSSO LAVA SAPO PATO RABO NINHO FOLHA COROA DENTE PEIXE'.split(' ').map(w => [w, w.toLowerCase(), 2]),
  ['ESTRELA', 'estrela', 3], ['VULCÃO', 'vulcao', 3], ['CORAÇÃO', 'coracao', 3], ['ÓCULOS', 'oculos', 3], ['CHAPÉU', 'chapeu', 3], ['ÁRVORE', 'arvore', 3],
].map(([t, k, n]) => ({ t, k, n }));
// figuras parecidas demais para aparecerem juntas
const TWINS = [['ovo', 'ninho'], ['lava', 'vulcao'], ['dino', 'rabo'], ['pata', 'pato']];
