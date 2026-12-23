const gamePanel = document.querySelector("#game");
function move(e) {
  if (page) return;
  if (kit.bagOpen || battleState?.bagOpen) return;
  let r = j.getBoundingClientRect(),
    u = e.clientX - r.left - r.width / 2,
    v = e.clientY - r.top - r.height / 2,
    n = Math.max(r.width * .35, Math.hypot(u, v));
  dx = u / n;
  dy = v / n;
  k.style.transform = `translate(${dx * r.width * .29}px,${dy * r.width * .29}px)`;
}
let stickPointer=null;
j.onpointerdown = e => {
  stickPointer=e.pointerId;
  j.setPointerCapture(e.pointerId);
  move(e);
};
j.onpointermove = e => {
  if (j.hasPointerCapture(e.pointerId)) move(e);
};
j.onpointerup = j.onpointercancel = j.onlostpointercapture = () => {
  stickPointer=null;
  dx = dy = 0;
  k.style.transform = 'none';
};
window.onkeydown = e => {
  if(sortie&&e.key.startsWith('Arrow')){steer(e.key.slice(5).toLowerCase());return}
  keys[e.key] = true;
};
window.onkeyup = e => {
  keys[e.key] = false;
};
function releaseMovement() {
  dropFocus(battleState,true);
  if (stickPointer!==null && j.hasPointerCapture?.(stickPointer)) j.releasePointerCapture(stickPointer);
  j.onpointerup();
  keys = {};
  velX = velY = 0;
}
window.addEventListener?.('blur',releaseMovement);
document.addEventListener?.('visibilitychange',()=>{if(document.hidden) releaseMovement();});

function enterMap(village, spawn) {
  inVillage = village;
  bg = village ? villageArt : clearingArt;
  worldZoom = village ? 1.6 : 1;
  x = spawn.x;
  y = spawn.y;
  heading = spawn.heading;
  actorPhase = actorBlend = walkPhase = stepDistance = 0;
  notice = '';
  doorLatch = null;
  releaseMovement();
}

function resetEncounter() {
  delete gamePanel.dataset.focus;
  kit = newKit();
  bagButton.hidden = false;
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
  if(sortie)return pauseRoute();
  if(chapter)return pauseChapter();
  resetEncounter();
  enterMap(false,clearingStart);
};
const weaponButton = document.querySelector('#weaponSwitch');
weaponButton.onclick = switchWeapon;
const actionButton = document.querySelector('#a');
const targetButton = document.querySelector('#b');
let doorLatch = null;
const clearingDoors = [[1415,404]];
actionButton.onclick = () => {
  if (encounterAt !== null || kit.bagOpen) return;
  if(chapter)return chapterAction();
  const door=(inVillage?villageDoors:clearingDoors).find(([a,b])=>Math.hypot(x-a,y-b)<(inVillage?42:65));
  if (!door) { notice='Nada para interagir aqui.'; return; }
  // One locked-door cue per approach, even with a held stick or repeating clicks.
  releaseMovement();
  notice='A porta está fechada.';
  if (doorLatch!==door) sound('latch',0,.45);
  doorLatch=door;
};
targetButton.onclick = () => {
  if (encounterAt === null && chapter) return journal();
  if (encounterAt === null) notice = '';
};
actionButton.onpointerdown = e => {
  if (encounterAt !== null) {
    e.preventDefault();
    if (battleState?.grab) pressGrab(battleState);
    else if(sortie)inhale(battleState,e);
    else fireWeapon();
  }
};
actionButton.onpointerup=releaseShot;
actionButton.onpointercancel=actionButton.onlostpointercapture=e=>{
  if(battleState?.focus && battleState.focus.pointer===e.pointerId)dropFocus(battleState,true);
};
targetButton.onpointerdown = e => {
  if(battleState?.focus||battleState?.recoil)return;
  if (encounterAt !== null) {
    e.preventDefault();
    cycleTarget();
  }
};

