// Survey coordinates are centimetres. +x runs across the hall, +y towards the stairs.
const paper = '#f5f2ea', ink = '#193e33', lead = '#506058', oak = '#c79661';
const edge = '#46392975', chalk = '#f5efe3', shadow = '#43342224';
const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
const rect = (x, y, w, d, z = 0) => [[x, y, z], [x+w, y, z], [x+w, y+d, z], [x, y+d, z]];
const side = (x, y, d, z, h) => [[x,y,z], [x,y+d,z], [x,y+d,z+h], [x,y,z+h]];
const end = (x, y, w, z, h) => [[x,y,z], [x+w,y,z], [x+w,y,z+h], [x,y,z+h]];
const base = item => item.shape === 'bridge' ? 160 : 0;
const fmt = n => String(Math.round(n * 10) / 10).replace('.', ',') + ' cm';

function tone(color, amount) {
  if (!/^#[\da-f]{6}$/i.test(color)) return color;
  const to = amount < 0 ? [47, 35, 22] : [255, 251, 242];
  const rgb = to.map((v, i) => {
    const c = parseInt(color.slice(i*2 + 1, i*2 + 3), 16);
    return Math.round(c + (v - c) * Math.abs(amount));
  });
  return 'rgb(' + rgb.join(',') + ')';
}

function projection(width, height, spatial, W, L, items) {
  const rotate = width > height;
  const tall = width/height < .76;
  const angle = rotate ? .62 : .54;
  const s = Math.sin(angle), c = Math.cos(angle);
  const raw = ([x, y, z = 0]) => spatial
    ? [(x*c - y*s)*(rotate ? 1.13 : 1), (x*s + y*c) * (rotate ? .50 : tall ? .75 : .63) - z * (tall ? .90 : .80)]
    : rotate ? [y, -x] : [x, y];
  const corners = rect(-6, -6, W+12, L+6, -7);
  if (!spatial) for (const it of items) corners.push(...rect(it.x,it.y,it.w,it.d));
  if (spatial) {
    corners.push([-6,-6,216], [W,-6,216], [-6,L,216]);
    for (const it of items) corners.push(...rect(it.x,it.y,it.w,it.d,it.h+base(it)));
  }
  const pts = corners.map(raw);
  const bounds = axis => {
    const values = pts.map(p => p[axis]);
    return [Math.min(...values), Math.max(...values)];
  };
  const [x0,x1] = bounds(0), [y0,y1] = bounds(1);
  const marginX = spatial ? 16 : rotate ? 44 : 33;
  const marginY = spatial ? 20 : rotate ? 38 : 37;
  const scale = Math.min((width - 2*marginX)/(x1-x0), (height - 2*marginY)/(y1-y0));
  const point = p => {
    const [x,y] = raw(p);
    return [width/2 + (x-(x0+x1)/2)*scale, height/2 + (y-(y0+y1)/2)*scale];
  };
  return {point, scale, rotate};
}

export function drawRoom(canvas, layout, {spatial, selected, season}) {
  const {wallWidth: W, tile: T, run, hookWall, returnWidth, wallSpan, items} = layout;
  const L = T + run;
  const Wdoor = layout.architecture.guest.end;
  const entryEnd = layout.architecture.entry.end;
  const entryStart = layout.architecture.entry.start;
  const winter = season === 'winter';
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (!width || !height) return [];
  const ratio = clamp(window.devicePixelRatio || 1, 1, 2.5);
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];
  if (canvas.width !== Math.round(width*ratio)) canvas.width = Math.round(width*ratio);
  if (canvas.height !== Math.round(height*ratio)) canvas.height = Math.round(height*ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.lineCap = ctx.lineJoin = 'round';
  const {point, scale, rotate} = projection(width, height, spatial, W, L, items);
  const item = key => items.find(it => it.shape === key);
  const walls = [
    [-6,-6,6,L+6], [0,-6,Wdoor-76,6], [Wdoor,-6,hookWall+6,6],
    [W,0,6,entryStart], [W,entryEnd,6,L-entryEnd],
  ];
  if (layout.lip) walls.push([W-layout.lip,T,layout.lip,10]);
  if (!layout.openWall) walls.push([0,T,wallSpan,10]);
  function path(pts, fill, stroke, lineWidth = .75) {
    ctx.beginPath();
    pts.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }
  const face = (p, fill, border = edge, weight) => path(p.map(point),fill,border,weight);
  const line = (p, color, weight) => path(p.map(point), null, color, weight);
  const dash = (fn, pattern = [3,3]) => {
    ctx.setLineDash(pattern);
    fn();
    ctx.setLineDash([]);
  };
  function disc([x,y], r, fill, border, weight = 1) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2*Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }
  function label(text, [x,y], angle = 0, size = 11, color = ink, background = null) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.font = '600 '+size+'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (background) {
      const w = ctx.measureText(text).width + 10;
      ctx.fillStyle = background;
      ctx.fillRect(-w/2, -size/2-3, w, size+6);
    }
    ctx.fillStyle = color;
    ctx.fillText(text,0,.4);
    ctx.restore();
  }
  function shade(pts, a, b) {
    const g = ctx.createLinearGradient(...point(pts[0]), ...point(pts[2]));
    g.addColorStop(0,a);
    g.addColorStop(1,b);
    return g;
  }
  function box(x,y,w,d,z,h,color, border = edge) {
    if (w<=0 || d<=0) return;
    if (spatial && h>0) {
      const front = side(x+w,y,d,z,h);
      face(front,shade(front,tone(color,-.11),tone(color,.04)),border);
      face(end(x,y+d,w,z,h),tone(color,-.21),border);
    }
    face(rect(x,y,w,d,z+h),tone(color,.22),border);
  }
  function surface(rectangle, color, blur, dy = 2) {
    ctx.save();
    ctx.shadowColor = '#3e291e33';
    ctx.shadowBlur = blur*ratio;
    ctx.shadowOffsetY = dy*ratio;
    face(rectangle,color,null);
    ctx.restore();
  }
  function oval(x,y,z,rx,ry,color,stroke = null) {
    const pts = Array.from({length:24},(_,i) => [x + Math.cos(i*Math.PI/12)*rx,y + Math.sin(i*Math.PI/12)*ry,z]);
    face(pts,color,stroke);
  }
  function floor() {
    surface(rect(-6,-6,W+12,L+6,-5),'#c4b098',19,7);
    if (spatial) box(0,0,W,L,-7,7,'#bda37f');
    // Plank breaks are staggered. A tile tongue follows the small return at the door.
    face(rect(0,T,W,run),'#c9ad89',null);
    const wood = ['#ead2ae','#e9cda6','#e5c59b','#edd4b3','#e8cba4'];
    for (let i=0; i*16<W; i++) {
      const x=i*16, w=Math.min(16,W-x);
      let y=T;
      for (let j=0; y<L; j++) {
        const d = Math.min(L-y, j ? 94+(i+j)%5*7 : 16+(i*37)%91);
        face(rect(x,y,w,d),wood[(i*7+j)%5],'#77563652',.55);
        for (let k=1; k<4; k++) {
          const u=x+w*k/4;
          line([[u,y+1],[u+.8,y+d*.53],[u,y+d-1]],'#86512f21',.42);
        }
        y += d;
      }
    }
    const cut = Math.min(10,Math.max(0,returnWidth));
    const tileColors = ['#aaa8a0','#a19f98','#a7a59e','#afafa7'];
    for (let i=0; i<4; i++) for (let j=0; j<3; j++) {
      const p = rect(i*W/4,j*T/3,W/4,T/3);
      face(p,shade(p,tileColors[(i+2*j)%4],tileColors[(i+j+1)%4]),'#e3dfd3',.85);
    }
    face(rect(wallSpan,T,W-wallSpan-cut,10),'#aaa8a0','#e3dfd3');
    line([[wallSpan,T+10],[W-cut,T+10],[W-cut,T],[W,T]],'#90785a',1.6);
    // Woven mat inside the entry door.
    const tray=item('tray');
    const y=Math.max(entryStart+5, tray ? tray.y+tray.d+3 : 0);
    const d=entryEnd-y-5, x=W-54;
    surface(rect(x,y,52,d,.25),'#ac865e',4);
    face(rect(x+1,y+1,50,d-2,.4),winter?'#b5966d':'#d2ba8e','#70553770');
    for (let j=4; j<d-2; j+=5) {
      line([[x+2,y+j,.5],[x+50,y+j,.5]],'#f7e8c299',j%10===4?1.15:.45);
    }
    for (let i=2; i<52; i+=2) line([[x+i,y+2,.5],[x+i,y+d-2,.5]],'#795d392b',.4);
    // Restrict ambient contact shadows to the floor.
    ctx.save();
    face(rect(0,0,W,L),'#fdf4d704',null);
    ctx.clip();
    for (const it of items) {
      if (['hooks','bridge','tray'].includes(it.shape)) continue;
      surface(rect(it.x,it.y,it.w,it.d),shadow,10,3);
    }
    ctx.restore();
  }
  function architecture() {
    if (spatial) {
      const plaster=side(0,0,L,0,216);
      face(plaster,shade(plaster,'#efe2cd','#fffbef'));
      for (let y=15; y<L; y+=12) line([[0,y,8],[0,y,213]],'#a387632e',.65);
      box(-6,0,6,L,213,3,'#eee8d9');
      box(0,0,1.5,L,0,8,chalk);
      face(end(0,0,W,0,216),'#ede7d9');
      box(-6,-6,W+12,6,213,3,chalk);
      box(0,0,W,1.5,0,8,chalk);
      // Guest door in elevation. The east wall is sectioned below the sight line.
      box(Wdoor-76,0,76,3,0,205,chalk);
      face(end(Wdoor-72,3,68,0,200),'#faf7f0');
      for (const [z,h] of [[14,59],[87,28],[128,58]]) {
        face(end(Wdoor-64,3,52,z,h),'#ece9df');
        face(end(Wdoor-62,3,48,z+2,h-4),'#fbf8ed',null);
      }
      const handle = [Wdoor-11,4,96];
      disc(point(handle),3*scale,'#896c43');
      line([handle,[Wdoor-21,4,96]],'#604a31',2);
      box(W,0,6,entryStart,0,10,'#ebdfca');
      box(W,entryEnd,6,L-entryEnd,0,10,'#ebdfca');
    } else {
      for (const r of walls) face(rect(...r),'#4a5650','#304338');
      const jamb = (x, y, w, d) => face(rect(x,y,w,d),chalk,lead);
      jamb(Wdoor-76,-5,76,4);
      jamb(W+1,entryStart,4,entryEnd-entryStart);
      for (const x of [Wdoor-76,Wdoor-3]) jamb(x,-6,3,7);
      for (const y of [entryStart,entryEnd-3]) jamb(W-1,y,7,3);
    }
    face(rect(W-1,entryStart,7,entryEnd-entryStart,1),'#c9aa79',lead);
    line([[W+3,entryStart+2,2],[W+3,entryEnd-2,2]],chalk,1.6);
    const gap = [[W+2,T-returnWidth,11],[W+2,T,11]];
    line(gap,'#bd5d31',3.5);
    for (const p of gap) disc(point(p),2.4,'#a74721',paper,.7);
  }
  function boots({x,y,w,d,h,color}) {
    // LAKO is parallel to the back wall. Wet footwear faces the room.
    box(x,y,w,d,0,h,color);
    face(rect(x+1,y+1,w-2,d-2,h),'#545951');
    for(let k=3;k<w-1;k+=3) line([[x+k,y+2,h],[x+k,y+d-2,h]],'#fff8e54d',.65);
    for(let i=0;i<4;i++) {
      const u=x+w*(i+.5)/4, v=y+d*.37;
      const leather=(winter?['#785339','#253e42']:['#e7dbc6','#68877a'])[Math.floor(i/2)];
      const r=i<2?4.7:3.8;
      const len=i<2?21:16;
      oval(u,v+len/4,h+.5,r+.45,len*.61,'#3c352b');
      box(u-r,v-5,r*2,len,h+1,winter?6:4,leather);
      oval(u,v+len-6,h+(winter?7:5),r,5,leather);
      if (winter) {
        const cuff=i<2?21:16;
        box(u-r,v-5,2*r,9,h+4,cuff-4,leather);
        oval(u,v-.5,h+cuff,r+.1,4.5,'#e7d4b6');
        oval(u,v-.5,h+cuff+1,r*.65,3,'#4d453c');
      } else {
        for(const k of [0,2,4]) line([[u-r+1,v+k,h+5.3],[u+r-1,v+k,h+5.3]],chalk,.8);
      }
    }
  }
  function bench({x,y,w,d,h,color,sku}) {
    if (sku==='smastad') {
      // One rolling drawer, recessed behind the white outer frame.
      const white='#f5f3ed';
      box(x,y,w,d,h-3,3,white);
      if (spatial) {
        for (const a of [y,y+d-2]) box(x,a,w,2,0,h-3,white);
        box(x+1,y+2.5,w-2,d-5,2,h-8,white);
        face(side(x+w-1,y+2.5,d-5,h-7,1.5),'#958d80');
        const arc=Array.from({length:17},(_,i)=>[x+w+2.3,y+d/2+6.5*Math.cos(i*Math.PI/16),h-7-6.5*Math.sin(i*Math.PI/16)]);
        face(arc,white,lead,.7);
      } else {
        line([[x+w-2,y+2],[x+w-2,y+d-2]],lead,1);
        face(rect(x+w,y+d/2-6.5,2.3,13),white,lead,.6);
      }
      return;
    }
    const pieces=sku==='ragg'?2:1;
    const span=d/pieces;
    const wood=sku==='ragg'?'#d5ad75':color;
    for (let j=0;j<pieces;j++) {
      const a=y+span*j;
      const leg=sku==='stege'?2.2:3.6;
      if (spatial) {
        for(const yy of [a+1,a+span-leg-1]) {
          for (const xx of [x+1,x+w-leg-1]) box(xx,yy,leg,leg,0,h-3,wood);
          box(x+1,yy,w-2,leg,h-8,5,wood);
        }
        if (sku==='ragg') {
          // Separate pine benches, each with 16 cm clear below its shelf.
          box(x+2,a+2,w-4,span-4,16,2.2,wood);
          for (let k=1;k<4;k++) {
            const v=x+2+(w-4)*k/4;
            line([[v,a+2,18.2],[v,a+span-2,18.2]],edge,.6);
          }
        }
        if (sku==='stege') {
          for(let k=0;k<6;k++) box(x+3+k*(w-8)/5,a+2,1.7,span-4,14,1.7,wood);
        }
        if (sku==='per' || sku==='other') {
          const drawer=sku==='other', frontHeight=drawer?h-10:13;
          box(x+1,a+3,w-2,span-6,h-3-frontHeight,frontHeight,wood);
          face(side(x+w-1,a+5,span-10,h-frontHeight-2,frontHeight-2),tone(wood,.1));
          line([[x+w,a+span/2-5,h-8],[x+w,a+span/2+5,h-8]],'#695139',1.5);
        }
      }
      box(x,a,w,span,h-3,3,wood);
      if (sku==='alh') {
        const pad=rect(x+1,a+1,w-2,span-2,h+.1);
        face(pad,shade(pad,'#727652','#949973'));
        face(rect(x+2,a+2,w-4,span-4,h+.2),'#828862','#d8d6b3',.55);
      } else {
        const boards=sku==='ragg'?4:3;
        for(let k=1;k<boards;k++) {
          const v=x+w*k/boards;
          line([[v,a,h],[v,a+span,h]],'#82583865',.7);
        }
        for(const u of [x+3,x+w-3]) for(const v of [a+3,a+span-3]) {
          disc(point([u,v,h]),.9,'#8b6544');
        }
      }
    }
  }
  function wardrobe(it) {
    const {x,y,w,d,h,color,shape} = it;
    const overhead=shape==='bridge';
    const z=base(it);
    const n = Math.max(1,Math.round(d/(overhead?35:52)));
    if (!spatial && overhead) {
      for (let j=0;j<n;j++) {
        dash(() => face(rect(x+1,y+j*d/n+1,w-2,d/n-2),'#f8f1dc36',ink,1.15),[4,3]);
      }
      return;
    }
    const plinth = overhead?0:6;
    if (plinth) box(x,y+1,w-3,d-2,0,plinth,tone(color,-.25));
    box(x,y,w,d,z+plinth,h-plinth,color);
    for (let j=0; j<n; j++) {
      const a = y+j*d/n, b=d/n;
      const grip = a+(j%2===0?b-6:6);
      if (spatial) {
        const p=side(x+w,a+.55,b-1.1,z+plinth+.7,h-plinth-1.5);
        face(p,shade(p,tone(color,-.03),tone(color,.14)),'#493f3380');
        if (overhead) {
          if (j>0) line([[x,a,z+h],[x+w,a,z+h]],edge,.8);
          continue;
        }
        if (shape==='extra') {
          const mirror=side(x+w,a+2,b-4,plinth+2,h-plinth-4);
          face(mirror,shade(mirror,'#9aadaa','#dce5e3'));
          for (const u of [96,108]) line([[x+w,a+6,u],[x+w,a+b-6,u+42]],'#fff9ed77',2);
          continue;
        }
        face(side(x+w,a+3.8,b-7.6,z+plinth+4,h-plinth-8),'#fffeef0a','#463e311f');
        const c=h*.53;
        line([[x+w,grip,c],[x+w+2.4,grip,c]],'#554834',1.3);
        disc(point([x+w+2.4,grip,c]),Math.max(1.1,scale*1.05),'#d9aa57','#604c2b',.6);
      } else {
        face(rect(x+1,a+1,w-2,b-2),tone(color,.15));
        face(rect(x+w-3,a+1,3,b-2),tone(color,-.06));
        line([[x+3,a+3],[x+w-5,a+b-3]],'#58493640',.8);
        line([[x+w-5,a+3],[x+3,a+b-3]],'#58493640',.8);
        if (shape!=='extra') disc(point([x+w+2.4,grip]),Math.max(1.2,scale*1.05),'#665238');
      }
    }
  }
  function cabinet({shape,x,y,w,d,h,color}) {
    const panel = shape==='panel';
    const split = panel ? h*.55 : h-3;
    box(x+3,y+2,w-6,d-4,0,6,tone(color,-.23));
    box(x,y,w,d,6,split-6,color);
    if (spatial) {
      if (panel) {
        // Draw the right-hand cupboard in section. The lower pair stays shut.
        for (let i=0;i<2;i++) {
          face(side(x+w,y+d*i/2+1,d/2-2,7,split-8),tone(color,.10));
          face(side(x+w,y+d*i/2+5,d/2-10,11,split-16),tone(color,.06),'#493f3336');
        }
        box(x,y,1,d,split,h-split,tone(color,-.22));
        box(x,y,w,2,split,h-split,color);
        for(let j=0;j<3;j++) {
          const z=split+(h-split)*j/3;
          box(x,y,w,d,z,2,color);
          if (j!==1) {
            const cy = j===0 ? y+6 : y+d*.53;
            box(x+3,cy,w-6,d*.37,z+2,14,j===0?'#c0905f':'#b6b29b');
            box(x+2,cy-1,w-4,d*.37+2,z+16,2,j===0?'#d4b388':'#d3ccac');
            face(side(x+w-2,cy+d*.13,8,z+9,4),chalk);
          }
        }
        box(x,y+d-2,w,2,split,h-split,color);
      } else {
        for(let j=0;j<3;j++) {
          const dz=(split-6)/3;
          const z=6+dz*j;
          face(side(x+w,y+1,d-2,z+1,dz-2),tone(color,.12));
          line([[x+w,y+d*.40,z+dz*.57],[x+w,y+d*.60,z+dz*.57]],'#755838',1.8);
        }
      }
    }
    box(x,y,w,d,h-2,2,panel?color:oak);
    if (!spatial) {
      line([[x+3,y+1],[x+3,y+d-1]],lead,.95);
      for (const k of [.25,.75]) line([[x-1,y+d*k-4],[x-1,y+d*k+4]],lead,1.7);
      if (panel) line([[x,y+d/2],[x+w,y+d/2]],edge,1);
    }
    if (!panel) {
      // A small bowl for keys and an unglazed ceramic vase.
      const cx=x+w*.52, cy=y+d*.24;
      oval(cx,y+d*.77,h+1,w*.36,10,'#805635');
      oval(cx,y+d*.77,h+1,w*.30,8,'#a27044');
      for (let i=-2;i<=2;i++) {
        const stem = n=>[cx+i*4*n,cy+i*6*n,h+10+(30-Math.abs(i)*4)*n];
        line([stem(.1),stem(1)],'#5a6544',1);
        for(let j=2;j<=4;j++) {
          const [u,v,z]=stem(j/4);
          const sign=j%2?1:-1;
          face([[u,v,z],[u+4*sign,v+sign,z],[u+7*sign,v+6*sign,z+3],[u+2*sign,v+3*sign,z+3]],i%2?'#527359':'#72845e',null);
        }
      }
      oval(cx,cy,h+1,7,7,'#804e35');
      if (spatial) {
        const [u,v]=point([cx,cy,h+7]);
        disc([u,v],7*scale,'#b76f4a',edge);
        box(cx-3,cy-3,6,6,h+12,5,'#b76f4a');
      }
    }
  }
  function hooks({x,y,w,d,h,color,sku}) {
    const zlow=105, rail=sku!=='single';
    const count=rail?6:2;
    const pegX=j=>x+w*(j+.5)/count;
    for (const z of spatial?[h,zlow]:[zlow]) {
      if (rail) box(x,y,w,1.5,z-2.5,5,color);
      for (let j=0;j<count;j++) {
        const u=pegX(j);
        if (!rail) box(u-5,y,10,1,z-3,6,color);
        line([[u,y+1,z],[u,y+d,z+1]],'#865d39',2);
        disc(point([u,y+d,z+1]),Math.max(1.7,scale*1.7),'#b6834b',edge,.6);
      }
    }
    const cx=pegX(rail?1:0), bx=pegX(rail?4:1), cy=y+d, r=Math.min(11,w*.18);
    if (spatial) {
      const coat=(z,len,col,accent)=>{
        const p=(u,v)=>[cx+r*u,cy,z-len*v];
        face([p(-.28,0),p(.28,0),p(1,.13),p(1.32,.69),p(.87,.75),p(.81,1),
          p(-.84,1),p(-.87,.75),p(-1.32,.69),p(-1,.13)],col);
        face([p(-.92,.72),p(.92,.72),p(.81,1),p(-.84,1)],accent,null);
        line([p(0,0),p(0,.91)],'#f3eede9e',.9);
        line([p(-.76,.25),p(-.9,.74)],edge,.7);
        line([p(.76,.25),p(.9,.74)],edge,.7);
        line([p(-.8,.88),p(.8,.88)],chalk,1.4);
      };
      coat(h,winter?52:38,winter?'#a67446':'#e2be80',winter?'#8f5a39':'#c69661');
      coat(zlow,winter?69:45,winter?'#50798b':'#88a07f',winter?'#397568':'#467555');
      line([[bx-6,cy,zlow-10],[bx,cy,zlow+1],[bx+6,cy,zlow-10]],'#71432f',2);
      box(bx-9,cy-3,18,8,zlow-37,28,'#ac643e');
      face(end(bx-7,cy+5,14,zlow-34,12),'#b7744c');
      line([[bx-6,cy+5,zlow-25],[bx+6,cy+5,zlow-25]],chalk,1);
    }
  }
  function furniture(it) {
    const {x,y,w,d,h,color,shape}=it;
    // The nearest tall units can hide the selected seat, shoe tray or slats.
    // Fade only the obstructing unit, preserving its true outer dimensions.
    const revealBench = ['bench','bridge'].includes(selected);
    const fade = spatial && (shape==='extra' && revealBench ||
      shape==='panel' && (selected==='divider' || revealBench) ||
      shape==='wardrobe' && revealBench);
    if (fade) { ctx.save(); ctx.globalAlpha=.15; }
    if (['wardrobe','extra','bridge'].includes(shape)) wardrobe(it);
    if (shape==='hooks') hooks(it);
    if (shape==='bench') bench(it);
    if (shape==='tray') boots(it);
    if (shape==='dresser' || shape==='panel') cabinet(it);
    if (shape==='divider') {
      for(let j=0;j<it.slats;j++) {
        const a=x+j*(w-2.1)/(it.slats-1);
        box(a,y,2.1,4.5,0,h,color||oak);
        line([[a+1.05,y+4.5,0],[a+1.05,y+4.5,h]],'#78422544',.8);
      }
      box(x,y,w*.5+1.05,d,106,2,color);
      box(x+w*.5-1.05,y,w*.5+1.05,d,132,2,color);
    }
    if (shape==='heater') {
      box(x,y,w,d,6,h-6,color);
      for(let j=3;j<d-2;j+=3) line([[x+1,y+j,h],[x+w-1,y+j,h]],lead,.6);
    }
    if (fade) ctx.restore();
  }
  // A measurement is kept at a fixed screen offset so it also reads on a phone.
  function dimension(a,b,offset,text) {
    const [ax,ay]=point(a), [bx,by]=point(b);
    const angle=Math.atan2(by-ay,bx-ax);
    const proj=(x,y,d,t=0)=> [x - d*Math.sin(angle) + t*Math.cos(angle),
      y + d*Math.cos(angle) + t*Math.sin(angle)];
    const start=proj(ax,ay,offset), finish=proj(bx,by,offset);
    path([start,finish],null,lead,.8);
    for (const [x,y] of [[ax,ay],[bx,by]]) {
      path([proj(x,y,Math.sign(offset)*3),proj(x,y,offset+Math.sign(offset)*5)],null,'#636e6080');
      path([proj(x,y,offset-3,-2),proj(x,y,offset+3,2)],null,lead,1);
    }
    label(text,[(start[0]+finish[0])/2,(start[1]+finish[1])/2],angle,10.8,ink,paper);
  }
  function annotations() {
    const [u,v] = point([W+6,(entryStart+entryEnd)/2]);
    const [b,c] = point([W+6,T-returnWidth/2]);
    const [e,f] = point([Wdoor-38,-6]);
    const [a,l] = point([W*.55,L+2]);
    if (!spatial) {
      const right = -Math.PI/2;
      label('Ytterdør',rotate?[u,v-16]:[u+16,v],rotate?0:right);
      label(fmt(returnWidth),rotate?[b+10,c-16]:[b+16,c+12],rotate?0:right,10.5,'#9c421f');
      label('Gjestedør',rotate?[e-17,f]:[e,f-17],rotate?right:0);
      label('Mot trapp',rotate?[a-14,l]:[a,l-14],rotate?right:0,10.5,ink,'#f3e4ca');
      dimension([-6,0],[-6,T],22,fmt(T));
      dimension([-6,T],[-6,L],22,fmt(run));
      dimension([0,L],[W,L],23,fmt(W));
      if (item('divider')) {
        const from=layout.opposite,to=item('divider').x;
        dimension([from,T+6],[to,T+6],-15,fmt(layout.opening));
      }
      const left=item('wardrobe'), other=[item('dresser'),item('panel')].filter(Boolean).sort((a,b)=>a.x-b.x)[0];
      if (left && other) {
        const y=other.y+Math.min(other.d,left.y+left.d-other.y)*.5;
        const gap=other.x-left.w;
        if (gap*scale>64 && y<=L) {
          line([[left.w+3,y],[other.x-3,y]],ink,1);
          for (const [x,k] of [[left.w+3,1],[other.x-3,-1]]) {
            line([[x+k*4,y-3],[x,y],[x+k*4,y+3]],ink,1);
          }
          label(fmt(gap),point([(left.w+other.x)/2,y]),rotate?right:0,11,ink,'#f3e4ca');
        }
      }
    } else {
      const [x,y]=point([W+5,(entryStart+entryEnd)/2,3]);
      const tx=clamp(x+38,36,width-35);
      path([[x,y],[tx,y+14]],null,lead,1);
      label('Ytterdør',[tx,y+22],0,10.5,ink,paper);
      const [ex,ey]=point([W*.63,L,0]);
      label('Mot trapp',[ex-12,ey+18],0,10.5,ink,paper);
    }
  }
  function highlight(it) {
    const {x,y,w,d,h,shape}=it;
    const z=shape==='hooks'?30:base(it);
    const height=shape==='hooks'?h+5:base(it)+h;
    const depth=shape==='hooks' && spatial ? Math.max(10,d) : d;
    const outline=spatial?[[x,y,height],[x+w,y,height],[x+w,y,z],[x+w,y+depth,z],[x,y+depth,z],[x,y+depth,height]]
      :rect(x,y,w,depth);
    face(outline,'#ffeed119','#fffaee',4);
    face(outline,'#ffd79922','#9d481f',2);
  }
  function anchor(it) {
    const {x,y,w,d,h,shape}=it;
    switch(shape) {
      case 'bench': return point(spatial && item('extra') ?
        [x+w*.88,y+d*.26,h+3] : [x+w*.51,y+d*.68,h+3]);
      case 'tray': return point([x+w*.32,y+d*.78,h+5]);
      case 'hooks': return point([x+w*.78,y+3,139]);
      case 'divider': return point([x+w*(spatial ? .88 : .57),y+d/2,h*.92]);
      case 'bridge': return point([x+w*.35,y+d*.15,base(it)+h*.6]);
      case 'extra': return point([x+w*.65,y+d*.65,h*.78]);
      case 'panel': return point([x+w*.8,y+d*.43,h*.39]);
      case 'wardrobe': return point([x+w*(spatial?1:.48),y+d*.45,h*.60]);
      default: return point([x+w*.5,y+d*.48,h*.7]);
    }
  }
  function markers() {
    const placed=[];
    const radius=width<390 ? 9 : 10.7;
    const byPriority = [...items].sort((a,b)=>(a.num||99)-(b.num||99));
    for (const it of byPriority) {
      const [ax,ay]=anchor(it);
      let x=ax, y=ay;
      if (it.num) {
        let best=Infinity;
        // Choose a nearby free position without moving previously marked objects.
        for(let k=0;k<45;k++) {
          const r=k===0?0:14+Math.floor((k-1)/11)*9;
          const u=clamp(ax+r*Math.cos(k*2.4),radius+6,width-radius-6);
          const v=clamp(ay+r*Math.sin(k*2.4),radius+6,height-radius-6);
          const cost=Math.hypot(ax-u,ay-v)+placed.reduce((p,q)=>p+
            10*Math.max(0,2*radius+8-Math.hypot(u-q.x,v-q.y)),0);
          if(cost<best){ best=cost; x=u; y=v; }
          if(!best) break;
        }
        if (Math.hypot(x-ax,y-ay)>radius+3) path([[ax,ay],[x,y]],null,ink,1);
        const active = it.id===selected;
        disc([x,y],radius+1.6,'#fffdf6','#4e403834');
        disc([x,y],radius,active?'#9d481f':ink);
        label(String(it.num),[x,y],0,width<390?10.5:11.5,'#fffdf6');
      }
      placed.push({id:it.id,x,y});
    }
    return items.map(i=>placed.find(m=>m.id===i.id));
  }

  floor();
  architecture();
  for (const shape of ['hooks','tray','bench','bridge','extra']) {
    if (item(shape)) furniture(item(shape));
  }
  if (spatial && !layout.openWall) box(0,T,wallSpan,10,0,26,'#ded8ca');
  for (const shape of ['wardrobe','divider','panel','dresser','heater']) {
    if (item(shape)) furniture(item(shape));
  }
  const active=items.find(it=>it.id===selected);
  if (active) highlight(active);
  annotations();
  return markers();
}
