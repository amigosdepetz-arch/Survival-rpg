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
  x = 830;
  y = 500;
  notice = '';
};
document.querySelector('#testCombat').onclick = () => {
  resetEncounter();
  encounterAt = performance.now();
};
const weaponButton = document.querySelector('#weaponSwitch');
weaponButton.onclick = switchWeapon;
const actionButton = document.querySelector('#a');
const targetButton = document.querySelector('#b');
actionButton.onclick = () => {
  if (encounterAt === null) notice = Math.hypot(x - 1300, y - 430) < 110 ? 'A porta está fechada.' : 'Nada para interagir aqui.';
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

// Jump straight to the last moment of the unarmed attack for touch testing.
document.querySelector('#testGrab').onclick = () => {
  resetEncounter();
  encounterAt = performance.now() - 850;
  const c = battleState = createBattle();
  for (const z of c.enemies) {
    z.d = enemyClasses[z.kind].attackReach;
    z.charge = .65;
  }
  beginGrab(c, c.enemies.find(z => z.kind === 'unarmed'));
};
