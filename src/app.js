import * as THREE from 'three';
import { createStageScene } from './stage-scene.js';
import { THEMES } from './themes.js';
import { VS } from './diorama.js';
import { initRenderer, resizeRenderer, renderFrame, R } from './cw/post.js';
import { SH } from './cw/gfx.js';

const $ = (s) => document.querySelector(s);
const L = window.I18N.L, N = window.I18N.n;
const qs = new URLSearchParams(location.hash.slice(1));
const state = {
  stage: Math.min(39, Math.max(0, (+qs.get('s') || 1) - 1)),
  unit: ['sprite', 'voxel', 'none'].includes(qs.get('u')) ? qs.get('u') : 'sprite',
  squad: qs.get('a') !== '0', rotate: qs.get('r') !== '0', grid: qs.get('g') === '1',
};
if (qs.get('ui') === '0') document.body.classList.add('noui');
const data = await (await fetch('data/stages.json')).json();

// ---- 렌더러 (Cinderwatch 후처리 체인) ----
const canvas = document.createElement('canvas'); canvas.id = 'gl'; $('#stage').appendChild(canvas);
initRenderer(canvas);
R.maxPix = +(qs.get('mp') || 690000); R.maxIH = +(qs.get('ih') || 620);
resizeRenderer(); addEventListener('resize', resizeRenderer);
R.fade = 1;
const VIEW = { yaw: THREE.MathUtils.degToRad(+(qs.get('az') ?? 45)), el: THREE.MathUtils.degToRad(+(qs.get('el') ?? 36)), zoom: +(qs.get('z') || 1) };
const cam = R.cam;
let span = 10, ty = 1;
function aim() {
  const aspect = R.dw / R.dh;
  const h = Math.max(span * 0.95, span * 1.32 / aspect) / VIEW.zoom;
  cam.left = -h * aspect / 2; cam.right = h * aspect / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.near = 1; cam.far = 210;
  const e = VIEW.el, d = new THREE.Vector3(Math.cos(e) * Math.sin(VIEW.yaw), Math.sin(e), Math.cos(e) * Math.cos(VIEW.yaw));
  const tgt = new THREE.Vector3(0, ty, 0), dist = 90;
  cam.position.copy(tgt).addScaledVector(d, dist); cam.up.set(0, 1, 0); cam.lookAt(tgt);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  R.px = h / R.ih; R.viewW = h * aspect; R.focusZ = dist; R.dofScale = 1; R.dofD = span * 0.9;
  R.sub.set(0, 0); R.ditherOfs.set(0, 0);
}
function feedLights(sc) {
  const L = sc.dio.lights, wp = new THREE.Vector3();
  for (let i = 0; i < R.NL; i++) {
    const l = L[i]; if (!l) { R.lightCol[i].set(0, 0, 0); continue; }
    l.getWorldPosition(wp); R.lightPos[i].copy(wp);
    const c = l.color, k = Math.min(1.6, l.intensity * 0.02); R.lightCol[i].set(c.r * k, c.g * k, c.b * k);
  }
}
// 드래그 회전 / 휠, 핀치 줌
{
  const pts = new Map(); let pd = 0;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; });
  canvas.addEventListener('pointerup', (e) => pts.delete(e.pointerId)); canvas.addEventListener('pointercancel', (e) => pts.delete(e.pointerId));
  canvas.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    if (pts.size === 1) { VIEW.yaw -= (e.clientX - p[0]) * 0.006; VIEW.el = Math.min(1.25, Math.max(0.35, VIEW.el + (e.clientY - p[1]) * 0.004)); }
    else if (pts.size === 2) { const o = [...pts.entries()].find(([id]) => id !== e.pointerId)[1]; const n = Math.hypot(e.clientX - o[0], e.clientY - o[1]), pr = Math.hypot(p[0] - o[0], p[1] - o[1]); VIEW.zoom = Math.min(2.6, Math.max(0.7, VIEW.zoom * n / pr)); }
    p[0] = e.clientX; p[1] = e.clientY;
  });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); VIEW.zoom = Math.min(2.6, Math.max(0.7, VIEW.zoom * Math.exp(-e.deltaY * 0.0012))); }, { passive: false });
}

// ---- 스테이지 ----
let cur = null, gridLines = null, loadToken = 0;
async function loadStage(i) {
  const token = ++loadToken;
  $('#loading').classList.remove('off');
  await new Promise((r) => setTimeout(r, 30));
  const next = createStageScene(data, i, { unitMode: state.unit, showSquad: state.squad, particles: false, cw: true });
  if (token !== loadToken) { next.dispose(); return; }
  next.scene.background = null; next.scene.fog = null; next.scene.add(cam);
  await next.setUnitMode(state.unit); await next.ready();
  if (token !== loadToken) return;
  const old = cur; cur = next; state.stage = i;
  const T = next.theme;
  R.renderer.setClearColor(new THREE.Color(T.fog).multiplyScalar(0.1), 1);
  R.exposure = (qs.get('ex') ? +qs.get('ex') : 1.15) * (T.exposure || 1);
  span = Math.max(next.dio.size[0], next.dio.size[1]); ty = next.dio.maxTop * VS * 0.3;
  gridLines = makeGrid(next); next.scene.add(gridLines); gridLines.visible = state.grid;
  if (old) old.dispose();
  hud(next); sync();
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
  document.querySelectorAll('.card').forEach((c) => c.classList.toggle('cur', +c.dataset.i === state.stage));
}

const go = (d) => loadStage((state.stage + d + data.stages.length) % data.stages.length);
$('#b-prev').onclick = () => go(-1); $('#b-next').onclick = () => go(1);
document.querySelectorAll('#seg-unit button').forEach((b) => b.onclick = async () => { state.unit = b.dataset.u; sync(); await cur.setUnitMode(state.unit); hud(cur); });
$('#b-squad').onclick = () => { state.squad = !state.squad; cur.actors.forEach((a) => { if (a.unit.team === 'P') a.root.visible = state.squad && state.unit !== 'none'; }); sync(); };
$('#b-rot').onclick = () => { state.rotate = !state.rotate; sync(); };
$('#b-grid').onclick = () => { state.grid = !state.grid; if (gridLines) gridLines.visible = state.grid; sync(); };
$('#b-shot').onclick = shot;
function shot() {
  renderFrame();
  canvas.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `od-lore-diorama-${String(state.stage + 1).padStart(2, '0')}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, 'image/png');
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
canvas.addEventListener('pointermove', (e) => {
  if (!cur || e.buttons) { tip.style.opacity = 0; return; }
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, cam);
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
  el.innerHTML = `<div class="im"><img loading="lazy" alt="" src="assets/thumbs/${String(i + 1).padStart(2, '0')}.jpg"></div><span class="tag">${N(T.label)}</span><div class="meta"><div class="t">${N(st.name)}</div><div class="s">${st.h[0].length}×${st.h.length} · ${L('적', 'Enemies')} ${st.enemy.length}</div></div>`;
  el.onclick = () => { toggleGallery(false); loadStage(i); };
  grid.appendChild(el);
});
function toggleGallery(force) {
  const open = force ?? gal.hidden; gal.hidden = !open; sync();
  if (open) { const c = grid.children[state.stage]; c?.scrollIntoView({ block: 'center' }); }
}
function toggleGalleryNoop(){}

const t0 = performance.now(); let last = t0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1); last = now; const t = (now - t0) / 1000;
  if (state.rotate && cur) VIEW.yaw += dt * 0.12;
  if (cur) { SH.uTime.value = t; cur.update(cam, t, dt); aim(); feedLights(cur); R.renderer.toneMapping = THREE.NoToneMapping; R.scene = cur.scene; renderFrame(); }
  requestAnimationFrame(frame);
}
await loadStage(state.stage);
window.__ready = true;
if (qs.get('gallery') === '1') toggleGallery(true);
requestAnimationFrame(frame);
