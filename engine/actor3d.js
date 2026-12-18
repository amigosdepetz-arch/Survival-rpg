// Real 3D geometry rendered with orthographic projection and depth-sorted triangles.
window.drawActor3D = function (g, px, py, heading, phase, moving) {
  const faces = [],
    yaw = heading - Math.PI / 2,
    C = Math.cos(yaw),
    S = Math.sin(yaw),
    elev = .48;
  function project(p) {
    let x = p[0] * C - p[2] * S,
      z = p[0] * S + p[2] * C;
    return [px + x, py - p[1] * Math.cos(elev) + z * Math.sin(elev), z * Math.cos(elev) + p[1] * Math.sin(elev)];
  }
  function mesh(rings, color) {
    const N = 12;
    let verts = rings.map(([x, y, z, rx, rz]) => Array.from({
      length: N
    }, (_, j) => {
      let a = j * 2 * Math.PI / N;
      let xx = x + rx * Math.cos(a),
        zz = z + rz * Math.sin(a),
        tw = moving * .09 * Math.cos(p) * Math.max(0, Math.min(1, (y - hip) / 38));
      return [xx * Math.cos(tw) - zz * Math.sin(tw) + (y > hip ? sway : 0), y, xx * Math.sin(tw) + zz * Math.cos(tw) + (y > hip ? moving * 2 * (y - hip) / 60 : 0)];
    }));
    for (let k = 0; k < verts.length - 1; k++) for (let j = 0; j < N; j++) {
      let n = (j + 1) % N;
      let v = [verts[k][j], verts[k][n], verts[k + 1][n], verts[k + 1][j]],
        a = v[0],
        b = v[1],
        c = v[2],
        u = b.map((q, i) => q - a[i]),
        w = c.map((q, i) => q - a[i]),
        normal = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
        len = Math.hypot(...normal) || 1;
      let light = .72 + .28 * Math.abs((normal[0] * -.5 + normal[1] * .7 + normal[2] * .5) / len);
      let p = v.map(project);
      faces.push({
        p,
        z: p.reduce((s, q) => s + q[2], 0) / 4,
        color: 'rgb(' + color.map(q => Math.round(q * light)).join(',') + ')'
      });
    }
  }
  let p = phase * Math.PI * 2,
    bob = moving * 2.2 * Math.cos(2 * p),
    hip = 55 + bob,
    sway = moving * 2.4 * Math.sin(p);
  for (let s of [-1, 1]) {
    let t = (phase + (s === 1 ? .5 : 0)) % 1,
      q = t < .6 ? t / .6 : (t - .6) / .4,
      stride = moving * (t < .6 ? 18 - 36 * q : -18 + 36 * q * q * (3 - 2 * q)),
      lift = moving * (t < .6 ? 0 : 7 * Math.sin(Math.PI * q)),
      x = s * 8;
    mesh([[x + sway, hip, 0, 8, 7], [x + sway * .6, hip - 12, stride * .4 + lift * .8, 7.5, 6.5], [x, 29 + lift * .55, stride * .5 + 8 + lift * 1.6, 6.5, 5.5], [x, 17 + lift * .8, stride * .8 + lift * .5, 5.7, 5], [x, 7 + lift, stride, 5.5, 5]], [48, 53, 57]);
    mesh([[x, lift, stride + 3, 6, 10], [x, 3 + lift, stride + 3, 6, 10], [x, 10 + lift, stride, 5.5, 6]], [48, 36, 27]);
  }
  mesh([[0, hip - 4, 0, 15, 8], [0, hip + 5, 0, 16, 9], [0, hip + 12, 0, 14, 9]], [52, 54, 55]);
  mesh([[0, hip + 6, 0, 15, 9], [0, hip + 12, 0, 15, 10], [0, hip + 28, 0, 19, 11], [0, hip + 39, 0, 20, 10], [0, hip + 44, 0, 10, 7]], [91, 62, 40]);
  mesh([[0, hip + 42, 0, 8, 7], [0, hip + 47, 0, 8, 7]], [165, 139, 99]);
  for (let s of [-1, 1]) {
    let swing = moving * 15 * Math.cos(p + (s === 1 ? Math.PI : 0));
    mesh([[s * 18, hip + 39, -s * moving * 3 * Math.cos(p), 7, 7], [s * 21, hip + 29, swing * .45, 6.5, 6], [s * 22, hip + 19, swing * .8 - 3, 5.5, 5], [s * 20, hip + 12, swing + 10, 4.8, 4.8]], [83, 57, 39]);
    mesh([[s * 20, hip + 8, swing + 12, 4, 4], [s * 20, hip + 13, swing + 10, 4.5, 4]], [168, 130, 94]);
  }
  mesh([[0, hip + 45, 0, 6, 6], [0, hip + 49, 1, 9, 8], [0, hip + 57, 1, 10, 9], [0, hip + 65, 0, 8, 7], [0, hip + 68, 0, 1, 1]], [183, 148, 111]);
  mesh([[0, hip + 57, -2, 10, 8], [0, hip + 64, -1, 10, 9], [0, hip + 69, 0, 7, 7], [0, hip + 71, 0, 1, 1]], [133, 111, 72]);
  faces.sort((a, b) => a.z - b.z);
  g.save();
  for (let f of faces) {
    g.beginPath();
    f.p.forEach((q, j) => j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
    g.closePath();
    g.fillStyle = f.color;
    g.fill();
    g.strokeStyle = f.color;
    g.lineWidth = .5;
    g.stroke();
  }
  g.restore();
};
