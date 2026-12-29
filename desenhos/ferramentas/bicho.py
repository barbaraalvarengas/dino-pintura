# Meu Dino: faz docs/img/<id>-bicho.png (só as linhas do bicho, grande, sem cenário) a partir de -linha.png, -cor.webp e -so.webp. Uso, da raiz: python3 desenhos/ferramentas/bicho.py id [id...]
import sys, numpy as np
from PIL import Image
import scipy.ndimage as nd
from scipy.signal import fftconvolve
W, H = 1600, 1200
def acha(so, cor):  # onde o recorte (-so) fica dentro da cena inteira: melhor escala e posição
    def nota(e, s, faixa=None):  # e: redução da busca; s: largura do recorte na cena
        w, h = round(s * e), round(s * so.height / so.width * e); r = np.asarray(so.resize((w, h), Image.BILINEAR)).astype(float)
        c = np.asarray(cor.resize((round(W * e), round(H * e)), Image.BILINEAR)).astype(float)
        if h > c.shape[0] or w > c.shape[1]: return (1e18, 0, 0)
        m = (r[..., 3] > 250).astype(float); t = 0
        for k in range(3): t = t + fftconvolve(c[..., k] ** 2, m[::-1, ::-1], 'valid') - 2 * fftconvolve(c[..., k], (m * r[..., k])[::-1, ::-1], 'valid') + (m * r[..., k] ** 2).sum()
        y, x = np.unravel_index(t.argmin(), t.shape); return (t.min() / m.sum(), x / e, y / e)
    g = min((nota(.2, s) + (s,) for s in range(620, 1600, 20)), key=lambda v: v[0])[3]
    g = min((nota(.4, s) + (s,) for s in range(g - 20, g + 21, 5)), key=lambda v: v[0])[3]
    return min((nota(1, s) + (s,) for s in range(g - 4, g + 5, 2)), key=lambda v: v[0])
def limpa(g):  # lasquinhas brancas presas entre os dois contornos viram contorno
    l, k = nd.label(g > 127); fora = l == l[0, 0]; t = np.bincount(l.ravel()); perto = nd.binary_dilation(fora, iterations=16)
    ruim = [i for i in np.unique(l[perto]) if i and i != l[0, 0] and t[i] < 500]
    return np.where(nd.binary_dilation(np.isin(l, ruim), iterations=2) & ~fora, 0, g).astype('uint8')
def faz(n):
    so, cor = Image.open(f'docs/img/{n}-so.webp').convert('RGBA'), Image.open(f'docs/img/{n}-cor.webp').convert('RGB').resize((W, H), Image.LANCZOS)
    erro, x, y, s = acha(so, cor); x, y, h = round(x), round(y), round(s * so.height / so.width)
    m = Image.new('L', (W, H)); m.paste(so.getchannel('A').resize((s, h), Image.LANCZOS), (x, y)); m = nd.gaussian_filter((np.asarray(m) > 100).astype(float), 1.5)
    l = np.asarray(Image.open(f'docs/img/{n}-linha.png').convert('RGBA').resize((W, H), Image.LANCZOS)).astype(float); preto = (255 - l[..., 1]) / 255 * l[..., 3] / 255
    borda = nd.binary_dilation(m > .5, iterations=2) & ~nd.binary_erosion(m > .5, iterations=5)  # garante o contorno fechado
    preto = np.maximum(preto * np.clip(m * 2, 0, 1), nd.gaussian_filter(borda.astype(float), 1))
    im = Image.fromarray((preto * 255).clip(0, 255).astype('uint8')).crop((x - 6, y - 6, x + s + 6, y + h + 6)); k = min(1500 / im.width, 1110 / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); p = Image.new('L', (W, H)); p.paste(im, ((W - im.width) // 2, (H - im.height) // 2))
    Image.fromarray(limpa(255 - np.asarray(p))).quantize(16).save(f'docs/img/{n}-bicho.png', optimize=True); print(n, 'erro', round(erro), 'em', x, y, s, flush=True)
for n in sys.argv[1:]: faz(n)
