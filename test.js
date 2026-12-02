const C = require('./src/core.js');
const save = C.newSave();
let fails = 0;
function run(stage, maxSteps = 600) {
  const b = C.newBattle(save, stage); let n = 0;
  while (!b.over && n++ < maxSteps) { if (!C.aiStep(b)) { if (b.turn && n > maxSteps - 2) break; } }
  return b;
}
for (let s = 0; s < 3; s++) {
  const b = run(s); console.log('stage', s, b.over, 'count', b.count, 'P alive', C.alive(b,'P').length, 'E alive', C.alive(b,'E').length);
  if (!b.over) fails++;
  if (b.over === 'win') { console.log(C.finish(save, b)); }
}
// 해금/성장 검증
const sv = C.newSave(); sv.gold = 999;
console.log('rogue unlocked?', C.isUnlocked(sv, 'rogue'));
while (!C.isUnlocked(sv, 'rogue')) { C.levelUp(sv, 'soldier'); C.levelUp(sv, 'archer'); }
console.log('rogue unlocked after growth?', C.isUnlocked(sv, 'rogue'), sv.levels);
console.log('squad valid', C.squadValid(C.newSave()));
process.exit(fails ? 1 : 0);
