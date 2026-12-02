# 오드 로어: 디오라마 (ODD LORE: DIORAMA)

> 턴제 택티컬 RPG [오드 로어: 재기의 부대](https://github.com/sigco3111/od-lore)의 규칙과 콘텐츠는 그대로 두고, 전투 화면을 **3D 복셀 디오라마**로 다시 만든 버전입니다. 설치나 빌드 없이 브라우저에서 바로 플레이할 수 있습니다.

**플레이:** https://sigco3111.github.io/od-lore-diorama/ · **갤러리:** https://sigco3111.github.io/od-lore-diorama/gallery.html

| 전투 (초원) | 전투 (사막) |
|---|---|
| ![초원 전투](docs/play-battle-grass.jpg) | ![사막 전투](docs/play-battle-desert.jpg) |

## 게임 소개
소수 정예 4명으로 부대를 꾸려 40개 전장을 돌파하는 턴제 전투 게임입니다. 아군과 적이 한 유닛씩 번갈아 행동하고, 상성·지형·OD 게이지를 읽는 것이 승패를 가릅니다. 전투는 3D 복셀 지형 위에서 진행되며, 화면은 드래그로 돌리고 휠로 확대할 수 있습니다.

## 특징
- **40개 전장, 5개 장**: 초원·가을·늪·던전·설원·사막·용암 테마 7종의 지형을 높이맵 그대로 복셀 블록으로 재구성
- **클래스 육성**: 병사·궁수에서 시작해 골드로 레벨을 올리고 조건을 채우면 상위 클래스가 해금됩니다 (클래스마다 코스트와 스킬이 다름)
- **부대 편성**: 코스트 상한 안에서 4명을 고릅니다. 상한은 랭크가 오를 때마다 늘어납니다
- **전투 규칙**: 상성(근접 > 궁병 > 마법 > 근접, 도적 > 신성), 숲 방어 +20%, 고저차 피해 보정, 공격과 피격으로 쌓이는 OD 게이지와 스킬
- **위임 / 속도**: 위임을 켜면 아군도 자동으로 싸우고, 속도 버튼으로 전투를 빠르게 볼 수 있습니다
- **도전 / 투기장**: 클리어한 스테이지 재도전, 10단계 투기장
- **몬스터 도감(35종), 업적(26개), 스토리 일러스트**와 BGM·효과음
- **유닛 표시 전환**: 전투 화면 좌하단 버튼으로 스프라이트 / 복셀 피겨를 바꿉니다. 선택은 저장됩니다
- **가림 처리**: 유닛 앞을 덮는 지형이나 오브젝트는 디더링 반투명으로 보입니다
- **갤러리 뷰어**: 40개 전장을 감상하는 별도 페이지 (`gallery.html`)

## 플레이 화면
| 로비 | 클래스 육성 |
|---|---|
| ![로비](docs/play-lobby.jpg) | ![클래스 육성](docs/play-grow.jpg) |

| 부대 편성 | 게임 방법 (첫 실행 안내) |
|---|---|
| ![부대 편성](docs/play-formation.jpg) | ![게임 방법](docs/play-howto.jpg) |

## 조작
- 전투: 아군 클릭으로 선택, 이동할 칸 클릭, 이어서 적을 클릭해 공격. 스킬은 선택한 유닛 패널에서 고릅니다. 칸에 마우스를 올리면 지형과 고도가 표시됩니다
- 3D 화면: 드래그 회전, 휠 확대
- 소리: 좌하단 스피커 버튼 또는 `M` 키

### 갤러리 단축키
| 키 | 동작 |
|---|---|
| ← / → | 이전 / 다음 전장 |
| Tab | 전체 갤러리 |
| 1 / 2 / 3 | 스프라이트 / 복셀 피겨 / 유닛 없음 |
| R | 자동 회전 |
| G | 타일 격자 |
| P | 스크린샷 저장 |
| H | UI 숨기기 |

주소 해시로 바로 열 수 있습니다. 예: `gallery.html#s=26&u=voxel`

### 갤러리 화면
![던전](docs/stage37-dungeon.jpg)

| 용암 (복셀 피겨) | 사막 (복셀 피겨) |
|---|---|
| ![용암](docs/stage26-lava-voxel.jpg) | ![사막](docs/stage23-desert.jpg) |

## 실행 방법
빌드 과정이 없는 정적 사이트입니다. 저장소를 받아 로컬 서버로 열면 됩니다.

```bash
git clone https://github.com/sigco3111/od-lore-diorama
cd od-lore-diorama
python3 -m http.server 8000   # http://localhost:8000/ 접속
```

규칙 검증: `node test.js`, `node sim.js` (원작과 같은 규칙 테스트)

## 기술
- **언어 / 런타임**: 바닐라 JavaScript(ES 모듈), HTML, CSS. 프레임워크와 번들러 없음
- **3D**: Three.js r187. `EffectComposer` 후처리 체인(SSAO, 안개, 틸트시프트, 블룸, 디더)은 [Cinderwatch](https://github.com/sigco3111/cinderwatch)에서 이식 (`src/cw/`)
- **복셀 메시** (`src/mesher.js`): 타일 1칸 = 복셀 4칸, 높이 1단계 = 복셀 3칸. 복셀 그리드를 면 컬링과 정점 AO가 들어간 단일 메시로 변환
- **지형 생성** (`src/diorama.js`): 지형, 나무, 장식을 스테이지 번호를 시드로 절차적으로 생성
- **복셀 피겨** (`src/units.js`): 스프라이트를 36칸 높이로 다운샘플해 앞면은 원본 색, 뒤쪽은 윤곽 거리만큼 압출
- **게임 규칙**: `src/core.js`(규칙 엔진), `src/ui.js`(로비 메뉴)는 원작 od-lore와 동일한 파일. 전투 `src/battle.js`가 복셀 지형 위에서 이동·공격·스킬·턴·AI·승패를 처리
- **데이터**: 맵 데이터는 원작 `src/core.js`의 STAGES를 JSON으로 추출 (`data/stages.json`)
- **저장**: 브라우저 localStorage (세이브 백업 코드 제공)

### 구조
```
index.html / game.css      로비와 메뉴
view3d.html                3D 전투 화면
gallery.html / style.css   복셀 디오라마 갤러리
src/core.js, ui.js         원작과 같은 규칙 엔진, 메뉴
src/battle.js              전투 진행
src/diorama.js, mesher.js  복셀 지형 생성과 메시화
src/units.js               스프라이트 -> 복셀 피겨
src/cw/                    후처리 렌더러 (Cinderwatch 이식)
data/stages.json           40개 전장 데이터
assets/                    스프라이트, 음악, 이펙트, 텍스처, 모델
```

## 라이선스와 크레딧
- 이 저장소는 MIT 라이선스입니다 (`LICENSE`). AI 이미지 생성으로 만든 유닛 스프라이트와 스토리 일러스트도 같은 MIT 라이선스로 배포합니다. 스프라이트와 맵 데이터는 [od-lore](https://github.com/sigco3111/od-lore)에서 가져왔습니다.
- 예외로, 화염구·고드름 이펙트 2종은 Clint Bellanger의 CC-BY 3.0 에셋이며 크레딧을 유지합니다. 그 외 외부 에셋(지형 테마 텍스처, 음악, 효과음, 스킬 이펙트 등)도 각 원 라이선스를 따릅니다. 출처와 라이선스는 [CREDITS.md](CREDITS.md)에 정리했습니다.
- 후처리 렌더러: [Cinderwatch](https://github.com/sigco3111/cinderwatch) (MIT, Copyright (c) 2026 kevintngo). `NOTICE`, `LICENSE-cinderwatch` 참고
- Three.js (MIT, `vendor/three/LICENSE`)
- `classic.html`은 초기 단순 렌더러 버전입니다
