// 물뿌리개로 물을 뿌리면 오브젝트·repeller·attractor에 닿으며 빛이 남
// - 마우스 누르기: 물 뿌리기 / 물체를 누르고 드래그: 옮기기
// - R: repeller 추가 / A: attractor 추가 (마우스 위치에)
// - 마우스 휠: 물의 양

let ps;               // 물방울 파티클 시스템
let interactors = []; // 물과 상호작용하는 물체들
let light;
let dragging = null;  // 드래그 중인 물체

function setup() {
  createCanvas(600, 500);
  light = new Light();
  ps = new ParticleSystem();
  setFlow(3);
  interactors.push(new Obstacle(width / 2, 380, light, 80));
}

function draw() {
  background(30);
  noStroke();

  if (mouseIsPressed && !dragging) ps.emit(mouseX, mouseY);

  for (let it of interactors) it.show();
  ps.run(interactors);
  light.show(); // 물체·물방울 위에 빛을 덮어 그림

  fill(255);
  text("누르기: 물 | R / A: repeller / attractor | 드래그: 옮기기 | 휠: 양 " + ps.flow, 10, 20);
}

// 물의 양 → 빛의 밝기
function setFlow(n) {
  ps.setFlow(n);
  light.brightness = map(ps.flow, 1, 10, 0.3, 1);
}

function mousePressed() {
  // 위에 있는 것(나중에 추가된 것)부터 찾기
  dragging = interactors.findLast((it) => it.contains(mouseX, mouseY)) ?? null;
}

function mouseDragged() {
  if (dragging) dragging.pos.set(mouseX, mouseY);
}

function mouseReleased() {
  dragging = null;
}

function keyPressed() {
  if (key === "r" || key === "R") interactors.push(new Repeller(mouseX, mouseY, light));
  if (key === "a" || key === "A") interactors.push(new Attractor(mouseX, mouseY, light));
}

function mouseWheel(e) {
  setFlow(ps.flow + (e.delta > 0 ? -1 : 1));
  return false;
}
