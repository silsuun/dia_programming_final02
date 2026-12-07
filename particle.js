// 물방울 파티클 하나 (점)
class Particle {
  constructor(x, y) {
    // 물뿌리개: 오른쪽 아래로 20~60도 퍼지며 뿌려짐
    let angle = radians(random(20, 60));
    let speed = random(3, 5);
    this.pos = createVector(x, y);
    this.prev = this.pos.copy(); // 직전 프레임 위치 (선을 통과했는지 판정용)
    this.vel = createVector(cos(angle) * speed, sin(angle) * speed);
  }

  applyForce(f) {
    this.vel.add(f);
  }

  update() {
    this.prev.set(this.pos);
    this.vel.y += 0.3; // 중력
    this.pos.add(this.vel);
  }

  isDead() {
    return this.pos.y > height || this.pos.x < -50 || this.pos.x > width + 50;
  }

  show() {
    point(this.pos.x, this.pos.y);
  }
}
