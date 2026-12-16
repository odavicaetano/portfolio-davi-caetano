// Brincadeiras escondidas nos cases (campo `egg` em projects.js), no espírito dos easter eggs do Google.
// O botão fica na barra do case, ao lado do X, e funciona em qualquer ponto da rolagem.
//   'formigas'  Meu, Formigueiro: uma formiga do jogo por peça (o modelo 2,5D, visto de cima e de lado)
//               chega pelas laterais em diagonais diferentes e leva o conteúdo do case, no tamanho
//               original, para fora da tela. Depois traz tudo de volta.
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

// Pincel da paleta de Minas: estado exclusivamente da página atual.
const BRUSH_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 6.5 3-3a2.1 2.1 0 0 1 3 3l-8.6 8.6-3-3Z"/><path d="M9 12.1c-2.7-.5-4.5 1-4.5 3.5 0 1.8-.8 3-2.1 3.9 3.1 1.2 7.9.5 8.7-3 .2-.8.1-1.4-.1-2.2"/></svg>';
const minasActive = () => document.documentElement.classList.contains('minas-palette');
function toggleMinasPalette(btn) {
  const active = document.documentElement.classList.toggle('minas-palette');
  btn.setAttribute('aria-pressed', String(active));
  btn.setAttribute('aria-label', active ? 'Restaurar cores originais' : 'Colorir o portfólio com Minas em Fragmentos');
  btn.title = btn.getAttribute('aria-label');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = active ? '#042040' : '#0B171B';
}
export const eggButton = egg => egg === 'minas-palette'
  ? `<button class="case-egg case-egg-brush" type="button" data-egg="minas-palette" aria-pressed="${minasActive()}" aria-label="${minasActive() ? 'Restaurar cores originais' : 'Colorir o portfólio com Minas em Fragmentos'}" title="${minasActive() ? 'Restaurar cores originais' : 'Colorir o portfólio com Minas em Fragmentos'}">${BRUSH_ICON}</button>`
  : egg === 'formigas'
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
  const newAnt = (x, y, hd) => ({ x, y, hd, v: 0, vmax: rr(210, 265) * (antScale / 3.2), s: antScale * rr(.92, 1.06), gait: rr(0, TAU), wob: rr(0, TAU), wobF: rr(.9, 1.5) });
  const HEAD = 5.5; // da cintura à mandíbula, em unidades do modelo
  // Um ponto na lateral, fora da tela, a uma altura sorteada perto de y: cada formiga chega numa diagonal.
  const edgePoint = (sideX, y, spread) => ({ x: sideX, y: y + rr(-1, 1) * spread });
  // A formiga para com a cabeça no meio da borda de baixo da peça, no ângulo em que chegou.
  // Saída que continua mais ou menos a direção em que a formiga vinha (curva leve, sem virada forte).
  const onward = (x, y, hd, toX) => {
    const dir = Math.cos(hd) >= 0 ? 1 : -1, slope = Math.max(-.55, Math.min(.55, Math.atan2(Math.sin(hd), Math.abs(Math.cos(hd))) + rr(-.25, .25)));
    return { x: toX, y: y + Math.tan(slope) * Math.abs(toX - x) * (dir === Math.sign(toX - x) ? 1 : -1) };
  };
  const gripFrom = (p, from) => {
    const bx = p.cx, by = p.cy + p.h / 2 + 2.5 * antScale;
    const a = Math.atan2(by - from.y, bx - from.x);
    return { x: bx - Math.cos(a) * HEAD * antScale, y: by - Math.sin(a) * HEAD * antScale };
  };

  // Uma peça = um elemento da página + a formiga que segura por baixo.
  const pieces = els.map(el => {
    const r = el.getBoundingClientRect();
    const cx = r.left - view.left + r.width / 2, cy = r.top - view.top + r.height / 2;
    // Sempre em frente, sem meia-volta: entra pela lateral mais próxima e sai pela oposta,
    // cada uma numa inclinação diferente (sobe ou desce um pouco no caminho).
    const side = cx < W / 2 ? -1 : 1, face = -side; // face: 1 = andando para a direita
    const clear = pad + r.width / 2 + 16; // a peça inteira precisa sair
    const y0 = cy + r.height / 2;
    const spread = Math.min(H * .32, 60 + Math.abs(cx - W / 2) * .5);
    const from = edgePoint(side < 0 ? -pad : W + pad, y0, spread);
    const p = {
      el, cx, cy, w: r.width, h: r.height, side, face, clear,
      phase: 'in', delay: rr(0, 1), wait: 0, lift: 0, rot: 0, spread,
    };
    p.target = gripFrom(p, from);
    const a0 = Math.atan2(p.target.y - from.y, p.target.x - from.x);
    p.exit = onward(p.target.x, p.target.y, a0, face > 0 ? W + clear : -clear);
    p.lead = newAnt(from.x, from.y, a0 + rr(-.35, .35)); // começa um pouco torta e corrige em curva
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
  // Caminhada orgânica: curva suave até o alvo, acelera e freia.
  const walk = (a, tx, ty, dt, t) => {
    const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
    // ondulação leve no caminho; perto do alvo ela some e a curva fecha, para chegar sem rodar
    const want = Math.atan2(dy, dx) + Math.sin(t * a.wobF + a.wob) * Math.min(.14, d / 900);
    a.hd += angDiff(a.hd, want) * Math.min(1, dt * (2.2 + 160 / Math.max(20, d)));
    a.v += (Math.min(a.vmax, 40 + d * 3) - a.v) * Math.min(1, dt * 4);
    const step = Math.min(d, a.v * dt);
    a.x += Math.cos(a.hd) * step; a.y += Math.sin(a.hd) * step;
    a.gait += step / (a.s * 2.4);
    return d;
  };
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
        // vai até a borda de baixo da peça (ou volta com ela)
        const gp = p.target;
        const dl = walk(L, gp.x, gp.y, dt, t); if (visible(L)) moving++;
        if (p.phase === 'in') p.rot = ease(p.rot, 0, dt, 2);
        if (dl < 10) { p.phase = p.phase === 'in' ? 'grab' : 'drop'; p.wait = .35; L.v = 0; }
      } else if (p.phase === 'grab') { // toca com as antenas e ergue a peça
        p.wait -= dt; p.lift = Math.min(1, p.lift + dt / .45); L.gait += dt * 15.5;
        if (p.wait <= 0 && p.lift >= 1) p.phase = 'out';
      } else if (p.phase === 'out') { // sai da tela com a peça inteira
        if (walk(L, p.exit.x, p.exit.y, dt, t) < 10) p.phase = 'away';
        if (visible(L)) moving++;
      } else if (p.phase === 'drop') { // devolve a peça no lugar
        p.wait -= dt; p.lift = Math.max(0, p.lift - dt / .45); L.gait += dt * 15.5;
        if (p.wait <= 0 && p.lift <= 0) { p.phase = 'leave'; L.exit = onward(L.x, L.y, L.hd, p.face > 0 ? W + pad : -pad); }
      } else if (p.phase === 'leave') { // segue em frente e vai embora
        if (walk(L, L.exit.x, L.exit.y, dt, t) < 10) p.phase = 'gone'; else if (visible(L)) moving++;
      } else done++;

      // Enquanto carregam, a peça inclina de leve no sentido da caminhada, sem tremer.
      if (p.phase === 'out' || p.phase === 'back') {
        const lean = Math.max(-.08, Math.min(.08, Math.atan2(Math.sin(L.hd), Math.abs(Math.cos(L.hd))) * .5 + (Math.cos(L.hd) < 0 ? -.035 : .035)));
        p.rot = ease(p.rot, lean, dt, 1.6);
      }
      placePiece(p);
    }

    // Tudo fora da tela: um respiro e elas voltam pelo lado por onde saíram, agora no sentido contrário.
    if (!returning && done === pieces.length) {
      pause += dt;
      if (pause > .9) {
        returning = true; sfx.whistle();
        pieces.forEach(p => {
          // Volta pelo lado por onde saiu, mas de outro ponto da lateral; continua sempre em frente.
          p.phase = 'back'; p.delay = rr(0, .8); p.face = -p.face;
          const from = edgePoint(p.face > 0 ? -p.clear : W + p.clear, p.cy + p.h / 2, p.spread);
          p.target = gripFrom(p, from);
          const L = p.lead; L.x = from.x; L.y = from.y; L.v = 0;
          L.hd = Math.atan2(p.target.y - from.y, p.target.x - from.x) + rr(-.3, .3);
        });
      }
    } else if (returning && done === pieces.length) {
      return finish();
    }

    // Passinhos na terra enquanto alguma anda na parte visível.
    stepClock -= dt;
    if (moving && stepClock <= 0 && !fading) { sfx.step(); stepClock = rr(.11, .17) * (moving > 4 ? 1 : 1.5); }

    g.setTransform(dpr, 0, 0, dpr, 0, -sc * dpr); g.clearRect(0, sc, W, H);
    for (const p of pieces) {
      const a = p.lead;
      if (p.delay > 0 || p.phase === 'away' || p.phase === 'gone' || !visible(a)) continue;
      const still = p.phase === 'grab' || p.phase === 'drop';
      // Sombra macia logo abaixo do corpo (luz de cima).
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(a.x - Math.cos(a.hd) * .8 * a.s, a.y + 2.2 * a.s, 7 * a.s, 2.6 * a.s, a.hd * .35, 0, TAU); g.fill();
      // Modelo 2,5D do jogo (vista de cima e de lado). Indo para a esquerda, espelha: nunca de ré nem de cabeça para baixo.
      const opts = { pitch: 1.25, tap: still };
      if (Math.cos(a.hd) >= 0) drawAnt(g, a.x, a.y, a.hd, a.s, a.gait, !still, null, 'worker', t, opts);
      else { g.save(); g.translate(a.x, a.y); g.scale(-1, 1); drawAnt(g, 0, 0, Math.PI - a.hd, a.s, a.gait, !still, null, 'worker', t, opts); g.restore(); }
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
    else if (b.dataset.egg === 'minas-palette') toggleMinasPalette(b);
  });
  // O apito começa a carregar quando o mouse chega perto do timão, para tocar sem atraso.
  root.addEventListener('pointerover', e => { if (e.target.closest?.('[data-egg="apito"]') && !hornBuffer) loadHorn(); });
}

/* ---------- Piano da galeria do Titanic ----------
   Na foto do piano (titanic/piano.jpg), aberta no visualizador, cada tecla toca a própria nota com a
   mesma síntese do piano do museu virtual. Com mouse, arrastar sobre as teclas faz um glissando.
   Nada no visualizador muda: só ouvimos cliques sobre a imagem e desenhamos um brilho rápido na tecla. */
const PIANO_SRC = 'titanic/piano.jpg';
let pianoKeys = null, pianoVoices = [], pianoRoom = null;
const loadPianoKeys = () => pianoKeys ? Promise.resolve(pianoKeys) : import('../data/piano-keys.js').then(m => (pianoKeys = m.default));

// Sala pequena: um impulso curto gerado uma vez, para a nota não soar seca.
function room(c) {
  if (pianoRoom) return pianoRoom;
  const len = c.sampleRate * 1.1 | 0, b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const cv = c.createConvolver(); cv.buffer = b; const g = c.createGain(); g.gain.value = .14; cv.connect(g); g.connect(c.destination);
  return (pianoRoom = cv);
}
// Duas cordas levemente desafinadas por nota, parciais inarmônicas que decaem mais rápido nos agudos,
// filtro que escurece ao longo da nota e a batida curta do martelo (mesma receita do museu).
function pianoTone(m) {
  const c = audio(); if (!c) return;
  const t = c.currentTime + .005, f = 440 * Math.pow(2, (m - 69) / 12), B = .00035 * Math.pow(f / 261.6, 1.2);
  pianoVoices = pianoVoices.filter(v => v.end > c.currentTime);
  if (pianoVoices.length >= 14) { const v = pianoVoices.shift(); try { v.g.gain.cancelScheduledValues(c.currentTime); v.g.gain.setTargetAtTime(0, c.currentTime, .03); } catch {} }
  const g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .5;
  lp.frequency.setValueAtTime(Math.min(9000, f * 9 + 600), t); lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2.2), t + 1.4);
  const tau = Math.max(.35, Math.min(3.2, 2.6 * Math.sqrt(220 / f))), hold = Math.min(1.6, tau * 1.1), vol = .2 * Math.min(1, Math.pow(261.6 / f, .18));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.setTargetAtTime(vol * .55, t + .004, .09); g.gain.setTargetAtTime(0, t + .25, tau); g.gain.setTargetAtTime(0, t + hold, .12);
  const n = f > 1800 ? 3 : f > 700 ? 5 : 7;
  for (let k = 1; k <= n; k++) {
    const fk = k * f * Math.sqrt(1 + B * k * k); if (fk > 14000) break;
    for (const sg of [-1, 1]) {
      const o = c.createOscillator(), og = c.createGain(); o.frequency.value = fk * (1 + sg * .0004);
      og.gain.setValueAtTime(.5 / Math.pow(k, 1.35), t); og.gain.setTargetAtTime(0, t, tau / (1 + .55 * (k - 1)));
      o.connect(og); og.connect(lp); o.start(t); o.stop(t + hold + .6);
    }
  }
  try {
    const nb = c.createBuffer(1, c.sampleRate * .03 | 0, c.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const ns = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain();
    ns.buffer = nb; nf.type = 'bandpass'; nf.frequency.value = Math.min(5000, f * 4 + 800); nf.Q.value = 1.2; ng.gain.value = .05;
    ns.connect(nf); nf.connect(ng); ng.connect(lp); ns.start(t);
  } catch {}
  lp.connect(g); g.connect(c.destination); try { g.connect(room(c)); } catch {}
  pianoVoices.push({ g, end: t + hold + .6 });
}
const inQuad = (x, y, q) => {
  let inside = false;
  for (let i = 0, j = 3; i < 4; j = i++) {
    const xi = q[2 + i * 2], yi = q[3 + i * 2], xj = q[2 + j * 2], yj = q[3 + j * 2];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
function keyAt(img, e) {
  if (!pianoKeys) return null;
  const r = img.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  return pianoKeys.find(k => inQuad(x, y, k)) || null;
}
// Brilho rápido na tecla tocada, desenhado por cima da foto.
function flashKey(img, k) {
  const r = img.getBoundingClientRect(), ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 1 1'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
  Object.assign(svg.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, pointerEvents: 'none', zIndex: 5, transition: 'opacity .28s ease-out' });
  const pg = document.createElementNS(ns, 'polygon');
  pg.setAttribute('points', [0, 1, 2, 3].map(i => `${k[2 + i * 2]},${k[3 + i * 2]}`).join(' '));
  pg.setAttribute('fill', k[1] ? 'rgba(169, 220, 212, .55)' : 'rgba(117, 198, 187, .45)');
  pg.setAttribute('stroke', 'none'); pg.style.stroke = 'none'; pg.style.strokeWidth = '0'; // o CSS do site dá contorno a todo svg
  svg.append(pg); img.closest('dialog')?.append(svg);
  requestAnimationFrame(() => requestAnimationFrame(() => { svg.style.opacity = '0'; }));
  setTimeout(() => svg.remove(), 340);
}
export function bindPianoGallery() {
  const img = document.getElementById('lbImg'); if (!img) return;
  const isPiano = () => (img.currentSrc || img.src || '').includes(PIANO_SRC);
  let down = false, last = null;
  const play = e => { const k = keyAt(img, e); if (!k || k === last) return; last = k; pianoTone(k[0]); flashKey(img, k); };
  img.addEventListener('load', () => { img.style.cursor = ''; if (isPiano()) loadPianoKeys(); });
  img.addEventListener('pointerdown', e => {
    if (!isPiano()) return;
    loadPianoKeys().then(() => { down = true; last = null; play(e); });
  });
  img.addEventListener('pointermove', e => {
    if (!isPiano() || !pianoKeys || e.pointerType !== 'mouse') return;
    img.style.cursor = keyAt(img, e) ? 'pointer' : '';
    if (down) play(e);
  });
  addEventListener('pointerup', () => { down = false; last = null; });
  addEventListener('pointercancel', () => { down = false; last = null; });
}
