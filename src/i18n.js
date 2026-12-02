// 한국어/English 전환. 기본은 한국어. 선택값은 localStorage 'od-lore-lang'에만 저장하고 세이브 데이터는 건드리지 않는다.
// 게임 데이터(클래스/스킬/스테이지 이름)는 한국어 원문이 내부 키로 남고, 화면에 보일 때만 I18N.n()으로 영어로 바꾼다.
// 그래서 스킬 이펙트 연결과 세이브는 언어와 무관하게 똑같이 동작한다.
(function (root) {
  const KEY = 'od-lore-lang';
  let lang = 'ko';
  try { if (root.localStorage && root.localStorage.getItem(KEY) === 'en') lang = 'en'; } catch (e) { /* ignore */ }

  // 데이터 이름 사전 (한국어 키 -> 영어)
  const D = {
    // 클래스
    '병사': 'Soldier', '궁수': 'Archer', '척후병': 'Scout', '도적': 'Rogue', '치유사': 'Healer', '용사': 'Hero', '저격수': 'Sniper', '마법사': 'Mage', '기사': 'Knight', '닌자': 'Ninja', '연금술사': 'Alchemist', '신전기사': 'Templar', '포수': 'Gunner', '강령술사': 'Necromancer', '악몽': 'Nightmare', '암살자': 'Assassin', '신관': 'Cleric', '성기사': 'Paladin', '공성병': 'Siege Engineer', '소환사': 'Summoner', '신성기사': 'Holy Knight', '그림자 기사': 'Shadow Knight', '대사제': 'High Priest', '왕실 근위대': 'Royal Guard', '위저드': 'Wizard',
    // 몬스터
    '슬라임': 'Slime', '박쥐': 'Bat', '늑대': 'Wolf', '고블린': 'Goblin', '스켈레톤': 'Skeleton', '좀비': 'Zombie', '유령': 'Ghost', '독거미': 'Venom Spider', '멧돼지': 'Boar', '오크': 'Orc', '하피': 'Harpy', '리저드맨': 'Lizardman', '독버섯': 'Toadstool', '골렘': 'Golem', '임프': 'Imp', '미믹': 'Mimic', '전갈': 'Scorpion', '트렌트': 'Treant', '미노타우로스': 'Minotaur', '가고일': 'Gargoyle', '레이스': 'Wraith', '오거': 'Ogre', '늑대인간': 'Werewolf', '리치': 'Lich', '샐러맨더': 'Salamander', '얼음 정령': 'Ice Elemental', '뇌조': 'Thunderbird', '나가': 'Naga', '사이클롭스': 'Cyclops', '키메라': 'Chimera', '와이번': 'Wyvern', '마족': 'Demon', '히드라': 'Hydra', '드래곤': 'Dragon', '베히모스': 'Behemoth',
    // 스킬
    '강타': 'Heavy Strike', '탐색': 'Scout Strike', '자가치유': 'Self Heal', '속사': 'Rapid Shot', '독화살': 'Poison Arrow', '불화살': 'Fire Arrow', '회심': 'Critical Shot', '다리 조준': 'Leg Shot', '멀티샷': 'Multishot', '모래뿌리기': 'Sand Throw', '급소찌르기': 'Vital Stab', '혼란': 'Confusion', '치유': 'Heal', '마법 치유': 'Magic Heal', '집단 치유': 'Group Heal', '치명타': 'Critical Hit', '밀치기': 'Shove', '본능 방어': 'Instinct Guard', '탄약 수집': 'Ammo Scavenge', '정밀 사격': 'Precision Shot', '헤드샷': 'Headshot', '번개': 'Lightning', '얼음': 'Ice', '화염구': 'Fireball', '돌진': 'Charge', '번개 찌르기': 'Lightning Thrust', '독검': 'Poison Blade', '표창': 'Shuriken', '그림자 붙잡기': 'Shadow Grasp', '독약': 'Poison Potion', '냉기약': 'Frost Potion', '회복약': 'Healing Potion', '자기 치유': 'Self Mending', '회오리 베기': 'Whirlwind Slash', '죽음의 숨결': 'Breath of Death', '연발 사격': 'Rapid Fire', '독포': 'Poison Cannon', '융단폭격': 'Carpet Bombing', '해골 소환': 'Summon Skeleton', '좀비 소환': 'Summon Zombie', '악마 소환': 'Summon Demon', '죽음의 촉수': 'Tentacles of Death', '흡수': 'Absorb', '죽음': 'Death', '칼춤': 'Blade Dance', '은신 일격': 'Stealth Strike', '총 치유': 'Total Heal', '마법 수호': 'Magic Ward', '부활의 마법': 'Revival Magic', '광역 치유': 'Area Heal', '광역 돌격': 'Area Charge', '광역 보호': 'Area Protection', '지뢰': 'Landmine', '포탑': 'Turret', '요새': 'Fortress', '요정 소환': 'Summon Fairy', '여왕 소환': 'Summon Queen', '용 소환': 'Summon Dragon', '화려한 일격': 'Brilliant Strike', '천상의 숨결': 'Heavenly Breath', '천사 강림': 'Angel Descent', '게 끌기': 'Crab Drag', '천사 추락': 'Angel Fall', '신의 축복': 'Divine Blessing', '설득': 'Persuasion', '기적': 'Miracle', '전송': 'Teleport', '수호 방패': 'Guardian Shield', '마법 반사': 'Magic Reflect', '지진': 'Earthquake', '기습': 'Ambush', '유성우': 'Meteor Shower',
    '흡착': 'Cling', '재생': 'Regenerate', '흡혈': 'Blood Drain', '급강하': 'Dive', '물어뜯기': 'Maul', '하울링': 'Howl', '난타': 'Pummel', '훔치기': 'Steal', '뼈베기': 'Bone Slash', '방패치기': 'Shield Bash', '악취': 'Stench', '썩은손': 'Rotting Hand', '원한': 'Grudge', '영혼흡수': 'Soul Drain', '독니': 'Venom Fang', '거미줄': 'Web', '들이받기': 'Ram', '전투함성': 'War Cry', '발톱': 'Claw', '깃털폭풍': 'Feather Storm', '창찌르기': 'Spear Thrust', '꼬리치기': 'Tail Swipe', '포자': 'Spores', '독안개': 'Poison Mist', '주먹질': 'Punch', '유혹': 'Allure', '깨물기': 'Bite', '혀 채찍': 'Tongue Lash', '독침': 'Poison Sting', '집게': 'Pincers', '가지휘두르기': 'Branch Swing', '광합성': 'Photosynthesis', '도끼질': 'Axe Chop', '분노': 'Rage', '석화': 'Petrify', '죽음의 손': 'Hand of Death', '공포': 'Terror', '몽둥이': 'Club', '대지강타': 'Earth Smash', '광폭': 'Berserk', '월광': 'Moonlight', '죽음의 화살': 'Arrow of Death', '사령폭발': 'Necro Blast', '화염숨결': 'Flame Breath', '불꽃': 'Flame', '빙창': 'Ice Lance', '눈보라': 'Blizzard', '낙뢰': 'Thunderbolt', '삼지창': 'Trident', '물의 치유': 'Water Healing', '바위던지기': 'Rock Throw', '지축': 'Ground Shake', '삼중공격': 'Triple Attack', '독 숨결': 'Poison Breath', '꼬리독침': 'Tail Venom Sting', '급습': 'Raid', '지옥불': 'Hellfire', '영혼약탈': 'Soul Plunder', '세 머리 공격': 'Three-Head Attack', '용의 숨결': 'Dragon Breath', '짓밟기': 'Trample', '대지분쇄': 'Earth Crush',
    // 스테이지 이름 (번호 뒤)
    '초원의 첫 전투': 'First Battle on the Plains', '숲길 매복': 'Forest Road Ambush', '강변의 수문장': 'Gatekeeper of the Riverbank', '고지대 쟁탈전': 'Battle for the High Ground', '늪지의 저격수': 'Snipers of the Marsh', '어둠의 의식': 'Ritual of Darkness', '성기사의 시련': "Paladin's Trial", '재기의 관문': 'Gateway of Revival', '쌍봉 요새': 'Twin Peak Fortress', '물길 삼거리': 'Waterway Junction', '숲의 매복': 'Ambush in the Woods', '재기의 성문': 'Gate of Revival', '슬라임 늪': 'Slime Swamp', '박쥐 동굴': 'Bat Cave', '늑대 사냥터': 'Wolf Hunting Ground', '고블린 야영지': 'Goblin Camp', '해골 묘지': 'Skeleton Graveyard', '좀비 마을': 'Zombie Village', '거미 숲': 'Spider Forest', '오크 두목의 소굴': "Orc Chieftain's Den", '독버섯 습지': 'Toadstool Wetlands', '멧돼지 돌격대': 'Boar Charge Squad', '하피의 절벽': "Harpy Cliffs", '리저드맨 전초기지': 'Lizardman Outpost', '골렘 광산': 'Golem Mine', '임프의 장난': "Imp's Mischief", '사막의 전갈': 'Desert Scorpions', '트렌트의 숲': "Treant Forest", '가고일 성당': 'Gargoyle Cathedral', '레이스의 안개': 'Wraith Mist', '오거 협곡': 'Ogre Canyon', '미노타우로스 미궁': 'Minotaur Labyrinth', '늑대인간의 달밤': "Werewolf's Moonlit Night", '불의 계곡': 'Valley of Fire', '얼음 동굴': 'Ice Cave', '뇌조의 둥지': "Thunderbird's Nest", '리치의 서고': "Lich's Library", '나가의 신전': 'Naga Temple', '사이클롭스의 대장간': "Cyclops' Forge", '키메라 연구소': 'Chimera Laboratory',
    // 지형/테마
    '평지': 'Plains', '숲': 'Forest', '물': 'Water', '용암': 'Lava', '얼음 호수': 'Ice Lake', '초원': 'Grassland', '가을': 'Autumn', '늪': 'Swamp', '던전': 'Dungeon', '설원': 'Snowfield', '사막': 'Desert',
    // 업적 (이름)
    '첫 승리': 'First Victory', '초원을 벗어나다': 'Beyond the Plains', '전장의 일원': 'Member of the Battlefield', '재기의 부대': 'Squad of Revival', '불꽃과 서리를 넘어': 'Beyond Fire and Frost', '최후의 시련': 'The Final Trial', '승진': 'Promotion', '지휘관': 'Commander', '사령관': 'Supreme Commander', '재기의 대장군': 'Grand General of Revival', '클래스 수집가 I': 'Class Collector I', '클래스 수집가 II': 'Class Collector II', '전직의 끝': 'End of the Class Path', '숙련자': 'Adept', '마스터': 'Master', '몬스터 학자 I': 'Monster Scholar I', '몬스터 학자 II': 'Monster Scholar II', '사냥꾼': 'Hunter', '학살자': 'Slayer', '도전자': 'Challenger', '백전노장': 'Veteran of a Hundred Battles', '투기장 입문': 'Arena Initiate', '투기장의 왕': 'King of the Arena', '무한 투기장 I': 'Endless Arena I', '무한 투기장 II': 'Endless Arena II', '부자': 'Rich',
    // 업적 (설명)
    '전투에서 처음 승리': 'Win your first battle', '스테이지 5개 클리어': 'Clear 5 stages', '스테이지 10개 클리어': 'Clear 10 stages', '스테이지 20개 클리어': 'Clear 20 stages', '스테이지 30개 클리어': 'Clear 30 stages', '스테이지 40개 전부 클리어': 'Clear all 40 stages', '랭크 5 달성': 'Reach rank 5', '랭크 10 달성': 'Reach rank 10', '랭크 20 달성': 'Reach rank 20', '랭크 30(최대) 달성': 'Reach rank 30 (max)', '클래스 5종 해금': 'Unlock 5 classes', '클래스 12종 해금': 'Unlock 12 classes', '클래스 25종 전부 해금': 'Unlock all 25 classes', '클래스 하나를 최대 레벨까지': 'Max out one class', '클래스 5종을 최대 레벨까지': 'Max out 5 classes', '몬스터 10종 조우': 'Encounter 10 monsters', '몬스터 35종 전부 조우': 'Encounter all 35 monsters', '적 100기 처치': 'Defeat 100 enemies', '적 500기 처치': 'Defeat 500 enemies', '도전 모드 5회 승리': 'Win 5 Challenge battles', '전투 100회 승리': 'Win 100 battles', '투기장 3단계 돌파': 'Clear Arena round 3', '투기장 10단계 전부 돌파': 'Clear all 10 Arena rounds', '투기장 20단계 돌파': 'Clear Arena round 20', '투기장 30단계 돌파': 'Clear Arena round 30', '골드 10,000 보유': 'Hold 10,000 gold',
    // 챕터/스토리 제목
    '제1장 · 재기의 서막': 'Chapter 1 · Dawn of Revival', '제2장 · 어둠의 잔재': 'Chapter 2 · Remnants of Darkness', '제3장 · 균열의 땅': 'Chapter 3 · The Fractured Land', '제4장 · 불과 서리': 'Chapter 4 · Fire and Frost', '제5장 · 최후의 시련': 'Chapter 5 · The Final Trial',
    '프롤로그 · 무너진 왕국': 'Prologue · The Fallen Kingdom', '에필로그 · 재기': 'Epilogue · Revival',
    // 스토리 대사
    '왕국 알데아는 하루아침에 무너졌다. 성은 불탔고, 군대는 흩어졌다.': 'The kingdom of Aldea fell overnight. The castle burned and the army scattered.',
    '살아남은 것은 단장 카일, 궁수 리나, 마법사 에리스, 그리고 이름 없는 병사들뿐이었다.': 'Only Captain Kyle, the archer Rina, the mage Eris, and a handful of nameless soldiers survived.',
    '카일: "끝난 게 아니야. 우리가 서 있는 한, 이 부대는 다시 일어선다."': 'Kyle: "It\'s not over. As long as we\'re standing, this squad will rise again."',
    '재기의 부대. 폐허 위에서, 그들의 첫 번째 원정이 시작된다.': 'The Squad of Revival. Amid the ruins, their first expedition begins.',
    '가을빛 초원 너머, 국경 마을의 수문장이 도움을 청해 왔다. 도적과 고블린 때문에 길이 막혔다고 한다.': 'Beyond the autumn-colored plains, the gatekeeper of a border village has called for help. Bandits and goblins are said to have blocked the road.',
    '리나: "작은 마을부터 지켜야 사람들이 우리를 믿어요."': 'Rina: "We have to protect the small villages first. That\'s how people will come to trust us."',
    '카일: "좋아. 첫 전투다. 한 명도 잃지 말자."': 'Kyle: "All right. This is our first battle. Let\'s not lose a single one of us."',
    '마을을 구한 부대는 소문을 따라 늪지와 옛 요새로 향했다. 이곳엔 왕국이 무너질 때 풀려난 어둠이 아직 남아 있다.': 'Having saved the village, the squad followed the rumors to the marshes and an old fortress. The darkness released when the kingdom fell still lingers here.',
    '에리스: "마력이 이상해요. 누군가 이 땅의 괴물들을 일부러 깨우고 있어요."': 'Eris: "The magic feels wrong. Someone is waking the monsters of this land on purpose."',
    '카일: "배후를 찾아야 한다. 횃불을 꺼뜨리지 마."': 'Kyle: "We need to find who\'s behind this. Don\'t let the torches go out."',
    '대지가 갈라지고, 하늘에는 바위 조각이 떠 있다. 균열 속에서 거미와 오크 부족이 쏟아져 나오고 있었다.': 'The earth has split open and shards of rock float in the sky. Spiders and orc tribes were pouring out of the rifts.',
    '리나: "이건 자연재해가 아니에요. 누군가 땅을 찢었어요."': 'Rina: "This is no natural disaster. Someone tore the ground apart."',
    '에리스: "균열의 중심에서 같은 마력이 느껴져요. 왕국을 무너뜨린 그 힘이에요."': 'Eris: "I can feel the same magic at the center of the rifts. It\'s the power that destroyed the kingdom."',
    '화염의 사막과 얼어붙은 성당, 서로 다른 두 땅이 한 지점에서 맞닿아 있다. 괴물들의 힘이 눈에 띄게 강해졌다.': 'A burning desert and a frozen cathedral, two different lands, meet at a single point. The monsters have grown noticeably stronger.',
    '카일: "여기서부터는 한 번의 실수가 부대의 끝이다. 편성을 다시 확인하자."': 'Kyle: "From here on, one mistake could be the end of the squad. Let\'s double-check our formation."',
    '리나: "불과 서리 모두 넘어서 가요. 우리에겐 돌아갈 곳이 있잖아요."': 'Rina: "Let\'s get through both fire and frost. We have a place to return to, don\'t we?"',
    '폭풍 속에 솟은 탑. 모든 균열과 괴물의 근원, 잿빛 연금술사 모르간의 연구소가 눈앞에 있다.': 'A tower rising in the storm. The source of every rift and monster, the laboratory of the ashen alchemist Morgan, lies before them.',
    '에리스: "그는 왕국의 금단 연구로 괴물을 만들어 왔어요. 이제 끝낼 수 있어요."': 'Eris: "He has been making monsters from the kingdom\'s forbidden research. We can end it now."',
    '카일: "모두 여기까지 와 줘서 고맙다. 마지막이다. 가자!"': 'Kyle: "Thank you all for coming this far. This is the last one. Let\'s go!"',
    '연구소의 마지막 불이 꺼지고, 하늘을 덮던 폭풍이 걷혔다. 괴물들은 더 이상 깨어나지 않았다.': 'The last fire in the laboratory went out and the storm covering the sky cleared. The monsters no longer awoke.',
    '왕국은 아직 폐허지만, 사람들이 하나둘 돌아와 성벽을 다시 쌓기 시작했다.': 'The kingdom is still in ruins, but people have come back one by one and begun rebuilding the walls.',
    '카일: "이건 시작일 뿐이야. 하지만 이번엔, 우리가 함께야."': 'Kyle: "This is only the beginning. But this time, we\'re together."',
    '재기의 부대는 새로운 아침 속으로 걸어 나갔다. - 끝 -': 'The Squad of Revival walked out into a new morning. - The End -',
  };

  const L = (ko, en) => (lang === 'en' && en !== undefined ? en : ko);
  // 데이터 이름: 한국어 키를 영어로. 스테이지 "N. 이름"은 번호를 유지한다. 사전에 없으면 원문 그대로.
  const n = (ko) => {
    if (lang !== 'en' || typeof ko !== 'string') return ko;
    if (D[ko] !== undefined) return D[ko];
    const m = /^(\d+)\.\s*(.+)$/.exec(ko);
    if (m && D[m[2]] !== undefined) return m[1] + '. ' + D[m[2]];
    return ko;
  };
  const GRP = { M: ['근접', 'Melee'], A: ['궁병', 'Archer'], G: ['마법', 'Magic'], R: ['도적', 'Rogue'], H: ['신성', 'Holy'] };
  const grp = (g) => (GRP[g] ? GRP[g][lang === 'en' ? 1 : 0] : '');
  // 전투 로그: core가 만든 항목({a,sn,t,d})을 현재 언어로 만든다. 한국어는 core의 원문 그대로.
  const logFmt = (e) => {
    if (lang !== 'en' || !e || typeof e !== 'object' || e.d === undefined) return String(e);
    return `${n(e.a)}${e.sn ? ' [' + n(e.sn) + ']' : ''} → ${n(e.t)} ${e.d} dmg`;
  };
  // core.dmgInfo가 돌려주는 보정 사유(한국어)를 현재 언어로
  const note = (s) => {
    if (lang !== 'en') return s;
    let m;
    if ((m = /^상성 ([+-]\d+%)$/.exec(s))) return (m[1][0] === '+' ? 'Type advantage ' : 'Type disadvantage ') + m[1];
    if ((m = /^(.+) 방어 (-\d+%)$/.exec(s))) return n(m[1]) + ' defense ' + m[2];
    if ((m = /^고지 (\+\d+%)$/.exec(s))) return 'High ground ' + m[1];
    if ((m = /^저지 (-\d+%)$/.exec(s))) return 'Low ground ' + m[1];
    return s;
  };
  const set = (l) => { try { localStorage.setItem(KEY, l === 'en' ? 'en' : 'ko'); } catch (e) { /* ignore */ } lang = l === 'en' ? 'en' : 'ko'; if (root.document) root.document.documentElement.lang = lang; };
  // 정적 HTML: data-en(텍스트), data-en-title(title), data-en-content(meta content)
  function applyDom() {
    const d = root.document; if (!d) return;
    d.documentElement.lang = lang;
    if (lang !== 'en') return;
    d.querySelectorAll('[data-en]').forEach((el) => { el.textContent = el.getAttribute('data-en'); });
    d.querySelectorAll('[data-en-title]').forEach((el) => { el.title = el.getAttribute('data-en-title'); });
    d.querySelectorAll('[data-en-content]').forEach((el) => { el.setAttribute('content', el.getAttribute('data-en-content')); });
  }
  const api = { L, n, grp, note, logFmt, set, applyDom, get lang() { return lang; }, D };
  root.I18N = api;
  if (root.document) {
    if (root.document.documentElement) root.document.documentElement.lang = lang;
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', applyDom); else applyDom();
  }
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
