// Formiga do jogo Meu, Formigueiro (js/ant-art.js do repositório odavicaetano/meu-formigueiro),
// trazida para o portfólio sem alterações no desenho: o mesmo modelo anatômico em 2,5D, com patas
// em trípode alternado, antenas e volume pintado. Só a carga do jogo ficou de fora: aqui as
// formigas carregam pedaços da própria página (src/scripts/easter-eggs.js).
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function rgb(c, a = 1, k = 0) {
  return `rgba(${clamp(c[0] + k, 0, 255) | 0},${clamp(c[1] + k, 0, 255) | 0},${clamp(c[2] + k, 0, 255) | 0},${a})`;
}
function ellipse(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.05, rx), Math.max(0.05, ry), rot, 0, TAU); }

const ANT_PAL = {
  bitu: { body:[91,47,32],dark:[45,23,16],light:[159,100,67],leg:[71,39,26] },
  worker: { body: [134, 60, 28], dark: [74, 30, 12], light: [214, 128, 70], leg: [96, 44, 20] },
  soldier: { body: [120, 50, 22], dark: [62, 24, 10], light: [200, 112, 60], leg: [86, 38, 18] },
  queen: { body: [112, 50, 24], dark: [56, 22, 10], light: [206, 122, 66], leg: [84, 38, 18] },
  army: { body: [74, 38, 26], dark: [30, 14, 9], light: [160, 96, 64], leg: [112, 62, 34] },
};

function bodyPart(g, x, y, rx, ry, rot, pal, shade = 1) {
  // Volume pintado: borda escura, corpo, meio-tom e brilho especular.
  g.fillStyle = rgb(pal.dark); ellipse(g, x, y + ry * 0.1, rx, ry, rot); g.fill();
  g.fillStyle = rgb(pal.body); ellipse(g, x - rx * 0.03, y - ry * 0.08, rx * 0.93, ry * 0.84, rot); g.fill();
  if (shade) {
    g.fillStyle = rgb(pal.light, 0.32); ellipse(g, x - rx * 0.14, y - ry * 0.3, rx * 0.64, ry * 0.46, rot - 0.1); g.fill();
    g.fillStyle = rgb(pal.light, 0.78); ellipse(g, x - rx * 0.3, y - ry * 0.5, rx * 0.26, ry * 0.14, rot - 0.25); g.fill();
  }
}
const ANT_GASTER_PAL = { army: { body: [146, 82, 36], dark: [80, 38, 14], light: [222, 158, 92], leg: [118, 66, 34] } };

// Modelo anatômico único em 2,5D. q = 0: perfil voltado à direita; q = PI/2: de frente;
// q = PI: perfil à esquerda. Vista lateral, poses de giro e retratos usam o mesmo corpo,
// então a formiga não "troca de desenho" ao virar.
function antModel(g, type, q, gait, moving, carry, t, opts) {
  const sleeping = !!opts?.sleep; if (sleeping) { moving = false; gait = 0; }
  const army = type === 'army', queen = type === 'queen' || type === 'alate', soldier = type === 'soldier', male = type === 'bitu';
  const pal = ANT_PAL[type === 'alate' ? 'queen' : type] || ANT_PAL.worker, gpal = ANT_GASTER_PAL[type] || pal;
  const c = Math.cos(q), z = Math.sin(q), E = 0.17;
  // Inclinação da câmera sobre o dorso (0 = perfil; ~1,45 = vista de cima). Com 0, o desenho é idêntico ao perfil.
  const pit = opts?.pitch || 0, cp = Math.cos(pit), sp = Math.sin(pit), EY = E * cp + sp;
  const P = (x, y, d) => [x * c - d * z, y * cp + (d * c + x * z) * EY];
  const near = (x, d) => d * c + x * z;
  const sx = (rx, w) => Math.sqrt(rx * rx * c * c + w * w * z * z);
  // Altura aparente: na vista de cima, a largura lateral do segmento substitui a altura.
  const syP = (ry, rx, w) => pit ? Math.hypot(ry * cp, Math.sqrt(w * w * c * c + rx * rx * z * z) * sp) : ry;
  const items = [];
  // camada: patas por baixo e asas por cima do corpo quando vistas do alto
  const add = (n, f, layer = 0) => items.push([n * cp + layer * sp, f]);
  const part = (x, y, rx, ry, w, rot, p = pal, shade = 1) => {
    const [X, Y] = P(x, y, 0); bodyPart(g, X, Y, sx(rx, w), syP(ry, rx, w), rot * c * cp, p, shade);
  };
  const stroke = (pts, w, col) => {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    pts.forEach((p, i) => { const v = P(...p); i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]); }); g.stroke();
  };
  // ---- patas: coxa, fêmur, tíbia e tarso, em trípode alternado ----
  const spread = army ? 1.22 : 1, longLeg = army ? 1.14 : male ? 1.06 : 1, lw = (army ? 0.5 : 0.56) * (queen ? 1.18 : soldier ? 1.08 : 1);
  const stride = 3.4 * spread * (moving ? 1 : 0);
  const hips = [1.75, 0.95, 0.15], rest = [4.2 * spread, 1.0, -3.7 * spread], kneeOff = [0.9, 0.1, -1.0];
  for (const side of [-1, 1]) for (let k = 0; k < 3; k++) {
    const group = (k + (side < 0 ? 1 : 0)) % 2;
    let u = (gait / TAU + group * 0.5) % 1; if (u < 0) u += 1;
    const cyc = u * TAU, off = Math.cos(cyc) * stride * 0.5, lift = Math.max(0, Math.sin(cyc)) * 1.6 * (moving ? 1 : 0);
    const fold = sleeping ? 0.55 : 1;
    const hip = [hips[k], 0.1, side * 0.5];
    const foot = [hips[k] + (rest[k] - hips[k]) * fold + off, 2.65 * longLeg - lift - (sleeping ? 0.5 : 0), side * 2.7 * fold];
    const knee = [(hip[0] + foot[0]) / 2 + kneeOff[k], -1.35 * longLeg - lift * 0.4, side * 2.0];
    const toe = [foot[0] + (k === 2 ? -0.95 : 0.95), foot[1] + 0.15, foot[2] + side * 0.15];
    add(near(hips[k], side * 2.2) + side * 0.01, () => {
      const far = near(hips[k], side) < 0, col = rgb(pal.leg, far ? 0.82 : 1, far ? -16 : 0);
      stroke([hip, knee], lw * 1.32, col);
      stroke([knee, foot], lw * 0.95, col);
      stroke([foot, toe], lw * 0.58, col);
      const kv = P(...knee); g.fillStyle = rgb(pal.light, far ? 0.18 : 0.38); ellipse(g, kv[0], kv[1] - 0.1, lw * 0.5, lw * 0.4); g.fill();
    }, -3);
  }
  // ---- asas (içás e bitus): dois pares presos ao mesossomo ----
  if (type === 'alate' || male || opts?.wings) {
    const unfolding = clamp(opts?.wingGrowth ?? 1, 0, 1), flap = opts?.flying ? Math.sin(t * 40) * 0.55 : 0;
    if (unfolding > 0.02) for (const far of [true, false]) add(far ? -1.2 : 1.6, () => {
      const r = P(0.7, -1.9, far ? -0.4 : 0.4);
      g.save(); g.translate(r[0], r[1]); g.scale(Math.max(0.3, Math.abs(c)) * Math.sign(c || 1), 1);
      g.rotate((far ? 0.16 : -0.12) + (far ? -1 : 1) * flap - (1 - unfolding) * 0.35 + (far ? -1 : 1) * 0.22 * sp); g.scale(unfolding, unfolding);
      g.fillStyle = far ? 'rgba(222,228,224,.40)' : 'rgba(240,244,238,.58)'; g.strokeStyle = 'rgba(110,100,86,.5)'; g.lineWidth = 0.22;
      const len = male ? 10.1 : 12.2, wide = male ? 1.7 : 2.2;
      for (const back of [true, false]) {
        const l = len * (back ? 0.76 : 1), w = wide * (back ? 0.76 : 1), dy = back ? 0.45 : -0.35;
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-l * 0.3, -w + dy, -l * 0.8, -w + dy, -l, dy); g.bezierCurveTo(-l * 0.9, w + dy, -l * 0.3, w * 0.8 + dy, 0, 0); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-l * 0.45, dy * 0.7, -l * 0.88, dy); g.moveTo(-l * 0.38, dy * 0.4); g.lineTo(-l * 0.62, -w * 0.65 + dy); g.moveTo(-l * 0.55, dy * 0.6); g.lineTo(-l * 0.75, w * 0.5 + dy); g.stroke();
        if (!back) { g.fillStyle = 'rgba(96,74,52,.55)'; ellipse(g, -l * 0.52, -w * 0.55 + dy, 0.55, 0.22, -0.2); g.fill(); g.fillStyle = far ? 'rgba(222,228,224,.40)' : 'rgba(240,244,238,.58)'; }
      }
      g.restore();
    }, 3);
  }
  // ---- gáster com segmentos e tubérculos ----
  const gx = queen ? -6.4 : male ? -5 : army ? -4.3 : -4.6, gy = queen ? -1.3 : male ? -0.9 : army ? -0.7 : -0.9;
  // respiração: o gáster se expande e recolhe devagar (visível sobretudo na rainha parada)
  const br = opts?.breath || 0;
  const grx = (queen ? 5.2 : male ? 3.1 : army ? 2.45 : 2.7) * (1 + br * 0.018), gry = (queen ? 3.5 : male ? 1.65 : army ? 1.7 : 2.15) * (1 + br * 0.045);
  add(near(gx, 0), () => {
    part(gx, gy, grx, gry, gry * 0.95, -0.12, gpal);
    g.strokeStyle = rgb(gpal.dark, 0.55); g.lineWidth = queen ? 0.32 : 0.22;
    for (const f of [0.18, -0.22, -0.58]) {
      const a = P(gx + grx * f + 0.3, gy - gry * 0.82 * cp, -gry * 0.9 * sp), b = P(gx + grx * f - 0.25, gy + gry * 0.78 * cp, gry * 0.9 * sp);
      g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 + 0.55 * c, (a[1] + b[1]) / 2, b[0], b[1]); g.stroke();
    }
    if (!army && !male) { g.fillStyle = rgb(gpal.dark, 0.35); for (let k = 0; k < 5; k++) { const p = P(gx + grx * (0.35 - k * 0.22), gy - gry * (0.45 - (k % 2) * 0.3), 0); ellipse(g, p[0], p[1], 0.17, 0.14); g.fill(); } }
  });
  // ---- pecíolo e pós-pecíolo (dois nós) ----
  add(near(-2, 0), () => {
    part(queen ? -1.8 : -2.35, -1.05, 0.8, 0.82, 0.62, 0, pal, 0);
    part(queen ? -0.9 : -1.45, -0.88, 0.72, 0.7, 0.72, 0, pal, 0);
    if (army) stroke([[-2.4, -0.3, 0], [-2.6, 0.35, 0]], 0.28, rgb(pal.dark));
  });
  // ---- mesossomo: pronoto, mesonoto e propódeo; espinhos de Atta ----
  add(near(1, 0) + 0.01, () => {
    if (queen || male) {
      part(1.0, -1.05, queen ? 2.8 : 2.6, queen ? 1.75 : 1.9, queen ? 1.6 : 1.5, -0.12);
      part(0.0, queen ? -2.3 : -2.5, queen ? 1.2 : 1.1, 0.55, 0.9, -0.1, pal);
    } else {
      part(0.3, -0.95, 1.55, 0.92, 0.85, -0.08);
      part(1.85, -1.22, 1.3, 1.1, 1.0, -0.15);
    }
    if (!army && !male) for (const side of [-1, 1]) {
      const d = side * 0.5, col = rgb(pal.dark, side * c >= 0 ? 1 : 0.7);
      stroke([[2.3, -2.0, d], [2.9, -3.05, d * 1.5]], 0.36, col);
      stroke([[1.0, -1.75, d], [0.95, -2.75, d * 1.3]], 0.32, col);
      stroke([[-0.45, -1.55, d], [-1.05, -2.5, d * 1.4]], 0.34, col);
    }
  });
  // ---- cabeça, olhos, mandíbulas, antenas e carga ----
  const hs = soldier ? 1.55 : queen ? 1.2 : male ? 0.78 : army ? 1.08 : 1;
  const hx = 4.3 + (hs - 1) * 1.7, hy = -1.3 - (hs - 1) * 0.7, hw = 1.75 * hs;
  add(near(hx, 0), () => {
    g.save();
    const hc = P(hx, hy, 0); g.translate(hc[0], hc[1]); g.rotate(sleeping ? 0.06 : (opts?.headOffset || 0)); g.translate(-hc[0], -hc[1]);
    const lobe = army || male ? 0 : soldier ? 0.55 : 0.4;
    const wig = sleeping ? -0.6 : Math.sin(t * 7 + gait * 0.7) * 0.35 + (opts?.tap ? Math.sin(t * 30) * 0.5 : 0);
    const antenna = side => {
      const w = wig + (side > 0 ? 0.5 : 0);
      const b = [hx + 1.0 * hs, hy - 1.15 * hs, side * 0.6 * hs];
      const col = rgb(pal.leg, side * c >= 0 ? 1 : 0.8, -8);
      if (male) { stroke([b, [b[0] + 1.6, b[1] - 2.4, side * 1.4], [b[0] + 4.6 + Math.cos(w) * 0.5, b[1] - 3.2 + Math.sin(w) * 0.8, side * 2.2]], 0.34, col); return; }
      const e = [b[0] + 1.0, b[1] - (sleeping ? 0.7 : 2.05) * hs, side * 1.35 * hs];
      const tip = [e[0] + 2.7 + Math.cos(w) * 0.6, e[1] + (sleeping ? 1.3 : 0.45) + Math.sin(w) * (sleeping ? 0 : 1.3), side * 2.1 * hs];
      stroke([b, e], 0.46, col); stroke([e, tip], 0.38, col);
      const tv = P(...tip); g.fillStyle = col; ellipse(g, tv[0], tv[1], 0.42, 0.3, 0.3); g.fill();
    };
    const mandible = side => {
      const chew = !sleeping && opts?.chew ? Math.sin(t * 22) * 0.35 : 0, open = side * (0.15 + chew);
      const b = [hx + 1.7 * hs, hy + 0.55 * hs, side * 0.55 * hs], L = army ? 2.3 : soldier ? 1.9 : 1.6;
      const pts = army
        ? [b, [b[0] + L * 0.6, b[1] - 0.15 * hs, b[2] + open * 0.6], [b[0] + L, b[1] + 0.55 * hs, b[2] - side * 0.5 + open], [b[0] + L * 0.55, b[1] + 0.45 * hs, b[2]], [b[0] + 0.15, b[1] + 0.55 * hs, b[2]]]
        : [b, [b[0] + L * hs * 0.62, b[1] - 0.1 * hs, b[2] + open * 0.5], [b[0] + L * hs, b[1] + 0.35 * hs, b[2] - side * 0.35 + open], [b[0] + 0.25 * hs, b[1] + 0.6 * hs, b[2]]];
      g.fillStyle = rgb(pal.dark, side * c >= 0 ? 1 : 0.75); g.beginPath(); pts.forEach((p, i) => { const v = P(...p); i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]); }); g.closePath(); g.fill();
    };
    const eye = side => {
      const v = clamp((side * c * 0.95 + z * 0.55) * (1 - sp) + sp * 0.8, 0, 1); if (v < 0.12) return;
      const p = P(hx + 0.55 * hs, hy - 0.25 * hs, side * hw * 0.82), s = (male ? hs * 1.65 : army ? 0.45 : hs) * (0.55 + 0.45 * v);
      drawAntEye(g, p[0], p[1], s, sleeping);
    };
    const backSide = c >= 0 ? -1 : 1;
    antenna(backSide); mandible(backSide);
    // cabeça em coração: dois lobos occipitais que se separam quando vista de frente
    const hcx = P(hx, hy, 0);
    if (lobe) { for (const side of [backSide, -backSide]) { const p = P(hx - 0.2 * hs, hy - 0.15 * hs, side * hw * lobe * 0.55); bodyPart(g, p[0], p[1], sx(2.0 * hs, hw * (1 - lobe * 0.55)), syP(1.8 * hs, 2.0 * hs, hw * (1 - lobe * 0.55)), 0.15 * c * cp, pal, side === -backSide ? 1 : 0); } }
    else bodyPart(g, hcx[0], hcx[1], sx(2.1 * hs, hw), syP(1.85 * hs, 2.1 * hs, hw), 0.15 * c * cp, pal);
    if (!army && !male) {
      for (const side of [-1, 1]) stroke([[hx - 1.5 * hs, hy - 1.25 * hs, side * 0.8 * hs], [hx - 2.05 * hs, hy - 1.85 * hs, side * 1.1 * hs]], 0.3 * hs, rgb(pal.dark, 0.85));
      g.fillStyle = rgb(pal.dark, 0.32); const f = P(hx + 0.3 * hs, hy - 1.45 * hs, 0); ellipse(g, f[0], f[1], 0.9 * hs * Math.max(0.5, Math.abs(c)), 0.42 * hs, 0.2 * c); g.fill();
    }
    if (male) { g.fillStyle = 'rgba(240,226,180,.7)'; for (const d of [-0.35, 0, 0.35]) { const p = P(hx + 0.1, hy - 1.55 * hs, d); ellipse(g, p[0], p[1], 0.18, 0.16); g.fill(); } }
    eye(-1); eye(1);
    mandible(-backSide); antenna(-backSide);
    g.restore();
  });
  items.sort((a, b) => a[0] - b[0]);
  for (const [, f] of items) f();
}

function drawAntEye(g,x,y,s,sleeping){
  if(sleeping){g.strokeStyle='#27170f';g.lineWidth=.32*s;g.lineCap='round';g.beginPath();g.moveTo(x-.53*s,y);g.quadraticCurveTo(x,y+.55*s,x+.53*s,y);g.stroke();}
  else{g.fillStyle='rgba(15,6,2,.85)';ellipse(g,x,y,.45*s,.38*s);g.fill();}
}

// x,y: posição; h: direção; s: escala; gait: fase da passada; type: worker|soldier|queen|army|alate|bitu
export function drawAnt(g, x, y, h, s, gait, moving, carry, type, t, opts) {
  g.save();
  g.translate(x, y); g.rotate(h);
  if (opts?.surfaceSide != null ? opts.surfaceSide < 0 : Math.cos(h) < 0) g.scale(1, -1);
  g.scale(s * (opts?.turnScale ?? 1), s);
  if (moving && !opts?.sleep) g.translate(0, Math.sin(gait * 2) * 0.12);
  antModel(g, type, 0, gait, moving, carry, t, opts);
  g.restore();
}

