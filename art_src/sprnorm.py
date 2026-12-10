# 行走圖身高統一：以 art_src/spr_orig 為原圖，依角色類別縮放到目標身高(腳底對齊第92列、水平置中不動)
import glob,os,numpy as np
from PIL import Image
T={'girl':66,'old':78,'monk':86,'sam':86,'wom':82,'ryo':82}  # 其餘成年男性 89
for f in sorted(glob.glob('art_src/spr_orig/spr_*.png')):
    k=os.path.basename(f)[4:-4].rstrip('0123456789');im=Image.open(f).convert('RGBA');h=im.height;n=im.width//h
    a=np.asarray(im)[...,3]>40;hs=[]
    for i in range(n):
        r=np.where(a[:,i*h:(i+1)*h].any(1))[0]
        if len(r):hs.append(r[-1]-r[0]+1)
    s=T.get(k,89)/np.median(hs)
    if abs(s-1)<.02:im.save('img/'+os.path.basename(f));continue
    out=Image.new('RGBA',im.size)
    for i in range(n):
        fr=im.crop((i*h,0,(i+1)*h,h));sz=round(h*s);fr=fr.resize((sz,sz),Image.LANCZOS)
        # 以(48,92)為錨點
        ox=round(48-48*s);oy=round(92-92*s)
        tmp=Image.new('RGBA',(h,h));tmp.paste(fr,(ox,oy));out.paste(tmp,(i*h,0))
    out.save('img/'+os.path.basename(f));print(k,os.path.basename(f),round(s,2))
