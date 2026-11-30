import * as THREE from 'three';

const host = document.querySelector('#scene');
const shell = document.querySelector('#game-shell');
const toastEl = document.querySelector('#toast');
const taskFill = document.querySelector('#task-fill');
const taskCount = document.querySelector('#task-count');
const taskDescription = document.querySelector('#task-description');

const healthFill = document.querySelector('#health-fill');
const energyFill = document.querySelector('#energy-fill');
const posEl = document.querySelector('#position-readout');
const joy = document.querySelector('#joystick');
const joyKnob = document.querySelector('#joy-knob');
const cameraTouch = document.querySelector('#camera-touch');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b20);
scene.fog = new THREE.Fog(0x11152c, 105, 310);
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 1600);
camera.position.set(0, 7, 15);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(Math.max(320,Math.floor(innerWidth*.68)),Math.max(240,Math.floor(innerHeight*.68)),false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
host.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0x9aa9ff, 0x2b213f, 2.15);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xffd9a0, 2.6);
keyLight.position.set(-14, 28, 12); scene.add(keyLight);
const violetLight = new THREE.PointLight(0x8b5cf6, 65, 100, 2);
violetLight.position.set(10, 8, -14); scene.add(violetLight);
const cyanLight = new THREE.PointLight(0x38caff, 55, 100, 2);
cyanLight.position.set(-18, 7, 6); scene.add(cyanLight);

const mat = (color, metalness=0.35, roughness=0.82, emissive=0x000000, intensity=0) => new THREE.MeshStandardMaterial({color, metalness, roughness, emissive, emissiveIntensity:intensity, flatShading:true});
const armor = mat(0x39405f, .25, .9);
const armorLight = mat(0x8c9ac2, .2, .85);
const armorDark = mat(0x202943, .25, .95);
const purple = mat(0x6c3caa, .2, .9, 0x5b2c9e, .75);
const glow = new THREE.MeshStandardMaterial({color:0x9feaff, emissive:0x28bfff, emissiveIntensity:3, metalness:.25, roughness:.16});
const violetGlow = new THREE.MeshStandardMaterial({color:0xd8b4fe, emissive:0x9333ea, emissiveIntensity:3.2, metalness:.3, roughness:.2});
const floorMat = mat(0x34304c, .1, 1);
const trimMat = mat(0x4a426d, .15, .95, 0x30245b, .3);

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
const starCount = 1100;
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
const planetGroup = new THREE.Group(); scene.add(planetGroup); planetGroup.position.set(-34,34,-230);
const planetCanvas = document.createElement('canvas'); planetCanvas.width=1024; planetCanvas.height=512;
const pctx=planetCanvas.getContext('2d');
const pg=pctx.createLinearGradient(0,0,1024,512);
pg.addColorStop(0,'#17245d');pg.addColorStop(.25,'#3a58a5');pg.addColorStop(.5,'#9a8bd4');pg.addColorStop(.68,'#344a91');pg.addColorStop(1,'#101735');
pctx.fillStyle=pg;pctx.fillRect(0,0,1024,512);
for(let i=0;i<85;i++){pctx.globalAlpha=.06+Math.random()*.18;pctx.fillStyle=Math.random()>.5?'#d6d9ff':'#07122f';pctx.fillRect(0,Math.random()*512,1024,2+Math.random()*12);}
pctx.globalAlpha=1;
const planetTex=new THREE.CanvasTexture(planetCanvas);planetTex.colorSpace=THREE.SRGBColorSpace;
const planet=addMesh(planetGroup,new THREE.SphereGeometry(67,18,12),new THREE.MeshStandardMaterial({map:planetTex,roughness:1,metalness:0}),[0,0,0]);
const atmosphere=addMesh(planetGroup,new THREE.SphereGeometry(69.2,18,12),new THREE.MeshBasicMaterial({color:0x617fff,transparent:true,opacity:.14,side:THREE.BackSide}));
const planetRim=torus(planetGroup,70,.8,new THREE.MeshBasicMaterial({color:0x6a9fff,transparent:true,opacity:.38}),[0,0,0],[.12,.2,.05]);
planetRim.scale.set(1,.45,1);

// Nebula clouds: translucent colored planes in distant layers.
for(let i=0;i<20;i++){
  const cloudMat=new THREE.MeshBasicMaterial({color:i%3===0?0x813bdb:i%3===1?0x245cb5:0x4c2d91,transparent:true,opacity:.035+Math.random()*.035,depthWrite:false,side:THREE.DoubleSide});
  const cloud=addMesh(scene,new THREE.PlaneGeometry(100+Math.random()*130,35+Math.random()*65),cloudMat,[Math.random()*340-170,Math.random()*100-30,-170-Math.random()*240],[Math.random()*.5,Math.random()*1.3,Math.random()*.5]);
}

// Orbital station and distant ring structure.
const station=new THREE.Group();scene.add(station);station.position.set(38,24,-145);station.rotation.z=.32;
cylinder(station,8,11,44,armorDark,[0,0,0],[Math.PI/2,0,0],32);
torus(station,26,2.2,armorLight,[0,0,0],[Math.PI/2,0,0]);
torus(station,28.4,.55,violetGlow,[0,0,0],[Math.PI/2,0,0]);
torus(station,18,.9,trimMat,[0,0,0],[Math.PI/2,0,0]);
for(let i=0;i<8;i++){const a=i*Math.PI/4;box(station,[3,3,20],armor,[Math.cos(a)*21,0,Math.sin(a)*21],[0,-a,0]);}
for(let i=0;i<12;i++){const a=i*Math.PI/6;sphere(station,1.2,glow,[Math.cos(a)*26,0,Math.sin(a)*26]);}

// Asteroid field: a set of reachable flight destinations plus distant scenery.
const asteroidMat=mat(0x56677e,.48,.78);
const asteroidRocks=[];
const asteroidRoute=[];
const asteroidMarkers=[];
const routeCoords=[
  [0,7,-18], [24,8,-28], [32,10,-8], [26,8,18],
  [8,11,28], [-18,8,26], [-32,9,8], [-28,7,-18],
  [-12,10,-30], [10,12,-8], [20,9,12], [-4,11,20]
];
const routeMarkerMat=new THREE.MeshBasicMaterial({color:0x57f7d2,transparent:true,opacity:.82});
for(let i=0;i<58;i++){
  const geo=new THREE.IcosahedronGeometry(1,0);
  const p=geo.attributes.position;
  for(let j=0;j<p.count;j++){const n=.72+Math.random()*.55;p.setXYZ(j,p.getX(j)*n,p.getY(j)*n,p.getZ(j)*n);}
  geo.computeVertexNormals();
  const rock=new THREE.Mesh(geo,asteroidMat);
  const s=2.2+Math.random()*7;rock.scale.set(s,s*(.5+Math.random()),s*(.6+Math.random()));
  if(i<routeCoords.length){
    const [x,y,z]=routeCoords[i];rock.position.set(x,y,z);asteroidRoute.push(rock);
    const marker=new THREE.Group();scene.add(marker);marker.position.copy(rock.position);
    const ring=torus(marker,Math.max(4,s*1.15),.22,routeMarkerMat,[0,0,0],[Math.PI/2,0,0]);
    const beam=addMesh(marker,new THREE.CylinderGeometry(.08,.45,9,12,1,true),new THREE.MeshBasicMaterial({color:0x57f7d2,transparent:true,opacity:.16,side:THREE.DoubleSide}),[0,5,0]);
    marker.userData={ring,beam,baseY:y};asteroidMarkers.push(marker);
  }else{
    rock.position.set((Math.random()-.5)*250,Math.random()*65+4,(Math.random()-.5)*250);
  }
  rock.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);scene.add(rock);asteroidRocks.push(rock);
}

// Low-poly PS1-style alien surface and polygonal landing platform.
const platform=new THREE.Group();scene.add(platform);
const terrainGeo=new THREE.PlaneGeometry(260,260,34,34);terrainGeo.rotateX(-Math.PI/2);
const terrainPos=terrainGeo.attributes.position,terrainColors=[];
for(let k=0;k<terrainPos.count;k++){const x=terrainPos.getX(k),z=terrainPos.getZ(k);const h=Math.sin(x*.11+z*.07)*2.5+Math.cos(z*.13-x*.04)*2.2+(Math.random()-.5)*2.8;terrainPos.setY(k,h-4);const shade=.72+Math.random()*.34;const color=new THREE.Color().setRGB(.20*shade,.17*shade,.31*shade);terrainColors.push(color.r,color.g,color.b);}
terrainGeo.setAttribute('color',new THREE.Float32BufferAttribute(terrainColors,3));terrainGeo.computeVertexNormals();
platform.add(new THREE.Mesh(terrainGeo,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1})));
box(platform,[56,3,56],floorMat,[0,-4,0]);box(platform,[60,1.2,60],armorDark,[0,-5.7,0]);box(platform,[52,.55,52],trimMat,[0,-2.35,0]);
for(const x of [-24,24])for(const z of [-24,24]){box(platform,[2,3,2],armorDark,[x,-.8,z]);box(platform,[3,.35,3],purple,[x,.9,z]);sphere(platform,.65,glow,[x,1.25,z]);}
for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])box(platform,[.32,.08,20],purple,[Math.cos(a)*14,-2.05,Math.sin(a)*14],[0,-a,0]);
const landingPad=torus(platform,7,.22,violetGlow,[0,-1.95,0],[Math.PI/2,0,0]);

// Retro PS1 orbital frontier environment.
const isTouch=matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

function showToast(text){
  toastEl.textContent=text;toastEl.classList.add('show');toastTimer=1.8;
}
function updateWork(amount){
  workDone=Math.min(totalTasks,workDone+amount);
  taskFill.style.width=(workDone/totalTasks*100)+'%';
  taskCount.textContent=workDone+' / '+totalTasks;
  if(workDone>=totalTasks){taskDescription.textContent='Shift complete — all service checks passed';showToast('MAINTENANCE SHIFT COMPLETE');}
}
function setEnergy(v){energy=THREE.MathUtils.clamp(v,0,100);energyFill.style.width=energy+'%';}
function doInteract(){
  if(mech.position.distanceTo(beaconGroup.position)<8){
    if(interactCooldown<=0&&workDone<totalTasks){
      updateWork(1);setEnergy(energy+22);interactCooldown=1.4;
      const tasks=['Inspect coolant lines','Calibrate power relay','Repair service panel','Secure cargo coupler','Run final system check'];
      taskDescription.textContent=workDone<totalTasks?tasks[workDone]:'Shift complete — all service checks passed';
      showToast('SERVICE TASK COMPLETE · SYSTEMS CHECKED');
    }else if(workDone>=totalTasks)showToast('SHIFT COMPLETE · RETURN TO DOCK');
  }else showToast('MOVE CLOSER TO THE SERVICE CONSOLE');
}
function doScan(){scanTimer=1.2;showToast(mech.position.distanceTo(beaconGroup.position)<15?'SCAN COMPLETE · SERVICE CONSOLE IDENTIFIED':'SCAN COMPLETE · NO SERVICE ISSUE NEARBY');}
function doDock(){if(mech.position.distanceTo(landingPad.position)<9){setEnergy(100);health=100;showToast('CHARGING DOCK · FRAME RECHARGED');}else showToast('RETURN TO THE CENTRAL CHARGING PAD');}
function openTokenTerminal(){
  if(mech.position.distanceTo(marketTerminal.position)<14){
    const panel=document.querySelector('#token-terminal');panel.classList.add('open');panel.setAttribute('aria-hidden','false');loadElysiumTokens();
    if(tokenRefreshTimer)clearInterval(tokenRefreshTimer);tokenRefreshTimer=setInterval(loadElysiumTokens,30000);
  }else showToast('APPROACH THE ELYSIUM TOKEN OBSERVATORY');
}
function closeTokenTerminal(){const panel=document.querySelector('#token-terminal');panel.classList.remove('open');panel.setAttribute('aria-hidden','true');if(tokenRefreshTimer){clearInterval(tokenRefreshTimer);tokenRefreshTimer=null;}}
function action(name){if(name==='interact')doInteract();else if(name==='scan')doScan();else if(name==='dock')doDock();else if(name==='market')openTokenTerminal();}
document.querySelectorAll('[data-action]').forEach(btn=>{
  btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.classList.add('active');action(btn.dataset.action);});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,()=>btn.classList.remove('active')));
});


const tokenRows=document.querySelector('#token-rows');
let tokenRefreshTimer=null;
const tokenUpdated=document.querySelector('#token-updated');
const tokenFeedStatus=document.querySelector('#token-feed-status');
function formatMarketNumber(value){
  const n=Number(value);if(!Number.isFinite(n)||n<=0)return '—';
  if(n>=1e9)return '$'+(n/1e9).toFixed(2)+'B';
  if(n>=1e6)return '$'+(n/1e6).toFixed(2)+'M';
  if(n>=1e3)return '$'+(n/1e3).toFixed(2)+'K';
  return '$'+n.toFixed(2);
}
function formatTokenPrice(value){
  const n=Number(value);if(!Number.isFinite(n)||n<=0)return '—';
  if(n<.0001)return '$'+n.toExponential(2);
  if(n<1)return '$'+n.toPrecision(4);
  return '$'+n.toLocaleString('en-US',{maximumFractionDigits:4});
}
function tokenField(token,keys){for(const key of keys){if(token&&token[key]!==undefined&&token[key]!==null)return token[key];}return null;}
function renderElysiumTokens(payload){
  let rows=Array.isArray(payload)?payload:(payload.tokens||payload.items||payload.rows||payload.result?.tokens||payload.data?.tokens||payload.data||payload.result||[]);
  if(!Array.isArray(rows)&&rows&&typeof rows==='object')rows=Object.values(rows);
  if(!Array.isArray(rows)||!rows.length){tokenRows.innerHTML='<tr><td colspan="6" class="token-empty">NO TOKEN RECORDS RETURNED. OPEN EXPLORER FOR THE FULL LIST.</td></tr>';return;}
  tokenRows.replaceChildren();
  rows.slice(0,30).forEach(token=>{
    const name=String(tokenField(token,['name','token_name','title'])||'Unknown token');
    const symbol=String(tokenField(token,['symbol','ticker'])||'TOKEN');
    const address=String(tokenField(token,['address','address_hash','contract_address','contract_address_hash','token_address','hash'])||'');
    const price=tokenField(token,['price_usd','priceUsd','usd_price','price']);
    const changeValue=tokenField(token,['change_24h','price_change_24h','change24h','change']);
    const change=changeValue===null?NaN:Number(changeValue);
    const mcap=tokenField(token,['mcap','market_cap','marketCap','marketcap']);
    const volume=tokenField(token,['vol','volume_24h','volume24h','volume']);
    const holders=tokenField(token,['holders','holder_count','holders_count']);
    const tr=document.createElement('tr');
    const asset=document.createElement('td');asset.className='token-asset';
    const symbolEl=document.createElement('b');symbolEl.textContent=symbol.slice(0,18);
    const nameEl=document.createElement('small');nameEl.textContent=name.slice(0,30);
    asset.append(symbolEl,nameEl);
    const priceEl=document.createElement('td');priceEl.textContent=formatTokenPrice(price);
    const changeEl=document.createElement('td');changeEl.textContent=Number.isFinite(change)?(change>0?'+':'')+change.toFixed(2)+'%':'—';if(Number.isFinite(change))changeEl.className=change>=0?'positive':'negative';
    const mcapEl=document.createElement('td');mcapEl.textContent=formatMarketNumber(mcap);
    const volumeEl=document.createElement('td');volumeEl.textContent=formatMarketNumber(volume);
    const holdersEl=document.createElement('td');holdersEl.textContent=holders===null?'—':Number(holders).toLocaleString('en-US');
    tr.append(asset,priceEl,changeEl,mcapEl,volumeEl,holdersEl);
    if(address){tr.classList.add('token-clickable');tr.tabIndex=0;tr.setAttribute('role','link');tr.addEventListener('click',()=>window.open('https://explorer.elysiumchain.tech/token/'+encodeURIComponent(address),'_blank','noopener'));tr.addEventListener('keydown',e=>{if(e.key==='Enter')window.open('https://explorer.elysiumchain.tech/token/'+encodeURIComponent(address),'_blank','noopener');});}
    tokenRows.append(tr);
  });
}
async function loadElysiumTokens(){
  tokenRows.innerHTML='<tr><td colspan="5" class="token-empty">SYNCING LIVE ELYSIUM TOKEN DATA…</td></tr>';
  tokenUpdated.textContent='UPDATING…';tokenFeedStatus.textContent='SOURCE: ELYSCAN TOKEN INDEXER';
  try{
    const response=await fetch('https://elyscan.fun/api/tokens?kind=20&sort=mcap&p=1&n=30',{headers:{Accept:'application/json'},cache:'no-store'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    const data=await response.json();renderElysiumTokens(data);
    tokenUpdated.textContent='UPDATED '+new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
    tokenFeedStatus.textContent='INDEXER FEED · REFRESHED ON DEMAND';
  }catch(error){
    tokenRows.innerHTML='<tr><td colspan="5" class="token-empty">LIVE FEED UNAVAILABLE IN THIS SESSION.<br>USE OPEN EXPLORER TO VIEW CURRENT ELYSIUM TOKENS.</td></tr>';
    tokenUpdated.textContent='FEED OFFLINE';tokenFeedStatus.textContent='CONNECTION ERROR · EXPLORER LINK AVAILABLE';
  }
}
document.querySelector('#token-terminal-close').addEventListener('click',closeTokenTerminal);
document.querySelector('#token-refresh').addEventListener('click',loadElysiumTokens);
document.querySelector('#token-terminal').addEventListener('click',e=>{if(e.target.id==='token-terminal')closeTokenTerminal();});

function openMenu(){document.querySelector('#menu-overlay').classList.add('open');document.querySelector('#menu-overlay').setAttribute('aria-hidden','false');}
function closeMenu(){document.querySelector('#menu-overlay').classList.remove('open');document.querySelector('#menu-overlay').setAttribute('aria-hidden','true');}
document.querySelector('#menu-toggle').addEventListener('click',openMenu);
document.querySelector('#menu-close').addEventListener('click',closeMenu);
document.querySelector('#resume-button').addEventListener('click',closeMenu);
document.addEventListener('keydown',e=>{
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
  keys.add(e.key.toLowerCase());
  if(e.key==='Escape'){if(document.querySelector('#token-terminal').classList.contains('open'))closeTokenTerminal();else document.querySelector('#menu-overlay').classList.contains('open')?closeMenu():openMenu();}
  if(e.key.toLowerCase()==='e'||e.key.toLowerCase()==='f')doInteract();
  if(e.key.toLowerCase()==='q')doScan();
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
  if(document.querySelector('#token-terminal').classList.contains('open'))return new THREE.Vector2();
  let x=joyVector.x,z=joyVector.y;
  if(keys.has('a')||keys.has('arrowleft'))x-=1;
  if(keys.has('d')||keys.has('arrowright'))x+=1;
  if(keys.has('w')||keys.has('arrowup'))z-=1;
  if(keys.has('s')||keys.has('arrowdown'))z+=1;
  return new THREE.Vector2(x,z).clampLength(0,1);
}
let asteroidTargetIndex=0;
let routeCompleted=false;
function updateMech(dt){
  const input=getInput();
  const moving=input.lengthSq()>.025;
  const camForward=new THREE.Vector3(-Math.sin(cameraYaw),0,-Math.cos(cameraYaw));
  const camRight=new THREE.Vector3(Math.cos(cameraYaw),0,-Math.sin(cameraYaw));
  moveVec.copy(camRight).multiplyScalar(input.x).addScaledVector(camForward,-input.y);
  if(moveVec.lengthSq()>0)moveVec.normalize();
  const speed=17.5;
  if(moving){
    mech.position.addScaledVector(moveVec,speed*dt);
    const desiredYaw=Math.atan2(moveVec.x,moveVec.z);
    const angleDelta=THREE.MathUtils.euclideanModulo(desiredYaw-mech.rotation.y+Math.PI,Math.PI*2)-Math.PI;
    mech.rotation.y+=angleDelta*(1-Math.exp(-7*dt));
  }
  const activeRock=asteroidRoute[asteroidTargetIndex];
  if(activeRock){
    const targetHeight=activeRock.position.y+5.5;
    mech.position.y=THREE.MathUtils.damp(mech.position.y,targetHeight,1.7,dt);
    if(mech.position.distanceTo(activeRock.position)<8){
      asteroidTargetIndex++;
      taskCount.textContent=Math.min(asteroidTargetIndex,asteroidRoute.length)+' / '+asteroidRoute.length;taskFill.style.width=(Math.min(asteroidTargetIndex,asteroidRoute.length)/asteroidRoute.length*100)+'%';
      if(asteroidTargetIndex>=asteroidRoute.length){routeCompleted=true;showToast('ASTEROID ROUTE COMPLETE · ALL WAYPOINTS VISITED');taskDescription.textContent='All asteroid waypoints reached';}
      else{showToast('ASTEROID WAYPOINT '+String(asteroidTargetIndex).padStart(2,'0')+' / '+asteroidRoute.length);taskDescription.textContent='Fly to asteroid waypoint '+asteroidTargetIndex+' / '+asteroidRoute.length;}
    }
  }else mech.position.y=THREE.MathUtils.damp(mech.position.y,12,1.2,dt);
  mech.position.x=THREE.MathUtils.clamp(mech.position.x,-112,112);
  mech.position.z=THREE.MathUtils.clamp(mech.position.z,-112,112);
  walkPhase+=dt*(moving?7:1.5);
  const gait=moving?Math.sin(walkPhase):0;
  legs.forEach(({leg,shin,foot,side})=>{
    leg.rotation.x=-.22+gait*.08;
    shin.rotation.x=.18;
    foot.rotation.x=-.08;
    leg.rotation.z=side*.025+(moving?Math.cos(walkPhase)*.015:0);
  });
  arms.forEach(({shoulder,elbow,wrist,side})=>{
    shoulder.rotation.x=-.2+(moving?-gait*.08:Math.sin(walkPhase*.5)*.025);
    shoulder.rotation.z=side*.12+(moving?gait*.04:0);
    elbow.rotation.x=-.18;
    wrist.rotation.x=-.08;
  });
  torso.position.y=Math.sin(clock.elapsedTime*2.2)*.08;
  torso.rotation.z=moving?input.x*.035:0;
  bodyRoot.rotation.y=0;
  setEnergy(energy+dt*(moving?-1.8:1.2));
  interactCooldown=Math.max(0,interactCooldown-dt);
  if(scanTimer>0)scanTimer-=dt;
  marketTerminal.rotation.y=Math.sin(clock.elapsedTime*.35)*.025;
  const marketNear=mech.position.distanceTo(marketTerminal.position)<14;
  const marketButton=document.querySelector('.market-button');
  marketButton.classList.toggle('nearby',marketNear);
  marketButton.title=marketNear?'Access Elysium Token Observatory':'Move closer to the Token Observatory';
  beaconGroup.rotation.y+=dt*.25;
  asteroidMarkers.forEach((marker,index)=>{marker.rotation.y+=dt*.18;const active=index===asteroidTargetIndex;marker.userData.ring.scale.setScalar(active?1.25+Math.sin(clock.elapsedTime*4)*.12:1);marker.userData.beam.material.opacity=active?.28:.08;});
  beaconBeam.material.opacity=.08+Math.sin(clock.elapsedTime*2)*.035;
  pickups.forEach(p=>{
    if(!p.active)return;
    p.group.rotation.y+=dt*.9;p.group.position.y=.9+Math.sin(clock.elapsedTime*2+p.group.position.x)*.22;
    if(mech.position.distanceTo(p.group.position)<2.2){
      p.active=false;p.group.visible=false;setEnergy(energy+18);showToast('FLIGHT SUPPLY COLLECTED · ENERGY +18');
    }
  });
  posEl.textContent='FLIGHT · X '+Math.round(mech.position.x)+' Y '+Math.round(mech.position.y)+' Z '+Math.round(mech.position.z);
  healthFill.style.width=health+'%';
}

function updateCamera(dt){
  const target=mech.position.clone().add(new THREE.Vector3(0,3.8,0));
  const horizontal=Math.cos(cameraPitch)*cameraDistance;
  desiredCamera.set(target.x+Math.sin(cameraYaw)*horizontal,target.y+Math.sin(cameraPitch)*cameraDistance+2,target.z+Math.cos(cameraYaw)*horizontal);
  desiredCamera.y+=Math.max(0,mech.position.y-6)*.25;camera.position.lerp(desiredCamera,1-Math.exp(-4.8*dt));
  cameraTarget.copy(target);camera.lookAt(cameraTarget);
  // Keep the planet and orbital structures in the view as the camera moves.
  stars.rotation.y+=dt*.0015;
}
function resize(){
  const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(Math.max(320,Math.floor(w*.68)),Math.max(240,Math.floor(h*.68)),false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
}
addEventListener('resize',resize);
addEventListener('orientationchange',()=>setTimeout(resize,120));

function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  updateMech(dt);updateCamera(dt);
  renderer.render(scene,camera);
}
cameraYaw=0;cameraPitch=.22;cameraDistance=isTouch?19:16;
taskDescription.textContent='Fly to asteroid waypoint 1 / '+asteroidRoute.length;
taskCount.textContent='0 / '+asteroidRoute.length;taskFill.style.width='0%';

mech.rotation.y=Math.PI;
updateCamera(1/60);animate();
setTimeout(()=>document.querySelector('#loading-screen').classList.add('done'),850);
if(isTouch){document.querySelector('#controls-hint').style.display='none';}
else{joy.style.opacity='.75';document.querySelector('.action-cluster').style.opacity='.92';}
showToast('WORKER FRAME READY');
