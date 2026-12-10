# 高解析度行走圖：party2/npcA/npcB -> img/spr_*.png（每格 Z px，8格橫排）
import sys,numpy as np
sys.path.insert(0,'art_src')
from stepfx import lift
from PIL import Image
exec(open('art_src/slice6.py',encoding='utf8').read().split("sheet('npcA.png'")[0].replace("MIR=","_M="))
Z=96;B=Z//32
def soft(c):
    a=np.array(c);a[...,3]=np.where(a[...,3]<40,0,np.where(a[...,3]>215,255,a[...,3]));return Image.fromarray(a)
def _head(f,n=40):
    a=np.array(f.convert('RGBA')).astype(float);h=a.shape[0];a=a[:int(h*.38)]
    ys,xs=np.where(a[...,3]>0);a=a[:,xs.min():xs.max()+1]
    rgb=a[...,:3]*(a[...,3:]/255)+255*(1-a[...,3:]/255)
    return np.array(Image.fromarray(rgb.astype(np.uint8)).resize((n,n),Image.BILINEAR)).astype(float)
def same_face(f1,f2):
    m1=_head(f1);m2=_head(f2);d1=((m1-m2)**2).sum();d2=((m1-m2[:,::-1])**2).sum();print('   face',round(d1/1e5),round(d2/1e5));return d1<=d2
def strip(fig,k,L):
    if not same_face(fig[1],fig[2]):fig=[fig[0],fig[1],fig[2].transpose(Image.FLIP_LEFT_RIGHT),fig[3]];print('  flip stride',k)
    H=max(max(f.height,f.width*(Z-2)/(Z-1)) for f in fig)
    def fit(f,dy=0,m=0):
        s=(Z-2*B)/H;f=f.resize((max(1,round(f.width*s)),max(1,round(f.height*s))),Image.LANCZOS)
        if m:f=f.transpose(Image.FLIP_LEFT_RIGHT)
        c=Image.new('RGBA',(Z,Z));c.paste(f,((Z-f.width)//2,Z-f.height-B-dy*B),f);return soft(c)
    fr=[fit(fig[0]),fit(lift(fig[0],0),1),fit(fig[3]),fit(lift(fig[3],0),1),fit(fig[1],0,L),fit(fig[2],1,L),fit(fig[1],0,1-L),fit(fig[2],1,1-L),
        fit(lift(fig[0],1),1),fit(lift(fig[3],1),1),fit(fig[2],1,L),fit(fig[2],1,1-L)]   # 8~11：另一腳(下/上/左/右)
    st=Image.new('RGBA',(12*Z,Z))
    for i,f in enumerate(fr):st.paste(f,(i*Z,0))
    st.save(O+'spr_'+k+'.png',optimize=True);print(k,st.size)
P=Image.open(S+'party2.png')
for k,row in zip(('ryoma','ryo','naka'),range(3)):
    strip([cutout(c) for c in cells(P,3,4)[row*4:row*4+4]],k,1)
def sheet2(fn,names):
    P=unline(Image.open(S+fn));rows=len(names)
    ink=(np.array(P.convert('L'))<200).sum(1);H0=len(ink);cuts=[]
    for k in range(1,rows):
        c=H0*k//rows;lo,hi=c-H0//(rows*3),c+H0//(rows*3);cuts.append(lo+int(np.argmin(ink[lo:hi])))
    g=[];r0=None
    for y,v in enumerate(ink):
        if v<3:r0=y if r0 is None else r0
        elif r0 is not None:
            if r0>0:g.append((r0+y)//2)
            r0=None
    if len(g)==rows-1:cuts=g
    e=[0]+cuts+[H0]
    for r,k in enumerate(names):
        y0,y1=e[r],e[r+1];W=P.width
        fig=[cutout(P.crop((W*j//4,y0,W*(j+1)//4,y1))) for j in range(4)]
        # 依舊圖判斷側面方向：舊圖第6格(朝右)與新圖鏡像/不鏡像比較
        old=np.array(Image.open('art_src/spr32/spr_'+k+'.png').convert('RGBA').crop((192,0,224,32))).astype(int)
        best=None
        for L in (0,1):
            f=fig[1].transpose(Image.FLIP_LEFT_RIGHT) if 1-L else fig[1]
            f=f.resize((max(1,round(f.width*30/max(f.size))),max(1,round(f.height*30/max(f.size)))))
            c=Image.new('RGBA',(32,32));c.paste(f,((32-f.width)//2,31-f.height),f);d=np.abs(np.array(c).astype(int)-old)[...,:3].sum()
            if best is None or d<best[0]:best=(d,L)
        strip(fig,k,best[1])
sheet2('npcA.png','sam sam2 old man wom girl monk'.split())
sheet2('npcB.png','sold sat west shin noble lord big assas'.split())
