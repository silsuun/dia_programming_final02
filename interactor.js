// 선분 a-b 위에서 점 p와 가장 가까운 점
function closestOnSegment(p, a, b) {
  let ab = p5.Vector.sub(b, a);
  let t = constrain(p5.Vector.sub(p, a).dot(ab) / ab.magSq(), 0, 1);
  return p5.Vector.add(a, ab.mult(t));
}

// 파티클과 상호작용하는 모든 물체의 부모 클래스 — 모두 선분(a-b)
class Interactor {
  constructor(x1, y1, x2, y2, sound) {
    this.a = createVector(x1, y1);
    this.b = createVector(x2, y2);
    this.sound = sound;
  }

  interact(p) {}  // 자식 클래스가 각자 구현
  show() {}

  // 선 그리기 (자식 클래스는 색만 정함)
  drawLine(c, w) {
    stroke(c);
    strokeWeight(w);
    line(this.a.x, this.a.y, this.b.x, this.b.y);
    strokeWeight(w + 6); // 끝점: 잡아서 늘리고 돌릴 수 있는 손잡이
    point(this.a.x, this.a.y);
    point(this.b.x, this.b.y);
  }

  // (x, y)가 어디를 잡았는지: "a" / "b" (끝점), "line" (선 전체), null
  grab(x, y) {
    let m = createVector(x, y);
    if (m.dist(this.a) < 10) return "a";
    if (m.dist(this.b) < 10) return "b";
    if (m.dist(closestOnSegment(m, this.a, this.b)) < 8) return "line";
    return null;
  }

  // 잡은 부분을 (dx, dy)만큼 옮기기
  moveBy(part, dx, dy) {
    if (part !== "b") this.a.add(dx, dy);
    if (part !== "a") this.b.add(dx, dy);
  }
}

// 선 쪽으로부터 물을 밀어내고(repeller), 가까이 지나가면 낮은 소리
class Repeller extends Interactor {
  constructor(x1, y1, x2, y2, sound) {
    super(x1, y1, x2, y2, sound);
    this.strength = 300;
    this.r = 50; // 이 거리 안을 지나가면 소리
  }

  interact(p) {
    let dir = p5.Vector.sub(p.pos, closestOnSegment(p.pos, this.a, this.b)); // 바깥 방향
    let d = max(dir.mag(), 20); // 너무 가까우면 힘이 폭주하지 않게
    p.applyForce(dir.setMag(this.strength / (d * d)));
    if (d < this.r) this.sound.play("repel", map(d, 0, this.r, 120, 250), "triangle", 0.25);
  }

  show() {
    this.drawLine("tomato", 2);
  }
}

// 선 쪽으로 물을 끌어당기고(attractor), 가까이 지나가면 높은 소리
class Attractor extends Interactor {
  constructor(x1, y1, x2, y2, sound) {
    super(x1, y1, x2, y2, sound);
    this.strength = 300;
    this.r = 50;
  }

  interact(p) {
    let dir = p5.Vector.sub(closestOnSegment(p.pos, this.a, this.b), p.pos); // 안쪽 방향
    let d = max(dir.mag(), 20);
    p.applyForce(dir.setMag(this.strength / (d * d)));
    if (d < this.r) this.sound.play("attract", map(d, 0, this.r, 2000, 1000), "square", 0.08);
  }

  show() {
    this.drawLine("lightgreen", 2);
  }
}

// 물이 부딪히면(선을 통과하려 하면) 튕기고 선을 타고 흐르는 선 오브젝트
// 부딪힌 위치에 따라 소리: a 끝 낮음 → b 끝 높음
class Obstacle extends Interactor {
  constructor(x1, y1, x2, y2, sound) {
    super(x1, y1, x2, y2, sound);
  }

  interact(p) {
    let ab = p5.Vector.sub(this.b, this.a);
    // 선의 어느 쪽에 있는지 (외적의 부호)
    let side0 = ab.x * (p.prev.y - this.a.y) - ab.y * (p.prev.x - this.a.x);
    let side1 = ab.x * (p.pos.y - this.a.y) - ab.y * (p.pos.x - this.a.x);
    if (side0 === 0 || side0 * side1 > 0) return; // 선을 넘지 않음

    // 이동 경로가 선과 만나는 지점이 선분 안쪽인지
    let k = side0 / (side0 - side1);
    let hit = p5.Vector.lerp(p.prev, p.pos, k);
    let t = p5.Vector.sub(hit, this.a).dot(ab) / ab.magSq();
    if (t < 0 || t > 1) return;

    // collide! 원래 있던 쪽으로 되돌리고 속도의 수직 성분을 없앰 (살짝 튕김)
    let n = createVector(-ab.y, ab.x).normalize();
    if (side0 < 0) n.mult(-1); // 원래 있던 쪽을 향하는 법선
    p.pos = p5.Vector.add(hit, p5.Vector.mult(n, 1));
    let vn = p.vel.dot(n); // 선 쪽으로 향하는 속도 (음수)
    p.vel.sub(p5.Vector.mult(n, 1.2 * vn));

    // 세게 부딪혔을 때만 소리 (선을 타고 흐르는 중엔 조용히)
    if (-vn > 1) this.sound.play("object", map(t, 0, 1, 400, 1600), "sine", 0.3);
  }

  show() {
    this.drawLine(color(220, 210, 190), 3);
  }
}
