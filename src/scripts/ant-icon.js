// Formiga do botão do Meu, Formigueiro: o vetor detalhado com um esqueleto de pernas.
// O corpo (cabeça, tórax, pecíolo e gáster) e as antenas são os traçados do vetor. As seis pernas são
// redesenhadas a cada quadro a partir das articulações (coxa no tórax, joelho, tornozelo e garra), com
// cinemática inversa de dois ossos, como no jogo.
// Marcha trípode alternada: dianteira e traseira de um lado com a do meio do outro ficam no chão (apoio)
// enquanto o outro trio levanta, avança e pousa (balanço). As pernas do lado de lá ficam atrás do corpo,
// um pouco mais claras e finas, para dar profundidade. A formiga anda no mesmo lugar: o corpo não se move.
const S = 24 / 1492, OY = 6.97;
const P = (x, y) => [x * S, y * S + OY];
const BODY = 'M 7.39 8.23 C 7.16 8.27, 6.91 8.34, 6.68 8.44 C 6.63 8.46, 6.58 8.48, 6.57 8.48 C 6.57 8.48, 6.55 8.44, 6.54 8.38 C 6.5 8.27, 6.49 8.26, 6.38 8.31 C 6.27 8.36, 6.27 8.37, 6.3 8.49 C 6.32 8.54, 6.33 8.61, 6.33 8.63 C 6.32 8.68, 5.94 9.06, 5.9 9.06 C 5.89 9.06, 5.84 9.04, 5.8 9.01 C 5.71 8.95, 5.69 8.96, 5.63 9.05 C 5.59 9.14, 5.58 9.13, 5.69 9.18 C 5.75 9.2, 5.79 9.22, 5.79 9.23 C 5.79 9.23, 5.68 9.46, 5.57 9.7 C 5.48 9.88, 5.36 9.99, 5.2 10.02 C 5.1 10.03, 5.07 10.09, 4.98 10.41 C 4.94 10.56, 4.88 10.74, 4.84 10.81 C 4.76 10.99, 4.75 11.06, 4.75 11.18 C 4.75 11.35, 4.85 11.56, 4.98 11.64 C 5.08 11.71, 5.15 11.69, 5.23 11.55 C 5.34 11.36, 5.72 11.19, 6.12 11.13 C 6.27 11.1, 6.37 11.1, 6.72 11.11 C 7.6 11.13, 7.74 11.12, 8.55 10.94 C 8.83 10.88, 8.82 10.88, 8.84 10.97 C 8.87 11.21, 9 11.4, 9.33 11.7 C 9.49 11.84, 9.57 11.96, 9.64 12.15 C 9.68 12.27, 9.77 12.7, 9.76 12.71 C 9.75 12.71, 9.56 12.64, 9.33 12.55 C 9.11 12.46, 8.9 12.38, 8.87 12.37 C 8.78 12.33, 8.69 12.35, 8.64 12.4 C 8.61 12.43, 8.59 12.47, 8.59 12.48 C 8.59 12.56, 8.48 12.69, 8.38 12.72 C 8.34 12.73, 8.22 12.79, 8.12 12.84 C 7.91 12.95, 7.91 12.96, 7.94 13.14 C 7.96 13.26, 8.01 13.35, 8.08 13.42 L 8.13 13.47 8.23 13.4 C 8.29 13.37, 8.34 13.34, 8.34 13.34 C 8.35 13.35, 8.32 13.51, 8.31 13.56 C 8.29 13.6, 8.51 13.65, 8.65 13.62 L 8.74 13.61 8.75 13.47 C 8.76 13.32, 8.77 13.3, 8.94 13.22 C 9.16 13.11, 9.28 13.13, 9.5 13.32 C 9.59 13.41, 9.97 13.7, 10.19 13.85 C 10.26 13.9, 10.26 13.9, 10.21 14.02 L 10.17 14.11 10.23 14.14 C 10.26 14.16, 10.32 14.18, 10.35 14.18 L 10.42 14.19 10.45 14.08 L 10.48 13.97 10.53 13.98 C 10.87 14.02, 11.15 14.03, 11.18 13.99 C 11.25 13.91, 11.31 13.71, 11.29 13.63 C 11.28 13.55, 11.15 13.47, 10.81 13.32 C 10.65 13.25, 10.53 13.19, 10.53 13.19 C 10.52 13.19, 10.54 13.15, 10.55 13.1 C 10.59 12.99, 10.59 12.83, 10.56 12.71 C 10.55 12.66, 10.54 12.61, 10.54 12.61 C 10.54 12.58, 10.6 12.61, 10.77 12.71 C 11.21 12.96, 11.45 13.17, 11.65 13.48 C 11.82 13.74, 11.9 13.79, 12.12 13.77 L 12.25 13.76 12.27 13.84 C 12.33 14.24, 12.64 14.39, 12.87 14.13 C 12.92 14.08, 12.93 14.1, 12.93 14.24 L 12.93 14.37 12.99 14.33 C 13.02 14.3, 13.07 14.26, 13.09 14.24 L 13.14 14.2 13.12 14.05 L 13.09 13.89 13.16 13.82 C 13.28 13.71, 13.33 13.63, 13.42 13.4 C 13.47 13.28, 13.52 13.17, 13.53 13.17 C 13.54 13.17, 13.54 13.2, 13.54 13.26 C 13.54 13.41, 13.62 13.5, 13.81 13.56 C 13.9 13.58, 14.06 13.58, 14.13 13.56 C 14.16 13.55, 14.18 13.57, 14.26 13.75 C 14.31 13.87, 14.38 14.02, 14.43 14.09 C 14.91 14.93, 15.91 15.53, 17.16 15.74 C 17.47 15.79, 17.66 15.8, 18.16 15.8 L 18.64 15.8 18.67 15.91 C 18.7 15.98, 18.72 16.03, 18.73 16.04 C 18.75 16.06, 18.91 16.03, 19 15.99 L 19.07 15.96 19.03 15.85 C 19 15.8, 18.98 15.75, 18.98 15.74 C 18.99 15.74, 19.06 15.73, 19.14 15.71 C 19.45 15.66, 19.64 15.59, 19.84 15.44 C 20.04 15.31, 20.06 15.28, 20.06 15.02 C 20.06 13.97, 19.75 13.2, 18.98 12.29 C 18.87 12.17, 18.79 12.06, 18.79 12.05 C 18.79 12.05, 18.85 12, 18.92 11.96 L 19.05 11.87 19.04 11.8 C 19.02 11.65, 18.89 11.48, 18.75 11.41 C 18.67 11.37, 18.68 11.36, 18.49 11.49 C 18.4 11.55, 18.32 11.6, 18.32 11.6 C 18.31 11.6, 18.23 11.54, 18.14 11.47 C 18.05 11.4, 17.91 11.29, 17.82 11.23 C 17.6 11.07, 17.32 10.85, 17.08 10.62 C 16.91 10.47, 16.86 10.44, 16.83 10.44 C 16.77 10.45, 16.67 10.5, 16.61 10.55 C 16.57 10.59, 16.56 10.59, 16.49 10.58 L 16.42 10.57 16.5 10.65 C 16.55 10.69, 16.61 10.75, 16.64 10.77 L 16.69 10.81 16.32 10.8 C 15.78 10.79, 15.47 10.84, 15.14 10.99 C 14.59 11.24, 14.23 11.62, 14.1 12.1 C 14.08 12.18, 14.06 12.2, 14.02 12.23 C 13.97 12.26, 13.82 12.3, 13.81 12.29 C 13.81 12.29, 13.84 12.18, 13.89 12.05 C 13.94 11.91, 13.98 11.8, 13.97 11.8 C 13.97 11.8, 13.96 11.82, 13.95 11.85 C 13.94 11.88, 13.92 11.91, 13.91 11.91 C 13.87 11.89, 13.73 11.73, 13.7 11.66 C 13.64 11.56, 13.63 11.57, 13.6 11.77 C 13.57 11.93, 13.56 11.94, 13.53 11.84 C 13.48 11.67, 13.35 11.58, 13.16 11.56 C 12.97 11.54, 12.88 11.6, 12.76 11.85 C 12.66 12.04, 12.62 12.16, 12.59 12.36 C 12.54 12.64, 12.54 12.64, 12.53 12.54 C 12.49 12.21, 12.25 11.9, 11.9 11.72 C 11.72 11.62, 11.71 11.62, 11.68 11.54 C 11.65 11.5, 11.65 11.46, 11.65 11.42 C 11.68 11.29, 11.55 10.93, 11.4 10.73 C 11.01 10.19, 10.16 9.87, 9.49 10.01 C 9.41 10.03, 9.34 10.04, 9.34 10.04 C 9.34 10.04, 9.35 9.95, 9.37 9.85 C 9.44 9.49, 9.41 9.24, 9.29 9 C 9.08 8.61, 8.74 8.36, 8.26 8.26 C 8.05 8.21, 7.58 8.2, 7.39 8.23';
const ANTENNAE = [
  { d: 'M 4.59 7.01 C 4.2 7.12, 3.74 7.23, 3.47 7.28 C 3.1 7.35, 3.16 7.35, 2.56 7.41 C 1.78 7.5, 1.77 7.5, 1.58 7.52 C 1.02 7.57, 0.81 7.6, 0.47 7.7 C 0.17 7.79, 0.03 7.87, 0.01 7.98 C -0.02 8.1, 0.07 8.16, 0.31 8.17 C 0.5 8.18, 0.53 8.17, 2.11 7.87 C 3.52 7.6, 3.7 7.56, 4.35 7.3 C 4.7 7.16, 4.77 7.14, 4.94 7.14 C 5.41 7.14, 6 7.66, 6.23 8.29 C 6.26 8.36, 6.28 8.41, 6.28 8.41 C 6.28 8.42, 6.32 8.4, 6.37 8.38 C 6.41 8.36, 6.46 8.34, 6.47 8.34 C 6.52 8.34, 6.52 8.31, 6.46 8.18 C 6.27 7.78, 5.92 7.4, 5.51 7.15 C 5.22 6.98, 4.89 6.93, 4.59 7.01', o: P(398, 98), amp: 2.6, f: .9, ph: 0 },
  { d: 'M 3.51 8.15 C 3.16 8.21, 2.91 8.31, 2.4 8.61 C 2.06 8.82, 1.91 8.93, 1.67 9.17 C 1.21 9.64, 0.88 10.2, 0.9 10.5 C 0.91 10.58, 0.93 10.58, 1.1 10.5 C 1.34 10.39, 1.49 10.27, 1.88 9.85 C 2.57 9.09, 2.93 8.76, 3.2 8.63 C 3.54 8.45, 3.93 8.43, 4.34 8.57 C 4.48 8.62, 5.06 8.87, 5.25 8.97 L 5.31 9 5.31 8.86 L 5.31 8.73 5.06 8.6 C 4.5 8.3, 4.32 8.22, 4.04 8.17 C 3.92 8.15, 3.62 8.14, 3.51 8.15', o: P(345, 132), amp: 3.2, f: .75, ph: 1.7 },
];
// Pernas em pixels do desenho original: quadril (H), joelho (K), tornozelo (A) e ponta (T).
// near = do lado de cá (na frente do corpo). Trio A: dianteira e traseira de cá + a do meio de lá.
const LEGS = [
  { H: [545, 352], K: [430, 452], A: [335, 610], T: [245, 680], near: 1, trio: 0, w: [24, 17, 10] }, // dianteira de cá
  { H: [522, 398], K: [535, 545], A: [492, 648], T: [402, 692], near: 0, trio: 1, w: [21, 15, 9] },  // dianteira de lá
  { H: [655, 420], K: [622, 515], A: [572, 650], T: [522, 667], near: 1, trio: 1, w: [22, 16, 9] },  // meio de cá
  { H: [805, 428], K: [808, 522], A: [830, 615], T: [912, 690], near: 0, trio: 0, w: [20, 15, 9] },  // meio de lá
  { H: [862, 322], K: [908, 90], A: [1320, 580], T: [1488, 690], near: 1, trio: 0, w: [26, 18, 10] }, // traseira de cá
  { H: [1085, 470], K: [1160, 520], A: [1226, 648], T: [1282, 666], near: 0, trio: 1, w: [20, 15, 9] }, // traseira de lá
].map(l => {
  const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const cross = (l.A[0] - l.H[0]) * (l.K[1] - l.H[1]) - (l.A[1] - l.H[1]) * (l.K[0] - l.H[0]);
  return { ...l, l1: len(l.H, l.K), l2: len(l.K, l.A), side: Math.sign(cross) || 1, tar: [l.A[0] - l.T[0], l.A[1] - l.T[1]] };
});
const STRIDE = 88, LIFT = 58;

function legPose(l, phase, k = 1) {
  // Fase 0 a .5: apoio (a ponta desliza para trás, presa ao chão). .5 a 1: balanço (sobe, avança e pousa).
  let dx, dy, rot;
  if (phase < .5) { const u = phase / .5; dx = -STRIDE / 2 + STRIDE * u; dy = 0; rot = .1 - .22 * u; }
  else { const u = (phase - .5) / .5, e = u * u * (3 - 2 * u); dx = STRIDE / 2 - STRIDE * e; dy = -LIFT * Math.sin(Math.PI * u); rot = -.12 + .22 * e - .25 * Math.sin(Math.PI * u); }
  // k: intensidade da caminhada (0 parada, 1 andando), para começar e parar sem corte.
  dx *= k; dy *= k; rot *= k;
  const T = [l.T[0] + dx, l.T[1] + dy];
  const c = Math.cos(rot), s = Math.sin(rot);
  const A = [T[0] + l.tar[0] * c - l.tar[1] * s, T[1] + l.tar[0] * s + l.tar[1] * c];
  // Joelho por cinemática inversa, dobrando para o mesmo lado da pose original.
  const hx = A[0] - l.H[0], hy = A[1] - l.H[1];
  const d = Math.min(l.l1 + l.l2 - .5, Math.max(Math.abs(l.l1 - l.l2) + .5, Math.hypot(hx, hy)));
  const base = Math.atan2(hy, hx), al = Math.acos((l.l1 * l.l1 + d * d - l.l2 * l.l2) / (2 * l.l1 * d));
  let best;
  for (const sg of [1, -1]) {
    const K = [l.H[0] + l.l1 * Math.cos(base + sg * al), l.H[1] + l.l1 * Math.sin(base + sg * al)];
    const cr = Math.sign(hx * (K[1] - l.H[1]) - hy * (K[0] - l.H[0]));
    if (!best || cr === l.side) best = K;
    if (cr === l.side) break;
  }
  // A garra: um gancho curto no fim do tarso, virado para trás.
  const claw = [T[0] - 26, T[1] + 4];
  return [l.H, best, A, T, claw];
}
const f = n => (Math.round(n * 100) / 100).toString();
const seg = (a, b) => `M${f(a[0] * S)} ${f(a[1] * S + OY)}L${f(b[0] * S)} ${f(b[1] * S + OY)}`;
function legPaths(l, phase, k) {
  const [H, K, A, T, C] = legPose(l, phase, k);
  return [seg(H, K), seg(K, A), seg(A, T) + `L${f(C[0] * S)} ${f(C[1] * S + OY)}`];
}
function legMarkup(l, i, phase, k) {
  return `<g class="ant-leg ant-leg-${l.near ? 'near' : 'far'}" data-leg="${i}">` + legPaths(l, phase, k)
    .map((d, k) => `<path d="${d}" stroke-width="${f(l.w[k] * S * 1.35)}"/>`).join('') + '</g>';
}
// Os trios andam em fases opostas. Parada (k = 0), todas as patas ficam na pose do desenho.
const REST = [.25, .75];
const legsSvg = near => LEGS.map((l, i) => l.near === near ? legMarkup(l, i, REST[l.trio], 0) : '').join('');
export const ANT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ant-svg">'
  + '<g class="ant-legs-far" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' + legsSvg(0) + '</g>'
  + '<g fill="currentColor" stroke="none" fill-rule="evenodd"><path class="ant-body" d="' + BODY + '"/>'
  + ANTENNAE.map((a, i) => `<path class="ant-antenna" data-antenna="${i}" d="${a.d}"/>`).join('') + '</g>'
  + '<g class="ant-legs-near" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' + legsSvg(1) + '</g></svg>';

// Caminhada: roda enquanto o mouse está sobre o botão ou as formigas estão no case.
// Ao começar e ao parar, a passada cresce e diminui em ~0,2 s, até as patas assentarem no chão.
const walkers = new WeakMap();
const PERIOD = 560; // um ciclo completo (os dois trios dão um passo cada)
export function walkAnt(btn, on) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let w = walkers.get(btn);
  if (!w) {
    if (!on) return;
    w = { legs: [...btn.querySelectorAll('[data-leg]')], ants: [...btn.querySelectorAll('[data-antenna]')], cyc: 0, k: 0, last: performance.now(), on: true };
    walkers.set(btn, w);
    const frame = now => {
      const dt = Math.min(64, now - w.last); w.last = now;
      w.k = Math.max(0, Math.min(1, w.k + (w.on ? 1 : -1) * dt / 200));
      w.cyc += dt / PERIOD;
      const k = w.k * w.k * (3 - 2 * w.k);
      for (const g of w.legs) {
        const l = LEGS[+g.dataset.leg];
        legPaths(l, (REST[l.trio] + w.cyc) % 1, k).forEach((d, i) => g.children[i].setAttribute('d', d));
      }
      const tt = now / 1000;
      w.ants.forEach((el, i) => { const a = ANTENNAE[i]; el.setAttribute('transform', `rotate(${f(k * a.amp * Math.sin(tt * a.f * Math.PI * 2 + a.ph))} ${f(a.o[0])} ${f(a.o[1])})`); });
      if (!w.on && w.k === 0 || !btn.isConnected) { walkers.delete(btn); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  w.on = on;
}
