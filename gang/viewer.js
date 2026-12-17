import * as T from './engine.js';
import { buildRoom, binary } from './geometry.js';

function dispose(root) {
  const visited=new Set();
  root.traverse(node=>{
    for(const resource of [node.geometry,node.material]){
      if(resource && !visited.has(resource)){resource.dispose();visited.add(resource);}
    }
  });
}

export function viewer(canvas,pick) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,1,.015,80);
  const controls=new T.OrbitControls(camera,canvas);
  controls.enablePan=false;controls.maxPolarAngle=Math.PI*.485;controls.minPolarAngle=.02;
  controls.minDistance=1.85;controls.maxDistance=16;
  const hemisphere=new T.HemisphereLight(0xfff6e5,0xb8aca1,1.73);
  const key=new T.DirectionalLight(0xfff4e5,1.82);
  key.position.set(3.25,5.8,4.15);key.target.position.set(1,0,1.35);key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-3.55,right:3.55,top:3.55,bottom:-3.55,near:.15,far:13});
  key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.012;key.shadow.bias=-.00018;key.shadow.radius=2;
  const fill=new T.DirectionalLight(0xf4f8ff,.64);fill.position.set(-3,2,-1);
  const lamp=new T.PointLight(0xffe7bf,1.20,4);
  scene.add(hemisphere,key,key.target,fill,lamp);
  const ray=new T.Raycaster(), down=new Map();
  let layout,root,design,winter,empty=false,picked=null,mode,raf;
  let eyeYaw=0,eyePitch=0,zoom=1;
  let mark;
  const box=new T.Box3(), centre=new T.Vector3();
  function render(){
    raf=0;
    if(!root||!canvas.clientWidth||canvas.hidden)return;
    const overhead=mode==='overview';
    const x=camera.position.x,z=camera.position.z;
    for(const g of root.children) {
      const {cut,part}=g.userData;
      g.visible=true;
      if(part)g.visible=!empty||part==='panel'||part==='heater';
      if(overhead){
        if(cut==='roof'||cut==='beam')g.visible=false;
        if(cut==='east' && x>layout.wallWidth/100)g.visible=false;
        if(cut==='west' && x<0)g.visible=false;
        if(cut==='north' && z<0)g.visible=false;
      }
    }
    if(mark)mark.visible=Boolean(picked&&!empty);
    renderer.render(scene,camera);
  }
  function queue(){if(!raf)raf=requestAnimationFrame(render);}
  controls.addEventListener('change',queue);
  function lens(){
    const aspect=camera.aspect;
    if(mode==='overview'){
      camera.fov=39;
    }else{
      camera.fov=Math.min(93,Math.max(58,76/Math.sqrt(aspect)))/zoom;
      camera.rotation.order='YXZ';
      camera.rotation.set(eyePitch,eyeYaw,0);
    }
    camera.updateProjectionMatrix();
    queue();
  }
  function setView(next) {
    mode=next;
    const w=layout.wallWidth/100,l=(layout.tile+layout.run)/100;
    controls.enabled=mode==='overview';
    zoom=1;
    if(controls.enabled){
      centre.set(w/2,1.05,l/2);
      controls.target.copy(centre);
      const narrow=camera.aspect<1;
      const direction=new T.Vector3(narrow ? -.14 : -.47,1.78,1).normalize();
      // Fit projected shell corners to both screen axes, including narrow portrait.
      camera.position.copy(centre).add(direction);camera.lookAt(centre);
      const inv=camera.quaternion.clone().invert();
      const tangent=Math.tan(T.MathUtils.degToRad(39/2));
      let distance=1;
      for(const x of [-.09,w+.09])for(const y of [-.05,2.38])for(const z of [-.09,l]){
        const p=new T.Vector3(x,y,z).sub(centre).applyQuaternion(inv);
        distance=Math.max(distance,p.z+1.07*Math.max(Math.abs(p.y),Math.abs(p.x)/camera.aspect)/tangent);
      }
      camera.position.copy(centre).addScaledVector(direction,distance);
      controls.update();
    }else if(mode==='bench'){
      camera.position.set(.12,1.15,layout.tile*.005);
      eyeYaw=-Math.PI/2;eyePitch=-.06;
    }else if(mode==='stairs'){
      camera.position.set(w*.548,1.34,l-.08);eyeYaw=0;eyePitch=-.095;
    }else{
      camera.position.set(w-.18,1.48,(layout.architecture.entry.start+layout.architecture.entry.end)/200);
      eyeYaw=Math.PI*.58;eyePitch=-.27;
    }
    lens();
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const rotate=(camera.aspect>=1)!==(w/h>=1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7,Math.sqrt(1650000/(w*h))));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    if(root&&rotate&&mode==='overview')setView(mode);
    else lens();
  }
  function load(plan,d,coat,hide,selected,cam){
    const rebuild=layout!==plan;
    const reset=!layout||cam!==mode||layout.wallWidth!==plan.wallWidth||layout.run!==plan.run||layout.tile!==plan.tile;
    if(mark){scene.remove(mark);dispose(mark);mark=null;}
    if(rebuild){
      if(root){scene.remove(root);dispose(root);}
      layout=plan;winter=coat;design=d;
      root=buildRoom(layout,design,winter);
      root.traverse(mesh=>{
        if(mesh.isMesh && !mesh.parent.userData.part)mesh.castShadow=false;
      });
      lamp.position.set(layout.wallWidth*.005,2.88,layout.tile*.005);
      scene.add(root);
    }
    empty=hide;picked=selected;
    const target=root.children.find(g=>g.userData.part && g.userData.part===picked);
    if(target){
      box.setFromObject(target).expandByScalar(.005);
      mark=new T.Box3Helper(box,0xba521f);scene.add(mark);
    }
    resize();
    if(reset)setView(cam);
    queue();
  }
  let pinch;
  function span(){
    const [a,b]=[...down.values()];return Math.hypot(a.x-b.x,a.y-b.y);
  }
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId);
    down.set(e.pointerId,{x:e.clientX,y:e.clientY,travel:0});
    if(down.size===2){pinch=span();for(const p of down.values())p.travel=100;}
  });
  canvas.addEventListener('pointermove',e=>{
    const p=down.get(e.pointerId);if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.x=e.clientX;p.y=e.clientY;p.travel+=Math.hypot(dx,dy);
    if(controls.enabled)return;
    if(down.size===2){
      const dist=span();zoom=T.MathUtils.clamp(zoom*dist/Math.max(1,pinch),.88,2.6);pinch=dist;
    }else{
      eyeYaw+=dx*.005;
      eyePitch=T.MathUtils.clamp(eyePitch+dy*.005,-1.49,1.49);
    }
    lens();
  });
  canvas.addEventListener('wheel',e=>{
    if(controls.enabled)return;
    e.preventDefault();
    zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.88,2.6);lens();
  },{passive:false});
  canvas.addEventListener('pointercancel',e=>down.delete(e.pointerId));
  canvas.addEventListener('pointerup',e=>{
    const start=down.get(e.pointerId);down.delete(e.pointerId);
    if(!start || start.travel>6 || empty || !root)return;
    const bounds=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-bounds.left)/bounds.width-1,1-2*(e.clientY-bounds.top)/bounds.height),camera);
    const hit=ray.intersectObjects(root.children.filter(g=>g.visible),true)[0];
    let node=hit?.object;
    while(node && !node.userData.part)node=node.parent;
    pick(node?.userData.part||null);
  });
  canvas.addEventListener('keydown',e=>{
    const {key}=e;
    if(key==='Home'){e.preventDefault();setView(mode);return;}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(key))return;
    e.preventDefault();
    const dx=Number(key==='ArrowRight')-Number(key==='ArrowLeft');
    const dy=Number(key==='ArrowUp')-Number(key==='ArrowDown');
    const factor=key==='-'?1.14:['+','='].includes(key)?1/1.14:1;
    if(controls.enabled){
      const a=new T.Spherical().setFromVector3(camera.position.clone().sub(centre));
      a.theta+=dx*.15;a.phi-=dy*.13;a.radius*=factor;
      camera.position.setFromSpherical(a.makeSafe()).add(centre);controls.update();
    }else{
      eyeYaw-=dx*.14;eyePitch=T.MathUtils.clamp(eyePitch+dy*.12,-1.49,1.49);
      zoom=T.MathUtils.clamp(zoom/factor,.88,2.6);lens();
    }
  });
  return {load,resize,setView,save:async()=>{
    const blob=new Blob([await binary(root,empty)],{type:'model/gltf-binary'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download='Gang-'+design.id+'-'+(winter?'vinter':'sommer')+(empty?'-uten-mobler':'')+'.glb';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }};
}
