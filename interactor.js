// 파티클과 상호작용하는 모든 물체의 부모 클래스
class Interactor {
  constructor(x, y, light) {
    this.pos = createVector(x, y);
    this.light = light;
  }

  interact(p) {}  // 자식 클래스가 각자 구현
  show() {}

  contains(x, y) {
    return dist(x, y, this.pos.x, this.pos.y) < 15;
  }
}

// 물을 밀어내고(repeller), 가까이 지나가면 붉은 빛이 크게 번짐
class Repeller extends Interactor {
  constructor(x, y, light) {
    super(x, y, light);
    this.strength = 300;
    this.r = 50; // 이 거리 안을 지나가면 빛
  }

  interact(p) {
    let dir = p5.Vector.sub(p.pos, this.pos); // 바깥 방향
    let d = max(dir.mag(), 20); // 너무 가까우면 힘이 폭주하지 않게
    p.applyForce(dir.setMag(this.strength / (d * d)));
    // 가까울수록 크게 (50 → 120)
    if (d < this.r) this.light.flash("repel", this.pos.x, this.pos.y, "tomato", map(d, 0, this.r, 120, 50));
  }

  show() {
    fill("tomato");
    circle(this.pos.x, this.pos.y, 20);
  }
}

// 물을 끌어당기고(attractor), 가까이 지나가면 초록 빛이 작고 또렷하게 반짝임
class Attractor extends Interactor {
  constructor(x, y, light) {
    super(x, y, light);
    this.strength = 300;
    this.r = 50;
  }

  interact(p) {
    let dir = p5.Vector.sub(this.pos, p.pos); // 안쪽 방향
    let d = max(dir.mag(), 20);
    p.applyForce(dir.setMag(this.strength / (d * d)));
    // 가까울수록 작고 진하게 모임 (50 → 25)
    if (d < this.r) this.light.flash("attract", this.pos.x, this.pos.y, "lightgreen", map(d, 0, this.r, 25, 50));
  }

  show() {
    fill("lightgreen");
    circle(this.pos.x, this.pos.y, 20);
  }
}

// 물이 닿으면 표면을 타고 흐르고, 맞은 위치에서 위치에 따른 색으로 빛나는 원
class Obstacle extends Interactor {
  constructor(x, y, light, r) {
    super(x, y, light);
    this.r = r;
  }

  interact(p) {
    let n = p5.Vector.sub(p.pos, this.pos);
    if (n.mag() >= this.r) return;

    n.normalize();                                    // 표면의 바깥 방향
    p.pos = p5.Vector.add(this.pos, p5.Vector.mult(n, this.r));
    let vn = p.vel.dot(n);                         // 표면 쪽으로 향하는 속도
    if (vn < 0) p.vel.sub(p5.Vector.mult(n, 1.2 * vn)); // 없애고 살짝 튕김

    // 위치 → 색 (왼쪽 주황, 오른쪽 파랑)
    let amt = map(p.pos.x, this.pos.x - this.r, this.pos.x + this.r, 0, 1, true);
    let col = lerpColor(color(255, 140, 40), color(80, 170, 255), amt);
    this.light.flash("object", p.pos.x, p.pos.y, col, 40);
  }

  contains(x, y) {
    return dist(x, y, this.pos.x, this.pos.y) < this.r;
  }

  show() {
    fill(220, 210, 190);
    circle(this.pos.x, this.pos.y, this.r * 2);
  }
}
