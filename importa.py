"""Prepara um par de desenhos (linhas + pintado) para o jogo. Uso: python3 importa.py linhas.png pintado.png id
Ajustes por desenho ficam em desenhos/ajustes.json, em coordenadas do papel de 1600x1200:
  bicho: pontos dentro do dinossauro pintado (sem bicho: é uma cena, não gera recorte) | fora: vãos entre as patas | traco: grossura do contorno | ceu / chao: pontos brancos a colorir no cartão | fecha: linhas extras [[x,y],[x,y]]
  tampa: completa o recorte onde o cenário cobria o bicho {cor, borda: pontos com contorno, miolo: resto do polígono, curva e grossura: contorno liso final}"""
import sys, json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
W, H = 1600, 1200
aqui = os.path.dirname(os.path.abspath(__file__))
fl, fc, nome = sys.argv[1:4]
aj = json.load(open(f'{aqui}/desenhos/ajustes.json')).get(nome, {})
def papel(f):  # encaixa na largura e deixa a sobra em cima (vira céu)
    im = Image.open(f).convert('RGB'); k = min(W / im.width, H / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    p = Image.new('RGB', (W, H), 'white'); p.paste(im, ((W - im.width) // 2, H - im.height)); return p
# linhas: branco limpo, poucos tons
l = papel(fl).convert('L'); d = ImageDraw.Draw(l)
for a in aj.get('fecha', []): d.line([tuple(p) for p in a], fill=0, width=15, joint='curve')
g = np.clip((np.asarray(l).astype(float) - 30) * 255 / 205, 0, 255)
Image.fromarray((np.round(g / 17) * 17).astype('uint8')).quantize(16).save(f'{aqui}/docs/img/{nome}-linha.png', optimize=True)
Image.open(f'{aqui}/docs/img/{nome}-linha.png').convert('L').resize((800, 600), Image.LANCZOS).quantize(16).save(f'{aqui}/docs/img/{nome}-mini.png', optimize=True)  # cartão em branco
# pintado: regiões separadas pelas linhas escuras
c = np.asarray(papel(fc)).copy(); escuro = c.max(2) < 95; lab, n = nd.label(~escuro)
def regioes(pts): return np.isin(lab, [lab[y, x] for x, y in pts if lab[y, x]])
if aj.get('bicho'):
  bicho = regioes(aj['bicho']); perto = nd.distance_transform_edt(~bicho) < aj.get('traco', 21)
  m = nd.binary_fill_holes(bicho | (escuro & perto)); m &= ~nd.binary_dilation(regioes(aj.get('fora', [])), iterations=2); m = nd.binary_opening(m, iterations=4)
  s = c
  if 'tampa' in aj:
      t = aj['tampa']; b, q = ([tuple(p) for p in t[k]] for k in ('borda', 'miolo')); i = Image.fromarray(c); z = Image.fromarray(m)
      for im, cor, cont in ((i, tuple(t['cor']), (0, 0, 0)), (z, 1, 1)):
          d = ImageDraw.Draw(im); d.polygon(b + q, fill=cor); d.line(b, fill=cont, width=14, joint='curve')
      if 'curva' in t:  # contorno liso por cima do remendo
          k = 4; cv = [(x * k, y * k) for x, y in t['curva']]; g = t['grossura'] * k / 2; tr, de = Image.new('L', (W * k, H * k)), Image.new('L', (W * k, H * k))
          d = ImageDraw.Draw(tr); d.line(cv, fill=255, width=round(2 * g), joint='curve')
          for x, y in cv: d.ellipse((x - g, y - g, x + g, y + g), fill=255)
          ImageDraw.Draw(de).polygon(cv, fill=255); tr, de = (np.asarray(v.resize((W, H), Image.LANCZOS)) for v in (tr, de))
          abaixo = np.arange(H)[:, None] > max(t['curva'][0][1], t['curva'][-1][1]); m = np.asarray(z) & ((de > 127) | ~abaixo) | (tr > 127)
          i = np.asarray(i).copy(); i[(de > 127) & (nd.distance_transform_edt(de > 127) < 34) & (np.arange(H)[:, None] > min(y for x, y in t['borda']) - 30)] = t['cor']  # limpa restos junto da borda
          i = Image.fromarray((np.asarray(i) * (1 - tr[..., None] / 255)).astype('uint8')); z = Image.fromarray(m)
      s, m = np.asarray(i), np.asarray(z)
  al = nd.gaussian_filter(m.astype(float), 1.2); al = (np.clip(al * 1.6 - .5, 0, 1) * 255).astype('uint8')
  so = Image.fromarray(np.dstack([s, al])); x0, y0, x1, y1 = Image.fromarray(al).getbbox(); so = so.crop((x0 - 8, y0 - 8, x1 + 8, y1 + 8)); so.thumbnail((720, 720), Image.LANCZOS)
  so.save(f'{aqui}/docs/img/{nome}-so.webp', quality=86, method=6)
for k, cor in (('ceu', (189, 234, 242)), ('chao', (190, 226, 132))):
    r = nd.binary_dilation(regioes(aj.get(k, [])), iterations=3); f = c.astype(float) / 255  # multiplica: preserva a borda suave da linha
    c[r] = (f[r] * cor).astype('uint8')
Image.fromarray(c).resize((800, 600), Image.LANCZOS).save(f'{aqui}/docs/img/{nome}-cor.webp', quality=86, method=6)
