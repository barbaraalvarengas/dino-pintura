# Loja do Meu Dino: experimenta os acessórios nos 13 dinossauros (gera prova.png na raiz, não vai para o projeto)
# TOPO: onde assenta o chapéu; PESCOCO: centro do que vai no pescoço. x, y (% do desenho), largura (% da largura), giro. OLHO: x, y, tamanho do olho, lado do focinho (-1 esquerda)
import os
from PIL import Image
TOPO=dict(rex3=(66,5,36,4),braquio3=(23,3,30,-4),trice3=(71,6,26,0),estego3=(85,37,19,4),ptero3=(49,21,19,-14),anquilo3=(18,33,24,-8),parassauro3=(18,18,22,-22),espino3=(25,15,20,0),paqui3=(23,4,30,0),raptor3=(20,4,25,0),plesio3=(18,5,21,0),diplodoco=(18.5,3,20,0),alossauro=(19,8,20,0))
PESCOCO=dict(rex3=(67,50,24,0),braquio3=(23,33,24,0),trice3=(70,75,18,0),estego3=(79,60,13,0),ptero3=(50,56,13,0),anquilo3=(23,75,16,0),parassauro3=(23,45,17,0),espino3=(31,43,15,0),paqui3=(26,51,19,0),raptor3=(29,37,16,0),plesio3=(25,40,14,0),diplodoco=(9,30,16,0),alossauro=(29,33,15,0))
OLHO=dict(rex3=(67.6,17.2,6,1),braquio3=(23.5,11.2,5,-1),trice3=(76,45,4.8,1),estego3=(85,44.8,4.6,1),ptero3=(51.5,31,4.9,-1),anquilo3=(20.5,48,4.7,-1),parassauro3=(21.8,23.5,5,-1),espino3=(26.3,20.5,3.9,-1),paqui3=(21.8,29,5.2,-1),raptor3=(23,10.8,4.4,-1),plesio3=(18.8,14.2,4.2,-1),diplodoco=(18,9,4.2,1),alossauro=(20.7,15,3.6,-1))
def poe(P,a,nome,x,y,w,g,ax,ay,espelha=False):  # ax, ay: ponto do acessório (0 a 1) que cai em x, y
    h=Image.open(f'docs/img/loja-{nome}.webp')
    if espelha: h=h.transpose(Image.FLIP_LEFT_RIGHT)
    s=w/100*a.width/h.width; h=h.resize((int(h.width*s),int(h.height*s)),Image.LANCZOS); Q=Image.new('RGBA',(h.width*3,h.height*3)); Q.paste(h,(h.width,h.height),h); cx,cy=h.width*(1+ax),h.height*(1+ay)
    Q=Q.rotate(-g,resample=Image.BICUBIC,center=(cx,cy)); X,Y=int(300+x/100*a.width-cx),int(400+y/100*a.height-cy); P.alpha_composite(Q.crop((max(0,-X),max(0,-Y),Q.width,Q.height)).crop((0,0,min(Q.width,P.width),min(Q.height,P.height))),(max(0,X),max(0,Y)))
if __name__=='__main__':
    o=Image.new('RGB',(1500,960),'#a9e0f7')
    for i,n in enumerate(TOPO):
        a=Image.open(f'docs/img/{n}-so.webp').convert('RGBA'); P=Image.new('RGBA',(a.width+600,a.height+800)); P.paste(a,(300,400),a)
        x,y,w,g=PESCOCO[n]; k=['gravata','cachecol','medalha'][i%3]; poe(P,a,k,x,y,w*dict(gravata=1,cachecol=1.15,medalha=.8)[k],g,.5,dict(gravata=.5,cachecol=.3,medalha=.1)[k])
        x,y,r,l=OLHO[n]; k=['redondos','sol','estrela'][(i//3+i)%3]; poe(P,a,k,x,y,r*5.4,0,.25 if l>0 else .75,.5)
        P=P.crop(P.getbbox()); P.thumbnail((290,310)); o.paste(P,(i%5*300+5,i//5*320+5),P)
    o.save('prova.png')
