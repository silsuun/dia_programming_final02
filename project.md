# Ceramic Sound

물뿌리개로 물을 뿌리면, 물방울이 오브젝트·repeller·attractor에 닿으며 소리가 나는 p5.js 스케치.

브랜치: `ceramic_sound`

## 실행

브라우저 사운드 정책 때문에 로컬 서버로 여는 것을 권장.

```
python -m http.server 8123
```

→ http://localhost:8123 접속 후 화면을 한 번 클릭하면 소리가 켜짐.

## 조작

| 입력 | 동작 |
| --- | --- |
| 마우스 누르기 | 마우스 위치에서 물 뿌리기 (오른쪽 아래로 퍼짐) |
| `R` | 마우스 위치에 repeller 추가 |
| `A` | 마우스 위치에 attractor 추가 |
| 점 드래그 | repeller / attractor 옮기기 |
| 마우스 휠 | 물의 양 (1~10) |

## 소리 규칙

| 물체 | 효과 | 소리 | 음높이 |
| --- | --- | --- | --- |
| 오브젝트 (원) | 물이 표면을 타고 흘러내림 | 사인파 | 맞은 위치: 왼쪽 400Hz → 오른쪽 1600Hz |
| repeller (빨강) | 물을 밀어냄 | 삼각파, 낮은 '웅' | 가까울수록 낮게 (250 → 120Hz) |
| attractor (초록) | 물을 끌어당김 | 사각파, 높은 '삑' | 가까울수록 높게 (1000 → 2000Hz) |

- 물의 양이 많을수록 소리가 커짐.
- 소리는 0.3초 동안 짧게 울리고 사라짐.
- 소리 종류별로 30ms에 한 번만 재생 (겹침 방지).

## 빛 규칙 (소리 대신, `new_output01`)

collide 결과를 소리 대신 빛으로 표현. `Sound` 대신 `Light`(light.js)를 각 Interactor가 공유.

| 물체 | 빛 위치 | 색 | 크기 |
| --- | --- | --- | --- |
| 오브젝트 (원) | 물이 맞은 지점 | 맞은 위치: 왼쪽 주황 → 오른쪽 파랑 | 40 |
| repeller (빨강) | repeller 중심 | tomato | 가까울수록 크게 (50 → 120) |
| attractor (초록) | attractor 중심 | lightgreen | 가까울수록 작고 진하게 (50 → 25) |

- 물의 양이 많을수록 빛이 밝아짐 (`light.brightness` 0.3 ~ 1).
- 빛은 0.3초 동안 번지며 사라짐, ADD 블렌드라 겹칠수록 밝아짐.
- 빛 종류별로 30ms에 한 번만 켜짐 (소리와 같은 규칙).

## 파일 구조

| 파일 | 내용 |
| --- | --- |
| `index.html` | p5.js와 스크립트 로드 |
| `sketch.js` | 물체 목록·소리·드래그·입력 처리 |
| `particle_system.js` | `ParticleSystem` — 물방울 뿌리기(`emit`), 이동·상호작용·삭제·그리기(`run`) |
| `interactor.js` | `Interactor`(부모)와 자식 `Repeller`, `Attractor`, `Obstacle` |
| `particle.js` | `Particle` — 물방울 하나: 뿌려짐, 중력, 수명(`isDead`) |
| `sound.js` | `Sound` — Web Audio로 짧은 소리, 종류별 겹침 방지 |

## 객체 구조

```
sketch.js
 ├─ ParticleSystem        emit(x, y) / run(interactors)
 │   └─ Particle[]
 ├─ Interactor[]          interact(particle) / show() / contains(x, y)
 │   ├─ Repeller          밀어냄 + 낮은 소리
 │   ├─ Attractor         당김 + 높은 소리
 │   └─ Obstacle          충돌·흐르기 + 위치에 따른 소리
 └─ Sound                 각 Interactor가 공유
```

- 새로운 물체를 추가하려면 `Interactor`를 상속하는 클래스를 만들고 `interact()`와 `show()`만 구현하면 됨. `ParticleSystem`은 수정할 필요 없음.
- 모든 물체는 드래그로 옮길 수 있음 (원 오브젝트 포함).

## 조절 포인트

- 뿌리는 각도/세기: `particle.js`의 `random(20, 60)`, `random(3, 5)`
- 힘의 세기 / 소리 나는 거리: `interactor.js`의 `this.strength`, `this.r`
- 표면에서 튕기는 정도: `interactor.js` `Obstacle`의 `1.2` (1.0이면 더 붙어서 흐름)
- 오브젝트 위치/크기: `sketch.js`의 `new Obstacle(width / 2, 380, sound, 80)`

## 참고

- 소리는 p5.sound 대신 브라우저 기본 Web Audio API 사용 (p5 2.x용 p5.sound API가 달라서 단순하게).
