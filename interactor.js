// 파티클과 상호작용하는 모든 물체의 부모 클래스
class Interactor {
  constructor(x, y, sound) {
    this.pos = createVector(x, y);
    this.sound = sound;
  }

  interact(p) {}  // 자식 클래스가 각자 구현
  show() {}

  contains(x, y) {
    return dist(x, y, this.pos.x, this.pos.y) < 15;
  }
}

// 물을 밀어내고(repeller), 가까이 지나가면 낮은 소리
class Repeller extends Interactor {
  constructor(x, y, sound) {
    super(x, y, sound);
    this.strength = 300;
    this.r = 50; // 이 거리 안을 지나가면 소리
  }

  interact(p) {
    let dir = p5.Vector.sub(p.pos, this.pos); // 바깥 방향
    let d = max(dir.mag(), 20); // 너무 가까우면 힘이 폭주하지 않게
    p.applyForce(dir.setMag(this.strength / (d * d)));
    if (d < this.r) this.sound.play("repel", map(d, 0, this.r, 120, 250), "triangle", 0.25);
  }

  show() {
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
  }

  interact(p) {
    let dir = p5.Vector.sub(this.pos, p.pos); // 안쪽 방향
    let d = max(dir.mag(), 20);
    p.applyForce(dir.setMag(this.strength / (d * d)));
    if (d < this.r) this.sound.play("attract", map(d, 0, this.r, 2000, 1000), "square", 0.08);
  }

  show() {
    fill("lightgreen");
    circle(this.pos.x, this.pos.y, 20);
  }
}

// 물을 끌어당기는 원 오브젝트 (attractor).
// 닿은 물방울은 그 자리에 스며들어 사라지고, 품고 있던 원색 물감이 원 안에서 퍼져 섞임
class Obstacle extends Interactor {
  constructor(x, y, sound, r) {
    super(x, y, sound);
    this.r = r;
    this.strength = 1500;
    this.field = new ColorField(r);
  }

  interact(p) {
    let dir = p5.Vector.sub(this.pos, p.pos); // 안쪽 방향
    let d = dir.mag();

    if (d >= this.r) {
      // 끌어당김 (가까울수록 셈)
      p.applyForce(dir.setMag(this.strength / (d * d)));
      return;
    }

    // 닿음 → 표면 바로 안쪽에 물감이 스며들고 물방울은 사라짐
    let offset = p5.Vector.sub(p.pos, this.pos).setMag(this.r * 0.93);
    this.field.deposit(offset, p.pigment);
    p.absorbed = true;

    // 위치 → 음높이 (왼쪽 낮음, 오른쪽 높음)
    let freq = map(p.pos.x, this.pos.x - this.r, this.pos.x + this.r, 400, 1600, true);
    this.sound.play("object", freq, "sine", 0.3);
  }

  contains(x, y) {
    return dist(x, y, this.pos.x, this.pos.y) < this.r;
  }

  show() {
    this.field.show(this.pos.x, this.pos.y);
  }
}
