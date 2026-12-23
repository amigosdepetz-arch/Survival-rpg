let stepDistance=0;
function frame(now) {
  let dt = Math.min(32, now - last || 16) / 16;
  last = now;
  if(page) {
    drawPage(now);
    requestAnimationFrame(frame);
    return;
  }
  if(sortie?.walk){march(Math.max(0,dt*.016));requestAnimationFrame(frame);return;}
  if(chapter && !practice) {
    chapter.seconds+=dt*.016;
    scoreTick(now);
  }
  if (encounterAt !== null) {
    tickBattle(now);
    if(storyFight && battleState?.end && !battleState.grab && !battleState.flight && !page) {
      battleState.finishedAt??=now;
      if(now-battleState.finishedAt>1650)finishFight();
    }
    requestAnimationFrame(frame);
    return;
  }
  if (kit.bagOpen) {
    drawInventory(kit);
    requestAnimationFrame(frame);
    return;
  }
  let u = dx + (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0),
    v = dy + (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0),
    n = Math.max(1, Math.hypot(u, v));
  u = u / n * 2.4 * dt / worldZoom;
  v = v / n * 2.4 * dt / worldZoom;
  velX += (u - velX) * Math.min(1, .22 * dt);
  velY += (v - velY) * Math.min(1, .22 * dt);
  u = velX;
  v = velY;
  let ox = x,
    oy = y;
  let turn = 0;
  moveAlongPath(u,v);
  let moving = Math.hypot(x - ox, y - oy) > .03;
  if (Math.hypot(u, v) > .15) {
    const target = Math.atan2(v, u);
    const delta = Math.atan2(Math.sin(target - heading), Math.cos(target - heading));
    turn = Math.sign(delta) * Math.min(Math.abs(delta), .13 * dt);
    heading = Math.atan2(Math.sin(heading + turn), Math.cos(heading + turn));
    let next = Math.abs(u) > Math.abs(v) ? u > 0 ? 1 : 3 : v > 0 ? 0 : 2;
    if (next !== face) t = 0;
    face = next;
  }
  const travel = Math.hypot(x - ox, y - oy) * worldZoom;
  if (moving) notice = "";
  if (doorLatch && Math.hypot(x-doorLatch[0],y-doorLatch[1])>(inVillage?53:75)) doorLatch=null;
  if (moving && !doorLatch) {
    stepDistance+=travel;
    if (stepDistance>=stride/2) {
      stepDistance%=stride/2;
      sound('step',0,walkPhase<.5?1:.85);
    }
  }
  actorPhase = (actorPhase + (travel + Math.abs(turn) * 12) / 60) % 1;
  actorBlend += ((moving || Math.abs(turn) > .005 ? 1 : 0) - actorBlend) * Math.min(1, .22 * dt);
  if(chapter) {
    if(chapter.map==='clearing' && (y<302 || (x<650 && y<520))) travelTo('village');
    else if(inVillage && y>892 && x<330) travelTo('clearing',746,366,Math.PI/3);
    const {cx,cy}=drawWorld(travel,moving);
    drawRoute(cx,cy,now);
    storyTick(now);
    requestAnimationFrame(frame);
    return;
  }
  if (!inVillage && (y<302 || (x<650 && y<520))) {
    enterMap(true,villageStart);
  } else if (inVillage && y>892 && x<330) {
    enterMap(false,{x:746,y:366,heading:Math.PI/3});
  }
  drawWorld(travel, moving);
  if (!inVillage && Math.hypot(x - encounter.x, y - encounter.y) < encounter.r) {
    bagButton.hidden=true;
    encounterAt = now;
    dx = dy = velX = velY = 0;
    keys = {};
    k.style.transform = 'none';
  }
  msg.textContent = notice || (inVillage ? 'V0.0.139 • Vila' : 'V0.0.139 • Clareira');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
