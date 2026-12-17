// All dimensions and furniture positions use the same centimetre grid as the plan.
// +X is right from the stairs. +Y is up. +Z points back towards the stairs.
import * as THREE from './engine.js';
import { furnish } from './furniture.js';
import { hang } from './clothes.js';

const finishes = {
  oak:['#bc8c59',.55], oakLight:['#d4ae7c',.57], oakDark:['#875b37',.54],
  brass:['#b4955f',.31,.53], linen:['#cbbba5',.98], ceramic:['#f1e8da',.25],
  mirror:['#a6afb0',.3,.22], white:['#f5f2e9',.46], plaster:['#e8e1d5',.94],
  stone:['#645f5b',.83], silver:['#9c9c97',.27,.46], lamp:['#fff6dc',.4],
};
function tools(root) {
  const geometries=new Map(), materials=new Map();
  function geometry(key, make) {
    if(!geometries.has(key))geometries.set(key,make());
    return geometries.get(key);
  }
  function material(id) {
    if (id?.isMaterial) return id;
    if(!materials.has(id)){
      const [color,roughness=.72,metalness=0]=finishes[id]||[id];
      const m=new THREE.MeshStandardMaterial({color,roughness,metalness});
      m.name=String(id);
      if(id==='lamp'){m.emissive.set('#ffe9bc');m.emissiveIntensity=1.4;}
      materials.set(id,m);
    }
    return materials.get(id);
  }
  function group(name,parent=root,x=0,y=0,z=0){
    const g=new THREE.Group();
    g.name=name;g.position.set(x,y,z);parent.add(g);return g;
  }
  function item(it){
    const g=group(it.label,root,it.x,0,it.y);
    g.userData={part:it.id,number:it.num};
    return g;
  }
  function add(parent,name,geo,color,x,y,z){
    const m=new THREE.Mesh(geo,material(color));
    m.name=name; m.position.set(x,y,z);
    m.castShadow=true;m.receiveShadow=true;
    parent.add(m);return m;
  }
  function box(g,name,x,y,z,w,h,d,color,r=0){
    if(!(w>0 && h>0 && d>0))throw new RangeError('Invalid box '+name+' '+[w,h,d]);
    const geo=r ? geometry(['b',w,h,d,r].join(','),()=>new THREE.RoundedBoxGeometry(w,h,d,1,r))
      : geometry('cube',()=>new THREE.BoxGeometry());
    const m=add(g,name,geo,color,x+w/2,y+h/2,z+d/2);
    if(!r)m.scale.set(w,h,d);
    return m;
  }
  function oval(g,name,x,y,z,rx,ry,rz,color){
    const m=add(g,name,geometry('sphere',()=>new THREE.SphereGeometry(1,20,14)),color,x,y,z);
    m.scale.set(rx,ry,rz);return m;
  }
  function rod(g,name,a,b,r,color){
    const from=new THREE.Vector3(...a), delta=new THREE.Vector3(...b).sub(from);
    const c=from.addScaledVector(delta,.5);
    const m=add(g,name,geometry('cylinder',()=>new THREE.CylinderGeometry(1,1,1,20)),color,c.x,c.y,c.z);
    m.scale.set(r,delta.length(),r);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;
  }
  return {THREE,group,item,box,oval,rod,material};
}

function architecture(kit, layout) {
  const {group,box,rod}=kit;
  const {wallWidth:W,tile:T,run,wallSpan,returnWidth,openWall,architecture:a}=layout;
  const {guest,entry,ceiling:H,header,lip}=a, L=T+run;
  const floor=group('Gulv'), back=group('Gjestevegg'), left=group('Venstre langvegg'),
    right=group('Yttervegg'), roof=group('Tak'), beam=group('Overligger'), post=group('Endevegg');
  roof.userData.cut='roof';beam.userData.cut='beam';left.userData.cut='west';right.userData.cut='east';
  back.userData.cut='north';post.userData.cut='partition';
  box(floor,'Undergulv',0,-5,0,W,4,L,'#b39b80');
  box(floor,'Fuger',0,-1,0,W,.9,T,'#a09d94');
  const tiles=['#646361','#686664','#63615f','#686562'];
  for (let col=0;col<4;col++){
    const x=col*W/4;
    for(let row=0;row<3;row++){
      box(floor,'Skifer',x+.13,-.9,row*T/3+.13,W/4-.26,.9,T/3-.26,tiles[(row+2*col)%4],.055);
    }
  }
  // The tiled tongue stays even if the partition comes out.
  const notch=Math.min(returnWidth,10);
  box(floor,'Flishakk',wallSpan,-1,T,W-wallSpan-notch,1,10,'stone');
  box(floor,'Overgang',wallSpan,-.2,T+9.45,W-wallSpan-notch,.34,1.2,'silver');
  const birch=['#d7bd9d','#ddc5a6','#e4ccad','#dbc1a1','#dfc4a4'];
  for(let j=0;j<Math.ceil(W/15);j++){
    const x=j*15,width=Math.min(15,W-x);
    let z=T;
    for(let k=0;z<L;k++){
      const len=Math.min(k===0?34+((j+2)*41)%102:120,L-z);
      box(floor,'Bjørk',x,-1,z,width-.055,.96,len-.035,birch[(j+2*k)%5],.03);z+=len;
    }
  }
  function side(g,x,lo,hi,inward){
    const w=hi-lo;
    box(g,'Vegg',x,0,lo,9,H,w,'plaster');
    const edge=inward?0:W-1.2;
    for(const [y,h] of [[0,7.2],[H-6,6]])box(g,'List',edge,y,lo,1.2,h,w,'white',.16);
  }
  side(left,-9,0,L,true);
  side(right,W,0,entry.start,false);side(right,W,entry.end,L,false);
  box(right,'Over ytterdør',W,207,entry.start,9,H-207,entry.end-entry.start,'plaster');
  // Both leaves are opaque. Door openings, frames and hardware are separate meshes.
  const span=entry.end-entry.start;
  box(right,'Ytterdør · tett',W+1,0,entry.start+1,6,205,span-2,'white',.25);
  for(const s of [entry.start-2,entry.end-2]){
    box(right,'Karm',W-.85,0,s,9.85,207,4,'white',.15);
    box(right,'List',W-1.6,0,s-1,1.5,210,6,'white',.25);
  }
  box(right,'Overlist',W-1.6,205,entry.start-3,9,6,span+6,'white',.18);
  box(right,'Terskel',W-2,0,entry.start,10,.85,span,'oakDark',.12);
  for(const y of [98,109]){
    rod(right,'Beslag',[W+1,y,entry.start+12],[W-.4,y,entry.start+12],2.8,'brass');
    rod(right,'Lås',[W,y,entry.start+12],[W-4,y,entry.start+12],1.3,'brass');
  }
  rod(right,'Dørvrider',[W-4,98,entry.start+12],[W-4,98,entry.start+24],1,'brass');
  for(const y of [20,100,188])rod(right,'Hengsel',[W-.9,y,entry.end-2],[W-.9,y+7,entry.end-2],.9,'brass');
  const plateWidth=Math.min(7.1,returnWidth*.8), plateZ=T-(returnWidth+plateWidth)/2;
  box(right,'Bryterplate',W-1.6,106,plateZ,1.6,16,plateWidth,'white',.3);
  for(const y of [107,114.4])box(right,'Bryter',W-2.25,y,plateZ+.45,.7,6.8,plateWidth-.9,'#e1dfda',.22);
  for(const [x,w] of [[0,guest.start],[guest.end,W-guest.end]]){
    box(back,'Vegg',x,0,-9,w,H,9,'plaster');
    box(back,'Gulvlist',x,0,0,w,7,1.2,'white',.2);
  }
  box(back,'Vegg over dør',guest.start,207,-9,76,H-207,9,'plaster');
  box(back,'Taklist',0,H-6,0,W,6,1.4,'white',.18);
  for(const x of [guest.start,guest.end]){
    box(back,'Gerikt',x-3,0,-1,6,208,2.7,'white',.22);
    box(back,'Karm',x-1,0,-9,2,207,9,'white',.12);
  }
  box(back,'Overlist',guest.start-3,204,-4,82,6,5.7,'white',.25);
  box(back,'Gjestedør · tre fyllinger',guest.start+1,0,-5,74,205,4,'white',.1);
  for(const [y,h] of [[13,58],[85,30],[126,65]]){
    box(back,'Profil',guest.start+10,y,-1,56,h,.7,'#e5e1d8',.3);
    box(back,'Fylling',guest.start+12,y+2,-.35,52,h-4,1,'white',.4);
  }
  for(const y of [90,100])rod(back,'Beslag',[guest.start+9,y,-1],[guest.start+9,y,.6],2.5,'silver');
  rod(back,'Dørgrep',[guest.start+9,100,0],[guest.start+9,100,5],1,'silver');
  rod(back,'Håndtak',[guest.start+9,100,5],[guest.start+20,100,5],1,'silver');
  box(beam,'Overligger',0,header,T,W,H-header,10,'plaster');
  box(beam,'Overlist',0,header,T+9.8,W,4.6,1.3,'white',.14);
  if(!openWall)box(post,'Kort tverrvegg',0,0,T,wallSpan,header,10,'plaster');
  if(lip>0)box(right,'Karmretur',W-lip,0,T,lip,header,10,'white');
  box(roof,'Himling',0,H,0,W,5,L,'#faf8f4');
  for(const [x,z] of [[.42,.25],[.8,.25],[.42,.73],[.8,.73],[.56,1.48],[.56,2.05]]){
    if(T*z>L-7)continue;
    rod(roof,'Spotring',[W*x,H-.65,T*z],[W*x,H,T*z],5,'white');
    rod(roof,'Spotlys',[W*x,H-.75,T*z],[W*x,H-.65,T*z],3.5,'lamp');
  }
}

export function buildRoom(layout,design,winter){
  const root=new THREE.Group();
  root.name=design.name;
  root.scale.setScalar(.01);
  const kit=tools(root);
  architecture(kit,layout);
  furnish(kit,layout,design,winter);
  hang(kit,layout,design,winter);
  root.updateMatrixWorld(true);
  return root;
}

export async function binary(root,empty=false){
  // Export the whole model even when the camera is looking through a cutaway wall.
  const scene=new THREE.Scene();
  const copy=root.clone();
  for(const group of copy.children){
    group.visible=!empty || !group.userData.part || ['panel','heater'].includes(group.userData.part);
  }
  scene.add(copy);
  return new THREE.GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:true});
}
