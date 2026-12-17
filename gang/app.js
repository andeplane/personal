import { pack } from './products.js?v=20261217-5';
import { designs, defaults, fields, makeLayout } from './layouts.js?v=20261217-5';
import { drawRoom } from './drawing.js?v=20261217-5';

const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const dims = { ...defaults, custom:false, narrow:query.get('spiler')==='60' };
const chestFields=['dresserWidth','dresserDepth','dresserHeight'];
function refreshChest(){
  if (!dims.custom) for(const key of chestFields){
    dims[key]=design[key];
    $('measures').elements[key].value=design[key];
  }
}
let design = designs.find(d => d.id === query.get('forslag')) || designs[0];
let season = query.get('sesong') === 'sommer' ? 'summer' : 'winter';
let view = ({ interior:'interior', plan:'plan' })[query.get('visning')] || 'room';
let selected = null;
let layout;
let pins = [];
let camera = ['stairs','door','bench'].includes(query.get('kamera'))?query.get('kamera'):'overview';
let empty=query.get('innredning')==='skjult';
let scene, pending, failed=false;
const world=$('world');
function setNotice(message) {
  $('notice').hidden=view!=='room'||!message;
  $('notice').textContent=message;
}
function failRoom(){
  failed=true;
  $('download').disabled=true;
  setNotice('3D kunne ikke starte. Se plantegningen eller interiørbildet, og prøv en nettleser med WebGL 2.');
  showView(view);
}
world.addEventListener('webglcontextlost',e=>{e.preventDefault();failRoom();});
world.addEventListener('webglcontextrestored',()=>{failed=false;setNotice('');requestAnimationFrame(()=>showView(view));});
const sketch = $('sketch');
const photo = $('concept');
const modal = $('full');
const winter = () => season === 'winter';
const picture = d => './images/' + d.id + (winter() ? '' : '-sommer') + '.webp?v=5';
const plans = d => makeLayout(d, dims, $('dresser').checked, $('openWall').checked);
const button = (tag, val, html) => '<button data-' + tag + '="' + val + '">' + html + '</button>';
const external = ([label, url]) => '<a target="_blank" rel="noopener noreferrer" href="' + url + '">' + label + ' ↗</a>';
const number = n => String(n).replace('.', ',');
const size = item => {
  if (item.id==='hooks') return (item.sku==='rail'?'2 × 57 cm':'4 enkeltknagger')+' · høyder 105 og 170 cm';
  const sides = ['tray','divider'].includes(item.id) ? [item.w,item.d,item.h] : [item.d,item.w,item.h];
  return sides.map(number).join(' × ') + ' cm';
};
function pressed(tag,value) {
  for(const b of document.querySelectorAll('[data-'+tag+']')) b.setAttribute('aria-pressed',b.getAttribute('data-'+tag) === value);
}
function sync() {
  const q = new URLSearchParams({forslag:design.id, sesong:winter()?'vinter':'sommer', visning: view==='room'?'rom':view});
  for (const [key,n] of Object.entries(dims)) {
    if (key==='custom' || key==='narrow') continue;
    if (chestFields.includes(key)?dims.custom:n!==defaults[key]) q.set(key,n);
  }
  if (dims.narrow) q.set('spiler','60');
  if (!$('dresser').checked) q.set('kommode','nei');
  if (!$('openWall').checked) q.set('vegg','behold');
  if (camera!=='overview') q.set('kamera',camera);
  if (empty) q.set('innredning','skjult');
  history.replaceState(null,'','?'+q+location.hash);
}
function draw() {
  pins=view==='plan'?drawRoom(sketch,layout,{spatial:false,selected,season}):[];
  if(view!=='room'||failed)return;
  if(!pending) {
    pending=import('./viewer.js?v=5').then(({viewer})=>{
      scene=viewer(world,id=>{
        if(id)selectItem(id);
        else {selected=null;showView('room');}
      });
      setNotice('');
      draw();
    }).catch(failRoom);
    return;
  }
  if(scene){
    scene.load(layout,design,winter(),empty,selected,camera);
    $('download').disabled=false;
  }
}
function showView(next) {
  view=next;
  const interior = view==='interior';
  $('stage').dataset.display=view;
  for (const id of ['previous','next','zoom','concept']) $(id).hidden=!interior;
  sketch.hidden=view!=='plan';
  world.hidden=view!=='room'||failed;
  $('caption').hidden=view==='room'&&failed;
  $('tools').hidden=world.hidden;
  $('notice').hidden=view!=='room'||!$('notice').textContent;
  pressed('camera',camera);
  $('empty').setAttribute('aria-pressed',String(empty));
  $('empty').textContent=empty?'Vis nye møbler':'Skjul nye møbler';
  $('wall').setAttribute('aria-pressed',String(!layout.openWall));
  $('wall').textContent=layout.openWall?'Vis tverrvegg':'Skjul tverrvegg';
  pressed('view',view);
  const piece=layout.items.find(i=>i.id===selected);
  const changed=fields.some(([k])=>chestFields.includes(k)?layout.custom:dims[k]!==defaults[k])||
    !layout.openWall||!$('dresser').checked||(design.divider&&dims.narrow)||empty;
  $('caption').textContent=interior
    ? 'Gjengitt i Blender fra 3D-modellen med standardmål og uten venstre tverrvegg.'+(changed?' Se dine endringer i 3D eller på plantegningen.':'')
    : view==='plan'?'Mål i cm. Velg et nummer for å se møbelet og målene.'
    : (camera==='overview'?'Dra for å rotere. Tak og nærmeste yttervegger er skjult i oversikten.':'Dra for å se deg rundt.')+
       ' Zoom med to fingre eller hjulet. Velg et møbel for å se målene. '+(layout.openWall?'Venstre tverrvegg er fjernet.':'Venstre tverrvegg er med.')+
       ' Rommålene er delvis anslått.';
  $('selection').hidden=interior || !piece;
  $('selection').innerHTML=interior || !piece ? '' : '<b>'+piece.num+'</b><span><strong>'+piece.label+'</strong> · '+size(piece)+'</span><a href="#product-'+piece.id+'">Detaljer ↓</a>';

  document.querySelectorAll('#goods details').forEach(el=>el.classList.toggle('active',el.dataset.product===selected));
  draw();
  sync();
}
function selectItem(id,fromBelow=false) {
  const piece=layout.items.find(i=>i.id===id);
  if(!piece)return;
  selected=id;empty=false;
  const details=$('product-'+id);
  details.open=true;
  showView(failed?'plan':view==='interior'?'room':view);
  if(fromBelow) $('forslag').scrollIntoView({block:'start'});
}
function routine() {
  const storage = $('dresser').checked?'kommoden':'en kurv i skapet';
  const small = {bytte:'wardrobe',vinter:'extra',luft:'wardrobe',eik: winter() ? ($('dresser').checked?'dresser':'wardrobe') : 'divider',enkelt:'bench'}[design.id];
  const rows = winter() ? [
    ['tray','Våte sko','Ta av støvlene på flisene og sett dem på brettet under knaggene. Tørre sko får plass ved benken.'],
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
  const data=[[design.width+(design.extra?50:0),'Høyskap'],[design.bench,'Benk'],[number(Math.min(gap,layout.opening)),layout.opening<gap?'I åpningen':'Fri bredde']];
  $('screen').hidden=!design.divider;
  pressed('width',String(layout.screenWidth));
  $('stats').innerHTML=data.map(([n,s])=>'<div><strong>'+n+' <small>cm</small></strong>'+s+'</div>').join('');
  $('status').textContent=issues.length ? issues[0] : 'Anslag før grep og lister. '+($('dresser').checked?'Kommoden forutsetter fri vegg ved ovnen.':'Plassen ved ovnen er holdt fri.');
  $('status').className=issues.length?'warning':'muted';
}
function showProducts() {
  const goods = pack(design,layout);
  $('list-title').textContent=design.name;
  $('shop').textContent='Se produkter og mål ('+goods.length+') ↓';
  pressed('set',design.id);
  $('basket').innerHTML=goods.map(g=>{
    const label=layout.items.find(i=>i.id===g.id);
    const measurement=Array.isArray(g.dimensions)?g.dimensions.map(number).join(' × ')+' cm':g.dimensions;
    return '<a data-sku="'+g.sku+'" href="'+g.url+'" target="_blank" rel="noopener noreferrer"><b>'+label.num+'</b><span><strong>'+g.name+'</strong><small>'+measurement+'</small><small>'+g.n+' '+g.unit+' · '+g.store+'</small></span><span aria-hidden="true">↗</span></a>';
  }).join('');
  const actualGap=+(layout.gap-2.4).toFixed(1);
  const benchSum=design.extra?'79 cm benk + 50 cm skap + 2 cm mellomrom':design.benches===2?'To benker à 60 cm':design.bench+' cm benk';
  $('calculation').textContent=benchSum+' gir '+(layout.spare<0?(-layout.spare)+' cm for lite plass':layout.spare+' cm til overs')+' langs flisveggen. På tregulvet er det '+number(actualGap)+' cm igjen når vi regner med 2,4 cm til skapgrep, før lister og eventuelle kommodegrep.';
  const notes=[...layout.issues];
  notes.push($('dresser').checked?(layout.custom?'Egne kommodemål er i bruk. Standardkommoden er utelatt.':'Kommoden er et alternativ hvis feltet ved panelovnen er fritt.'):'Kommoden er tatt ut for å holde plassen ved ovnen fri.');
  if(['bytte','vinter','eik','enkelt'].includes(design.id))notes.push('FORSAND leveres hvit. Fargede fronter og eikefinish i illustrasjonen er egne tilvalg.');
  $('woodupp').hidden=!design.divider;
  if(design.divider){
    $('calculation').textContent+=' Ved fliskanten blir det '+layout.wallWidth+' − '+number(layout.opposite)+' ('+(layout.openWall?'skap':'tverrvegg')+') − '+number(layout.screenWidth)+' (spiler)'+(layout.lip?' − '+layout.lip+' (karm)':'')+' = '+number(layout.opening)+' cm fri åpning.';
    notes.push('Foreslått skille er '+number(layout.screenWidth)+' × 8 × 216 cm. Spilene er råmateriale. Nøkkelhyller, kapp og innfesting må tilpasses.');
  }
  if(design.bridge)notes.push('Overskapene tar 70 cm til sammen. EKET-skinnen er 29,5 cm bred og passer 35 cm stamme.');
  if(design.width===150)notes.push('Tre skapdører trenger tre knotter. To pakker gir én i reserve.');
  $('conditional').textContent=notes.join(' ');
  return goods;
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
  photo.alt=design.short+' om '+(winter()?'vinteren':'sommeren')+', med garderobe og sitteplass til venstre, to knaggrekker ved døra'+(design.divider?', et bredt spileskille til høyre':'')+' og lav kommode på høyre side.';
  if(photo.getAttribute('src')!==picture(design))photo.src=picture(design);
  for(const d of designs) {
    const el=$('layout-'+d.id);
    el.parentElement.setAttribute('aria-label',d.short+' – '+d.name);
    if(el.getAttribute('src')!==picture(d)) el.src=picture(d);
  }
  $('comparison').innerHTML=designs.map(d=>{
    const m=plans(d);
    return button('compare-pick',d.id,'<img alt="" src="'+picture(d)+'"><strong>'+d.name+'</strong><span>'+d.tagline+'</span><span>'+ (d.width+(d.extra?50:0))+' cm skap · '+d.bench+' cm benk</span><span>'+(number(Math.min(m.gap,m.opening))+' cm fri bredde'+(m.issues.length?' · Sjekk målene':''))+' ↗</span>');
  }).join('');
  $('sources').innerHTML='<h3>Fra Pinterest</h3>'+external([design.pin[0],layout.pin])+
    external(['Knagger i flere høyder','https://www.pinterest.com/pin/36451078227752707/'])+
    external(['Flere små inngangspartier','https://guide.pinterest.com/home-decor/back-door-coat-hook-ideas/']);
  const goods=showProducts();
  $('goods').innerHTML=layout.items.map(i=>'<details data-product="'+i.id+'" id="product-'+i.id+'" '+(selected===i.id?'open':'')+'><summary><b>'+i.num+'</b><span>'+i.label+'<small>'+size(i)+'</small></span></summary><p>'+i.note+'</p><div>'+goods.filter(g=>g.id===i.id).map(g=>external([g.name,g.url])).join('')+button('locate',i.id,'Vis i modellen ↑')+'</div></details>').join('');
  pressed('season',season); pressed('layout',design.id);
  routine(); measurements(); showView(view);
}
function choose(d) {
  design=d; refreshChest(); selected=null; render();
}
$('sets').innerHTML=designs.map(d=>button('set',d.id,d.short)).join('');
$('layouts').innerHTML=designs.map(d=>button('layout',d.id,'<img id="layout-'+d.id+'" alt=""><span>'+d.short+'</span>')).join('');
$('openWall').checked=query.get('vegg')!=='behold';
$('openWall').onchange=()=>{if(view!=='room')view='plan';selected=null;render();};
$('wall').onclick=()=>{$('openWall').checked=!$('openWall').checked;$('openWall').onchange();};
$('empty').onclick=()=>{empty=!empty;selected=null;showView('room');};
$('download').onclick=async()=>{
  $('download').disabled=true;
  try {await scene.save();}
  catch {setNotice('Kunne ikke lagre GLB. Last siden på nytt og prøv igjen.');}
  finally {$('download').disabled=false;}
};
$('dresser').checked=query.get('kommode')!=='nei';
$('measures').innerHTML=fields.map(([id,label,val,min,max,note])=>{
  const n=Number(query.get(id));
  if(query.has(id) && Number.isInteger(n) && n>=min && n<=max) {
    dims[id]=n;
    if (chestFields.includes(id)) dims.custom=true;
  }
  return '<label><span>'+label+'<small>'+note+'</small></span><input type="number" inputmode="numeric" required min="'+min+'" max="'+max+'" name="'+id+'" value="'+dims[id]+'"></label>';
}).join('');
refreshChest();
$('measures').onsubmit=e=>{e.preventDefault(); $('preview').click();};
$('measures').oninput=e=>{
  const el=e.target;
  if(!el.validity.valid){ $('fit').textContent='Skriv et helt tall mellom '+el.min+' og '+el.max+' cm. Skissen bruker fortsatt forrige gyldige mål.'; $('fit').className='warning'; return; }
  dims[el.name]=el.valueAsNumber;
  if(chestFields.includes(el.name)) dims.custom=chestFields.some(key=>dims[key]!==design[key]);
  if(view!=='room')view='plan'; render();
};
$('dresser').onchange=()=>{if(view!=='room')view='plan';empty=false;selected=$('dresser').checked?'dresser':'heater';render();};
$('reset').onclick=()=>{
  Object.assign(dims,defaults,{custom:false,narrow:false});
  for(const el of $('measures').elements) el.value=defaults[el.name];
  refreshChest();
  $('dresser').checked=true; $('openWall').checked=true; empty=false;camera='overview';view='plan'; selected=null;render();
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
  if(d.width){
    dims.narrow=d.width==='60';
    if(view!=='room')view='plan';empty=false;selected='divider'; render();
    if(innerWidth<950)$('forslag').scrollIntoView({block:'start'});
  }
  if(d.camera){
    camera=d.camera;
    scene?.setView(camera);
    showView('room');
  }
  if(d.set){
    choose(designs.find(i=>i.id===d.set));
    $('produkter').scrollIntoView();
  }
  if(d.view)showView(d.view);
  if(d.season){ season=d.season;render(); }
  if(d.layout || d.comparePick) {
    choose(designs.find(i=>i.id===(d.layout||d.comparePick)));
    if(d.comparePick){
      document.querySelector('[data-layout="'+design.id+'"]').focus({preventScroll:true});
      $('forslag').scrollIntoView();
    }
  }
  if(d.furniture || d.locate)selectItem(d.furniture||d.locate,true);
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
photo.onerror=()=>{if(view!=='interior')return;showView('plan'); $('caption').textContent='Bildet kunne ikke lastes. Her er plantegningen.';};
new ResizeObserver(draw).observe($('stage'));
render();
