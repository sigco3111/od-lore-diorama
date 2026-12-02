(function () {
  const C = window.Core, $ = document.getElementById('screen'), KEY = 'od-lore-save-v1';
  let save = (() => { try { return C.migrate(JSON.parse(localStorage.getItem(KEY)) || C.newSave()); } catch (e) { return C.newSave(); } })();
  const persist = () => localStorage.setItem(KEY, JSON.stringify(save));
  let msg = '';
  const h = (s) => { $.innerHTML = s; };
  const ask = (title, body, okText, onOk) => {
    const old = document.getElementById('askm'); if (old) old.remove();
    const m = document.createElement('div'); m.id = 'askm'; m.className = 'askm'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="askb"><h4></h4><p></p><div class="askr"><button class="askc">취소</button><button class="asko"></button></div></div>';
    m.querySelector('h4').textContent = title; m.querySelector('p').textContent = body; const ok = m.querySelector('.asko'); ok.textContent = okText;
    const close = () => { document.removeEventListener('keydown', key); m.remove(); };
    const key = (e) => { if (e.key === 'Escape') close(); };
    m.querySelector('.askc').onclick = close; m.onclick = (e) => { if (e.target === m) close(); };
    ok.onclick = () => { close(); onOk(); };
    document.addEventListener('keydown', key); document.body.appendChild(m); m.querySelector('.askc').focus();
  };

  const THBG = { grass: 'autumn_top', autumn: 'autumn_top', swamp: 'swamp_top', dungeon: 'dungeon_top', snow: 'snow_top', desert: 'desert_top', lava: 'lava_top' };
  const CHAP = ['제1장 · 재기의 서막', '제2장 · 어둠의 잔재', '제3장 · 균열의 땅', '제4장 · 불과 서리', '제5장 · 최후의 시련'];
  const pt = (id) => `assets/sprites/${C.CLASSES[id].sprite}_p.png`;
  const res = () => `<div class="top"><div class="st"><b>${save.gold.toLocaleString()} G</b><span>골드</span></div><div class="st"><b>랭크 ${save.rank || 0}</b><span>${save.rp || 0} / ${C.rankNeed(save.rank || 0)} RP</span></div><div class="st"><b>${C.squadCost(save.squad)} / ${save.costCap}</b><span>코스트</span></div><span class="sp"></span>`;
  function foes(s) {
    const m = {}; s.enemy.forEach((e) => { m[e[0]] = m[e[0]] || [0, 0]; m[e[0]][0]++; m[e[0]][1] = Math.max(m[e[0]][1], e[1]); });
    return '적 ' + Object.keys(m).slice(0, 3).map((k) => `${C.CLASSES[k].name}×${m[k][0]}`).join(' ') + (Object.keys(m).length > 3 ? ' 외' : '') + ` · Lv${Math.max(...Object.values(m).map((v) => v[1]))}`;
  }
  const sv = () => (save.story = save.story || { seen: {}, pend: null });
  function gate(i, fn) {
    const s = sv(), keys = [];
    if (i === 0 && !s.seen.prologue) keys.push('prologue');
    if (i % 8 === 0 && !s.seen['ch' + (i / 8 + 1)]) keys.push('ch' + (i / 8 + 1));
    if (!keys.length || !window.Story) return fn();
    keys.forEach((k) => { s.seen[k] = true; }); persist(); Story.play(keys, fn);
  }
  function replayStory() { const s = sv(); const keys = Story.ORDER.filter((k) => s.seen[k]); if (!keys.length) { msg = '아직 열린 스토리가 없습니다. 출전하면 스토리가 시작됩니다.'; return menu(); } Story.play(keys, menu); }
  function menu() {
    if (window.Snd) Snd.music('menu');
    if (save.story && save.story.pend && window.Story) { const k = save.story.pend; save.story.pend = null; save.story.seen[k] = true; persist(); setTimeout(() => Story.play([k]), 400); }
    let stages = '';
    C.STAGES.forEach((s, i) => {
      if (i % 8 === 0) stages += `${i ? '</div>' : ''}<div class="chap">${CHAP[i / 8]}</div><div class="sgrid">`;
      const done = save.cleared[i], nm = s.name.replace(/^\d+\.\s*/, ''), w = s.h[0].length, hh = s.h.length;
      if (!(i === 0 || done || save.cleared[i - 1])) { stages += `<div class="stile lock" style="background-image:url(assets/tex/themes/${THBG[s.theme] || 'autumn_top'}.jpg)"><span class="no">${i + 1}</span><div class="nm">미개방 지역</div><div class="foes">${i}번 스테이지를 클리어하면 열립니다</div><div class="meta"><span>잠김</span><span class="sz">${w}×${hh}</span></div></div>`; return; }
      stages += `<div class="stile ${done ? 'done' : ''}" style="background-image:url(assets/tex/themes/${THBG[s.theme] || 'autumn_top'}.jpg)"><span class="no">${i + 1}</span><div class="nm">${nm}</div><div class="foes">${foes(s)}</div><div class="meta"><span class="${done ? 'ok' : ''}">${done ? '클리어' + ((save.best || {})[i] ? ' · 최단 ' + save.best[i] + '턴' : '') + ' · 도전 ' + Math.round(s.gold * 0.8) + 'G' : '보상 ' + s.gold + 'G'}</span><span class="sz">${w}×${hh}${(s.map.join("").indexOf("f") >= 0 ? " 숲" : "") + (s.map.join("").indexOf("~") >= 0 ? (s.map.join("").indexOf("f") >= 0 ? "·" : " ") + "물" : "")}</span></div><div class="bt"><button class="pri" data-st3="${i}">출전</button>${done ? `<button data-ch3="${i}">도전</button>` : ''}</div></div>`;
    });
    stages += '</div>';
    h(`<div class="top"><div class="st"><b>${save.gold.toLocaleString()} G</b><span>골드</span></div><div class="st"><b>랭크 ${save.rank || 0}</b><span>${save.rp || 0} / ${C.rankNeed(save.rank || 0)} RP</span></div><div class="st"><b>${C.squadCost(save.squad)} / ${save.costCap}</b><span>코스트</span></div><span class="sp"></span><button id="grow">클래스 육성</button><button id="form">부대 편성</button><button id="howto">게임 방법</button><button id="colo">투기장</button><button id="codex">몬스터 도감</button><button id="story">스토리</button><button id="ach">업적 ${C.achDone(save).length}/${C.ACH.length}</button><button id="bk">백업</button><button id="reset">초기화</button></div>${msg ? `<div class="notice">${msg}</div>` : ''}<h3>출전 지역</h3>${stages}`);
    $.querySelector('#grow').onclick = grow; $.querySelector('#form').onclick = form; $.querySelector('#howto').onclick = howto; $.querySelector('#colo').onclick = colo; $.querySelector('#codex').onclick = codex; $.querySelector('#ach').onclick = ach; $.querySelector('#story').onclick = replayStory;
    $.querySelector('#bk').onclick = backup; $.querySelector('#reset').onclick = () => { ask('저장 데이터를 지울까요?', '진행 상황과 골드, 클래스 육성이 모두 사라지고 되돌릴 수 없습니다.', '지우기', () => { save = C.newSave(); persist(); menu(); }); };
    $.querySelectorAll('[data-ch3]').forEach((b) => (b.onclick = () => { if (!C.squadValid(save)) { msg = '편성이 올바르지 않습니다. 코스트 상한과 클래스 레벨을 확인하세요.'; return menu(); } location.href = 'view3d.html#s=' + b.dataset.ch3 + '&ch=1'; }));
    $.querySelectorAll('[data-st3]').forEach((b) => (b.onclick = () => { if (!C.squadValid(save)) { msg = '편성이 올바르지 않습니다. 코스트 상한과 클래스 레벨을 확인하세요.'; return menu(); } gate(+b.dataset.st3, () => { location.href = 'view3d.html#s=' + b.dataset.st3; }); }));
  }
  const c0 = (id) => C.CLASSES[id].name[0];
  function req(u) { return Object.keys(u).map((k) => (k === 'rank' ? `랭크 ${u[k]}` : `${C.CLASSES[k].name} Lv${u[k]}`)).join(' + '); }
  const GRP = { M: '근접', A: '궁병', G: '마법', R: '도적', H: '신성' };
  function grow() {
    const rows = C.PLAYABLE.map((id) => {
      const c = C.CLASSES[id], un = C.isUnlocked(save, id), lv = save.levels[id] || 0;
      return `<div class="cc ${un ? (lv ? '' : 'avail') : 'lock'}"><div class="pt" style="background-image:url(${pt(id)})"><i>Lv ${lv} / ${C.MAXLV}</i></div><div class="bd"><div class="nm">${c.name}<em>${'★'.repeat(c.tier)}</em></div><div class="stat"><span><b>HP</b>${c.hp}</span><span><b>공</b>${c.atk}</span><span><b>방</b>${c.def}</span><span><b>이동</b>${c.mov}</span><span><b>사거리</b>${c.rmin}-${c.rmax}</span><span><b>코스트</b>${c.cost}</span></div><div class="sk">${(c.skills || []).map((s) => s.name).join(" · ") || "특수 스킬 없음"}</div>${un ? '' : `<div class="sk rq">해금: ${req(c.unlock)}</div>`}<div class="ft"><div class="bar"><i style="width:${lv / C.MAXLV * 100}%"></i></div><button data-g="${id}" ${un && lv < C.MAXLV && save.gold >= C.levelCost(save, id) ? '' : 'disabled'}>${lv ? '강화' : '해금'} ${C.levelCost(save, id)}G</button></div></div></div>`;
    }).join('');
    h(`<div class="top"><button id="back">← 돌아가기</button><span class="sp"></span><div class="st"><b>${save.gold.toLocaleString()} G</b><span>골드</span></div></div><h3>클래스 육성</h3><div class="cgrid">${rows}</div>`);
    $.querySelector('#back').onclick = menu;
    $.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { const y = scrollY; C.levelUp(save, b.dataset.g); persist(); grow(); scrollTo(0, y); }));
  }
  function backup() {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(save))));
    h(`<div class="top"><button id="back">← 돌아가기</button></div><h3>세이브 백업</h3><p class="muted">아래 코드를 복사해 두면 다른 브라우저에서 이어서 할 수 있습니다. 불러오기는 코드를 붙여넣고 버튼을 누르세요. 현재 저장은 덮어씌워집니다.</p><textarea id="bkc" style="width:100%;height:140px;background:#0e0b09;color:#e9dfc8;border:1px solid #4a3b2a;font:11px monospace;padding:8px">${code}</textarea><p><button id="cp">복사</button> <button id="ld">불러오기</button></p><p class="muted" id="bkm"></p>`);
    $.querySelector('#back').onclick = menu;
    $.querySelector('#cp').onclick = () => { const t = $.querySelector('#bkc'); t.select(); try { navigator.clipboard.writeText(t.value); $.querySelector('#bkm').textContent = '복사했습니다.'; } catch (e) { document.execCommand('copy'); } };
    $.querySelector('#ld').onclick = () => {
      try { const o = JSON.parse(decodeURIComponent(escape(atob($.querySelector('#bkc').value.trim())))); if (!o || typeof o.gold !== 'number' || !o.levels || !o.cleared) throw 0; save = C.migrate(o); persist(); menu(); } catch (e) { $.querySelector('#bkm').textContent = '코드가 올바르지 않습니다.'; }
    };
  }
  function howto() {
    const T = [['목표', '적을 전부 쓰러뜨리면 승리합니다. 아군과 적이 한 유닛씩 번갈아 행동합니다.'], ['조작', '아군을 클릭해 선택, 이동할 칸 클릭, 이어서 적을 클릭해 공격합니다. 스킬은 선택한 유닛 패널에서 고릅니다. 3D 화면은 드래그로 회전, 휠로 확대합니다.'], ['상성', '근접 > 궁병 > 마법 > 근접, 도적 > 신성 > 도적 순으로 유리합니다. 유리한 상대에게는 주는 피해 +25%, 불리한 상대에게는 주는 피해 -15%입니다.'], ['지형', '숲은 방어 +20%이고 이동이 2칸 듭니다. 물은 지나갈 수 없습니다. 한 단계 높은 곳으로 오르면 이동이 1 더 들고, 높은 곳에서 공격하면 단차당 +10%(최대 ±20%) 피해를 줍니다. 칸에 마우스를 올리면 지형과 고도를 볼 수 있습니다.'], ['OD 게이지', '공격하고 맞을수록 쌓입니다. 스킬은 OD를 소모하므로 아껴 쓰다 결정적인 순간에 쓰세요.'], ['클래스 육성', '골드로 클래스 레벨을 올리고, 조건을 채우면 상위 클래스가 해금됩니다. 상위 클래스일수록 코스트가 높습니다.'], ['부대 편성', '코스트 상한 안에서 4명을 고릅니다. 상한은 랭크가 오를 때마다 늘어납니다.'], ['위임 / 속도', '위임을 켜면 아군도 자동으로 싸웁니다. 속도 버튼으로 전투를 빠르게 볼 수 있습니다.'], ['도전 / 투기장', '클리어한 스테이지는 더 강한 적과 다시 도전할 수 있습니다. 투기장은 10단계 시련입니다.'], ['소리', '좌하단 스피커 버튼 또는 M 키로 음소거합니다.']];
    h(`<div class="top"><button id="back">← 돌아가기</button></div><h3>게임 방법</h3><div class="cgrid" style="grid-template-columns:1fr">${T.map((t) => `<div class="cc" style="padding:10px 14px"><div class="bd"><div class="nm">${t[0]}</div><div class="sk" style="font-size:13px;white-space:normal">${t[1]}</div></div></div>`).join('')}</div>`);
    $.querySelector('#back').onclick = menu;
  }
  function colo() {
    const done = save.colo || {}, n = Object.keys(done).length;
    const rows = C.COLO.map((c) => {
      const s = C.STAGES[c.stage], ok = done[c.round], open = c.round === 1 || done[c.round - 1], nm = s.name.replace(/^\d+\.\s*/, '');
      return `<div class="cc ${open ? '' : 'lock'} ${ok ? 'achok' : ''}" style="padding:10px 12px"><div class="bd"><div class="nm">${ok ? '◆ ' : ''}${c.round}단계 · ${nm}</div><div class="sk">적 레벨 +${c.bonus} · ${s.h[0].length}x${s.h.length} 맵 · ${ok ? '최단 ' + ((save.coloBest || {})[c.round] || '-') + '턴 · 재도전 ' + Math.round(s.gold * 0.6) : '첫 돌파 ' + s.gold * 2}G</div><div class="ft">${open ? `<button data-co="${c.round}">${ok ? '재도전' : '도전'}</button>` : '<span class="muted">이전 단계를 돌파하세요</span>'}</div></div></div>`;
    }).join('');
    let nx = 11; while (done[nx]) nx++;
    const unlocked = !!done[10], recent = [];
    for (let r = Math.max(11, nx - 2); r < nx; r++) recent.push(r);
    const erow = (r, open, ok) => {
      const c = C.coloRound(r), s = C.STAGES[c.stage], mu = C.coloMult(r), nm = s.name.replace(/^\d+\.\s*/, '');
      const fg = Math.round(s.gold * 2 * mu) + (r % 5 === 0 ? r * 100 : 0);
      return `<div class="cc ${open ? '' : 'lock'} ${ok ? 'achok' : ''}" style="padding:10px 12px"><div class="bd"><div class="nm">${ok ? '◆ ' : ''}${r}단계 · ${nm}${r % 5 === 0 ? ' ★' : ''}</div><div class="sk">적 레벨 +${c.bonus} · ${s.h[0].length}x${s.h.length} 맵 · ${ok ? '최단 ' + ((save.coloBest || {})[r] || '-') + '턴 · 재도전 ' + Math.round(s.gold * 0.6 * mu) : '첫 돌파 ' + fg}G</div><div class="ft">${open ? `<button data-co="${r}">${ok ? '재도전' : '도전'}</button>` : '<span class="muted">이전 단계를 돌파하세요</span>'}</div></div></div>`;
    };
    const endless = `<h3 style="margin-top:22px">무한 투기장 <span class="muted" style="font-size:13px">최고 ${Math.max(save.coloMax || 0, 10)}단계</span></h3><p class="muted">10단계 이후는 끝이 없습니다. 단계마다 적 레벨이 1씩 오르고 보상은 25%씩 늘어나며, 5단계마다 ★ 보너스 골드가 붙습니다.</p><div class="cgrid">${recent.map((r) => erow(r, unlocked, true)).join('')}${erow(nx, unlocked, false)}${erow(nx + 1, false, false)}</div>`;
    h(`<div class="top"><button id="back">← 돌아가기</button><span class="sp"></span><div class="st"><b>${n}</b><span>돌파</span></div></div><h3>투기장</h3><p class="muted">내 부대로 강화된 적과 싸우는 10단계 시련. 순서대로 열리고, 첫 돌파 보상이 큽니다.</p><div class="cgrid">${rows}</div>${endless}`);
    $.querySelector('#back').onclick = menu;
    $.querySelectorAll('[data-co]').forEach((b) => (b.onclick = () => { if (!C.squadValid(save)) { msg = '편성이 올바르지 않습니다.'; return menu(); } const c = C.coloRound(+b.dataset.co); location.href = 'view3d.html#s=' + c.stage + '&co=' + c.bonus; }));
  }
  function codex() {
    const seen = save.seen || {}, kills = save.kills || {}, ids = Object.keys(C.MONSTERS).sort((a, b) => C.MONSTERS[a].tier - C.MONSTERS[b].tier);
    const met = ids.filter((k) => seen[k]).length, beat = ids.filter((k) => kills[k]).length;
    const where = {}; C.STAGES.forEach((stg, i) => (stg.enemy || []).forEach((e) => { (where[e[0]] = where[e[0]] || new Set()).add(i + 1); }));
    const cards = ids.map((id) => {
      const c = C.MONSTERS[id], sn = seen[id], kl = kills[id] || 0;
      const img = `assets/sprites/${c.sprite}_e.png`;
      return `<div class="cc ${sn ? '' : 'lock'}"><div class="pt" style="background-image:url(${sn ? img : 'none'});${sn ? '' : 'filter:brightness(0)'}"><i>${sn ? '처치 ' + kl : '미조우'}</i></div><div class="bd"><div class="nm">${sn ? c.name : '???'}<em>${'★'.repeat(c.tier)}</em></div>${kl ? `<div class="stat"><span><b>HP</b>${c.hp}</span><span><b>공</b>${c.atk}</span><span><b>방</b>${c.def}</span><span><b>이동</b>${c.mov}</span><span><b>사거리</b>${c.rmin}-${c.rmax}</span></div><div class="sk">${(c.skills || []).map((s) => s.name).join(" · ") || "특수 스킬 없음"}${sn && where[id] ? `<br><span style="color:#b9ab8a">출현: ${[...where[id]].slice(0, 8).join(', ')}${where[id].size > 8 ? ' 외 ' + (where[id].size - 8) : ''}스테이지</span>` : ''}</div>` : `<div class="sk">${sn ? '처치하면 능력치와 스킬이 기록됩니다.' : '아직 만나지 못했습니다.'}${sn && where[id] ? `<br><span style="color:#b9ab8a">출현: ${[...where[id]].slice(0, 8).join(', ')}${where[id].size > 8 ? ' 외 ' + (where[id].size - 8) : ''}스테이지</span>` : ''}</div>`}</div></div>`;
    }).join('');
    h(`<div class="top"><button id="back">← 돌아가기</button><span class="sp"></span><div class="st"><b>${met} / ${ids.length}</b><span>조우</span></div><div class="st"><b>${beat} / ${ids.length}</b><span>처치 기록</span></div></div><h3>몬스터 도감</h3><div class="cgrid">${cards}</div>`);
    $.querySelector('#back').onclick = menu;
  }
  function ach() {
    const done = C.achDone(save);
    const rows = C.ACH.map((a) => { const [c, g] = a.prog(save), ok = done.includes(a.id); return `<div class="cc ${ok ? 'achok' : ''}" style="padding:10px 12px"><div class="bd"><div class="nm">${ok ? '◆ ' : '◇ '}${a.name}</div><div class="sk">${a.desc}</div><div class="ft"><div class="bar"><i style="width:${Math.min(100, c / g * 100)}%"></i></div><span class="muted">${Math.min(c, g).toLocaleString()} / ${g.toLocaleString()}</span></div></div></div>`; }).join('');
    h(`<div class="top"><button id="back">← 돌아가기</button><span class="sp"></span><div class="st"><b>${done.length} / ${C.ACH.length}</b><span>달성</span></div></div><h3>업적</h3><div class="cgrid">${rows}</div>`);
    $.querySelector('#back').onclick = menu;
  }
  function form() {
    const avail = C.PLAYABLE.filter((id) => C.isUnlocked(save, id) && (save.levels[id] || 0) >= 1);
    let slots = ''; for (let i = 0; i < 4; i++) { const id = save.squad[i]; slots += id ? `<div class="slot" data-rm="${i}" style="background-image:url(${pt(id)})"><span>${C.CLASSES[id].name} Lv${save.levels[id] || 0} · 코스트 ${C.CLASSES[id].cost}<br>HP ${Math.round(C.CLASSES[id].hp * (1 + ((save.levels[id] || 1) - 1) * 0.08))} · 공 ${Math.round(C.CLASSES[id].atk * (1 + ((save.levels[id] || 1) - 1) * 0.08))} · ✕</span></div>` : '<div class="slot empty">빈 슬롯</div>'; }
    const add = avail.map((id) => { const c = C.CLASSES[id], full = C.squadCost(save.squad) + c.cost > save.costCap || save.squad.length >= 4; return `<div class="cc ${full ? 'lock' : ''}"><div class="pt" style="background-image:url(${pt(id)})"><i>Lv ${save.levels[id]}</i></div><div class="bd"><div class="nm">${c.name}<em>${'★'.repeat(c.tier)}</em></div><div class="stat"><span><b>HP</b>${c.hp}</span><span><b>공</b>${c.atk}</span><span><b>방</b>${c.def}</span></div><div class="sk">${(c.skills || []).map((s) => s.name).join(" · ") || "특수 스킬 없음"}</div><div class="ft"><span class="muted" style="flex:1">코스트 ${c.cost}</span><button data-ad="${id}" ${full ? 'disabled' : ''}>${full ? (save.squad.length >= 4 ? '슬롯 가득' : '코스트 부족') : '편성'}</button></div></div></div>`; }).join('');
    h(`<div class="top"><button id="back">← 돌아가기</button><button id="auto4" title="해금/레벨 상태와 코스트 상한을 고려해 가장 강한 조합을 자동으로 구성">자동 편성</button><span class="sp"></span><div class="st"><b${C.squadCost(save.squad) > save.costCap ? ' style="color:#ff8a7a"' : ''}>${C.squadCost(save.squad)} / ${save.costCap}</b><span>코스트 · 남은 ${Math.max(0, save.costCap - C.squadCost(save.squad))} · 최대 4기</span></div></div><h3>현재 부대</h3><div class="slots">${slots}</div><h3>출전 가능 클래스</h3><div class="cgrid">${add}</div><p class="muted">승리하면 랭크 포인트(RP)를 얻고, 랭크가 오를 때마다 코스트 상한이 1 늘어납니다.</p>`);
    $.querySelector('#back').onclick = menu;
    $.querySelector('#auto4').onclick = () => { save.squad = C.autoSquad(save); persist(); form(); };
    $.querySelectorAll('[data-rm]').forEach((b) => (b.onclick = () => { save.squad.splice(+b.dataset.rm, 1); persist(); form(); }));
    $.querySelectorAll('[data-ad]').forEach((b) => (b.onclick = () => { save.squad.push(b.dataset.ad); persist(); form(); }));
  }

  if (!save.stats && !localStorage.getItem('od-lore-howto-v1')) { try { localStorage.setItem('od-lore-howto-v1', '1'); } catch (e) { /* ignore */ } howto(); } else menu();
})();
