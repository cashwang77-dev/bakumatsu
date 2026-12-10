import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage
im=Image.open('C:/Users/cashw/Downloads/人物/bakumatsu_env/world.jpeg').convert('RGB');a=np.array(im).astype(int);H,W,_=a.shape
names='tree mtn snow volc castle town vil camp pass'.split()
for i,n in enumerate(names):
    r,c=divmod(i,3);x0,y0,x1,y1=int(c*W/3)+8,int(r*H/3)+8,int((c+1)*W/3)-8,int((r+1)*H/3)-8
    b=a[y0:y1,x0:x1];wh=(b.min(2)>243)&((b.max(2)-b.min(2))<12)
    lab,_=ndimage.label(wh);e=set(lab[0])|set(lab[-1])|set(lab[:,0])|set(lab[:,-1]);e.discard(0);bg=np.isin(lab,list(e))
    near=ndimage.binary_dilation(bg,iterations=1)&~bg;bg|=near&(b.mean(2)>228)
    o=Image.fromarray(np.dstack([b,(~bg)*255]).astype(np.uint8),'RGBA');o=o.crop(o.getbbox())
    s=124/max(o.size);t=o.resize((round(o.width*s),round(o.height*s)),Image.LANCZOS)
    q=Image.new('RGBA',(128,128));q.paste(t,((128-t.width)//2,126-t.height),t);q.save('img/wo_'+n+'.png')
    if n not in('tree','mtn','snow'):
        s=160/max(o.size);o.resize((round(o.width*s),round(o.height*s)),Image.LANCZOS).save('img/wi_'+n+'.png')
    print(n,o.size)
