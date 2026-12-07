# Ceramic Sound

물뿌리개로 색의 3원색 물방울을 뿌리면, 물방울을 끌어당기는 원 오브젝트에 닿아 스며들고, 색이 오브젝트 안에서 퍼지고 섞여 비눗방울처럼 보이는 p5.js 스케치. 닿을 때마다 소리가 남.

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
| 마우스 누르기 | 마우스 위치에서 지금 색의 물 뿌리기 (오른쪽 아래로 퍼짐). 손을 떼면 다음 원색으로 바뀜 |
| `1` / `2` / `3` | 청록 / 자홍 / 노랑 고르기 |
| `R` | 마우스 위치에 repeller 추가 |
| `A` | 마우스 위치에 attractor 추가 |
| 물체 드래그 | 원 오브젝트 / repeller / attractor 옮기기 |
| 마우스 휠 | 물의 양 (1~10) |

왼쪽 위의 동그라미가 지금 뿌리는 색.

## 색: 3원색이 스며들어 퍼지고 섞임

- 물방울은 색의 3원색(청록·자홍·노랑) 중 하나의 물감을 품고 있음.
- 원 오브젝트는 attractor: 물방울을 끌어당기고(`strength / d²`), 닿은 물방울은 그 자리에 스며들어 사라짐.
- 스며든 물감은 오브젝트 안에서 천천히 번져 퍼짐. 칸마다 스며드는 정도가 달라(noise) 번짐 경계가 울퉁불퉁함. 원 밖으로는 새지 않고, 사라지지 않음.
- 색이 만나면 물감처럼 섞임 (감산 혼합):

| 섞인 물감 | 색 |
| --- | --- |
| 청록 + 노랑 | 초록 |
| 자홍 + 노랑 | 빨강 |
| 청록 + 자홍 | 파랑 |

- 비눗방울 느낌: 그릴 때 중심에서의 거리마다 다른 각도로 색을 휘어 보여줘서, 섞인 색이 막처럼 천천히 일렁임 (물감 자체는 옮기지 않아 색이 뭉개지지 않음). 흰 테두리와 하이라이트를 얹음.
- 검게 되지 않게: 색은 세 물감의 **양이 아니라 비율**로 정함. 양은 진하기에만 쓰이고 진하기도 일정 이상 올라가지 않음.
- 밝고 투명하게: 아무리 진해도 빛이 45%는 비치고(`BRIGHT`), 물감 진하기를 낮춰(`DEPTH`) 파스텔처럼 맑게 보임.

## 소리 규칙

| 물체 | 효과 | 소리 | 음높이 |
| --- | --- | --- | --- |
| 오브젝트 (원) | 물을 끌어당기고, 닿으면 스며듦 | 사인파 | 닿은 위치: 왼쪽 400Hz → 오른쪽 1600Hz |
| repeller (빨강) | 물을 밀어냄 | 삼각파, 낮은 '웅' | 가까울수록 낮게 (250 → 120Hz) |
| attractor (초록) | 물을 끌어당김 | 사각파, 높은 '삑' | 가까울수록 높게 (1000 → 2000Hz) |

- 물의 양이 많을수록 소리가 커짐.
- 소리는 0.3초 동안 짧게 울리고 사라짐.
- 소리 종류별로 30ms에 한 번만 재생 (겹침 방지).

## 파일 구조

| 파일 | 내용 |
| --- | --- |
| `index.html` | p5.js와 스크립트 로드 |
| `sketch.js` | 물체 목록·소리·드래그·입력·색 고르기 |
| `particle_system.js` | `ParticleSystem` — 지금 색으로 물방울 뿌리기(`emit`), 다음 색(`nextPigment`), 이동·상호작용·삭제·그리기(`run`) |
| `interactor.js` | `Interactor`(부모)와 자식 `Repeller`, `Attractor`, `Obstacle` |
| `particle.js` | `Particle` — 물방울 하나: 물감 색, 뿌려짐, 중력, 스며들면 사라짐(`isDead`) |
| `color_field.js` | `PIGMENTS`(3원색), `ColorField` — 물감이 스며들고(`deposit`) 번지고(`diffuse`) 섞인 색을 비눗방울처럼 그림(`render`, `show`) |
| `sound.js` | `Sound` — Web Audio로 짧은 소리, 종류별 겹침 방지 |

## 객체 구조

```
sketch.js
 ├─ ParticleSystem        emit(x, y) / nextPigment() / run(interactors)
 │   └─ Particle[]        pigment (0 청록, 1 자홍, 2 노랑)
 ├─ Interactor[]          interact(particle) / show() / contains(x, y)
 │   ├─ Repeller          밀어냄 + 낮은 소리
 │   ├─ Attractor         당김 + 높은 소리
 │   └─ Obstacle          당김 + 닿으면 스며듦 + 위치에 따른 소리
 │       └─ ColorField    물감이 퍼지고 섞이는 격자
 └─ Sound                 각 Interactor가 공유
```

- 새로운 물체를 추가하려면 `Interactor`를 상속하는 클래스를 만들고 `interact()`와 `show()`만 구현하면 됨. `ParticleSystem`은 수정할 필요 없음.
- 모든 물체는 드래그로 옮길 수 있음 (원 오브젝트 포함). 스며든 색은 오브젝트와 함께 움직임.

## 조절 포인트

- 뿌리는 각도/세기: `particle.js`의 `random(20, 60)`, `random(3, 5)`
- 힘의 세기 / 소리 나는 거리: `interactor.js`의 `this.strength`, `this.r`
- 오브젝트가 끌어당기는 힘: `interactor.js` `Obstacle`의 `this.strength = 1500`
- 물방울 하나의 물감 양: `color_field.js`의 `deposit(..., amount = 2.5)`
- 번지는 속도: `color_field.js`의 `diffuse(k = 0.1)` (크면 빨리 퍼지고 빨리 한 색이 됨)
- 일렁임 세기: `color_field.js` `render`의 `0.5 * Math.sin(...)`
- 밝기·투명함: `color_field.js` 맨 위의 `BRIGHT = 0.45` (키우면 더 밝고 투명하게)
- 색의 진하기: `color_field.js` 맨 위의 `DEPTH = 1.6` (키우면 진하게, 줄이면 더 연하게)
- 3원색이 흡수하는 빛 / 물방울 색: `color_field.js`의 `PIGMENTS`의 `ink`, `show`
- 오브젝트 위치/크기: `sketch.js`의 `new Obstacle(width / 2, 380, sound, 80)`

## 참고

- 소리는 p5.sound 대신 브라우저 기본 Web Audio API 사용 (p5 2.x용 p5.sound API가 달라서 단순하게).
