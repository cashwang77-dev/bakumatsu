import sys
from PIL import Image
ks=sys.argv[2:];c=Image.new('RGB',(1000,330*len(ks)))
for i,k in enumerate(ks):
    for j,f in enumerate(('young/ev_%s.png','ev_%s.png')):
        im=Image.open(f%k).convert('RGB');im.thumbnail((500,330));c.paste(im,(j*500,i*330))
c.save(sys.argv[1],quality=85)
