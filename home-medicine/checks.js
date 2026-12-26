/* Family health checklist. Data stays in this browser (localStorage), nothing is sent. */
(()=>{
const KEY='hm-checks';
const A=[['bp','Давление и вес',12],['dent','Стоматолог',6],['eye','Окулист',12],['blood','Сахар, холестерин, кровь, моча, креатинин',12],['hep','Гепатит B, C и ВИЧ (один раз)',0]];
const W=[['gyn','Гинеколог',12],['breast','Грудь и шейка матки по возрасту',12]];
const C=[['vac','Прививки по календарю',12],['ped','Педиатр: рост, речь, развитие',12],['dent','Стоматолог',6],['eye','Проверка зрения и слуха',12]];
const O=[['bp','Терапевт: давление, пульс, сахар, почки',6],['eye','Окулист: давление глаза, катаракта',12],['dent','Зубы и слух',12],['gut','Кал на скрытую кровь (до 75 лет)',12],['flu','Прививка от гриппа',12],['mem','Память: заметили изменения? Невролог',12]];
const PEOPLE=[['me','Я',A],['wife','Жена',A.concat(W)],['kid','Дочка',C],['dad','Папа',O.concat([['pros','Уролог (простата)',12]])],['mom','Мама',O.concat(W,[['bone','Плотность костей (с 65 или при риске)',24]])],['sis','Сестра',A.concat(W)],['neph','Племянник',C]];
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
const save=d=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{alert('Не удалось сохранить')}};
const due=(d,p,i)=>{const at=(d.done||{})[p+'.'+i[0]];if(!at)return true;if(!i[2])return false;const n=new Date(at);n.setMonth(n.getMonth()+i[2]);return n<=new Date()};
const count=d=>PEOPLE.reduce((s,[p,,l])=>s+l.filter(i=>due(d,p,i)).length,0);
const css=document.createElement('style');
css.textContent='.hm-ban{display:block;margin:8px 12px;padding:12px 14px;border-radius:12px;background:#b3261e;color:#fff;font:600 15px/1.35 system-ui,sans-serif;text-decoration:none;animation:hmb 1.4s ease-in-out infinite}@keyframes hmb{50%{opacity:.55}}@media(prefers-reduced-motion:reduce){.hm-ban{animation:none}}';
document.head.append(css);
const box=document.getElementById('hmList');
if(!box){
  const a=document.createElement('a');a.className='hm-ban';a.href='checks.html';
  const up=()=>{const n=count(load());a.textContent='🔔 Проверки здоровья семьи: не пройдено '+n+'. Нажмите';a.hidden=!n};
  up();document.querySelector('main').before(a);addEventListener('pageshow',up);return;
}
const el=(t,p,o)=>{const e=Object.assign(document.createElement(t),o);p.append(e);return e};
const draw=open=>{const d=load();box.textContent='';
  for(const [p,name,list] of PEOPLE){
    const det=el('details',box,{open:open===p});det.ontoggle=()=>{if(det.open)open=p};
    const left=list.filter(i=>due(d,p,i)).length;
    el('summary',det,{textContent:((d.names||{})[p]||name)+(left?' — 🔴 '+left:' — ✅')});
    const ul=el('ul',det,{});
    for(const i of list){const li=el('li',ul,{}),lb=el('label',li,{}),cb=el('input',lb,{type:'checkbox',checked:!due(d,p,i)});
      const at=(d.done||{})[p+'.'+i[0]];
      lb.append(' '+i[1]+(at?' (пройдено '+new Date(at).toLocaleDateString('ru-RU')+')':''));
      cb.onchange=()=>{const n=load();n.done=n.done||{};if(cb.checked)n.done[p+'.'+i[0]]=new Date().toISOString();else delete n.done[p+'.'+i[0]];save(n);draw(p)};}
    for(const [f,label] of [['names','Имя'],['glasses','Очки (из рецепта: SPH, CYL, AXIS)'],['notes','Заметки: диагнозы, что сказал врач']]){
      const lb=el('label',det,{className:'fld',textContent:label}),inp=el('input',lb,{value:(d[f]||{})[p]||''});
      inp.onchange=()=>{const n=load();n[f]=n[f]||{};n[f][p]=inp.value.trim();save(n);if(f==='names')draw(p)};}
  }};
draw();
})();
