import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

process.on('uncaughtException', (e) => { console.error(e); process.exit(2); });

const pagePath = new URL('../../../ThreeJS/ThreeJSGlassGarden/index.html', import.meta.url);
let html;
try { html = readFileSync(pagePath, 'utf8'); }
catch (e) { console.error(`cannot read page: ${e.message}`); process.exit(2); }
const control = process.argv.includes('--control');
const tol = 1e-9;
const within = (x, y) => {
  const d = Math.abs(x - y);
  const rel = d / Math.max(Math.abs(x), Math.abs(y), Number.MIN_VALUE);
  const TOL = tol;
  return (Number.isNaN(x) && Number.isNaN(y)) || d <= TOL || rel <= TOL;
};
const fail = (message, code = 2) => { console.error(message); process.exit(code); };
const start = html.indexOf('function sway(t) {');
const end = html.indexOf('/* ---------- the pane ---------- */', start);
if (start < 0 || end < 0) fail('page sway() section missing');
const swaySource = html.slice(start, end);
if (!swaySource.includes('leaves.setMatrixAt(i, dummy.matrix);')) fail('page sway() body missing');

const py = spawnSync('python3', ['-B', 'glassgarden.py', '--dump', '600', ...(control ? ['--control'] : [])], {
  encoding: 'utf8', maxBuffer: 256 * 1024 * 1024,
});
if (py.error || py.status !== 0) fail(`Python dump could not run: ${py.error?.message ?? py.stderr}`);
const lines = py.stdout.trim().split('\n');
const pageSeed = 20261220;
let randomState = pageSeed >>> 0;
Math.random = () => {
  randomState = (randomState + 0x6D2B79F5) >>> 0;
  let t = randomState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

class Vector3 { constructor(x=0,y=0,z=0) { this.x=x; this.y=y; this.z=z; } }
class Euler { constructor(x=0,y=0,z=0) { this.x=x; this.y=y; this.z=z; } }
class Color {
  setHSL(h,s,l) {
    const f=(n)=>{const k=(n+h*12)%12,a=s*Math.min(l,1-l);return l-a*Math.max(-1,Math.min(k-3,Math.min(9-k,1)));};
    this.r=f(0); this.g=f(8); this.b=f(4); return this;
  }
}
const THREE = { MathUtils: { lerp: (a,b,t)=>a+(b-a)*t }, Vector3, Euler, Color };
const scene = { add() {} };
class Shape { moveTo() {} bezierCurveTo() {} }
class ShapeGeometry {}
class MeshStandardMaterial {}
class InstancedMesh { constructor() { this.instanceColor={}; } setColorAt() {} }
Object.assign(THREE,{Shape,ShapeGeometry,MeshStandardMaterial,InstancedMesh,DoubleSide:2});
const setupStart = html.indexOf('const rand = (a, b) =>');
const setupEnd = html.indexOf('leaves.instanceColor.needsUpdate = true;', setupStart) + 'leaves.instanceColor.needsUpdate = true;'.length;
if (setupStart < 0 || setupEnd < 0) fail('page garden setup section missing');
let pageData;
const setupLeaves = { instanceColor: {}, setColorAt() {} };
try {
  pageData = new Function('THREE','scene','LEAVES','leaves', `${html.slice(setupStart,setupEnd)}; return {clusters,leafData};`)(THREE,scene,900,setupLeaves);
} catch (e) { fail(`page garden setup could not run: ${e.message}`); }

class Object3D {
  constructor() {
    const self=this;
    this.position={x:0,y:0,z:0,copy(p){this.x=p.x;this.y=p.y;this.z=p.z;return this;}};
    this.rotation={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;}};
    this.scale={x:1,y:1,z:1,setScalar(k){this.x=this.y=this.z=k;}};
    this.matrix=null;
    this.updateMatrix=()=>{self.matrix=[self.position.x,self.position.y,self.position.z,self.rotation.x,self.rotation.y,self.rotation.z,self.scale.x];};
  }
}
const leaves={values:[],instanceMatrix:{},setMatrixAt(i,m){this.values[i]=m;}};
const dummy = new Object3D();
const sway = new Function('THREE','LEAVES','leafData','leaves','dummy', `${swaySource}; return sway;`)({Object3D},900,pageData.leafData,leaves,dummy);

const aimStart=html.indexOf('function aimLight(e) {');
const aimEnd=html.indexOf("canvas.addEventListener('pointermove', aimLight);",aimStart);
const loopStart=html.indexOf('renderer.setAnimationLoop(() => {');
const loopBodyStart=html.indexOf('() => {',loopStart)+'() => {'.length;
const loopEnd=html.indexOf('renderer.setRenderTarget(rt);',loopBodyStart);
const modeStart=html.indexOf('const MODES = [');
const modeEnd=html.indexOf('\n];',modeStart)+2;
const applyStart=html.indexOf('function applyMode(i) {');
const applyEnd=html.indexOf('\nmodeButtons.forEach',applyStart);
if ([aimStart,aimEnd,loopStart,loopEnd,modeStart,modeEnd,applyStart,applyEnd].some(x=>x<0)) fail('page frame or control function missing');
let nowMs=0, delta=1/30, callback=null, reduced=false;
const pTarget={x:.3,y:.62,set(x,y){this.x=x;this.y=y;}};
const pMouse={x:.3,y:.62,lerp(v,a){this.x+=(v.x-this.x)*a;this.y+=(v.y-this.y)*a;}};
const uniforms={uMouse:{value:pMouse},uTime:{value:0},uMode:{value:0},uScale:{value:26},uRefract:{value:.022},uBlur:{value:.006},uBump:{value:.6},uWire:{value:1}};
const pCam={position:{x:0,y:0,set(x,y,z){this.x=x;this.y=y;this.z=z;}},lookAt(){}};
const pRenderer={setAnimationLoop(fn){this.cb=fn;}};
const modes=new Function(`return ${html.slice(modeStart+ 'const MODES = '.length,modeEnd)}`)();
const modeButtons=[0,1,2].map(()=>({setAttribute(){}})); const specEl={textContent:''};
const pGlass={uniforms};
const applyMode=new Function('MODES','glass','modeButtons','specEl',`let mode=0; ${html.slice(applyStart,applyEnd)}; return i=>applyMode(i);`)(modes,pGlass,modeButtons,specEl);
const stepPage=new Function('clock','reduceMotion','performance','target','cam','sway','glass','renderer','window','leaves',
  `let t=0; let lastPointer=-1e9; const mouse=glass.uniforms.uMouse.value; ${html.slice(loopStart,loopEnd)} });
   ${html.slice(aimStart,aimEnd)}
   return {aim(e){aimLight(e);},
   frame(dt,now,still){clock.getDelta=()=>dt;performance.now=()=>now;reduceMotion.matches=still;renderer.cb();return {t,lastPointer,mouse:[mouse.x,mouse.y],target:[target.x,target.y],camera:[cam.position.x,cam.position.y],uTime:glass.uniforms.uTime.value,params:[glass.uniforms.uScale.value,glass.uniforms.uRefract.value,glass.uniforms.uBlur.value,glass.uniforms.uBump.value],transforms:leaves.values};}};`)(
  {getDelta:()=>delta},{matches:false},{now:()=>nowMs},pTarget,pCam,sway,pGlass,pRenderer,{innerWidth:1200,innerHeight:800},leaves);

let mismatches=0, checked=0;
for (let n=0;n<600;n++) {
  const frame=JSON.parse(lines[n]);
  nowMs=(n+1)*1000/30;
  if (n+1===61) stepPage.aim({clientX:250,clientY:600});
  if (n+1===390) stepPage.aim({clientX:700,clientY:200});
  if (n+1===120) applyMode(1);
  if (n+1===180) uniforms.uWire.value=0;
  if (n+1===240) applyMode(2);
  const actual=stepPage.frame((n+1)%97===0?.07:1/30,nowMs,n+1>=300&&n+1<330);
  if (control) actual.transforms=sway(frame.t+1e-6,pageData.leafData) || actual.transforms;
  const got=leaves.values;
  const expected=frame.transforms;
  for (const k of ['t','uTime']) { checked++; if (!within(actual[k],frame[k])) { mismatches++; if(mismatches<4)console.error(`frame ${n+1} ${k}: page ${actual[k]} Python ${frame[k]}`); } }
  for (const [name,a,b] of [['target',actual.target,frame.target],['mouse',actual.mouse,frame.mouse],['camera',actual.camera,frame.camera],['params',actual.params,frame.params]]) {
    for (let i=0;i<a.length;i++) { checked++; if (!within(a[i],b[i])) { mismatches++; if(mismatches<4)console.error(`frame ${n+1} ${name}[${i}]: page ${a[i]} Python ${b[i]}`); } }
  }
  if (got.length!==expected.length) fail(`frame ${n+1}: leaf count differs`,1);
  for (let i=0;i<got.length;i++) for (let j=0;j<7;j++) {
    checked++;
    if (!within(got[i][j],expected[i][j])) { mismatches++; if (mismatches<4) console.error(`frame ${n+1}, leaf ${i}, value ${j}: page ${got[i][j]}, Python ${expected[i][j]}`); }
  }
}
if (control) {
  if (mismatches) { console.log(`glassgarden twin: deliberate input nudge detected in ${mismatches} values (${checked} compared)`); process.exit(1); }
  fail('control input nudge was not detected',1);
}
if (mismatches) fail(`glassgarden twin: ${mismatches} of ${checked} leaf transform values differ`,1);
console.log(`glassgarden twin: ${checked} leaf transform values across 600 frames match to 1e-9`);
