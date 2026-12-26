
import cv2,numpy as np
from PIL import Image
def tone(a,target=(236,243,246)):
    f=a.astype(np.float32);sz=(a.shape[1]//8,a.shape[0]//8);g=cv2.resize(f,sz,interpolation=cv2.INTER_AREA);lum=g.min(2);k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41))
    b=np.dstack([cv2.dilate(g[...,c],k) for c in range(3)]);b=cv2.GaussianBlur(b,(0,0),25);m=np.median(g[lum>np.percentile(lum,60)],0);b=np.clip(b,m*.8,m*1.25);b=cv2.resize(b,(a.shape[1],a.shape[0]))
    o=np.clip(f/b*np.float32(target),0,255);o=np.clip((o-14)*255/241,0,255).astype(np.uint8);return cv2.addWeighted(o,1.45,cv2.GaussianBlur(o,(0,0),1.2),-.45,0)
def trim(a,t,r,b,l):return a[t:a.shape[0]-b,l:a.shape[1]-r]
def fit(a,w):return cv2.resize(a,(w,round(a.shape[0]*w/a.shape[1])),interpolation=cv2.INTER_AREA)
def mask(h,w,rad):
    m=np.zeros((h,w),np.uint8);cv2.rectangle(m,(rad,0),(w-rad,h),255,-1);cv2.rectangle(m,(0,rad),(w,h-rad),255,-1)
    for x,y in((rad,rad),(w-rad-1,rad),(rad,h-rad-1),(w-rad-1,h-rad-1)):cv2.circle(m,(x,y),rad,255,-1)
    return cv2.GaussianBlur(m,(3,3),0).astype(np.float32)/255
def layer(w,h):return np.zeros((h,w,4),np.float32)
def over(L,im,al,x,y):
    h,w=im.shape[:2];r=L[y:y+h,x:x+w];a=al[...,None];ra=r[...,3:];oa=a+ra*(1-a);r[...,:3]=(im.astype(np.float32)*a+r[...,:3]*ra*(1-a))/np.maximum(oa,1e-4);r[...,3:]=oa
def save(L,p,q=86):
    a=np.clip(L,0,None).copy();a[...,3]*=255;a=np.clip(a,0,255).astype(np.uint8);im=Image.fromarray(cv2.cvtColor(a,cv2.COLOR_BGRA2RGBA));im=im.crop(im.getbbox());im.save(p+'.webp',quality=q,method=6);t=im.copy();t.thumbnail((400,400));t.save(p+'-t.webp',quality=80,method=6)
