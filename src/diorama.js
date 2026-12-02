import * as THREE from 'three';
import { createGrid, setVox as setVox0, getVox, gi, buildGeometry, paint } from './mesher.js';
import { L_DIRT, L_ROCK, L_MASON, L_WOOD, L_PLAIN, L_THATCH, litMaterial, SH, makeDetailTextures } from './cw/gfx.js';
import { THEMES } from './themes.js';

export const TILE = 4;          // 타일 한 변 = 복셀 4칸
export const VS = 0.25;         // 복셀 크기 (타일 = 1 유닛)
const BASE = 4, STEP = 3;       // 기본 높이(복셀), 높이 1단계당 복셀
function setVox(g, x, y, z, hex, ow) { return setVox0(g, x, y, z, hex, ow); }
function sv(layer, sway, g, x, y, z, hex, ow) { paint.layer = layer; paint.sway = sway; const r = setVox0(g, x, y, z, hex, ow); paint.layer = -1; paint.sway = 0; return r; }
let MATS = null;
export function cwMaterials() {
  if (MATS) return MATS;
  const tex = makeDetailTextures(); SH.uTexA.value = tex.albedo; SH.uTexH.value = tex.height;
  MATS = { world: litMaterial('world'), water: litMaterial('water', { color: new THREE.Color(0.012, 0.02, 0.03), roughness: 0.1 }) };
  return MATS;
}
const hx = (s) => parseInt(s.slice(1), 16);

function rngOf(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hash2(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function shade(hex, k) {
  const r = Math.min(255, Math.round(((hex >> 16) & 255) * k)), g = Math.min(255, Math.round(((hex >> 8) & 255) * k)), b = Math.min(255, Math.round((hex & 255) * k));
  return (r << 16) | (g << 8) | b;
}
const pick = (arr, r) => hx(arr[Math.floor(r * arr.length) % arr.length]);

export function stageTop(stage, tx, ty) {
  const h = +stage.h[ty][tx];
  const water = stage.map[ty]?.[tx] === '~';
  return BASE + h * STEP - (water ? 2 : 0);
}

// ---- 장식 ----
function sphere(g, cx, cy, cz, r, colorFn, rng, keep = 0.0) {
  const R = Math.ceil(r);
  for (let z = -R; z <= R; z++) for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    const d = Math.sqrt(x * x + y * y * 1.15 + z * z) + (rng() - 0.5) * 0.9;
    if (d <= r && rng() > keep) sv(L_PLAIN, 1, g, cx + x, cy + y, cz + z, colorFn(x, y, z));
  }
}
function placeTree(g, glow, th, cx, by, cz, rng) {
  const canopy = (r) => pick(th.canopy, r());
  const trunk = hx(th.trunk);
  switch (th.tree) {
    case 'round': {
      const h = 3 + Math.floor(rng() * 2);
      for (let i = 0; i < h; i++) sv(L_WOOD, 0, g, cx, by + i, cz, shade(trunk, 0.9 + rng() * 0.2));
      const r = 1.9 + rng() * 0.5;
      sphere(g, cx, by + h + 1, cz, r, (x, y) => shade(canopy(rng), 0.88 + (y + 3) * 0.05), rng);
      break;
    }
    case 'pine': {
      const h = 2;
      for (let i = 0; i < h + 5; i++) sv(L_WOOD, 0, g, cx, by + i, cz, shade(trunk, 0.9));
      for (let L = 0; L < 5; L++) {
        const r = 2.6 - L * 0.5; const y = by + h + L;
        for (let z = -3; z <= 3; z++) for (let x = -3; x <= 3; x++) {
          if (Math.hypot(x, z) <= r + 0.2) sv(L_PLAIN, 1, g, cx + x, y, cz + z, (L % 2 === 1 && Math.hypot(x, z) > r - 1.1) ? 0xf4f8fc : pick(th.canopy, rng()));
        }
      }
      sv(L_PLAIN, 1, g, cx, by + h + 5, cz, 0xf4f8fc);
      break;
    }
    case 'dead': {
      const h = 4 + Math.floor(rng() * 3);
      for (let i = 0; i < h; i++) sv(L_WOOD, 0, g, cx, by + i, cz, shade(trunk, 0.8 + rng() * 0.3));
      const dx = rng() < 0.5 ? 1 : -1, dz = rng() < 0.5 ? 1 : -1;
      for (let i = 1; i <= 3; i++) { sv(L_WOOD, 0, g, cx + dx * i, by + h - 2 + (i > 1 ? 1 : 0), cz, shade(trunk, 0.9)); }
      for (let i = 1; i <= 2; i++) sv(L_WOOD, 0, g, cx, by + h - 1 + i, cz + dz * i, shade(trunk, 0.9));
      sphere(g, cx + dx * 2, by + h - 2, cz, 1.6, () => pick(th.canopy, rng()), rng, 0.45);
      for (let i = 0; i < 4; i++) sv(L_PLAIN, 1, g, cx + dx * 3 + (rng() < 0.5 ? 0 : 1), by + h - 3 - i, cz, pick(th.canopy, rng()));
      break;
    }
    case 'cactus': {
      const h = 5 + Math.floor(rng() * 3), c = () => shade(pick(th.canopy, rng()), 0.9 + rng() * 0.2);
      for (let i = 0; i < h; i++) sv(L_PLAIN, 1, g, cx, by + i, cz, c());
      sv(L_PLAIN, 1, g, cx + 1, by + 3, cz, c()); sv(L_PLAIN, 1, g, cx + 2, by + 3, cz, c()); sv(L_PLAIN, 1, g, cx + 2, by + 4, cz, c()); sv(L_PLAIN, 1, g, cx + 2, by + 5, cz, c());
      sv(L_PLAIN, 1, g, cx - 1, by + 2, cz, c()); sv(L_PLAIN, 1, g, cx - 2, by + 2, cz, c()); sv(L_PLAIN, 1, g, cx - 2, by + 3, cz, c());
      if (rng() < 0.6) sv(L_PLAIN, 0, glow, cx, by + h, cz, 0xff7aa8);
      break;
    }
    case 'crystal': {
      const h = 4 + Math.floor(rng() * 4), c = pick(th.canopy, rng());
      for (let i = 0; i < h; i++) { const w = i < h - 2 ? 1 : 0; for (let z = -w; z <= w; z++) for (let x = -w; x <= w; x++) if (w === 0 || (Math.abs(x) + Math.abs(z)) <= 1) sv(L_PLAIN, 0, glow, cx + x, by + i, cz + z, shade(c, 0.85 + i * 0.04)); }
      sv(L_PLAIN, 0, glow, cx + 2, by, cz + 1, c); sv(L_PLAIN, 0, glow, cx + 2, by + 1, cz + 1, c); sv(L_PLAIN, 0, glow, cx - 2, by, cz - 1, c);
      break;
    }
    case 'spike': {
      const h = 5 + Math.floor(rng() * 5);
      for (let i = 0; i < h; i++) {
        const w = i < 2 ? 1 : 0;
        for (let z = -w; z <= w; z++) for (let x = -w; x <= w; x++) sv(L_ROCK, 0, g, cx + x, by + i, cz + z, shade(0x2c2327, 0.8 + rng() * 0.5));
      }
      sv(L_PLAIN, 0, glow, cx, by + h, cz, 0xff8a3a); sv(L_PLAIN, 0, glow, cx, by + h - 1, cz, 0xe5561b);
      sv(L_ROCK, 0, g, cx + 2, by, cz, 0x2c2327); sv(L_ROCK, 0, g, cx + 2, by + 1, cz, 0x2c2327); sv(L_ROCK, 0, g, cx - 1, by, cz + 2, 0x2c2327);
      break;
    }
  }
}
function placeDeco(g, glow, th, cx, by, cz, rng) {
  const roll = rng();
  switch (th.deco) {
    case 'flower':
      if (roll < 0.5) { sv(L_PLAIN, 1, g, cx, by, cz, 0x3f9a3a); sv(L_PLAIN, 1, g, cx, by + 1, cz, pick(['#ffd84a', '#ff7aa8', '#ffffff', '#b78cff'], rng())); }
      else if (roll < 0.75) { sv(L_PLAIN, 1, g, cx, by, cz, 0x3f9a3a); sv(L_PLAIN, 1, g, cx + 1, by, cz, 0x4aa844); }
      else { sv(L_ROCK, 0, g, cx, by, cz, 0x8a8e95); sv(L_ROCK, 0, g, cx + 1, by, cz, 0x7b7f86); sv(L_ROCK, 0, g, cx, by + 1, cz, 0x969aa1); }
      break;
    case 'leaf': sv(L_PLAIN, 1, g, cx, by, cz, pick(['#d9632b', '#e8892d', '#c1432a'], rng())); if (roll < 0.4) sv(L_PLAIN, 1, g, cx + 1, by, cz, 0xe3b232); break;
    case 'mushroom':
      if (roll < 0.6) { sv(L_PLAIN, 1, g, cx, by, cz, 0xe8d9a8); sv(L_PLAIN, 1, g, cx, by + 1, cz, 0xc94c6b); sv(L_PLAIN, 1, g, cx + 1, by + 1, cz, 0xc94c6b); sv(L_PLAIN, 1, g, cx - 1, by + 1, cz, 0xc94c6b); sv(L_PLAIN, 0, glow, cx, by + 2, cz, 0x7dffb2); }
      else { sv(L_PLAIN, 1, g, cx, by, cz, 0x3f6a38); sv(L_PLAIN, 1, g, cx, by + 1, cz, 0x4d7e44); }
      break;
    case 'torch':
      if (roll < 0.4) { sv(L_ROCK, 0, g, cx, by, cz, 0x5a566a); sv(L_ROCK, 0, g, cx + 1, by, cz, 0x4f4b5e); sv(L_ROCK, 0, g, cx, by + 1, cz, 0x66627a); }
      else if (roll < 0.55) { for (let i = 0; i < 4; i++) sv(L_WOOD, 0, g, cx, by + i, cz, 0x6f3f24); sv(L_WOOD, 0, glow, cx, by + 4, cz, 0xffb347); sv(L_WOOD, 0, glow, cx, by + 5, cz, 0xff7a1a); return 'torch'; }
      break;
    case 'snowrock': if (roll < 0.5) { sv(L_ROCK, 0, g, cx, by, cz, 0x8c97a6); sv(L_ROCK, 0, g, cx + 1, by, cz, 0x7d8896); sv(L_ROCK, 0, g, cx, by + 1, cz, 0xf4f8fc); } else { sv(L_ROCK, 0, g, cx, by, cz, 0xffffff); } break;
    case 'drystone': if (roll < 0.5) { sv(L_ROCK, 0, g, cx, by, cz, 0x9b7a44); sv(L_ROCK, 0, g, cx + 1, by, cz, 0xa88650); sv(L_ROCK, 0, g, cx, by + 1, cz, 0xb48f55); } else { sv(L_ROCK, 0, g, cx, by, cz, 0xcfae62); } break;
    case 'ember': if (roll < 0.5) { sv(L_ROCK, 0, g, cx, by, cz, 0x2c2327); sv(L_ROCK, 0, g, cx + 1, by, cz, 0x362a2e); sv(L_ROCK, 0, glow, cx, by + 1, cz, 0xff6a1f); } break;
  }
  return null;
}


// ---- 지형 디테일/소품 (타일 단위) ----
const TUFT = {
  grass: ['#3f9a3a', '#56b34c', '#2f7f33', '#7cc65a'], autumn: ['#b8782c', '#d49a3a', '#9a5a22'], swamp: ['#3a5a30', '#5a7a3a', '#2c4a2a'],
  dungeon: ['#4a5a48', '#3c4a3c'], snow: ['#ffffff', '#dfe9f4'], desert: ['#a8924a', '#c9ad5a', '#8e7a3c'], lava: ['#1c1518', '#2c2327'],
};
function decorateTile(g, glow, th, themeKey, cx0, ch, cz0, rng, occupied, isF, nbTops) {
  const tc = TUFT[themeKey] || TUFT.grass;
  // 절벽 가장자리: 윗면 색 턱(잔디/눈 처마) + 아래 바닥 돌
  const edges = [[-1, 0, 0], [1, 0, 1], [0, -1, 2], [0, 1, 3]];
  for (const [ex, ez, k] of edges) {
    const nt = nbTops[k]; if (nt === null || ch - nt < 2) continue;
    for (let i = 0; i < TILE; i++) {
      const vx = ex < 0 ? cx0 - 1 : ex > 0 ? cx0 + TILE : cx0 + i, vz = ez < 0 ? cz0 - 1 : ez > 0 ? cz0 + TILE : cz0 + i;
      if (rng() < 0.55) sv(L_DIRT, 0, g, vx, ch - 1, vz, shade(pick(th.top, rng()), 0.82 + rng() * 0.2));
      if (rng() < 0.22) { const bx = vx + ex, bz = vz + ez; sv(L_ROCK, 0, g, bx, nt, bz, shade(pick(th.stone, rng()), 1.0 + rng() * 0.3)); if (rng() < 0.4) sv(L_ROCK, 0, g, bx + (ex ? 0 : 1), nt, bz + (ex ? 1 : 0), shade(pick(th.stone, rng()), 0.9)); }
    }
  }
  if (occupied) return;
  if (themeKey === 'snow') {
    if (rng() < 0.25) { const x = cx0 + Math.floor(rng() * 3), z = cz0 + Math.floor(rng() * 3); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) sv(L_DIRT, 0, g, x + a, ch, z + b, 0xf4f8fc); sv(L_DIRT, 0, g, x, ch + 1, z, 0xffffff); }
    if (rng() < 0.035) { const x = cx0 + 1 + Math.floor(rng() * 2), z = cz0 + 1 + Math.floor(rng() * 2); for (let i = 0; i < 2 + Math.floor(rng() * 3); i++) sv(L_PLAIN, 0, glow, x, ch + i, z, 0x4aa8e8); }
    return;
  }
  if (themeKey === 'lava') {
    if (rng() < 0.3) { const x = cx0 + Math.floor(rng() * 4), z = cz0 + Math.floor(rng() * 4), h = 1 + Math.floor(rng() * 3); for (let i = 0; i < h; i++) sv(L_ROCK, 0, g, x, ch + i, z, shade(0x2c2327, 0.8 + rng() * 0.5)); if (rng() < 0.4) sv(L_PLAIN, 0, glow, x, ch + h, z, 0xff7a2a); }
    return;
  }
  const nT = isF ? 3 : 1 + Math.floor(rng() * 3);
  for (let i = 0; i < nT; i++) { // 풀/잔풀 다발
    if (rng() < 0.4) continue;
    const x = cx0 + Math.floor(rng() * 4), z = cz0 + Math.floor(rng() * 4), h = 1 + (rng() < 0.22 ? 1 : 0);
    const c = hx(tc[Math.floor(rng() * tc.length)]);
    for (let y = 0; y < h; y++) sv(L_PLAIN, 1, g, x, ch + y, z, shade(c, 0.9 + y * 0.12 + rng() * 0.1));
  }
  if (rng() < (isF ? 0.12 : 0.05)) { // 덤불
    const x = cx0 + 1 + Math.floor(rng() * 2), z = cz0 + 1 + Math.floor(rng() * 2), c = hx(th.canopy[Math.floor(rng() * th.canopy.length)]);
    sphere(g, x, ch + 1, z, 1.35, (a, y) => shade(c, 0.78 + (y + 2) * 0.07), rng, 0.1);
    if (themeKey === 'grass' && rng() < 0.5) sv(L_PLAIN, 1, g, x, ch + 3, z, 0xff7a9a);
  }
  if (rng() < 0.1) { // 바위 무리
    const x = cx0 + Math.floor(rng() * 3), z = cz0 + Math.floor(rng() * 3), c = pick(th.stone, rng());
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) sv(L_ROCK, 0, g, x + a, ch, z + b, shade(c, 1.0 + rng() * 0.25));
    sv(L_ROCK, 0, g, x, ch + 1, z, shade(c, 1.15)); if (rng() < 0.5) sv(L_ROCK, 0, g, x + 2, ch, z, shade(c, 0.95));
  }
}

// ---- 스테이지 빌드 ----
export function buildDiorama(stage, stageIdx, unitTiles = new Set(), opts = {}) {
  const CW = !!opts.cw;
  const th = THEMES[stage.theme];
  const W = stage.h[0].length, H = stage.h.length;
  const M = 1; // 테두리
  const X = W * TILE + M * 2, Z = H * TILE + M * 2, Y = BASE + 3 * STEP + 18;
  const g = createGrid(X, Y, Z), glow = createGrid(X, Y, Z);
  const rng = rngOf(stageIdx * 7919 + 13);
  const torches = [];
  const waterTiles = [];
  const frame = hx(th.frame);
  const tops = new Int16Array(W * H);

  // 바닥 판(플린스)
  for (let z = 0; z < Z; z++) for (let x = 0; x < X; x++) {
    sv(L_MASON, 0, g, x, 0, z, shade(frame, 0.8 + hash2(x, z, 3) * 0.2));
  }
  // 테두리 턱
  for (let z = 0; z < Z; z++) for (let x = 0; x < X; x++) {
    if (x < M || z < M || x >= X - M || z >= Z - M) for (let y = 1; y < 3; y++) sv(L_MASON, 0, g, x, y, z, shade(frame, 1.0 + hash2(x, z, y) * 0.25));
  }

  for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
    const ch = stageTop(stage, tx, ty); tops[ty * W + tx] = ch;
    const t = stage.map[ty]?.[tx] || '.';
    const isW = t === '~', isF = t === 'f';
    const checker = ((tx + ty) & 1) ? 1.0 : 0.94;
    for (let dz = 0; dz < TILE; dz++) for (let dx = 0; dx < TILE; dx++) {
      const vx = M + tx * TILE + dx, vz = M + ty * TILE + dz;
      for (let y = 1; y < ch; y++) {
        const d = ch - 1 - y;
        let hex;
        if (d === 0) {
          if (isW) hex = hx(th.water.bed);
          else if (isF) hex = pick(th.forest, hash2(vx, vz, 5));
          else hex = pick(th.top, hash2(vx, vz, 1));
          hex = shade(hex, checker * (0.96 + hash2(vx, vz, 9) * 0.08));
        } else if (d <= 1 + (hash2(vx, vz, 2) > 0.5 ? 1 : 0)) hex = pick(th.dirt, hash2(vx, y, vz));
        else { hex = pick(th.stone, hash2(vx, y, vz)); hex = shade(hex, 0.9 + ((y >> 1) % 3) * 0.05); }
        sv(d <= 1 + (hash2(vx, vz, 2) > 0.5 ? 1 : 0) ? L_DIRT : L_ROCK, 0, g, vx, y, vz, hex, true);
      }
    }
    if (isW) { waterTiles.push([tx, ty, ch]); continue; }
    const occupied = unitTiles.has(tx + ',' + ty);
    const cx0 = M + tx * TILE, cz0 = M + ty * TILE;
    if (isF && !occupied) {
      const n = th.tree === 'round' || th.tree === 'pine' ? 1 + (rng() < 0.45 ? 1 : 0) : 1;
      const spots = [[1 + Math.floor(rng() * 2), 1 + Math.floor(rng() * 2)], [rng() < 0.5 ? 0 : 3, rng() < 0.5 ? 0 : 3]];
      for (let i = 0; i < n; i++) placeTree(g, glow, th, cx0 + spots[i][0], ch, cz0 + spots[i][1], rng);
    } else if (!isF && !occupied && rng() < 0.2) {
      const r = placeDeco(g, glow, th, cx0 + Math.floor(rng() * 4), ch, cz0 + Math.floor(rng() * 4), rng);
      if (r === 'torch') torches.push([cx0, ch + 5, cz0]);
    }
    if (CW) {
      const nb = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => { const nx = tx + a, ny = ty + b; return nx < 0 || ny < 0 || nx >= W || ny >= H ? null : stageTop(stage, nx, ny); });
      decorateTile(g, glow, th, stage.theme, cx0, ch, cz0, rng, occupied, isF, nb);
    }
    // 용암 테마: 흑요석 갈라진 틈
    if (stage.theme === 'lava' && !isF && rng() < (CW ? 0.12 : 0.35)) setVox(glow, cx0 + Math.floor(rng() * 4), ch - 1, cz0 + Math.floor(rng() * 4), 0xff6a1f, true);
    if (stage.theme === 'dungeon' && !isF && !occupied && rng() < 0.04) {
      // 돌기둥
      const px = cx0 + 1, pz = cz0 + 1, hh = 6;
      for (let i = 0; i < hh; i++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) sv(L_MASON, 0, g, px + a, ch + i, pz + b, shade(0x7a7682, 0.9 + i * 0.03));
      setVox(glow, px, ch + hh, pz, 0xffb347); torches.push([px, ch + hh, pz]);
    }
  }
  // 눈 테마: 위가 비어 있는 상단 복셀에 눈 덮개 한 겹 (나무 윗부분 제외)
  const geoMain = buildGeometry(g, { vs: VS, ao: 0.85 });
  const geoGlow = buildGeometry(glow, { vs: VS, ao: 0.4, gain: CW ? 1.0 : 1.7, emis: CW ? (stage.theme === 'lava' ? 0.1 : 0.22) : 0 });

  const group = new THREE.Group();
  const MT = CW ? cwMaterials() : null;
  const matMain = CW ? MT.world : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  const mesh = new THREE.Mesh(geoMain, matMain); mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh);
  const glowMesh = new THREE.Mesh(geoGlow, CW ? MT.world : new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  group.add(glowMesh);

  // 물/용암/얼음
  let waterMesh = null; const waterMat = [];
  if (waterTiles.length) {
    const pos = [], col = [], idx = [], nor = [], wuv = [], wsf = [];
    const base = new THREE.Color(th.water.color);
    const isLava = th.water.kind === 'lava';
    waterTiles.forEach(([tx, ty, ch]) => {
      const sy = (ch + 1.4) * VS;
      for (let dz = 0; dz < TILE; dz++) for (let dx = 0; dx < TILE; dx++) {
        const vx = M + tx * TILE + dx, vz = M + ty * TILE + dz;
        const k = 0.82 + hash2(vx, vz, 11) * 0.36;
        const c = base.clone().multiplyScalar(isLava ? k * 1.1 : k);
        if (isLava && hash2(vx, vz, 12) > 0.8) c.set('#ffd25a').multiplyScalar(1.2);
        const s = pos.length / 3;
        pos.push(vx * VS, sy, vz * VS, vx * VS, sy, (vz + 1) * VS, (vx + 1) * VS, sy, (vz + 1) * VS, (vx + 1) * VS, sy, vz * VS);
        for (let i = 0; i < 4; i++) { nor.push(0, 1, 0); col.push(c.r, c.g, c.b); }
        for (const [a, b] of [[0, 0], [0, 1], [1, 1], [1, 0]]) { wuv.push((vx + a) * VS * 1.2, (vz + b) * VS * 1.2); wsf.push(0, 0.2, 0.25, 0); }
        idx.push(s, s + 1, s + 2, s, s + 2, s + 3);
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(wuv, 2));
    geo.setAttribute('aSurf', new THREE.Float32BufferAttribute(wsf, 4));
    geo.setIndex(idx);
    const m = CW ? MT.water : isLava
      ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
      : new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: th.water.opacity, roughness: 0.15, metalness: 0.05, depthWrite: false });
    waterMesh = new THREE.Mesh(geo, m); waterMesh.receiveShadow = !isLava; waterMesh.renderOrder = 2;
    group.add(waterMesh); if (!CW) waterMat.push(m);
  }

  if (CW) {
    const k = th.water.kind, sw = stage.theme === 'swamp' ? 3 : k === 'lava' ? 2 : k === 'ice' ? 1 : 0;
    const wc = new THREE.Color(th.water.color);
    SH.uWat.value.set(sw, sw === 2 ? 1 : sw === 1 ? 0 : 1, sw === 2 ? 1.5 : 1, sw === 2 ? 0.5 : 0);
    if (sw === 2) { SH.uWatA.value.set(0.22, 0.02, 0); SH.uWatB.value.set(0.03, 0.026, 0.03); }
    else if (sw === 1) { SH.uWatA.value.set(wc.r * 0.35, wc.g * 0.35, wc.b * 0.35); SH.uWatB.value.set(0.75, 0.85, 0.95); }
    else if (sw === 3) { SH.uWatA.value.set(0.05, 0.1, 0.06); SH.uWatB.value.set(0.2, 0.3, 0.1); }
    else { SH.uWatA.value.set(wc.r * 0.3, wc.g * 0.3, wc.b * 0.3); SH.uWatB.value.set(0.3, 0.4, 0.5); }
    SH.uSky.value.set(wc.r * 0.08, wc.g * 0.1, wc.b * 0.12);
    if (stage.theme === 'snow') { SH.uCover.value.set(1, 0.5, 0.34, 0.8); SH.uCoverCol.value.set(0.9, 0.93, 0.97); SH.uCoverP.value.set(0.74, 0.85, 0.32, 0); }
    else SH.uCover.value.set(0, 0.55, 0.3, 0.5);
  }
  // 중심 정렬
  const wW = X * VS, wD = Z * VS;
  group.position.set(-wW / 2, 0, -wD / 2);

  // 조명점 (횃불/용암)
  const lights = [];
  if (th.lights === 'torch') torches.slice(0, 6).forEach(([x, y, z]) => { const l = new THREE.PointLight(0xffa24a, 5, 5, 1.6); l.position.set(x * VS, y * VS + 0.3, z * VS); group.add(l); lights.push(l); });
  if (th.lights === 'lava' && waterTiles.length) {
    const step = Math.max(1, Math.floor(waterTiles.length / 5));
    for (let i = 0; i < waterTiles.length && lights.length < 5; i += step) { const [tx, ty, ch] = waterTiles[i]; const l = new THREE.PointLight(0xff6a2a, 9, 6.5, 1.5); l.position.set((M + tx * TILE + 2) * VS, (ch + 4) * VS, (M + ty * TILE + 2) * VS); group.add(l); lights.push(l); }
  }

  // 타일 좌표 -> 로컬 월드 좌표
  const tileCenter = (tx, ty) => new THREE.Vector3((M + tx * TILE + TILE / 2) * VS - wW / 2, tops[ty * W + tx] * VS, (M + ty * TILE + TILE / 2) * VS - wD / 2);
  const topAt = (tx, ty) => tops[ty * W + tx];
  return { group, tileCenter, topAt, W, H, size: [wW, wD], th, waterMat, lights, isLava: th.water.kind === 'lava', maxTop: Math.max(...tops) };
}

// ---- 하늘/파티클 ----
export function skyTexture(th) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]); x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeParticles(th, size) {
  const N = th.particle === 'snow' ? 260 : th.particle === 'dust' ? 90 : 120;
  const geo = new THREE.BufferGeometry();
  const arr = new Float32Array(N * 3), seed = new Float32Array(N);
  const R = Math.max(size[0], size[1]) * 0.62;
  for (let i = 0; i < N; i++) { arr[i * 3] = (Math.random() - 0.5) * 2 * R; arr[i * 3 + 1] = Math.random() * 6; arr[i * 3 + 2] = (Math.random() - 0.5) * 2 * R; seed[i] = Math.random() * 100; }
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const colors = { pollen: 0xfff3a8, leaf: 0xe8892d, firefly: 0xc9ff7a, dust: 0xffe9c0, snow: 0xffffff, ember: 0xff8a3a }[th.particle] || 0xffffff;
  const m = new THREE.PointsMaterial({ color: colors, size: th.particle === 'snow' ? 0.07 : 0.09, sizeAttenuation: true, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false });
  const pts = new THREE.Points(geo, m);
  pts.frustumCulled = false;
  const kind = th.particle;
  pts.userData.update = (t, dt) => {
    const a = geo.attributes.position.array;
    for (let i = 0; i < N; i++) {
      const s = seed[i]; let y = a[i * 3 + 1];
      if (kind === 'snow') { y -= dt * 0.5; a[i * 3] += Math.sin(t + s) * dt * 0.1; }
      else if (kind === 'ember') { y += dt * (0.4 + (s % 1) * 0.5); a[i * 3] += Math.sin(t * 0.8 + s) * dt * 0.15; }
      else if (kind === 'leaf') { y -= dt * 0.28; a[i * 3] += Math.sin(t * 0.9 + s) * dt * 0.28; a[i * 3 + 2] += Math.cos(t * 0.7 + s) * dt * 0.12; }
      else { y += Math.sin(t * 0.6 + s) * dt * 0.12; a[i * 3] += Math.sin(t * 0.3 + s) * dt * 0.1; a[i * 3 + 2] += Math.cos(t * 0.25 + s * 2) * dt * 0.1; }
      if (y < 0) y = 6; if (y > 6) y = 0;
      a[i * 3 + 1] = y;
    }
    geo.attributes.position.needsUpdate = true;
    if (kind === 'firefly') m.opacity = 0.55 + 0.4 * Math.sin(t * 2);
  };
  return pts;
}
