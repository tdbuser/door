"""«Съёмка» zip + text JSON -> record -> feed. Look only at sheet.jpg and leaflet-*.jpg first.
  python3 fromzip.py semka.zip --look /home/claude/priv/x
  HM_KEY=... python3 fromzip.py semka.zip text.json [--dry]
text.json holds the text fields (name, brand, category, subcategory, unit, expiry, purpose, simple, ...). Keep it outside the repository.
Optional: "tr" keyed by photo number from 1 ({"3":{"ru":..,"uz":..}}), "leaf" {"ru":n,"uz":n}. Photo bytes stay as sent, so the draft on the phone is not doubled."""
import sys,json,base64,io,zipfile,time,pathlib,subprocess,re
here=pathlib.Path(__file__).resolve().parent;repo=here.parent.parent
z=zipfile.ZipFile(sys.argv[1]);info=json.loads(z.read('info.json'))
assert re.fullmatch(r'[\w-]{1,60}',info['id'])
if sys.argv[2]=='--look':
    out=pathlib.Path(sys.argv[3]).resolve();assert repo not in [out,*out.parents];out.mkdir(parents=True,exist_ok=True)
    for n in z.namelist():
        if re.fullmatch(r'sheet\.jpg|leaflet-\d+\.jpg',n):(out/n).write_bytes(z.read(n));print(out/n)
    print(json.dumps(info,ensure_ascii=False));sys.exit()
from PIL import Image,ImageOps
src=pathlib.Path(sys.argv[2]).resolve();assert repo not in [src,*src.parents],'keep text.json outside the repository'
rec=json.loads(src.read_text());raw=[z.read(s['file']) for s in info['slots']]
ph=['data:image/%s;base64,'%('webp' if s['file'].endswith('webp') else 'jpeg')+base64.b64encode(b).decode() for s,b in zip(info['slots'],raw)]
sig=lambda x:str(len(x))+x[-24:]
if 'tr' in rec:rec['tr']={sig(ph[int(k)-1]):v for k,v in rec['tr'].items()}
leafs=[i for i,s in enumerate(info['slots']) if s['slot']=='leaf'];pick=rec.pop('leaf',None) or ({'ru':leafs[0]+1,'uz':leafs[0]+1} if leafs else {})
if pick:rec['leafPhotos']={k:sig(ph[n-1]) for k,n in pick.items()}
im=Image.open(io.BytesIO(raw[0])).convert('RGB');im.thumbnail((480,480));b=io.BytesIO();im.save(b,'JPEG',quality=78)
q=str(info.get('quantity') or '').replace(',','.')
now=int(time.time()*1000);rec={'expiryPrecision':'month','expiryEstimated':True,**rec,'id':info['id'],'photos':ph,'thumb':'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode(),'thumbFor':str(len(ph[0]))+ph[0][-32:],'created':now,'updated':now}
if q and 'quantity' not in rec:rec['quantity']=float(q) if '.' in q else int(q)
for k in('name','category','subcategory','unit','expiry'):assert k in rec,k
o=src.parent/(info['id']+'.json');o.write_text(json.dumps(rec,ensure_ascii=False))
if '--dry' not in sys.argv:subprocess.run([sys.executable,str(here/'feed.py'),str(o)],check=True)
print('ok',info['id'],rec['name'],len(ph),'photos')
