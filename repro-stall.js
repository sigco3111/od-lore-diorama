// 위임 자동전투 교착 재현 케이스 (결정론). 고정 편성/레벨로 첫 접촉 턴과 마무리 턴을 분리 측정.
const C = require('./src/core.js');
const CASES = [{ stage: 21, squad: ['shadowknight','highpriest','royalguard','wizard'], lv: 30 }, { stage: 25, squad: ['shadowknight','highpriest','royalguard','wizard'], lv: 30 }, { stage: 39, squad: ['shadowknight','highpriest','royalguard','wizard'], lv: 30 }];
for (const cs of CASES) {
  const s = C.newSave(); s.costCap = 99; for (const id of C.PLAYABLE) s.levels[id] = cs.lv; s.squad = cs.squad;
  const b = C.newBattle(s, cs.stage - 1); let n = 0, first = null, kills = [], prev = b.units.filter((u) => u.team === 'E').length;
  while (!b.over && n++ < 3000) {
    C.aiStep(b);
    if (first === null && b.units.some((u) => u.hp < u.maxhp)) first = b.count;
    const e = b.units.filter((u) => u.team === 'E' && u.hp > 0).length; if (e < prev) { kills.push(b.count); prev = e; }
  }
  console.log(`stage ${cs.stage} ${b.W}x${b.H} result=${b.over} turns=${b.count} firstContact=${first} killTurns=${kills.join(',')}`);
  if (!b.over) console.log(b.units.filter((u) => u.hp > 0).map((u) => `${u.team}:${u.id}@${u.x},${u.y} hp${u.hp}/${u.maxhp}`).join(' | '));
}
