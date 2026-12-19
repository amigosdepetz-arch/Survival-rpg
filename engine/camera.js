const northEastSheet = new Image();
northEastSheet.src = 'assets/characters/leon_ne_v052.webp';
const southEastSheet = new Image();
southEastSheet.src = 'assets/characters/leon_se_v044.webp';
const eastSheet = new Image();
eastSheet.src = 'assets/characters/leon_east_v043.webp';
const northSheet = new Image();
northSheet.src = 'assets/characters/leon_north_v042.webp';
const readySheet = new Image(),
  southSheet = new Image();
readySheet.src = 'assets/characters/leon_ready_v041.webp';
southSheet.src = 'assets/characters/leon_south_v041.webp';
let walkPhase = 0;
const paletteCache = new WeakMap();

function paletteStats(img) {
  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const ctx = cv.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
  let sum = 0,
    n = 0;
  for (let j = 0; j < d.length; j += 4) {
    if (d[j + 3] < 220) continue;
    let l = .2126 * d[j] + .7152 * d[j + 1] + .0722 * d[j + 2];
    if (l > 25 && l < 220) {
      sum += l;
      n++;
    }
  }
  return {
    cv,
    ctx,
    mean: sum / Math.max(1, n)
  };
}

function harmonized(img) {
  if (img === southEastSheet || !southEastSheet.complete || !southEastSheet.naturalWidth) return img;
  if (paletteCache.has(img)) return paletteCache.get(img);
  try {
    const ref = paletteStats(southEastSheet),
      src = paletteStats(img);
    const gain = Math.max(.78, Math.min(1.22, ref.mean / Math.max(1, src.mean)));
    const data = src.ctx.getImageData(0, 0, src.cv.width, src.cv.height);
    for (let j = 0; j < data.data.length; j += 4) {
      for (let c = 0; c < 3; c++) data.data[j + c] = Math.min(255, data.data[j + c] * gain);
    }
    src.ctx.putImageData(data, 0, 0);
    paletteCache.set(img, src.cv);
    return src.cv;
  } catch {
    return img;
  }
}

function drawWorld(travel, moving) {
  const w = 800/worldZoom, h = 450/worldZoom;
  const cx = Math.max(0,Math.min(1672-w,x-w/2));
  const cy = Math.max(0,Math.min(941-h,y-h/2));
  const ready = bg.complete && bg.naturalWidth;
  if (ready) g.drawImage(bg,cx,cy,w,h,0,0,800,450);
  const px = (x-cx)*worldZoom, py = (y-cy)*worldZoom;
  g.save();
  g.translate((encounter.x-cx)*worldZoom,(encounter.y-cy)*worldZoom);
  g.fillStyle = '#0008';
  g.beginPath();
  g.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#ff664d';
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(0, -4, 15, 8, 0, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#521f18';
  g.strokeStyle = '#ff9169';
  g.beginPath();
  g.arc(0,-34,17,0,2*Math.PI);
  g.fill();
  g.stroke();
  g.fillStyle = '#fff3cd';
  g.font = 'bold 24px sans-serif';
  g.textAlign = 'center';
  g.fillText('!', 0, -26);
  g.restore();
  g.fillStyle = '#0006';
  g.beginPath();
  g.ellipse(px, py, 20, 7, 0, 0, 7);
  g.fill();
  if (readySheet.complete && readySheet.naturalWidth === 768) {
    let row = (Math.round((heading + Math.PI / 2) / (Math.PI / 4)) % 8 + 8) % 8;
    walkPhase = (walkPhase + travel / (row === 1 || row === 7 ? 80 : 64)) % 1;
    let south = row === 4 && moving && southSheet.complete && southSheet.naturalWidth === 384;
    let north = row === 0 && moving && northSheet.complete && northSheet.naturalWidth === 384;
    let east = (row === 2 || row === 6) && moving && eastSheet.complete && eastSheet.naturalWidth === 384;
    let se = (row === 3 || row === 5) && moving && southEastSheet.complete && southEastSheet.naturalWidth === 384;
    let ne = (row === 1 || row === 7) && moving && northEastSheet.complete && northEastSheet.naturalWidth === 384;
    let img = ne ? northEastSheet : se ? southEastSheet : east ? eastSheet : north ? northSheet : south ? southSheet : readySheet;
    let col = ne || se || east || north || south ? Math.floor(walkPhase * 4) : row;
    let mirror = ne && row === 7 || east && row === 6 || se && row === 5;
    let s = 100 / 124;
    g.save();
    g.translate(px, py);
    if (mirror) g.scale(-1, 1);
    const anchorAdjust = 0;
    g.drawImage(harmonized(img), col * 96, 0, 96, 144, -48 * s, (-136 + anchorAdjust) * s, 96 * s, 144 * s);
    g.restore();
  } else drawActor3D(g, px, py, heading, actorPhase, actorBlend);
  if (ready) {
    // Restore the portions of the scenery in front of the player's feet.
    g.save();
    g.scale(worldZoom,worldZoom);
    g.translate(-cx,-cy);
    function cover(poly) {
      g.beginPath();
      poly.forEach(([a,b],n)=>n?g.lineTo(a,b):g.moveTo(a,b));
      g.closePath();
      g.save();
      g.clip();
      g.drawImage(bg,0,0);
      g.restore();
    }
    if (x>375 && x<655 && y<572-(x-398)*.16) {
      cover([[404,539],[438,532],[439,578],[407,588]]);
      cover([[430,547],[613,513],[616,521],[431,556]]);
      cover([[430,568],[612,535],[612,541],[429,575]]);
      cover([[601,504],[626,499],[638,546],[602,553]]);
      for (const a of [476,522,570]) {
        const b=540-(a-476)*.18;
        cover([[a,b],[a+6,b-1],[a+6,b+23],[a,b+24]]);
      }
    }
    if (x>906 && x<1079 && y<445) {
      cover([[945,370],[966,337],[1017,338],[1046,358],[1033,367],[1027,375]]);
      cover([[963,365],[972,365],[971,419],[962,421]]);
      cover([[1016,358],[1027,359],[1026,421],[1015,415]]);
      cover([[948,422],[973,407],[1018,409],[1041,423],[1032,450],[979,460],[948,446]]);
    }
    if (x>633 && x<1014 && y<552) {
      cover([[660,565],[751,492],[864,515],[865,506],[892,506],[893,529],[981,560],[963,578],[968,650],[696,648]]);
    }
    if (x>1188 && x<1528 && y<456) {
      cover([[1214,394],[1298,333],[1382,347],[1383,336],[1417,335],[1417,360],[1497,408],[1481,478],[1260,476]]);
    }
    g.restore();
  }
  if (debug) {
    g.save();
    g.scale(worldZoom,worldZoom);
    g.lineWidth = 2;
    function outline(poly, color, fill) {
      g.beginPath();
      poly.forEach(([a, b], n) => n ? g.lineTo(a - cx, b - cy) : g.moveTo(a - cx, b - cy));
      g.closePath();
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = color;
      g.stroke();
    }
    for (const path of paths) outline(path, '#00ff88', '#00ff8815');
    for (const p of obstacles) outline(p, '#ff4040', '#ff404044');
    g.strokeStyle = '#ffff00';
    g.beginPath();
    g.ellipse(x-cx, y-cy, 5, 3, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#fff';
    g.font = '12px monospace';
    g.fillText(Math.round(x) + ',' + Math.round(y), px + 9, py + 14);
    g.restore();
  }
}
