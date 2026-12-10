import numpy as np
from PIL import Image
exec(open('art_src/slice.py',encoding='utf8').read().split('A=Image.open')[0])
def thr(im):
    a=np.array(im);a[...,3]=np.where(a[...,3]>110,255,0);return Image.fromarray(a)
def seam(c,n=128):
    a=np.array(c.convert('RGB').resize((n,n),Image.LANCZOS)).astype(float);h=n//2
    r=np.roll(np.roll(a,h,0),h,1);y,x=np.mgrid[0:n,0:n];d=np.minimum(np.minimum(x,n-1-x),np.minimum(y,n-1-y))/(h-.5)
    w=np.clip(d*1.6,0,1)[...,None];return Image.fromarray((a*w+r*(1-w)).astype(np.uint8))
T=Image.open(S+'ttex.png').convert('RGB');cs=cells(T,3,3,8)
def sub(c,x0,y0,x1,y1):W,H=c.size;return c.crop((int(W*x0),int(H*y0),int(W*x1),int(H*y1)))
seam(sub(cs[0],0,.2,1,1)).save(O+'tt_pave.png')
seam(sub(cs[1],0,.2,1,1)).save(O+'tt_dirt.png')
seam(sub(cs[4],0,.2,1,1)).save(O+'tt_ishi.png')
seam(sub(cs[5],.05,.2,.95,.95)).save(O+'tt_paddy.png')
seam(sub(cs[7],0,.15,1,1)).save(O+'tt_floor.png')
r=sub(cs[2],0,.18,1,.62).resize((128,64),Image.LANCZOS);rr=Image.new('RGB',(128,128));rr.paste(r,(0,0));rr.paste(r,(0,64));seam(rr).convert('L').save(O+'tt_roof.png')
sub(cs[3],0,.52,.36,.98).resize((32,32),Image.LANCZOS).save(O+'tt_wall.png')
sub(cs[8],0,.12,.6,1).resize((32,32),Image.LANCZOS).save(O+'tt_kabe.png')
m=sub(cs[6],0,.72,1,1).resize((32,32),Image.LANCZOS);m.save(O+'tt_tat0.png');m.transpose(Image.ROTATE_90).save(O+'tt_tat1.png')
B=Image.open(S+'tobj.png')
for k,c in zip('willow chaya stall kosatsu hinomi torii nobori boat gate fence sakura lantern well barrel pine bonsai'.split(),cells(B,4,4,10)):
    f=cutout(c,label_frac=.2);s=32/max(f.size);f=f.resize((max(1,round(f.width*s)),max(1,round(f.height*s))),Image.LANCZOS)
    o=Image.new('RGBA',(32,32));o.paste(f,((32-f.width)//2,32-f.height),f);thr(o).save(O+'to_'+k+'.png')
print('ok')
