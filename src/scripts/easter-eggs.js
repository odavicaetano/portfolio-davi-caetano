// Brincadeiras escondidas nos cases (campo `egg` em projects.js), no espírito dos easter eggs do Google.
// O botão fica na barra do case, ao lado do X, e funciona em qualquer ponto da rolagem.
//   'formigas'  Meu, Formigueiro: formigas do jogo entram pelas laterais e levam todo o conteúdo do
//               case, no tamanho original, para fora da tela; nas peças grandes, duas ajudantes
//               seguram as pontas de cima. Depois trazem tudo de volta.
//   'apito'     RMS Titanic: o timão gira e toca a gravação do apito usada no museu virtual.
// Nada aqui altera o conteúdo: só transformações temporárias, desfeitas no fim.
import { drawAnt } from './ant-art.js';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rr = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

// Ícone do botão: a formiga do indicador de população do jogo.
const ANT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor" stroke="none"><ellipse cx="5.4" cy="13.3" rx="3.7" ry="2.9" transform="rotate(-14 5.4 13.3)"/><circle cx="9.4" cy="12.7" r="1"/><path d="M10.3 12.9c0-1.7 1.3-2.6 2.9-2.4 1.3.1 1.9 1 1.7 2-.2 1-1.4 1.4-2.8 1.3-1-.1-1.8-.3-1.8-.9Z"/><path d="M14.2 11.3c.7-.4 1.4-.5 1.9-.4l.2 1.7c-.6.1-1.4.2-2.1 0Z"/><path d="M8.6 12.4c.5-.3 1.3-.4 1.9-.1v.9c-.6.2-1.4.2-1.9-.1Z"/><ellipse cx="17.5" cy="11.2" rx="2.5" ry="2.15" transform="rotate(-12 17.5 11.2)"/><path d="M19.6 12.2q1.3.1 1.8.8-1 .2-1.9-.3Z"/></g><g class="ant-legs" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.45" d="M14.1 13.2 15.9 15.3M12.8 13.6 12.9 15.9M11.4 13.4 9.7 15.4"/><path stroke-width="1" d="M15.9 15.3 17.4 18.5M12.9 15.9 14.1 18.7M9.7 15.4 8 18.4"/><path stroke-width=".7" d="M17.7 9.3 18.6 6.3 21.3 5.4"/></g></svg>';
// Timão: aro, cubo e oito raios com punhos, nas cores do site.
const HELM_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="6.2"/><circle cx="12" cy="12" r="1.7"/><path d="M12 1.8v4M12 18.2v4M1.8 12h4M18.2 12h4M4.8 4.8l2.8 2.8M16.4 16.4l2.8 2.8M19.2 4.8l-2.8 2.8M7.6 16.4l-2.8 2.8"/><path d="M12 7.3v3M12 13.7v3M7.3 12h3M13.7 12h3" stroke-width="1.2" opacity=".7"/></svg>';

export const eggButton = egg => egg === 'formigas'
  ? `<button class="case-egg case-egg-ant" type="button" data-egg="formigas" aria-label="Chamar as formigas" title="Chamar as formigas">${ANT_ICON}</button>`
  : egg === 'apito'
    ? `<button class="case-egg case-egg-helm" type="button" data-egg="apito" aria-label="Tocar o apito do navio" title="Tocar o apito do navio">${HELM_ICON}</button>`
    : '';

/* ---------- Sons do jogo (js/audio.js do Meu, Formigueiro): assovio e passinhos ---------- */
let ac, white;
function audio() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    if (!white) {
      const len = ac.sampleRate * 2; white = ac.createBuffer(1, len, ac.sampleRate);
      const d = white.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return ac;
  } catch { return null; }
}
const VOL = .3; // mesmo volume-base do jogo (0,5 × 0,6)
function tone(freq, dur, type = 'sine', vol = .2, slide = 0, delay = 0) {
  const c = audio(); if (!c) return;
  const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol * VOL, t0 + .01); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
  o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + .05);
}
function noiseBurst(dur, freq, vol, type = 'bandpass', delay = 0) {
  const c = audio(); if (!c) return;
  const t0 = c.currentTime + delay, s = c.createBufferSource(); s.buffer = white;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = 1.2;
  const g = c.createGain(); g.gain.setValueAtTime(vol * VOL, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
  s.connect(f); f.connect(g); g.connect(c.destination); s.start(t0, Math.random()); s.stop(t0 + dur + .05);
}
const sfx = {
  // Pequeno assovio, com variação de altura a cada toque ('antWhistle').
  whistle() { const f = rr(720, 850); tone(f, .15, 'sine', .068, 350); tone(f + 330, .15, 'sine', .040, -180, .10); tone((f + 330) * 2, .10, 'sine', .008, -260, .10); },
  // Resposta descendente, curta ('antWhistleClose').
  whistleClose() { const f = rr(970, 1050); tone(f, .14, 'sine', .047, -190); tone(f - 210, .15, 'sine', .032, -280, .075); },
  // Passinho na terra ('journeyStep'), mais baixo porque são várias formigas.
  step() { noiseBurst(.065, rr(550, 850), .03, 'lowpass'); noiseBurst(.033, rr(1400, 2200), .015, 'bandpass', .008); tone(rr(170, 230), .064, 'triangle', .01, -65); },
};

/* ---------- Formigas ---------- */
let colony = null;
function playAnts(btn) {
  if (colony) return;
  const dlg = btn.closest('dialog'), shell = dlg?.querySelector('.case-shell'), body = shell?.querySelector('.case-body');
  if (!body) return;
  sfx.whistle();
  btn.classList.add('is-active');

  // Todo o conteúdo do case vai embora, no tamanho original, inclusive o que está abaixo da tela.
  const els = [...body.querySelectorAll('.case-head .card-kicker, h2, .lead, .case-meta, .case-block h3, .case-block p, .case-block li, .case-aside li, .case-gallery-wrap > .case-block, .case-gallery figure, .case-single, .case-video, .case-palette h3, .case-palette li, .case-links .btn, .case-refs')]
    .filter(el => { const r = el.getBoundingClientRect(); return r.width > 8 && r.height > 8; })
    .filter((el, _, all) => !all.some(o => o !== el && o.contains(el)))
    .slice(0, 40);
  if (!els.length) { btn.classList.remove('is-active'); return; }

  if (reducedMotion()) {
    // Sem movimento: os pedaços só somem e voltam.
    colony = { finish() {} };
    els.forEach(el => { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; });
    setTimeout(() => els.forEach(el => { el.style.opacity = ''; }), 1400);
    setTimeout(() => { els.forEach(el => { el.style.transition = ''; }); btn.classList.remove('is-active'); colony = null; sfx.whistleClose(); }, 1900);
    return;
  }

  // Palco: uma tela de desenho sobre a área do case, dentro da janela (camada superior da página).
  const view = shell.getBoundingClientRect();
  const cv = document.createElement('canvas');
  cv.className = 'ant-stage'; cv.setAttribute('aria-hidden', 'true');
  dlg.appendChild(cv);
  const base = cv.getBoundingClientRect();
  const W = view.width, H = view.height;
  Object.assign(cv.style, { left: `${view.left - base.left}px`, top: `${view.top - base.top}px`, width: `${W}px`, height: `${H}px` });
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const g = cv.getContext('2d');
  // A página continua rolando: posições presas ao conteúdo; a tela desenha com o deslocamento.
  const scroll0 = shell.scrollTop, scrolled = () => shell.scrollTop - scroll0;

  const antScale = Math.max(3, Math.min(4.2, Math.min(W, H) / 190));
  const pad = 30 * antScale; // folga para a formiga sumir por inteiro
  const newAnt = (x, y, hd) => ({ x, y, hd, v: 0, vmax: rr(220, 270) * (antScale / 3.2), s: antScale * rr(.92, 1.06), gait: rr(0, TAU), wob: rr(0, TAU), wobF: rr(1.2, 1.8), flip: 1, done: false });

  // Uma peça = um elemento da página + a formiga que segura por baixo (+ duas ajudantes nas peças grandes).
  const pieces = els.map(el => {
    const r = el.getBoundingClientRect();
    const cx = r.left - view.left + r.width / 2, cy = r.top - view.top + r.height / 2;
    const side = cx < W / 2 ? -1 : 1; // entra e sai pela lateral mais próxima, na altura da peça
    const clear = pad + r.width / 2 + 16; // a peça inteira precisa sair
    const edgeX = side < 0 ? -clear : W + clear;
    const y0 = cy + rr(-30, 30);
    const p = {
      el, cx, cy, w: r.width, h: r.height, side, exit: { x: edgeX, y: cy + rr(-40, 40) },
      phase: 'in', delay: rr(0, .8), wait: 0, lift: 0, rot: 0,
      lead: newAnt(edgeX, y0, side < 0 ? 0 : Math.PI), helpers: [],
    };
    // Peças largas ou altas: duas ajudantes penduradas de cabeça para baixo nas pontas de cima.
    if (r.width > 230 || r.height > 90) for (const f of [-.34, .34]) {
      p.helpers.push(Object.assign(newAnt(edgeX + rr(-30, 30), cy - r.height / 2 + rr(-20, 20), p.lead.hd), { fx: f }));
    }
    return p;
  });
  els.forEach(el => { el.style.animation = 'none'; el.style.transition = 'none'; el.style.willChange = 'transform'; el.style.transformOrigin = '50% 100%'; });

  // Geometria da peça erguida: gira e se desloca em torno da borda de baixo (onde a formiga segura).
  const head = a => ({ x: a.x + Math.cos(a.hd) * 5.5 * a.s, y: a.y + Math.sin(a.hd) * 5.5 * a.s });
  const pose = p => {
    const hp = head(p.lead), bottom = p.cy + p.h / 2;
    return { dx: (hp.x - p.cx) * p.lift, dy: (hp.y - 2.5 * p.lead.s - bottom) * p.lift, rot: p.rot * p.lift, ox: p.cx, oy: bottom };
  };
  const placePiece = p => {
    if (p.lift <= 0) { p.el.style.transform = ''; return; }
    const q = pose(p);
    p.el.style.transform = `translate(${q.dx}px, ${q.dy}px) rotate(${q.rot}rad)`;
  };
  // Ponto da peça (em coordenadas da página) depois da pose atual.
  const mapPoint = (p, x, y) => {
    const q = pose(p), c = Math.cos(q.rot), s = Math.sin(q.rot), lx = x - q.ox, ly = y - q.oy;
    return { x: q.ox + q.dx + lx * c - ly * s, y: q.oy + q.dy + lx * s + ly * c };
  };
  // Onde a ajudante fica: pendurada logo abaixo da borda de cima, com as patas segurando a borda.
  const helperSpot = (p, a) => mapPoint(p, p.cx + a.fx * p.w, p.cy - p.h / 2 + 2.3 * a.s);

  // Caminhada orgânica: curva suave até o alvo, acelera e freia.
  const walk = (a, tx, ty, dt, t) => {
    const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
    const want = Math.atan2(dy, dx) + Math.sin(t * a.wobF + a.wob) * Math.min(.3, d / 500);
    a.hd += angDiff(a.hd, want) * Math.min(1, dt * (d < 90 ? 14 : 4));
    a.v += (Math.min(a.vmax, 40 + d * 3) - a.v) * Math.min(1, dt * 4);
    const step = Math.min(d, a.v * dt);
    a.x += Math.cos(a.hd) * step; a.y += Math.sin(a.hd) * step;
    a.gait += step / (a.s * 2.4);
    return d;
  };
  // Ponto fixo onde a líder para: a cabeça embaixo do meio da peça, virada para o centro da tela.
  const grip = p => { const dir = p.side < 0 ? 1 : -1; return { x: p.cx - dir * 5.5 * p.lead.s, y: p.cy + p.h / 2 + 2.5 * p.lead.s }; };
  const ease = (cur, to, dt, k) => cur + (to - cur) * Math.min(1, dt * k);

  let last = performance.now(), t = 0, stepClock = 0, returning = false, pause = 0, fading = false;
  const frame = now => {
    const dt = Math.min(.08, (now - last) / 1000); last = now; t += dt;
    const sc = scrolled();
    let moving = 0, done = 0;
    const visible = a => a.y > sc - pad && a.y < sc + H + pad;
    for (const p of pieces) {
      const L = p.lead;
      if (p.delay > 0) { p.delay -= dt; continue; }
      if (p.phase === 'in' || p.phase === 'back') {
        // Todas vão até a peça: a líder até a borda de baixo, as ajudantes até as pontas de cima.
        const gp = grip(p);
        const dl = walk(L, gp.x, gp.y, dt, t); if (visible(L)) moving++;
        if (p.phase === 'back') {
          p.helpers.forEach(a => { const hs = helperSpot(p, a); a.x = hs.x; a.y = hs.y; a.hd = ease(a.hd, L.hd + angDiff(L.hd, L.hd), dt, 6); a.gait = L.gait + a.fx * 3; });
        } else p.helpers.forEach(a => {
          const top = { x: p.cx + a.fx * p.w, y: p.cy - p.h / 2 - 1.5 * a.s };
          if (walk(a, top.x, top.y, dt, t) < 10) a.ready = true; else if (visible(a)) moving++;
        });
        p.rot = ease(p.rot, 0, dt, 2);
        if (dl < 10 && (p.phase === 'back' || p.helpers.every(a => a.ready))) { p.phase = p.phase === 'in' ? 'grab' : 'drop'; p.wait = .35; L.v = 0; }
      } else if (p.phase === 'grab') { // toca com as antenas, as ajudantes viram de cabeça para baixo e todas erguem
        p.wait -= dt; p.lift = Math.min(1, p.lift + dt / .45); L.gait += dt * 15.5;
        p.helpers.forEach(a => { a.flip = ease(a.flip, -1, dt, 6); a.gait += dt * 15.5; if (p.lift > .05) { const hs = helperSpot(p, a); a.x = ease(a.x, hs.x, dt, 10); a.y = ease(a.y, hs.y, dt, 10); } });
        if (p.wait <= 0 && p.lift >= 1) p.phase = 'out';
      } else if (p.phase === 'out') { // sai da tela com a peça inteira
        if (walk(L, p.exit.x, p.exit.y, dt, t) < 10) p.phase = 'away';
        if (visible(L)) moving++;
      } else if (p.phase === 'drop') { // devolve a peça no lugar; as ajudantes desviram
        p.wait -= dt; p.lift = Math.max(0, p.lift - dt / .45); L.gait += dt * 15.5;
        p.helpers.forEach(a => { a.flip = ease(a.flip, 1, dt, 6); a.gait += dt * 15.5; });
        if (p.wait <= 0 && p.lift <= 0) {
          p.phase = 'leave';
          [L, ...p.helpers].forEach(a => { a.exit = { x: p.side < 0 ? -pad : W + pad, y: a.y + rr(-40, 40) }; a.v = 0; });
        }
      } else if (p.phase === 'leave') {
        let all = true;
        [L, ...p.helpers].forEach(a => { if (a.done) return; if (walk(a, a.exit.x, a.exit.y, dt, t) < 10) a.done = true; else { all = false; if (visible(a)) moving++; } });
        if (all) p.phase = 'gone';
      } else done++;

      // Enquanto carregam, a peça inclina de leve no sentido da caminhada, sem tremer.
      if (p.phase === 'out' || p.phase === 'back') {
        const lean = Math.max(-.08, Math.min(.08, Math.atan2(Math.sin(L.hd), Math.abs(Math.cos(L.hd))) * .5 + (Math.cos(L.hd) < 0 ? -.035 : .035)));
        p.rot = ease(p.rot, lean, dt, 1.6);
        p.helpers.forEach(a => { const hs = helperSpot(p, a); a.x = hs.x; a.y = hs.y; a.hd = L.hd; a.gait = L.gait + a.fx * 3; a.flip = -1; });
      }
      placePiece(p);
    }

    // Tudo fora da tela: um respiro e elas voltam pelo mesmo lado por onde saíram.
    if (!returning && done === pieces.length) {
      pause += dt;
      if (pause > .9) {
        returning = true; sfx.whistle();
        pieces.forEach(p => { p.phase = 'back'; p.delay = rr(0, .6); p.lead.v = 0; });
      }
    } else if (returning && done === pieces.length) {
      return finish();
    }

    // Passinhos na terra enquanto alguma anda na parte visível.
    stepClock -= dt;
    if (moving && stepClock <= 0 && !fading) { sfx.step(); stepClock = rr(.11, .17) * (moving > 4 ? 1 : 1.5); }

    g.setTransform(dpr, 0, 0, dpr, 0, -sc * dpr); g.clearRect(0, sc, W, H);
    const draw = (a, walking, tap) => {
      if (!visible(a)) return;
      const up = a.flip; // 1 = em pé; -1 = de cabeça para baixo, segurando a borda de cima
      if (up > .2) {
        const fl = Math.cos(a.hd) < 0 ? -1 : 1, nx = -Math.sin(a.hd) * fl, ny = Math.cos(a.hd) * fl;
        g.fillStyle = `rgba(0,0,0,${.22 * up})`; g.beginPath(); g.ellipse(a.x + nx * 2.6 * a.s, a.y + ny * 2.6 * a.s, 6.5 * a.s, 1.6 * a.s, a.hd, 0, TAU); g.fill();
      }
      g.save(); g.translate(a.x, a.y); g.scale(1, Math.sign(up) * Math.max(.15, Math.abs(up)));
      drawAnt(g, 0, 0, up > 0 ? a.hd : (Math.cos(a.hd) < 0 ? Math.PI : 0), a.s, a.gait, walking, null, 'worker', t, { tap });
      g.restore();
    };
    for (const p of pieces) {
      if (p.delay > 0 || p.phase === 'away' || p.phase === 'gone') continue;
      const still = p.phase === 'grab' || p.phase === 'drop';
      p.helpers.forEach(a => { if (!a.done) draw(a, !still, still); });
      if (!p.lead.done) draw(p.lead, !still, still);
    }
    colony.raf = requestAnimationFrame(frame);
  };
  const finish = () => {
    if (!colony) return;
    cancelAnimationFrame(colony.raf);
    cv.remove();
    els.forEach(el => { el.style.transform = ''; el.style.transition = ''; el.style.willChange = ''; el.style.transformOrigin = ''; }); // a animação de entrada fica desligada: religar faria o conteúdo piscar
    btn.classList.remove('is-active'); colony = null;
    if (!fading) sfx.whistleClose();
  };
  // Fechar o case no meio: as formigas somem num fade e tudo volta ao lugar.
  const fadeOut = () => {
    if (fading) return; fading = true;
    cv.style.transition = 'opacity .3s ease'; cv.style.opacity = '0';
    setTimeout(finish, 320);
  };
  colony = { raf: requestAnimationFrame(frame), finish, fadeOut };
  dlg.addEventListener('close', () => colony?.finish?.(), { once: true });
}

// Chamado quando o case começa a fechar.
export function stopEasterEggs() { colony?.fadeOut?.(); }

/* ---------- Apito do navio: a gravação do museu virtual ---------- */
let hornBuffer = null, hornLoading = null, hornPlaying = null;
function loadHorn() {
  const c = audio(); if (!c) return Promise.resolve(null);
  hornLoading = hornLoading || fetch('assets/audio/apito-titanic.mp3')
    .then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => c.decodeAudioData(b, ok, no)))
    .then(buf => (hornBuffer = buf)).catch(() => null);
  return hornLoading;
}
async function playWhistle(btn) {
  btn.classList.remove('is-blowing'); void btn.offsetWidth; btn.classList.add('is-blowing');
  clearTimeout(btn._t); btn._t = setTimeout(() => btn.classList.remove('is-blowing'), 3800);
  const c = audio(); if (!c) return;
  const buf = hornBuffer || await loadHorn(); if (!buf) return;
  try { hornPlaying?.stop(); } catch { /* já terminou */ }
  const src = c.createBufferSource(), gain = c.createGain();
  src.buffer = buf; gain.gain.value = .8; src.connect(gain); gain.connect(c.destination); src.start();
  hornPlaying = src;
}

export function bindEasterEggs(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-egg]');
    if (!b) return;
    if (b.dataset.egg === 'formigas') playAnts(b);
    else if (b.dataset.egg === 'apito') playWhistle(b);
  });
  // O apito começa a carregar quando o mouse chega perto do timão, para tocar sem atraso.
  root.addEventListener('pointerover', e => { if (e.target.closest?.('[data-egg="apito"]') && !hornBuffer) loadHorn(); });
}
