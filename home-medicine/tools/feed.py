"""Adds or updates one product in feed/ (encrypted, AES-256-GCM).
Usage: HM_KEY=<43 characters from the owner's personal link> python3 feed.py record.json
The key is NEVER written to the repository. The owner keeps it as a personal link."""
import sys,os,json,base64,hashlib,hmac,pathlib
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
key=base64.urlsafe_b64decode(os.environ['HM_KEY']+'=');assert len(key)==32
root=pathlib.Path(__file__).resolve().parent.parent/'feed';root.mkdir(exist_ok=True)
idx=root/'index.json';data=json.loads(idx.read_text()) if idx.exists() else {'v':1,'items':[]}
for path in sys.argv[1:]:
    rec=json.load(open(path));name=hmac.new(key,rec['id'].encode(),hashlib.sha256).hexdigest()[:20]
    raw=json.dumps(rec,ensure_ascii=False).encode();iv=os.urandom(12);(root/(name+'.bin')).write_bytes(iv+AESGCM(key).encrypt(iv,raw,None))
    old=next((i for i in data['items'] if i['f']==name),None)
    if old:old['r']+=1
    else:data['items'].append({'f':name,'r':1})
idx.write_text(json.dumps(data))
