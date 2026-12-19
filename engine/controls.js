const gamePanel = document.querySelector("#game");
function move(e) {
  let r = j.getBoundingClientRect(),
    u = e.clientX - r.left - r.width / 2,
    v = e.clientY - r.top - r.height / 2,
    n = Math.max(r.width * .35, Math.hypot(u, v));
  dx = u / n;
  dy = v / n;
  k.style.transform = `translate(${dx * r.width * .29}px,${dy * r.width * .29}px)`;
}
j.onpointerdown = e => {
  j.setPointerCapture(e.pointerId);
  move(e);
};
j.onpointermove = e => {
  if (j.hasPointerCapture(e.pointerId)) move(e);
};
j.onpointerup = j.onpointercancel = j.onlostpointercapture = () => {
  dx = dy = 0;
  k.style.transform = 'none';
};
window.onkeydown = e => {
  keys[e.key] = true;
};
window.onkeyup = e => {
  keys[e.key] = false;
};
function resetEncounter() {
  bagButton.hidden = true;
  delete gamePanel.dataset.scene;
  weaponButton.hidden = true;
  battleState = null;
  selectedRegion = 3;
  stickHeld = false;
  nextSelectionAt = 0;
  encounterAt = null;
  dx = dy = velX = velY = 0;
  keys = {};
  k.style.transform = 'none';
}
document.querySelector('#reset').onclick = () => {
  resetEncounter();
  x = villageStart.x;
  heading = villageStart.heading;
  actorPhase = actorBlend = walkPhase = 0;
  y = villageStart.y;
  notice = '';
};
const weaponButton = document.querySelector('#weaponSwitch');
weaponButton.onclick = switchWeapon;
const actionButton = document.querySelector('#a');
const targetButton = document.querySelector('#b');
actionButton.onclick = () => {
  if (encounterAt === null) notice = villageDoors.some(([a,b]) => Math.hypot(x-a,y-b) < 40) ? 'A porta está fechada.' : 'Nada para interagir aqui.';
};
targetButton.onclick = () => {
  if (encounterAt === null) notice = '';
};
actionButton.onpointerdown = e => {
  if (encounterAt !== null) {
    e.preventDefault();
    if (battleState?.grab) pressGrab(battleState);
    else fireWeapon();
  }
};
targetButton.onpointerdown = e => {
  if (encounterAt !== null) {
    e.preventDefault();
    cycleTarget();
  }
};

