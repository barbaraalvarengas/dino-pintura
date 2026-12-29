import sys,subprocess
from PIL import Image
D=f'./docs/img/{sys.argv[1]}-';S='/tmp/'
print(subprocess.run(['python3',S+'reg.py',D+'linha.png',S+'r1.png'],capture_output=True,text=True).stdout)
o=Image.new('RGB',(1700,680),'#3b6cff'); s=Image.open(D+'so.webp'); o.paste(s,(0,0),s); o.paste(Image.open(S+'r1.png').resize((900,675)),(780,0)); o.save(S+'ver.png')
