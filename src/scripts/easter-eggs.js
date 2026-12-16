// Brincadeiras escondidas nos cases (campo `egg` em projects.js), no espírito dos easter eggs do Google.
//   'formigas'  Meu, Formigueiro: formigas entram, carregam fotos e textos como folhas e depois devolvem tudo.
//   'apito'     RMS Titanic: o timão gira e o apito a vapor toca (som sintetizado no navegador).
// Nada aqui muda o conteúdo: são só transformações temporárias, desfeitas no fim de cada brincadeira.

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Formiga do indicador de população do jogo Meu, Formigueiro (vista lateral, cabeça para a direita).
const ANT_BODY = '<g fill="currentColor" stroke="none"><ellipse cx="5.4" cy="13.3" rx="3.7" ry="2.9" transform="rotate(-14 5.4 13.3)"/><circle cx="9.4" cy="12.7" r="1"/><path d="M10.3 12.9c0-1.7 1.3-2.6 2.9-2.4 1.3.1 1.9 1 1.7 2-.2 1-1.4 1.4-2.8 1.3-1-.1-1.8-.3-1.8-.9Z"/><path d="M14.2 11.3c.7-.4 1.4-.5 1.9-.4l.2 1.7c-.6.1-1.4.2-2.1 0Z"/><path d="M8.6 12.4c.5-.3 1.3-.4 1.9-.1v.9c-.6.2-1.4.2-1.9-.1Z"/><ellipse cx="17.5" cy="11.2" rx="2.5" ry="2.15" transform="rotate(-12 17.5 11.2)"/><path d="M19.6 12.2q1.3.1 1.8.8-1 .2-1.9-.3Z"/></g><g fill="#fff" fill-opacity=".3" stroke="none"><ellipse cx="4.4" cy="12" rx="1.6" ry=".7" transform="rotate(-14 4.4 12)"/><ellipse cx="16.9" cy="10.2" rx=".9" ry=".45"/></g>';
const ANT_LEGS = '<g class="ant-legs" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.45" d="M14.1 13.2 15.9 15.3M12.8 13.6 12.9 15.9M11.4 13.4 9.7 15.4"/><path stroke-width="1" d="M15.9 15.3 17.4 18.5M12.9 15.9 14.1 18.7M9.7 15.4 8 18.4"/><path stroke-width=".7" d="M17.7 9.3 18.6 6.3 21.3 5.4"/></g>';
export const ANT_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true">${ANT_BODY}${ANT_LEGS}</svg>`;

// Timão: aro, cubo, oito raios com punhos.
export const HELM_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="6.2"/><circle cx="12" cy="12" r="1.7"/><path d="M12 1.8v4M12 18.2v4M1.8 12h4M18.2 12h4M4.8 4.8l2.8 2.8M16.4 16.4l2.8 2.8M19.2 4.8l-2.8 2.8M7.6 16.4l-2.8 2.8"/><path d="M12 7.3v3M12 13.7v3M7.3 12h3M13.7 12h3" stroke-width="1.2" opacity=".7"/></svg>';

export const eggButton = egg => egg === 'formigas'
  ? `<button class="case-egg case-egg-ant" type="button" data-egg="formigas" aria-label="Chamar as formigas" title="Chamar as formigas">${ANT_ICON}</button>`
  : egg === 'apito'
    ? `<button class="case-egg case-egg-helm" type="button" data-egg="apito" aria-label="Tocar o apito do navio" title="Tocar o apito do navio">${HELM_ICON}</button>`
    : '';

/* ---------- Formigas ---------- */
let antsBusy = false;
function playAnts(btn) {
  if (antsBusy) return;
  const shell = btn.closest('.case-shell');
  const body = shell?.querySelector('.case-body');
  if (!body) return;
  antsBusy = true;
  btn.classList.add('is-active');

  const view = shell.getBoundingClientRect();
  // Peças visíveis na tela: título, textos, listas, imagens e cores.
  const pieces = [...body.querySelectorAll('h2, .lead, .case-meta, .case-block p, .case-block li, .case-aside li, .case-gallery figure, .case-single, .case-video, .case-palette li, .case-links .btn, .ref-group summary')]
    .filter(el => { const r = el.getBoundingClientRect(); return r.width > 8 && r.height > 8 && r.bottom > view.top + 40 && r.top < view.bottom - 20; })
    .slice(0, 14);
  const stage = document.createElement('div');
  stage.className = 'ant-stage';
  stage.setAttribute('aria-hidden', 'true');
  // Dentro da janela do case: ela fica na camada superior da página, acima de qualquer z-index.
  (shell.closest('dialog') || document.body).appendChild(stage);
  // O palco cobre só a área do case: as formigas entram e saem pelas bordas da janela.
  const base = stage.getBoundingClientRect();
  Object.assign(stage.style, { left: `${view.left - base.left}px`, top: `${view.top - base.top}px`, width: `${view.width}px`, height: `${view.height}px`, right: 'auto', bottom: 'auto' });
  const origin = stage.getBoundingClientRect();
  shell.style.overflow = 'hidden'; // a página fica parada enquanto as formigas trabalham

  const finish = () => {
    stage.remove(); shell.style.overflow = '';
    pieces.forEach(el => { el.style.transform = ''; el.style.opacity = ''; el.style.transition = ''; });
    btn.classList.remove('is-active'); antsBusy = false;
  };

  if (reducedMotion() || !pieces.length || !Element.prototype.animate) {
    // Sem animação de movimento: as peças só somem e voltam.
    pieces.forEach(el => { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; });
    setTimeout(() => pieces.forEach(el => { el.style.opacity = ''; }), 1400);
    setTimeout(finish, 1900);
    return;
  }

  const W = origin.width || innerWidth, H = origin.height || innerHeight;
  const runs = pieces.map((el, i) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2 - origin.left, cy = r.top + r.height / 2 - origin.top;
    // Entrada e saída por bordas diferentes da tela, como numa trilha.
    const side = (i + (cx > W / 2 ? 1 : 0)) % 2;
    const from = { x: side ? W + 60 : -60, y: Math.min(H - 30, Math.max(30, cy + (Math.random() - .5) * 220)) };
    const to = { x: side ? -80 : W + 80, y: Math.min(H - 30, Math.max(30, cy + (Math.random() - .5) * 260)) };
    const size = Math.max(38, Math.min(56, 34 + r.width / 30));
    const ant = document.createElement('div');
    ant.className = 'ant-walker';
    ant.style.width = ant.style.height = `${size}px`;
    ant.innerHTML = ANT_ICON;
    stage.appendChild(ant);
    const delay = i * 140 + Math.random() * 120;
    const tIn = 900 + Math.hypot(cx - from.x, cy - from.y) * .9;
    const tOut = 1100 + Math.hypot(to.x - cx, to.y - cy) * 1.1;
    const face = (a, b) => (b.x < a.x ? 'scaleX(-1)' : '');
    const tilt = (a, b) => { const ang = Math.atan2(b.y - a.y, Math.abs(b.x - a.x)) * 180 / Math.PI; return `rotate(${b.x < a.x ? -ang : ang}deg)`; };
    const at = (p, a, b) => `translate(${p.x - size / 2}px, ${p.y - size / 2}px) ${face(a, b)} ${tilt(a, b)}`;
    const here = { x: cx, y: cy - r.height * .15 };
    const total = tIn + 260 + tOut;
    // A formiga vai até a peça, para um instante, e sai carregando.
    const antAnim = ant.animate([
      { transform: at(from, from, here), offset: 0 },
      { transform: at(here, from, here), offset: tIn / total },
      { transform: at(here, here, to), offset: (tIn + 260) / total },
      { transform: at(to, here, to), offset: 1 },
    ], { duration: total, delay, easing: 'linear', fill: 'both' });
    // A peça encolhe até virar uma "folha" sobre a formiga e vai junto.
    const scale = Math.min(.6, 120 / Math.max(r.width, r.height));
    const lift = size * .5;
    const pieceAnim = el.animate([
      { transform: 'none', offset: 0 },
      { transform: 'none', offset: tIn / total },
      { transform: `translate(${here.x - cx}px, ${here.y - cy - lift}px) scale(${scale}) rotate(-8deg)`, offset: (tIn + 260) / total },
      { transform: `translate(${to.x - cx}px, ${to.y - cy - lift}px) scale(${scale}) rotate(6deg)`, offset: 1 },
    ], { duration: total, delay, easing: 'linear', fill: 'both' });
    return { antAnim, pieceAnim, ant };
  });

  const longest = Math.max(...runs.map(r => r.antAnim.effect.getComputedTiming().endTime));
  // Depois de um respiro com a página vazia, as formigas devolvem tudo pelo mesmo caminho.
  setTimeout(() => {
    runs.forEach(({ antAnim, pieceAnim, ant }) => {
      antAnim.updatePlaybackRate(1.6); pieceAnim.updatePlaybackRate(1.6);
      antAnim.reverse(); pieceAnim.reverse();
      ant.classList.add('is-returning');
    });
    Promise.all(runs.map(r => r.pieceAnim.finished.catch(() => {}))).then(() => {
      runs.forEach(r => { r.pieceAnim.cancel(); r.antAnim.cancel(); });
      finish();
    });
  }, longest + 900);
}

/* ---------- Apito do navio ---------- */
let audio;
function playWhistle(btn) {
  btn.classList.remove('is-blowing'); void btn.offsetWidth; btn.classList.add('is-blowing');
  clearTimeout(btn._t); btn._t = setTimeout(() => btn.classList.remove('is-blowing'), 3200);
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime + .02, dur = 2.6;
    const out = audio.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(.32, t + .22);   // o vapor abre a válvula
    out.gain.setValueAtTime(.32, t + dur - .5);
    out.gain.exponentialRampToValueAtTime(.0001, t + dur + .45); // e fecha
    const tone = audio.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 1500; tone.Q.value = .7;
    tone.connect(out); out.connect(audio.destination);
    // Apito de três câmaras: três notas graves soando juntas, com um leve tremor.
    const lfo = audio.createOscillator(), lfoGain = audio.createGain();
    lfo.frequency.value = 5.2; lfoGain.gain.value = 1.4; lfo.connect(lfoGain);
    [[138.6, .5], [174.6, .42], [207.7, .34]].forEach(([f, v]) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .94, t); o.frequency.linearRampToValueAtTime(f, t + .3);
      lfoGain.connect(o.frequency); g.gain.value = v * .5;
      o.connect(g); g.connect(tone); o.start(t); o.stop(t + dur + .5);
    });
    // Chiado do vapor.
    const len = Math.floor(audio.sampleRate * (dur + .5));
    const buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const noise = audio.createBufferSource(); noise.buffer = buf;
    const hiss = audio.createBiquadFilter(); hiss.type = 'bandpass'; hiss.frequency.value = 2400; hiss.Q.value = .8;
    const hg = audio.createGain(); hg.gain.value = .05;
    noise.connect(hiss); hiss.connect(hg); hg.connect(out);
    noise.start(t); lfo.start(t); lfo.stop(t + dur + .5);
  } catch { /* sem áudio, fica só o giro do timão */ }
}

export function bindEasterEggs(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-egg]');
    if (!b) return;
    if (b.dataset.egg === 'formigas') playAnts(b);
    else if (b.dataset.egg === 'apito') playWhistle(b);
  });
}
