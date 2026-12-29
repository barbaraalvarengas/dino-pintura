# marca.py id pintado traco 'pontos bicho' 'fora' 'fecha' — pontos em pixels da imagem original
import json,sys
from PIL import Image
i,f,tr,b,fo,fe=sys.argv[1:7];w,h=Image.open(f).size;k=min(1600/w,1200/h)
c=lambda p:[round(p[0]*k+(1600-w*k)/2),round(p[1]*k+1200-h*k)]
P='./desenhos/ajustes.json';a=json.load(open(P))
a[i]={'bicho':[c(p) for p in json.loads(b)],'fora':[c(p) for p in json.loads(fo)],'fecha':[[c(p) for p in l] for l in json.loads(fe)],'traco':int(tr)}
open(P,'w').write('{\n'+',\n'.join(f' "{k}": '+json.dumps(v) for k,v in a.items())+'\n}\n')
