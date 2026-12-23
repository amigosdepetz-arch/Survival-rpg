const vm = require('node:vm'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const sizes = {
  "throw137.webp":[800,800],"shop137.webp":[480,480],...Object.fromEntries([0,1,2,3].map(i=>["route137-"+i+".webp",[800,450]])),
  "strike133.webp":[864,648],"march133.webp":[768,768],
  "life128.webp":[1254,1254],
  ...Object.fromEntries("road cabin shop farm chapel graves bank mill title field tombs forge".split(" ").map(id=>[id+".webp",[800,450]])),
  "warden.webp":[768,512],
  "portao.webp":[416,770], "painel.webp":[1600,900], "itens.webp":[512,256],
  "villager_grab_v120.webp":[864,288],
  "leon_dano.webp": [832,374],
  'hold.webp':[800,450], 'miss.webp':[800,450], 'push.webp':[800,450],
  'kick.webp':[800,450], 'meter.webp':[100,680],
  "villager_axe_reaction_v115.webp": [1920,152],
  "villager_fork_reaction_v115.webp": [1920,152],
  'villager_death_v114.webp': [960, 152],
  'villager_fall_v113.webp': [1440, 152],
  'cenario.webp': [1672, 941],
  'clareira.webp':[1672,941],
  'leon_ready_v041.webp': [768, 144],
  'leon_south_v041.webp': [384, 144],
  'leon_north_v042.webp': [384, 144],
  'leon_east_v043.webp': [384, 144],
  'leon_se_v044.webp': [384, 144],
  'leon_ne_v052.webp': [384, 144],
  'villager_walk_v097.webp': [768, 144],
  'villager_idle_v097.webp': [96, 144],
  'villager_axe_walk_v098.webp': [896, 152],
  'villager_axe_ready_v098.webp': [112, 152],
  'villager_fork_walk_v101.webp': [1088, 152],
  'villager_fork_ready_v101.webp': [136, 152],
  'villager_fork_attack_v105.webp': [816, 152],
  'villager_axe_attack_v105.webp': [672, 152],
  'shotgun_combat_forward_v107.webp': [864, 400],
  'shoulder134.webp': [768,768],
  'aim64.webp': [1344, 935],
  'battle_v058.webp': [1672, 941]
};
let calls = [],
  labels = [];

function mockCtx(canvas) {
  return new Proxy({
    measureText(s){return {width:s.length*9};},
    createRadialGradient() { return {addColorStop(){}}; },
    drawImage(img, ...args) {
      if (canvas) canvas.source = img.src;else calls.push([img.src || img.source, ...args]);
    },
    getImageData() {
      return {
        data: new Uint8ClampedArray([130, 90, 70, 255])
      };
    },
    fillText(s) {
      if (!canvas) labels.push(s);
    }
  }, {
    get(o, k) {
      return k in o ? o[k] : () => {};
    }
  });
}
const g = mockCtx(),
  elements = {};
const doc = {
  querySelector(id) {
    return elements[id] ??= id === 'canvas' ? {
      getContext: () => g
    } : {
      style: {},
    dataset: {},
      onclick() {}
    };
  },
  createElement() {
    const c = {};
    c.getContext = () => mockCtx(c);
    return c;
  }
};
class Image {
  set src(value) {
    this._src = value;
    let size = sizes[value.split('?')[0].split('/').pop()];
    this.complete = !!size;
    [this.naturalWidth, this.naturalHeight] = size || [0, 0];
  }
  get src() {
    return this._src;
  }
}
const math = Object.create(Math);
math.random = () => 0;
const ctx = vm.createContext({
  document: doc,
  Image,
  Math: math,
  requestAnimationFrame() {},
  performance: {
    now: () => 0
  },
  console
});
const path = require('node:path');
const root = path.resolve(__dirname, '..');
ctx.window = ctx;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = Array.from(html.matchAll(/<script defer src="([^"?]+)/g), m => m[1]);
assert(scripts.length > 0);
const soundEvents = [];
ctx.recordSound = name => soundEvents.push(name);
for (const file of scripts) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename:file });
  if (file === 'engine/audio.js') {
    // Wrap calls in the simulated browser without requiring a real sound card.
    vm.runInContext('const emitSound=sound; sound=(...args)=>{recordSound(args[0]);emitSound(...args)}',ctx);
  }
}
const run = x => vm.runInContext(x, ctx);
module.exports = {
  soundEvents,
  run,
  math,
  elements,
  assert,
  resetDraw() {
    calls = [];
    labels = [];
  },
  getCalls: () => calls,
  getLabels: () => labels
};
