// 물방울 파티클(Particle)들을 만들고, 움직이고, 지우는 파티클 시스템
class ParticleSystem {
  constructor() {
    this.particles = [];
    this.flow = 3;    // 한 번에 뿌리는 파티클 개수 (물의 양, 1~10)
    this.pigment = 0; // 지금 뿌리는 물감 (PIGMENTS 번호)
  }

  setFlow(n) {
    this.flow = constrain(n, 1, 10);
  }

  // 다음 원색으로 바꾸기 (청록 → 자홍 → 노랑 → …)
  nextPigment() {
    this.pigment = (this.pigment + 1) % PIGMENTS.length;
  }

  // (x, y)에서 지금 고른 원색의 물방울 뿌리기
  emit(x, y) {
    for (let i = 0; i < this.flow; i++) this.particles.push(new Particle(x, y, this.pigment));
  }

  // 이동 → 물체들과 상호작용 → 수명이 다하면 삭제 → 그리기
  run(interactors) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      let p = this.particles[i];
      p.update();
      for (let it of interactors) it.interact(p);
      if (p.isDead()) this.particles.splice(i, 1);
      else p.show();
    }
  }
}
