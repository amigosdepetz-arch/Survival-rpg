const bg = new Image();
bg.src = 'assets/environments/cenario.webp';
const c = document.querySelector('canvas'),
  g = c.getContext('2d'),
  j = document.querySelector('#joy'),
  k = document.querySelector('#knob'),
  msg = document.querySelector('#msg');
let x = 830,
  y = 500,
  dx = 0,
  dy = 0,
  t = 0,
  face = 0,
  keys = {},
  notice = '';
let heading = Math.PI / 2;
let last = 0,
  actorPhase = 0,
  actorBlend = 0,
  velX = 0,
  velY = 0;
let encounterAt = null,
  battleState = null;
let aimX = 3,
  aimY = 2,
  selectedRegion = 3,
  nextSelectionAt = 0,
  stickHeld = false;
const targetGeometry = {
  x: 400,
  y: 80,
  s: .78
};
const movementLab = false;
