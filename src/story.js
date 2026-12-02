(function (root) {
  // 스토리: 장면별 일러스트 + 대사. 등장인물 이름은 이 프로젝트의 자체 설정입니다.
  const SCENES = {
    prologue: { title: '프롤로그 · 무너진 왕국', img: 'prologue', lines: [
      '왕국 알데아는 하루아침에 무너졌다. 성은 불탔고, 군대는 흩어졌다.',
      '살아남은 것은 단장 카일, 궁수 리나, 마법사 에리스, 그리고 이름 없는 병사들뿐이었다.',
      '카일: "끝난 게 아니야. 우리가 서 있는 한, 이 부대는 다시 일어선다."',
      '재기의 부대. 폐허 위에서, 그들의 첫 번째 원정이 시작된다.'] },
    ch1: { title: '제1장 · 재기의 서막', img: 'ch1', lines: [
      '가을빛 초원 너머, 국경 마을의 수문장이 도움을 청해 왔다. 도적과 고블린 때문에 길이 막혔다고 한다.',
      '리나: "작은 마을부터 지켜야 사람들이 우리를 믿어요."',
      '카일: "좋아. 첫 전투다. 한 명도 잃지 말자."'] },
    ch2: { title: '제2장 · 어둠의 잔재', img: 'ch2', lines: [
      '마을을 구한 부대는 소문을 따라 늪지와 옛 요새로 향했다. 이곳엔 왕국이 무너질 때 풀려난 어둠이 아직 남아 있다.',
      '에리스: "마력이 이상해요. 누군가 이 땅의 괴물들을 일부러 깨우고 있어요."',
      '카일: "배후를 찾아야 한다. 횃불을 꺼뜨리지 마."'] },
    ch3: { title: '제3장 · 균열의 땅', img: 'ch3', lines: [
      '대지가 갈라지고, 하늘에는 바위 조각이 떠 있다. 균열 속에서 거미와 오크 부족이 쏟아져 나오고 있었다.',
      '리나: "이건 자연재해가 아니에요. 누군가 땅을 찢었어요."',
      '에리스: "균열의 중심에서 같은 마력이 느껴져요. 왕국을 무너뜨린 그 힘이에요."'] },
    ch4: { title: '제4장 · 불과 서리', img: 'ch4', lines: [
      '화염의 사막과 얼어붙은 성당, 서로 다른 두 땅이 한 지점에서 맞닿아 있다. 괴물들의 힘이 눈에 띄게 강해졌다.',
      '카일: "여기서부터는 한 번의 실수가 부대의 끝이다. 편성을 다시 확인하자."',
      '리나: "불과 서리 모두 넘어서 가요. 우리에겐 돌아갈 곳이 있잖아요."'] },
    ch5: { title: '제5장 · 최후의 시련', img: 'ch5', lines: [
      '폭풍 속에 솟은 탑. 모든 균열과 괴물의 근원, 잿빛 연금술사 모르간의 연구소가 눈앞에 있다.',
      '에리스: "그는 왕국의 금단 연구로 괴물을 만들어 왔어요. 이제 끝낼 수 있어요."',
      '카일: "모두 여기까지 와 줘서 고맙다. 마지막이다. 가자!"'] },
    epilogue: { title: '에필로그 · 재기', img: 'epilogue', lines: [
      '연구소의 마지막 불이 꺼지고, 하늘을 덮던 폭풍이 걷혔다. 괴물들은 더 이상 깨어나지 않았다.',
      '왕국은 아직 폐허지만, 사람들이 하나둘 돌아와 성벽을 다시 쌓기 시작했다.',
      '카일: "이건 시작일 뿐이야. 하지만 이번엔, 우리가 함께야."',
      '재기의 부대는 새로운 아침 속으로 걸어 나갔다. - 끝 -'] }
  };
  const ORDER = ['prologue', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'epilogue'];
  function play(keys, done) {
    keys = keys.filter((k) => SCENES[k]); if (!keys.length) { if (done) done(); return; }
    keys.forEach((k) => { new Image().src = 'assets/story/' + SCENES[k].img + '.jpg'; });
    let ki = 0, li = 0;
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:100;background:#000;display:flex;align-items:center;justify-content:center;font-family:"Noto Sans KR",system-ui,sans-serif';
    ov.innerHTML = '<style>@keyframes odkb{from{transform:scale(1.02) translateX(0)}to{transform:scale(1.12) translateX(-1.5%)}}#odsimg{position:absolute;inset:0;background-size:cover;background-position:center;animation:odkb 14s ease-out forwards}#odsbox{position:absolute;left:50%;bottom:4%;transform:translateX(-50%);width:min(860px,94vw);box-sizing:border-box;background:linear-gradient(#1c1511f2,#120d0af7);border:1px solid #c9a24a;border-radius:4px;padding:14px 20px 12px;color:#ece2c8;box-shadow:0 6px 30px #000a,inset 0 0 0 3px #120f0d,inset 0 0 0 4px #8f6f2c66}#odsttl{font:700 13px "Gowun Batang",serif;letter-spacing:.15em;color:#c9a24a;margin-bottom:6px}#odstxt{font-size:16px;line-height:1.65;min-height:3.3em}#odsbtn{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}#odsbtn button{background:linear-gradient(#3a2f23,#2a2119);color:#e9dfc8;border:1px solid #8f6f2c;border-radius:3px;padding:6px 16px;font:600 13px "Noto Sans KR",system-ui;cursor:pointer}#odsbtn button.pri{background:linear-gradient(#b3862f,#7d5a17);color:#1a1209;border-color:#e0bd68}@media(max-width:640px){#odstxt{font-size:14px}}</style><div id="odsimg"></div><div id="odsbox"><div id="odsttl"></div><div id="odstxt"></div><div id="odsbtn"><button id="odsskip">건너뛰기</button><button id="odsnext" class="pri">다음</button></div></div>';
    document.body.appendChild(ov);
    const $ = (s) => ov.querySelector(s);
    function show() {
      const sc = SCENES[keys[ki]];
      if (li === 0) { const im = $('#odsimg'); im.style.backgroundImage = 'url(assets/story/' + sc.img + '.jpg)'; im.style.animation = 'none'; void im.offsetWidth; im.style.animation = ''; }
      const N = window.I18N ? window.I18N.n : (x) => x, L = window.I18N ? window.I18N.L : (a) => a;
      $('#odsttl').textContent = N(sc.title); $('#odstxt').textContent = N(sc.lines[li]); $('#odsskip').textContent = L('건너뛰기', 'Skip');
      $('#odsnext').textContent = (li === sc.lines.length - 1 && ki === keys.length - 1) ? L('닫기', 'Close') : L('다음', 'Next');
    }
    function next() { const sc = SCENES[keys[ki]]; if (li < sc.lines.length - 1) { li++; show(); } else if (ki < keys.length - 1) { ki++; li = 0; show(); } else finish(); }
    function finish() { ov.remove(); document.removeEventListener('keydown', key); if (done) done(); }
    function key(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } else if (e.key === 'Escape') finish(); }
    document.addEventListener('keydown', key);
    $('#odsnext').onclick = next; $('#odsskip').onclick = finish; show();
  }
  root.Story = { SCENES, ORDER, play };
})(window);
