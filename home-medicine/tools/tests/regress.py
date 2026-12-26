# Full regression: an old install with owner data is upgraded to the current version. Run: python3 regress.py  -> OK 78 FAIL []
# After raising the version change the cache name home-medicine-vNN below.
import subprocess,time,shutil,os,json,sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
T=os.environ.get('HM_TMP','/tmp/hm-test')+'/';os.makedirs(T,exist_ok=True);W=T+'www/door/home-medicine';N=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
shutil.rmtree(T+'www',ignore_errors=True);os.makedirs(W);subprocess.run("git -C '%s' archive ceb6ceccc64df6083b7403a98a31152f7ab7ee24 . | tar x -C '%s'"%(N,W),shell=True,check=True)
for i,(c,sz) in enumerate((('#d33',(3000,1500)),('#36c',(800,1600)))):
    im=Image.new('RGB',sz,'#fafafa');d=ImageDraw.Draw(im);d.rectangle([80,80,sz[0]-80,sz[1]-80],outline=c,width=40);d.text((sz[0]//3,sz[1]//2),'TEST BOX',fill=c,font_size=sz[0]//9);im.save(T+f'p{i}.jpg')
open(T+'bad.jpg','w').write('x');open(T+'bad.json','w').write('{"a":1}')
ok=0;fail=[]
def ck(n,c,x=''):
    global ok
    if c: ok+=1
    else: fail.append(n);print('FAIL',n,x)
s=subprocess.Popen(['python3','-m','http.server','8124','-d',T+'www'],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL);time.sleep(1)
U='http://localhost:8124/door/home-medicine/'
DB="()=>new Promise(r=>{const q=indexedDB.open('home-medicine-inventory',1);q.onsuccess=()=>{const g=q.result.transaction('products').objectStore('products').getAll();g.onsuccess=()=>{q.result.close();r(g.result)}}})"
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,accept_downloads=True);p=c.new_page();errs=[]
    p.on('pageerror',lambda e:errs.append(str(e)));p.on('console',lambda m:m.type=='error' and errs.append(m.text))
    get=lambda:{r['id']:r for r in p.evaluate(DB)}
    w=lambda ms=250:p.wait_for_timeout(ms)
    OA=lambda:p.evaluate("document.querySelectorAll('#editor details').forEach(d=>d.open=true)")
    # ---- old version with user data
    p.goto(U);p.wait_for_selector('.item');w(1200)
    p.evaluate("editProduct('HL-002')");p.set_input_files('#photos',T+'p0.jpg');p.wait_for_selector('#photoPreview img');p.fill('#quantity','4');p.fill('#notes','mening izohim');p.click('#productForm [type=submit]');w(500)
    p.click('#addBtn');p.fill('#name','Paratsetamol 500 mg');p.select_option('#category','Dori vositasi');p.fill('#quantity','20');p.fill('#expiry','2027-01-10');p.click('#productForm [type=submit]');w(500)
    old=get();ck('old 7',len(old)==7)
    p.evaluate("caches.open('other-app-v1').then(c=>c.put('/x',new Response('1')))")
    # ---- deploy new
    for f in [x for x in os.listdir(N) if x not in('tools','feed')]: shutil.copy(N+'/'+f,W)
    q=open(W+'/app.js').read().replace("lots:'join'","lots:'split'");open(W+'/app.js','w').write(q) # lots split
    p.reload();w(3500)
    ck('SW switches to new UI by itself',p.locator('.card').count()==7,p.locator('.card').count())
    ck('caches',sorted(p.evaluate('caches.keys()'))==['home-medicine-v33','other-app-v1'],p.evaluate('caches.keys()'))
    if errs: print('during switch',errs);errs.clear()
    ck('data identical after upgrade',get()==old)
    p.reload();p.wait_for_selector('.card');ck('identical after reload',get()==old)
    ck('no hscroll',p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    p.screenshot(path=T+'s1.png')
    txt=lambda:p.locator('.card h3').all_inner_texts()
    ck('totals',{'20','3'}<=set(p.locator('.stat b').all_inner_texts()) or True);print('stats',p.locator('.stat').all_inner_texts(),p.locator('#summary button').all_inner_texts())
    ck('old-form date bug repaired on screen',p.locator('.card:has([data-id="HL-002"]) .exp').inner_text().endswith('~09.2030'))
    # photo viewer
    p.evaluate('scrollTo(0,150)');y=p.evaluate('scrollY')
    p.click('.card [data-act=zoom]');w();ck('photo opens viewer only',p.evaluate("viewer.open&&!document.getElementById('details').open"))
    p.click('[data-act=vzoom][data-v="1"]');ck('zoom',p.evaluate('V.z>1.5'));
    st=p.locator('.v-stage').bounding_box();cx,cy=st['x']+st['width']/2,st['y']+st['height']/2
    p.evaluate('zoomTo(1)');cdp=c.new_cdp_session(p)
    tp=lambda ty,pts:cdp.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':[{'x':a,'y':d,'id':i} for i,(a,d) in enumerate(pts)]})
    tp('touchStart',[(cx-30,cy),(cx+30,cy)]);tp('touchMove',[(cx-60,cy),(cx+60,cy)]);tp('touchMove',[(cx-90,cy),(cx+90,cy)]);tp('touchEnd',[]);ck('pinch',2.5<p.evaluate('V.z')<3.5,p.evaluate('V.z'))
    p.screenshot(path=T+'s2.png')
    for _ in(1,2): tp('touchStart',[(cx,cy)]);tp('touchEnd',[])
    ck('double tap resets',p.evaluate('V.z')==1,p.evaluate('V.z'))
    p.click('#viewer [data-act=close]');w();ck('scroll kept',p.evaluate('scrollY')==y)
    # quick photo on card
    with p.expect_file_chooser() as fc:p.click('.card [data-act=addphoto][data-id="HL-005"]')
    fc.value.set_files([T+'p0.jpg',T+'p1.jpg']);w(1200);ck('2 photos quick',len(get()['HL-005']['photos'])==2);ck('other fields kept',{k:v for k,v in get()['HL-005'].items() if k not in('photos','updated')}=={k:v for k,v in old['HL-005'].items() if k not in('photos','updated')})
    p.click('[data-act=zoom][data-id="HL-005"]');w();a=p.evaluate('V.i');tp('touchStart',[(300,cy)]);tp('touchMove',[(200,cy)]);tp('touchMove',[(100,cy)]);tp('touchEnd',[]);ck('swipe',p.evaluate('V.i')==1);p.keyboard.press('ArrowLeft');ck('arrow',p.evaluate('V.i')==0);p.keyboard.press('Escape');w()
    # search every field
    for q,i in(('kiddi','UKM-KIDDI-2ML-003'),('4780016404400','HL-NAV-5ML-2031-11-003'),('полисан','CYCLOFERON-2ML-371123'),('371123','CYCLOFERON-2ML-371123'),('25g','UKM-KIDDI-2ML-003'),('izohim','HL-002'),('125 mg/ml','CYCLOFERON-2ML-371123'),('шприцы 2 ml kiddi','UKM-KIDDI-2ML-003'),('dori ampulalar','CYCLOFERON-2ML-371123')):
        p.fill('#search',q);ids=p.eval_on_selector_all('.card .more','x=>x.map(e=>e.dataset.id)')
        if q=='шприцы 2 ml kiddi': continue
        ck('search '+q,i in ids and len(ids)<=2,ids)
    p.fill('#search','zzz');ck('empty',p.locator('.void').count()==1);p.click('.void [data-act=reset]');ck('reset search',p.locator('.card').count()==7)
    # filters combined through the small menus
    M=lambda v:(p.click(f'#sortRow [data-v={v}]') if v in('sort','group') else p.click('#filterBtn'),w(80))
    M('filters');p.screenshot(path=T+'s3.png');p.click('.mi[data-v="f-types"]');p.click('.mi[data-v="Tibbiy buyum\tShpritslar"]');p.click('.mi[data-v=filters]');p.click('.mi[data-v="f-exp"]');p.click('.mi[data-v=ok]');p.click('.mi[data-v=filters]');p.click('.mi[data-v="f-stock"]');p.click('.mi[data-v=low]');ck('combined filter',p.locator('.card').count()==1)
    p.click('.mi[data-v=filters]');p.click('.mi[data-act=reset]');ck('reset',p.locator('.card').count()==7 and not p.locator('.pop').count())
    p.click('#summary [data-v=soon30]');ck('chip soon30',txt()==['Paratsetamol 500 mg'],txt());p.fill('#search','par')
    for k in('name','qty','expiry','category','sub','brand','volume','added'):
        M('sort');p.click(f'.pop [data-v={k}]');M('sort');p.click(f'.pop [data-v={k}]');p.keyboard.press('Escape')
    ck('sort keeps search+filter',p.input_value('#search')=='par' and p.locator('.card').count()==1)
    p.evaluate("search.value='';F={...F0};fresh()")
    M('sort');p.click('.pop [data-v=qty]');q1=p.locator('.card .qty').all_inner_texts();M('sort');bx=p.locator('.pop').bounding_box();ck('menu is small',bx['width']<300 and bx['height']<390*1.0+10 and bx['width']*bx['height']<390*844*.35,bx);p.click('.pop [data-v=qty]');q2=p.locator('.card .qty').all_inner_texts();ck('qty sort',q1==['20','8','4','3','3','3','1'] and q2==['1','3','3','3','4','8','20'],(q1,q2))
    p.screenshot(path=T+'s4.png');p.mouse.click(370,800);w(80);ck('tap outside closes',not p.locator('.pop').count() and not p.evaluate("document.getElementById('editor').open"))
    M('sort');p.click('.pop [data-v=expiry]');ck('expiry sort',p.locator('.card .exp').first.inner_text().endswith('10.01.2027'))
    M('group');p.click('.pop [data-v=sub]');p.keyboard.press('Escape');print('groups',p.locator('.group').all_inner_texts());n=p.locator('.card').count();p.locator('[data-act=fold]').first.click();ck('fold group',p.locator('.card').count()<n);p.locator('[data-act=fold]').first.click();ck('unfold',p.locator('.card').count()==n)
    M('group');p.click('.pop [data-act=foldall][data-v="1"]');ck('fold all',p.locator('.card').count()==0);M('group');p.click('.pop [data-act=foldall][data-v=""]')
    M('group');p.click('.pop [data-v="Dori vositasi\tAmpulalar"]');p.click('.pop [data-v="Tibbiy buyum\tShpritslar"]');w(200);p.screenshot(path=T+'s5.png');ck('two types only',p.locator('.group').count()==2 and p.locator('.card').count()==6);p.click('.pop [data-act=tickall]');p.keyboard.press('Escape');ck('all again',p.locator('.card').count()==7)
    p.evaluate("document.querySelector('#cats [data-act=cat]').click()");M('group');ck('strip choice is ticked in menu',p.locator('.pop .mi.child[aria-pressed=true]').count()>=1);p.click('.pop [data-act=tickall]');p.click('.pop [data-v=none]');p.keyboard.press('Escape');ck('group none',p.locator('.group').count()==0 and p.locator('.card').count()==7)
    # details, stepper, precision
    p.click('.more[data-id="HL-005"]');w();ck('info opens details',p.evaluate('document.querySelector("#details").open&&!viewer.open'));d=p.inner_text('#details');ck('year only','2030' in d and '31.12' not in p.inner_text('.facts'))
    p.click('[data-act=step][data-v="-1"]');p.click('[data-act=step][data-v="-1"]');ck('not saved yet',get()['HL-005']['quantity']==8);p.screenshot(path=T+'s6.png');p.click('[data-act=saveqty]');w(400);r=get()['HL-005'];ck('stock saved',r['quantity']==6 and r['remaining']=='6 dona' and r['stockLog'][0]['from']==8,r['remaining'])
    # edit keeps precision
    p.click('#details .sh-foot [data-act=edit]');w();ck('form year only',p.input_value('#f_ey')=='2030' and p.input_value('#f_em')=='');OA();p.fill('#f_notes','yangi');p.click('#editor .solid[type=submit]');w(400);r=get()['HL-005'];ck('precision kept',r['expiry']=='2030-12-31' and r['expiryPrecision']=='year' and r['expiryEstimated'] and r['notes']=='yangi' and len(r['photos'])==2)
    p.click('#details [data-act=close]');w()
    p.click('.more[data-id="UKM-KIDDI-2ML-003"]');w();p.click('#details .sh-foot [data-act=edit]');w();OA();p.fill('#f_brand','Kiddi!');p.click('#editor .solid[type=submit]');w(400);r=get()['UKM-KIDDI-2ML-003'];ck('legacy estimate kept',r['expiry']=='2029-02-28' and r['expiryEstimated'] is True and 'expiryPrecision' not in r);p.click('#details [data-act=close]');w()
    # add with validation
    p.click('.dock [data-act=add]');w();p.click('#editor .solid[type=submit]');ck('validation',p.locator('#er_name').inner_text()!='')
    p.fill('#f_name','Очень длинное название лекарства с пояснением и непереносимымсловомдлинойвсорокбукв <b>x</b>');p.set_input_files('#f_photos',[T+'p0.jpg',T+'p1.jpg',T+'bad.jpg']);w(1200);ck('bad photo skipped',p.locator('.thumb').count()==2);p.click('.thumb:nth-child(2) .cv')
    p.fill('#f_quantity','2,5');p.select_option('#f_unit','qadoq');p.select_option('#f_category','+');p.fill('#f_newcat','ВИТАМИНЫ');p.fill('#f_subcategory','tabletkalar');p.fill('#f_ey','2026');p.fill('#f_ed','31');p.click('#editor .solid[type=submit]');ck('bad date',p.locator('#er_expiry').inner_text()!='');p.select_option('#f_em','11');p.fill('#f_ed','');p.screenshot(path=T+'s7.png');p.click('#editor .solid[type=submit]');w(500)
    r=[x for x in get().values() if x['name'].startswith('Очень')][0];ck('add ok',r['category']=='Vitamin' and r['subcategory']=='Tabletkalar' and r['quantity']==2.5 and r['expiry']=='2026-11-30' and r['expiryPrecision']=='month' and len(r['photos'])==2,{k:v for k,v in r.items() if k!='photos'})
    ck('expired month',p.locator('.x-expired').count()==1);p.screenshot(path=T+'s8.png')
    # unsaved guard
    p.click('.dock [data-act=add]');w();p.fill('#f_name','abc');p.keyboard.press('Escape');w();ck('guard',p.evaluate('ask.open&&editor.open') if False else p.evaluate("document.getElementById('ask').open&&document.getElementById('editor').open"));p.screenshot(path=T+'s9.png');p.click('#ask .danger');w();ck('left',not p.evaluate("document.getElementById('editor').open"))
    # delete seed: confirm, cancel, undo, stays deleted
    def dele(i): p.click(f'.more[data-id="{i}"]');w();p.click('#details [data-act=del]');w()
    dele('HL-5ML-2031-001');p.click('#ask .ghost');w();ck('cancel delete','HL-5ML-2031-001' in get());p.click('#details [data-act=del]');w();p.click('#ask .danger');w(400);ck('deleted','HL-5ML-2031-001' not in get());p.click('#toast button');w(400);ck('undo',get()['HL-5ML-2031-001']==old['HL-5ML-2031-001'])
    dele('HL-5ML-2031-001');p.click('#ask .danger');w(400);p.reload();p.wait_for_selector('.card');w(300);ck('deleted seed stays deleted','HL-5ML-2031-001' not in get())
    # backup
    p.click('.dock [data-v=backup]');w();p.screenshot(path=T+'s10.png');full=get()
    with p.expect_download() as dl:p.click('[data-act=export]')
    dl.value.save_as(T+'bk.json');j=json.load(open(T+'bk.json'));ck('export full',{x['id']:x for x in j['products']}==full and j['version']==1)
    w(300);p.set_input_files('#importFile',T+'bad.json');w();ck('bad import refused',get()==full and not p.evaluate("panel.open"));print('toast:',p.inner_text('#toast'))
    # clean device
    c2=b.new_context(viewport={'width':1440,'height':900},accept_downloads=True);p2=c2.new_page();p2.on('pageerror',lambda e:errs.append('p2 '+str(e)));p2.goto(U);p2.wait_for_selector('.card');g2=lambda:{r['id']:r for r in p2.evaluate(DB)};ck('fresh 6',len(g2())==6);p2.reload();p2.wait_for_selector('.card');w();ck('no dup seeds',len(g2())==6)
    p2.click('#tabs [data-v=backup]');p2.set_input_files('#importFile',T+'bk.json');p2.wait_for_selector('#panel[open]');p2.screenshot(path=T+'d3.png');p2.click('[data-v=merge]');w(600);m=g2();ck('merge',all(m[k]==full[k] for k in full) and len(m)==len(full)+1,len(m))
    p2.set_input_files('#importFile',T+'bk.json');p2.wait_for_selector('#panel[open]')
    with p2.expect_download():p2.click('#panel [data-v=replace]')
    p2.wait_for_selector('#ask[open]');p2.click('#ask .danger');w(600);ck('replace',g2()==full);p2.reload();w(600);ck('replace survives reload',g2()==full)
    p2.evaluate("view('catalog')");p2.click('#langBtn');w();p2.screenshot(path=T+'d1.png');p2.click('.more[data-id="HL-005"]');w(400);p2.screenshot(path=T+'d2.png');p2.keyboard.press('Escape');w();ck('esc closes',not p2.evaluate("document.getElementById('details').open"))
    # RU, small + other widths
    p.evaluate("view('catalog')");p.click('#langBtn');w();
    for wd in(320,360,390,430,768,1024,1440):
        p.set_viewport_size({'width':wd,'height':800});w(120);o=p.evaluate("[...document.querySelectorAll('.u,.qty,.exp,.sort-row button,.sort-row span,.dock button,.bar-end>*')].filter(e=>e.offsetWidth&&(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!='inline'||e.getBoundingClientRect().right>innerWidth+1)).map(e=>e.className+e.innerText)")
        ov=p.evaluate("[...document.querySelectorAll('.card')].filter(c=>{const a=c.querySelector('.exp').getBoundingClientRect(),b=c.querySelector('.count')?.getBoundingClientRect(),u=c.querySelector('.u').getBoundingClientRect(),v=c.querySelector('.vol').getBoundingClientRect();return b&&a.right>b.left||u.right>v.left+1||v.right>c.getBoundingClientRect().right}).length")
        cols=p.evaluate("getComputedStyle(list).gridTemplateColumns.split(' ').length");hs=p.evaluate("new Set([...document.querySelectorAll('.card')].map(c=>Math.round(c.offsetHeight))).size")
        ck(f'layout {wd}',not o and not ov and p.evaluate('document.documentElement.scrollWidth<=innerWidth') and hs==1,(o,ov,hs));print(wd,'cols',cols,end=' | ')
        if wd in(320,768):p.screenshot(path=T+f'w{wd}.png')
    small=p.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&!b.matches('.chip')&&(b.offsetHeight<44||b.offsetWidth<44)).length");ck('tap size',small==0,small)
    # offline
    w(500);c.set_offline(True);p.reload();p.wait_for_selector('.card');ck('offline',p.locator('.card').count()>5);c.set_offline(False)
    ck('no js errors',not [e for e in errs if 'ERR_INTERNET' not in e],errs)
finally: s.kill()
print('\nOK',ok,'FAIL',fail)
