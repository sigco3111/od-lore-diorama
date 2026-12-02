(function () {
  const L = window.I18N.L, N = window.I18N.n, GN = window.I18N.grp;
  const C = window.Core, $ = document.getElementById('screen'), KEY = 'od-lore-save-v1';
  let save = (() => { try { return C.migrate(JSON.parse(localStorage.getItem(KEY)) || C.newSave()); } catch (e) { return C.newSave(); } })();
  const persist = () => localStorage.setItem(KEY, JSON.stringify(save));
  let msg = '';
  const h = (s) => { $.innerHTML = s; };
  const ask = (title, body, okText, onOk) => {
    const old = document.getElementById('askm'); if (old) old.remove();
    const m = document.createElement('div'); m.id = 'askm'; m.className = 'askm'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="askb"><h4></h4><p></p><div class="askr"><button class="askc"></button><button class="asko"></button></div></div>';
    m.querySelector('.askc').textContent = L('취소', 'Cancel'); m.querySelector('h4').textContent = title; m.querySelector('p').textContent = body; const ok = m.querySelector('.asko'); ok.textContent = okText;
    const close = () => { document.removeEventListener('keydown', key); m.remove(); };
    const key = (e) => { if (e.key === 'Escape') close(); };
    m.querySelector('.askc').onclick = close; m.onclick = (e) => { if (e.target === m) close(); };
    ok.onclick = () => { close(); onOk(); };
    document.addEventListener('keydown', key); document.body.appendChild(m); m.querySelector('.askc').focus();
  };

  const THBG = { grass: 'autumn_top', autumn: 'autumn_top', swamp: 'swamp_top', dungeon: 'dungeon_top', snow: 'snow_top', desert: 'desert_top', lava: 'lava_top' };
  const CHAP = ['제1장 · 재기의 서막', '제2장 · 어둠의 잔재', '제3장 · 균열의 땅', '제4장 · 불과 서리', '제5장 · 최후의 시련'];
  const pt = (id) => `assets/sprites/${C.CLASSES[id].sprite}_p.png`;
  const res = () => `<div class="top"><div class="st"><b>${save.gold.toLocaleString()} G</b><span>${L('골드', 'Gold')}</span></div><div class="st"><b>${L('랭크', 'Rank')} ${save.rank || 0}</b><span>${save.rp || 0} / ${C.rankNeed(save.rank || 0)} RP</span></div><div class="st"><b>${C.squadCost(save.squad)} / ${save.costCap}</b><span>${L('코스트', 'Cost')}</span></div><span class="sp"></span>`;
  function foes(s) {
    const m = {}; s.enemy.forEach((e) => { m[e[0]] = m[e[0]] || [0, 0]; m[e[0]][0]++; m[e[0]][1] = Math.max(m[e[0]][1], e[1]); });
    return L('적 ', 'Foes ') + Object.keys(m).slice(0, 3).map((k) => `${N(C.CLASSES[k].name)}×${m[k][0]}`).join(' ') + (Object.keys(m).length > 3 ? L(' 외', ' +more') : '') + ` · Lv${Math.max(...Object.values(m).map((v) => v[1]))}`;
  }
  const sv = () => (save.story = save.story || { seen: {}, pend: null });
  function gate(i, fn) {
    const s = sv(), keys = [];
    if (i === 0 && !s.seen.prologue) keys.push('prologue');
    if (i % 8 === 0 && !s.seen['ch' + (i / 8 + 1)]) keys.push('ch' + (i / 8 + 1));
    if (!keys.length || !window.Story) return fn();
    keys.forEach((k) => { s.seen[k] = true; }); persist(); Story.play(keys, fn);
  }
  function replayStory() { const s = sv(); const keys = Story.ORDER.filter((k) => s.seen[k]); if (!keys.length) { msg = L('아직 열린 스토리가 없습니다. 출전하면 스토리가 시작됩니다.', 'No story scenes unlocked yet. The story begins when you deploy.'); return menu(); } Story.play(keys, menu); }
  function menu() {
    if (window.Snd) Snd.music('menu');
    if (save.story && save.story.pend && window.Story) { const k = save.story.pend; save.story.pend = null; save.story.seen[k] = true; persist(); setTimeout(() => Story.play([k]), 400); }
    let stages = '';
    C.STAGES.forEach((s, i) => {
      if (i % 8 === 0) stages += `${i ? '</div>' : ''}<div class="chap">${N(CHAP[i / 8])}</div><div class="sgrid">`;
      const done = save.cleared[i], nm = N(s.name).replace(/^\d+\.\s*/, ''), w = s.h[0].length, hh = s.h.length;
      if (!(i === 0 || done || save.cleared[i - 1])) { stages += `<div class="stile lock" style="background-image:url(assets/tex/themes/${THBG[s.theme] || 'autumn_top'}.jpg)"><span class="no">${i + 1}</span><div class="nm">${L('미개방 지역', 'Locked region')}</div><div class="foes">${L(i + '번 스테이지를 클리어하면 열립니다', 'Clear stage ' + i + ' to unlock')}</div><div class="meta"><span>${L('잠김', 'Locked')}</span><span class="sz">${w}×${hh}</span></div></div>`; return; }
      stages += `<div class="stile ${done ? 'done' : ''}" style="background-image:url(assets/tex/themes/${THBG[s.theme] || 'autumn_top'}.jpg)"><span class="no">${i + 1}</span><div class="nm">${nm}</div><div class="foes">${foes(s)}</div><div class="meta"><span class="${done ? 'ok' : ''}">${done ? L('클리어', 'Cleared') + ((save.best || {})[i] ? L(' · 최단 ' + save.best[i] + '턴', ' · Best ' + save.best[i] + ' turns') : '') + L(' · 도전 ', ' · Challenge ') + Math.round(s.gold * 0.8) + 'G' : L('보상 ', 'Reward ') + s.gold + 'G'}</span><span class="sz">${w}×${hh}${(s.map.join("").indexOf("f") >= 0 ? " " + N('숲') : "") + (s.map.join("").indexOf("~") >= 0 ? (s.map.join("").indexOf("f") >= 0 ? "·" : " ") + N('물') : "")}</span></div><div class="bt"><button class="pri" data-st3="${i}">${L('출전', 'Deploy')}</button>${done ? `<button data-ch3="${i}">${L('도전', 'Challenge')}</button>` : ''}</div></div>`;
    });
    stages += '</div>';
    h(`<div class="top"><div class="st"><b>${save.gold.toLocaleString()} G</b><span>${L('골드', 'Gold')}</span></div><div class="st"><b>${L('랭크', 'Rank')} ${save.rank || 0}</b><span>${save.rp || 0} / ${C.rankNeed(save.rank || 0)} RP</span></div><div class="st"><b>${C.squadCost(save.squad)} / ${save.costCap}</b><span>${L('코스트', 'Cost')}</span></div><span class="sp"></span><button id="grow">${L('클래스 육성', 'Train classes')}</button><button id="form">${L('부대 편성', 'Squad')}</button><button id="howto">${L('게임 방법', 'How to play')}</button><button id="colo">${L('투기장', 'Arena')}</button><button id="codex">${L('몬스터 도감', 'Monster codex')}</button><button id="story">${L('스토리', 'Story')}</button><button id="ach">${L('업적', 'Achievements')} ${C.achDone(save).length}/${C.ACH.length}</button><button id="bk">${L('백업', 'Backup')}</button><button id="reset">${L('초기화', 'Reset')}</button><span class="lang" role="group" aria-label="Language"><button id="lang-ko" class="${I18N.lang === 'ko' ? 'on' : ''}" aria-pressed="${I18N.lang === 'ko'}">한국어</button><button id="lang-en" class="${I18N.lang === 'en' ? 'on' : ''}" aria-pressed="${I18N.lang === 'en'}">English</button></span></div>${msg ? `<div class="notice">${msg}</div>` : ''}<h3>${L('출전 지역', 'Deploy region')}</h3>${stages}`);
    $.querySelectorAll('.lang button').forEach((b) => (b.onclick = () => { const l = b.id === 'lang-en' ? 'en' : 'ko'; if (l === I18N.lang) return; I18N.set(l); location.reload(); }));
    $.querySelector('#grow').onclick = grow; $.querySelector('#form').onclick = form; $.querySelector('#howto').onclick = howto; $.querySelector('#colo').onclick = colo; $.querySelector('#codex').onclick = codex; $.querySelector('#ach').onclick = ach; $.querySelector('#story').onclick = replayStory;
    $.querySelector('#bk').onclick = backup; $.querySelector('#reset').onclick = () => { ask(L('저장 데이터를 지울까요?', 'Delete save data?'), L('진행 상황과 골드, 클래스 육성이 모두 사라지고 되돌릴 수 없습니다.', 'Your progress, gold and class training will all be erased. This cannot be undone.'), L('지우기', 'Delete'), () => { save = C.newSave(); persist(); menu(); }); };
    $.querySelectorAll('[data-ch3]').forEach((b) => (b.onclick = () => { if (!C.squadValid(save)) { msg = L('편성이 올바르지 않습니다. 코스트 상한과 클래스 레벨을 확인하세요.', 'Invalid squad. Check the cost cap and class levels.'); return menu(); } location.href = 'view3d.html#s=' + b.dataset.ch3 + '&ch=1'; }));
    $.querySelectorAll('[data-st3]').forEach((b) => (b.onclick = () => { if (!C.squadValid(save)) { msg = L('편성이 올바르지 않습니다. 코스트 상한과 클래스 레벨을 확인하세요.', 'Invalid squad. Check the cost cap and class levels.'); return menu(); } gate(+b.dataset.st3, () => { location.href = 'view3d.html#s=' + b.dataset.st3; }); }));
  }
  const c0 = (id) => N(C.CLASSES[id].name)[0];
  function req(u) { return Object.keys(u).map((k) => (k === 'rank' ? `${L('랭크', 'Rank')} ${u[k]}` : `${N(C.CLASSES[k].name)} Lv${u[k]}`)).join(' + '); }
  function grow() {
    const rows = C.PLAYABLE.map((id) => {
      const c = C.CLASSES[id], un = C.isUnlocked(save, id), lv = save.levels[id] || 0;
      return `<div class="cc ${un ? (lv ? '' : 'avail') : 'lock'}"><div class="pt" style="background-image:url(${pt(id)})"><i>Lv ${lv} / ${C.MAXLV}</i></div><div class="bd"><div class="nm">${N(c.name)}<em>${'★'.repeat(c.tier)}</em></div><div class="stat"><span><b>HP</b>${c.hp}</span><span><b>${L('공', 'ATK')}</b>${c.atk}</span><span><b>${L('방', 'DEF')}</b>${c.def}</span><span><b>${L('이동', 'MOV')}</b>${c.mov}</span><span><b>${L('사거리', 'Range')}</b>${c.rmin}-${c.rmax}</span><span><b>${L('코스트', 'Cost')}</b>${c.cost}</span></div><div class="sk">${(c.skills || []).map((s) => N(s.key)).join(" · ") || L("특수 스킬 없음", "No special skills")}</div>${un ? '' : `<div class="sk rq">${L('해금', 'Unlock')}: ${req(c.unlock)}</div>`}<div class="ft"><div class="bar"><i style="width:${lv / C.MAXLV * 100}%"></i></div><button data-g="${id}" ${un && lv < C.MAXLV && save.gold >= C.levelCost(save, id) ? '' : 'disabled'}>${lv ? L('강화', 'Upgrade') : L('해금', 'Unlock')} ${C.levelCost(save, id)}G</button></div></div></div>`;
    }).join('');
    h(`<div class="top"><button id="back">${L('← 돌아가기', '← Back')}</button><span class="sp"></span><div class="st"><b>${save.gold.toLocaleString()} G</b><span>${L('골드', 'Gold')}</span></div></div><h3>${L('클래스 육성', 'Train classes')}</h3><div class="cgrid">${rows}</div>`);
    $.querySelector('#back').onclick = menu;
    $.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { const y = scrollY; C.levelUp(save, b.dataset.g); persist(); grow(); scrollTo(0, y); }));
  }
  function backup() {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(save))));
    h(`<div class="top"><button id="back">${L('← 돌아가기', '← Back')}</button></div><h3>${L('세이브 백업', 'Save backup')}</h3><p class="muted">${L('아래 코드를 복사해 두면 다른 브라우저에서 이어서 할 수 있습니다. 불러오기는 코드를 붙여넣고 버튼을 누르세요. 현재 저장은 덮어씌워집니다.', 'Copy the code below to continue in another browser. To restore, paste a code and press the button. Your current save will be overwritten.')}</p><textarea id="bkc" style="width:100%;height:140px;background:#0e0b09;color:#e9dfc8;border:1px solid #4a3b2a;font:11px monospace;padding:8px">${code}</textarea><p><button id="cp">${L('복사', 'Copy')}</button> <button id="ld">${L('불러오기', 'Load')}</button></p><p class="muted" id="bkm"></p>`);
    $.querySelector('#back').onclick = menu;
    $.querySelector('#cp').onclick = () => { const t = $.querySelector('#bkc'); t.select(); try { navigator.clipboard.writeText(t.value); $.querySelector('#bkm').textContent = L('복사했습니다.', 'Copied.'); } catch (e) { document.execCommand('copy'); } };
    $.querySelector('#ld').onclick = () => {
      try { const o = JSON.parse(decodeURIComponent(escape(atob($.querySelector('#bkc').value.trim())))); if (!o || typeof o.gold !== 'number' || !o.levels || !o.cleared) throw 0; save = C.migrate(o); persist(); menu(); } catch (e) { $.querySelector('#bkm').textContent = L('코드가 올바르지 않습니다.', 'Invalid code.'); }
    };
  }
  function howto() {
    const TKO = [['목표', '적을 전부 쓰러뜨리면 승리합니다. 아군과 적이 한 유닛씩 번갈아 행동합니다.'], ['조작', '아군을 클릭해 선택, 이동할 칸 클릭, 이어서 적을 클릭해 공격합니다. 스킬은 선택한 유닛 패널에서 고릅니다. 3D 화면은 드래그로 회전, 휠로 확대합니다.'], ['상성', '근접 > 궁병 > 마법 > 근접, 도적 > 신성 > 도적 순으로 유리합니다. 유리한 상대에게는 주는 피해 +25%, 불리한 상대에게는 주는 피해 -15%입니다.'], ['지형', '숲은 방어 +20%이고 이동이 2칸 듭니다. 물은 지나갈 수 없습니다. 한 단계 높은 곳으로 오르면 이동이 1 더 들고, 높은 곳에서 공격하면 단차당 +10%(최대 ±20%) 피해를 줍니다. 칸에 마우스를 올리면 지형과 고도를 볼 수 있습니다.'], ['OD 게이지', '공격하고 맞을수록 쌓입니다. 스킬은 OD를 소모하므로 아껴 쓰다 결정적인 순간에 쓰세요.'], ['클래스 육성', '골드로 클래스 레벨을 올리고, 조건을 채우면 상위 클래스가 해금됩니다. 상위 클래스일수록 코스트가 높습니다.'], ['부대 편성', '코스트 상한 안에서 4명을 고릅니다. 상한은 랭크가 오를 때마다 늘어납니다.'], ['위임 / 속도', '위임을 켜면 아군도 자동으로 싸웁니다. 속도 버튼으로 전투를 빠르게 볼 수 있습니다.'], ['도전 / 투기장', '클리어한 스테이지는 더 강한 적과 다시 도전할 수 있습니다. 투기장은 10단계 시련입니다.'], ['소리', '좌하단 스피커 버튼 또는 M 키로 음소거합니다.']];
    const TEN = [['Goal', 'Defeat every enemy to win. Allies and enemies take turns, one unit at a time.'], ['Controls', 'Click an ally to select it, click a tile to move, then click an enemy to attack. Pick skills from the selected unit panel. In the 3D view, drag to rotate and use the wheel to zoom.'], ['Type matchups', 'Melee > Archer > Magic > Melee, and Rogue > Holy > Rogue. You deal +25% damage to a weak target and -15% to a strong one.'], ['Terrain', 'Forest gives +20% defense and costs 2 movement. Water cannot be crossed. Climbing one level costs 1 extra movement, and attacking from higher ground deals +10% damage per level (up to ±20%). Hover a tile to see its terrain and height.'], ['OD gauge', 'It fills as you attack and get hit. Skills spend OD, so save it for the decisive moment.'], ['Class training', 'Spend gold to level up classes. Meet the requirements to unlock higher classes, which cost more.'], ['Squad', 'Pick 4 units within the cost cap. The cap rises every time your rank goes up.'], ['Auto / Speed', 'Turn on Auto to let your allies fight on their own. Use the speed button to watch battles faster.'], ['Challenge / Arena', 'Cleared stages can be replayed against stronger enemies. The Arena is a 10-round trial.'], ['Sound', 'Mute with the speaker button at the bottom left or the M key.']];
    const T = I18N.lang === 'en' ? TEN : TKO;
    h(`<div class="top"><button id="back">${L('← 돌아가기', '← Back')}</button></div><h3>${L('게임 방법', 'How to play')}</h3><div class="cgrid" style="grid-template-columns:1fr">${T.map((t) => `<div class="cc" style="padding:10px 14px"><div class="bd"><div class="nm">${t[0]}</div><div class="sk" style="font-size:13px;white-space:normal">${t[1]}</div></div></div>`).join('')}</div>`);
    $.querySelector('#back').onclick = menu;
  }
  function colo() {
    const done = save.colo || {}, n = Object.keys(done).length;
    const rows = C.COLO.map((c) => {
      const s = C.STAGES[c.stage], ok = done[c.round], open = c.round === 1 || done[c.round - 1], nm = N(s.name).replace(/^\d+\.\s*/, '');
      return `<div class="cc ${open ? '' : 'lock'} ${ok ? 'achok' : ''}" style="padding:10px 12px"><div class="bd"><div class="nm">${ok ? '◆ ' : ''}${L(c.round + '단계', 'Round ' + c.round)} · ${nm}</div><div class="sk">${L('적 레벨 +', 'Enemy Lv +')}${c.bonus} · ${s.h[0].length}x${s.h.length} ${L('맵', 'map')} · ${ok ? L('최단 ', 'Best ') + ((save.coloBest || {})[c.round] || '-') + L('턴 · 재도전 ', ' turns · Retry ') + Math.round(s.gold * 0.6) : L('첫 돌파 ', 'First clear ') + s.gold * 2}G</div><div class="ft">${open ? `<button data-co="${c.round}">${ok ? L('재도전', 'Retry') : L('도전', 'Challenge')}</button>` : `<span class="muted">${L('이전 단계를 돌파하세요', 'Clear the previous round first')}</span>`}</div></div></div>`;
    }).join('');
    let nx = 11; while (done[nx]) nx++;
    const unlocked = !!done[10], recent = [];
    for (let r = Math.max(11, nx - 2); r < nx; r++) recent.push(r);
    const erow = (r, open, ok) => {
      const c = C.coloRound(r), s = C.STAGES[c.stage], mu = C.coloMult(r), nm = N(s.name).replace(/^\d+\.\s*/, '');
      const fg = Math.round(s.gold * 2 * mu) + (r % 5 === 0 ? r * 100 : 0);
      return `<div class="cc ${open ? '' : 'lock'} ${ok ? 'achok' : ''}" style="padding:10px 12px"><div class="bd"><div class="nm">${ok ? '◆ ' : ''}${L(r + '단계', 'Round ' + r)} · ${nm}${r % 5 === 0 ? ' ★' : ''}</div><div class="sk">${L('적 레벨 +', 'Enemy Lv +')}${c.bonus} · ${s.h[0].length}x${s.h.length} ${L('맵', 'map')} · ${ok ? L('최단 ', 'Best ') + ((save.coloBest || {})[r] || '-') + L('턴 · 재도전 ', ' turns · Retry ') + Math.round(s.gold * 0.6 * mu) : L('첫 돌파 ', 'First clear ') + fg}G</div><div class="ft">${open ? `<button data-co="${r}">${ok ? L('재도전', 'Retry') : L('도전', 'Challenge')}</button>` : `<span class="muted">${L('이전 단계를 돌파하세요', 'Clear the previous round first')}</span>`}</div></div></div>`;
    };
    const endless = `<h3 style="margin-top:22px">${L('무한 투기장', 'Endless Arena')} <span class="muted" style="font-size:13px">${L('최고 ' + Math.max(save.coloMax || 0, 10) + '단계', 'Best: round ' + Math.max(save.coloMax || 0, 10))}</span></h3><p class="muted">${L('10단계 이후는 끝이 없습니다. 단계마다 적 레벨이 1씩 오르고 보상은 25%씩 늘어나며, 5단계마다 ★ 보너스 골드가 붙습니다.', 'There is no end after round 10. Each round raises enemy levels by 1 and rewards by 25%, and every 5th round adds ★ bonus gold.')}</p><div class="cgrid">${recent.map((r) => erow(r, unlocked, true)).join('')}${erow(nx, unlocked, false)}${erow(nx + 1, false, false)}</div>`;
    h(`<div class="top"><button id="back">${L('← 돌아가기', '← Back')}</button><span class="sp"></span><div class="st"><b>${n}</b><span>${L('돌파', 'Cleared')}</span></div></div><h3>${L('투기장', 'Arena')}</h3><p class="muted">${L('내 부대로 강화된 적과 싸우는 10단계 시련. 순서대로 열리고, 첫 돌파 보상이 큽니다.', 'A 10-round trial against empowered enemies with your own squad. Rounds open in order, and the first clear pays the most.')}</p><div class="cgrid">${rows}</div>${endless}`);
    $.querySelector('#back').onclick = menu;
    $.querySelectorAll('[data-co]').forEach((b) => (b.onclick = () => { if (!C.squadValid(save)) { msg = L('편성이 올바르지 않습니다.', 'Invalid squad.'); return menu(); } const c = C.coloRound(+b.dataset.co); location.href = 'view3d.html#s=' + c.stage + '&co=' + c.bonus; }));
  }
  function codex() {
    const seen = save.seen || {}, kills = save.kills || {}, ids = Object.keys(C.MONSTERS).sort((a, b) => C.MONSTERS[a].tier - C.MONSTERS[b].tier);
    const met = ids.filter((k) => seen[k]).length, beat = ids.filter((k) => kills[k]).length;
    const where = {}; C.STAGES.forEach((stg, i) => (stg.enemy || []).forEach((e) => { (where[e[0]] = where[e[0]] || new Set()).add(i + 1); }));
    const cards = ids.map((id) => {
      const c = C.MONSTERS[id], sn = seen[id], kl = kills[id] || 0;
      const img = `assets/sprites/${c.sprite}_e.png`;
      return `<div class="cc ${sn ? '' : 'lock'}"><div class="pt" style="background-image:url(${sn ? img : 'none'});${sn ? '' : 'filter:brightness(0)'}"><i>${sn ? L('처치 ', 'Defeated ') + kl : L('미조우', 'Unmet')}</i></div><div class="bd"><div class="nm">${sn ? N(c.name) : '???'}<em>${'★'.repeat(c.tier)}</em></div>${kl ? `<div class="stat"><span><b>HP</b>${c.hp}</span><span><b>${L('공', 'ATK')}</b>${c.atk}</span><span><b>${L('방', 'DEF')}</b>${c.def}</span><span><b>${L('이동', 'MOV')}</b>${c.mov}</span><span><b>${L('사거리', 'Range')}</b>${c.rmin}-${c.rmax}</span></div><div class="sk">${(c.skills || []).map((s) => N(s.key)).join(" · ") || L("특수 스킬 없음", "No special skills")}${sn && where[id] ? `<br><span style="color:#b9ab8a">${L('출현', 'Appears in')}: ${[...where[id]].slice(0, 8).join(', ')}${where[id].size > 8 ? L(' 외 ' + (where[id].size - 8), ' +' + (where[id].size - 8) + ' more') : ''}${L('스테이지', ' stages')}</span>` : ''}</div>` : `<div class="sk">${sn ? L('처치하면 능력치와 스킬이 기록됩니다.', 'Defeat it to record its stats and skills.') : L('아직 만나지 못했습니다.', 'Not encountered yet.')}${sn && where[id] ? `<br><span style="color:#b9ab8a">${L('출현', 'Appears in')}: ${[...where[id]].slice(0, 8).join(', ')}${where[id].size > 8 ? L(' 외 ' + (where[id].size - 8), ' +' + (where[id].size - 8) + ' more') : ''}${L('스테이지', ' stages')}</span>` : ''}</div>`}</div></div>`;
    }).join('');
    h(`<div class="top"><button id="back">${L('← 돌아가기', '← Back')}</button><span class="sp"></span><div class="st"><b>${met} / ${ids.length}</b><span>${L('조우', 'Met')}</span></div><div class="st"><b>${beat} / ${ids.length}</b><span>${L('처치 기록', 'Defeated')}</span></div></div><h3>${L('몬스터 도감', 'Monster codex')}</h3><div class="cgrid">${cards}</div>`);
    $.querySelector('#back').onclick = menu;
  }
  function ach() {
    const done = C.achDone(save);
    const rows = C.ACH.map((a) => { const [c, g] = a.prog(save), ok = done.includes(a.id); return `<div class="cc ${ok ? 'achok' : ''}" style="padding:10px 12px"><div class="bd"><div class="nm">${ok ? '◆ ' : '◇ '}${N(a.name)}</div><div class="sk">${N(a.desc)}</div><div class="ft"><div class="bar"><i style="width:${Math.min(100, c / g * 100)}%"></i></div><span class="muted">${Math.min(c, g).toLocaleString()} / ${g.toLocaleString()}</span></div></div></div>`; }).join('');
    h(`<div class="top"><button id="back">${L('← 돌아가기', '← Back')}</button><span class="sp"></span><div class="st"><b>${done.length} / ${C.ACH.length}</b><span>${L('달성', 'Done')}</span></div></div><h3>${L('업적', 'Achievements')}</h3><div class="cgrid">${rows}</div>`);
    $.querySelector('#back').onclick = menu;
  }
  function form() {
    const avail = C.PLAYABLE.filter((id) => C.isUnlocked(save, id) && (save.levels[id] || 0) >= 1);
    let slots = ''; for (let i = 0; i < 4; i++) { const id = save.squad[i]; slots += id ? `<div class="slot" data-rm="${i}" style="background-image:url(${pt(id)})"><span>${N(C.CLASSES[id].name)} Lv${save.levels[id] || 0} · ${L('코스트', 'Cost')} ${C.CLASSES[id].cost}<br>HP ${Math.round(C.CLASSES[id].hp * (1 + ((save.levels[id] || 1) - 1) * 0.08))} · ${L('공', 'ATK')} ${Math.round(C.CLASSES[id].atk * (1 + ((save.levels[id] || 1) - 1) * 0.08))} · ✕</span></div>` : `<div class="slot empty">${L('빈 슬롯', 'Empty slot')}</div>`; }
    const add = avail.map((id) => { const c = C.CLASSES[id], full = C.squadCost(save.squad) + c.cost > save.costCap || save.squad.length >= 4; return `<div class="cc ${full ? 'lock' : ''}"><div class="pt" style="background-image:url(${pt(id)})"><i>Lv ${save.levels[id]}</i></div><div class="bd"><div class="nm">${N(c.name)}<em>${'★'.repeat(c.tier)}</em></div><div class="stat"><span><b>HP</b>${c.hp}</span><span><b>${L('공', 'ATK')}</b>${c.atk}</span><span><b>${L('방', 'DEF')}</b>${c.def}</span></div><div class="sk">${(c.skills || []).map((s) => N(s.key)).join(" · ") || L("특수 스킬 없음", "No special skills")}</div><div class="ft"><span class="muted" style="flex:1">${L('코스트', 'Cost')} ${c.cost}</span><button data-ad="${id}" ${full ? 'disabled' : ''}>${full ? (save.squad.length >= 4 ? L('슬롯 가득', 'Slots full') : L('코스트 부족', 'Not enough cost')) : L('편성', 'Add')}</button></div></div></div>`; }).join('');
    h(`<div class="top"><button id="back">${L('← 돌아가기', '← Back')}</button><button id="auto4" title="${L('해금/레벨 상태와 코스트 상한을 고려해 가장 강한 조합을 자동으로 구성', 'Builds the strongest squad based on unlocks, levels and the cost cap')}">${L('자동 편성', 'Auto squad')}</button><span class="sp"></span><div class="st"><b${C.squadCost(save.squad) > save.costCap ? ' style="color:#ff8a7a"' : ''}>${C.squadCost(save.squad)} / ${save.costCap}</b><span>${L('코스트 · 남은 ', 'Cost · ')}${Math.max(0, save.costCap - C.squadCost(save.squad))}${L(' · 최대 4기', ' left · max 4 units')}</span></div></div><h3>${L('현재 부대', 'Current squad')}</h3><div class="slots">${slots}</div><h3>${L('출전 가능 클래스', 'Available classes')}</h3><div class="cgrid">${add}</div><p class="muted">${L('승리하면 랭크 포인트(RP)를 얻고, 랭크가 오를 때마다 코스트 상한이 1 늘어납니다.', 'Winning earns Rank Points (RP), and each rank-up raises the cost cap by 1.')}</p>`);
    $.querySelector('#back').onclick = menu;
    $.querySelector('#auto4').onclick = () => { save.squad = C.autoSquad(save); persist(); form(); };
    $.querySelectorAll('[data-rm]').forEach((b) => (b.onclick = () => { save.squad.splice(+b.dataset.rm, 1); persist(); form(); }));
    $.querySelectorAll('[data-ad]').forEach((b) => (b.onclick = () => { save.squad.push(b.dataset.ad); persist(); form(); }));
  }

  if (!save.stats && !localStorage.getItem('od-lore-howto-v1')) { try { localStorage.setItem('od-lore-howto-v1', '1'); } catch (e) { /* ignore */ } howto(); } else menu();
})();
