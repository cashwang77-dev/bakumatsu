# 路人衣服換色變體：依色相範圍挑出衣服像素，轉到新色相
import numpy as np,colorsys
from PIL import Image
def hsv(a):
    r,g,b=[a[...,i]/255 for i in range(3)];mx=np.max(a[...,:3],2)/255;mn=np.min(a[...,:3],2)/255;d=mx-mn+1e-9
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60;s=np.where(mx>0,d/(mx+1e-9),0);return h,s,mx
def back(h,s,v):
    h=(h%360)/60;i=np.floor(h).astype(int)%6;f=h-np.floor(h);p=v*(1-s);q=v*(1-s*f);t=v*(1-s*(1-f))
    r=np.choose(i,[v,q,p,p,t,v]);g=np.choose(i,[t,v,v,q,p,p]);b=np.choose(i,[p,p,t,v,v,q]);return np.dstack([r,g,b])*255
SRC={'man':(170,240,.25),'wom':(250,330,.25),'girl':(0,45,.55),'old':(60,160,.08)}
VAR={'man':[(225,1.3,.62),(28,1.0,.72),(110,.8,.8),(0,0,.85)],
     'wom':[(335,1.0,1),(170,.9,.85),(220,1.1,.7),(40,1.0,.9)],
     'girl':[(350,1,.95),(90,.8,1),(195,.9,1)],
     'old':[]}
for k,(h0,h1,smin) in SRC.items():
    im=np.array(Image.open('img/spr_'+k+'.png')).astype(float);h,s,v=hsv(im)
    m=(im[...,3]>0)&(s>=smin)&(((h>=h0)&(h<=h1)) if h0<h1 else ((h>=h0)|(h<=h1)))
    if k=='girl':m&=~((s<.62)&(v>.85))  # 保留膚色
    hc=np.median(h[m])
    for j,(nh,sm,vm) in enumerate(VAR[k]):
        o=im.copy();rgb=back(h+(nh-hc),np.clip(s*sm,0,1),np.clip(v*vm,0,1))
        o[...,:3][m]=rgb[m];Image.fromarray(o.astype(np.uint8),'RGBA').save(f'img/spr_{k}{j+2}.png')
    print(k,m.sum(),round(hc))
