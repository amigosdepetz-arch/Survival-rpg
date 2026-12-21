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
const stride = 64;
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
  const fixed=chapter && chapterMaps[chapter.map].floor;
  const cx = fixed?0:Math.max(0,Math.min(1672-w,x-w/2));
  const cy = fixed?0:Math.max(0,Math.min(941-h,y-h/2));
  const ready = bg.complete && bg.naturalWidth;
  if (ready) g.drawImage(bg,cx,cy,w,h,0,0,800,450);
  const px = (x-cx)*worldZoom, py = (y-cy)*worldZoom;
  if (!inVillage && !chapter) {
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
  }
  if (!chapter) drawExit(cx,cy);
  else drawCaches(cx,cy);
  g.fillStyle = '#0006';
  g.beginPath();
  g.ellipse(px, py, 20, 7, 0, 0, 7);
  g.fill();
  if (readySheet.complete && readySheet.naturalWidth === 768) {
    let row = (Math.round((heading + Math.PI / 2) / (Math.PI / 4)) % 8 + 8) % 8;
    walkPhase = (walkPhase + travel / stride) % 1;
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
  if (ready && inVillage) {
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
      cover([[968,383],[979,376],[1007,377],[1017,383],[1017,397],[970,394]]);
      cover([[945,370],[966,337],[1017,338],[1046,358],[1033,367],[1027,375]]);
      cover([[963,365],[972,365],[971,419],[962,421]]);
      cover([[1016,358],[1027,359],[1026,421],[1015,415]]);
      cover([[948,422],[973,407],[1018,409],[1041,423],[1032,450],[979,460],[948,446]]);
    }
    // Draw only the silhouette in front of the player, not the ground around it.
    // Use opaque masonry, including the two distinct chimneys facing the bridge.
    if (x>630 && x<1009 && y<646) {
      cover([[663,561],[735,498],[753,484],[810,500],[875,519],[939,545],[982,563],
             [968,577],[965,642],[909,664],[713,652],[694,633],[693,578]]);
      cover([[742,471],[759,466],[778,470],[778,477],[775,478],[775,504],
             [750,509],[747,479],[742,477]]);
      cover([[853,509],[872,503],[894,509],[894,516],[891,517],[891,555],
             [870,570],[853,559],[855,516]]);
    }
    if (x>1180 && x<1529 && y<475) {
      cover([[1214,394],[1298,333],[1382,347],[1383,336],[1417,335],[1417,360],[1497,408],[1474,423],[1474,467],[1377,489],[1255,456],[1253,412]]);
    }
    if (x>1280 && y<639) {
      cover([[1300,585],[1408,517],[1563,492],[1669,581],[1651,604],[1650,650],[1340,644],[1322,601]]);
    }
    if (x>677 && x<794 && y<273) {
      cover([[636,147],[737,187],[726,199],[730,255],[685,264],[678,202]]);
    }
    if (x>815 && x<916 && y<244) {
      cover([[857,167],[929,132],[963,211],[946,258],[881,243],[876,176]]);
    }
    g.restore();
  }
  if (!inVillage && (!chapter || chapter.map==='clearing')) drawClearingFront(cx,cy);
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
    if(inVillage)drawVillageBorder(cx,cy);
    else outline(fixed||clearingPath,'#00ff88','#00ff8815');
    if(!fixed) for (const p of inVillage ? obstacles : clearingObstacles) outline(p, '#ff4040', '#ff404044');
    g.strokeStyle = '#ffff00';
    g.beginPath();
    g.ellipse(x-cx, y-cy, 5, 3, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    g.save();
    g.fillStyle = '#fff';
    g.font = 'bold 13px monospace';
    g.textAlign='left';
    shade(17,78,94,21,'#091013df');
    g.fillStyle='#fff';
    g.fillText(Math.round(x) + ',' + Math.round(y), 24,93);
    g.restore();
  }
  return {cx,cy};
}

function drawClearingFront(cx,cy) {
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
}

function drawExit(cx,cy) {
  const sx=((inVillage?197:699)-cx)*worldZoom;
  const sy=((inVillage?905:305)-cy)*worldZoom;
  g.save();
  g.fillStyle='#101309ce';
  g.fillRect(sx-48,sy-14,96,28);
  g.fillStyle='#ffe1a3';
  g.font='bold 14px sans-serif';
  g.textAlign='center';
  g.fillText(inVillage?'Clareira ↓':'↖ Vila',sx,sy+5);
  g.restore();
}

// Cache the external edges only. Individual path seams aren't walls.
let villageBorder;
function drawVillageBorder(cx,cy){
  if(!villageBorder){
    villageBorder=[];
    for(const poly of paths)poly.forEach(([a,b],i)=>{
      const [u,v]=poly[(i+1)%poly.length];
      const n=Math.max(1,Math.ceil(Math.hypot(u-a,v-b)/2));
      const dx=(u-a)/n,dy=(v-b)/n;
      let start=null;
      for(let j=0;j<=n;j++){
        const px=a+(j+.5)*dx,py=b+(j+.5)*dy;
        const outside=j<n&&!paths.some(other=>other!==poly&&inside(px,py,other));
        if(outside && start===null)start=j;
        if(!outside && start!==null){
          villageBorder.push([a+dx*start,b+dy*start,a+dx*j,b+dy*j]);
          start=null;
        }
      }
    });
  }
  g.beginPath();
  for(const [a,b,u,v] of villageBorder){
    g.moveTo(a-cx,b-cy);g.lineTo(u-cx,v-cy);
  }
  g.strokeStyle='#00ff88';g.lineWidth=1.25;g.stroke();
}
