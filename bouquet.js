import * as THREE from './vendor/three.module.min.js';

const $ = id => document.getElementById(id);
const sceneNode = $('scene');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (error) { showFallback(error); }
if (renderer) init();
function showFallback(error) {
  console.warn('3D bouquet unavailable:', error);
  $('scene-fallback').hidden = false;
  $('bloom-status').textContent = 'Your New Year wishes are still here. ♡';
  $('retry').onclick = () => location.reload();
}
function init() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(39, 1, .1, 100);
  const target = new THREE.Vector3(0, -.04, 0);
  const bouquet = new THREE.Group(); scene.add(bouquet);
  const floaters = new THREE.Group(); scene.add(floaters);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  sceneNode.append(renderer.domElement);
  const ambient = new THREE.HemisphereLight(0xffe7d8, 0x7a4b88, 2.2); scene.add(ambient);
  function light(color, intensity, pos) {
    const l = new THREE.DirectionalLight(color, intensity); l.position.set(...pos); scene.add(l);
  }
  light(0xffd69a, 3.4, [-4, 5, 4]);
  light(0xffa9b9, 2.1, [4, 1, 3]);
  light(0xffe1b0, 3, [2, 4, -5]);
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  let seed = 2027;
  const rnd = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  const range = (a,b) => a + (b-a)*rnd();
  const mat = (color, roughness=.6, extra={}) => new THREE.MeshStandardMaterial({color,roughness,...extra});
  const green = mat(0x476d42,.75);
  const paleGreen = mat(0x819565,.7);
  const leafMat = new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.68});
  const petalMat = new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.5,metalness:.0});
  const ribbonMat = new THREE.MeshPhysicalMaterial({color:0xe993ad, roughness:.29, metalness:.17, side:THREE.DoubleSide, clearcoat:.6, clearcoatRoughness:.29, sheen:.92, sheenColor:0xffe5e6, sheenRoughness:.6});
  const paperMat = mat(0xe9b6ad,.83,{side:THREE.DoubleSide});
  const paperLight = mat(0xffddc3,.9,{side:THREE.DoubleSide});
  function mesh(geometry, material, parent) {
    const m = new THREE.Mesh(geometry,material); parent.add(m); return m;
  }
  function surface(rows,cols,fn,colorFn){
    const positions=[],colors=[],indices=[];
    for(let i=0;i<=rows;i++) for(let j=0;j<=cols;j++){
      const t=i/rows,u=2*j/cols-1,p=fn(t,u);
      positions.push(p.x,p.y,p.z);
      if(colorFn){const c=colorFn(t,u);colors.push(c.r,c.g,c.b);}
      if(i<rows&&j<cols){const a=i*(cols+1)+j,b=a+cols+1;indices.push(a,b,a+1,b,b+1,a+1);}
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    if(colors.length)geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);geo.computeVertexNormals();return geo;
  }
  function tube(points,radius,material,parent,segments=16) {
    const curve = new THREE.CatmullRomCurve3(points);
    return mesh(new THREE.TubeGeometry(curve,segments,radius,7,false),material,parent);
  }
  const leafGeo = surface(12,8,(t,u)=>{
    const w=Math.pow(Math.sin(Math.PI*t),.85)*.21;
    return V(w*u,.12*Math.sin(Math.PI*t)*(1-u*u)+.025*Math.sin(t*20)*u*u,t*.85);
  },(t,u)=>new THREE.Color(0x274d36).lerp(new THREE.Color(0x86a56a),Math.max(0,.55+.22*Math.sin(t*5)-.28*Math.abs(u))));
  function leaf(parent,point,direction,size){
    const l=mesh(leafGeo,leafMat,parent);l.position.copy(point);
    l.quaternion.setFromUnitVectors(V(0,0,1),direction.clone().normalize()); l.scale.setScalar(size);
    const vein=tube([V(0,0,0),V(0,.10,.38),V(0,0,.82)],.009,paleGreen,l,12);vein.scale.setScalar(1);
    return l;
  }
  const flowers=[];
  function stem(pos,index,thickness=.034){
    const base=V(range(-.19,.19),-2.75,range(-.13,.13));
    const neck=pos.clone();
    const mid=V(pos.x*.47,-1.22,pos.z*.36);
    const curve=new THREE.CatmullRomCurve3([base,V(base.x*.6,-1.83,base.z),mid,neck]);
    mesh(new THREE.TubeGeometry(curve,22,thickness,7,false),index%3===0?paleGreen:green,bouquet);
    for(let j=0;j<2;j++){
      const t=.48+j*.22+range(-.035,.035),p=curve.getPoint(t);
      const angle=index*2.37+j*2.8;
      leaf(bouquet,p,V(Math.cos(angle)*.85,.36,Math.sin(angle)*.85),range(.65,.98));
    }
  }
  function rosePetal(radius,height,width,baseRadius,phase,inner,shade){
    const topColor=new THREE.Color(shade),root=new THREE.Color(inner?0xa82c57:0xad4163),edge=new THREE.Color(inner?0xffa1b7:0xffc1cc);
    return surface(16,14,(t,u)=>{
      const w=width*Math.pow(Math.sin(Math.PI*t*.87),.73)*(1+.06*Math.cos(u*8+phase));
      const r=baseRadius+radius*(.16*t+.84*Math.pow(t,1.58))+Math.abs(u)**2*.045*Math.sin(t*Math.PI);
      const curl=.13*height*Math.pow(t,5)*(1-.66*u*u);
      const y=height*(Math.sin(t*Math.PI*.62))-.19*height*t*u*u-curl+Math.pow(t,4)*.037*Math.sin(u*9+phase);
      return V(w*u,y,r-.13*radius*u*u*t);
    },(t,u)=>root.clone().lerp(topColor,Math.min(1,t*2.1)).lerp(edge,Math.pow(t,5)*(.37+.24*Math.abs(u))));
  }
  function tulipPetal(radius,height,width,phase,inner){
    const root=new THREE.Color(0xe7a32c), tip=new THREE.Color(inner?0xffd755:0xffe08a);
    return surface(16,14,(t,u)=>{
      const w=width*Math.pow(Math.sin(Math.PI*t),.58);
      const r=.065+radius*Math.pow(Math.sin(Math.PI*t*.84),.88);
      const y=height*t-.065*u*u*Math.sin(Math.PI*t)+.035*Math.cos(u*5+phase)*Math.pow(t,6);
      return V(w*u,y,r+.04*(1-u*u)*Math.sin(Math.PI*t));
    },(t,u)=>root.clone().lerp(tip,Math.min(1,t*1.5)).lerp(new THREE.Color(0xffefab),Math.pow(t,4)*.32));
  }
  function calyx(parent,scale){
    const g=new THREE.Group();parent.add(g);
    const c=mesh(new THREE.SphereGeometry(.16,12,8),green,g);c.scale.set(1,.65,1);c.position.y=-.035;
    for(let k=0;k<5;k++)leaf(g,V(0,-.015,0),V(Math.sin(k*1.256),.7,Math.cos(k*1.256)),.33);
    g.scale.setScalar(scale);
  }
  function flower(kind,position,size,index,tiltX,tiltZ) {
    const pos=V(...position); stem(pos,index,kind==='tulip'?.034:.039);
    const mount=new THREE.Group();mount.position.copy(pos);mount.rotation.set(tiltX,range(-.5,.5),tiltZ);bouquet.add(mount);
    mount.scale.setScalar(size);calyx(mount,kind==='rose'?1:.82);
    const head=new THREE.Group();mount.add(head);
    const petals=[];
    if(kind==='rose'){
      const rings=[
        {n:8,r:.48,h:.24,w:.31,b:.11,shade:0xe88ca5},
        {n:8,r:.38,h:.31,w:.27,b:.085,shade:0xe87596},
        {n:6,r:.27,h:.34,w:.20,b:.055,shade:0xdb527a},
        {n:5,r:.15,h:.35,w:.13,b:.025,shade:0xd33b68},
        {n:3,r:.075,h:.32,w:.072,b:.013,shade:0xc82e59}
      ];
      rings.forEach((ring,k)=>{
        for(let j=0;j<ring.n;j++){
          const p=mesh(rosePetal(ring.r*range(.94,1.05),ring.h*range(.92,1.07),ring.w,ring.b,j*.8,k>1,ring.shade),petalMat,head);
          p.rotation.y=j*2*Math.PI/ring.n+k*.49+range(-.13,.13);p.position.y=k*.018;petals.push({p,delay:k*.035});
        }
      });
    } else {
      for(let k=0;k<2;k++)for(let j=0;j<3;j++){
        const p=mesh(tulipPetal(k?.24:.31,k?.66:.62,k?.20:.23,j,k===1),petalMat,head);
        p.rotation.y=j*2*Math.PI/3+k*Math.PI/3; p.position.y=k*.035;petals.push({p,delay:k*.075});
      }
      const pollen=mesh(new THREE.SphereGeometry(.075,12,8),mat(0x90572b),head);pollen.position.y=.25;
    }
    flowers.push({mount,head,petals,base:mount.rotation.clone(),delay:index*.062});
  }
  // The lowest blooms face forward; taller blooms create a loose, asymmetrical florist's silhouette.
  const roses=[
    [[-.77,.92,.48],1.05,.77,.20],
    [[.35,.78,.77],1.11,.92,-.16],
    [[-1.22,.26,.39],.96,.87,.48],
    [[1.18,.40,.45],1.02,.76,-.46],
    [[-.07,1.59,.06],1.12,.49,-.08],
    [[-.61,.14,1.02],.94,1.12,.12],
    [[.34,-.03,.92],.88,1.06,-.25],
    [[.74,1.34,-.52],.89,-.35,-.45],
    [[-.76,.55,-.74],.98,-.82,.29]
  ];
  roses.forEach((r,i)=>flower('rose',r[0],r[1],i,r[2],r[3]));
  const tulips=[
    [[-1.35,1.36,-.21],.95,.21,.4],
    [[1.02,1.77,.05],1.01,.24,-.36],
    [[.36,2.02,-.4],.93,-.07,-.12],
    [[-1.09,.81,-.73],.88,-.47,.35],
    [[1.29,.77,-.67],.94,-.50,-.5],
    [[.96,.21,.95],.8,.75,-.44],
    [[-1.39,-.05,.63],.74,.68,.55]
  ];
  tulips.forEach((r,i)=>flower('tulip',r[0],r[1],i+roses.length,r[2],r[3]));
  // Lavender: small, individually shaped florets on slender curved stalks.
  const lavenderMat=[mat(0x8060a3,.66),mat(0xb18dcc,.62),mat(0xc6a9df,.7)];
  const floretGeo=new THREE.SphereGeometry(1,8,6);
  function lavender(start,end,i){
    const root=V(range(-.13,.13),-2.55,range(-.13,.13));
    const top=V(...start),tip=V(...end);
    tube([root,V(top.x*.49,-1.15,top.z*.4),top,tip],.018,green,bouquet,20);
    const dir=tip.clone().sub(top).normalize();
    const frame=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir);
    for(let j=0;j<8;j++){
      const p=top.clone().lerp(tip,j/8);
      const spread=1-j*.055;
      for(let k=0;k<4;k++){
        const a=k*Math.PI/2+j*.83;
        const off=V(Math.cos(a)*.084*spread,0,Math.sin(a)*.084*spread).applyQuaternion(frame);
        const f=mesh(floretGeo,lavenderMat[(j+k+i)%3],bouquet);
        f.position.copy(p).add(off);f.quaternion.copy(frame);
        f.rotateZ(-.45*Math.cos(a));f.scale.set(.069*spread,.127*spread,.06*spread);
      }
    }
    leaf(bouquet,top.clone().addScaledVector(dir,-.36),V(-dir.x,.4,.5),.56);
  }
  [
    [[-1.21,1.43,-.35],[-1.47,2.51,-.51]],
    [[-.52,1.62,-.62],[-.72,2.62,-.76]],
    [[.65,1.49,-.65],[.87,2.65,-.89]],
    [[1.42,.92,.08],[1.78,1.90,.05]],
    [[-1.48,.47,.12],[-1.93,1.38,.08]],
    [[.05,1.70,-.96],[.06,2.63,-1.12]]
  ].forEach((r,i)=>lavender(...r,i));
  // Loose foliage around the bouquet, including the reverse view.
  for(let i=0;i<16;i++){
    const a=i*2.399,rad=range(.5,1.05);
    leaf(bouquet,V(Math.cos(a)*rad,range(-.5,.65),Math.sin(a)*rad*.7),V(Math.cos(a),range(.32,.8),Math.sin(a)),range(.8,1.27));
  }
  // Folded florist paper: separate curved sheets with staggered edges.
  for(let k=0;k<6;k++){
    const a=k*Math.PI/3+.12;
    const sheet=surface(18,20,(t,u)=>{
      const ang=a+u*.68+.10*t*Math.sin(u*3);
      const r=.20+.75*Math.pow(t,.77)+.24*t*Math.abs(u)+.05*Math.sin(u*9+t*2);
      const y=-2.48+t*1.75+t*t*.24*Math.cos(u*3+k);
      return V(Math.cos(ang)*r,y,Math.sin(ang)*r);
    });
    mesh(sheet,k%2?paperLight:paperMat,bouquet);
  }
  // A physical satin knot and sculpted ribbon loops/tails.
  const ribbon = new THREE.Group();ribbon.position.set(0,-1.98,.28);bouquet.add(ribbon);
  const knot=mesh(new THREE.SphereGeometry(.21,20,14),ribbonMat,ribbon);knot.scale.set(1.05,.7,.75);
  const wrap=mesh(new THREE.TorusGeometry(.32,.075,10,36),ribbonMat,ribbon);wrap.rotation.x=Math.PI/2;wrap.position.z=-.25;
  function band(points,width,twist,parent){
    const curve=new THREE.CatmullRomCurve3(points);
    return mesh(surface(30,8,(t,u)=>{
      const p=curve.getPoint(t),tangent=curve.getTangent(t);
      const side=V(-tangent.y,tangent.x,0).normalize();
      side.applyAxisAngle(tangent,twist*Math.sin(t*Math.PI));
      const w=width*(.78+.22*Math.sin(t*Math.PI));
      return p.addScaledVector(side,u*w*.5).add(V(0,0,.035*(1-u*u)*Math.sin(t*Math.PI)));
    }),ribbonMat,parent);
  }
  for(const s of [-1,1]){
    band([V(s*.05,0,0),V(s*.49,.18,.08),V(s*.87,.36,.13),V(s*.87,.04,.23),V(s*.52,-.12,.19),V(s*.08,0,.08)],.28,s*.75,ribbon);
    band([V(s*.08,-.06,.09),V(s*.24,-.30,.20),V(s*.5,-.55,.29),V(s*.59,-.98,.31)],.25,s*.95,ribbon);
  }
  // Batch materials into larger meshes to reduce WebGL draw calls on phones.
  // Only static geometry is batched; flower heads retain animated ring meshes.
  function mergeBatch(items,parent,material){
    const positions=[],normals=[],colors=[],indices=[];
    let offset=0,hasColors=false;
    for(const {object,matrix} of items){
      const geo=object.geometry, p=geo.attributes.position,n=geo.attributes.normal,c=geo.attributes.color;
      const nm=new THREE.Matrix3().getNormalMatrix(matrix),v=new THREE.Vector3(),normal=new THREE.Vector3();
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(matrix);positions.push(v.x,v.y,v.z);
        normal.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();normals.push(normal.x,normal.y,normal.z);
        if(c){colors.push(c.getX(i),c.getY(i),c.getZ(i));hasColors=true;}else colors.push(1,1,1);
      }
      if(geo.index)for(let i=0;i<geo.index.count;i++)indices.push(offset+geo.index.getX(i));
      else for(let i=0;i<p.count;i++)indices.push(offset+i);
      offset+=p.count;
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    if(hasColors)geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);geo.computeBoundingSphere();
    return mesh(geo,material,parent);
  }
  bouquet.updateMatrixWorld(true);
  const animatedMounts=new Set(flowers.map(f=>f.mount)), batches=new Map();
  function gather(object){
    if(animatedMounts.has(object))return;
    if(object.isMesh){
      if(!batches.has(object.material))batches.set(object.material,[]);
      batches.get(object.material).push({object,matrix:object.matrixWorld.clone()});
    }
    for(const child of object.children)gather(child);
  }
  gather(bouquet);
  for(const [material,items] of batches){
    if(items.length<2)continue;
    mergeBatch(items,bouquet,material);
    for(const {object} of items)object.removeFromParent();
  }
  for(const f of flowers){
    const rings=new Map();
    for(const {p,delay} of f.petals){
      p.updateMatrix();
      if(!rings.has(delay))rings.set(delay,[]);
      rings.get(delay).push({object:p,matrix:p.matrix.clone()});
    }
    f.petals=[];
    for(const [delay,items] of rings){
      const p=mergeBatch(items,f.head,petalMat);
      items.forEach(({object})=>object.removeFromParent());
      f.petals.push({p,delay});
    }
  }
  // Gold butterflies with individually flapping wings.
  const butterflyWing=new THREE.MeshPhysicalMaterial({color:0xffc35b,emissive:0xe3a13e,emissiveIntensity:.22,side:THREE.DoubleSide,roughness:.37,metalness:.42,clearcoat:.6});
  const butterflyBody=mat(0x9d642c,.42,{metalness:.4});
  const butterflies=[];
  function wingGeometry(){
    const sh=new THREE.Shape();
    sh.moveTo(0,0);sh.bezierCurveTo(.04,.28,.49,.56,.52,.27);sh.bezierCurveTo(.53,.08,.24,.035,.09,-.015);sh.bezierCurveTo(.35,-.14,.25,-.31,.11,-.22);sh.quadraticCurveTo(.015,-.14,0,0);
    return new THREE.ShapeGeometry(sh,16);
  }
  const wingGeo=wingGeometry();
  for(let i=0;i<4;i++){
    const root=new THREE.Group(); root.scale.setScalar(range(.48,.71));floaters.add(root);
    const body=mesh(new THREE.CapsuleGeometry(.027,.24,5,8),butterflyBody,root);
    const left=new THREE.Group(),right=new THREE.Group();root.add(left,right);
    const w1=mesh(wingGeo,butterflyWing,left),w2=mesh(wingGeo,butterflyWing,right);w2.scale.x=-1;
    butterflies.push({root,left,right,phase:i*1.7,radius:range(1.8,2.2),height:range(.3,2.1)});
  }
  // Subtle rose petals drift around the bouquet; gradient points suggest fairy lights.
  const falling=[];
  const driftGeo=rosePetal(.17,.085,.14,.015,1,false,0xf3a2b9);
  for(let i=0;i<15;i++){
    const m=mesh(driftGeo,petalMat,floaters);m.scale.setScalar(range(.65,1.4));
    falling.push({m,phase:range(0,8),x:range(-2.4,2.4),z:range(-1.3,1.4),speed:range(.13,.25)});
  }
  function glowTexture(){
    const cn=document.createElement('canvas');cn.width=cn.height=64;const ctx=cn.getContext('2d');
    const g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,247,205,1)');g.addColorStop(.2,'rgba(255,215,132,.8)');g.addColorStop(.5,'rgba(255,188,109,.18)');g.addColorStop(1,'rgba(255,150,80,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
    return new THREE.CanvasTexture(cn);
  }
  const dustCount=92, dustPositions=new Float32Array(dustCount*3), dustSeeds=[];
  for(let i=0;i<dustCount;i++)dustSeeds.push([range(1.15,2.8),range(-2.9,3.1),range(0,6.283),range(.06,.25)]);
  const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPositions,3));
  const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xffce94,size:.075,map:glowTexture(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.83}));scene.add(dust);
  let yaw=0, tilt=0, wantedYaw=0,wantedTilt=0,zoom=1,wantedZoom=1,distance=8;
  const clamp=THREE.MathUtils.clamp;
  function resize(){
    const w=sceneNode.clientWidth,h=sceneNode.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    // Fit height AND width, leaving space for the full bouquet on portrait phones.
    distance=Math.max(8.9,6.15/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*Math.min(camera.aspect,1)));
  }
  const observer=new ResizeObserver(resize);observer.observe(sceneNode);resize();
  const pointers=new Map();let lastPinch=0;
  sceneNode.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.pointerType==='mouse')return;
    sceneNode.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2){const [a,b]=pointers.values();lastPinch=Math.hypot(a.x-b.x,a.y-b.y);}
  });
  sceneNode.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    const old=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===1){wantedYaw+=(e.clientX-old.x)*.011;wantedTilt=clamp(wantedTilt+(e.clientY-old.y)*.005,-.36,.42);}
    else if(pointers.size===2){const [a,b]=pointers.values();const d=Math.hypot(a.x-b.x,a.y-b.y);if(lastPinch>0)wantedZoom=clamp(wantedZoom*d/lastPinch,.82,1.38);lastPinch=d;}
  });
  function pointerEnd(e){pointers.delete(e.pointerId);lastPinch=0;}
  sceneNode.addEventListener('pointerup',pointerEnd);sceneNode.addEventListener('pointercancel',pointerEnd);sceneNode.addEventListener('lostpointercapture',pointerEnd);
  sceneNode.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();wantedZoom=clamp(wantedZoom*Math.exp(-e.deltaY*.002),.82,1.38);},{passive:false});
  $('left').onclick=()=>wantedYaw-=Math.PI/4;
  $('right').onclick=()=>wantedYaw+=Math.PI/4;
  $('reset').onclick=()=>{wantedYaw=0;wantedTilt=0;wantedZoom=1;};
  let paused=reducedMotion,bloomStart=null,bloom=0,elapsed=0,previous=performance.now();
  function updateMotionButton(){
    $('motion').textContent=paused?'▶':'Ⅱ'; $('motion').setAttribute('aria-label',paused?'Play animation':'Pause animation');$('motion').title=paused?'Play animation':'Pause animation';$('motion').setAttribute('aria-pressed', String(paused));
  }
  $('motion').onclick=()=>{paused=!paused;updateMotionButton();};updateMotionButton();
  $('bloom').onclick=()=>{
    bloom=0;
    if(reducedMotion||paused){bloom=1;bloomStart=null;}
    else bloomStart=performance.now();
    $('bloom').querySelector('span').textContent='Bloom again';$('bloom-status').textContent='Every flower is a little wish for you. ♡';
  };
  ['bloom','left','right','reset','motion'].forEach(id=>$(id).disabled=false);
  $('bloom-status').textContent='A little magic, waiting just for you.';
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();showFallback('WebGL context lost');});
  renderer.domElement.addEventListener('webglcontextrestored',()=>location.reload());
  function animate(now){
    requestAnimationFrame(animate);
    const dt=Math.min((now-previous)/1000,.05);previous=now;
    if(!paused)elapsed+=dt;
    const t=elapsed;
    if(bloomStart!==null){bloom=clamp((now-bloomStart)/2450,0,1);if(bloom>=1)bloomStart=null;}
    yaw+=(wantedYaw-yaw)*(reducedMotion?1:.12);tilt+=(wantedTilt-tilt)*(reducedMotion?1:.10);zoom+=(wantedZoom-zoom)*(reducedMotion?1:.10);
    bouquet.rotation.y=yaw+(!paused&&pointers.size===0?.035*Math.sin(t*.45):0);
    bouquet.rotation.x=tilt;
    bouquet.position.y=paused?0:.035*Math.sin(t*.8);
    camera.position.set(0, distance*.19,distance/zoom);camera.lookAt(target);
    flowers.forEach((f,i)=>{
      const x=clamp((bloom-f.delay*.5)/(.7-f.delay*.22),0,1);
      const eased=x*x*(3-2*x);
      f.head.scale.set(.66+.34*eased,.88+.12*eased,.66+.34*eased);
      for(const {p,delay} of f.petals){const a=clamp((eased-delay)/(1-delay),0,1);p.scale.set(.84+.16*a,.97+.03*a,.84+.16*a);}
      f.mount.rotation.x=f.base.x+(paused?0:.023*Math.sin(t*1.03+i*.72));
      f.mount.rotation.z=f.base.z+(paused?0:.018*Math.cos(t*.83+i*.9));
    });
    butterflies.forEach(({root,left,right,phase,radius,height})=>{
      const a=phase+t*.34;root.position.set(Math.cos(a)*radius,height+.23*Math.sin(t*1.2+phase),Math.sin(a)*radius*.64);
      root.rotation.set(.2,Math.cos(a)*.8,.22*Math.sin(a));const flap=paused?.44:.95*Math.sin(t*13+phase);
      left.rotation.y=flap;right.rotation.y=-flap;
    });
    falling.forEach(({m,phase,x,z,speed})=>{
      m.position.set(x+.24*Math.sin(t*.7+phase),2.9-((phase+t*speed)%5.8),z+.19*Math.cos(t*.8+phase));
      m.rotation.set(phase+t*.34,phase+t*.48,phase+t*.21);
    });
    dustSeeds.forEach(([r,y,a,s],i)=>{
      const k=a+t*s;dustPositions[3*i]=Math.cos(k)*r;dustPositions[3*i+1]=y+.12*Math.sin(t*.6+a);dustPositions[3*i+2]=Math.sin(k)*r*.66;
    });dustGeo.attributes.position.needsUpdate=true;
    renderer.render(scene,camera);
  }
  requestAnimationFrame(animate);
}
