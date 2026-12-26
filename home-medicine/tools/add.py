"""One command for many products: cut-outs + record + encrypted feed.
Usage: HM_KEY=... python3 add.py batch.json [--dry]
batch.json (keep it OUTSIDE the repository) = {"scale":1.2145,"src":"/dir/%s-image.jpg","items":[{record fields...,
  "cut":[[["photo",[[x,y] TL,TR,BR,BL],width,height,turn?],...], ...]}]}   one inner list = one picture (faces are stacked), first = cover.
Points are in the coordinates seen on screen; scale converts them to the file. turn = 90/180/270 clockwise after straightening."""
import sys,json,os,time,base64,subprocess,tempfile,pathlib
here=pathlib.Path(__file__).resolve().parent;sys.path.insert(0,str(here));sys.dont_write_bytecode=True
from cutout import *
from concurrent.futures import ThreadPoolExecutor
b=json.load(open(sys.argv[1]));dry='--dry' in sys.argv;tmp=tempfile.mkdtemp();K=b.get('scale',1)
R={90:cv2.ROTATE_90_CLOCKWISE,180:cv2.ROTATE_180,270:cv2.ROTATE_90_COUNTERCLOCKWISE}
def face(f):
    n,p,w,h=f[:4];a=cv2.imread(b['src']%n);a=cv2.warpPerspective(a,cv2.getPerspectiveTransform(np.float32(p)*K,np.float32([[0,0],[w,0],[w,h],[0,h]])),(w,h),flags=cv2.INTER_CUBIC);a=tone(a,(224,238,242))
    return cv2.rotate(a,R[f[4]]) if len(f)>4 else a
uri=lambda p:'data:image/webp;base64,'+base64.b64encode(open(p,'rb').read()).decode()
def make(t):
    i,it=t;ph=[]
    for j,g in enumerate(it.pop('cut')):
        a=[face(f) for f in g];w=max(x.shape[1] for x in a);L=layer(w,sum(x.shape[0] for x in a)+24*(len(a)-1));y=0
        for x in a:over(L,x,mask(*x.shape[:2],10),(w-x.shape[1])//2,y);y+=x.shape[0]+24
        save(L,f'{tmp}/{i}-{j}',82);ph.append(uri(f'{tmp}/{i}-{j}.webp'))
    now=int(time.time()*1000)+i;it={'unit':'ampula','expiryPrecision':'month','expiryEstimated':True,**it}
    it.update(photos=ph,thumb=uri(f'{tmp}/{i}-0-t.webp'),thumbFor=str(len(ph[0]))+ph[0][-32:],created=now,updated=now)
    if it.get('simple',{}).get('src'):it.setdefault('leaflet',it['simple']['src'])
    for k in('id','name','category','subcategory','quantity','expiry'):assert k in it,(it.get('name'),k)
    o=f'{tmp}/{i}.json';json.dump(it,open(o,'w'),ensure_ascii=False);return o
with ThreadPoolExecutor(2) as e:files=list(e.map(make,enumerate(b['items'])))
ims=[Image.open(f'{tmp}/{i}-{j}-t.webp').convert('RGBA') for i,it in enumerate(b['items']) for j in range(9) if os.path.exists(f'{tmp}/{i}-{j}-t.webp')]
s=Image.new('RGB',(6*260,(len(ims)+5)//6*260),(40,60,70))
for n,im in enumerate(ims):im.thumbnail((250,250));s.paste(im,(n%6*260,n//6*260),im)
s.save('/tmp/sheet.png')
if not dry:subprocess.run([sys.executable,str(here/'feed.py'),*files],check=True)
print('ok',len(files),'products')
