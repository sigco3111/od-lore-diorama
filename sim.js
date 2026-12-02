// 전체 진행 시뮬레이션: 신규 세이브로 8개 스테이지를 순서대로 공략 가능한지 검증
const C=require('./src/core.js');const s=C.newSave();let log=[];
for(let round=0;round<300;round++){
  let st=C.STAGES.map((_,i)=>i).find(i=>!s.cleared[i]); if(st===undefined) break;
  const pool=C.PLAYABLE.filter(i=>C.isUnlocked(s,i)&&(s.levels[i]||0)>=1).sort((a,b)=>(C.CLASSES[b].tier-C.CLASSES[a].tier)||((s.levels[b]||0)-(s.levels[a]||0)));
  s.squad=[];for(const id of pool){if(s.squad.length<4&&C.squadCost(s.squad)+C.CLASSES[id].cost<=s.costCap)s.squad.push(id);}
  const b=C.newBattle(s,st);let n=0;while(!b.over&&n++<800)C.aiStep(b);
  const r=C.finish(s,b);
  let guard=0;while(guard++<50){const c=C.PLAYABLE.filter(i=>C.isUnlocked(s,i)).sort((a,b)=>((s.levels[a]||0)-(s.levels[b]||0)));let ok=false;for(const i of c){if(C.levelUp(s,i)){ok=true;break;}}if(!ok)break;}
  log.push(`r${round} st${st+1} ${b.over} t${b.count} gold${s.gold} cap${s.costCap}`);
  if(round%10==0||b.over==="win"||b.count>100) console.log(log[log.length-1]);
}
console.log('cleared stages:',Object.keys(s.cleared).length,'/'+C.STAGES.length+' levels',JSON.stringify(s.levels));
// 투기장 검증: 최종 세이브(최강 편성)로 10단계 순서대로 시도
if(process.env.COLO||true){const pool=C.PLAYABLE.filter(i=>C.isUnlocked(s,i)).sort((a,b)=>(C.CLASSES[b].tier-C.CLASSES[a].tier)||((s.levels[b]||0)-(s.levels[a]||0)));
 s.squad=[];for(const id of pool){if(s.squad.length<4&&C.squadCost(s.squad)+C.CLASSES[id].cost<=s.costCap)s.squad.push(id);}
 for(const c of C.COLO){const b=C.newBattle(s,c.stage,c.bonus);let n=0;while(!b.over&&n++<800)C.aiStep(b);const r=C.finish(s,b);console.log('colo',c.round,'st'+(c.stage+1),'+'+c.bonus,b.over,'t'+b.count,'gold',r.gold,r.first?'first':'');}
 console.log('colo cleared',Object.keys(s.colo||{}).length,'achv',C.achDone(s).length+'/'+C.ACH.length);}
