import { designs, defaults, fields, makeLayout } from './layouts.js';
import { drawRoom } from './drawing.js';

const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const dims = { ...defaults };
let design = designs.find(d => d.id === query.get('forslag')) || designs[0];
let season = query.get('sesong') === 'sommer' ? 'summer' : 'winter';
let view = ({ rom:'room', plan:'plan' })[query.get('visning')] || 'interior';
let selected = null;
let layout;
let pins = [];
const sketch = $('sketch');
const photo = $('concept');
const modal = $('full');
const winter = () => season === 'winter';
const picture = d => './images/' + d.id + (winter() ? '' : '-sommer') + '.webp';
const plans = d => makeLayout(d, dims, $('dresser').checked, $('openWall').checked);
const button = (tag, val, html) => '<button data-' + tag + '="' + val + '">' + html + '</button>';
const external = ([label, url]) => '<a target="_blank" rel="noopener noreferrer" href="' + url + '">' + label + ' ↗</a>';
const number = n => String(n).replace('.', ',');
const size = item => (['hooks','divider'].includes(item.id) ? [item.w,item.d,item.h] : [item.d,item.w,item.h]).map(number).join(' × ') + ' cm';
function pressed(tag,value) {
  for(const b of document.querySelectorAll('[data-'+tag+']')) b.setAttribute('aria-pressed',b.getAttribute('data-'+tag) === value);
}
function sync() {
  const q = new URLSearchParams({forslag:design.id, sesong:winter()?'vinter':'sommer', visning: view==='room'?'rom':view});
  for (const [key,n] of Object.entries(dims)) if(n!==defaults[key]) q.set(key,n);
  if (!$('dresser').checked) q.set('kommode','nei');
  if ($('openWall').checked) q.set('vegg','aapen');
  history.replaceState(null,'','?'+q+location.hash);
}
function draw() {
  pins = view==='interior' ? [] : drawRoom(sketch, layout, {spatial:view==='room',selected,season});
}
function showView(next) {
  view=next;
  const interior = view==='interior';
  $('stage').dataset.display=view;
  for (const id of ['previous','next','zoom','concept']) $(id).hidden=!interior;
  sketch.hidden=interior;
  pressed('view',view);
  const piece=layout.items.find(i=>i.id===selected);
  $('caption').textContent=interior ? 'KI-illustrasjon av stemning og farger. Se skissen for mål, sikringsskap og fliskant.'
    : 'Skisse i cm · '+(piece?'Velg et annet nummer for å se flere møbelmål.':'Velg et nummer for å se målene. Tallene viser til møbellisten.');
  if(interior && !$('dresser').checked) $('caption').textContent+=' Kommoden er bare fjernet i skissene.';
  $('selection').hidden=interior || !piece;
  $('selection').innerHTML=interior || !piece ? '' : '<b>'+piece.num+'</b><span><strong>'+piece.label+'</strong> · '+size(piece)+'</span><a href="#product-'+piece.id+'">Detaljer ↓</a>';
  if(interior && $('openWall').checked) $('caption').textContent+=' Endring av tverrveggen vises i skissene.';
  document.querySelectorAll('#goods details').forEach(el=>el.classList.toggle('active',el.dataset.product===selected));
  draw();
  sync();
}
function selectItem(id,fromBelow=false) {
  const piece=layout.items.find(i=>i.id===id);
  if(!piece)return;
  selected=id;
  const details=$('product-'+id);
  details.open=true;
  showView(view==='interior'?'plan':view);
  if(fromBelow || innerWidth<950) $('forslag').scrollIntoView({block:'start'});
}
function routine() {
  const storage = $('dresser').checked?'kommoden':'en kurv i skapet';
  const small = {bytte:'bench',vinter:'extra',luft:'wardrobe',eik: winter() ? ($('dresser').checked?'dresser':'wardrobe') : 'divider',enkelt:'bench'}[design.id];
  const rows = winter() ? [
    ['tray','Våte sko','Ta av støvlene på flisene og sett dem på brettet ved benken. Tørre sko kan stå på hylla.'],
    ['hooks','Dress og sekk','Barnet når to egne knagger ved døra. La dressen dryppe over flisene og heng sekken på den tørre siden.'],
    ['wardrobe','Vinterjakker',design.wardrobe],
    [small,'Luer og votter',!$('dresser').checked && design.divider?'Bruk en kurv i garderoben til tørre votter. La resten lufttørke på flissiden.':design.winter]
  ] : [
    ['bench','Sandaler og joggesko','Hold ett par per person ved benken. La skobrettet stå klart til regnværsdager.'],
    ['hooks','Regntøy og sekk','Lav knagg til sekken og en egen til regntøy. Voksne henger vindjakker på den øverste raden.'],
    ['wardrobe','Sesongbytte','Flytt rene vinterjakker opp eller til et annet rom. Bruk plassen nederst til sykling og tur.'],
    [small,'Solhatt og småting',design.divider && !$('dresser').checked?'Solbriller på spilehylla. Ha et ekstra skift i '+storage+'.':design.summer]
  ];
  $('routine').innerHTML=rows.map(([id,label,note])=>button('furniture',id,
    '<b>'+layout.items.find(i=>i.id===id).num+'</b><span><strong>'+label+'</strong>'+note+'</span><span aria-hidden="true">↗</span>')).join('');
  $('daily').textContent=winter()?'En våt vinterdag':'En sommerdag';
}
function measurements() {
  const {free,spare,issues,gap}=layout;
  $('fit').textContent=issues.length ? issues.join(' ') : 'I skissen står '+free+' cm igjen langs skapveggen og '+spare+' cm langs benkeveggen, før lister. Kontroller dørslag, varmekilde og lys på stedet.';
  $('fit').className=issues.length?'warning':'';
  const data=[[design.width+(design.extra?50:0),'Høyskap'],[design.bench,'Benk'],[gap,'Fri bredde']];
  $('stats').innerHTML=data.map(([n,s])=>'<div><strong>'+n+' <small>cm</small></strong>'+s+'</div>').join('');
  $('status').textContent=issues.length ? issues[0] : 'Skissemål med lukkede fronter. '+($('dresser').checked?'Kommoden forutsetter fri vegg ved ovnen.':'Plassen ved ovnen er holdt fri.');
  $('status').className=issues.length?'warning':'muted';
}
function render() {
  layout=plans(design);
  if(!layout.items.some(i=>i.id===selected))selected=null;
  const index=designs.indexOf(design)+1;
  $('title').textContent=design.name;
  $('kicker').textContent='0'+index+'  /  '+design.tagline;
  $('count').textContent='0'+index+'  /  05';
  $('idea').textContent=design.idea;
  $('tradeoff').textContent=design.cost;
  $('chosen').textContent='Forslag 0'+index+'  /  '+design.short;
  $('colors').innerHTML=design.colors.map(c=>'<i style="background:'+c+'"></i>').join('');
  photo.alt=design.short+' om '+(winter()?'vinteren':'sommeren')+', med garderobe og sitteplass til venstre, to knaggrekker ved døra'+(design.divider?', et kort spileskille til høyre':'')+' og lav kommode på høyre side.';
  if(photo.getAttribute('src')!==picture(design))photo.src=picture(design);
  for(const d of designs) {
    const el=$('layout-'+d.id);
    el.parentElement.setAttribute('aria-label',d.short+' – '+d.name);
    if(el.getAttribute('src')!==picture(d)) el.src=picture(d);
  }
  $('comparison').innerHTML=designs.map(d=>{
    const m=plans(d);
    return button('compare-pick',d.id,'<img alt="" src="'+picture(d)+'"><strong>'+d.name+'</strong><span>'+d.tagline+'</span><span>'+ (d.width+(d.extra?50:0))+' cm skap · '+d.bench+' cm benk</span><span>'+(m.issues.length?'Sjekk målene':m.gap+' cm fri bredde')+' ↗</span>');
  }).join('');
  $('sources').innerHTML='<h3>Fra Pinterest</h3>'+external([design.pin[0],layout.pin])+
    external(['Knagger i flere høyder','https://www.pinterest.com/pin/36451078227752707/'])+
    external(['Flere små inngangspartier','https://guide.pinterest.com/home-decor/back-door-coat-hook-ideas/']);
  $('goods').innerHTML=layout.items.map(i=>'<details data-product="'+i.id+'" id="product-'+i.id+'" '+(selected===i.id?'open':'')+'><summary><b>'+i.num+'</b><span>'+i.label+'<small>'+size(i)+'</small></span></summary><p>'+i.note+'</p><div>'+(i.link?external(i.link):'')+(i.second?external(i.second):'')+button('locate',i.id,'Vis i skissen ↑')+'</div></details>').join('');
  pressed('season',season); pressed('layout',design.id);
  routine(); measurements(); showView(view);
}
function choose(d) {
  design=d; selected=null; render();
}
$('layouts').innerHTML=designs.map(d=>button('layout',d.id,'<img id="layout-'+d.id+'" alt=""><span>'+d.short+'</span>')).join('');
$('openWall').checked=query.get('vegg')==='aapen';
$('openWall').onchange=()=>{view='plan';selected='wardrobe';render();};
$('dresser').checked=query.get('kommode')!=='nei';
$('measures').innerHTML=fields.map(([id,label,val,min,max,note])=>{
  const n=Number(query.get(id));
  if(Number.isInteger(n) && n>=min && n<=max) dims[id]=n;
  return '<label><span>'+label+'<small>'+note+'</small></span><input type="number" inputmode="numeric" required min="'+min+'" max="'+max+'" name="'+id+'" value="'+dims[id]+'"></label>';
}).join('');
$('measures').onsubmit=e=>{e.preventDefault(); $('preview').click();};
$('measures').oninput=e=>{
  const el=e.target;
  if(!el.validity.valid){ $('fit').textContent='Skriv et helt tall mellom '+el.min+' og '+el.max+' cm. Skissen bruker fortsatt forrige gyldige mål.'; $('fit').className='warning'; return; }
  dims[el.name]=el.valueAsNumber;
  view='plan'; render();
};
$('dresser').onchange=()=>{view='plan';selected=$('dresser').checked?'dresser':'heater';render();};
$('reset').onclick=()=>{
  Object.assign(dims,defaults);
  for(const el of $('measures').elements) el.value=defaults[el.name];
  $('dresser').checked=true; $('openWall').checked=false; view='plan'; selected=null;render();
};
$('preview').onclick=()=>{
  if(!$('measures').reportValidity())return;
  showView('plan'); document.querySelector('[data-view="plan"]').focus({preventScroll:true});
  $('forslag').scrollIntoView();
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(d.view)showView(d.view);
  if(d.season){ season=d.season;render(); }
  if(d.layout || d.comparePick) {
    choose(designs.find(i=>i.id===(d.layout||d.comparePick)));
    if(d.comparePick){
      document.querySelector('[data-layout="'+design.id+'"]').focus({preventScroll:true});
      $('forslag').scrollIntoView();
    }
  }
  if(d.furniture || d.locate)selectItem(d.furniture||d.locate,!!d.locate);
});
$('next').onclick=()=>choose(designs[(designs.indexOf(design)+1)%designs.length]);
$('previous').onclick=()=>choose(designs[(designs.indexOf(design)+designs.length-1)%designs.length]);
sketch.onclick=e=>{
  let distance=26, closest=null;
  for(const p of pins){
    const r=Math.hypot(p.x-e.offsetX,p.y-e.offsetY);
    if(r<distance){closest=p;distance=r;}
  }
  if(closest)selectItem(closest.id);
};
$('zoom').onclick=()=>{
  const enlarged=modal.querySelector('img');
  enlarged.src=photo.src; enlarged.alt=photo.alt; modal.showModal();
};
modal.onclick=e=>{ if(e.target.tagName!=='IMG')modal.close(); };
photo.onerror=()=>{showView('plan'); $('caption').textContent='Bildet kunne ikke lastes. Her er plantegningen.';};
new ResizeObserver(draw).observe($('stage'));
render();
