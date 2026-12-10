# 環境材質/物件切圖：3x3 材質表 + 4x4 物件表 → img/tt_ wt_ dt_ to_
import sys,numpy as np
from PIL import Image,ImageFilter,ImageEnhance
SRC='C:/Users/cashw/Downloads/人物/bakumatsu_env/Gemini_Generated_Image_'
OUT,DT,OBJ=SRC+'s1juqts1juqts1ju.jpeg',SRC+'g7uipeg7uipeg7ui.jpeg',SRC+'vzozzkvzozzkvzoz.jpeg'
def bands(a,axis,n):
    m=(a.mean(axis=(axis,2))>238)          # 白色分隔
    runs=[];s=None
    for i,v in enumerate(m):
        if not v and s is None:s=i
        if v and s is not None:runs.append((s,i));s=None
    if s is not None:runs.append((s,len(m)))
    runs=[r for r in runs if r[1]-r[0]>40]
    return runs
def cells(f):
    im=Image.open(f).convert('RGB');a=np.array(im).astype(float)
    return im,bands(a,1,3),bands(a,0,3)   # rows,cols
def seam(img,band=.22):
    a=np.array(img).astype(float);h,w,_=a.shape
    r=np.roll(np.roll(a,h//2,0),w//2,1)
    def ramp(n):
        x=np.arange(n);d=np.minimum(x,n-1-x)/(n*band);return np.clip(d,0,1)
    wgt=np.minimum.outer(ramp(h),ramp(w))[...,None]
    wgt=wgt*wgt*(3-2*wgt)
    return Image.fromarray((a*wgt+r*(1-wgt)).astype(np.uint8))
def tex(im,box,name,size=384,inset=6,tint=None,band=.22):
    x0,y0,x1,y1=box;c=im.crop((x0+inset,y0+inset,x1-inset,y1-inset))
    s=min(c.size);c=c.crop((0,0,s,s)) if c.size[0]!=c.size[1] else c
    c=seam(c.resize((size,size),Image.LANCZOS),band)
    if tint:c=tint(c)
    c.save('img/'+name+'.png');print(name,c.size)
im,R,C=cells(OUT);print('out',R,C)
g=lambda r,c:(C[c][0],R[r][0],C[c][1],R[r][1])
tex(im,g(0,0),'tt_pave')
def village(c):
    a=np.array(c).astype(float);a=a*np.array([.86,.74,.6]);return ImageEnhance.Contrast(Image.fromarray(np.clip(a,0,255).astype(np.uint8))).enhance(1.08)
tex(im,g(0,0),'tt_dirt',tint=village)
tex(im,g(0,0),'wt_road',tint=village)
tex(im,g(0,2),'wt_grass');tex(im,g(0,2),'dt_grass')
x0,y0,x1,y1=g(1,0);tex(im,(x0,y0+int((y1-y0)*.42),x1,y1),'tt_roof',band=.12)   # 避開屋脊
tex(im,g(1,1),'tt_ishi',band=.15);tex(im,g(1,2),'tt_paddy',band=.15)
tex(im,g(2,0),'wt_water')
x0,y0,x1,y1=g(2,1);tex(im,(x0+int((x1-x0)*.1),y0,x1-int((x1-x0)*.1),y1),'wt_plank',band=.12)
im,R,C=cells(DT);print('dt',R,C)
g=lambda r,c:(C[c][0],R[r][0],C[c][1],R[r][1])
tex(im,g(0,0),'tt_floor',band=.12);tex(im,g(0,1),'dt_trail');tex(im,g(0,2),'dt_moss')
x0,y0,x1,y1=g(1,0);m=(y0+y1)//2
tex(im,(x0,y0,x1,m),'dt_rock');tex(im,(x0,m,x1,y1),'dt_basalt')
tex(im,g(1,len(C)-1),'dt_ash');tex(im,g(2,0),'dt_burnt')
x0,y0,x1,y1=g(2,1);w=x1-x0;tex(im,(x0+int(w*.3),y0+int(w*.3),x1-int(w*.3),y1-int(w*.3)),'dt_spring')
tex(im,g(2,2),'dt_dirt')
# 物件
im=Image.open(OBJ).convert('RGB');a=np.array(im).astype(int);H,W,_=a.shape
names='pine sakura willow lantern well kosatsu hinomi chaya stall barrel nobori fence boat torii bonsai jizo'.split()
from scipy import ndimage
for i,n in enumerate(names):
    r,c=divmod(i,4);cw,ch=W/4,H/4;x0,y0=int(c*cw)+8,int(r*ch)+8;x1,y1=int((c+1)*cw)-8,int((r+1)*ch)-8
    b=a[y0:y1,x0:x1].copy();wh=(b.min(2)>226)&((b.max(2)-b.min(2))<22)
    lab,_=ndimage.label(wh);edge=set(lab[0])|set(lab[-1])|set(lab[:,0])|set(lab[:,-1]);edge.discard(0)
    bg=np.isin(lab,list(edge))
    pw=(b.min(2)>236)&((b.max(2)-b.min(2))<16);l2,k2=ndimage.label(pw)
    if n not in('nobori','kosatsu','jizo'):
        sz=ndimage.sum(np.ones_like(l2),l2,range(1,k2+1))
        for j,z in enumerate(sz):
            if z>=12:bg|=(l2==j+1)
    # 去白邊：半透明邊緣往內收一圈並把邊緣偏白的像素壓暗
    near=ndimage.binary_dilation(bg,iterations=2)&~bg
    lum=b.mean(2);bg|=near&(lum>200)
    alpha=(~bg).astype(np.uint8)*255
    alpha=np.array(Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)))
    rgba=np.dstack([b,alpha]).astype(np.uint8);o=Image.fromarray(rgba,'RGBA')
    bb=o.getbbox();o=o.crop(bb);s=120/max(o.size);o=o.resize((max(1,round(o.width*s)),max(1,round(o.height*s))),Image.LANCZOS)
    out=Image.new('RGBA',(128,128));out.paste(o,((128-o.width)//2,126-o.height),o);out.save('img/to_'+n+'.png')
print('objs ok')
# 松樹的白色條紋改成亮綠、柳葉加深
def fixgreen(n,sat=1.0,dark=1.0):
    im=Image.open('img/to_'+n+'.png');a=np.array(im).astype(float);rgb=a[...,:3];al=a[...,3]>0
    mx,mn=rgb.max(2),rgb.min(2);lum=rgb.mean(2)
    w=al&(lum>150)&((mx-mn)<40)&(np.arange(a.shape[0])[:,None]<a.shape[0]*.8)
    rgb[w]=np.array([118,150,92])*(rgb[w].mean(1,keepdims=True)/200)
    if sat!=1 or dark!=1:
        g=rgb.mean(2,keepdims=True);rgb[:]=np.clip((g+(rgb-g)*sat)*dark,0,255)
    a[...,:3]=rgb;Image.fromarray(a.astype(np.uint8),'RGBA').save('img/to_'+n+'.png')
fixgreen('pine');fixgreen('bonsai');fixgreen('willow',1.6,.82)
print('green ok')
