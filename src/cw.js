import * as THREE from 'three';
import { createStageScene } from './stage-scene.js';
import { VS } from './diorama.js';
import { initRenderer, resizeRenderer, renderFrame, R } from './cw/post.js';
import { SH } from './cw/gfx.js';

const qs = new URLSearchParams(location.hash.slice(1));
const si = Math.min(39, Math.max(0, (+qs.get('s') || 1) - 1));
const unit = qs.get('u') || 'voxel';
const YAW = THREE.MathUtils.degToRad(+(qs.get('az') ?? 45)), EL = THREE.MathUtils.degToRad(+(qs.get('el') ?? 36));
const ZOOM = +(qs.get('z') || 1);
const data = await (await fetch('data/stages.json')).json();

initRenderer(document.getElementById('gl'));
R.maxPix = +(qs.get('mp') || 690000); R.maxIH = +(qs.get('ih') || 620);
resizeRenderer();
addEventListener('resize', resizeRenderer);

const sc = createStageScene(data, si, { unitMode: unit, showSquad: true, particles: false, cw: true });
await sc.setUnitMode(unit); await sc.ready();
const scene = sc.scene;
scene.background = null; scene.fog = null;
const T = sc.theme;
R.renderer.setClearColor(new THREE.Color(T.fog).multiplyScalar(0.1), 1);
R.fade = 1; R.exposure = +(qs.get('ex') || 1.15);
const span = Math.max(sc.dio.size[0], sc.dio.size[1]);
const ty = sc.dio.maxTop * VS * 0.3;
const cam = R.cam;

function aim() {
  const aspect = R.dw / R.dh;
  const h = Math.max(span * 0.95, span * 1.5 / aspect) / ZOOM;
  cam.left = -h * aspect / 2; cam.right = h * aspect / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.near = 1; cam.far = 210;
  const d = new THREE.Vector3(Math.cos(EL) * Math.sin(YAW), Math.sin(EL), Math.cos(EL) * Math.cos(YAW));
  const tgt = new THREE.Vector3(0, ty, 0), dist = 90;
  cam.position.copy(tgt).addScaledVector(d, dist); cam.up.set(0, 1, 0); cam.lookAt(tgt);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  R.px = h / R.ih; R.viewW = h * aspect; R.focusZ = dist; R.dofScale = 1;
  R.dofD = span * 0.9;
  R.sub.set(0, 0); R.ditherOfs.set(0, 0);
}
// 장면 조명: 게임 쪽 point light를 atmo 패스 산란 광원으로 넘김
function feedLights() {
  const L = sc.dio.lights; const wp = new THREE.Vector3();
  for (let i = 0; i < R.NL; i++) {
    const l = L[i];
    if (!l) { R.lightCol[i].set(0, 0, 0); continue; }
    l.getWorldPosition(wp); R.lightPos[i].copy(wp);
    const c = l.color; const k = Math.min(1.6, l.intensity * 0.02);
    R.lightCol[i].set(c.r * k, c.g * k, c.b * k);
  }
}
scene.add(cam);
let t0 = performance.now();
function loop(now) {
  const t = (now - t0) / 1000; SH.uTime.value = t;
  sc.update(cam, t, 0.016);
  aim(); feedLights();
  // 렌더 타깃은 선형 HDR: 톤매핑은 합성 패스가 담당
  R.renderer.toneMapping = THREE.NoToneMapping;
  R.scene = scene;
  renderFrame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__ready = true;
