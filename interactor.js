// 파티클과 상호작용하는 모든 물체의 부모 클래스
class Interactor {
  constructor(x, y, sound) {
    this.pos = createVector(x, y);
    this.sound = sound;
    this.field = null; // 소리가 남긴 색 (자식 클래스가 반지름에 맞춰 만듦)
  }

  interact(p) {}  // 자식 클래스가 각자 구현
  show() {}

  contains(x, y) {
    return dist(x, y, this.pos.x, this.pos.y) < 15;
  }

  // 소리를 내고, 소리가 났으면 그 소리를 색으로 바꿔 충돌 위치에 스며들게 함
  ring(p, name, freq, type, maxVol) {
    if (!this.sound.play(name, freq, type, maxVol)) return;
    let offset = p5.Vector.sub(p.pos, this.pos);
    this.field.deposit(offset, freq, type, 0.25 + 0.5 * this.sound.volume);
  }
}

// 물을 밀어내고(repeller), 가까이 지나가면 낮은 소리
class Repeller extends Interactor {
  constructor(x, y, sound) {
    super(x, y, sound);
    this.strength = 300;
    this.r = 50; // 이 거리 안을 지나가면 소리
    this.field = new ColorField(this.r, 24);
  }

  interact(p) {
    let dir = p5.Vector.sub(p.pos, this.pos); // 바깥 방향
    let d = max(dir.mag(), 20); // 너무 가까우면 힘이 폭주하지 않게
    p.applyForce(dir.setMag(this.strength / (d * d)));
    if (d < this.r) this.ring(p, "repel", map(d, 0, this.r, 120, 250), "triangle", 0.25);
  }

  show() {
    this.field.show(this.pos.x, this.pos.y);
    fill("tomato");
    circle(this.pos.x, this.pos.y, 20);
  }
}

// 물을 끌어당기고(attractor), 가까이 지나가면 높은 소리
class Attractor extends Interactor {
  constructor(x, y, sound) {
    super(x, y, sound);
    this.strength = 300;
    this.r = 50;
    this.field = new ColorField(this.r, 24);
  }

  interact(p) {
    let dir = p5.Vector.sub(this.pos, p.pos); // 안쪽 방향
    let d = max(dir.mag(), 20);
    p.applyForce(dir.setMag(this.strength / (d * d)));
    if (d < this.r) this.ring(p, "attract", map(d, 0, this.r, 2000, 1000), "square", 0.08);
  }

  show() {
    this.field.show(this.pos.x, this.pos.y);
    fill("lightgreen");
    circle(this.pos.x, this.pos.y, 20);
  }
}

// 물이 닿으면 표면을 타고 흐르고, 맞은 위치에 따라 소리 나는 원
class Obstacle extends Interactor {
  constructor(x, y, sound, r) {
    super(x, y, sound);
    this.r = r;
    this.field = new ColorField(r, 40);
  }

  interact(p) {
    let n = p5.Vector.sub(p.pos, this.pos);
    if (n.mag() >= this.r) return;

    n.normalize();                                    // 표면의 바깥 방향
    p.pos = p5.Vector.add(this.pos, p5.Vector.mult(n, this.r));
    let vn = p.vel.dot(n);                         // 표면 쪽으로 향하는 속도
    if (vn < 0) p.vel.sub(p5.Vector.mult(n, 1.2 * vn)); // 없애고 살짝 튕김

    // 위치 → 음높이 (왼쪽 낮음, 오른쪽 높음)
    let freq = map(p.pos.x, this.pos.x - this.r, this.pos.x + this.r, 400, 1600, true);
    this.ring(p, "object", freq, "sine", 0.3);
  }

  contains(x, y) {
    return dist(x, y, this.pos.x, this.pos.y) < this.r;
  }

  show() {
    fill(220, 210, 190);
    circle(this.pos.x, this.pos.y, this.r * 2);
    this.field.show(this.pos.x, this.pos.y);
  }
}
