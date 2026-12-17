// Centimetres. The hardware follows the product footprint. The clothes are props.
export function hang(kit, layout, design, winter) {
  const {THREE:T,box,oval,rod} = kit;
  function mesh(g,name,geo,color) {
    const obj=new T.Mesh(geo,kit.material(color));
    obj.name=name;
    obj.castShadow=obj.receiveShadow=true;
    g.add(obj);
    return obj;
  }
  function cord(g,name,points,r,color) {
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    mesh(g,name,new T.TubeGeometry(path,Math.max(8,points.length*3),r,6),color);
  }
  // Closed elliptical sections from hem to shoulder. A slight fluting suggests folds.
  function garment(g,name,rings,color,fold=.035) {
    const pos=[],uv=[],idx=[],n=24;
    rings.forEach(([x,y,z,w,d],k)=>{
      for(let i=0;i<n;i++){
        const a=i*Math.PI*2/n;
        const r=1+fold*Math.sin(6*a+k*.38);
        pos.push(x+w*r*Math.cos(a),y,z+d*r*Math.sin(a));
        uv.push(i/n,k/(rings.length-1));
        const j=k*n+i, next=k*n+(i+1)%n;
        if(k)idx.push(j-n,j,next,next,next-n,j-n);
      }
    });
    const end=n*(rings.length-1);
    for(let j=1;j<n-1;j++)idx.push(0,j,j+1,end,end+j+1,end+j);
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setIndex(idx);
    geometry.computeVertexNormals();
    mesh(g,name,geometry,color);
  }

  const rack=layout.items.find(it=>it.id==='hooks');
  const tray=layout.items.find(it=>it.id==='tray');
  const cream='#f6e8cb', piping='#eadabc', ink='#243847', sole='#383631';
  if(rack) {
    const g=kit.item(rack);
    const {w,d,h}=rack;
    const rail=rack.sku==='rail', count=rail?6:2;
    const peg=i=>rail ? w*(i+.5)/count : (i ? w-6 : 12.5);
    const left=peg(rail?1:0), right=peg(rail?4:1);
    const lower=105, pc=rail?'oakLight':'#4e4940';
    for(const y of [lower,h]) {
      if(rail)box(g,'HÖVOLM',0,y-2.5,0,w,5,1.55,'oak',.35);
      for(let i=0;i<count;i++){
        const x=peg(i);
        if(!rail)box(g,'JORDMÅNEN',x-5,y-3,0,10,6,.6,pc,.28);
        rod(g,'Knagg',[x,y-.65,rail?1.45:.48],[x,y+.25,d-.62],rail ? .66 : .4,pc);
        oval(g,'Knott',x,y+.28,d-.63,1.05,1.08,.63,pc);
      }
    }

    // A pair of tiny hooks can't support the same space between bulky clothes.
    // Hang the bag on the upper row instead of shrinking the garments.
    const tight=right-left<26;
    const loop=(x,y,c)=>cord(g,'Hemp',[[x-2,y-6,5],[x-1.3,y-.7,d-1.5],[x,y+1.12,d-1.6],[x+1.3,y-.7,d-1.5],[x+2,y-6,5]],.33,c);
    const bagY=(tight ? h : lower)-36;
    const amber='#cc883b', cognac='#a5642e';
    loop(right,bagY+36,cognac);
    box(g,'Sekk',right-10,bagY,2.5,20,31,12,amber,4);
    box(g,'Lomme',right-8.75,bagY+2,12.9,17.5,11.8,4,amber,1.9);
    box(g,'Refleks',right-7,bagY+4,16.83,14,.82,.18,cream,.08);
    cord(g,'Glidelås',[[right-8.7,bagY+11,13.3],[right-8.6,bagY+24,13.3],[right-6.4,bagY+28.5,13.3],[right,bagY+29.5,13.3],[right+6.4,bagY+28.5,13.3],[right+8.6,bagY+24,13.3],[right+8.7,bagY+11,13.3]],.26,cognac);
    oval(g,'Merke',right,bagY+22,14.5,2.5,2.5,.24,cream);
    oval(g,'Merke',right,bagY+22,14.71,1.8,1.8,.12,cognac);
    rod(g,'Glidelåshempe',[right+7.6,bagY+27,13.4],[right+7.6,bagY+24,14.3],.35,'brass');

    const x=left;
    const blue=winter?'#31638b':'#90af91',green=winter?'#267b70':'#638774';
    loop(x,lower,ink);
    const hem=winter?62:57;
    garment(g,winter?'Vinterdress':'Regnjakke',[
      [x,hem,8,9,5],[x,hem+1.2,8,10,5.45],[x,72,8,9.7,5],
      [x,78,8,8.8,4.5],[x,88,8,10,5.4],[x,93,8,10.3,5.4],
      [x,97,8,5.6,4.6],[x,99.5,7,2,2.5]],blue);
    garment(g,'Hette',[[x,92,5.8,6.6,3.7],[x,98,6.7,8.3,4.9],[x,101,6.9,7.1,4.25],[x,102,6.9,4.6,3.1]],blue);
    oval(g,'Fôr',x,101.4,8.6,5.45,1.1,3.2,ink);
    cord(g,'Kantbånd',[[x-6,101,9],[x-4,99,12],[x,97,12.7],[x+4,99,12],[x+6,101,9]],.45,blue);
    for(const s of [-1,1]) {
      const cuff=x+s*11.3;
      garment(g,'Erme',[[cuff,63,11,2.45,2.6],[cuff,65,11,3.3,3.1],[x+s*12.1,76,9.4,3.55,4],[x+s*11.2,88,8,3.45,3.8],[x+s*9,94,8,3.4,3.4],[x+s*6,96,8,2.1,2.3]],blue);
      garment(g,'Mansjett',[[cuff,61.6,11,2.55,2.7],[cuff,64,11,2.96,3]],green);
      garment(g,'Refleks',[[x+s*11.6,69,10.4,3.55,3.6],[x+s*11.71,70.4,10.18,3.58,3.7]],cream);
      rod(g,'Lomme',[x+s*4.2,73,12.4],[x+s*7.7,68,11.6],.42,ink);
      if(!winter)continue;
      const leg=x+s*5.55;
      garment(g,'Dressbein',[[leg,30,8.8,3.4,3.7],[leg,32,8.8,4.9,4.6],[leg,43,8.6,4.55,4.4],[leg,49,8.3,4.8,4.7],[x+s*4.7,59,8,5.3,4.8],[x+s*4.25,66,8,5.5,5.1]],green);
      garment(g,'Strikk',[[leg,29,8.8,3.6,3.8],[leg,30.6,8.8,4,4.2]],ink);
      garment(g,'Refleks',[[leg,36,8.8,5,4.8],[leg,38,8.8,5,4.8]],cream);
    }
    if(winter)garment(g,'Liv',[[x,61,8,9.6,5.35],[x,64,8,10.4,5.6],[x,69,8,10.2,5.35]],green);
    cord(g,'Glidelås',[[x,hem+2,13.52],[x,70,13.25],[x,78,12.6],[x,88,13.53],[x,93,13.6],[x,98,12.4]],.24,ink);
    rod(g,'Drager',[x,95,13.2],[x+.6,92.6,14.1],.42,piping);

    if(winter && !tight){
      const wool='#837057';
      garment(g,'Ullskjerf',[[left,121,6,5.6,2.55],[left-1,131,6,5.2,2.7],[left-2,147,5.6,5.8,2.45],[left-1,161,5,4,2.45],[left,169,4.1,2.5,2.25],[left,171,3.7,1,1.4]],wool,.12);
      garment(g,'Brett',[[left+1,133,9,5.3,1.6],[left+1,147,8.4,5,1.85],[left,165,6,3,2.1],[left,170.9,4,1.5,1.2]],'#968063',.09);
      for(let i=0;i<9;i++){
        const u=left+(i-4)*1.16;
        rod(g,'Frynse',[u,121.2,6.6],[u+.35,117.4+(i%3)*.55,6.3],.28,wool);
      }
    } else if(!tight) {
      const straw='#d5af73';
      oval(g,'Solhatt',left,h-9,5,13,13,1.1,straw);
      oval(g,'Bånd',left,h-9,6.5,7.7,7.7,2.4,'#8a573d');
      oval(g,'Pull',left,h-9,7.5,7.4,7.4,5.7,straw);
      loop(left,h,straw);
    }
  }
  if(!tray)return;
  const base=kit.item(tray), {w,d,h}=tray;
  const rubber='#4a4843';
  box(base,'LAKO',0,0,0,w,.52,d,rubber,.23);
  for(const x of [0,w-.56])box(base,'Kant',x,.25,0,.56,h-.25,d,rubber,.2);
  for(const z of [0,d-.56])box(base,'Kant',.48,.25,z,w-.96,h-.25,.56,rubber,.2);
  for(let z=2;z<d-1;z+=2.2)box(base,'Rille',1,.49,z,w-2,.32,.48,'#57544f',.14);
  for(const i of [-1,1]) {
    const x=w*.5+6.2*i,z=12+i*1.1;
    if(winter){
      garment(base,'Støvel',[[x,.8,z+4.6,5,10.2],[x,4,z+4.5,5.3,10.5],[x,6,z+4,5.1,9.25],[x,8,z+.7,4.55,5.6],[x,14,z,4.65,5.5],[x,20,z,5.2,5.85]],'#92623f',.01);
      garment(base,'Såle',[[x,.81,z+4.8,5.1,10.6],[x,2.6,z+4.8,5.33,10.7]],sole,0);
      oval(base,'Tåkappe',x,3.84,z+11,4.9,2.48,5.1,sole);
      oval(base,'Ullkant',x,20,z,5.46,1.6,6.18,cream);
      oval(base,'Fôr',x,21.15,z,3.9,.62,4.37,sole);
      for(let j=0;j<3;j++){
        const y=9+3*j;
        for(const s of [-1,1])rod(base,'Lisse',[x+2.5*s,y,z+4.6],[x-2.5*s,y+2.8,z+5.2],.21,piping);
      }
    }else{
      box(base,'Såle',x-5,.81,z-5,10,2.3,20,'#9b7153',1);
      box(base,'Fotseng',x-4.9,2.2,z-4.7,9.8,1,19.5,'#cb9e75',.48);
      for(const v of [0,7]) {
        cord(base,'Sandalrem',[[x-4.2,2.7,z+v],[x-3.9,5.25,z+v],[x,6.1,z+v],[x+3.9,5.25,z+v],[x+4.2,2.7,z+v]],1.26,'#69847d');
        box(base,'Spenne',x+2*i-1,6.65,z+v-1,2,.65,2,'brass',.3);
      }
    }
  }
}
