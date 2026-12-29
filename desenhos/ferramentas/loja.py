# Loja do Meu Dino: recorta uma folha com 6 itens (2 fileiras de 3, fundo branco) em docs/img/loja-<nome>.webp
# Uso, da raiz: python3 desenhos/ferramentas/loja.py folha.png [--furos] nome1 ... nome6   (ordem: fileira de cima, depois a de baixo; --furos: branco cercado também é fundo)
import sys, numpy as np
from PIL import Image
import scipy.ndimage as nd
a = [v for v in sys.argv[1:] if v != '--furos']; furos = '--furos' in sys.argv; f, nomes = a[0], a[1:]
im = np.asarray(Image.open(f).convert('RGB')).astype(float); H, W = im.shape[:2]
claro = im.min(2) > 225; l, k = nd.label(claro); t = np.bincount(l.ravel()); beira = set(np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]])) - {0}
fundo = np.isin(l, [i for i in range(1, k + 1) if i in beira or (furos and t[i] > 150)])
obj, n = nd.label(nd.binary_dilation(~fundo, iterations=3)); t = np.bincount(obj.ravel()); bons = [i for i in range(1, n + 1) if t[i] > 3000]
# pedaços soltos do mesmo item (as bolhas de sabão): junta pelo quadro da folha em que estão
for i in bons if len(bons) > len(nomes) else []:
    y, x = nd.center_of_mass(obj == i); q = int(y // (H / 2)) * 3 + int(x // (W / 3)); obj[obj == i] = n + 1 + q
if len(bons) > len(nomes): bons = [i for i in np.unique(obj) if i > n]
assert len(bons) == len(nomes), f'achei {len(bons)} itens, esperava {len(nomes)}'
c = {i: nd.center_of_mass(obj == i) for i in bons}; bons.sort(key=lambda i: (c[i][0] > H / 2, c[i][1]))
# borda suave: junto do fundo, o quanto o ponto é escuro vira opacidade, na cor do contorno
perto = nd.binary_dilation(fundo, iterations=3) & ~fundo; al = np.where(fundo, 0., 1.); al[perto] = np.clip((255 - im.min(2)[perto]) / 215, 0, 1)
cor = im.copy(); mist = perto & (al < 1); cor[mist] = np.clip((im[mist] - 255 * (1 - al[mist][:, None])) / np.maximum(al[mist][:, None], .05), 0, 255)
rgba = np.dstack([cor, al * 255]).clip(0, 255).astype('uint8')
for i, nome in zip(bons, nomes):
    r = rgba.copy(); r[obj != i, 3] = 0; q = Image.fromarray(r); x0, y0, x1, y1 = q.getchannel('A').getbbox(); q = q.crop((x0 - 4, y0 - 4, x1 + 4, y1 + 4)); q.thumbnail((440, 440), Image.LANCZOS)
    q.save(f'docs/img/loja-{nome}.webp', quality=88, method=6); print(nome, q.size)
