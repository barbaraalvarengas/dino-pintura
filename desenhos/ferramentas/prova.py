# Loja do Meu Dino: experimenta os chapéus nos 13 dinossauros (gera prova.png na raiz, não vai para o projeto). C guarda a posição do topo de cada cabeça, já conferida
import sys
from PIL import Image
# topo da cabeça: x, y (% do desenho), largura do chapéu (% da largura), giro
C=dict(rex3=(66,5,36,4),braquio3=(23,3,30,-4),trice3=(71,6,26,0),estego3=(85,37,19,4),ptero3=(49,21,19,-14),anquilo3=(18,33,24,-8),parassauro3=(18,18,22,-22),espino3=(25,15,20,0),paqui3=(23,4,30,0),raptor3=(20,4,25,0),plesio3=(18,5,21,0),diplodoco=(18.5,3,20,0),alossauro=(19,8,20,0))
H=['bone','festa','cowboy','pirata','coroa']
o=Image.new('RGB',(1500,1170),'#a9e0f7')
for i,(n,(x,y,w,g)) in enumerate(C.items()):
    a=Image.open(f'docs/img/{n}-so.webp').convert('RGBA');k=250/max(a.size)
    P=Image.new('RGBA',(a.width+400,a.height+400));P.paste(a,(200,300),a)
    h=Image.open(f'docs/img/loja-{H[i%5]}.webp');s=w/100*a.width/h.width*(.8 if H[i%5]=='festa' else 1.25 if H[i%5]=='cowboy' else 1);h=h.resize((int(h.width*s),int(h.height*s)));Q=Image.new('RGBA',(h.width*2,h.height*2));Q.paste(h,(h.width//2,0),h);Q=Q.rotate(-g,resample=Image.BICUBIC,center=(h.width,h.height))
    X=int(200+x/100*a.width-h.width);Y=int(300+y/100*a.height-h.height+h.height*.14);P.alpha_composite(Q,(X,max(0,Y)))
    P=P.resize((int(P.width*k*.93),int(P.height*k*.93)));P=P.crop(P.getbbox());P.thumbnail((290,380));o.paste(P,(i%5*300+5,i//5*390+5),P)
o.save('prova.png')
