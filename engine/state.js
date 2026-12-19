const clearingArt = new Image(), villageArt = new Image();
clearingArt.src = 'assets/environments/clareira.webp';
villageArt.src = 'assets/environments/cenario.webp';
let bg = clearingArt, inVillage = false, worldZoom = 1;
const clearingStart = {x:830, y:500, heading:Math.PI/2};
const c = document.querySelector('canvas'),
  g = c.getContext('2d'),
  j = document.querySelector('#joy'),
  k = document.querySelector('#knob'),
  msg = document.querySelector('#msg');
const villageStart = {x:158, y:835, heading:-Math.PI*3/4};

let x = clearingStart.x,
  y = clearingStart.y,
  dx = 0,
  dy = 0,
  t = 0,
  face = 0,
  keys = {},
  notice = '';
let heading = clearingStart.heading;
let last = 0,
  actorPhase = 0,
  actorBlend = 0,
  velX = 0,
  velY = 0;
let encounterAt = null,
  battleState = null;
let selectedRegion = 3,
  nextSelectionAt = 0,
  stickHeld = false;
const movementLab = false;
