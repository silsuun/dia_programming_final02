// 물방울 파티클 하나 (색의 3원색 중 하나의 물감을 품고 있음)
class Particle {
  constructor(x, y, pigment) {
    // 물뿌리개: 오른쪽 아래로 20~60도 퍼지며 뿌려짐
    let angle = radians(random(20, 60));
    let speed = random(3, 5);
    this.pos = createVector(x, y);
    this.vel = createVector(cos(angle) * speed, sin(angle) * speed);
    this.pigment = pigment; // PIGMENTS의 번호 (0 청록, 1 자홍, 2 노랑)
    this.absorbed = false;  // 물체에 스며들면 true → 사라짐
  }

  applyForce(f) {
    this.vel.add(f);
  }

  update() {
    this.vel.y += 0.3; // 중력
    this.pos.add(this.vel);
  }

  isDead() {
    return this.absorbed || this.pos.y > height || this.pos.x < -50 || this.pos.x > width + 50;
  }

  show() {
    fill(PIGMENTS[this.pigment].show);
    circle(this.pos.x, this.pos.y, 4);
  }
}
