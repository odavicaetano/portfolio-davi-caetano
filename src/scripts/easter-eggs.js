// Brincadeiras escondidas nos cases (campo `egg` em projects.js), no espírito dos easter eggs do Google.
// O botão fica na barra do case, ao lado do X, e funciona em qualquer ponto da rolagem.
//   'formigas'  Meu, Formigueiro: uma formiga do jogo por peça (o modelo 2,5D, visto de cima e de lado)
//               chega pelas laterais em diagonais diferentes e leva o conteúdo do case, no tamanho
//               original, para fora da tela. Depois traz tudo de volta.
//   'apito'     RMS Titanic: o timão gira e toca a gravação do apito usada no museu virtual.
// Nada aqui altera o conteúdo: só transformações temporárias, desfeitas no fim.
import { startQRArcade, stopQRArcade, prepareQRArcade } from './qr-arcade.js?v=estilos-18a';
import { shipIcon } from './qr-arcade-art.js?v=nave-tema-20261217';
import { drawAnt } from './ant-art.js';
import portraitMidi from '../data/portrait-midi.js';
import { ANT_ICON, walkAnt } from './ant-icon.js?v=reurb-20261216';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const reurbMobile = () => matchMedia('(any-pointer: coarse), (max-width: 700px)').matches;
const rr = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

// Ícone do botão: a formiga de perfil, com esqueleto de pernas e marcha trípode (ant-icon.js).
// Timão: aro, cubo e oito raios com punhos, nas cores do site.
const HELM_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="6.2"/><circle cx="12" cy="12" r="1.7"/><path d="M12 1.8v4M12 18.2v4M1.8 12h4M18.2 12h4M4.8 4.8l2.8 2.8M16.4 16.4l2.8 2.8M19.2 4.8l-2.8 2.8M7.6 16.4l-2.8 2.8"/><path d="M12 7.3v3M12 13.7v3M7.3 12h3M13.7 12h3" stroke-width="1.2" opacity=".7"/></svg>';

// Pincel de Minas em Fragmentos: o case "escapa" da própria composição e pinta o portfólio inteiro.
// Pinceladas com textura de cerdas atravessam a tela a partir do pincel, enquanto as cores do site
// (variáveis --paint-* em main.css) se misturam por etapas: brilhos, textos, superfícies e fundos.
// O estado vale só para esta visita: nada é guardado, e recarregar volta ao azul-petróleo.
const BRUSH_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M 20.22 2.97 C 19.87 3.09, 19.64 3.25, 19.1 3.77 C 18.81 4.04, 16.57 6.19, 14.12 8.53 L 9.65 12.8 9.87 12.87 C 11.02 13.22, 12.08 14.23, 12.51 15.38 C 12.56 15.52, 12.62 15.63, 12.64 15.63 C 12.68 15.63, 21.4 6.53, 22 5.87 C 23.06 4.7, 22.26 2.88, 20.7 2.9 C 20.55 2.9, 20.34 2.93, 20.22 2.97 M 8.12 13.93 C 7.56 14, 6.85 14.28, 6.34 14.63 C 5.96 14.88, 5.56 15.35, 5.03 16.14 C 4.14 17.45, 3.51 17.94, 2.05 18.42 C 1.76 18.52, 1.53 18.62, 1.53 18.64 C 1.61 18.96, 2.05 19.54, 2.46 19.86 C 4.12 21.17, 7.07 21.48, 9.16 20.57 C 10.39 20.03, 11.23 19.1, 11.53 17.97 C 11.65 17.54, 11.64 16.73, 11.51 16.27 C 11.08 14.66, 9.73 13.73, 8.12 13.93"/></svg>';
const MINAS_INK = ['#FFC301', '#FF7E05', '#E10369', '#749E34', '#0A61DF', '#F7DB94', '#0E7A7D', '#F57CB2'];
const PETROL_INK = ['#75C6BB', '#3E8C8F', '#A9DCD4', '#2F7A80', '#CFEFEA', '#15262C', '#5FAFA5'];
const PAINT_MS = 2600; // casa com as durações e atrasos das variáveis --paint-* em main.css
// Identidades que os cases podem vestir no portfólio inteiro. Só uma por vez; a classe fica no <html>
// e nada é guardado: recarregar a página volta sempre ao azul-petróleo.
const THEME_CLASS = { minas: 'minas-palette', reurb: 'reurb-theme', titanic: 'titanic-theme' };
const THEME_COLOR = { minas: '#042040', reurb: '#F4ECE1', titanic: '#efe5cf', '': '#0B171B' };
const currentTheme = () => Object.keys(THEME_CLASS).find(k => document.documentElement.classList.contains(THEME_CLASS[k])) || '';
const pressActive = () => currentTheme() === 'titanic';
const pressLabel = on => on ? 'Tocar o apito e restaurar o portfólio' : 'Tocar o apito e abrir a edição de jornal do Titanic';
let pressFonts;
function loadPressFonts() {
  if (!pressFonts) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=UnifrakturMaguntia&display=optional';
    pressFonts = new Promise(resolve => {
      link.onload = link.onerror = resolve;
      document.head.append(link);
    }).then(() => Promise.all(['900 42px "Playfair Display"', '700 24px "Playfair Display"',
      '36px UnifrakturMaguntia'].map(font => document.fonts.load(font)))).catch(() => {});
  }
  return pressFonts;
}
const minasActive = () => currentTheme() === 'minas';
const reurbActive = () => currentTheme() === 'reurb';
const brushLabel = on => on ? 'Restaurar as cores originais' : 'Pintar o portfólio com Minas em Fragmentos';
const houseLabel = on => on ? 'Restaurar a identidade original' : 'Reconstruir o portfólio com a identidade do REURB';

// Mistura de cada identidade (0 a 1), lida a cada quadro pelos palcos 3D (three-common.js) para
// levar as luzes e os materiais de destaque junto com a interface.
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const weights = { titanic: { from: 0, to: 0, t0: 0, dur: 1 }, minas: { from: 0, to: 0, t0: 0, dur: 1 }, reurb: { from: 0, to: 0, t0: 0, dur: 1 } };
const weightNow = w => w.from + (w.to - w.from) * easeInOut(Math.min(1, Math.max(0, (performance.now() - w.t0) / w.dur)));
globalThis.portfolioPaint = {
  mix: (name = 'minas') => weights[name] ? weightNow(weights[name]) : 0,
};

let themeBusy = false, pendingStyle = null;
function finishTheme() {
  themeBusy = false;
  const button = pendingStyle;
  pendingStyle = null;
  if (button?.closest('dialog[open]')) button.click();
}
function setTheme(next, btn) {
  const prev = currentTheme();
  if (themeBusy || next === prev) return;
  const quiet = reducedMotion(), root = document.documentElement;
  const press = prev === 'titanic' || next === 'titanic';
  const morph = !quiet && (press || prev === 'reurb' || next === 'reurb'); // muda forma e tipografia, não só cor
  const paint = !quiet && (prev === 'minas' || next === 'minas') && btn.dataset.egg === 'minas-palette';
  const delay = quiet ? 0 : 150, dur = quiet ? 500 : morph ? 2600 : 2200;
  themeBusy = btn.dataset.egg; if (!morph) setTimeout(finishTheme, quiet ? 500 : 1500);
  for (const k of Object.keys(weights)) Object.assign(weights[k], { from: weightNow(weights[k]), to: k === next ? 1 : 0, t0: performance.now() + delay, dur });

  btn.classList.remove('is-painting'); void btn.offsetWidth; btn.classList.add('is-painting');
  setTimeout(() => btn.classList.remove('is-painting'), 900);
  if (paint) paintStrokes(btn, next === 'minas' ? MINAS_INK : PETROL_INK);
  const fonts = next === 'titanic' ? loadPressFonts() : next === 'reurb' ? loadReurbFonts() : Promise.resolve();
  if (press && morph) root.classList.add('press-changing');
  if (morph && prev === 'titanic' && !next) root.classList.add('press-return');
  const apply = () => {
    // Uma identidade escolhida pelo visitante encerra a cor temporária do arcade.
    root.classList.remove('qr-arcade-theme', 'qr-arcade-return');
    for (const [k, c] of Object.entries(THEME_CLASS)) root.classList.toggle(c, k === next);
    root.style.colorScheme = next === 'reurb' || next === 'titanic' ? 'light' : '';
    document.querySelectorAll('[data-egg="apito"]').forEach(b => {
      b.setAttribute('aria-pressed', pressActive());
      b.setAttribute('aria-label', pressLabel(pressActive()));
      b.title = pressLabel(pressActive());
    });
    // Os botões do case refletem o estado (o pincel e a casinha podem estar no mesmo portfólio).
    document.querySelectorAll('[data-egg="minas-palette"]').forEach(b => { const on = next === 'minas'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', brushLabel(on)); b.title = brushLabel(on); });
    document.querySelectorAll('[data-egg="reurb"]').forEach(b => { const on = next === 'reurb'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', houseLabel(on)); b.title = houseLabel(on); });
  };
  const meta = () => { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = THEME_COLOR[next]; };
  if (morph) transfigure(btn, apply, fonts, press).then(meta).finally(() => {
    root.classList.remove('press-changing', 'press-return');
    finishTheme();
  });
  else { setTimeout(apply, delay); setTimeout(meta, quiet ? 0 : dur * .6); }
}
const toggleMinasPalette = btn => setTheme(minasActive() ? '' : 'minas', btn);
// Campainha enviada para o REURB: toca diretamente no gesto do visitante.
let reurbDoorbell;
function ringReurbDoorbell() {
  try {
    if (!reurbDoorbell) {
      reurbDoorbell = new Audio(new URL('../../assets/audio/reurb-doorbell.mp3?v=ding-dong-suave-2', import.meta.url).href);
      reurbDoorbell.preload = 'auto';
      reurbDoorbell.volume = .8;
    }
    reurbDoorbell.pause();
    reurbDoorbell.currentTime = 0;
    reurbDoorbell.play().catch(() => {});
  } catch {}
}
const toggleReurb = btn => {
  if (themeBusy) return;
  ringReurbDoorbell();
  const on = !reurbActive();
  buildHouse(btn, on ? ['#C14423', '#E99B25', '#474170', '#972A27', '#C65B0E', '#EC2F06'] : ['#75C6BB', '#3E8C8F', '#A9DCD4', '#5FAFA5']);
  setTheme(on ? 'reurb' : '', btn);
};

// Clique na casinha: a casa se constrói no botão. As paredes são traçadas, o telhado cai e assenta,
// a porta sobe, a chaminé cresce e solta fumaça; tijolos coloridos (as cores da identidade que vai
// entrar) saltam do botão e uma moldura quadrada se abre em volta, como um lote sendo marcado.
function buildHouse(btn, colors) {
  if (reducedMotion()) return;
  const svg = btn.querySelector('svg'); if (!svg) return;
  const part = c => svg.querySelector(c);
  const ease = 'cubic-bezier(.2,.8,.3,1)', bounce = 'cubic-bezier(.3,1.6,.5,1)';
  const draw = (el, delay, dur) => {
    if (!el) return;
    const len = el.getTotalLength?.() || 30;
    el.animate([{ strokeDasharray: len, strokeDashoffset: len }, { strokeDasharray: len, strokeDashoffset: 0 }], { duration: dur, delay, easing: ease, fill: 'backwards' });
  };
  svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(.82)', offset: .25 }, { transform: 'scale(1.1)', offset: .6 }, { transform: 'scale(1)' }], { duration: 900, easing: 'ease-out' });
  draw(part('.house-walls'), 0, 460);
  part('.house-door')?.animate([{ transform: 'translateY(4px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 380, easing: ease, fill: 'backwards' });
  part('.house-roof')?.animate([{ transform: 'translateY(-9px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: 260, easing: bounce, fill: 'backwards' });
  part('.house-chimney')?.animate([{ transform: 'scaleY(0)', transformOrigin: '50% 100%', transformBox: 'fill-box' }, { transform: 'scaleY(1)', transformOrigin: '50% 100%', transformBox: 'fill-box' }], { duration: 300, delay: 600, easing: ease, fill: 'backwards' });

  const host = btn.closest('dialog') || document.body;
  const r = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const ch = part('.house-chimney')?.getBoundingClientRect();
  const dot = (cls, css) => { const el = document.createElement('span'); el.className = 'house-fx ' + cls; el.setAttribute('aria-hidden', 'true'); Object.assign(el.style, css); host.append(el); return el; };
  const gone = el => a => a.finished.then(() => el.remove(), () => el.remove());
  // Moldura do lote.
  const frame = dot('house-fx-frame', { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderColor: colors[0] });
  gone(frame)(frame.animate([{ transform: 'scale(1)', opacity: .9 }, { transform: 'scale(2.3)', opacity: 0 }], { duration: 760, delay: 240, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' }));
  // Confetes de tijolos: saem da casinha e atravessam toda a altura visível.
  // A camada acompanha o próprio diálogo sem abrir outra janela sobre ele.
  houseConfetti(btn, cx, cy, colors);
  // Fumaça da chaminé.
  if (ch) for (let i = 0; i < 3; i++) {
    const el = dot('house-fx-smoke', { left: `${ch.left + ch.width / 2}px`, top: `${ch.top}px`, background: colors[2 % colors.length] });
    gone(el)(el.animate([
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 },
      { transform: `translate(calc(-50% + ${(4 + i * 2)}px), calc(-50% - 8px)) scale(.9)`, opacity: .55, offset: .3 },
      { transform: `translate(calc(-50% + ${(12 + i * 4)}px), calc(-50% - ${22 + i * 4}px)) scale(1.6)`, opacity: 0 },
    ], { duration: 1000, delay: 800 + i * 200, easing: 'ease-out', fill: 'backwards' }));
  }
}

function houseConfetti(btn, cx, cy, colors) {
  // Uma camada isolada: as trajetórias são calculadas só uma vez e o compositor
  // anima transform/opacity, sem redesenhar um canvas de tela cheia a cada quadro.
  const stage = document.createElement('div');
  stage.className = 'house-confetti-stage';
  stage.setAttribute('aria-hidden', 'true');
  stage.inert = true;
  const host = btn.closest('dialog') || document.body;
  const box = host.getBoundingClientRect();
  const width = host.clientWidth, height = host === document.body ? innerHeight : host.clientHeight;
  if (host !== document.body) {
    cx -= box.left + host.clientLeft;
    cy -= box.top + host.clientTop;
  }
  Object.assign(stage.style, {
    position:host === document.body ? 'fixed' : 'absolute', inset:'0', overflow:'hidden',
    pointerEvents:'none', zIndex:'30', contain:'strict'
  });
  const shadow = stage.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = ' .piece{position:absolute;display:block;pointer-events:none;opacity:0;border-radius:1px;transform-origin:center}';
  shadow.append(style);

  host.append(stage);
  const mobile = reurbMobile();
  const count = mobile ? 48 : 110;
  const fragment = document.createDocumentFragment(), jobs = [];
  for (let i = 0; i < count; i++) {
    const target = rr(width * .035, width * .965);
    const w = rr(4, 9), h = rr(5, 13);
    const delay = rr(.02, .68), life = rr(2.8, 4.4);
    const spread = rr(22, 85), side = target < cx ? -1 : 1;
    const lift = rr(15, 85), wave = rr(7, 24), phase = rr(0, TAU);
    const angle = rr(-Math.PI, Math.PI), spin = rr(-8, 8), flutter = rr(6, 11);
    const el = document.createElement('span');
    el.className = 'piece';
    Object.assign(el.style, {
      left: cx - w / 2 + 'px', top: cy - h / 2 + 'px',
      width: w + 'px', height: h + 'px', background: colors[i % colors.length]
    });
    const frames = [];
    // Amostras de uma trajetória contínua; o navegador interpola entre elas.
    const steps = mobile ? 16 : 24;
    for (let n = 0; n <= steps; n++) {
      const t = n / steps;
      const progress = 1 - (1 - t) ** 2.6;
      const impulse = Math.sin(Math.PI * Math.min(1, t / .22));
      const x = Math.max(4, Math.min(width - 4, cx + (target - cx) * progress
        + side * spread * impulse + Math.sin(t * 13 + phase) * wave * Math.sin(Math.PI * t)));
      const y = cy + (height + 25 - cy) * t ** 1.12 - lift * impulse;
      const flip = .35 + .65 * Math.abs(Math.cos(t * life * flutter + phase));
      frames.push({
        offset: t, opacity: Math.min(1, t * 25),
        transform: `translate3d(${(x-cx).toFixed(2)}px,${(y-cy).toFixed(2)}px,0) rotate(${(angle+spin*t).toFixed(4)}rad) scaleX(${flip.toFixed(3)})`
      });
    }
    fragment.append(el);
    jobs.push({ el, frames, duration: life * 1000, delay: delay * 1000 });
  }
  shadow.append(fragment);
  const animations = jobs.map(({ el, frames, duration, delay }) => {
    const animation=el.animate(frames, { duration, delay, easing: 'linear', fill: 'both' });
    if(mobile) animation.finished.then(()=>el.remove(),()=>el.remove());
    return animation;
  });
  const cleanup = () => { stage.remove(); };
  Promise.allSettled(animations.map(a => a.finished)).then(cleanup);
  // Também libera a camada caso a página interrompa as animações.
  setTimeout(cleanup, 5500);
}

/* ---------- REURB: o portfólio se reconstrói com a identidade do livreto ----------
   Uma reação em cadeia que parte da casinha: cada bloco de texto troca de tipografia (Fraunces e
   Montserrat) com uma breve "transfiguração", e cada forma arredondada vai ficando quadrada, com
   pequenos intervalos conforme a distância até o botão. As cores se misturam ao mesmo tempo, e os
   grafismos do projeto (horizonte de casas, linha de telhados) se constroem por último. */
const REURB_FONTS = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;0,9..144,800;0,9..144,900;1,9..144,600&family=Montserrat:wght@400;500;600;700;800&display=swap';
let reurbFonts;
export function loadReurbFonts() {
  if (!reurbFonts) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = REURB_FONTS; document.head.append(l);
    reurbFonts = new Promise(res => { l.onload = res; l.onerror = res; })
      .then(() => Promise.all(['600 1em Fraunces','700 1em Fraunces','800 1em Fraunces','900 1em Fraunces','italic 600 1em Fraunces','400 1em Montserrat','500 1em Montserrat','600 1em Montserrat','700 1em Montserrat','800 1em Montserrat'].map(f => document.fonts.load(f))))
      .catch(() => {});
  }
  return reurbFonts;
}
const FONT_VARS = ['--font-display', '--font-body', '--font-mono'];
const TEXT_UNITS = 'h1, h2, h3, h4, h5, h6, p, li, dt, dd, figcaption, label, summary, blockquote, button, [role="button"], .btn, .chip, .tag, .badge, .eyebrow, .brand, .main-nav a, .header-cta, .mono, .lead, .card-kicker, .case-head small, .section-index, .giant-outline, .stat-number, .kinetic-list span, a';
const BUTTON_UNITS = 'button, [role="button"], .btn, .chip, .header-cta, .main-nav a, .link-action, .icon-btn, .case-egg, .filter-pill, .to-top, .social a';
const CORNERS = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'];
// Raio usado de fato em cada canto (999px numa pílula de 40px vale 20px; 50% vale meia largura).
const corners = (el, st, r) => CORNERS.map(k => {
  const v = st[k].split(' ')[0], n = parseFloat(v) || 0, lim = Math.min(r.width, r.height) / 2;
  return Math.min(v.endsWith('%') ? n / 100 * Math.min(r.width, r.height) : n, lim);
});
const inView = r => r.width > 0 && r.height > 0 && r.bottom > -40 && r.top < innerHeight + 40 && r.right > -40 && r.left < innerWidth + 40;
// Uma única medição antes e depois da troca, com a expansão no compositor.
// Não interrompe ou reinicia as animações a cada letra ou botão da cascata.
function buttonLayoutMorph(controls, change) {
  const targets = [...new Set(controls)].filter(el =>
    !el.matches('.filter-pill, .nav-indicator') &&
    !controls.some(parent => parent !== el && parent.contains(el)));
  const before = targets.map(el => el.getBoundingClientRect());
  change();
  const after = targets.map(el => el.getBoundingClientRect());
  targets.forEach((el, i) => {
    const from = before[i], to = after[i];
    if (!from.width || !from.height || !to.width || !to.height) return;
    const isButton = el.matches(BUTTON_UNITS);
    const dx = isButton ? from.left + from.width / 2 - to.left - to.width / 2 : from.left - to.left;
    const dy = isButton ? from.top + from.height / 2 - to.top - to.height / 2 : from.top - to.top;
    // Textos mantêm as proporções das letras; só a caixa dos botões é esticada.
    const sx = isButton ? from.width / to.width : 1, sy = isButton ? from.height / to.height : 1;
    if (Math.abs(dx) < .4 && Math.abs(dy) < .4 && Math.abs(sx - 1) < .007 && Math.abs(sy - 1) < .007) return;
    const frame = p => ({
      translate: `${(dx*p).toFixed(2)}px ${(dy*p).toFixed(2)}px`,
      scale: `${(1+(sx-1)*p).toFixed(4)} ${(1+(sy-1)*p).toFixed(4)}`
    });
    el.animate([
      { ...frame(1), offset: 0, easing: 'cubic-bezier(.35,.06,.25,1)' },
      { ...frame(.07), offset: .75, easing: 'ease-out' },
      { ...frame(0), offset: 1 }
    ], { duration: 1650, fill: 'backwards' });
  });
  document.dispatchEvent(new Event('portfolio:button-morph'));
}

// Captura a tipografia no DOM real, sem inserir palavras inline-block nem
// modificar as quebras. Cada unidade mantém a posição inicial até a animação.
const WAVE_FONT_PROPS = ['fontFamily','fontWeight','fontSize','fontStyle','fontStretch',
  'lineHeight','letterSpacing','wordSpacing','textTransform','fontFeatureSettings',
  'fontVariationSettings','fontKerning','direction'];
function waveRect(node, start, end, singleLine = false) {
  const range = document.createRange();
  range.setStart(node, start); range.setEnd(node, end);
  const rects = singleLine ? range.getClientRects() : null;
  if (rects && rects.length !== 1) return null;
  const r = rects ? rects[0] : range.getBoundingClientRect();
  return r.width && r.height ? r : null;
}
function waveStyle(el) {
  const cs = getComputedStyle(el), style = {};
  for (const prop of WAVE_FONT_PROPS) style[prop] = cs[prop];
  style.color = cs.color;
  return style;
}
// O retângulo de um Range pode existir mesmo dentro de um details fechado
// ou atrás da barra fixa do case. A animação só pode copiar tinta visível.
function reurbVisibility(surface) {
  // Cache válido apenas para esta leitura. A troca cria uma nova medição.
  const cache = new WeakMap(), ancestors = new WeakMap();
  const width = innerWidth, height = innerHeight;
  const toolbar = surface?.querySelector('.case-toolbar');
  const toolbarBottom = toolbar?.getBoundingClientRect().bottom || 0;
  function clip(el) {
    if (cache.has(el)) return cache.get(el);
    let r = {left:0,top:0,right:width,bottom:height};
    if (surface && !surface.contains(el)) { cache.set(el,null); return null; }
    if (toolbar && !toolbar.contains(el) && !el.contains(toolbar)) r.top=Math.max(r.top,toolbarBottom);
    for(let p=el;p;p=p.parentElement){
      if(p.hidden || p.hasAttribute('inert') ||
          (p.matches('dialog') && !p.open)) { r=null; break; }
      if(p.matches('details:not([open])') && p!==el){
        const summary=[...p.children].find(c=>c.tagName==='SUMMARY');
        if(!summary?.contains(el)){r=null;break;}
      }
      let bounds=ancestors.get(p);
      if(!bounds){
        const st=getComputedStyle(p);
        const clips=/^(auto|scroll|hidden|clip|overlay)$/;
        const x=p===surface||clips.test(st.overflowX), y=p===surface||clips.test(st.overflowY);
        const hidden=st.display==='none'||st.visibility!=='visible'||st.contentVisibility==='hidden'||Number(st.opacity)===0;
        bounds={hidden,x,y,box:!hidden&&(x||y)?p.getBoundingClientRect():null};
        ancestors.set(p,bounds);
      }
      if(bounds.hidden){r=null;break;}
      const q=bounds.box;
      if(p!==el&&q){
        if(bounds.x){r.left=Math.max(r.left,q.left);r.right=Math.min(r.right,q.right);}
        if(bounds.y){r.top=Math.max(r.top,q.top);r.bottom=Math.min(r.bottom,q.bottom);}
      }
      if(p===surface)break;
    }
    cache.set(el,r);return r;
  }
  return (el,rect,whole=false)=>{
    if(!rect||rect.width<=0||rect.height<=0||rect.right<=0||rect.bottom<=0||rect.left>=width||rect.top>=height)return false;
    const r=clip(el);
    if(!r||r.right<=r.left||r.bottom<=r.top)return false;
    return whole
      ? rect.left>=r.left-.5 && rect.right<=r.right+.5 && rect.top>=r.top-.5 && rect.bottom<=r.bottom+.5
      : rect.right>r.left && rect.left<r.right && rect.bottom>r.top && rect.top<r.bottom;
  };
}
function collectTypography(texts, surface, visible) {
  const owners = new Set(texts.map(([el]) => el));
  const result = [], seen = new Set();
  const mobile = reurbMobile();
  let letters = mobile ? 72 : 420, words = mobile ? 100 : 260;
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('pt', {granularity:'grapheme'}) : null;
  const priority = el => el.matches('h1,h2,h3,h4,h5,h6') ? 2 : el.matches(BUTTON_UNITS) ? 1 : 0;
  for (const [el,t] of [...texts].sort((a,b)=>priority(b[0])-priority(a[0]))) {
    if (surface && !surface.contains(el)) continue;
    // Links com legenda auxiliar (ex.: Behance) mantêm o texto no próprio botão.
    // A expansão FLIP continua, mas nenhuma cópia solta pode ultrapassar sua borda.
    if (el.closest('.case-links') && (el.matches(BUTTON_UNITS) || el.closest(BUTTON_UNITS))) continue;
    const fine = !!priority(el);
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode, parent = node.parentElement;
      if (seen.has(node) || !node.textContent.trim() ||
          parent.closest('svg,canvas,script,style,[aria-hidden="true"],.shine,.giant-outline,.section-index')) continue;
      let owner = parent;
      while (owner && !owners.has(owner)) owner = owner.parentElement;
      if (owner !== el) continue;
      const raw = node.textContent;
      if (!visible(parent,waveRect(node,0,raw.length),true)) continue;
      const cs = getComputedStyle(parent);
      if (cs.visibility !== 'visible' || Number(cs.opacity) === 0 || cs.color === 'transparent' || cs.color === 'rgba(0, 0, 0, 0)') continue;
      const chunks = [...raw.matchAll(/\S+/gu)];
      const count = chunks.reduce((n,m)=>n+Array.from(m[0]).length,0);
      const useLetters = fine && count <= letters && (!mobile || count <= 18);
      if (!useLetters && !mobile && chunks.length > words) continue;
      const oldStyle = waveStyle(parent), units = [];
      for (const m of chunks) {
        const parts = useLetters
          ? (segmenter ? [...segmenter.segment(m[0])].map(x=>x.segment) : Array.from(m[0]))
          : [m[0]];
        let start = m.index;
        for (const value of parts) {
          const end = start + value.length, rect = waveRect(node,start,end,true);
          if (visible(parent,rect,true)) units.push({value,start,end,from:rect});
          start = end;
        }
      }
      if (!units.length || units.map(u=>u.value).join('') !== raw.replace(/\s+/gu,'')) continue;
      if (mobile && !useLetters && !fine) {
        // Agrupa até quatro palavras da mesma linha. Conserva o texto e a
        // cascata, mas reduz cópias, animações e camadas gráficas no telefone.
        const grouped=[];
        for(const u of units){
          const prev=grouped[grouped.length-1];
          if(prev && prev.count<4 && Math.abs(prev.from.top-u.from.top)<1 &&
             u.start>=prev.end && u.from.left>=prev.from.left){
            const rect=waveRect(node,prev.start,u.end,true);
            if(visible(parent,rect,true)){
              prev.end=u.end;prev.value=raw.slice(prev.start,u.end);prev.from=rect;prev.count++;
              continue;
            }
          }
          grouped.push({...u,count:1});
        }
        units.splice(0,units.length,...grouped);
      }
      if (!useLetters && units.length > words) continue;
      if (useLetters) letters -= count; else words -= units.length;
      seen.add(node);
      result.push({node,parent,oldStyle,units,t,owner:el});
    }
  }
  // Se um elemento contém nós que não couberam no orçamento, não esconda
  // parcialmente o texto desse elemento.
  return result.filter(group => [...group.parent.childNodes].every(n =>
    n.nodeType !== 3 || !n.textContent.trim() || seen.has(n)));
}
function captureTypographyDestination(groups, surface) {
  const visible = reurbVisibility(surface);
  for (const g of groups) {
    g.newStyle = waveStyle(g.parent);
    for (const unit of g.units) {
      const rect=waveRect(g.node,unit.start,unit.end,true);
      unit.to=visible(g.parent,rect,true)?rect:null;
    }
  }
}
function playTypography(groups, surface) {
  groups = groups.filter(g => g.node.isConnected && g.units.every(u => u.to));
  if (!groups.length) return {end:0,cleanup:()=>{}};
  const stage = document.createElement('div');
  stage.className = 'rb-type-stage';
  stage.setAttribute('aria-hidden','true');
  stage.inert = true;
  // Os Range são medidos na janela. Posicione as cópias na caixa do
  // diálogo, já na camada superior, sem popover ou máscara de tela cheia.
  const box = surface?.getBoundingClientRect();
  const originX = surface ? box.left + surface.clientLeft : 0;
  const originY = surface ? box.top + surface.clientTop : 0;
  Object.assign(stage.style,{
    position:surface ? 'absolute' : 'fixed', inset:'0', overflow:'hidden',
    pointerEvents:'none', zIndex:'25', contain:'strict'
  });
  const shadow = stage.attachShadow({mode:'open'});
  const css = document.createElement('style');
  css.textContent = '.glyph{position:absolute;display:block;white-space:pre;pointer-events:none;box-sizing:content-box;transform-origin:center;line-height:normal}';
  shadow.append(css);
  (surface || document.body).append(stage);
  const fragment = document.createDocumentFragment(), jobs = [], colorTracks = new Map(), graphicTracks = new Map();
  const mobile = reurbMobile();
  // Cada cópia permanece na sua posição medida: a antiga na linha antiga,
  // a nova na linha nova. Nunca se interpolam palavras entre linhas distintas.
  for (const g of groups) {
    // Ambas as fontes usam a mesma tinta viva do elemento original.
    // Uma única camada de cor por elemento evita atualizar cada letra isoladamente.
    let track = colorTracks.get(g.parent);
    if (!track) {
      const layer = document.createElement('span');
      layer.style.display = 'contents';
      layer.style.color = g.oldStyle.color;
      track = {layer, color:g.oldStyle.color};
      colorTracks.set(g.parent,track);
      fragment.append(layer);
    }
    for (let i=0;i<g.units.length;i++) {
      const u=g.units[i];
      const make=(style,r,old)=>{
        const glyph=document.createElement('span'); glyph.className='glyph';
        glyph.textContent=u.value; Object.assign(glyph.style,style,{
          left:r.left+'px',top:r.top+'px',opacity:old?'1':'0'
        });
        glyph.style.color = 'inherit';
        track.layer.append(glyph);
        return glyph;
      };
      const old=make(g.oldStyle,u.from,true),next=make(g.newStyle,u.to,false);
      const at=90+g.t*240+i*Math.min(20,420/Math.max(1,g.units.length-1));
      jobs.push({g,u,old,next,at,outEnd:at+320});
    }
  }
  shadow.append(fragment);
  // Corrige a linha de base a partir do Range, não da caixa CSS do glifo.
  const offsets=jobs.map(({old,next})=>[old,next].map(el=>{
    const r=document.createRange();r.selectNodeContents(el);
    const text=r.getBoundingClientRect(),box=el.getBoundingClientRect();
    return {x:box.left-text.left,y:box.top-text.top};
  }));
  const intersects=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 &&
    Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2;
  // Caso um novo texto ocupe o lugar de outro antigo (reflow, botões,
  // legendas), aguarda a saída daquela tinta. Não surgem palavras duplas.
  let end=0;
  for(let k=0;k<jobs.length;k++){
    const {g,u,old,next,at,outEnd}=jobs[k];
    const graphicLabel=g.parent.closest('.eyebrow, .case-block h3, .refs-title, .refs-head');
    if(graphicLabel && (!graphicLabel.matches('.eyebrow') || graphicLabel.querySelector('.eyebrow-line'))){
      let entries=graphicTracks.get(g);
      if(!entries){entries=[];graphicTracks.set(g,entries);}
      entries.push({u,old,next});
    }
    [old,next].forEach((el,j)=>{
      const r=j===0?u.from:u.to;
      el.style.left=(r.left-originX+offsets[k][j].x)+'px';
      el.style.top=(r.top-originY+offsets[k][j].y)+'px';
    });
    let incoming=outEnd+20;
    for(const other of jobs) if(intersects(other.u.from,u.to)) incoming=Math.max(incoming,other.outEnd+20);
    old.animate([{opacity:1,transform:'scaleY(1)'},{opacity:0,transform:'scaleY(.88)'}],
      {duration:320,delay:at,easing:'ease-in-out',fill:'both'});
    next.animate([{opacity:0,transform:'scaleY(.88)'},{opacity:1,transform:'scaleY(1)'}],
      {duration:480,delay:incoming,easing:'cubic-bezier(.25,.65,.3,1)',fill:'both'});
    end=Math.max(end,incoming+480);
  }

  // Oculta somente os nós de texto capturados. display:contents conserva
  // espaços, quebras, links, ícones e a caixa original do elemento.
  const hidden=[];
  for(const g of groups){
    if(!g.node.isConnected)continue;
    const marker=document.createElement('span');
    marker.className='rb-type-ink';
    marker.style.setProperty('display','contents','important');
    marker.style.setProperty('-webkit-text-fill-color','transparent','important');
    marker.style.setProperty('text-shadow','none','important');
    g.node.before(marker); marker.append(g.node);
    hidden.push({marker,node:g.node});
  }
  // Os rótulos ao lado do grafismo mantêm sua largura em fluxo normal. A cópia
  // tipográfica acompanha o deslocamento real da linha durante toda a transição.
  // Mede somente esses rótulos, não todos os textos do case.
  const graphicMotion=[];
  for(const [g,entries] of graphicTracks){
    const first=entries[0].u;
    const initial=waveRect(g.node,first.start,first.end,true);
    if(initial)graphicMotion.push({g,entries,initial,x:null,y:null});
  }
  let done=false,timer,colorFrame=0,lastInk=-Infinity;
  function syncInk() {
    // Lê a cor efetivamente interpolada pelo CSS, não a cor congelada no
    // instante da troca de classe. A última imagem coincide com o texto real.
    const colors = [...colorTracks].map(([el,track])=>[track,getComputedStyle(el).color]);
    const positions=graphicMotion.map(m=>{
      const u=m.entries[0].u;
      const r=waveRect(m.g.node,u.start,u.end,true);
      return r?{m,x:r.left-m.initial.left,y:r.top-m.initial.top,nx:r.left-u.to.left,ny:r.top-u.to.top}:null;
    });
    for (const [track,color] of colors) {
      if (color !== track.color) {
        track.layer.style.color=color;
        track.color=color;
      }
    }
    for(const pos of positions){
      if(!pos)continue;
      const {m,x,y,nx,ny}=pos;
      const key=[x,y,nx,ny].map(v=>v.toFixed(2)).join(',');
      if(key===m.key)continue;
      m.key=key;
      for(const {old,next} of m.entries){
        old.style.translate=`${x}px ${y}px`;
        next.style.translate=`${nx}px ${ny}px`;
      }
    }
  }
  function followInk(now=performance.now()) {
    if(done)return;
    // O compositor continua animando a 60 Hz; somente as leituras de
    // estilo/posição são limitadas a aproximadamente 30 Hz no celular.
    if(!mobile || now-lastInk>=30){syncInk();lastInk=now;}
    colorFrame=requestAnimationFrame(followInk);
  }
  const cleanup=()=>{
    if(done)return;done=true;
    clearTimeout(timer);
    cancelAnimationFrame(colorFrame);
    document.removeEventListener('scroll',cleanup,true);
    surface?.removeEventListener('toggle',onDetailsToggle,true);
    window.removeEventListener('resize',cleanup);
    surface?.removeEventListener('close',cleanup);
    for(const {marker,node} of hidden) if(marker.parentNode) marker.replaceWith(node);
    stage.remove();
  };
  const onDetailsToggle=event=>{if(event.target.matches?.('details'))cleanup();};
  surface?.addEventListener('toggle',onDetailsToggle,true);
  document.addEventListener('scroll',cleanup,true);
  window.addEventListener('resize',cleanup,{once:true});
  surface?.addEventListener('close',cleanup,{once:true});
  // Aguarda também o assentamento das caixas antes de devolver a tinta real.
  end=Math.max(end,1650,graphicMotion.length?2100:0);
  followInk();
  timer=setTimeout(cleanup,end+35);
  return {end,cleanup};
}
// Mova a faixa inteira para preservar o recorte e o encaixe horizontal das fotos.
const PRESS_MEDIA = '.case-gallery, .case-single, .case-video video';
function visibleMedia(surface) {
  const shell = surface.querySelector('.case-shell');
  const start = surface.querySelector('.case-toolbar').getBoundingClientRect().bottom;
  const end = shell.getBoundingClientRect().bottom;
  for (const el of surface.querySelectorAll(PRESS_MEDIA)) {
    const {top, bottom} = el.getBoundingClientRect();
    if (bottom > start && top < end) return {shell, el, top};
  }
}

function restoreMediaPosition({shell, el, top}) {
  if (!el.isConnected) return;
  const body = el.closest('.case-body');
  body.style.removeProperty('margin-bottom');
  const target = Math.round(shell.scrollTop + el.getBoundingClientRect().top - top);
  // No fim do case, o espaço menor entre a galeria e os créditos pode
  // limitar a rolagem. Compense só a diferença de acabamento do rodapé.
  const extra = Math.ceil(target - (shell.scrollHeight - shell.clientHeight));
  if (extra > 0 && extra <= 40) body.style.marginBottom = extra + 'px';
  shell.scrollTop = target;
}

// Ao entrar e sair do jornal, o cabeçalho e os parágrafos mudam de
// alinhamento e de linha. Anime os blocos reais, inclusive quando uma palavra
// fica em duas linhas e não há uma posição final única para cada fragmento.
function pressWave(surface, entering) {
  const items = surface.querySelectorAll(
    '.case-toolbar-label, .case-head > :not(.press-masthead), .case-block > *, .case-aside > :not(.case-block), figcaption, .refs-head, ' + PRESS_MEDIA
  );
  // Na entrada, a vinheta já tem a própria animação de impressão.
  const masthead = surface.querySelector('.press-masthead');
  const rows = [...items, ...(!entering && masthead ? [masthead] : [])]
    .map(el => ({el, box:el.getBoundingClientRect()}))
    .filter(({box}) => inView(box))
    .sort((a,b) => a.box.top - b.box.top);
  return rows.map(({el}, i) => {
    const masthead = el.matches('.press-masthead');
    const rest = {opacity:1, transform:'translateY(0)'};
    const away = {opacity:0, transform:'translateY(-10px)'};
    const arrive = {opacity:0, transform:'translateY(14px)'};
    return el.animate(entering ? [arrive,rest] : [rest,away], {
      duration:entering ? 760 : masthead ? 420 : 310,
      delay:Math.min(i,8) * (entering ? 65 : 24),
      easing:entering ? 'cubic-bezier(.19,.8,.25,1)' : 'ease-in-out',
      fill:entering ? 'backwards' : 'forwards'
    });
  });
}

async function transfigure(btn, apply, fonts, press) {
  const root = document.documentElement;
  // A troca espera as fontes do tema (já pedidas ao abrir o case), no máximo por um instante.
  await Promise.race([fonts, new Promise(r => setTimeout(r, 900))]);

  // Deixa a casinha e os confetes chegarem à tela antes da medição do texto.
  if (reurbMobile() && !document.hidden) {
    await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
  }
  const b = btn.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
  const far = Math.hypot(Math.max(bx, innerWidth - bx), Math.max(by, innerHeight - by));
  const SPREAD = 1.5; // segundos entre o primeiro e o último elemento da cadeia
  const at = r => .06 + Math.hypot(r.left + r.width / 2 - bx, r.top + r.height / 2 - by) / far * SPREAD + rr(0, .12);

  // Só o que está na tela entra na cadeia; o resto já fica pronto (ninguém vê a troca).
  const surface=btn.closest('dialog[open]');
  const journal = press && surface;
  const exit = journal ? pressWave(surface, false) : [];
  if (exit.length) {
    await Promise.allSettled(exit.map(a => a.finished));
    // Cancela e troca no mesmo quadro, sem expor a fonte intermediária.
    exit.forEach(a => a.cancel());
  }
  // Meça após cancelar a subida de saída e antes de trocar as fontes.
  const anchor = journal && surface.open && visibleMedia(surface);
  const visible=reurbVisibility(surface);
  const all = [...(surface || document.body).querySelectorAll('*')].filter(el => !el.closest('svg, canvas, .paint-stage, .ant-stage, .house-confetti-stage, [hidden]'));
  const mobile=reurbMobile();
  const shapes = [], texts = [], controls = [];
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (!visible(el,r)) continue;
    const st = getComputedStyle(el);
    if (st.visibility === 'hidden' || st.display === 'contents') continue;
    // A moldura e o filtro mudam com a foto oculta. Não anime os cantos de novo.
    if (journal && el.closest(PRESS_MEDIA)) continue;
    const control = el.matches(BUTTON_UNITS);
    if (control) controls.push(el);
    const time = control ? .06 + Math.hypot(r.left + r.width / 2 - bx, r.top + r.height / 2 - by) / far * SPREAD : at(r);
    if ((!mobile || control || r.width*r.height>=400) && (st.borderTopLeftRadius !== '0px' || st.borderBottomRightRadius !== '0px' || el.matches('.card, .project-card, .section-alt') || control)) shapes.push([el, time, corners(el, st, r)]);
    if (el.matches(TEXT_UNITS) && (!el.parentElement.closest(TEXT_UNITS) || control || el.matches('h1,h2,h3,h4,h5,h6,p,blockquote,figcaption,dt,dd'))) texts.push([el, time, st.fontFamily]);
  }
  const typography=journal ? [] : collectTypography(texts,surface,visible);
  for (const [el, t] of shapes) el.style.setProperty('--md', `${t.toFixed(2)}s`);
  for (const [el, t] of texts) if (!el.style.getPropertyValue('--md')) el.style.setProperty('--md', `${t.toFixed(2)}s`);
  root.classList.add('rb-morph');
  // Com o jornal, o conteúdo muda de altura. Cada bloco reaparece no
  // próprio fluxo e só os controles fixos da barra precisam de deslocamento.
  const targets = journal ? controls.filter(el => el.closest('.case-toolbar'))
    : [...controls, ...texts.map(([el]) => el)];
  buttonLayoutMorph(targets, () => {
    apply();
    if (anchor) restoreMediaPosition(anchor);
    // Mede a geometria final no DOM nativo antes de iniciar os deslocamentos.
    captureTypographyDestination(typography,surface);
  });
  if (journal && surface.open) pressWave(surface, true);
  const wave=playTypography(typography,surface);
  const waveEnd=wave.end;

  // Cada canto vai do raio que tinha ao novo, na vez de cada forma (pílulas e círculos viram quadrados
  // aos poucos, e não de uma vez no fim). Os raios são medidos em pixels reais para a curva ser visível.
  // Não intercalar leituras de layout com a criação das animações.
  const radii = shapes.map(([el]) => corners(el, getComputedStyle(el), el.getBoundingClientRect()));
  for (const [index, [el, t, from]] of shapes.entries()) {
    const to = radii[index];
    if (from.every((v, i) => Math.abs(v - to[i]) < .5)) continue;
    const kf = c => Object.fromEntries(CORNERS.map((k, i) => [k, `${c[i].toFixed(1)}px`]));
    const control = el.matches(BUTTON_UNITS);
    el.animate([kf(from), kf(to)], { duration: control ? 1250 : 950, delay: t * 1000, easing: control ? 'cubic-bezier(.32,.06,.28,1)' : 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
  }

  const end = Math.max((.06 + SPREAD + .12) * 1000 + 1300, waveEnd + 100);
  await new Promise(r => setTimeout(r, end));
  wave.cleanup();
  root.classList.remove('rb-morph');
  for (const [el] of [...shapes, ...texts]) el.style.removeProperty('--md');
}

// Camada de tinta: uma tela por cima de tudo (popover no topo, acima do case aberto).
function paintStrokes(btn, inks) {
  const cv = document.createElement('canvas');
  cv.className = 'paint-stage'; cv.setAttribute('aria-hidden', 'true');
  const host = btn.closest('dialog') || document.body;
  const local = host !== document.body;
  const box = host.getBoundingClientRect();
  const W = local ? host.clientWidth : innerWidth, H = local ? host.clientHeight : innerHeight;
  const dpr = Math.min(reurbMobile() ? 1.25 : 2, devicePixelRatio || 1);
  if (local) Object.assign(cv.style,{position:'absolute',width:'100%',height:'100%'});
  host.append(cv);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const g = cv.getContext('2d'); g.scale(dpr, dpr); g.lineCap = 'round'; g.lineJoin = 'round';

  // Pinceladas largas que saem do pincel e varrem a tela em faixas, cada uma numa cor.
  const b = btn.getBoundingClientRect(), bx = b.left + b.width / 2 - (local ? box.left + host.clientLeft : 0),
    by = b.top + b.height / 2 - (local ? box.top + host.clientTop : 0);
  const n = W < 700 ? 5 : 7, band = H / n, width = band * 1.75;
  const order = [...Array(n).keys()].sort((i, j) => Math.abs(i * band - by) - Math.abs(j * band - by)); // perto do pincel primeiro
  const strokes = order.map((i, k) => {
    const yc = (i + .5) * band + rr(-.18, .18) * band;
    const p0 = k === 0 ? [bx, by] : [W + width * .3, yc + rr(-.6, .6) * band];
    const p3 = [-width * .6, yc + rr(-.9, .9) * band];
    const bend = rr(-1.1, 1.1) * band;
    const p1 = [W * rr(.62, .8), (p0[1] * 2 + yc) / 3 + bend], p2 = [W * rr(.2, .38), (p3[1] * 2 + yc) / 3 - bend];
    // Cada cerda tem seu próprio avanço: as do meio vão à frente e as das bordas ficam para trás,
    // com fios soltos adiantados ou atrasados. Assim a ponta e a cauda ficam arredondadas e irregulares.
    const bristles = Array.from({ length: 30 }, () => {
      const off = rr(-.5, .5), edge = off * off * 4; // 0 no centro, 1 na borda
      const stray = Math.random() < .18;
      return { off, lw: rr(.03, .1) * width * (1 - edge * .35), a: rr(.16, .5) * (1 - edge * .3), j: rr(0, TAU),
        late: edge * .09 + rr(0, stray ? .14 : .05), lead: -edge * .11 + (stray ? rr(-.12, .06) : rr(-.035, .02)) };
    });
    return { p: [p0, p1, p2, p3], ink: inks[k % inks.length], start: k * 110 + rr(0, 60), dur: rr(950, 1250), t: 0, bristles, w: width * rr(.85, 1.1) };
  });
  const at = (p, t) => { const u = 1 - t; return [0, 1].map(c => u * u * u * p[0][c] + 3 * u * u * t * p[1][c] + 3 * u * t * t * p[2][c] + t * t * t * p[3][c]); };
  const pos = (s, t, br) => {
    const a = at(s.p, t), c = at(s.p, Math.min(1, t + .01)), dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1;
    // A pincelada afina nas pontas (pressão do pincel) e as cerdas ondulam um pouco.
    const press = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** .35;
    const o = br.off * s.w * press + Math.sin(t * 9 + br.j) * s.w * .02;
    return [a[0] - dy / l * o, a[1] + dx / l * o];
  };
  const t0 = performance.now(), drops = [];
  const tick = now => {
    let live = false;
    g.clearRect(0, 0, W, H);
    for (const s of strokes) {
      const u = Math.min(1, Math.max(0, (now - t0 - s.start) / s.dur));
      if (u < 1) live = true;
      const t1 = 1 - (1 - u) ** 2.2; // arranca rápido e assenta devagar, como a mão
      if (t1 <= 0) continue;
      g.strokeStyle = s.ink;
      for (const br of s.bristles) {
        // A diferença entre as cerdas some no fim, para todas terminarem fora da tela.
        const tb = Math.min(1, t1 + br.lead * (1 - t1 ** 6));
        if (tb <= br.late) continue;
        // Corpo da cerda e, na frente, uma ponta mais fina e mais clara (o pincel perdendo tinta).
        const tip = Math.min(tb - br.late, .045), seg = (a, b, lw, al) => {
          if (b <= a) return;
          g.globalAlpha = al; g.lineWidth = lw; g.beginPath();
          for (let k = 0, steps = Math.max(2, Math.ceil((b - a) * 90)); k <= steps; k++) { const q = pos(s, a + (b - a) * k / steps, br); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
          g.stroke();
        };
        seg(br.late, tb - tip, br.lw, br.a);
        seg(tb - tip, tb, br.lw * .5, br.a * .7);
      }
      // Respingos que ficam pelo caminho.
      if (u < 1 && Math.random() < .35) { const q = at(s.p, t1); drops.push([q[0] + rr(-.75, .75) * s.w, q[1] + rr(-.75, .75) * s.w, rr(1.5, 4.5), rr(.25, .5), s.ink]); }
    }
    for (const d of drops) { g.globalAlpha = d[3]; g.fillStyle = d[4]; g.beginPath(); g.arc(d[0], d[1], d[2], 0, TAU); g.fill(); }
    if (live) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // A tinta "seca" e some enquanto as cores do site terminam de assentar.
  setTimeout(() => cv.classList.add('is-drying'), 1250);
  setTimeout(() => { cv.remove(); }, 1250 + 1500);
}
// Casinha do REURB: telhado, paredes e porta em traço fino, como a "moldura em forma de casa" do livreto.
const HOUSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path class="house-roof" d="M3.5 11.2 12 4.2l8.5 7"/><path class="house-walls" d="M5.8 9.6V19.8h12.4V9.6"/><path class="house-door" d="M10.3 19.8v-4.6h3.4v4.6"/><path class="house-chimney" d="M15.8 7.2V4.9h1.9v3.9"/></svg>';
export const eggButton = egg => (egg === 'reurb' && loadReurbFonts(), egg === 'reurb')
  ? `<button class="case-egg case-egg-house" type="button" data-egg="reurb" aria-pressed="${reurbActive()}" aria-label="${houseLabel(reurbActive())}" title="${houseLabel(reurbActive())}">${HOUSE_ICON}</button>`
  : egg === 'minas-palette'
  ? `<button class="case-egg case-egg-brush" type="button" data-egg="minas-palette" aria-pressed="${minasActive()}" aria-label="${brushLabel(minasActive())}" title="${brushLabel(minasActive())}">${BRUSH_ICON}</button>`
  : egg === 'formigas'
  ? `<button class="case-egg case-egg-ant" type="button" data-egg="formigas" aria-label="Chamar as formigas" title="Chamar as formigas">${ANT_ICON}</button>`
  : egg === 'qr-arcade'
    ? (prepareQRArcade(), `<button class="case-egg case-egg-ship" type="button" data-egg="qr-arcade" aria-pressed="false" aria-label="Jogar Pixel Invasion" title="Jogar Pixel Invasion">${shipIcon}</button>`)
  : egg === 'apito'
    ? (loadPressFonts(), `<button class="case-egg case-egg-helm" type="button" data-egg="apito" aria-pressed="${pressActive()}" aria-label="${pressLabel(pressActive())}" title="${pressLabel(pressActive())}">${HELM_ICON}</button>`)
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
  btn.classList.add('is-active'); walkAnt(btn, true);
  // Conclui a entrada do case antes de medir as posições; sem saltos durante o transporte.
  for (const el of [dlg, ...body.children]) for (const a of el.getAnimations?.() || []) {
    if (a.animationName === 'case-in' || a.animationName === 'rise-in') { try { a.finish(); } catch {} }
  }

  // Todo o conteúdo do case vai embora, no tamanho original, inclusive o que está abaixo da tela.
  const els = [...body.querySelectorAll('.case-head .card-kicker, h2, .lead, .case-meta, .case-block h3, .case-block p, .case-block li, .case-aside li, .case-gallery-wrap > .case-block, .case-gallery figure, .case-single, .case-video, .case-palette h3, .case-palette li, .case-links .btn, .case-refs')]
    .filter(el => { const r = el.getBoundingClientRect(); return r.width > 8 && r.height > 8; })
    .filter((el, _, all) => !all.some(o => o !== el && o.contains(el)))
    .filter(el => {
      const gallery = el.closest('.case-gallery');
      if (!gallery) return true;
      const a = el.getBoundingClientRect(), b = gallery.getBoundingClientRect();
      // Não transportar cartões que estão fora da janela horizontal do carrossel.
      return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1;
    });
  if (!els.length) { btn.classList.remove('is-active'); walkAnt(btn, btn.matches(':hover')); return; }

  if (reducedMotion()) {
    // Sem movimento: os pedaços só somem e voltam.
    const saved = els.map(el => ({ el, style: el.getAttribute('style') }));
    const finish = () => {
      clearTimeout(showTimer); clearTimeout(endTimer);
      for (const { el, style } of saved) { if (style === null) el.removeAttribute('style'); else el.setAttribute('style', style); }
      btn.classList.remove('is-active'); walkAnt(btn, btn.matches(':hover')); if (colony?.finish === finish) colony = null;
      dlg.removeEventListener('close', finish);
    };
    els.forEach(el => { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; });
    const showTimer = setTimeout(() => els.forEach(el => { el.style.opacity = ''; }), 1400);
    const endTimer = setTimeout(() => { finish(); sfx.whistleClose(); }, 1900);
    colony = { finish, fadeOut: finish };
    dlg.addEventListener('close', finish, { once: true });
    return;
  }

  // Palco: uma tela de desenho sobre a área do case, dentro da janela (camada superior da página).
  const view = shell.getBoundingClientRect();
  const dr = dlg.getBoundingClientRect();
  const W = view.width, H = view.height;
  const layer = document.createElement('div');
  layer.className = 'ant-carry-layer';
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, { position: 'absolute', left: `${view.left - dr.left - dlg.clientLeft}px`, top: `${view.top - dr.top - dlg.clientTop}px`, width: `${W}px`, height: `${H}px`, overflow: 'hidden', pointerEvents: 'none', zIndex: '14' });
  // A barra fixa do case fica acima do palco. Nenhum recorte do carrossel afeta as peças.
  const toolbar = shell.querySelector('.case-toolbar');
  layer.style.clipPath = `inset(${toolbar?.getBoundingClientRect().height || 0}px 0 0 0)`;
  dlg.appendChild(layer);
  const cv = document.createElement('canvas');
  cv.className = 'ant-stage'; cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%' });
  layer.appendChild(cv);
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const g = cv.getContext('2d');
  if (!g) { layer.remove(); btn.classList.remove('is-active'); walkAnt(btn, btn.matches(':hover')); return; }
  // Mantém o scroll horizontal estável enquanto as imagens estão sendo levadas.
  const galleries = [...new Set(els.map(el => el.closest('.case-gallery')).filter(Boolean))].map(el => {
    const saved = { el, style: el.getAttribute('style'), left: el.scrollLeft };
    Object.assign(el.style, { overflowX: 'hidden', scrollSnapType: 'none', scrollBehavior: 'auto', pointerEvents: 'none' });
    el.scrollLeft = saved.left;
    return saved;
  });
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
    const gallery = el.closest('.case-gallery');
    const box = gallery && el.querySelector('.img-button');
    const img = box?.querySelector('img');
    const r = (box || el).getBoundingClientRect();
    const cx = r.left - view.left + r.width / 2, cy = r.top - view.top + r.height / 2;
    let carry = null;
    if (gallery && box && img) {
      // A imagem inteira é desenhada no MESMO canvas que a sua formiga.
      // Nenhum elemento DOM transformado concorre com o compositor do carrossel.
      const br = gallery.getBoundingClientRect(), bs = getComputedStyle(box), is = getComputedStyle(img);
      const image = new Image();
      image.src = img.currentSrc || img.src;
      carry = {
        image, original: img, box, radius: Math.min(r.width / 2, r.height / 2, parseFloat(bs.borderRadius) || 0),
        fit: is.objectFit, position: is.objectPosition, background: bs.backgroundColor,
        clipL: Math.max(0, br.left - r.left), clipR: Math.max(0, r.right - br.right), visibility: el.style.visibility
      };
    }
    // Sempre em frente, sem meia-volta: entra pela lateral mais próxima e sai pela oposta,
    // cada uma numa inclinação diferente (sobe ou desce um pouco no caminho).
    const side = cx < W / 2 ? -1 : 1, face = -side; // face: 1 = andando para a direita
    const clear = pad + r.width / 2 + 16; // a peça inteira precisa sair
    const y0 = cy + r.height / 2;
    const spread = Math.min(H * .32, 60 + Math.abs(cx - W / 2) * .5);
    const from = edgePoint(side < 0 ? -pad : W + pad, y0, spread);
    const p = {
      el, carry, savedStyle: el.getAttribute('style'), cx, cy, w: r.width, h: r.height, side, face, clear,
      phase: 'in', delay: rr(0, 1), wait: 0, lift: 0, rot: 0, spread,
    };
    p.target = gripFrom(p, from);
    const a0 = Math.atan2(p.target.y - from.y, p.target.x - from.x);
    p.exit = onward(p.target.x, p.target.y, a0, face > 0 ? W + clear : -clear);
    p.lead = newAnt(from.x, from.y, a0 + rr(-.35, .35)); // começa um pouco torta e corrige em curva
    return p;
  });
  pieces.forEach(({ el, carry }) => { if (!carry) { el.style.animation = 'none'; el.style.transition = 'none'; el.style.willChange = 'transform'; el.style.transformOrigin = '50% 100%'; } });

  // Geometria da peça erguida: gira e se desloca em torno da borda de baixo (onde a formiga segura).
  const head = a => ({ x: a.x + Math.cos(a.hd) * 5.5 * a.s, y: a.y + Math.sin(a.hd) * 5.5 * a.s });
  const pose = p => {
    const hp = head(p.lead), bottom = p.cy + p.h / 2;
    return { dx: (hp.x - p.cx) * p.lift, dy: (hp.y - 2.5 * p.lead.s - bottom) * p.lift, rot: p.rot * p.lift, ox: p.cx, oy: bottom };
  };
  const bitmap = p => {
    const a = p.carry.image, b = p.carry.original;
    return a.complete && a.naturalWidth > 0 ? a : b.complete && b.naturalWidth > 0 ? b : null;
  };
  const placePiece = p => {
    if (p.carry) {
      // Enquanto o cartão está sendo transportado, sua posição original fica reservada.
      // Não há clone DOM: apenas uma imagem opaca é pintada por quadro.
      p.el.style.visibility = p.lift > 0 && (bitmap(p) || p.phase === 'away') ? 'hidden' : p.carry.visibility;
      return;
    }
    if (p.lift <= 0) { p.el.style.transform = ''; return; }
    const q = pose(p);
    p.el.style.transform = `translate(${q.dx}px, ${q.dy}px) rotate(${q.rot}rad)`;
  };
  const drawCarry = p => {
    const im = bitmap(p);
    if (!im || p.lift <= 0 || p.phase === 'away' || p.phase === 'gone' || (p.phase === 'back' && p.delay > 0)) return;
    const { w, h, carry } = p, q = pose(p), x = -w / 2, y = -h;
    const edge = 1 - p.lift;
    g.save();
    g.translate(p.cx + q.dx, p.cy + h / 2 + q.dy);
    g.rotate(q.rot);
    // O único recorte extra é o encaixe original na fileira, durante a coleta e a entrega.
    // Em trânsito, cada cartão é um retângulo completo e se sobrepõe aos demais.
    if (edge > .001 && (carry.clipL || carry.clipR)) {
      g.beginPath(); g.rect(x + carry.clipL * edge, y, Math.max(0, w - (carry.clipL + carry.clipR) * edge), h); g.clip();
    }
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, carry.radius);
    else g.rect(x, y, w, h);
    g.clip();
    // Preenchimento opaco: uma foto nunca revela outra foto por transparência.
    g.fillStyle = carry.background && carry.background !== 'rgba(0, 0, 0, 0)' ? carry.background : getComputedStyle(shell).backgroundColor;
    g.fillRect(x, y, w, h);
    const iw = im.naturalWidth, ih = im.naturalHeight;
    const scale = carry.fit === 'contain' ? Math.min(w / iw, h / ih) : Math.max(w / iw, h / ih);
    const dw = carry.fit === 'fill' ? w : iw * scale, dh = carry.fit === 'fill' ? h : ih * scale;
    const pos = carry.position.split(/\s+/);
    const fraction = (v, fallback) => v?.endsWith('%') ? (parseFloat(v) / 100) : v === 'left' || v === 'top' ? 0 : v === 'right' || v === 'bottom' ? 1 : fallback;
    const ox = (w - dw) * fraction(pos[0], .5), oy = (h - dh) * fraction(pos[1], .5);
    g.drawImage(im, x + ox, y + oy, dw, dh);
    g.restore();
  };
  // Caminhada orgânica: curva suave até o alvo, acelera e freia.
  const walk = (a, tx, ty, dt, t) => {
    const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
    if (d < 10) { a.x = tx; a.y = ty; a.v = 0; return 0; }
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
      if (p.delay > 0) { p.delay -= dt; if (p.carry) placePiece(p); continue; }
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
    // Ordem estável: primeiro as formigas dos textos, depois cada par imagem+formiga.
    // Quando os cartões se cruzam, o par seguinte fica naturalmente por cima do anterior,
    // tanto na ida como na volta. Não há colisão ou alternância de z-index.
    const ordered = [...pieces.filter(p => !p.carry), ...pieces.filter(p => p.carry)];
    for (const p of ordered) {
      if (p.carry) drawCarry(p);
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
  let watchdog, fadeTimer;
  const finish = () => {
    if (colony?.finish !== finish) return;
    cancelAnimationFrame(colony.raf);
    clearTimeout(watchdog); clearTimeout(fadeTimer);
    layer.remove();
    for (const { el, carry, savedStyle } of pieces) {
      if (savedStyle === null) el.removeAttribute('style'); else el.setAttribute('style', savedStyle);
      if (!carry) el.style.animation = 'none'; // evita repetir a entrada ao restaurar
    }
    for (const { el, style, left } of galleries) {
      if (style === null) el.removeAttribute('style'); else el.setAttribute('style', style);
      el.scrollLeft = left;
    }
    dlg.removeEventListener('close', finish);
    window.removeEventListener('resize', finish);
    btn.classList.remove('is-active'); walkAnt(btn, btn.matches(':hover')); colony = null;
    if (!fading) sfx.whistleClose();
  };
  // Fechar o case no meio: as formigas somem num fade e tudo volta ao lugar.
  const fadeOut = () => {
    if (fading) return; fading = true;
    layer.style.transition = 'opacity .3s ease'; layer.style.opacity = '0';
    fadeTimer = setTimeout(finish, 320);
  };
  colony = { raf: requestAnimationFrame(frame), finish, fadeOut };
  // Proteção contra uma animação interrompida por redimensionamento ou aba suspensa.
  watchdog = setTimeout(finish, 30000);
  dlg.addEventListener('close', finish, { once: true });
  window.addEventListener('resize', finish, { once: true });
}

// Chamado quando o case começa a fechar.
export function stopEasterEggs() { colony?.fadeOut?.(); stopQRArcade(); }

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
    // Ao mudar de case depressa, respeite a última escolha sem sobrepor duas animações.
    if (themeBusy && ['apito', 'minas-palette', 'reurb'].includes(b.dataset.egg) && b.dataset.egg !== themeBusy) {
      pendingStyle = b;
      return;
    }
    if (b.dataset.egg === 'formigas') playAnts(b);
    else if (b.dataset.egg === 'apito') {
      playWhistle(b);
      setTheme(pressActive() ? '' : 'titanic', b);
    }
    else if (b.dataset.egg === 'minas-palette') toggleMinasPalette(b);
    else if (b.dataset.egg === 'reurb') toggleReurb(b);
    else if (b.dataset.egg === 'qr-arcade') startQRArcade(b);
  });
  // O apito começa a carregar quando o mouse chega perto do timão, para tocar sem atraso.
  root.addEventListener('pointerover', e => { if (e.target.closest?.('[data-egg="apito"]') && !hornBuffer) loadHorn(); });
  // A formiga do botão caminha no lugar enquanto o mouse está sobre ela.
  const antHover = on => e => {
    const b = e.target.closest?.('[data-egg="formigas"]');
    if (!b || e.pointerType !== 'mouse' || b.contains(e.relatedTarget)) return;
    walkAnt(b, on || b.classList.contains('is-active'));
  };
  root.addEventListener('pointerover', antHover(true));
  root.addEventListener('pointerout', antHover(false));
}

/* ---------- Piano da galeria do Titanic ----------
   Na foto do piano (titanic/piano-partitura.jpg), aberta no visualizador, cada tecla toca a própria nota com a
   mesma síntese do piano do museu virtual. Com mouse, arrastar sobre as teclas faz um glissando.
   Nada no visualizador muda: só ouvimos cliques sobre a imagem e desenhamos um brilho rápido na tecla. */
const PIANO_SRC = 'titanic/piano-partitura.jpg';
let pianoKeys = null, pianoVoices = [], pianoRoom = null;
const loadPianoKeys = () => pianoKeys ? Promise.resolve(pianoKeys) : import('../data/piano-keys.js').then(m => (pianoKeys = m.default));

// Sala pequena: um impulso curto gerado uma vez, para a nota não soar seca.
function room(c, destination = c.destination) {
  if (destination === c.destination && pianoRoom) return pianoRoom;
  const len = c.sampleRate * 1.1 | 0, b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const cv = c.createConvolver(); cv.buffer = b; const g = c.createGain(); g.gain.value = .14; cv.connect(g); g.connect(destination);
  if (destination === c.destination) pianoRoom = cv;
  return cv;
}
// Duas cordas levemente desafinadas por nota, parciais inarmônicas que decaem mais rápido nos agudos,
// filtro que escurece ao longo da nota e a batida curta do martelo (mesma receita do museu).
function pianoTone(m, song = null, at = null) {
  const c = song?.context || audio(); if (!c) return;
  const t = Math.max(c.currentTime + .005, at ?? 0), f = 440 * Math.pow(2, (m - 69) / 12), B = .00035 * Math.pow(f / 261.6, 1.2);
  const voices = (song ? song.voices : pianoVoices).filter(v => v.end > c.currentTime);
  if (song) song.voices = voices; else pianoVoices = voices;
  if (voices.length >= (song ? 32 : 14)) { const v = voices.shift(); try { v.g.gain.cancelScheduledValues(c.currentTime); v.g.gain.setTargetAtTime(0, c.currentTime, .03); } catch {} }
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
  lp.connect(g); g.connect(song?.bus || c.destination); try { g.connect(song ? song.reverb : room(c)); } catch {}
  voices.push({ g, end: t + hold + .6 });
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
// Brilho rápido na tecla tocada, desenhado por cima da foto. Na música, cada nota acende na própria
// cor (as doze notas da escala percorrem o círculo das cores) e se apaga um pouco mais devagar.
const themeColor = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const noteColor = m => `hsl(${(m % 12) * 30 + 8}, 82%, 62%)`;
function flashKey(img, k, color, opacity, fade = 280) {
  if (!color) { color = themeColor(k[1] ? '--paint-glow' : '--paint-accent') || '#75C6BB'; opacity = k[1] ? .55 : .45; }
  // O destaque é um SVG sobre a foto. Use papel nas pretas e tinta nas brancas,
  // tanto ao tocar manualmente quanto durante a reprodução da partitura.
  if (pressActive()) color = themeColor(k[1] ? '--paint-light' : '--paint-text');
  flashQuad(img, k.slice(2), color, opacity, fade);
}
function flashQuad(img, q, color, opacity, fade) {
  const r = img.getBoundingClientRect(), ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 1 1'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
  Object.assign(svg.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, pointerEvents: 'none', zIndex: 5, transition: `opacity ${fade}ms ease-out` });
  const pg = document.createElementNS(ns, 'polygon');
  pg.setAttribute('points', [0, 1, 2, 3].map(i => `${q[i * 2]},${q[1 + i * 2]}`).join(' '));
  pg.setAttribute('fill', color);
  pg.setAttribute('fill-opacity', String(opacity));
  pg.setAttribute('stroke', 'none'); pg.style.stroke = 'none'; pg.style.strokeWidth = '0'; // o CSS do site dá contorno a todo svg
  svg.append(pg); img.closest('dialog')?.append(svg);
  requestAnimationFrame(() => requestAnimationFrame(() => { svg.style.opacity = '0'; }));
  setTimeout(() => svg.remove(), fade + 80);
}
// Notas que saem da partitura enquanto a música toca, na cor da identidade atual do site:
// nascem numa cabeça de nota do papel (na ordem de leitura), sobem balançando e somem.
let scoreHeads = null;
const loadScoreHeads = () => scoreHeads ? Promise.resolve(scoreHeads) : import('../data/piano-score-heads.js').then(m => (scoreHeads = m.default));
const GLYPHS = ['\u266A', '\u266B', '\u2669', '\u266C'];
function floatNote(img, note) {
  if (!scoreHeads || reducedMotion()) return;
  const r = img.getBoundingClientRect(); if (!r.width) return;
  // Qualquer cabeça de nota da partitura pode soltar a próxima: a música sai do papel inteiro.
  const [hx, hy] = scoreHeads[Math.random() * scoreHeads.length | 0];
  const x = r.left + hx * r.width + rr(-4, 4), y = r.top + hy * r.height + rr(-3, 3);
  const el = document.createElement('span');
  el.className = 'score-note'; el.setAttribute('aria-hidden', 'true');
  el.textContent = GLYPHS[Math.random() * GLYPHS.length | 0];
  // Cor suave: a cor da nota tocada, em tom pastel, misturada com o destaque da identidade atual.
  const accent = themeColor(Math.random() < .5 ? '--paint-accent' : '--paint-glow') || '#75C6BB';
  const color = `color-mix(in oklab, hsl(${(note % 12) * 30 + 8} 70% 78%) 62%, ${accent})`;
  Object.assign(el.style, { left: `${x}px`, top: `${y}px`, color, fontSize: `${Math.max(16, Math.min(36, r.width * .026)) * rr(.8, 1.25)}px`, textShadow: `0 0 14px ${color}` });
  img.closest('dialog')?.append(el);
  // Sobe devagar, desacelerando, num balanço de seno; aparece e some aos poucos.
  const rise = r.height * rr(.2, .34), amp = rr(6, 16), waves = rr(1.1, 1.8), ph = rr(0, Math.PI * 2), drift = rr(-1, 1) * r.width * .03;
  const N = 12, frames = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, up = 1 - Math.pow(1 - t, 1.6);
    const dx = Math.sin(ph + t * waves * Math.PI * 2) * amp * (.4 + .6 * t) + drift * t;
    const op = t < .18 ? t / .18 : t > .62 ? Math.max(0, (1 - t) / .38) : 1;
    frames.push({ opacity: +(op * .92).toFixed(3), transform: `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-60% - ${(rise * up).toFixed(1)}px)) scale(${(.55 + .45 * Math.min(1, t * 3) - .1 * t).toFixed(3)}) rotate(${(Math.cos(ph + t * waves * Math.PI * 2) * 10).toFixed(1)}deg)` });
  }
  el.animate(frames, { duration: rr(3400, 4600), easing: 'linear' }).finished.then(() => el.remove(), () => el.remove());
}
// A partitura ocupa o quadrilátero do papel na foto original (1600 × 1200).
const SCORE_QUAD = [0, 0, 591/1600, 246/1200, 1009/1600, 246/1200, 996/1600, 472/1200, 604/1600, 472/1200];
function scoreAt(img, e) {
  const r = img.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && inQuad((e.clientX-r.left)/r.width, (e.clientY-r.top)/r.height, SCORE_QUAD);
}
let portraitSong = null, portraitEvents = null;
function scoreEvents() {
  if (portraitEvents) return portraitEvents;
  const raw = Uint8Array.from(atob(portraitMidi.raw), x => x.charCodeAt(0));
  if (raw.length !== portraitMidi.count * 3) throw Error('Invalid score asset');
  let at = 0; portraitEvents = [];
  for (let i=0; i<raw.length; i+=3) {
    at += ((raw[i]<<8) | raw[i+1]) * .02;
    portraitEvents.push([at, raw[i+2]]);
  }
  return portraitEvents;
}
function stopPortrait() {
  const song = portraitSong; if (!song) return;
  portraitSong = null;
  clearInterval(song.timer);
  song.vis?.forEach(clearTimeout);
  const t = song.context.currentTime, p = song.bus.gain;
  // Desvanece inclusive a cauda de reverberação, sem afetar o piano manual.
  p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t+.45);
  setTimeout(() => { try { song.bus.disconnect(); song.reverb?.disconnect(); } catch {} }, 650);
}
function togglePortrait(img) {
  // Um toque de cor no papel, ao começar e ao parar.
  flashQuad(img, SCORE_QUAD.slice(2), themeColor('--paint-accent') || '#75C6BB', .34, 700);
  if (portraitSong) { stopPortrait(); return; }
  const context = audio(); if (!context) return;
  const events = scoreEvents(); if (!events.length) return;
  loadPianoKeys(); loadScoreHeads();
  let lastFloat = 0;
  const bus = context.createGain(); bus.gain.value = .56; bus.connect(context.destination);
  let reverb = null; try { reverb = room(context, bus); } catch {}
  const song = { context, bus, reverb, voices: [], index: 0, t0: context.currentTime+.08, timer: null, vis: new Set() };
  // O que se vê acompanha o que se ouve: cada nota agendada também agenda o brilho e, às vezes, uma nota no ar.
  const show = (note, at) => {
    const id = setTimeout(() => {
      song.vis.delete(id);
      if (portraitSong !== song || !img.isConnected) return;
      const k = pianoKeys?.find(x => x[0] === note);
      if (k) flashKey(img, k, noteColor(note), k[1] ? .7 : .5, 420);
      const now = performance.now();
      if (now - lastFloat > 110 && Math.random() < .75) { lastFloat = now; floatNote(img, note); }
    }, Math.max(0, (song.t0 + at - context.currentTime) * 1000));
    song.vis.add(id);
  };
  portraitSong = song;
  const tick = () => {
    if (portraitSong !== song) return;
    if (context.state !== 'running') return;
    const now = context.currentTime;
    while (song.index < events.length && song.t0 + events[song.index][0] <= now+.12) {
      const [at, note] = events[song.index++];
      if (song.t0 + at >= now-.2) { pianoTone(note, song, song.t0+at); show(note, at); }
    }
    if (song.index === events.length && now > song.t0 + events[events.length-1][0]+1.8) stopPortrait();
  };
  song.timer = setInterval(tick, 35); tick();
}
export function bindPianoGallery() {
  const img = document.getElementById('lbImg'); if (!img) return;
  const dlg = img.closest('dialog');
  const isPiano = () => (img.getAttribute('src') || '').includes(PIANO_SRC);
  let down = false, last = null, gesture = 0;
  const play = e => { const k = keyAt(img, e); if (!k || k === last) return; last = k; pianoTone(k[0]); flashKey(img, k); };
  const leave = () => { down = false; last = null; gesture++; stopPortrait(); };
  img.addEventListener('load', () => { img.style.cursor = ''; if (isPiano()) loadPianoKeys(); else leave(); });
  img.addEventListener('pointerdown', e => {
    if (!isPiano() || scoreAt(img, e)) return;
    const id = ++gesture;
    loadPianoKeys().then(() => { if (id !== gesture || !isPiano()) return; down = true; last = null; play(e); });
  });
  img.addEventListener('click', e => {
    if (isPiano() && dlg?.open && !dlg.classList.contains('is-closing') && scoreAt(img, e)) togglePortrait(img);
  });
  img.addEventListener('pointermove', e => {
    if (!isPiano() || e.pointerType !== 'mouse') return;
    img.style.cursor = scoreAt(img, e) || keyAt(img, e) ? 'pointer' : '';
    if (down && !scoreAt(img, e)) play(e);
  });
  addEventListener('pointerup', () => { down = false; last = null; gesture++; });
  addEventListener('pointercancel', () => { down = false; last = null; gesture++; });
  // Detecta a saída antes mesmo de terminar a animação de fechar ou carregar a próxima foto.
  new MutationObserver(() => { if (!isPiano() || !dlg?.open || dlg.classList.contains('is-closing')) leave(); }).observe(img, { attributes: true, attributeFilter: ['src'] });
  if (dlg) {
    new MutationObserver(() => { if (!dlg.open || dlg.classList.contains('is-closing')) leave(); }).observe(dlg, { attributes: true, attributeFilter: ['open','class'] });
    dlg.addEventListener('close', leave);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
}
