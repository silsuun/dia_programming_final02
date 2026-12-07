// 물체 안에 스며든 물감이 퍼지고 섞이는 곳.
// 물방울(색의 3원색)이 닿은 자리에 물감이 스며들고 → 번지듯 퍼지고 → 만나면 물감처럼 섞임(감산 혼합).
// 섞인 색이 천천히 소용돌이치듯 일렁여 비눗방울 막처럼 보임.

// 색의 3원색. ink: 이 물감이 흡수하는 빛 (R, G, B 순), show: 물방울 색
const PIGMENTS = [
  { name: "청록", ink: [1, 0, 0], show: [0, 180, 235] },
  { name: "자홍", ink: [0, 1, 0], show: [235, 0, 140] },
  { name: "노랑", ink: [0, 0, 1], show: [255, 225, 0] },
];
const BRIGHT = 0.45; // 아무리 진해도 비치는 빛 (클수록 밝고 투명)
const DEPTH = 1.6;   // 물감의 진하기 (작을수록 연하고 투명)

class ColorField {
  // radius: 물감이 퍼질 원의 반지름, n: 격자 크기 (n×n)
  constructor(radius, n = 64) {
    this.radius = radius;
    this.n = n;
    this.cell = (2 * radius) / n;
    let size = n * n;
    // 각 칸에 스며든 물감의 양 (청록, 자홍, 노랑)
    this.ch = [new Float32Array(size), new Float32Array(size), new Float32Array(size)];
    this.inside = new Uint8Array(size);
    this.perm = new Float32Array(size); // 스며드는 정도: 칸마다 조금씩 달라서 번짐이 울퉁불퉁해짐
    let c = (n - 1) / 2;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let i = y * n + x;
        this.inside[i] = dist(x, y, c, c) <= n / 2 ? 1 : 0;
        this.perm[i] = 0.25 + 0.75 * noise(x * 0.12 + radius, y * 0.12);
      }
    }
    this.img = createImage(n, n);
    this.base = [242, 238, 230]; // 물감이 없을 때의 바탕색
  }

  // offset: 물체 중심 → 닿은 위치. 그 자리에 물감 한 방울이 스며듦
  deposit(offset, pigment, amount = 2.5) {
    let gx = (offset.x + this.radius) / this.cell - 0.5;
    let gy = (offset.y + this.radius) / this.cell - 0.5;
    let n = this.n;
    for (let y = Math.floor(gy - 2); y <= gy + 2; y++) {
      for (let x = Math.floor(gx - 2); x <= gx + 2; x++) {
        if (x < 0 || y < 0 || x >= n || y >= n) continue;
        let i = y * n + x;
        if (!this.inside[i]) continue;
        this.ch[pigment][i] += amount * Math.exp(-((x - gx) ** 2 + (y - gy) ** 2) / 1.5);
      }
    }
  }

  // 번짐: 이웃 칸과 물감을 나눔. 스며드는 정도(perm)가 칸마다 달라 자연스럽게 번짐
  diffuse(k = 0.1) {
    let n = this.n;
    for (let ch of this.ch) {
      let old = ch.slice();
      for (let y = 1; y < n - 1; y++) {
        for (let x = 1; x < n - 1; x++) {
          let i = y * n + x;
          if (!this.inside[i]) continue;
          let d = 0;
          for (let j of [i - 1, i + 1, i - n, i + n]) {
            if (!this.inside[j]) continue; // 원 밖으로는 새지 않음
            d += (this.perm[i] + this.perm[j]) * 0.5 * (old[j] - old[i]);
          }
          ch[i] = old[i] + k * d;
        }
      }
    }
  }

  // 격자 사이 위치의 값 (양선형 보간)
  sample(arr, x, y, fallback) {
    let n = this.n;
    let x0 = Math.floor(x), y0 = Math.floor(y);
    if (x0 < 0 || y0 < 0 || x0 >= n - 1 || y0 >= n - 1) return fallback;
    let fx = x - x0, fy = y - y0;
    let i = y0 * n + x0;
    return (arr[i] * (1 - fx) + arr[i + 1] * fx) * (1 - fy) +
           (arr[i + n] * (1 - fx) + arr[i + n + 1] * fx) * fy;
  }

  // 물감 → 색. 감산 혼합: 물감이 많을수록 그 빛을 더 흡수 (청록+노랑=초록, 자홍+노랑=빨강 …)
  // 그릴 때만 소용돌이: 중심에서의 거리마다 휘는 각도가 달라 색이 비눗방울 막처럼 휘감겨 보임
  // (물감 자체는 옮기지 않아서 색이 뭉개지지 않음)
  render(t) {
    let n = this.n;
    let c = (n - 1) / 2;
    this.img.loadPixels();
    let px = this.img.pixels;
    for (let i = 0; i < n * n; i++) {
      let p = i * 4;
      let x = i % n, y = (i - x) / n;
      let dx = x - c, dy = y - c;
      let rr = Math.hypot(dx, dy) / c; // 0(중심) ~ 1(가장자리)
      let w = 0.5 * Math.sin(rr * 4 - t * 0.5) * (1 - rr * 0.5);
      let sx = c + dx * Math.cos(w) + dy * Math.sin(w);
      let sy = c - dx * Math.sin(w) + dy * Math.cos(w);
      if (!this.inside[i]) {
        // 원 밖 칸은 바탕색으로 (확대할 때 가장자리가 어둡게 번지지 않게, 어차피 원 모양으로 잘림)
        px[p] = this.base[0];
        px[p + 1] = this.base[1];
        px[p + 2] = this.base[2];
        px[p + 3] = 255;
        continue;
      }
      // 색은 물감의 "양"이 아니라 "비율"로 정함 → 세 색이 아무리 쌓여도 검게 되지 않음
      // (양은 진하기에만 쓰이고, 진하기도 일정 이상은 올라가지 않음)
      let amt = [0, 0, 0];
      let total = 0;
      for (let k = 0; k < 3; k++) {
        amt[k] = this.sample(this.ch[k], sx, sy, this.ch[k][i]);
        total += amt[k];
      }
      let strength = 1 - Math.exp(-total * 0.8); // 0(물감 없음) ~ 1(충분히 스며듦)
      for (let rgb = 0; rgb < 3; rgb++) {
        let absorb = 0;
        for (let k = 0; k < 3; k++) if (total > 0) absorb += PIGMENTS[k].ink[rgb] * (amt[k] / total);
        // 빛이 최소 BRIGHT만큼은 비쳐서 밝고 투명하게
        px[p + rgb] = this.base[rgb] * (BRIGHT + (1 - BRIGHT) * Math.exp(-absorb * strength * DEPTH));
      }
      px[p + 3] = 255;
    }
    this.img.updatePixels();
  }

  // (cx, cy)에 그리기: 물감이 퍼진 원 + 비눗방울 같은 광택
  show(cx, cy) {
    let t = millis() / 1000;
    this.diffuse();
    this.render(t);

    let R = this.radius;
    let ctx = drawingContext;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TWO_PI);
    ctx.clip();
    image(this.img, cx - R, cy - R, 2 * R, 2 * R);
    ctx.restore();

    push();
    noFill();
    stroke(255, 90);
    strokeWeight(1.2);
    circle(cx, cy, 2 * R);
    noStroke();
    fill(255, 70);
    ellipse(cx - R * 0.4, cy - R * 0.45, R * 0.5, R * 0.28);
    fill(255, 50);
    circle(cx + R * 0.45, cy + R * 0.5, R * 0.12);
    pop();
  }
}
