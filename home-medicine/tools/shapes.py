"""Cut-outs from the owner's photos. from shapes import *; set(src='/mnt/user-data/uploads/%s-image.jpg', out='/home/claude/out/')
Points are given in the coordinates of the picture as displayed; sw = displayed width (tall photo 1353, wide 2121).
cutm: outline of any shape (bottle, blister, box + blister). quad: one box side made straight. paper: leaflet made straight, shadows evened.
Every call writes NAME.webp and NAME-t.webp (thumbnail). Nothing is drawn in or retouched."""
import sys;sys.dont_write_bytecode=True
from cutout import *
from PIL import ImageOps
C={'src':'/mnt/user-data/uploads/%s-image.jpg','out':'/home/claude/out/'}
def setup(**k):C.update(k);__import__('os').makedirs(C['out'],exist_ok=True)
rd=lambda n:cv2.cvtColor(np.array(ImageOps.exif_transpose(Image.open(C['src']%n)).convert('RGB')),cv2.COLOR_RGB2BGR)
ell=lambda x,y,a,b:[(x+a*np.cos(t),y+b*np.sin(t)) for t in np.linspace(0,6.283,120)]
def _w(a,p,w,h,k):return cv2.warpPerspective(a,cv2.getPerspectiveTransform(np.float32(p)*k,np.float32([[0,0],[w,0],[w,h],[0,h]])),(w,h),flags=cv2.INTER_CUBIC)
def cutm(n,polys,name,sw=1353,g=1.15,mx=1500):
    a=rd(n);k=a.shape[1]/sw;a=cv2.convertScaleAbs(a,alpha=g,beta=3);m=np.zeros(a.shape[:2],np.uint8)
    for p in polys:cv2.fillPoly(m,[np.int32(np.float32(p)*k)],255)
    x,y,w,h=cv2.boundingRect(m);m=cv2.GaussianBlur(cv2.erode(m,np.ones((5,5))),(7,7),0)[y:y+h,x:x+w];c=a[y:y+h,x:x+w];s=min(1,mx/max(c.shape[:2]))
    if s<1:c=cv2.resize(c,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);m=cv2.resize(m,(c.shape[1],c.shape[0]),interpolation=cv2.INTER_AREA)
    L=layer(c.shape[1],c.shape[0]);over(L,c,m.astype(np.float32)/255,0,0);save(L,C['out']+name,82)
def quad(n,p,w,h,name,sw=1353,rad=12,g=1.18):
    a=rd(n);a=_w(a,p,w,h,a.shape[1]/sw);L=layer(w,h);over(L,cv2.convertScaleAbs(a,alpha=g,beta=4),mask(h,w,rad),0,0);save(L,C['out']+name,82)
def paper(n,p,w,h,name,sw=1353):
    a=rd(n);a=_w(a,p,w,h,a.shape[1]/sw);s=cv2.resize(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY),None,fx=.25,fy=.25)
    bg=cv2.resize(cv2.GaussianBlur(cv2.morphologyEx(s,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)),(0,0),18),(w,h));f=np.clip(238/np.maximum(bg,60).astype(np.float32),1,2.6)[...,None]
    L=layer(w,h);over(L,np.clip(a*f,0,255).astype(np.uint8),mask(h,w,10),0,0);save(L,C['out']+name,82)
def sheet(names,path='/tmp/sheet.png',cols=4,s=420):
    S=Image.new('RGB',(cols*s,-(-len(names)//cols)*s),(60,110,130))
    for i,n in enumerate(names):t=Image.open(C['out']+n+'.webp');t.thumbnail((s-8,s-8));S.paste(t,(i%cols*s,i//cols*s),t)
    S.save(path)
