// Centimetres, local to each footprint. Cabinet faces run along z.
// Internal reveals, styling and hardware positions are design approximations.
export function furnish(kit, layout, design, winter) {
  const white = '#f5f3ee', seam = '#524b42', pine = 'oakLight';
  for (const it of layout.items) {
    const { id, sku, w, h, d } = it;
    if (id === 'hooks' || id === 'tray') continue;
    const g = kit.item(it);
    const box = (...args) => kit.box(g, ...args);
    const rod = (...args) => kit.rod(g, ...args);
    const oval = (...args) => kit.oval(g, ...args);
    const front = design.id === 'eik' ? 'oak' : design.colors[0];

    function knob(face, y, z, dir, material, reach) {
      const tip = face + dir * reach;
      rod('Hals', [face,y,z], [tip-dir*.55,y,z], .53, material);
      oval('Knott', tip-dir*.65,y,z, .65,1.05,1.05, material);
    }
    function pair(z, y, length, leather) {
      const x = (w-length)/2;
      for (const dz of [-5.4,5.4]) {
        const c = z+dz;
        box('Såle', x,y,c-4.6, length,1.7,9.2, '#e8d7be', .8);
        box('Overdel', x+.25,y+1.5,c-4.4, length-.65,4.6,8.8, leather, 2.1);
        oval('Vrist', x+length*.42,y+5,c, length*.32,3.3,4.15, leather);
        if (winter) {
          box('Skaft', x+.4,y+3,c-4.3, length*.47,10,8.6, leather,1.6);
          oval('Fôr', x+length*.25,y+13,c, length*.21,.65,4.05, '#f3ead8');
          oval('Åpning', x+length*.25,y+13.45,c, length*.16,.28,3.05, '#43372c');
        } else {
          oval('Hælkappe', x+length*.23,y+6.1,c, length*.21,2.15,4.25, leather);
          oval('Åpning', x+length*.23,y+8,c, length*.16,.52,3, '#42362f');
        }
        for (let j=0; j<3; j++) {
          const l = x+length*(.49+.047*j), a = y+8.15-j*.31;
          rod('Lisse', [l,a,c-2.6],[l+.56,a,c+2.6], .27,'linen');
        }
      }
    }

    if (id === 'wardrobe' || id === 'extra' || id === 'bridge') {
      const high = id==='bridge', mirror = id==='extra';
      const color = high || mirror ? white : front;
      const n = Math.round(d/(high ? 35 : 50));
      const pitch = d/n, sill = high ? 160 : 6;
      if (!high) box('Sokkel', 0,0,.3,w-4,sill,d-.6,color,.12);
      box('Stamme',0,sill,0,w-2,h-(high ? 0 : sill),d,color,.12);
      const fh = (high ? h : h-sill)-.45, fw = pitch-.4;
      for (let j=0; j<n; j++) {
        const z = j*pitch+.2, a = sill+.23;
        const panel = mirror || sku==='slim';
        box('Front',w-2,a,z, panel?1.35:2,fh,fw,color,.15);
        if (panel) {
          const trim = mirror ? 1.7 : 5.9;
          for (const zz of [z,z+fw-trim])
            box('Ramme',w-.65,a,zz,.65,fh,trim,color,.12);
          for (const yy of [a,a+fh-trim])
            box('Ramme',w-.65,yy,z+trim,.65,trim,fw-2*trim,color,.12);
          if (mirror) box('Speil',w-.645,a+trim,z+trim,.25,fh-2*trim,fw-2*trim,'mirror',.09);
        }
        if (!high && !mirror) knob(w,104,z+(j%2 ? 4 : fw-4),1,'brass',2.4);
      }
    } else if (id === 'bench' && sku === 'smastad') {
      // SMÅSTAD table is 50 cm deep. The rolling box brings it to 52 cm.
      box('Sete',0,h-3,0,w-2,3,d,white,.26);
      for (const z of [0,d-2]) box('Vange',0,0,z,w-2,h-3,2,white,.2);
      box('Uttrekkskasse',3,2,2.6,w-5,h-6, d-5.2, white,.18);
      box('Kassefront',w-2,1,.5,2,h-5,d-1,white,.2);
      // BEGRIPA has a 13 cm wide semicircular profile.
      for (let k=0; k<13; k++) {
        const dy = Math.sqrt(6.5**2-(k-6)**2);
        box('BEGRIPA',w,h-7-dy,d/2-6.5+k,2.3,dy,1,white,.08);
      }
    } else if (id === 'bench') {
      const stege = sku==='stege', alh = sku==='alh', per = sku==='per';
      const leg = stege ? 2.2 : 3.7, wood = alh ? '#cfbea4' : pine;
      const span = d/design.benches;
      for (let j=0; j<design.benches; j++) {
        const start = j*span, end = start+span;
        const top = h-2.6;
        for (const z of [start+1,end-1-leg]) {
          for (const x of [1,w-leg-1]) box('Bein',x,0,z,leg,top,leg,wood,.24);
          box('Sarg',1+leg,top-5,z,w-2-2*leg,5,leg,wood,.15);
        }
        for (const x of [1.3,w-3.3])
          box('Sarg',x,top-(per ? 13 : 5),start+1+leg,2,per ? 13 : 5,span-2-2*leg,wood,.15);
        if (per) {
          box('Oppbevaring',2,top-13,start+3, w-4,1.6,span-6,wood,.14);
          box('Setelokk',1.5,top,start,25,2.6,span,wood,.26);
          box('Bærehull',w/2-1.4,h-.05,d/2-6,2.8,.1,12,seam,.04);
        } else {
          const boards = stege ? 6 : alh ? 1 : 4;
          const width = (w-(boards-1)*.34)/boards;
          for (let k=0;k<boards;k++)
            box('Sete',k*(width+.34),top,start+.08,width,2.6,span-.16,alh?'oakDark':wood,.22);
        }
        if (stege || sku==='ragg') {
          const count = stege?6:4, y = stege?14:16, depth = stege?2:2.2;
          const width = stege?1.8:(w-4-3*.7)/4;
          for (const z of [start+1,end-1-leg])
            box('Hyllebærer',1+leg,y,z,w-2-2*leg,depth,leg,wood,.11);
          for (let k=0; k<count; k++)
            box('Skohylle',2+k*(w-4-width)/(count-1),y,start+1+leg,width,depth,span-2-2*leg,wood,.15);
          pair(start+span*.5,y+depth,j?21:25,j?'#b07e50':winter?'#694e39':'#c69565');
        } else {
          pair(d*.38,0,22,winter?'#a46e48':'#889284');
        }
      }
    } else if (id === 'panel') {
      // White utility cupboard. The lower doors stay closed, the top is open.
      const split = h*.56, side = 2;
      box('Sokkel',4,0,1,w-5,7,d-2,'#c7c1b7',.12);
      box('Rygg',w-1.5,7,0,1.5,h-7,d,'#dfddd3');
      for (const z of [0,d-side]) box('Vange',2,0,z,w-3.5,h,side,white,.16);
      for (const y of [7,split-1,split+29,split+58,h-2])
        box('Hylle',2,y,side,w-3.5,2,d-2*side,white,.12);
      for (let i=0;i<2;i++) {
        const z=i*d/2+.2, span=d/2-.4, height=split-7;
        box('Skapdør',.85,7,z,1.15,height,span,white,.16);
        for (const zz of [z,z+span-5.5]) box('List',0,7,zz,.85,height,5.5,white,.12);
        for (const yy of [7,7+height-5.5]) box('List',0,yy,z+5.5,.85,5.5,span-11,white,.12);
      }
      const z=d*.54, y=split+1;
      box('Eske',4,y,z,w-9,12,d*.35,'#b78460',.35);
      box('Lokk',3.65,y+12,z-.35,w-8.3,1.35,d*.35+.7,'oakLight',.26);
      box('Grep',3.86,y+6,z+d*.175-3,.2,1.75,6,'#704630',.09);
      for (const a of [d*.18,d*.35]) {
        rod('Lysestake',[w*.5,y,a],[w*.5,y+4,a],3.3,'oak');
        rod('Lys',[w*.5,y+4,a],[w*.5,y+8,a],1.4,'linen');
      }
    } else if (id === 'divider') {
      const width = 2.1, pitch = (w-width)/(it.slats-1);
      for (let i=0;i<it.slats;i++) box('Eikespile',pitch*i,0,0,width,h,4.5,'oak',.12);
      // The shelves fit around the full-height slats within the 8 cm envelope.
      for (const [k,y] of [[0,106],[3,132]]) {
        for (let j=k;j<k+3;j++) box('Nøkkelhylle',pitch*j+width,y,0,pitch-width,2,4.5,'oak',.08);
        box('Hyllekant',pitch*k,y,4.5,pitch*3+width,2,d-4.5,'oak',.12);
      }
      const key = pitch*1.5+width/2;
      oval('Nøkkelbrikke',key,108.55,4,2.3,.55,1.6,'#5a412d');
      rod('Nøkkel',[key+1.6,108.25,4],[key+5,108.25,4],.24,'brass');
    } else if (id === 'heater') {
      box('Panelovn',0,6,0,w,h-6,d,'#ece9df',.46);
      for (let z=3;z<d-2;z+=3) box('Lufterist',1.2,h-.1,z,w-2.4,.12,1.15,'#857f74',.05);
    } else if (id === 'dresser') {
      const wood = sku==='bodo'?'oakDark':sku==='rast'?pine: white;
      const base = sku==='bodo'?10:5;
      if (sku==='bodo') {
        for (const x of [3,w-5]) for (const z of [3,d-5]) box('Fot',x,0,z,2,base,2,'#39322a',.18);
      } else box('Sokkel',3,0,1,w-4,base,d-2,wood,.15);
      box('Skrog',2,base,0,w-2,h-base-2,d,wood,.22);
      box('Topp',0,h-2,0,w,2,d,wood,.25);
      const height = (h-base-2)/3;
      for (let i=0;i<3;i++) {
        const y = base+height*i;
        box('Skuff',0,y+.23,.42,2,height-.46,d-.84,wood,.16);
        if (sku==='bodo' || !sku) box('Grep',-.28,y+height-1.4,d/2-8,.3,1,16,'#584231',.11);
        else for (const z of [d*.24,d*.76]) knob(0,y+height*.55,z,-1,wood,2.2);
      }
      const x = w*.54, z = d*.28;
      oval('Skål',x,h+1.2,d*.74,Math.min(w*.32,10),1.2,Math.min(d*.17,9),'oakDark');
      oval('Skålbunn',x,h+2.1,d*.74,Math.min(w*.28,9),.54,Math.min(d*.14,8),'oak');
      oval('Vase',x,h+7,z,6.7,7,6.7,'ceramic');
      rod('Hals',[x,h+10,z],[x,h+16,z],3.2,'ceramic');
      for (let i=-1;i<=1;i++) {
        const end=[x+i*5,h+40-6*Math.abs(i),z+i*7];
        const start = [x,h+15,z];
        rod('Kvist',start,end,.18,'#78624b');
        for (let j=0;j<4;j++) {
          const f = .41+j*.18, s = (j%2?1:-1);
          const a = start.map((v,k)=>v+f*(end[k]-v));
          const b = [a[0]+s*2.3,a[1]+2,a[2]+s*1.2];
          rod('Stilk',a,b,.12,'#726647');
          oval('Blad',...b,1.6,2.6,.86,winter?'#697052':'#839457');
        }
      }
    }
  }
}
