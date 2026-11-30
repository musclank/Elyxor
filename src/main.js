import * as THREE from 'three';

const host = document.querySelector('#scene');
const shell = document.querySelector('#game-shell');
const toastEl = document.querySelector('#toast');
const xpFill = document.querySelector('#xp-fill');
const xpText = document.querySelector('#xp-text');
const levelEl = document.querySelector('#level');
const healthFill = document.querySelector('#health-fill');
const targetHpFill = document.querySelector('#target-hp-fill');
const targetHpText = document.querySelector('#target-hp-text');
const energyFill = document.querySelector('#energy-fill');
const posEl = document.querySelector('#position-readout');
const joy = document.querySelector('#joystick');
const joyKnob = document.querySelector('#joy-knob');
const cameraTouch = document.querySelector('#camera-touch');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03050e);
scene.fog = new THREE.FogExp2(0x070b1b, 0.0021);
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 1600);
camera.position.set(0, 7, 15);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
host.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0x9baaff, 0x090d20, 1.8);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xc4d6ff, 3.1);
keyLight.position.set(-14, 28, 12); scene.add(keyLight);
const violetLight = new THREE.PointLight(0x8a36ff, 95, 90, 2);
violetLight.position.set(10, 8, -14); scene.add(violetLight);
const cyanLight = new THREE.PointLight(0x28bfff, 70, 75, 2);
cyanLight.position.set(-18, 7, 6); scene.add(cyanLight);

const mat = (color, metalness=0.65, roughness=0.28, emissive=0x000000, intensity=0) => new THREE.MeshStandardMaterial({color, metalness, roughness, emissive, emissiveIntensity:intensity});
const armor = mat(0x252a3a, .88, .26);
const armorLight = mat(0x697184, .82, .24);
const armorDark = mat(0x0b1020, .78, .35);
const purple = mat(0x5b21b6, .75, .25, 0x6d28d9, 1.35);
const glow = new THREE.MeshStandardMaterial({color:0x9feaff, emissive:0x28bfff, emissiveIntensity:3, metalness:.25, roughness:.16});
const violetGlow = new THREE.MeshStandardMaterial({color:0xd8b4fe, emissive:0x9333ea, emissiveIntensity:3.2, metalness:.3, roughness:.2});
const floorMat = mat(0x101727, .78, .42);
const trimMat = mat(0x343d56, .82, .3, 0x111c3c, .3);

function addMesh(parent, geometry, material, position, rotation, scale) {
  const mesh = new THREE.Mesh(geometry, material);
  if (position) mesh.position.set(...position);
  if (rotation) mesh.rotation.set(...rotation);
  if (scale) mesh.scale.set(...scale);
  parent.add(mesh);
  return mesh;
}
function box(parent, size, material, position, rotation) {
  return addMesh(parent, new THREE.BoxGeometry(...size), material, position, rotation);
}
function cylinder(parent, r1, r2, h, material, position, rotation, segments=12) {
  return addMesh(parent, new THREE.CylinderGeometry(r1,r2,h,segments), material, position, rotation);
}
function sphere(parent, radius, material, position, scale) {
  return addMesh(parent, new THREE.SphereGeometry(radius, 16, 12), material, position, null, scale);
}
function torus(parent, radius, tube, material, position, rotation) {
  return addMesh(parent, new THREE.TorusGeometry(radius,tube,8,48), material, position, rotation);
}

// Star field: a deep, layered space panorama.
const starCount = 3400;
const starPositions = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
for (let i=0;i<starCount;i++) {
  const radius = 260 + Math.random()*500;
  const theta = Math.random()*Math.PI*2;
  const phi = Math.acos(2*Math.random()-1);
  starPositions[i*3] = radius*Math.sin(phi)*Math.cos(theta);
  starPositions[i*3+1] = radius*Math.cos(phi);
  starPositions[i*3+2] = radius*Math.sin(phi)*Math.sin(theta);
  const c = new THREE.Color().setHSL(.58 + Math.random()*.22, .35 + Math.random()*.5, .62 + Math.random()*.38);
  starColors[i*3]=c.r; starColors[i*3+1]=c.g; starColors[i*3+2]=c.b;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position',new THREE.BufferAttribute(starPositions,3));
starGeo.setAttribute('color',new THREE.BufferAttribute(starColors,3));
const stars = new THREE.Points(starGeo,new THREE.PointsMaterial({size:1.35,vertexColors:true,transparent:true,opacity:.9,sizeAttenuation:true}));
scene.add(stars);

// Distant planetary body with procedural cloud bands and glowing atmosphere.
const planetGroup = new THREE.Group(); scene.add(planetGroup); planetGroup.position.set(-88,34,-230);
const planetCanvas = document.createElement('canvas'); planetCanvas.width=1024; planetCanvas.height=512;
const pctx=planetCanvas.getContext('2d');
const pg=pctx.createLinearGradient(0,0,1024,512);
pg.addColorStop(0,'#17245d');pg.addColorStop(.25,'#3a58a5');pg.addColorStop(.5,'#9a8bd4');pg.addColorStop(.68,'#344a91');pg.addColorStop(1,'#101735');
pctx.fillStyle=pg;pctx.fillRect(0,0,1024,512);
for(let i=0;i<85;i++){pctx.globalAlpha=.06+Math.random()*.18;pctx.fillStyle=Math.random()>.5?'#d6d9ff':'#07122f';pctx.fillRect(0,Math.random()*512,1024,2+Math.random()*12);}
pctx.globalAlpha=1;
const planetTex=new THREE.CanvasTexture(planetCanvas);planetTex.colorSpace=THREE.SRGBColorSpace;
const planet=addMesh(planetGroup,new THREE.SphereGeometry(67,64,48),new THREE.MeshStandardMaterial({map:planetTex,roughness:1,metalness:0}),[0,0,0]);
const atmosphere=addMesh(planetGroup,new THREE.SphereGeometry(69.2,64,48),new THREE.MeshBasicMaterial({color:0x617fff,transparent:true,opacity:.14,side:THREE.BackSide}));
const planetRim=torus(planetGroup,70,.8,new THREE.MeshBasicMaterial({color:0x6a9fff,transparent:true,opacity:.38}),[0,0,0],[.12,.2,.05]);
planetRim.scale.set(1,.45,1);

// Nebula clouds: translucent colored planes in distant layers.
for(let i=0;i<20;i++){
  const cloudMat=new THREE.MeshBasicMaterial({color:i%3===0?0x813bdb:i%3===1?0x245cb5:0x4c2d91,transparent:true,opacity:.035+Math.random()*.035,depthWrite:false,side:THREE.DoubleSide});
  const cloud=addMesh(scene,new THREE.PlaneGeometry(100+Math.random()*130,35+Math.random()*65),cloudMat,[Math.random()*340-170,Math.random()*100-30,-170-Math.random()*240],[Math.random()*.5,Math.random()*1.3,Math.random()*.5]);
}

// Orbital station and distant ring structure.
const station=new THREE.Group();scene.add(station);station.position.set(105,28,-125);station.rotation.z=.32;
cylinder(station,8,11,44,armorDark,[0,0,0],[Math.PI/2,0,0],32);
torus(station,26,2.2,armorLight,[0,0,0],[Math.PI/2,0,0]);
torus(station,28.4,.55,violetGlow,[0,0,0],[Math.PI/2,0,0]);
torus(station,18,.9,trimMat,[0,0,0],[Math.PI/2,0,0]);
for(let i=0;i<8;i++){const a=i*Math.PI/4;box(station,[3,3,20],armor,[Math.cos(a)*21,0,Math.sin(a)*21],[0,-a,0]);}
for(let i=0;i<12;i++){const a=i*Math.PI/6;sphere(station,1.2,glow,[Math.cos(a)*26,0,Math.sin(a)*26]);}

// Asteroids with irregular low-poly silhouettes.
const asteroidMat=mat(0x34394b,.45,.85);
for(let i=0;i<58;i++){
  const geo=new THREE.IcosahedronGeometry(1,1);
  const p=geo.attributes.position;
  for(let j=0;j<p.count;j++){const n=.72+Math.random()*.55;p.setXYZ(j,p.getX(j)*n,p.getY(j)*n,p.getZ(j)*n);}
  geo.computeVertexNormals();
  const rock=new THREE.Mesh(geo,asteroidMat);
  const angle=Math.random()*Math.PI*2,dist=45+Math.random()*190;
  rock.position.set(Math.cos(angle)*dist,Math.random()*75-24,-55-Math.random()*190);
  const s=1.5+Math.random()*8;rock.scale.set(s,s*(.5+Math.random()),s*(.6+Math.random()));
  rock.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);scene.add(rock);
}

// Playable orbital platform.
const platform=new THREE.Group();scene.add(platform);
box(platform,[100,2,100],floorMat,[0,-1,0]);
box(platform,[104,1,104],armorDark,[0,-2.2,0]);
box(platform,[92,.16,92],trimMat,[0,.08,0]);
const floorGrid=new THREE.GridHelper(92,46,0x5c4a9a,0x25314e);floorGrid.position.y=.18;floorGrid.material.transparent=true;floorGrid.material.opacity=.38;platform.add(floorGrid);
for(let i=-4;i<=4;i++){
  box(platform,[.16,.04,92],i%2===0?purple:trimMat,[i*10,.2,0]);
  box(platform,[92,.04,.16],i%2===0?trimMat:purple,[0,.2,i*10]);
}
for(const edge of [-1,1]){
  for(let i=-4;i<=4;i++){
    const pillar=new THREE.Group();platform.add(pillar);pillar.position.set(edge*48,0,i*11);
    box(pillar,[2,7,2],armorDark,[0,2,0]);box(pillar,[2.3,.4,2.3],trimMat,[0,5.7,0]);sphere(pillar,.6,glow,[0,6,0]);
    box(pillar,[3,.2,3],purple,[0,-.1,0]);
  }
}
for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  const beacon=new THREE.Group();platform.add(beacon);beacon.position.set(Math.cos(a)*42,.3,Math.sin(a)*42);
  cylinder(beacon,.65,.95,3,armorLight,[0,1.5,0]);sphere(beacon,.45,glow,[0,3.2,0]);
}
const landingPad=torus(platform,7,.18,violetGlow,[0,.28,0],[Math.PI/2,0,0]);

// Mech built from linked mechanical parts and articulated limbs.
const mech=new THREE.Group();scene.add(mech);mech.position.set(0,0,6);
const bodyRoot=new THREE.Group();mech.add(bodyRoot);
const torso=new THREE.Group();bodyRoot.add(torso);
box(torso,[2.15,2.6,1.2],armor,[0,3.7,0]);
box(torso,[2.35,.38,1.35],armorLight,[0,4.75,0]);
box(torso,[1.7,.28,1.28],armorDark,[0,2.55,0]);
box(torso,[1.4,1.15,.18],armorDark,[0,3.72,.66]);
box(torso,[1.08,.42,.12],purple,[0,4.05,.79]);
for(const x of [-.66,.66]){box(torso,[.22,.8,.16],armorLight,[x,3.7,.78]);box(torso,[.13,.5,.08],violetGlow,[x,3.68,.88]);}
const chestCore=sphere(torso,.35,glow,[0,3.55,.82],[1,.8,.45]);
const neck=cylinder(torso,.35,.4,.55,armorDark,[0,5.1,0]);
const head=new THREE.Group();torso.add(head);head.position.set(0,5.55,.04);
box(head,[1.2,1.05,1.05],armor,[0,0,0]);
box(head,[1.35,.22,1.1],armorLight,[0,.43,0]);
box(head,[.92,.22,.12],armorDark,[0,-.08,.56]);
box(head,[.76,.12,.08],glow,[0,-.08,.64]);
for(const x of [-.48,.48]){box(head,[.2,.4,.45],purple,[x,-.03,0]);box(head,[.14,.2,.1],violetGlow,[x,-.02,.26]);}
for(const x of [-.45,.45]){const horn=cylinder(head,.03,.18,.7,armorLight,[x,.72,-.05],[0,0,x>0?-.28:.28],8);}

const hips=new THREE.Group();bodyRoot.add(hips);hips.position.set(0,2.35,0);
box(hips,[1.7,.8,1.15],armorDark,[0,0,0]);
box(hips,[2,.28,1.2],armorLight,[0,.35,0]);
const legs=[];
for(const side of [-1,1]){
  const leg=new THREE.Group();hips.add(leg);leg.position.set(side*.62,-.35,0);
  box(leg,[.82,1.35,.9],armor,[0,-.72,0]);
  box(leg,[.94,.3,1],armorLight,[0,-.2,.03]);
  cylinder(leg,.22,.3,.38,armorDark,[0,-1.45,0],[0,0,Math.PI/2]);
  const shin=new THREE.Group();leg.add(shin);shin.position.set(0,-1.55,0);
  box(shin,[.7,1.25,.78],armorDark,[0,-.6,0]);
  box(shin,[.82,.28,.86],purple,[0,-.3,.12]);
  box(shin,[.12,.75,.1],violetGlow,[0,-.65,.42]);
  const ankle=cylinder(shin,.22,.24,.35,armorLight,[0,-1.28,0],[0,0,Math.PI/2]);
  const foot=new THREE.Group();shin.add(foot);foot.position.set(0,-1.35,.28);
  box(foot,[1.05,.42,1.45],armor,[0,-.08,.18]);
  box(foot,[1.12,.18,.8],armorLight,[0,-.12,.58]);
  box(foot,[.55,.08,.3],violetGlow,[0,-.3,.58]);
  legs.push({leg,shin,foot,side});
}

const arms=[];
for(const side of [-1,1]){
  const shoulder=new THREE.Group();torso.add(shoulder);shoulder.position.set(side*1.25,4.45,0);
  sphere(shoulder,.55,armorLight,[0,0,0],[1,.95,1]);
  box(shoulder,[.95,1.35,1],armor,[side*.1,-.72,0],[0,0,side*-.16]);
  box(shoulder,[1.05,.34,1.05],purple,[side*.1,-.3,.05]);
  box(shoulder,[.15,.8,.15],violetGlow,[side*.1,-.75,.53]);
  const elbow=new THREE.Group();shoulder.add(elbow);elbow.position.set(0,-1.35,.02);
  cylinder(elbow,.32,.32,.45,armorLight,[0,0,0],[0,0,Math.PI/2]);
  box(elbow,[.72,1.1,.78],armorDark,[0,-.6,0]);
  box(elbow,[.78,.3,.85],armorLight,[0,-.28,.05]);
  const wrist=new THREE.Group();elbow.add(wrist);wrist.position.set(0,-1.15,.05);
  cylinder(wrist,.22,.25,.35,armorDark,[0,0,0],[0,0,Math.PI/2]);
  box(wrist,[.65,.5,.72],armor,[0,-.35,.05]);
  for(const f of [-.2,.2])box(wrist,[.16,.35,.22],armorLight,[f,-.67,.25]);
  if(side===1){
    // Forearm-mounted energy blade emitter.
    box(elbow,[.22,.65,.22],purple,[.38,-.6,.38]);
    const blade=addMesh(elbow,new THREE.ConeGeometry(.13,2.8,8),violetGlow,[.38,-1.95,.38],[Math.PI,0,0]);
    blade.visible=false;mech.userData.blade=blade;
  }
  arms.push({shoulder,elbow,wrist,side});
}
// Shoulder fins and backpack thrusters.
for(const side of [-1,1]){
  box(torso,[.42,1.35,.48],armorLight,[side*1.45,4.65,-.15],[0,0,side*-.28]);
  box(torso,[.24,.85,.3],purple,[side*1.45,4.55,.12]);
}
const backpack=new THREE.Group();torso.add(backpack);backpack.position.set(0,3.85,-.88);
box(backpack,[1.55,1.8,.8],armorDark,[0,0,0]);
for(const side of [-1,1]){
  box(backpack,[.55,1.5,.65],[armorLight][0],[side*.55,0,-.2],[0,0,side*.16]);
  cylinder(backpack,.28,.38,.9,armorDark,[side*.52,-.85,-.2]);
  cylinder(backpack,.2,.26,.12,glow,[side*.52,-1.32,-.2]);
}

// Objective beacon in the arena, used by Interact.
const beaconGroup=new THREE.Group();scene.add(beaconGroup);beaconGroup.position.set(18,0,-17);
cylinder(beaconGroup,1.6,2,1.4,armorDark,[0,.7,0]);
cylinder(beaconGroup,1.1,1.1,2.8,armorLight,[0,2.5,0]);
torus(beaconGroup,1.45,.12,violetGlow,[0,2.5,0],[Math.PI/2,0,0]);
sphere(beaconGroup,.65,glow,[0,4.05,0]);
const beaconBeam=addMesh(beaconGroup,new THREE.CylinderGeometry(.08,.7,7,16,1,true),new THREE.MeshBasicMaterial({color:0x8b5cf6,transparent:true,opacity:.12,side:THREE.DoubleSide}),[0,6.8,0]);

// Energy pulse rings, dash trails and target lock visuals.
const pulseMat=new THREE.MeshBasicMaterial({color:0xb794ff,transparent:true,opacity:.8,side:THREE.DoubleSide});
const pulseRing=torus(scene,1,.12,pulseMat,[0,.4,0],[Math.PI/2,0,0]);pulseRing.visible=false;
const attackBeam=addMesh(scene,new THREE.CylinderGeometry(.12,.45,1,12,1,true),new THREE.MeshBasicMaterial({color:0x8eeeff,transparent:true,opacity:.85,emissive:0x39aaff,emissiveIntensity:2,side:THREE.DoubleSide}),[0,2,0]);attackBeam.visible=false;
const targetGroup=new THREE.Group();scene.add(targetGroup);targetGroup.position.set(-15,0,-12);
cylinder(targetGroup,.7,.9,1.2,armorDark,[0,.6,0]);box(targetGroup,[1.6,1.2,1.2],armorLight,[0,1.7,0]);sphere(targetGroup,.4,violetGlow,[0,2.6,.1]);const targetRing=torus(targetGroup,1.7,.1,violetGlow,[0,.15,0],[Math.PI/2,0,0]);
const lockReticle=torus(scene,1.6,.08,glow,[0,3,0],[Math.PI/2,0,0]);lockReticle.visible=false;

// Collectible energy shards.
const pickups=[];
for(let i=0;i<14;i++){
  const g=new THREE.Group();scene.add(g);
  const shard=addMesh(g,new THREE.OctahedronGeometry(.65,0),violetGlow,[0,0,0],[0,0,0],[.8,1.35,.8]);
  torus(g,.9,.035,glow,[0,0,0],[Math.PI/2,0,0]);
  g.position.set((Math.random()-.5)*72,.9,(Math.random()-.5)*72);
  if(g.position.length()<12)g.position.x+=18;
  pickups.push({group:g,active:true});
}

// Movement and camera state.
const keys=new Set();
let joyPointer=null,joyVector=new THREE.Vector2(),cameraPointer=null,lastPointerX=0,lastPointerY=0;
let cameraYaw=0,cameraPitch=.22,cameraDistance=13;
let xp=0,level=1,crystals=0,credits=0,energy=100,health=100;
let locked=false,dashTimer=0,attackTimer=0,skillTimer=0,pulseTimer=0,toastTimer=0,interactCooldown=0;
let targetHP=100,targetRespawnTimer=0,targetAlive=true;
const clock=new THREE.Clock();
const moveVec=new THREE.Vector3(),forward=new THREE.Vector3(),right=new THREE.Vector3();
const cameraTarget=new THREE.Vector3(),desiredCamera=new THREE.Vector3();
const tempVec=new THREE.Vector3();
let walkPhase=0;
const isTouch=matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

function showToast(text){
  toastEl.textContent=text;toastEl.classList.add('show');toastTimer=1.8;
}
function updateXP(amount){
  xp+=amount;
  while(xp>=100){xp-=100;level++;crystals+=3;credits+=25;showToast('MECH LEVEL UP · LV '+String(level).padStart(2,'0'));}
  xpFill.style.width=xp+'%';xpText.textContent=xp+' / 100 XP';levelEl.textContent=String(level).padStart(2,'0');
  document.querySelector('#crystal-count').textContent=crystals;
  document.querySelector('#coin-count').textContent=credits;
}
function setEnergy(v){energy=THREE.MathUtils.clamp(v,0,100);energyFill.style.width=energy+'%';}
function doDash(){
  if(energy<18){showToast('ENERGY INSUFFICIENT');return;}
  setEnergy(energy-18);dashTimer=.42;showToast('THRUSTER BURST');
}
function doSkill(){
  if(energy<30){showToast('ENERGY INSUFFICIENT');return;}
  setEnergy(energy-30);skillTimer=.8;pulseTimer=1.05;pulseRing.visible=true;pulseRing.position.set(mech.position.x,.45,mech.position.z);pulseRing.scale.set(.2,.2,.2);\n  if(targetAlive&&mech.position.distanceTo(targetGroup.position)<=14)damageTarget(52);else showToast('VOID PULSE · NO HOSTILE IN RANGE');
}
function updateTargetHud(){
  targetHpFill.style.width=targetHP+'%';
  targetHpText.textContent=Math.ceil(targetHP)+'%';
}
function damageTarget(amount){
  if(!targetAlive)return;
  targetHP=Math.max(0,targetHP-amount);
  updateTargetHud();
  if(targetHP<=0){
    targetAlive=false;targetGroup.visible=false;targetRespawnTimer=6;
    locked=false;lockReticle.visible=false;
    credits+=20;document.querySelector('#coin-count').textContent=credits;
    updateXP(40);showToast('TARGET DESTROYED · +40 XP');
  }else{
    showToast('TARGET HIT · '+Math.ceil(targetHP)+'% HP');
  }
}
function doAttack(){
  attackTimer=.28;mech.userData.blade.visible=true;
  if(targetAlive&&mech.position.distanceTo(targetGroup.position)<=10){
    const start=mech.position.clone().add(new THREE.Vector3(0,3.1,0));
    const end=targetGroup.position.clone().add(new THREE.Vector3(0,2,0));
    const beamDir=end.clone().sub(start);
    attackBeam.position.copy(start).addScaledVector(beamDir,.5);
    attackBeam.scale.set(1,beamDir.length(),1);
    attackBeam.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),beamDir.normalize());
    attackBeam.visible=true;damageTarget(28);
  }else showToast('ENERGY STRIKE · OUT OF RANGE');
}
function doInteract(){
  const d=mech.position.distanceTo(beaconGroup.position);
  if(d<7){if(interactCooldown<=0){credits+=10;document.querySelector('#coin-count').textContent=credits;interactCooldown=2;showToast('ORBITAL BEACON · +10 CREDITS');}}
  else showToast('MOVE CLOSER TO THE BEACON');
}
function toggleLock(){
  locked=!locked;lockReticle.visible=locked;
  showToast(locked?'TARGET LOCKED':'TARGET LOCK RELEASED');
}
function action(name){
  if(name==='dash')doDash();
  else if(name==='skill')doSkill();
  else if(name==='attack')doAttack();
  else if(name==='interact')doInteract();
  else if(name==='lock')toggleLock();
  else if(name==='crystal'){crystals+=1;document.querySelector('#crystal-count').textContent=crystals;showToast('+1 CRYSTAL');}
  else if(name==='coin'){credits+=10;document.querySelector('#coin-count').textContent=credits;showToast('+10 CREDITS');}
}
document.querySelectorAll('[data-action]').forEach(btn=>{
  btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.classList.add('active');action(btn.dataset.action);});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,()=>btn.classList.remove('active')));
});

function openMenu(){document.querySelector('#menu-overlay').classList.add('open');document.querySelector('#menu-overlay').setAttribute('aria-hidden','false');}
function closeMenu(){document.querySelector('#menu-overlay').classList.remove('open');document.querySelector('#menu-overlay').setAttribute('aria-hidden','true');}
document.querySelector('#menu-toggle').addEventListener('click',openMenu);
document.querySelector('#menu-close').addEventListener('click',closeMenu);
document.querySelector('#resume-button').addEventListener('click',closeMenu);
document.addEventListener('keydown',e=>{
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
  keys.add(e.key.toLowerCase());
  if(e.key==='Escape')document.querySelector('#menu-overlay').classList.contains('open')?closeMenu():openMenu();
  if(e.key===' '&&!e.repeat)doDash();
  if(e.key.toLowerCase()==='q')doSkill();
  if(e.key.toLowerCase()==='e')doAttack();
  if(e.key.toLowerCase()==='f')doInteract();
});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));

joy.addEventListener('pointerdown',e=>{
  e.preventDefault();joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);updateJoy(e);
});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)updateJoy(e);});
function endJoy(e){if(e.pointerId!==joyPointer)return;joyPointer=null;joyVector.set(0,0);joyKnob.style.transform='translate(-50%,-50%)';}
joy.addEventListener('pointerup',endJoy);joy.addEventListener('pointercancel',endJoy);
function updateJoy(e){
  const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  const max=r.width*.34,dx=e.clientX-cx,dy=e.clientY-cy,len=Math.hypot(dx,dy),scale=len>max?max/len:1;
  joyVector.set(dx/max,dy/max).clampLength(0,1);
  joyKnob.style.transform='translate(calc(-50% + '+(dx*scale)+'px),calc(-50% + '+(dy*scale)+'px))';
}
cameraTouch.addEventListener('pointerdown',e=>{cameraPointer=e.pointerId;lastPointerX=e.clientX;lastPointerY=e.clientY;cameraTouch.setPointerCapture(e.pointerId);});
cameraTouch.addEventListener('pointermove',e=>{
  if(e.pointerId!==cameraPointer)return;
  const dx=e.clientX-lastPointerX,dy=e.clientY-lastPointerY;lastPointerX=e.clientX;lastPointerY=e.clientY;
  cameraYaw-=dx*.004;cameraPitch=THREE.MathUtils.clamp(cameraPitch+dy*.003,-.1,.72);
});
function endCamera(e){if(e.pointerId===cameraPointer)cameraPointer=null;}
cameraTouch.addEventListener('pointerup',endCamera);cameraTouch.addEventListener('pointercancel',endCamera);
renderer.domElement.addEventListener('wheel',e=>{cameraDistance=THREE.MathUtils.clamp(cameraDistance+e.deltaY*.012,8,23);},{passive:true});

// Keep orientation relative to the camera's horizontal view.
function getInput(){
  let x=joyVector.x,z=joyVector.y;
  if(keys.has('a')||keys.has('arrowleft'))x-=1;
  if(keys.has('d')||keys.has('arrowright'))x+=1;
  if(keys.has('w')||keys.has('arrowup'))z-=1;
  if(keys.has('s')||keys.has('arrowdown'))z+=1;
  return new THREE.Vector2(x,z).clampLength(0,1);
}
function updateMech(dt){
  const input=getInput();
  const moving=input.lengthSq()>.025;
  const camForward=new THREE.Vector3(-Math.sin(cameraYaw),0,-Math.cos(cameraYaw));
  const camRight=new THREE.Vector3(Math.cos(cameraYaw),0,-Math.sin(cameraYaw));
  moveVec.copy(camRight).multiplyScalar(input.x).addScaledVector(camForward,-input.y);
  if(moveVec.lengthSq()>0)moveVec.normalize();
  const speed=dashTimer>0?23:9.5;
  if(moving){
    mech.position.addScaledVector(moveVec,speed*dt);
    const desiredYaw=Math.atan2(moveVec.x,moveVec.z);
    const angleDelta=THREE.MathUtils.euclideanModulo(desiredYaw-mech.rotation.y+Math.PI,Math.PI*2)-Math.PI;
    mech.rotation.y+=angleDelta*(1-Math.exp(-10*dt));
  }
  mech.position.x=THREE.MathUtils.clamp(mech.position.x,-43,43);
  mech.position.z=THREE.MathUtils.clamp(mech.position.z,-43,43);
  walkPhase+=dt*(moving?8:1.5);
  const gait=moving?Math.sin(walkPhase):0;
  legs.forEach(({leg,shin,foot,side})=>{
    leg.rotation.x=gait*.48;
    shin.rotation.x=Math.max(0,-gait*.5);
    foot.rotation.x=-shin.rotation.x*.5;
    leg.rotation.z=side*.025+(moving?Math.cos(walkPhase)*.025:0);
  });
  arms.forEach(({shoulder,elbow,wrist,side})=>{
    shoulder.rotation.x=moving?-gait*.32:Math.sin(walkPhase*.5)*.035;
    shoulder.rotation.z=side*.12+(moving?gait*.08:0);
    elbow.rotation.x=moving?Math.max(0,gait*.4):-.12;
    wrist.rotation.x=-.08;
  });
  torso.position.y=moving?Math.abs(gait)*.045:Math.sin(walkPhase)*.018;
  torso.rotation.z=moving?input.x*.06:0;
  bodyRoot.rotation.y=0;
  if(dashTimer>0){dashTimer-=dt;mech.position.addScaledVector(moveVec,dt*8);}
  if(attackTimer>0){attackTimer-=dt;if(attackTimer<=0){mech.userData.blade.visible=false;attackBeam.visible=false;}}\n  if(!targetAlive){targetRespawnTimer-=dt;if(targetRespawnTimer<=0){targetAlive=true;targetHP=100;targetGroup.visible=true;updateTargetHud();showToast('HOSTILE TARGET RESPAWNED');}}\n  if(targetAlive)targetGroup.rotation.y+=dt*.35;
  if(skillTimer>0)skillTimer-=dt;
  if(pulseTimer>0){pulseTimer-=dt;const p=1-pulseTimer/1.05;pulseRing.scale.setScalar(.2+p*18);pulseRing.material.opacity=Math.max(0,pulseTimer);if(pulseTimer<=0)pulseRing.visible=false;}
  setEnergy(energy+dt*(moving?2.2:6));
  interactCooldown=Math.max(0,interactCooldown-dt);
  if(locked&&targetAlive){
    const targetPos=targetGroup.position.clone();targetPos.y=3;
    lockReticle.position.lerp(targetPos,.12);lockReticle.rotation.z+=dt*.8;
    // Target lock smoothly turns the mech toward the hostile, like a MOBA lock-on.
    const lockDirection=targetGroup.position.clone().sub(mech.position);
    const lockYaw=Math.atan2(lockDirection.x,lockDirection.z);
    const lockDelta=THREE.MathUtils.euclideanModulo(lockYaw-mech.rotation.y+Math.PI,Math.PI*2)-Math.PI;
    mech.rotation.y+=lockDelta*(1-Math.exp(-7*dt));
  }
  beaconGroup.rotation.y+=dt*.25;
  beaconBeam.material.opacity=.08+Math.sin(clock.elapsedTime*2)*.035;
  pickups.forEach(p=>{
    if(!p.active)return;
    p.group.rotation.y+=dt*.9;p.group.position.y=.9+Math.sin(clock.elapsedTime*2+p.group.position.x)*.22;
    if(mech.position.distanceTo(p.group.position)<2.2){
      p.active=false;p.group.visible=false;updateXP(15);crystals++;document.querySelector('#crystal-count').textContent=crystals;showToast('VOID SHARD COLLECTED · +15 XP');
    }
  });
  posEl.textContent='X '+String(Math.round(mech.position.x+50)).padStart(3,'0')+' · Z '+String(Math.round(mech.position.z+50)).padStart(3,'0');
  healthFill.style.width=health+'%';
}

function updateCamera(dt){
  const target=mech.position.clone().add(new THREE.Vector3(0,3.8,0));
  const horizontal=Math.cos(cameraPitch)*cameraDistance;
  desiredCamera.set(target.x+Math.sin(cameraYaw)*horizontal,target.y+Math.sin(cameraPitch)*cameraDistance+2,target.z+Math.cos(cameraYaw)*horizontal);
  camera.position.lerp(desiredCamera,1-Math.exp(-4.8*dt));
  cameraTarget.copy(target);camera.lookAt(cameraTarget);
  // Keep the planet and orbital structures in the view as the camera moves.
  stars.rotation.y+=dt*.0015;
}
function resize(){
  const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
}
addEventListener('resize',resize);
addEventListener('orientationchange',()=>setTimeout(resize,120));

function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  updateMech(dt);updateCamera(dt);
  renderer.render(scene,camera);
}
cameraYaw=0;cameraPitch=.22;cameraDistance=isTouch?15:13;
updateTargetHud();
mech.rotation.y=Math.PI;
updateCamera(1/60);animate();
setTimeout(()=>document.querySelector('#loading-screen').classList.add('done'),850);
if(isTouch){document.querySelector('#controls-hint').style.display='none';}
else{joy.style.opacity='.75';document.querySelector('.action-cluster').style.opacity='.92';}
showToast('MECH SYSTEM READY');
