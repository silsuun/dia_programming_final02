// 물뿌리개로 색의 3원색 물방울을 뿌리면, 물방울을 끌어당기는 원 오브젝트에 스며들어
// 색이 원 안에서 퍼지고 섞임. 물체에 닿을 때 소리가 남
// - 마우스 누르기: 물 뿌리기 (누를 때마다 다음 원색) / 물체를 누르고 드래그: 옮기기
// - 1 / 2 / 3: 청록 / 자홍 / 노랑 고르기
// - R: repeller 추가 / A: attractor 추가 (마우스 위치에)
// - 마우스 휠: 물의 양

let ps;               // 물방울 파티클 시스템
let interactors = []; // 물과 상호작용하는 물체들
let sound;
let dragging = null;  // 드래그 중인 물체

function setup() {
  createCanvas(600, 500);
  sound = new Sound();
  ps = new ParticleSystem();
  setFlow(3);
  interactors.push(new Obstacle(width / 2, 380, sound, 80));
}

function draw() {
  background(30);
  noStroke();

  if (mouseIsPressed && !dragging) ps.emit(mouseX, mouseY);

  for (let it of interactors) it.show();
  ps.run(interactors);

  let pg = PIGMENTS[ps.pigment];
  fill(pg.show);
  circle(16, 16, 12);
  fill(255);
  text(pg.name + " | 누르기: 물 (누를 때마다 다음 색) | 1/2/3: 색 | R / A | 드래그 | 휠: 양 " + ps.flow, 28, 20);
}

// 물의 양 → 볼륨
function setFlow(n) {
  ps.setFlow(n);
  sound.volume = map(ps.flow, 1, 10, 0.15, 1);
}

function mousePressed() {
  sound.start();
  // 위에 있는 것(나중에 추가된 것)부터 찾기
  dragging = interactors.findLast((it) => it.contains(mouseX, mouseY)) ?? null;}

function mouseDragged() {
  if (dragging) dragging.pos.set(mouseX, mouseY);
}

function mouseReleased() {
  if (!dragging) ps.nextPigment(); // 한 번 뿌리고 나면 다음 원색으로
  dragging = null;
}

function keyPressed() {
  if (key >= "1" && key <= "3") ps.pigment = int(key) - 1;
  if (key === "r" || key === "R") interactors.push(new Repeller(mouseX, mouseY, sound));
  if (key === "a" || key === "A") interactors.push(new Attractor(mouseX, mouseY, sound));
}

function mouseWheel(e) {
  setFlow(ps.flow + (e.delta > 0 ? -1 : 1));
  return false;
}
