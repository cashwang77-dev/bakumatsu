# 劇情插圖：裁掉上下左右黑邊，縮成寬 1024 jpg
import glob,os,numpy as np
from PIL import Image
for f in sorted(glob.glob('art_src/ev/ev_*.png')):
    im=Image.open(f).convert('RGB');a=np.asarray(im).astype(int).mean(2)
    r=np.where(a.mean(1)>14)[0];c=np.where(a.mean(0)>14)[0]
    im=im.crop((c[0],r[0],c[-1]+1,r[-1]+1));w,h=im.size
    if w/h>1.6:  # 太寬：中間取 4:3
        nw=int(h*4/3);im=im.crop(((w-nw)//2,0,(w-nw)//2+nw,h))
    im=im.resize((1024,round(1024*im.size[1]/im.size[0])),Image.LANCZOS)
    o='img/'+os.path.basename(f)[:-4]+'.jpg';im.save(o,quality=85);print(o,im.size,os.path.getsize(o)//1024,'KB')
