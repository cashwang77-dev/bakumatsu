# v13 高畫質：寬版戰鬥背景、隊伍頭像、敵人2倍(柔邊)、劇情圖原解析、論戰頭像384
exec(open('art_src/slice.py',encoding='utf8').read().split("BOSS=")[0])
import numpy as np
def grid(im):
    a=np.array(im.convert('L'));W,H=im.size
    col=(a>245).mean(0);row=(a>245).mean(1)
    gx=[x for x in range(W//3,2*W//3) if col[x]>.97];gy=[y for y in range(H//3,2*H//3) if row[y]>.97]
    mx=(min(gx),max(gx)) if gx else (W//2,W//2);my=(min(gy),max(gy)) if gy else (H//2,H//2)
    return [(0,0,mx[0],my[0]),(mx[1]+1,0,W,my[0]),(0,my[1]+1,mx[0],H),(mx[1]+1,my[1]+1,W,H)]
for f,names in(('bbgA.png','plain forest mount fire'),('bbgB.png','war inside night town')):
    im=Image.open(S+f).convert('RGB')
    for k,b in zip(names.split(),grid(im)):
        c=im.crop((b[0]+3,b[1]+3,b[2]-3,b[3]-3));c.save(O+'bbg_'+k+'.jpg',quality=88)
F=Image.open(S+'faces.png').convert('RGB')
for k,(cx,cy) in {'ryoma':(270,262),'ryo':(682,262),'naka':(1112,262)}.items():
    r=175;F.crop((cx-r,cy-r,cx+r,cy+r)).resize((144,144),Image.LANCZOS).save(O+'face_'+k+'.png',optimize=True)
BOSS='otte torigashira kokura yamanushi hijikata sasaki chiba oyabun'.split()
def save_foe(im,k):
    S_=256 if k in BOSS else 192
    s=(S_-4)/max(im.size);im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS)
    c=Image.new('RGBA',(S_,S_));c.paste(im,((S_-im.width)//2,S_-im.height),im);c.save(O+'foe_'+k+'.png',optimize=True)
A=Image.open(S+'enemyA.png');B=Image.open(S+'enemyB.png');C=Image.open(S+'enemyC.png')
for k,c in zip('dog wolf mamushi bandit hanri ronin tori ashigaru joi'.split(),cells(A,3,3)):save_foe(cutout(c,label_frac=.14),k)
for k,c in zip('pirate inoshishi kuma shinsen mimawari hohei shikaku otte torigashira'.split(),cells(B,3,3,10)):save_foe(cutout(c),k)
for k,c in zip('kokura yamanushi hijikata sasaki chiba oyabun'.split(),cells(C,2,3)):save_foe(cutout(c),k)
sc={}
for f,names in(('scenes1.png','tosa night sea fire'),('scenes2.png','room castle mount port'),('scenes3.png','dawn plain forest war')):
    for k,c in zip(names.split(),cells(Image.open(S+f).convert('RGB'),2,2,5)):sc[k]=c
sc['title']=Image.open(S+'title.jfif').convert('RGB')
for k,c in sc.items():
    w=c.width;h=int(w*448/512);off=int(w*(40 if k=='title' else 24)/512)
    c.crop((0,off,w,min(c.height,off+h))).save(O+'cut_'+k+'.jpg',quality=88)
print('ok')
# busts 384 柔邊
Bu=Image.open(S+'busts.png')
for k,c in zip('goto katsura keiki kishu saigo shungaku'.split(),cells(Bu,2,3)):
    f=cutout(c,label_frac=.2);s=368/max(f.size);f=f.resize((round(f.width*s),round(f.height*s)),Image.LANCZOS)
    o=Image.new('RGBA',(384,384));o.paste(f,((384-f.width)//2,384-f.height),f);o.save(O+'bust_'+k+'.png',optimize=True)
# 頭像白底→深藍漸層
from PIL import ImageDraw
for k in ('ryoma','ryo','naka'):
    im=Image.open(O+'face_'+k+'.png').convert('RGB');m=Image.new('L',im.size,0)
    t=im.copy()
    for p in((0,0),(143,0),(0,60),(143,60)):ImageDraw.floodfill(t,p,(255,0,255),thresh=28)
    a=np.array(t);mask=(a[...,0]==255)&(a[...,1]==0)&(a[...,2]==255)
    g=np.zeros_like(a);yy=np.linspace(0,1,144)[:,None]
    g[...,0]=(60-30*yy);g[...,1]=(70-35*yy);g[...,2]=(120-60*yy)
    o=np.array(im);o[mask]=g[mask];Image.fromarray(o).save(O+'face_'+k+'.png',optimize=True)
