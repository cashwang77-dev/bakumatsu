# 產生 Gemini 參考圖：每組每列一個角色 [正面, 背面]
import numpy as np
from PIL import Image
exec(open('art_src/slice8.py',encoding='utf8').read().split("P=Image.open(S+'party2.png')")[0])
def bands(fn,rows):
    P=unline(Image.open(S+fn));ink=(np.array(P.convert('L'))<200).sum(1);H0=len(ink);cuts=[]
    for k in range(1,rows):
        c=H0*k//rows;lo,hi=c-H0//(rows*3),c+H0//(rows*3);cuts.append(lo+int(np.argmin(ink[lo:hi])))
    g=[];r0=None
    for y,v in enumerate(ink):
        if v<3:r0=y if r0 is None else r0
        elif r0 is not None:
            if r0>0:g.append((r0+y)//2)
            r0=None
    if len(g)==rows-1:cuts=g
    e=[0]+cuts+[H0];W=P.width
    return [[cutout(P.crop((W*j//4,e[r],W*(j+1)//4,e[r+1]))) for j in range(4)] for r in range(rows)]
FIG={}
P=Image.open(S+'party2.png')
for k,row in zip(('ryoma','ryo','naka'),range(3)):FIG[k]=[cutout(c) for c in cells(P,3,4)[row*4:row*4+4]]
for fn,names in (('npcA.png','sam sam2 old man wom girl monk'),('npcB.png','sold sat west shin noble lord big assas')):
    for k,f in zip(names.split(),bands(fn,len(names.split()))):FIG[k]=f
import json;json.dump({k:[list(f.size) for f in v] for k,v in FIG.items()},open('C:/Users/cashw/AppData/Local/Temp/figsz.json','w'))
GR=[('g1','ryoma ryo naka'),('g2','sam sam2 old man'),('g3','wom girl monk'),('g4','sold sat west shin'),('g5','noble lord big assas')]
for g,names in GR:
    ns=names.split();C=300;img=Image.new('RGB',(2*C,len(ns)*C),'white')
    for r,k in enumerate(ns):
        for j,ci in enumerate((0,3)):
            f=FIG[k][ci];s=(C-40)/max(f.size);f=f.resize((round(f.width*s),round(f.height*s)),Image.LANCZOS)
            img.paste(f,(j*C+(C-f.width)//2,r*C+C-20-f.height),f)
    img.save('C:/Users/cashw/Downloads/人物/bakumatsu_ref/'+g+'.png')
print('ok')
