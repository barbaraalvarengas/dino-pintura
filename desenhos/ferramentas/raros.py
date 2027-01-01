# Pinta os 8 dinos raros a partir dos desenhos já prontos (docs/img/*-so.webp -> docs/img/raro-*.webp) e faz o ícone.
# Cada região lisa do desenho ganha uma pintura nova; traço preto, olho, boca, dentes e unhas ficam como estão.
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import os
D = os.path.join(os.path.dirname(__file__), '../../docs')
R = np.random.default_rng(7)
def cor(*c): return np.array(c, float)
def rampa(t, cores):  # t de 0 a 1 -> cores em degradê
    t = np.clip(t, 0, 1) * (len(cores) - 1); c = np.array(cores, float)
    return np.stack([np.interp(t, range(len(cores)), c[:, i]) for i in range(3)], -1)
def nuvem(s, g):  # ruído macio de 0 a 1
    n = nd.gaussian_filter(R.random(s), g); return (n - n.min()) / (n.max() - n.min())
def cristal(s, n, cores):  # facetas
    p = R.random((n, 2)) * s; y, x = np.mgrid[:s[0], :s[1]]
    from scipy.spatial import cKDTree
    d, i = cKDTree(p).query(np.stack([y, x], -1), k=2); c = rampa(R.random(n), cores)[i[..., 0]]
    c[(d[..., 1] - d[..., 0]) < 2.6] = (255, 255, 255); return c
def lisa(*c): return lambda s, y, x: np.broadcast_to(cor(*c), (*s, 3)).copy()
def estrelas(im, mask, n, raios, cores, longe=6):  # brilhos de 4 pontas, dentro da região
    ok = nd.distance_transform_edt(mask); d = ImageDraw.Draw(im); usados = []
    for k in range(4000):
        if n <= 0: break
        r = R.uniform(*raios); y, x = R.integers(0, mask.shape[0]), R.integers(0, mask.shape[1])
        if ok[y, x] < r * .75 + 2 or any(np.hypot(y - a, x - b) < (r + c) * 1.1 + longe for a, b, c in usados): continue
        q = [(x + np.cos(a * np.pi / 4) * (r if a % 2 == 0 else r * .3), y + np.sin(a * np.pi / 4) * (r if a % 2 == 0 else r * .3)) for a in range(8)]
        d.polygon(q, fill=tuple(cores[n % len(cores)]) + (255,)); usados.append((y, x, r)); n -= 1
def raio(im, mask, n, tam, c):
    ok = nd.distance_transform_edt(mask); d = ImageDraw.Draw(im); usados = []; F = [(.1, -1), (-.55, .15), (-.08, .15), (-.25, 1), (.55, -.25), (.08, -.25), (.4, -1)]
    for k in range(6000):
        if n <= 0: break
        y, x = R.integers(0, mask.shape[0]), R.integers(0, mask.shape[1])
        if ok[y, x] < tam * .62 or any(np.hypot(y - a, x - b) < tam * 2.4 for a, b in usados): continue
        d.polygon([(x + a * tam, y + b * tam) for a, b in F], fill=c + (255,), outline=(18, 14, 24, 255), width=2); usados.append((y, x)); n -= 1
ARCO = [(255, 70, 90), (255, 150, 40), (255, 222, 50), (90, 210, 90), (60, 170, 255), (150, 90, 240), (255, 90, 190)]
def faixas(s, y, x):
    t = (x * .75 + y * .55) * 9.5; i = np.floor(t).astype(int) % 7; f = np.clip((t % 1 - .82) / .18, 0, 1)[..., None]; c = np.array(ARCO, float)
    return c[i] * (1 - f) + c[(i + 1) % 7] * f
def ouro(s, y, x): return rampa(np.abs(((x * 1.1 + y * .9) * 2.6) % 2 - 1) ** 1.6, [(247, 178, 18), (255, 200, 30), (255, 214, 60), (255, 246, 170)])
def espaco(s, y, x): return rampa(nuvem(s, 38) * .85 + y * .15, [(40, 60, 170), (60, 90, 225), (84, 70, 210), (150, 74, 215), (225, 90, 200)])
def fogo(s, y, x): return rampa(y * 1.25 - .1 + (nuvem(s, 13) - .5) * .8, [(255, 236, 90), (255, 190, 30), (255, 120, 20), (232, 40, 30)])
def granulado(im, mask, n, cores):  # confeitos coloridos (já no dobro do tamanho)
    ok = nd.distance_transform_edt(mask); d = ImageDraw.Draw(im); usados = []
    for k in range(9000):
        if n <= 0: break
        y, x = R.integers(0, mask.shape[0]), R.integers(0, mask.shape[1]); a = R.uniform(0, np.pi); e, g = 13, 5.5
        if ok[y, x] < 22 or any(np.hypot(y - p, x - q) < 54 for p, q in usados): continue
        p, q = (x - e * np.cos(a), y - e * np.sin(a)), (x + e * np.cos(a), y + e * np.sin(a)); c = cores[n % len(cores)] + (255,)
        d.line([p, q], fill=c, width=int(g * 2)); [d.ellipse([w[0] - g, w[1] - g, w[0] + g, w[1] + g], fill=c) for w in (p, q)]; usados.append((y, x)); n -= 1
def pirulito(s, y, x):
    t = ((x * 1.0 + y * .55) * 13) % 1; b = np.clip((np.abs(t - .5) - .25) / .03 + .5, 0, 1)[..., None]; return b * cor(255, 255, 255) + (1 - b) * cor(240, 40, 70)
# dino: referências de cor [região: cor no desenho], pinturas por região, enfeites
CREME, BRANCO, PRETO = (250, 235, 195), (250, 250, 250), (16, 16, 16)
FIXO = {'dente': CREME, 'branco': BRANCO}
DINOS = {
 'rex3': ({'corpo': (115, 208, 8), 'ponta': (255, 226, 30), 'boca': (180, 10, 10), 'lingua': (250, 85, 80)}, {'corpo': ouro, 'ponta': lisa(255, 251, 226)},
   lambda im, m: estrelas(im, m['corpo'], 9, (10, 20), [(255, 255, 255)])),
 'trice3': ({'corpo': (252, 122, 14), 'pinta': (195, 90, 25), 'babado': (255, 205, 35), 'lingua': (250, 110, 130)}, {'corpo': faixas, 'pinta': lisa(255, 255, 255), 'babado': lisa(255, 255, 255)},
   lambda im, m: None),
 'braquio3': ({'corpo': (200, 88, 232), 'barriga': (255, 226, 12), 'pinta': (255, 135, 12), 'boca': (215, 25, 20)}, {'corpo': espaco, 'barriga': lisa(170, 236, 255), 'pinta': lambda s, y, x: rampa((y * 26 + x * 7) % 1, [(255, 150, 90), (255, 214, 120), (255, 120, 140)])},
   lambda im, m: (estrelas(im, m['corpo'], 13, (7, 15), [(255, 255, 255), (255, 240, 150)]), estrelas(im, m['corpo'], 60, (2.5, 4), [(255, 255, 255)], 5))),
 'estego3': ({'corpo': (255, 230, 14), 'placa': (252, 12, 12), 'pinta': (10, 110, 225)}, {'corpo': lambda s, y, x: cristal(s, 85, [(120, 214, 250), (165, 232, 255), (205, 245, 255), (140, 200, 250)]), 'placa': lambda s, y, x: cristal(s, 120, [(70, 130, 245), (120, 110, 250), (180, 130, 255), (90, 180, 255)]), 'pinta': lisa(255, 255, 255)},
   lambda im, m: estrelas(im, m['placa'], 5, (8, 13), [(255, 255, 255)])),
 'ptero3': ({'corpo': (178, 72, 220), 'asa': (255, 226, 10), 'boca': (205, 30, 30), 'lingua': (245, 115, 130)}, {'corpo': lambda s, y, x: rampa(nuvem(s, 16) * 1.5 - .3, [(150, 20, 30), (205, 30, 30), (240, 70, 25), (255, 150, 30)]), 'asa': fogo},
   lambda im, m: estrelas(im, m['asa'], 6, (6, 10), [(255, 255, 230)])),
 'raptor3': ({'corpo': (255, 155, 12), 'risca': (215, 80, 14), 'barriga': (255, 245, 95), 'lingua': (252, 110, 150)}, {'corpo': lisa(74, 56, 140), 'risca': lambda s, y, x: rampa(x, [(60, 255, 210), (90, 255, 90), (240, 255, 60)]), 'barriga': lisa(255, 90, 210)},
   lambda im, m: None),
 'espino3': ({'corpo': (142, 208, 40), 'vela': (255, 112, 8), 'mancha': (32, 135, 55), 'barriga': (252, 226, 135), 'lingua': (250, 145, 150)}, {'corpo': lambda s, y, x: rampa(y, [(50, 160, 255), (40, 120, 245), (50, 90, 220)]), 'vela': lambda s, y, x: rampa(nuvem(s, 18), [(70, 70, 120), (98, 98, 160), (135, 135, 195)]), 'mancha': lisa(255, 222, 40), 'barriga': lisa(215, 240, 255)},
   lambda im, m: raio(im, m['vela'], 4, 22, (255, 226, 40))),
 'parassauro3': ({'corpo': (148, 212, 4), 'crista': (254, 122, 6), 'barriga': (255, 228, 36), 'lingua': (252, 140, 165)}, {'corpo': lambda s, y, x: rampa(nuvem(s, 26), [(255, 150, 205), (255, 172, 218), (255, 192, 228)]), 'crista': pirulito, 'barriga': lisa(190, 246, 226)},
   lambda im, m: granulado(im, m['corpo'], 70, [(255, 255, 255), (255, 214, 50), (70, 190, 255), (150, 90, 235), (80, 205, 120)])),
}
def pinta(k):
    refs, tinta, enfeite = DINOS[k]; im = Image.open(f'{D}/img/{k}-so.webp').convert('RGBA'); a = np.asarray(im).astype(float); s = a.shape[:2]; rgb, al = a[..., :3], a[..., 3]
    nomes = list(refs) + list(FIXO); c = np.array(list(refs.values()) + list(FIXO.values()), float); V = rgb.max(-1)
    q = ((rgb[:, :, None] - c) ** 2).sum(-1).argmin(-1); claro = (V > 150) & (al > 200)
    if 'boca' in refs: claro |= (V > 120) & (al > 200) & (q == nomes.index('boca'))
    if k == 'espino3': claro |= (V > 100) & (al > 200) & (q == nomes.index('mancha')) & (rgb[..., 1] > rgb[..., 0] + 40)
    # cada pedaço cercado de traço: tira respingos de cor nas bordas
    borda = nd.distance_transform_edt(claro) < 2.2; seguro = claro & ~borda
    i = nd.distance_transform_edt(~seguro, return_distances=False, return_indices=True); q = q[i[0], i[1]]; base = rgb[i[0], i[1]].max(-1)
    if k == 'estego3':  # a boca é do mesmo vermelho das placas
        L, n = nd.label((q == 1) & claro)
        for j in range(1, n + 1):
            y, x = np.where(L == j)
            if x.mean() > s[1] * .88: q[L == j] = nomes.index('branco')
    if k == 'trice3': q[(q == nomes.index('babado')) & (np.arange(s[1]) > s[1] * .88)] = 0  # o bico
    luz = np.clip(V / np.maximum(base, 1), 0, 1)[..., None]; luz = np.where(luz > .93, 1, luz); y, x = np.mgrid[:s[0], :s[1]] / max(s); saida = rgb.copy(); m = {}
    fundo = Image.new('RGBA', im.size)
    for n, f in tinta.items():
        w = q == nomes.index(n); m[n] = w & claro; saida[w] = f(s, y, x)[w]
    img = Image.fromarray(np.dstack([saida, np.full(s, 255)]).astype('uint8'), 'RGBA').resize((s[1] * 2, s[0] * 2), Image.LANCZOS)
    m2 = {n: np.kron(v, np.ones((2, 2))).astype(bool) for n, v in m.items()}
    global R; R = np.random.default_rng(11); 
    m2 = {n: nd.binary_erosion(v, iterations=2) for n, v in m2.items()}; grande(enfeite, img, m2)
    novo = np.asarray(img.resize(im.size, Image.LANCZOS))[..., :3].astype(float); troca = np.isin(q, [nomes.index(n) for n in tinta])[..., None]
    fim = np.where(troca, novo * luz, rgb); Image.fromarray(np.dstack([fim, al]).clip(0, 255).astype('uint8'), 'RGBA').save(f'{D}/img/raro-{k}.webp', quality=88, method=6)
def grande(enfeite, img, m):  # os enfeites são desenhados no dobro do tamanho, para saírem lisos
    global estrelas, raio; e, r = estrelas, raio
    estrelas = lambda im, k, n, rs, c, longe=6: e(im, k, n, (rs[0] * 2, rs[1] * 2), c, longe * 2); raio = lambda im, k, n, t, c: r(im, k, n, t * 2, c)
    try: enfeite(img, m)
    finally: estrelas, raio = e, r
def icone():  # a cabeça do tricerátops, inteira dentro do quadrado
    t = Image.open(f'{D}/img/trice3-so.webp').convert('RGBA'); w, h = t.size; f = Image.new('RGBA', (1024, 1024), (110, 205, 245, 255)); d = ImageDraw.Draw(f)
    for i in range(12):
        a, b = i * np.pi / 6, (i + .5) * np.pi / 6; d.polygon([(512, 560), (512 + 1200 * np.cos(a), 560 + 1200 * np.sin(a)), (512 + 1200 * np.cos(b), 560 + 1200 * np.sin(b))], fill=(138, 218, 250, 255))
    e = 960 / (w * .53); t = t.resize((round(w * e), round(h * e)), Image.LANCZOS); f.paste(t, (round(1024 - 30 - w * e), 62), t)
    for n in (180, 192, 512): f.convert('RGB').resize((n, n), Image.LANCZOS).save(f'{D}/icon-{n}.png', optimize=True)
if __name__ == '__main__':
    for k in DINOS: pinta(k)
    icone()
