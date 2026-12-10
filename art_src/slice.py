import sys,numpy as np
from PIL import Image
from collections import deque
S='art_src/';O='img/'
def cells(im,rows,cols,inset=6):
    W,H=im.size;out=[]
    for r in range(rows):
        for c in range(cols):
            x0,y0,x1,y1=c*W//cols,r*H//rows,(c+1)*W//cols,(r+1)*H//rows
            out.append(im.crop((x0+inset,y0+inset,x1-inset,y1-inset)))
    return out
def cutout(cell,label_frac=0,thr=232):
    a=np.array(cell.convert('RGB')).astype(int);h,w,_=a.shape
    if label_frac: a=a[:int(h*(1-label_frac))];h=a.shape[0]
    white=(a.min(2)>=thr)
    bg=np.zeros((h,w),bool);q=deque()
    for x in range(w):
        for y in (0,h-1):
            if white[y,x] and not bg[y,x]:bg[y,x]=1;q.append((y,x))
    for y in range(h):
        for x in (0,w-1):
            if white[y,x] and not bg[y,x]:bg[y,x]=1;q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<h and 0<=nx<w and white[ny,nx] and not bg[ny,nx]:bg[ny,nx]=1;q.append((ny,nx))
    fg=~bg
    # components: keep big ones
    lab=np.zeros((h,w),int);n=0;sizes=[]
    for y in range(h):
        for x in range(w):
            if fg[y,x] and not lab[y,x]:
                n+=1;lab[y,x]=n;q=deque([(y,x)]);s=0
                while q:
                    cy,cx=q.popleft();s+=1
                    for dy,dx in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):
                        ny,nx=cy+dy,cx+dx
                        if 0<=ny<h and 0<=nx<w and fg[ny,nx] and not lab[ny,nx]:lab[ny,nx]=n;q.append((ny,nx))
                sizes.append(s)
    big=max(sizes);keep=[i+1 for i,s in enumerate(sizes) if s>=big*.04]
    m=np.isin(lab,keep)
    rgba=np.dstack([a.astype(np.uint8),(m*255).astype(np.uint8)])
    ys,xs=np.where(m);im=Image.fromarray(rgba,'RGBA').crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    return im
BOSS='otte torigashira kokura yamanushi hijikata sasaki chiba oyabun'.split()
def save_foe(im,k,mx=0):
    S=128 if k in BOSS else 96;S2=S*2
    s=(S2-4)/max(im.size);im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS)
    c=Image.new('RGBA',(S2,S2));c.paste(im,((S2-im.width)//2,S2-im.height),im)
    c=c.resize((S,S),Image.LANCZOS);a=np.array(c);a[...,3]=np.where(a[...,3]>110,255,0);Image.fromarray(a).save(O+'foe_'+k+'.png',optimize=True)
A=Image.open(S+'enemyA.png');B=Image.open(S+'enemyB.png');C=Image.open(S+'enemyC.png')
for k,c in zip('dog wolf mamushi bandit hanri ronin tori ashigaru joi'.split(),cells(A,3,3)):save_foe(cutout(c,label_frac=.14),k)
for k,c in zip('pirate inoshishi kuma shinsen mimawari hohei shikaku otte torigashira'.split(),cells(B,3,3,10)):save_foe(cutout(c),k)
for k,c in zip('kokura yamanushi hijikata sasaki chiba oyabun'.split(),cells(C,2,3)):save_foe(cutout(c),k,260)
# scenes
sc={}
for f,names in(('scenes1.png','tosa night sea fire'),('scenes2.png','room castle mount port'),('scenes3.png','dawn plain forest war')):
    for k,c in zip(names.split(),cells(Image.open(S+f).convert('RGB'),2,2,5)):sc[k]=c
t=Image.open(S+'title.jfif').convert('RGB');sc['title']=t
for k,c in sc.items():
    c=c.resize((512,512),Image.LANCZOS)
    off=24 if k!='title' else 40
    c.crop((0,off,512,off+448)).save(O+'cut_'+k+'.jpg',quality=86)
for k,(src,y) in {'plain':('plain',.30),'forest':('forest',.32),'mount':('mount',.30),'fire':('fire',.30),'war':('war',.32),'inside':('room',.28),'night':('night',.30),'town':('castle',.36)}.items():
    c=sc[src].resize((512,512),Image.LANCZOS);yy=int(512*y);c.crop((0,yy,512,yy+190)).save(O+'bbg_'+k+'.jpg',quality=86)
# party sprites: rows ryoma ryo naka; cols front, right, right2, back
P=Image.open(S+'party.png')
for k,row in zip(('ryoma','ryo','naka'),range(3)):
    cs=cells(P,3,4)[row*4:row*4+4];fig=[cutout(c) for c in cs]
    H=max(f.height for f in fig)
    def fit(f,dy=0,mir=0):
        s=30/H;f=f.resize((max(1,round(f.width*s)),max(1,round(f.height*s))),Image.LANCZOS)
        if mir:f=f.transpose(Image.FLIP_LEFT_RIGHT)
        c=Image.new('RGBA',(32,32));c.paste(f,((32-f.width)//2,32-f.height-1-dy),f)
        a=np.array(c);a[...,3]=np.where(a[...,3]>110,255,0);return Image.fromarray(a)
    fr=[fit(fig[0]),fit(fig[0],1),fit(fig[3]),fit(fig[3],1),fit(fig[1],0,1),fit(fig[2],1,1),fit(fig[1]),fit(fig[2],1)]
    st=Image.new('RGBA',(256,32))
    for i,f in enumerate(fr):st.paste(f,(i*32,0))
    st.save(O+'spr_'+k+'.png',optimize=True)
print('ok')
