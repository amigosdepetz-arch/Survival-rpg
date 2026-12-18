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
  let cx = Math.max(0, Math.min(872, x - 400)),
    cy = Math.max(0, Math.min(491, y - 225));
  if (bg.complete && bg.naturalWidth) g.drawImage(bg, cx, cy, 800, 450, 0, 0, 800, 450);
  let px = x - cx,
    py = y - cy;
  g.save();
  g.translate(encounter.x - cx, encounter.y - cy);
  g.fillStyle = '#0008';
  g.beginPath();
  g.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#b64b42';
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(0, -4, 15, 8, 0, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#d46b59';
  g.font = 'bold 24px sans-serif';
  g.textAlign = 'center';
  g.fillText('!', 0, -24);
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
  } else drawActor3D(g, px, py, heading, actorPhase, actorBlend); // Foreground rock silhouette, drawn from the original background after the actor.
  if (bg.complete && bg.naturalWidth && y < 675 && x > 1000 && x < 1340) {
    g.save();
    g.beginPath();
    const rock = [[1080, 649], [1082, 622], [1090, 609], [1102, 604], [1110, 590], [1120, 568], [1125, 552], [1137, 548], [1150, 546], [1163, 548], [1175, 543], [1190, 545], [1204, 543], [1218, 542], [1231, 548], [1244, 548], [1253, 559], [1266, 568], [1274, 586], [1283, 604], [1293, 623], [1298, 649], [1298, 675], [1270, 696], [1210, 710], [1150, 705], [1100, 686]];
    rock.forEach(([rx, ry], n) => n ? g.lineTo(rx - cx, ry - cy) : g.moveTo(rx - cx, ry - cy));
    g.closePath();
    g.clip();
    g.drawImage(bg, cx, cy, 800, 450, 0, 0, 800, 450);
    g.restore();
  }
  // Fence depth is determined by the feet relative to the local fence baseline.
  const fenceBase = 535 + Math.max(0, Math.min(260, x - 1360)) * .12;
  if (bg.complete && bg.naturalWidth && y < fenceBase && x > 1300) {
    const fence = [[[1361, 432], [1377, 432], [1377, 535], [1361, 535]], [[1495, 465], [1511, 465], [1511, 574], [1495, 574]], [[1615, 480], [1631, 480], [1631, 566], [1615, 566]], [[1372, 471], [1501, 493], [1501, 507], [1372, 485]], [[1505, 493], [1623, 505], [1623, 519], [1505, 507]], [[1372, 514], [1501, 541], [1501, 554], [1372, 528]], [[1505, 541], [1623, 550], [1623, 563], [1505, 554]]];
    g.save();
    for (const p of fence) {
      g.beginPath();
      p.forEach(([rx, ry], n) => n ? g.lineTo(rx - cx, ry - cy) : g.moveTo(rx - cx, ry - cy));
      g.closePath();
      g.save();
      g.clip();
      g.drawImage(bg, cx, cy, 800, 450, 0, 0, 800, 450);
      g.restore();
    }
    g.restore();
  }
  // Stump and axe foreground: collision at roots, silhouette above them.
  if (bg.complete && bg.naturalWidth && y < 455 && x > 1090 && x < 1300) {
    const stump = [[1148, 441], [1158, 425], [1162, 401], [1170, 392], [1183, 389], [1176, 380], [1183, 373], [1193, 380], [1199, 389], [1239, 350], [1245, 355], [1206, 394], [1221, 397], [1234, 405], [1237, 433], [1244, 449], [1232, 458], [1214, 461], [1192, 459], [1175, 463], [1155, 455]];
    g.save();
    g.beginPath();
    stump.forEach(([rx, ry], n) => n ? g.lineTo(rx - cx, ry - cy) : g.moveTo(rx - cx, ry - cy));
    g.closePath();
    g.clip();
    g.drawImage(bg, cx, cy, 800, 450, 0, 0, 800, 450);
    g.restore();
  }
  if (debug) {
    g.save();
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
    outline(walk, '#00ff88', '#00ff8815');
    for (const p of obstacles) outline(p, '#ff4040', '#ff404044');
    g.strokeStyle = '#ffff00';
    g.beginPath();
    g.ellipse(px, py, 5, 3, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#fff';
    g.font = '12px monospace';
    g.fillText(Math.round(x) + ',' + Math.round(y), px + 9, py + 14);
    g.restore();
  }
}
