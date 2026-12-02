# 오드 로어 복셀 디오라마

[오드 로어: 재기의 부대](https://github.com/sigco3111/od-lore)의 규칙과 콘텐츠 그대로, 전투 화면을 3D 복셀 디오라마로 다시 만든 버전입니다. 설치와 빌드 없이 브라우저에서 바로 플레이할 수 있습니다.

- `index.html`: 게임 (메뉴, 부대 편성, 클래스 육성, 도감, 업적은 원작과 동일 / 전투는 복셀 디오라마)
- `gallery.html`: 40개 전장을 감상하는 디오라마 갤러리 뷰어

## 게임 구성
- 규칙 엔진 `src/core.js`, 메뉴 `src/ui.js`는 원작 od-lore와 동일한 파일을 그대로 사용
- 전투 `src/battle.js`: `src/diorama.js`의 복셀 지형 위에서 이동/공격/스킬/턴/AI/승패를 플레이. 유닛은 스프라이트를 실시간 변환한 복셀 피겨
- 검증: `node test.js`, `node sim.js` (원작과 같은 규칙 테스트)

## 갤러리 뷰어 (gallery.html)

![초원](docs/stage01-grass.jpg)

## 특징
- 40개 스테이지 전체를 높이맵, 지형(평지·숲·물), 테마 7종 그대로 복셀 블록으로 재구성
- 유닛 표시 방식 선택: 기존 스프라이트 / 스프라이트에서 만든 복셀 피겨 / 숨김
- 정점 AO 복셀 메시, 그림자, 블룸, 테마별 하늘·안개·조명, 횃불·용암 발광, 눈·낙엽·불씨 같은 분위기 파티클
- 40개 전장 썸네일 갤러리, 궤도 카메라(드래그 회전, 휠 확대, 우클릭 이동), 스크린샷 저장
- 유닛에 마우스를 올리면 이름과 레벨 표시

| 용암 (복셀 피겨) | 사막 (복셀 피겨) |
|---|---|
| ![용암](docs/stage26-lava-voxel.jpg) | ![사막](docs/stage23-desert.jpg) |

![던전](docs/stage37-dungeon.jpg)

## 조작
| 키 | 동작 |
|---|---|
| ← / → | 이전 / 다음 전장 |
| Tab | 전체 갤러리 |
| 1 / 2 / 3 | 스프라이트 / 복셀 피겨 / 유닛 없음 |
| R | 자동 회전 |
| G | 타일 격자 |
| P | 스크린샷 저장 |
| H | UI 숨기기 |

주소 해시로 바로 열 수 있습니다. 예: `#s=26&u=voxel`

## 기술
- Three.js r187(ES 모듈, 빌드 없음), EffectComposer + UnrealBloom
- 타일 1칸 = 복셀 4칸, 높이 1단계 = 복셀 3칸. 복셀 그리드를 면 컬링과 정점 AO가 들어간 단일 메시로 변환 (`src/mesher.js`)
- 지형, 나무, 장식은 스테이지 번호를 시드로 한 절차적 생성 (`src/diorama.js`)
- 복셀 피겨는 스프라이트를 36칸 높이로 다운샘플해 앞면은 원본 색, 뒤쪽은 윤곽 거리만큼 압출 (`src/units.js`)
- 맵 데이터는 원본 `src/core.js`의 STAGES를 JSON으로 추출 (`data/stages.json`)

## 크레딧
맵 데이터와 유닛 스프라이트는 [od-lore](https://github.com/sigco3111/od-lore)에서 가져왔습니다. 스프라이트는 원 프로젝트에서 AI 이미지 생성으로 제작한 것이며 재사용 조건은 프로젝트 소유자 판단에 따릅니다. Three.js는 MIT 라이선스입니다 (`vendor/three/LICENSE`).

## 렌더러 / 크레딧
- 화면은 [Cinderwatch](https://github.com/sigco3111/cinderwatch)(MIT, Copyright (c) 2026 kevintngo)의 후처리 체인(SSAO·안개·틸트시프트·블룸·디더)과 디테일 텍스처/물 셰이더를 이식해 사용합니다. `NOTICE`, `LICENSE-cinderwatch` 참고.
- `classic.html`은 초기 단순 렌더러 버전입니다.
