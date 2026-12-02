import * as THREE from 'three';
import { buildDiorama, skyTexture, makeParticles, VS } from './diorama.js';
import { UnitActor, textureReady } from './units.js';

export function unitLabel(data, id, team) {
  const c = data.classes[id];
  return { name: window.I18N ? window.I18N.n(c.name) : c.name, sprite: `${c.sprite}_${team === 'P' ? 'p' : 'e'}` };
}

/** 한 스테이지의 3D 장면. unitMode: 'sprite' | 'voxel' | 'none' */
export function createStageScene(data, stageIdx, { unitMode = 'sprite', showSquad = true, particles = true, thumb = false, cw = false } = {}) {
  const stage = data.stages[stageIdx];
  const scene = new THREE.Scene();
  const th = null;
  const unitTiles = new Set();
  stage.player.forEach((p) => unitTiles.add(p[0] + ',' + p[1]));
  stage.enemy.forEach((e) => unitTiles.add(e[2] + ',' + e[3]));
  const dio = buildDiorama(stage, stageIdx, unitTiles, { cw });
  const T = dio.th;
  scene.background = skyTexture(T);
  scene.fog = new THREE.FogExp2(new THREE.Color(T.fog), T.fogD);
  scene.add(dio.group);

  // 조명
  const hemi = new THREE.HemisphereLight(new THREE.Color(T.hemi[0]), new THREE.Color(T.hemi[1]), T.hemi[2]);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(new THREE.Color(T.sun), T.sunI);
  sun.position.set(...T.pos); sun.castShadow = true;
  const ext = Math.max(dio.size[0], dio.size[1]) * 0.78;
  Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 60 });
  sun.shadow.mapSize.set(thumb ? 1024 : 2048, thumb ? 1024 : 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.5;
  scene.add(sun); scene.add(sun.target);
  if (cw) { // 역광/채움: 그림자 쪽을 차가운 색으로 살려 형태를 읽히게 함
    const rim = new THREE.DirectionalLight(new THREE.Color(T.hemi[0]).lerp(new THREE.Color(0x6a88ff), 0.5), 0.55);
    rim.position.set(-T.pos[0] * 1.2, T.pos[1] * 0.6, -T.pos[2] * 1.4); scene.add(rim);
  }

  // 바닥 그림자(받침대 아래)
  const plate = new THREE.Mesh(new THREE.CircleGeometry(Math.max(...dio.size) * 0.9, 48), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.0 }));
  plate.visible = false; scene.add(plate);

  // 유닛
  const actors = [];
  const squad = data.squad;
  const addUnit = (id, team, tx, ty) => {
    const { name, sprite } = unitLabel(data, id, team);
    const a = new UnitActor(sprite, team, name);
    a.unit = { id, team, name, tx, ty };
    const p = dio.tileCenter(tx, ty);
    a.root.position.copy(p);
    scene.add(a.root);
    actors.push(a);
  };
  stage.player.forEach((p, i) => { if (showSquad && squad[i]) addUnit(squad[i], 'P', p[0], p[1]); });
  stage.enemy.forEach((e) => addUnit(e[0], 'E', e[2], e[3]));
  const lvOf = new Map(); stage.enemy.forEach((e) => lvOf.set(e[2] + ',' + e[3], e[1]));
  actors.forEach((a) => { if (a.unit.team === 'E') a.unit.lv = lvOf.get(a.unit.tx + ',' + a.unit.ty); });

  let pts = null;
  if (particles) { pts = makeParticles(T, dio.size); scene.add(pts); }

  const api = {
    scene, stage, dio, theme: T, actors, sun, hemi,
    async setUnitMode(m) { await Promise.all(actors.map((a) => a.setMode(m))); },
    ready: () => Promise.all(actors.map((a) => textureReady(a.file))),
    update(camera, t, dt) {
      actors.forEach((a) => a.update(camera, t));
      if (pts) pts.userData.update(t, dt);
      if (!cw && dio.isLava) { dio.waterMat.forEach((m) => { const k = 0.92 + 0.12 * Math.sin(t * 1.3); m.color.setScalar(k); }); }
      else if (!cw) dio.waterMat.forEach((m) => { m.opacity = T.water.opacity + 0.04 * Math.sin(t * 0.9); });
      dio.lights.forEach((l, i) => { l.intensity = (l.userData.base ??= l.intensity) * (0.9 + 0.12 * Math.sin(t * 7 + i * 1.7) + 0.05 * Math.sin(t * 13 + i)); });
    },
    dispose() {
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && !o.userData.shared) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => m.dispose()); } });
      scene.background?.dispose?.();
      sun.shadow.map?.dispose();
    },
  };
  return api;
}
