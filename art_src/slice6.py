# 路人Q版行走圖 npcA/npcB -> spr_*.png；迷宮 dtex/dobj -> dt_*/do_*
import sys
exec(open('art_src/slice3.py',encoding='utf8').read().split("T=Image.open")[0])
MIR=set(sys.argv[1].split(',')) if len(sys.argv)>1 and sys.argv[1] else set()   # 側面其實朝左的sheet
def unline(im):
    a=np.array(im.convert('RGB')).astype(int);d=(a.sum(2)<200).mean(1);a[d>.5]=255;return Image.fromarray(a.astype(np.uint8))
def sheet(fn,names,mir):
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
    e=[0]+cuts+[H0];BANDS=list(zip(e[:-1],e[1:]))
    for r,k in enumerate(names):
        y0,y1=BANDS[r];W=P.width;cs=[P.crop((W*j//4,y0,W*(j+1)//4,y1)) for j in range(4)];fig=[cutout(c,label_frac=0) for c in cs]
        H=max(max(f.height,f.width*30/31) for f in fig)
        def fit(f,dy=0,m=0):
            s=30/H;f=f.resize((max(1,round(f.width*s)),max(1,round(f.height*s))),Image.LANCZOS)
            if m:f=f.transpose(Image.FLIP_LEFT_RIGHT)
            c=Image.new('RGBA',(32,32));c.paste(f,((32-f.width)//2,32-f.height-1-dy),f);return thr(c)
        L=0 if mir else 1   # 未鏡像=朝右時，左向要鏡像
        fr=[fit(fig[0]),fit(fig[0],1),fit(fig[3]),fit(fig[3],1),fit(fig[1],0,L),fit(fig[2],1,L),fit(fig[1],0,1-L),fit(fig[2],1,1-L)]
        st=Image.new('RGBA',(256,32))
        for i,f in enumerate(fr):st.paste(f,(i*32,0))
        st.save(O+'spr_'+k+'.png',optimize=True)
sheet('npcA.png','sam sam2 old man wom girl monk'.split(),'A' in MIR)
sheet('npcB.png','sold sat west shin noble lord big assas'.split(),'B' in MIR)
T=Image.open(S+'dtex.png').convert('RGB')
for k,c in zip('rock basalt ash grass dirt burnt spring moss trail'.split(),cells(T,3,3,10)):
    w,h=c.size;seam(c.crop((int(w*.04),int(h*.04),int(w*.96),int(h*.96)))).save(O+'dt_'+k+'.png')
B=Image.open(S+'dobj.png')
for k,c in zip('chest open tent barr cannon fire exit rock bales'.split(),cells(B,3,3,6)):
    if k=='exit':
        w,h=c.size;f=c.convert('RGB').crop((int(w*.03),int(h*.03),int(w*.97),int(h*.97))).resize((32,32),Image.LANCZOS);f.convert('RGBA').save(O+'do_exit.png');continue
    f=cutout(c,label_frac=0);s=30/max(f.size);f=f.resize((max(1,round(f.width*s)),max(1,round(f.height*s))),Image.LANCZOS)
    o=Image.new('RGBA',(32,32));o.paste(f,((32-f.width)//2,31-f.height),f);thr(o).save(O+'do_'+k+'.png')
print('ok')
