# v37：以藏、愛宕天狗（由 hijikata / sasaki 改色＋補繪）。用法：python -I foe_v37.py <img資料夾>
import sys,math,random
from PIL import Image,ImageDraw
D=sys.argv[1]+'/'
import colorsys
def tint(im,f):
    p=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=p[x,y]
            if a: p[x,y]=(*f(x,y,r,g,b),a)
    return im
# --- 以藏：墨色改為枯茶＋血色圍巾 ---
im=Image.open(D+'foe_hijikata.png').convert('RGBA')
def fi(x,y,r,g,b):
    mx,mn=max(r,g,b),min(r,g,b)
    if mx<95 and mx-mn<26 and y>44: # 黑衣
        v=mx; return (min(255,int(v*1.55+12)),int(v*.98+4),int(v*.8+2)) if y<165 else (int(v*1.05+6),int(v*.98+4),int(v*.9+2))
    return r,g,b
im=tint(im,fi)
d=ImageDraw.Draw(im)
R=[(122,22,24),(160,34,32),(92,14,18)]
d.polygon([(95,47),(104,50),(118,50),(126,46),(130,54),(120,62),(106,63),(94,56)],fill=R[0])
d.line([(96,51),(107,55),(119,55),(127,50)],fill=R[1],width=2);d.line([(98,57),(108,60),(119,59)],fill=R[2])
d.polygon([(126,50),(140,54),(152,51),(166,60),(158,62),(150,58),(140,62),(127,58)],fill=R[0])
d.line([(128,52),(140,57),(151,54),(160,58)],fill=R[1],width=2)
im.save(D+'foe_izo.png')
# --- 天狗 ---
src=Image.open(D+'foe_sasaki.png').convert('RGBA')
def ft(x,y,r,g,b):
    mx,mn=max(r,g,b),min(r,g,b)
    if mx<110 and mx-mn<30:
        v=mx
        if y<128: return (min(255,int(v*2.1+70)),min(255,int(v*2+62)),min(255,int(v*1.75+48)))
        return (min(255,int(v*1.9+50)),int(v*.62+14),int(v*.4+8))
    return r,g,b
t=tint(src,ft)
o=Image.new('RGBA',(256,256),(0,0,0,0))
S=4;w=Image.new('RGBA',(256*S,256*S),(0,0,0,0));wd=ImageDraw.Draw(w)
random.seed(7)
def wing(cx,cy,s):
    for layer,(n,L,col) in enumerate([(9,100,(22,22,34)),(8,74,(38,40,58)),(7,48,(62,66,90))]):
        for i in range(n):
            a=math.radians(-72+i*(112/(n-1)));ln=L*(1-.04*abs(i-n*.4))
            ex=cx+s*math.cos(a)*ln; ey=cy+math.sin(a)*ln
            px,py=-math.sin(a)*9*s,math.cos(a)*9
            mx,my=cx+(ex-cx)*.7,cy+(ey-cy)*.7
            poly=[(cx,cy),(mx-px,my-py),(ex,ey),(mx+px,my+py)]
            wd.polygon([(int(X*S),int(Y*S)) for X,Y in poly],fill=col,outline=(10,10,16))
            wd.line([(cx*S,cy*S),(ex*S,ey*S)],fill=tuple(c+18 for c in col),width=S)
wing(150,72,1);wing(128,72,-1)
w=w.resize((256,256),Image.LANCZOS).resize((192,192),Image.NEAREST).resize((256,256),Image.NEAREST)
o.alpha_composite(w);o.alpha_composite(t)
d=ImageDraw.Draw(o)
F=Image.new('RGBA',(256,256),(0,0,0,0));f=ImageDraw.Draw(F)
# 臉：紅面長鼻白髮＋頭襟
hx,hy=118,26
f.polygon([(100,14),(112,4),(128,4),(138,16),(142,38),(136,54),(126,44),(102,46),(96,56),(94,32)],fill=(226,224,216))
for i in range(6): f.line([(98+i*8,8+abs(i-3)*2),(95+i*9,50)],fill=(180,178,174))
f.ellipse([99,14,127,46],fill=(176,36,28),outline=(84,10,10))
f.polygon([(103,17),(112,21),(112,24),(102,21)],fill=(240,238,230));f.polygon([(125,17),(116,21),(116,24),(126,21)],fill=(240,238,230))
f.rectangle([105,24,110,26],fill=(255,214,70));f.rectangle([117,24,122,26],fill=(255,214,70));f.point((107,25),fill=(0,0,0));f.point((119,25),fill=(0,0,0))
f.polygon([(114,24),(110,34),(80,30),(78,27),(82,25)],fill=(206,58,42),outline=(110,16,14))
f.line([(84,27),(110,28)],fill=(236,110,84))
f.line([(106,40),(120,40)],fill=(60,6,6),width=2)
f.polygon([(100,42),(126,42),(120,62),(113,70),(106,62)],fill=(232,230,222));f.line([(112,46),(113,66)],fill=(188,186,180))
f.polygon([(106,12),(120,12),(117,3),(109,3)],fill=(26,24,32),outline=(200,160,60))
o.alpha_composite(F,(22,2))
o.save(D+'foe_tengu.png')
