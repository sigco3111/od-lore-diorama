import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createStageScene } from './stage-scene.js';
import { THEMES } from './themes.js';
import { VS } from './diorama.js';

const $ = (s) => document.querySelector(s);
const L = window.I18N.L, N = window.I18N.n;
const qs = new URLSearchParams(location.hash.slice(1));
const state = {
  stage: Math.min(39, Math.max(0, (+qs.get('s') || 1) - 1)),
  unit: ['sprite', 'voxel', 'none'].includes(qs.get('u')) ? qs.get('u') : 'sprite',
  squad: qs.get('a') !== '0', rotate: qs.get('r') !== '0', grid: qs.get('g') === '1',
};
if (qs.get('ui') === '0') document.body.classList.add('noui');
const AZ = +(qs.get('az') ?? 38), EL = +(qs.get('el') ?? 34);

const data = await (await fetch('data/stages.json')).json();

// ---- 렌더러 ----
const wrap = $('#stage');
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
const PX = +(qs.get('px') || 1);          // 1 = 원본, 2 = 절반 해상도(픽셀 질감)
const PR = Math.min(window.devicePixelRatio || 1, 2) / PX;
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
wrap.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 200);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minPolarAngle = 0.2; controls.maxPolarAngle = 1.38; controls.minDistance = 3; controls.maxDistance = 40;
controls.autoRotateSpeed = 0.55; controls.enablePan = true; controls.screenSpacePanning = true;

const rtype = THREE.HalfFloatType;
const target = new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: rtype, samples: 4 });
const composer = new EffectComposer(renderer, target);
const renderPass = new RenderPass(new THREE.Scene(), camera);
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.2, 0.7, 0.92);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: qs.get('post') === '0' ? 0 : 0.4 }, uGrain: { value: qs.get('post') === '0' ? 0 : 0.03 }, uTilt: { value: qs.get('post') === '0' ? 0 : 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uTime,uVig,uGrain,uTilt;
  float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  void main(){
    vec2 c=vUv-.5; float ty=abs(c.y); float k=smoothstep(.18,.62,ty)*uTilt; vec3 col=texture2D(tDiffuse,vUv).rgb;
    if(k>0.01){ vec2 px=vec2(1./1280.,1./800.)*3.5*k; vec3 a=col; a+=texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb; a+=texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb; a+=texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb; a+=texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb; col=a/5.; }
    float vig=smoothstep(.95,.3,length(c*vec2(1.,.95))*1.25); col*=mix(1.-uVig,1.,vig);
    float l=dot(col,vec3(.299,.587,.114)); col=mix(vec3(l),col,1.08);
    col+=(h(gl_FragCoord.xy+uTime)-.5)*uGrain*(.4+.6*(1.-clamp(l,0.,1.)));
    gl_FragColor=vec4(col,1.);
  }`,
});
composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.addPass(grade);

function setView(dist, tgtY) {
  const az = THREE.MathUtils.degToRad(AZ), el = THREE.MathUtils.degToRad(EL);
  controls.target.set(0, tgtY, 0);
  camera.position.set(Math.sin(az) * Math.cos(el) * dist, tgtY + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
  controls.update();
}

// ---- 스테이지 ----
let cur = null, gridLines = null, loadToken = 0;
async function loadStage(i, { keepView = false } = {}) {
  const token = ++loadToken;
  $('#loading').classList.remove('off');
  await new Promise((r) => setTimeout(r, 30));
  const next = createStageScene(data, i, { unitMode: state.unit, showSquad: state.squad });
  if (token !== loadToken) { next.dispose(); return; }
  const old = cur; cur = next; state.stage = i;
  renderPass.scene = next.scene;
  const T = next.theme;
  renderer.toneMappingExposure = T.exposure; bloom.strength = T.bloom;
  const span = Math.max(next.dio.size[0], next.dio.size[1]);
  const wasOrbit = keepView ? camera.position.clone().sub(controls.target).normalize() : null;
  const dist = span * 1.95 + 2.5, ty = next.dio.maxTop * VS * 0.32;
  if (wasOrbit) { controls.target.set(0, ty, 0); camera.position.copy(wasOrbit.multiplyScalar(dist).add(controls.target)); controls.update(); }
  else setView(dist, ty);
  controls.minDistance = span * 0.6; controls.maxDistance = span * 3.2;
  gridLines = makeGrid(next); next.scene.add(gridLines); gridLines.visible = state.grid;
  await next.setUnitMode(state.unit);
  if (token !== loadToken) return;
  if (old) old.dispose();
  hud(next);
  sync();
  $('#loading').classList.add('off');
}

function makeGrid(sc) {
  const { dio } = sc, pos = [];
  const o = new THREE.Vector3();
  for (let ty = 0; ty < dio.H; ty++) for (let tx = 0; tx < dio.W; tx++) {
    const c = dio.tileCenter(tx, ty), y = c.y + 0.012, h = 0.5;
    const a = [c.x - h, y, c.z - h], b = [c.x + h, y, c.z - h], d = [c.x + h, y, c.z + h], e = [c.x - h, y, c.z + h];
    pos.push(...a, ...b, ...b, ...d, ...d, ...e, ...e, ...a);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false }));
  l.renderOrder = 4; return l;
}

function hud(sc) {
  const st = sc.stage, T = THEMES[st.theme];
  $('#st-name').textContent = N(st.name);
  $('#st-badges').innerHTML = `<span class="badge theme">${N(T.label)}</span><span class="badge">${sc.dio.W}×${sc.dio.H} ${L('칸', 'tiles')}</span><span class="badge">${L('높이', 'Height')} 0~${Math.max(...st.h.flatMap((r) => r.split('').map(Number)))}</span>`;
  const forest = st.map.join('').split('f').length - 1, water = st.map.join('').split('~').length - 1;
  const kinds = {}; st.enemy.forEach((e) => { const n = N(data.classes[e[0]].name); kinds[n] = (kinds[n] || 0) + 1; });
  const list = Object.entries(kinds).map(([n, c]) => `${n}${c > 1 ? '×' + c : ''}`).join(', ');
  $('#st-units').innerHTML = `<div><span class="dot" style="background:var(--blue)"></span><b>${L('아군', 'Allies')}</b> ${L(st.player.length + '명 배치', st.player.length + ' deployed')}</div><div><span class="dot" style="background:var(--red)"></span><b>${L('적', 'Enemies')}</b> ${L(st.enemy.length + '명', String(st.enemy.length))} · ${list}</div><div style="margin-top:4px">${N('숲')} ${forest}${L('칸', ' tiles')} · ${N(st.theme === 'lava' ? '용암' : st.theme === 'snow' ? '얼음 호수' : '물')} ${water}${L('칸', ' tiles')}</div>`;
  $('#b-idx').textContent = `${state.stage + 1} / ${data.stages.length}`;
  const p = new URLSearchParams(); p.set('s', state.stage + 1); if (state.unit !== 'sprite') p.set('u', state.unit);
  history.replaceState(null, '', '#' + p.toString());
  document.title = `${N(st.name)} · ${L('오드 로어 복셀 디오라마', 'ODD LORE Voxel Diorama')}`;
}

function sync() {
  document.querySelectorAll('#seg-unit button').forEach((b) => b.classList.toggle('on', b.dataset.u === state.unit));
  $('#b-squad').classList.toggle('on', state.squad); $('#b-rot').classList.toggle('on', state.rotate); $('#b-grid').classList.toggle('on', state.grid);
  controls.autoRotate = state.rotate;
  document.querySelectorAll('.card').forEach((c) => c.classList.toggle('cur', +c.dataset.i === state.stage));
}

const go = (d) => loadStage((state.stage + d + data.stages.length) % data.stages.length, { keepView: true });
$('#b-prev').onclick = () => go(-1); $('#b-next').onclick = () => go(1);
document.querySelectorAll('#seg-unit button').forEach((b) => b.onclick = async () => { state.unit = b.dataset.u; sync(); await cur.setUnitMode(state.unit); hud(cur); });
$('#b-squad').onclick = () => { state.squad = !state.squad; cur.actors.forEach((a) => { if (a.unit.team === 'P') a.root.visible = state.squad && state.unit !== 'none'; }); sync(); };
$('#b-rot').onclick = () => { state.rotate = !state.rotate; sync(); };
$('#b-grid').onclick = () => { state.grid = !state.grid; if (gridLines) gridLines.visible = state.grid; sync(); };
$('#b-shot').onclick = shot;
function shot() {
  composer.render();
  renderer.domElement.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `od-lore-diorama-${String(state.stage + 1).padStart(2, '0')}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, 'image/png');
}
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key;
  if (k === 'ArrowRight') go(1); else if (k === 'ArrowLeft') go(-1);
  else if (k === '1') $('#seg-unit [data-u=sprite]').click(); else if (k === '2') $('#seg-unit [data-u=voxel]').click(); else if (k === '3') $('#seg-unit [data-u=none]').click();
  else if (k === 'r' || k === 'R') $('#b-rot').click(); else if (k === 'g' || k === 'G') $('#b-grid').click(); else if (k === 'p' || k === 'P') shot();
  else if (k === 'h' || k === 'H') document.body.classList.toggle('noui');
  else if (k === 'Tab') { e.preventDefault(); toggleGallery(); } else if (k === 'Escape') toggleGallery(false);
});
$('#b-gal').onclick = () => toggleGallery();
$('#g-close').onclick = () => toggleGallery(false);

// ---- 툴팁 ----
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); const tip = $('#tip');
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!cur || e.buttons) { tip.style.opacity = 0; return; }
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const bodies = cur.actors.filter((a) => a.body && a.root.visible).map((a) => a.body);
  const hit = ray.intersectObjects(bodies, false)[0];
  if (hit) {
    const u = hit.object.parent.userData.actor.unit;
    tip.innerHTML = `<span class="dot" style="background:var(${u.team === 'P' ? '--blue' : '--red'})"></span>${u.name}${u.lv ? ` · Lv ${u.lv}` : ''}`;
    tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; tip.style.opacity = 1;
  } else tip.style.opacity = 0;
});

// ---- 갤러리 + 썸네일 ----
const gal = $('#gallery'), grid = $('#g-grid');
data.stages.forEach((st, i) => {
  const T = THEMES[st.theme];
  const el = document.createElement('div'); el.className = 'card'; el.dataset.i = i;
  el.innerHTML = `<div class="im"><span>…</span></div><span class="tag">${N(T.label)}</span><div class="meta"><div class="t">${N(st.name)}</div><div class="s">${st.h[0].length}×${st.h.length} · ${L('적', 'Enemies')} ${st.enemy.length}</div></div>`;
  el.onclick = () => { toggleGallery(false); loadStage(i, { keepView: true }); };
  grid.appendChild(el);
});
function toggleGallery(force) {
  const open = force ?? gal.hidden; gal.hidden = !open; sync();
  if (open) { startThumbs(); const c = grid.children[state.stage]; c?.scrollIntoView({ block: 'center' }); }
}
let thumbsStarted = false;
async function startThumbs() {
  if (thumbsStarted) return; thumbsStarted = true;
  const W = 480, H = 320;
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(W, H, false); r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping;
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
  const order = [...data.stages.keys()]; order.unshift(order.splice(state.stage, 1)[0]);
  for (const i of order) {
    const sc = createStageScene(data, i, { particles: false, thumb: true });
    await sc.setUnitMode('sprite'); await sc.ready(); await new Promise((r2) => setTimeout(r2, 40));
    r.toneMappingExposure = sc.theme.exposure;
    const span = Math.max(sc.dio.size[0], sc.dio.size[1]);
    const d = span * 1.85 + 2.5, ty = sc.dio.maxTop * VS * 0.32, az = THREE.MathUtils.degToRad(AZ), el = THREE.MathUtils.degToRad(EL);
    cam.position.set(Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); cam.lookAt(0, ty, 0);
    sc.update(cam, 0, 0); r.render(sc.scene, cam);
    const url = r.domElement.toDataURL('image/jpeg', 0.86);
    const im = new Image(); im.src = url; const slot = grid.children[i].querySelector('.im'); slot.innerHTML = ''; slot.appendChild(im);
    sc.dispose();
    await new Promise((r2) => setTimeout(r2, 16));
  }
  r.dispose();
}

// ---- 루프 ----
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
});
const clock = new THREE.Clock(); let t = 0;
function frame() {
  const dt = Math.min(clock.getDelta(), 0.1); t += dt;
  controls.update(); grade.uniforms.uTime.value = (t * 60) % 997;
  if (cur) { cur.update(camera, t, dt); composer.render(dt); }
  requestAnimationFrame(frame);
}
await loadStage(state.stage);
window.__ready = true;
if (qs.get('gallery') === '1') toggleGallery(true);
frame();
