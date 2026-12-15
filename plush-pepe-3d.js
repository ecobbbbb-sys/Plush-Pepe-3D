import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('pp3dCanvas');
const stage = document.getElementById('ppPreview');
if (!canvas || !stage) throw new Error('Plush Pepe 3D canvas not found');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
camera.position.set(0, 0.18, 5.9);
const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

scene.add(new THREE.HemisphereLight(0xffffff, 0x52624b, 2.0));
const key = new THREE.DirectionalLight(0xffffff, 3.2); key.position.set(-3, 5, 6); scene.add(key);
const rim = new THREE.DirectionalLight(0xd5eaff, 2.0); rim.position.set(4, 2, -3); scene.add(rim);
const fill = new THREE.PointLight(0xffd5c8, 0.8, 12); fill.position.set(0, -2, 4); scene.add(fill);

// A subtle procedural fabric texture gives the handmade plush surface a soft, fibrous look.
function makeFabricTexture(){
  const c=document.createElement('canvas'); c.width=c.height=256;
  const ctx=c.getContext('2d'); ctx.fillStyle='#b9d88a'; ctx.fillRect(0,0,256,256);
  let seed=23; const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<11500;i++){
    const x=rnd()*256,y=rnd()*256,a=.025+rnd()*.12,r=.25+rnd()*1.1;
    ctx.fillStyle=`rgba(${rnd()>.5?255:24},${rnd()>.5?255:50},${rnd()>.5?255:22},${a})`;
    ctx.beginPath();ctx.ellipse(x,y,r*.45,r, rnd()*Math.PI,0,Math.PI*2);ctx.fill();
  }
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(1.5,1.5);return tex;
}
const fabric=makeFabricTexture();
const mat=(color,rough=.94)=>new THREE.MeshStandardMaterial({color,roughness:rough,map:fabric,bumpMap:fabric,bumpScale:.035});
const smooth=(color,rough=.45)=>new THREE.MeshStandardMaterial({color,roughness:rough});
const frog=new THREE.Group(); scene.add(frog);
const bodyGroup=new THREE.Group();frog.add(bodyGroup);
const green=mat('#77b94d');
const darkGreen=mat('#57923c');
const bellyMat=mat('#d7d4a0');
const eyeWhite=smooth('#fff9e8',.22), pupil=smooth('#171a16',.12), shine=smooth('#ffffff',.08);
const seamMat=smooth('#3f7d36',.85);
function ball(parent, name, scale, pos, material){
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,48,36),material);
  mesh.name=name;mesh.scale.set(...scale);mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
// Soft pear-shaped torso and oversized rounded head.
ball(bodyGroup,'plush-body',[.77,.88,.62],[0,-.55,0],green);
ball(bodyGroup,'plush-head',[1.08,.88,.72],[0,.48,.02],green);
ball(bodyGroup,'soft-belly',[.56,.55,.13],[0,-.61,.565],bellyMat);
// Cheeks and muzzle subtly round out the classic frog silhouette.
ball(bodyGroup,'left-cheek',[.36,.25,.24],[-.58,.08,.56],green);
ball(bodyGroup,'right-cheek',[.36,.25,.24],[.58,.08,.56],green);
// Bulging eyes, white eye fabric, pupils and tiny catchlights.
for(const side of [-1,1]){
  ball(bodyGroup,'eye-bump',[.38,.42,.34],[side*.48,1.05,.38],darkGreen);
  ball(bodyGroup,'eye-white',[.285,.32,.245],[side*.48,1.08,.625],eyeWhite);
  ball(bodyGroup,'eye-pupil',[.13,.19,.09],[side*.48+.035,1.065,.842],pupil);
  ball(bodyGroup,'eye-glint',[.047,.062,.025],[side*.48+.005,1.145,.92],shine);
  // Short rounded arms and feet, all soft forms rather than sharp mechanical shapes.
  const arm=ball(bodyGroup,'arm',[.23,.43,.24],[side*.79,-.42,.12],green);arm.rotation.z=side*-.42;
  const hand=ball(bodyGroup,'hand',[.24,.19,.23],[side*.91,-.76,.29],green);hand.rotation.z=side*-.18;
  const leg=ball(bodyGroup,'foot',[.39,.24,.34],[side*.49,-1.23,.18],darkGreen);leg.rotation.z=side*.16;
  for(let toe=0;toe<3;toe++) ball(bodyGroup,'toe',[.11,.12,.12],[side*.49+(toe-1)*.19,-1.31,.43],green);
}
// A small curved stitched smile on the front of the face.
const smileCurve=new THREE.CatmullRomCurve3([
 new THREE.Vector3(-.46,.03,.69),new THREE.Vector3(-.27,-.11,.77),new THREE.Vector3(0,-.15,.79),new THREE.Vector3(.27,-.11,.77),new THREE.Vector3(.46,.03,.69)
]);
bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(smileCurve,40,.018,8,false),smooth('#355b31',.9)));
// Tiny nostrils.
for(const x of [-.12,.12]) ball(bodyGroup,'nostril',[.025,.035,.018],[x,.19,.795],smooth('#47753a'));
// Little curved seam stitches across the lower belly.
for(let i=0;i<9;i++){
 const x=-.32+i*.08; const y=-.88+Math.abs(x)*.25;
 const stitch=new THREE.Mesh(new THREE.CapsuleGeometry(.008,.045,2,5),smooth('#9d9a69'));
 stitch.position.set(x,y,.685);stitch.rotation.z=-.22;bodyGroup.add(stitch);
}

// Plush Pepe #2673's selected symbol: a padded, sewn heart patch.
const symbolGroup=new THREE.Group();bodyGroup.add(symbolGroup);
function heartShape(){const s=new THREE.Shape();s.moveTo(0,-.18);s.bezierCurveTo(-.08,-.08,-.28,.03,-.25,.17);s.bezierCurveTo(-.22,.33,-.03,.31,0,.19);s.bezierCurveTo(.04,.31,.23,.33,.26,.17);s.bezierCurveTo(.29,.03,.08,-.08,0,-.18);return s;}
const heartGeo=new THREE.ExtrudeGeometry(heartShape(),{depth:.045,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.025,bevelThickness:.02});
const heart=new THREE.Mesh(heartGeo,new THREE.MeshStandardMaterial({color:'#e77ca7',roughness:.82}));heart.position.set(0,-.62,.685);heart.scale.set(.72,.72,.72);symbolGroup.add(heart);
// Dashed pale stitching around the heart patch.
const stitchMat=smooth('#ffe0eb',.85);
for(let i=0;i<18;i++){const a=i/18*Math.PI*2;const st=new THREE.Mesh(new THREE.BoxGeometry(.012,.035,.012),stitchMat);st.position.set(Math.cos(a)*.205,-.62+Math.sin(a)*.205,.742);st.rotation.z=-a;symbolGroup.add(st);}

// Tropical accent: a soft leaf tucked above the head. It is intentionally subtle.
const leafGroup=new THREE.Group();bodyGroup.add(leafGroup);
const leafShape=new THREE.Shape();leafShape.moveTo(0,0);leafShape.quadraticCurveTo(.42,.28,.36,.78);leafShape.quadraticCurveTo(-.06,.65,0,0);
const leaf=new THREE.Mesh(new THREE.ShapeGeometry(leafShape),new THREE.MeshStandardMaterial({color:'#3c9b57',side:THREE.DoubleSide,roughness:.8}));leaf.position.set(.03,1.18,.05);leaf.rotation.z=-.28;leafGroup.add(leaf);
const vein=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(.04,1.19,.065),new THREE.Vector3(.34,1.85,.065)),12,.012,6,false),smooth('#b4d77a'));leafGroup.add(vein);

// A soft oval shadow underneath the figure.
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.95,48),new THREE.MeshBasicMaterial({color:0x203020,transparent:true,opacity:.18}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.52;shadow.position.z=-.12;shadow.scale.set(1.25,.42,1);frog.add(shadow);

const modelPalette={
 'Tropical':'#77b94d','Emerald Plush':'#4caa76','Midas Pepe':'#c6a34a','Frozen':'#91c9df','Pink Galaxy':'#d783b6','Poison Dart':'#8cba42','Steel Frog':'#8b9ba0','Pumpkin':'#d68a43','Cold Heart':'#91b7c8','Red Menace':'#c85b59','Aqua Plush':'#64bcb5','Spectrum':'#a18ac9'
};
function recolorModel(name){const color=modelPalette[name]||'#77b94d';green.color.set(color);darkGreen.color.set(color).multiplyScalar(.73);leafGroup.visible=name==='Tropical'||name==='Aqua Plush';}
function changeSymbol(name){
  // The heart patch is the signature preview for #2673; other catalog choices use a simple sewn badge.
  if(name==='Patched Heart'){symbolGroup.visible=true;heart.material.color.set('#e77ca7');}
  else if(name==='Star'||name==='Gem'||name==='Crown'){
    symbolGroup.visible=true;heart.material.color.set(name==='Star'?'#f3d16a':name==='Gem'?'#67c6d9':'#e9c15c');
  } else {symbolGroup.visible=true;heart.material.color.set('#d98aa8');}
}
window.addEventListener('pp:traits',e=>{
 const d=e.detail||{};recolorModel(d.model||'Tropical');changeSymbol(d.symbol||'Patched Heart');
});

let targetRot=0, targetTilt=0, dragging=false, lastX=0,lastY=0, pointerId=null;
canvas.addEventListener('pointerdown',e=>{dragging=true;pointerId=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(pointerId);});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;targetRot+=(e.clientX-lastX)*.012;targetTilt+=(e.clientY-lastY)*.008;targetTilt=THREE.MathUtils.clamp(targetTilt,-.38,.38);lastX=e.clientX;lastY=e.clientY;});
function endDrag(){dragging=false;pointerId=null;}canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);canvas.addEventListener('lostpointercapture',endDrag);
canvas.addEventListener('wheel',e=>{e.preventDefault();camera.position.z=THREE.MathUtils.clamp(camera.position.z+e.deltaY*.004,4.8,7.2);},{passive:false});
function resize(){const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(stage);resize();
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();if(!dragging)targetRot+=.0022;frog.rotation.y=THREE.MathUtils.lerp(frog.rotation.y,targetRot,.08);frog.rotation.x=THREE.MathUtils.lerp(frog.rotation.x,targetTilt,.08);frog.position.y=Math.sin(t*1.6)*.045;renderer.render(scene,camera);}
recolorModel('Tropical');changeSymbol('Patched Heart');animate();
