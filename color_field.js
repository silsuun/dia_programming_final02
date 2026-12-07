// 충돌 소리 → 색. 색은 맞은 자리에 스며들어 물체 안에서 천천히 퍼지고, 사라지지 않고 섞임.
// 색이 섞인 물체는 비눗방울처럼 무지갯빛으로 일렁임.

// 파형 → 채도: 사인파는 맑고 옅게, 사각파는 진하게
const WAVE_SAT = { sine: 0.55, triangle: 0.75, square: 0.9 };

// 소리 → RGB (0~1). 음높이(로그) → 색상: 낮은 소리 빨강 … 높은 소리 보라
function soundToRgb(freq, type) {
  let h = map(Math.log2(freq), Math.log2(100), Math.log2(2000), 0, 300, true);
  return hsvToRgb(h, WAVE_SAT[type] ?? 0.7, 1);
}

function hsvToRgb(h, s, v) {
  let f = (n) => {
    let k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [f(5), f(3), f(1)];
}

class ColorField {
  // radius: 색이 퍼질 수 있는 원의 반지름, n: 격자 크기 (n×n)
  constructor(radius, n = 40) {
    this.radius = radius;
    this.n = n;
    this.cell = (2 * radius) / n;
    let size = n * n;
    // 물감: 색(r,g,b)은 양(a)을 곱한 값으로 저장 → 섞으면 자연스럽게 평균이 됨
    this.r = new Float32Array(size);
    this.g = new Float32Array(size);
    this.b = new Float32Array(size);
    this.a = new Float32Array(size);
    this.inside = new Uint8Array(size);
    let c = (n - 1) / 2;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        this.inside[y * n + x] = dist(x, y, c, c) <= n / 2 + 0.5 ? 1 : 0;
    this.img = createImage(n, n);
    this.coverage = 0; // 물체가 색으로 덮인 정도 (0~1)
  }

  // offset: 물체 중심 → 충돌 위치. 그 자리에 색을 한 방울 떨어뜨림
  deposit(offset, freq, type, amount) {
    let [cr, cg, cb] = soundToRgb(freq, type);
    let gx = (offset.x + this.radius) / this.cell;
    let gy = (offset.y + this.radius) / this.cell;
    let n = this.n;
    for (let y = Math.floor(gy - 2); y <= gy + 2; y++) {
      for (let x = Math.floor(gx - 2); x <= gx + 2; x++) {
        if (x < 0 || y < 0 || x >= n || y >= n) continue;
        let i = y * n + x;
        if (!this.inside[i]) continue;
        let w = amount * Math.exp(-((x - gx) ** 2 + (y - gy) ** 2) / 2);
        this.r[i] += cr * w;
        this.g[i] += cg * w;
        this.b[i] += cb * w;
        this.a[i] += w;
      }
    }
  }

  // 확산: 각 칸이 이웃과 조금씩 물감을 나눔 (원 밖으로는 새지 않음)
  diffuse(k = 0.18) {
    let n = this.n;
    for (let ch of [this.r, this.g, this.b, this.a]) {
      let old = ch.slice();
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          let i = y * n + x;
          if (!this.inside[i]) continue;
          let sum = 0;
          for (let j of [i - 1, i + 1, i - n, i + n]) {
            let ok = j >= 0 && j < n * n && this.inside[j] && Math.abs((j % n) - x) <= 1;
            sum += ok ? old[j] : old[i];
          }
          ch[i] = old[i] + k * (sum / 4 - old[i]);
        }
      }
    }
  }

  // 색 → 이미지. 비눗방울 막처럼 위치·시간에 따라 색상이 조금씩 돌아감
  render(t) {
    let n = this.n;
    this.img.loadPixels();
    let px = this.img.pixels;
    let total = 0;
    let c = (n - 1) / 2;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let i = y * n + x;
        let p = i * 4;
        let a = this.a[i];
        if (!this.inside[i] || a < 0.001) {
          px[p + 3] = 0;
          continue;
        }
        let alpha = 1 - Math.exp(-a * 1.5);
        total += alpha;
        let r = this.r[i] / a, g = this.g[i] / a, b = this.b[i] / a;

        // 막의 두께가 일렁이는 것처럼: 소용돌이 모양으로 색상 회전
        let dx = x - c, dy = y - c;
        let film = Math.sin(Math.hypot(dx, dy) * 0.35 - t * 0.8 + Math.atan2(dy, dx) * 2)
                 + 0.6 * Math.sin(dx * 0.2 + t * 0.5) * Math.cos(dy * 0.23 - t * 0.4);
        [r, g, b] = rotateHue(r, g, b, film * 0.7);

        // 비눗방울은 맑고 밝음: 흰빛을 조금 섞음
        px[p] = 255 * (r * 0.85 + 0.15);
        px[p + 1] = 255 * (g * 0.85 + 0.15);
        px[p + 2] = 255 * (b * 0.85 + 0.15);
        px[p + 3] = 255 * alpha * 0.9;
      }
    }
    this.img.updatePixels();
    this.coverage = total / (n * n * 0.785);
  }

  // (cx, cy)에 그리기: 색이 퍼진 막 + 덮인 만큼 비눗방울 광택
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

    let cov = constrain(this.coverage * 1.5, 0, 1);
    if (cov < 0.01) return;
    push();
    // 무지갯빛 테두리
    colorMode(HSB, 360, 100, 100, 1);
    noFill();
    strokeWeight(1.5);
    let seg = 24;
    for (let s = 0; s < seg; s++) {
      let a = (TWO_PI * s) / seg;
      stroke((a * 57.3 + t * 40) % 360, 50, 100, 0.6 * cov);
      arc(cx, cy, 2 * R, 2 * R, a, a + TWO_PI / seg + 0.01);
    }
    // 반짝이는 하이라이트 두 개
    noStroke();
    fill(0, 0, 100, 0.35 * cov);
    ellipse(cx - R * 0.4, cy - R * 0.45, R * 0.45, R * 0.25);
    fill(0, 0, 100, 0.2 * cov);
    circle(cx + R * 0.45, cy + R * 0.5, R * 0.12);
    pop();
  }
}

// RGB 색상 회전 (angle: 라디안)
function rotateHue(r, g, b, angle) {
  let c = Math.cos(angle), s = Math.sin(angle);
  let nr = r * (0.299 + 0.701 * c + 0.168 * s) + g * (0.587 - 0.587 * c + 0.330 * s) + b * (0.114 - 0.114 * c - 0.497 * s);
  let ng = r * (0.299 - 0.299 * c - 0.328 * s) + g * (0.587 + 0.413 * c + 0.035 * s) + b * (0.114 - 0.114 * c + 0.292 * s);
  let nb = r * (0.299 - 0.300 * c + 1.250 * s) + g * (0.587 - 0.588 * c - 1.050 * s) + b * (0.114 + 0.886 * c - 0.203 * s);
  return [constrain(nr, 0, 1), constrain(ng, 0, 1), constrain(nb, 0, 1)];
}
