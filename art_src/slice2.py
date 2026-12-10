import sys;sys.path.insert(0,'art_src')
import numpy as np
from PIL import Image
exec(open('art_src/slice.py',encoding='utf8').read().split('A=Image.open')[0])
def thr(im):
    a=np.array(im);a[...,3]=np.where(a[...,3]>110,255,0);return Image.fromarray(a)
# busts 192
B=Image.open(S+'busts.png')
for k,c in zip('goto katsura keiki kishu saigo shungaku'.split(),cells(B,2,3)):
    f=cutout(c,label_frac=.2);s=184/max(f.size);f=f.resize((round(f.width*s),round(f.height*s)),Image.LANCZOS)
    o=Image.new('RGBA',(192,192));o.paste(f,((192-f.width)//2,192-f.height),f);thr(o).save(O+'bust_'+k+'.png',optimize=True)
# world objects 32
W=Image.open(S+'wobj.png')
for k,c in zip('tree mtn snow castle town vil volc camp pass'.split(),cells(W,3,3)):
    f=cutout(c);s=32/max(f.size);f=f.resize((max(1,round(f.width*s)),max(1,round(f.height*s))),Image.LANCZOS)
    o=Image.new('RGBA',(32,32));o.paste(f,((32-f.width)//2,32-f.height),f);thr(o).save(O+'wo_'+k+'.png')
# seamless textures 128
T=Image.open(S+'wtex.png').convert('RGB')
for k,c in zip('grass water road plank'.split(),cells(T,2,2,14)):
    a=np.array(c.resize((128,128),Image.LANCZOS)).astype(float)
    r=np.roll(np.roll(a,64,0),64,1)
    y,x=np.mgrid[0:128,0:128];d=np.minimum(np.minimum(x,127-x),np.minimum(y,127-y))/63.5
    w=np.clip(d*1.6,0,1)[...,None]
    Image.fromarray((a*w+r*(1-w)).astype(np.uint8)).save(O+'wt_'+k+'.png')
print('ok')
