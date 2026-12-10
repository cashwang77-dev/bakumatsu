import sys,glob
from PIL import Image
fs=sys.argv[2:];ims=[Image.open(f).convert('RGB').resize((480,358)) for f in fs]
c=Image.new('RGB',(480*min(3,len(ims)),358*((len(ims)+2)//3)))
for i,m in enumerate(ims):c.paste(m,(480*(i%3),358*(i//3)))
c.save(sys.argv[1],quality=80)
