# 大地圖城鎮圖示 wi_*.png：高解析(最長邊54)，裁掉透明邊
exec(open('art_src/slice2.py',encoding='utf8').read().split("# world objects")[0].split("for k,c in")[0])
W=Image.open(S+'wobj.png')
for k,c in zip('tree mtn snow castle town vil volc camp pass'.split(),cells(W,3,3)):
    if k in('tree','mtn','snow'):continue
    f=cutout(c);s=54/max(f.size);f=f.resize((max(1,round(f.width*s)),max(1,round(f.height*s))),Image.LANCZOS)
    a=np.array(f);a[...,3]=np.where(a[...,3]>110,255,0);f=Image.fromarray(a);f.crop(f.getbbox()).save(O+'wi_'+k+'.png');print(k,f.size)
