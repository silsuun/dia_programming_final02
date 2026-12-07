// 점(물방울)과 선(물체)으로 단순화한 물뿌리개 사운드
// - 마우스 누르기: 물 뿌리기
// - 선을 누르고 드래그: 옮기기 / 끝점을 드래그: 늘리기·돌리기
// - R: repeller 선 추가 / A: attractor 선 추가 (마우스 위치에)
// - 마우스 휠: 물의 양

let ps;               // 물방울 파티클 시스템
let interactors = []; // 물과 상호작용하는 선들
let sound;
let dragging = null;  // { it: 잡은 선, part: "a" | "b" | "line" }
let lastMouse;        // 드래그할 때 직전 마우스 위치

function setup() {
  createCanvas(600, 500);
  sound = new Sound();
  ps = new ParticleSystem();
  setFlow(3);
  interactors.push(new Obstacle(180, 330, 460, 410, sound));
}

function draw() {
  background(30);

  if (mouseIsPressed && !dragging) ps.emit(mouseX, mouseY);

  for (let it of interactors) it.show();
  ps.run(interactors);

  noStroke();
  fill(255);
  text("누르기: 물 | R / A: repeller / attractor 선 | 드래그: 옮기기·끝점 돌리기 | 휠: 양 " + ps.flow, 10, 20);
}

// 물의 양 → 볼륨
function setFlow(n) {
  ps.setFlow(n);
  sound.volume = map(ps.flow, 1, 10, 0.15, 1);
}

function mousePressed() {
  sound.start();
  lastMouse = createVector(mouseX, mouseY);
  dragging = null;
  // 위에 있는 것(나중에 추가된 것)부터 찾기
  for (let i = interactors.length - 1; i >= 0; i--) {
    let part = interactors[i].grab(mouseX, mouseY);
    if (part) {
      dragging = { it: interactors[i], part };
      break;
    }
  }
}

function mouseDragged() {
  if (!dragging) return;
  dragging.it.moveBy(dragging.part, mouseX - lastMouse.x, mouseY - lastMouse.y);
  lastMouse.set(mouseX, mouseY);
}

function mouseReleased() {
  dragging = null;
}

// 마우스 위치를 중심으로 길이 120의 가로 선
function keyPressed() {
  let x1 = mouseX - 60, x2 = mouseX + 60, y = mouseY;
  if (key === "r" || key === "R") interactors.push(new Repeller(x1, y, x2, y, sound));
  if (key === "a" || key === "A") interactors.push(new Attractor(x1, y, x2, y, sound));
}

function mouseWheel(e) {
  setFlow(ps.flow + (e.delta > 0 ? -1 : 1));
  return false;
}
