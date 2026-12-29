import sys,subprocess
from PIL import Image
S='/tmp/';D=f'./docs/img/{sys.argv[1]}-'
print(subprocess.run(['python3',S+'reg.py',D+'linha.png',S+'r1.png'],capture_output=True,text=True).stdout)
o=Image.new('RGB',(1700,640));o.paste(Image.open(D+'cor.webp').convert('RGB').resize((840,630)),(0,0));o.paste(Image.open(S+'r1.png').resize((840,630)),(850,0));o.save(S+'ver.png')
