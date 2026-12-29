# Loja do Meu Dino: experimenta os acessórios nos 13 dinossauros (gera prova.png na raiz, não vai para o projeto)
# As posições ficam em loja.js (TOPO, PESCOCO, CAPACETE) e bicho.js (TIPOS: olho). Com --capacete, prova só o capacete. TOPO: onde assenta o chapéu; PESCOCO: centro do que vai no pescoço. x, y (% do desenho), largura (% da largura), giro.
import os
from PIL import Image
import json,subprocess
_=json.loads(subprocess.check_output(['node','-e',"const s=require('fs').readFileSync('loja.js','utf8').replace(/^const (XAROPE|TERMOMETRO).*$/gm,'').replace('fig: XAROPE','');console.log(JSON.stringify(new Function(s+';return LOJA')()))"]))
import re,sys
OLHO={k:(float(x),float(y),float(r),1 if float(b)>float(x) else -1) for k,b,x,y,r in re.findall(r"(\w+): \{ boca: \[([\d.]+), [\d.]+\], olho: \[([\d.]+), ([\d.]+)\], r: ([\d.]+)",open('bicho.js').read())}
TOPO,PESCOCO,CAPACETE=_['TOPO'],_['PESCOCO'],_['CAPACETE']
def poe(P,a,nome,x,y,w,g,ax,ay,espelha=False):  # ax, ay: ponto do acessório (0 a 1) que cai em x, y
    h=Image.open(f'docs/img/loja-{nome}.webp')
    if espelha: h=h.transpose(Image.FLIP_LEFT_RIGHT)
    s=w/100*a.width/h.width; h=h.resize((int(h.width*s),int(h.height*s)),Image.LANCZOS); Q=Image.new('RGBA',(h.width*3,h.height*3)); Q.paste(h,(h.width,h.height),h); cx,cy=h.width*(1+ax),h.height*(1+ay)
    Q=Q.rotate(-g,resample=Image.BICUBIC,center=(cx,cy)); X,Y=int(300+x/100*a.width-cx),int(400+y/100*a.height-cy); P.alpha_composite(Q.crop((max(0,-X),max(0,-Y),Q.width,Q.height)).crop((0,0,min(Q.width,P.width),min(Q.height,P.height))),(max(0,X),max(0,Y)))
if __name__=='__main__':
    o=Image.new('RGB',(1500,960),'#a9e0f7')
    for i,n in enumerate(TOPO):
        a=Image.open(f'docs/img/{n}-so.webp').convert('RGBA'); P=Image.new('RGBA',(a.width+600,a.height+800)); P.paste(a,(300,400),a)
        if '--capacete' in sys.argv:
            x,y,w=CAPACETE[n]; poe(P,a,'astronauta',x,y,w,0,.5,.51); P=P.crop(P.getbbox()); P.thumbnail((290,310)); o.paste(P,(i%5*300+5,i//5*320+5),P); continue
        x,y,w,g=PESCOCO[n]; k=['gravata','cachecol','medalha'][i%3]; poe(P,a,k,x,y,w*dict(gravata=1,cachecol=1.15,medalha=.8)[k],g,.5,dict(gravata=.5,cachecol=.3,medalha=.1)[k])
        x,y,r,l=OLHO[n]; k=['redondos','sol','estrela'][(i//3+i)%3]; poe(P,a,k,x,y,r*5.4,0,.25 if l>0 else .75,.5)
        P=P.crop(P.getbbox()); P.thumbnail((290,310)); o.paste(P,(i%5*300+5,i//5*320+5),P)
    o.save('prova.png')
