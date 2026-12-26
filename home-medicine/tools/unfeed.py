"""Decrypts feed/ into a private folder OUTSIDE the repository, to correct records. Usage: HM_KEY=... python3 unfeed.py /home/claude/priv"""
import sys,os,json,base64,pathlib,re
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
root=pathlib.Path(__file__).resolve().parent.parent;out=pathlib.Path(sys.argv[1]).resolve();assert root.parent not in [out,*out.parents],'choose a folder outside the repository'
out.mkdir(parents=True,exist_ok=True);k=AESGCM(base64.urlsafe_b64decode(os.environ['HM_KEY']+'='))
for f in sorted((root/'feed').glob('*.bin')):
    d=f.read_bytes();r=json.loads(k.decrypt(d[:12],d[12:],None));(out/(re.sub(r'[^\w-]','_',r['id'])+'.json')).write_text(json.dumps(r,ensure_ascii=False));print(r['id'],'|',r['name'],'|',r.get('quantity'),r.get('unit'),'|',r.get('expiry'),'| photos',len(r['photos']))
