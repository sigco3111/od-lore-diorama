import * as THREE from 'three';
import { createGrid, setVox, buildGeometry } from './mesher.js';

const loader = new THREE.TextureLoader();
const texCache = new Map();
const imgCache = new Map();
const figCache = new Map();

export const UNIT_H = 1.55;

export function spriteTexture(file) {
  let t = texCache.get(file);
  if (!t) { t = loader.load(`assets/sprites/${file}.png`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(file, t); }
  return t;
}
export function loadImage(file) {
  let p = imgCache.get(file);
  if (!p) { p = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = `assets/sprites/${file}.png`; }); imgCache.set(file, p); }
  return p;
}
export function textureReady(file) { return loadImage(file); }

// 스프라이트 -> 복셀 피겨 (앞면은 원본 색, 뒤쪽은 윤곽 거리만큼 둥글게 압출)
export async function voxelFigureGeometry(file) {
  if (figCache.has(file)) return figCache.get(file);
  const im = await loadImage(file);
  const sw = im.naturalWidth, sh = im.naturalHeight;
  const c0 = document.createElement('canvas'); c0.width = sw; c0.height = sh;
  const x0 = c0.getContext('2d', { willReadFrequently: true }); x0.drawImage(im, 0, 0);
  const a = x0.getImageData(0, 0, sw, sh).data;
  let minX = sw, minY = sh, maxX = 0, maxY = 0;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (a[(y * sw + x) * 4 + 3] > 40) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  const bw = maxX - minX + 1, bh = maxY - minY + 1;
  const HF = 36, scale = HF / bh, WF = Math.max(8, Math.round(bw * scale));
  const c = document.createElement('canvas'); c.width = WF; c.height = HF;
  const x1 = c.getContext('2d', { willReadFrequently: true }); x1.imageSmoothingQuality = 'high';
  x1.drawImage(im, minX, minY, bw, bh, 0, 0, WF, HF);
  const px = x1.getImageData(0, 0, WF, HF).data;
  const solid = new Uint8Array(WF * HF);
  for (let i = 0; i < WF * HF; i++) solid[i] = px[i * 4 + 3] > 120 ? 1 : 0;
  // 윤곽까지의 거리(체스판 근사, 2패스)
  const dist = new Uint8Array(WF * HF).fill(99);
  for (let y = 0; y < HF; y++) for (let x = 0; x < WF; x++) {
    const i = y * WF + x; if (!solid[i]) { dist[i] = 0; continue; }
    let d = (x === 0 || y === 0 || x === WF - 1 || y === HF - 1) ? 1 : 99;
    if (x > 0) d = Math.min(d, dist[i - 1] + 1); if (y > 0) d = Math.min(d, dist[i - WF] + 1);
    dist[i] = Math.min(dist[i], d);
  }
  for (let y = HF - 1; y >= 0; y--) for (let x = WF - 1; x >= 0; x--) {
    const i = y * WF + x; if (!solid[i]) continue;
    if (x < WF - 1) dist[i] = Math.min(dist[i], dist[i + 1] + 1); if (y < HF - 1) dist[i] = Math.min(dist[i], dist[i + WF] + 1);
  }
  const DZ = 6;
  const g = createGrid(WF, HF, DZ);
  for (let y = 0; y < HF; y++) for (let x = 0; x < WF; x++) {
    const i = y * WF + x; if (!solid[i]) continue;
    let r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2];
    // 살짝 채도/대비 올리고 계단화
    const m = (r + gg + b) / 3; r = m + (r - m) * 1.12; gg = m + (gg - m) * 1.12; b = m + (b - m) * 1.12;
    const q = (v) => Math.max(0, Math.min(255, Math.round(v / 6) * 6));
    const hex = (q(r) << 16) | (q(gg) << 8) | q(b);
    const layers = 1 + Math.min(DZ - 1, Math.floor(dist[i] * 0.9));
    for (let l = 0; l < layers; l++) {
      const k = l === 0 ? 1 : Math.max(0.55, 1 - l * 0.1);
      const rr = ((hex >> 16) & 255) * k, g2 = ((hex >> 8) & 255) * k, b2 = (hex & 255) * k;
      setVox(g, x, HF - 1 - y, DZ - 1 - l, (Math.round(rr) << 16) | (Math.round(g2) << 8) | Math.round(b2));
    }
  }
  const vs = UNIT_H / HF;
  const geo = buildGeometry(g, { vs, ao: 0.55, gain: 1.45, origin: [-WF * vs / 2, 0, -DZ * vs / 2] });
  figCache.set(file, geo);
  return geo;
}

let ringTex = null;
function getRingTex() {
  if (ringTex) return ringTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#fff'; const r = 14, p = 10, s = 128 - p * 2;
  x.beginPath(); x.roundRect(p, p, s, s, r); x.lineWidth = 9; x.strokeStyle = '#fff'; x.stroke();
  x.globalAlpha = 0.22; x.fill();
  ringTex = new THREE.CanvasTexture(c); ringTex.colorSpace = THREE.SRGBColorSpace; return ringTex;
}

export class UnitActor {
  constructor(file, team, label) {
    this.file = file; this.team = team; this.label = label;
    this.root = new THREE.Group(); this.root.userData.actor = this;
    this.body = null; this.mode = null; this.phase = Math.random() * 6;
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: getRingTex(), color: team === 'P' ? 0x4ea1ff : 0xff5a4a, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.95 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.012; ring.renderOrder = 3;
    this.root.add(ring); this.ring = ring;
  }
  async setMode(mode) {
    this.mode = mode;
    if (this.body) { this.root.remove(this.body); this.body.traverse((o) => { if (o.material && o.material.dispose && !o.userData.shared) o.material.dispose(); }); this.body = null; }
    this.root.visible = mode !== 'none';
    if (mode === 'none') return;
    if (mode === 'sprite') {
      const tex = spriteTexture(this.file);
      const w = UNIT_H * 0.667;
      const geo = new THREE.PlaneGeometry(w, UNIT_H).translate(0, UNIT_H / 2, 0);
      const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.22 });
      const m = new THREE.Mesh(geo, mat); m.castShadow = true;
      m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
      this.body = m; this.root.add(m); this.facing = true;
    } else {
      const geo = await voxelFigureGeometry(this.file);
      if (this.mode !== 'voxel') return;
      const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
      mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * 0.3;'); };
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true; m.receiveShadow = true;
      this.body = m; this.root.add(m); this.facing = true;
    }
  }
  update(camera, t) {
    if (!this.body) return;
    const wp = new THREE.Vector3(); this.root.getWorldPosition(wp);
    const yaw = Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z);
    this.body.rotation.y = yaw - this.root.rotation.y;
    this.body.position.y = Math.max(0, Math.sin(t * 2.2 + this.phase)) * 0.025;
  }
}
