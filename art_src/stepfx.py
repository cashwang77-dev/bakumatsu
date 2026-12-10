import numpy as np
from PIL import Image
def lift(f,side,frac=.13,up=.055):
    """把正/背面站姿的一隻腳抬起：side=0 抬畫面左腳，1 抬畫面右腳"""
    a=np.array(f.convert('RGBA'));h,w,_=a.shape;y0=int(h*(1-frac))
    al=a[y0:,:,3].astype(int).sum(0);lo,hi=int(w*.35),int(w*.65);sx=lo+int(np.argmin(al[lo:hi]))
    dy=max(2,round(h*up));out=a.copy()
    xs=slice(0,sx) if side==0 else slice(sx,w)
    seg=a[y0:,xs].copy();out[y0:,xs]=0
    # 上移後貼回（只覆蓋不透明像素）
    tgt=out[y0-dy:h-dy,xs];m=seg[...,3]>0;tgt[m]=seg[m]
    # 另一隻腳稍微往外踩一點陰影感：不處理
    return Image.fromarray(out)
