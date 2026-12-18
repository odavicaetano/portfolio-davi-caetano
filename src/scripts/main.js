import { projects, categories, statusLabel } from '../data/projects.js?v=qr-arcade-suno-20261216';
import media from '../data/media.js?v=partitura-20261216';
import { openLightbox } from './lightbox.js?v=contraste-17e';
import { eggButton, bindEasterEggs, stopEasterEggs, bindPianoGallery } from './easter-eggs.js?v=contraste-17e';

import { initReurbSkyline } from './reurb-skyline.js?v=casas-20261216';

initReurbSkyline();

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const HIDDEN_FROM_GRID = ['docencia', 'helena-3d'];
const TOP_ORDER = ['titanic', 'formigueiro'];
const topRank = id => { const i = TOP_ORDER.indexOf(id); return i < 0 ? TOP_ORDER.length : i; };

/* ---------- Imagens ---------- */
const m = (proj, id) => media[proj]?.[id];
const objPos = { center: '50% 50%', top: '50% 0%', left: '0% 50%', right: '100% 50%', 'top-left': '0% 0%' };
function picture(md, alt, { eager = false } = {}) {
  return md.thumb ? `<picture><source srcset="${md.thumb}.webp" type="image/webp"><img src="${md.thumb}.jpg" alt="${esc(alt)}" width="800" height="600" ${eager ? '' : 'loading="lazy"'} decoding="async" style="object-position:${objPos[md.pos] || '50% 50%'}"></picture>` : `<img src="${md.full}" alt="${esc(alt)}" ${eager ? '' : 'loading="lazy"'} decoding="async" style="object-position:${objPos[md.pos] || '50% 50%'}">`;
}
// Miniaturas da galeria do case: todas na mesma proporção (4:3), a partir das miniaturas geradas;
// a imagem inteira abre no visualizador.
// Prévias leves (AVIF, WebP) em 480 e 800 px; o JPEG fica de reserva para navegadores antigos.
const thumbImage = (md, alt) => md.thumb
  ? `<picture><source type="image/avif" srcset="${md.thumb}-480.avif 480w, ${md.thumb}.avif 800w" sizes="${GALLERY_SIZES}"><source type="image/webp" srcset="${md.thumb}-480.webp 480w, ${md.thumb}.webp 800w" sizes="${GALLERY_SIZES}"><img src="${md.thumb}.jpg" alt="${esc(alt)}" width="800" height="600" loading="lazy" decoding="async" style="object-position:${objPos[md.pos] || '50% 50%'}"></picture>`
  : `<img src="${md.full}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const GALLERY_SIZES = '(max-width: 760px) 50vw, 320px';

// Capas na proporção original, em várias larguras (tools/build-previews.mjs gera os arquivos).
// O arquivo ampliado (md.full) continua sendo o aberto no visualizador.
const PREVIEW_WIDTHS = [480, 800, 1200, 1600];
function responsiveImage(md, alt, { sizes, eager = false, style = '' } = {}) {
  const base = md.full.replace(/\.jpg$/i, '');
  const widths = PREVIEW_WIDTHS.filter(w => w <= md.w);
  const img = `<img src="${md.full}" alt="${esc(alt)}" width="${md.w}" height="${md.h}" ${eager ? '' : 'loading="lazy"'} decoding="async"${style ? ` style="${style}"` : ''}>`;
  if (!widths.length) return img;
  const set = ext => widths.map(w => `${base}-w${w}.${ext} ${w}w`).join(', ');
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">${img}</picture>`;
}
const galleryItems = p => p.gallery.map(([id, caption]) => ({ full: m(p.id, id).full, caption, alt: caption }));

/* ---------- Cards ---------- */
const grid = $('#projectsGrid');
const icons = {
  live: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  code: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5m8-10 5 5-5 5"/></svg>',
  source: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  case: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
};
icons.behance = icons.source;
// Abre fora quando é externo; páginas deste portfólio (internal) abrem na mesma aba.
const linkTarget = l => l.internal ? '' : ' target="_blank" rel="noopener"';
const linkSr = l => l.internal ? '' : '<span class="sr-only"> (abre em nova aba)</span>';
function linkHtml(l, cls = 'link-action') {
  if (!l.href) return `<span class="${cls} is-disabled" aria-disabled="true" title="Em breve">${esc(l.label)}<span class="sr-only"> (em breve)</span></span>`;
  const cl = l.kind === 'live' ? `${cls} primary` : cls;
  return `<a class="${cl}" href="${esc(l.href)}"${linkTarget(l)}>${esc(l.label)} ${icons[l.kind] || ''}${linkSr(l)}</a>`;
}
function caseLinkHtml(l) {
  const cls = `btn ${l.kind === 'live' ? 'btn-primary' : 'btn-ghost'}`;
  if (!l.href) return `<span class="${cls} is-disabled" aria-disabled="true" title="Endereço ainda não publicado"><span>${esc(l.label)}</span><small>em breve</small></span>`;
  return `<a class="${cls}" href="${esc(l.href)}"${linkTarget(l)}><span>${esc(l.label)}</span>${linkSr(l)}</a>`;
}

function cardHtml(p, i) {
  const cover = p.cover && m(p.id, p.cover);
  const coverCaption = p.gallery.find(g => g[0] === p.cover)?.[1] || p.title;
  const tags = `<div class="tags"><span class="tag tag-${p.status}">${statusLabel[p.status]}</span>${p.period ? `<span class="tag">${esc(p.period)}</span>` : ''}</div>`;
  const mediaHtml = cover
    ? `<div class="card-media"><a class="img-button" href="#/projeto/${p.id}" tabindex="-1" aria-label="Ver case: ${esc(p.title)}">${responsiveImage(cover, coverCaption, { sizes: p.featured ? '(max-width: 1024px) 100vw, 760px' : '(max-width: 760px) 100vw, (max-width: 1024px) 50vw, 420px', style: cover.pos && cover.pos !== 'center' ? `object-position:${objPos[cover.pos]}` : '' })}</a>${tags}</div>`
    : `<div class="card-media ${p.anchorCover ? '' : 'is-placeholder'}">${p.anchorCover ? `<a class="img-button" href="${p.anchor}" aria-label="Ir para o visualizador 3D">${picture(p.anchorCover, 'Renderização do modelo 3D da estátua de Helena Antipoff.')}</a>` : '<span class="placeholder-mark" aria-hidden="true">3D</span>'}${tags}</div>`;
  const actions = [];
  if (p.anchor) actions.push(`<a class="link-action primary" href="${p.anchor}">Abrir visualizador 3D ${icons.case}</a>`);
  else actions.push(`<a class="link-action" href="#/projeto/${p.id}" data-case="${p.id}">Ver case ${icons.case}</a>`);
  p.links.filter(l => l.kind !== 'source').forEach(l => actions.push(linkHtml(l)));
  return `<article class="card project-card ${p.featured ? 'is-featured' : ''}" data-id="${p.id}" data-cats="${p.categories.join(' ')}"${p.anchor ? '' : ' data-cursor="Case"'} style="view-transition-name:card-${p.id}">
    ${mediaHtml}
    <div class="card-body"${p.anchor ? '' : ' data-case-body style="cursor:pointer"'}>
      <span class="card-index" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <p class="card-kicker">${esc(p.kicker)}</p>
      <h3 class="card-title">${esc(p.title)}</h3>
      <p class="card-summary">${esc(p.summary)}</p>
      ${p.tools.length ? `<ul class="card-tools" aria-label="Ferramentas">${p.tools.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      <div class="card-actions">${actions.join('')}</div>
    </div>
  </article>`;
}

const gridProjects = () => projects
  .filter(p => !HIDDEN_FROM_GRID.includes(p.id))
  // Titanic abre a grade, seguido do Meu, Formigueiro; o resto segue a ordem de projects.js.
  .sort((a, b) => topRank(a.id) - topRank(b.id));

function renderCards() {
  grid.innerHTML = gridProjects().map(cardHtml).join('');
  const teaching = projects.find(p => p.id === 'docencia');
  const preview = $('#teachingPreview');
  if (teaching && preview) {
    const cover = m(teaching.id, teaching.cover);
    if (cover) preview.insertAdjacentHTML('afterbegin', picture(cover, 'Davi Caetano durante palestra sobre criatividade e inteligência artificial'));
  }
  const count = $('#projectCount');
  if (count) { const n = projects.filter(p => p.id !== 'docencia').length; count.dataset.to = n; count.textContent = n; }
}

// Toda a área de texto abre o mesmo case que o link, sem interceptar outras ações.
grid.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const body = e.target.closest('[data-case-body]');
  if (!body || e.target.closest('a, button, input, select, textarea, label, [role="button"], [role="link"], [aria-disabled="true"], [contenteditable]')) return;
  const selection = window.getSelection();
  if (selection && !selection.isCollapsed && body.contains(selection.anchorNode)) return;
  const link = body.querySelector('a[data-case]');
  if (!link) return;
  link.focus({ preventScroll: true });
  link.click();
});

/* ---------- Layout da grade ----------
   Destaques ocupam a linha inteira e alternam o lado da imagem.
   A última linha nunca fica com buraco: sobras viram cartões mais largos. */
function columns() {
  if (matchMedia('(max-width: 760px)').matches) return 1;
  if (matchMedia('(max-width: 1024px)').matches) return 2;
  return 3;
}
function layoutGrid(cat) {
  const cols = columns();
  const visible = $$('.project-card', grid).filter(c => !c.hidden);
  let featuredCount = 0;
  const regular = [];
  visible.forEach(card => {
    const p = projects.find(x => x.id === card.dataset.id);
    const featured = cat === 'all' && p.featured;
    card.classList.toggle('is-featured', featured);
    card.classList.remove('span-3', 'is-wide', 'is-flip');
    // Titanic e Meu, Formigueiro sempre com a imagem à esquerda; os demais destaques alternam depois deles.
    if (featured && TOP_ORDER.includes(p.id)) card.classList.remove('is-flip');
    // side: 'image-right' fixa a imagem à direita sem mudar a alternância dos demais destaques.
    else if (featured && p.side === 'image-right') card.classList.add('is-flip');
    else if (featured) { card.classList.toggle('is-flip', featuredCount % 2 === 0); featuredCount++; }
    else regular.push(card);
  });
  if (cols === 3) {
    const rest = regular.length % 3;
    if (rest === 2) regular.slice(-2).forEach(c => c.classList.add('span-3'));
    if (rest === 1) regular.at(-1).classList.add('is-wide');
  } else if (cols === 2 && regular.length % 2 === 1) {
    regular.at(-1).classList.add('is-wide');
  }
}

/* ---------- Filtros ---------- */
const filtersEl = $('#projectFilters');
let currentFilter = 'all';
let pill;
function renderFilters() {
  const list = gridProjects();
  filtersEl.innerHTML = categories.map(c => {
    const n = c.id === 'all' ? list.length : list.filter(p => p.categories.includes(c.id)).length;
    return `<button class="chip ${c.id === 'all' ? 'is-active' : ''}" data-filter="${c.id}" aria-pressed="${c.id === 'all'}">${esc(c.label)}<span class="count">${n}</span></button>`;
  }).join('');
  pill = document.createElement('span');
  pill.className = 'filter-pill';
  pill.setAttribute('aria-hidden', 'true');
  filtersEl.prepend(pill);
}
function movePill(instant = false) {
  const active = $('.chip.is-active', filtersEl);
  if (!active || !pill) return;
  if (instant) pill.style.transition = 'none';
  const { offsetWidth, offsetHeight, offsetLeft, offsetTop } = active;
  pill.style.width = `${offsetWidth}px`;
  pill.style.height = `${offsetHeight}px`;
  pill.style.transform = `translate(${offsetLeft}px, ${offsetTop}px)`;
  if (instant) { void pill.offsetWidth; pill.style.transition = ''; }
}
function applyFilter(cat, { animate = false } = {}) {
  const update = () => {
    currentFilter = cat;
    let shown = 0;
    $$('.project-card', grid).forEach(card => {
      const ok = cat === 'all' || card.dataset.cats.split(' ').includes(cat);
      card.hidden = !ok;
      if (ok) shown++;
    });
    layoutGrid(cat);
    $$('.chip', filtersEl).forEach(b => {
      const on = b.dataset.filter === cat;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on);
    });
    $('#emptyState').hidden = shown > 0;
    $('#filterStatus').textContent = `${shown} ${shown === 1 ? 'projeto' : 'projetos'} exibidos.`;
    movePill();
  };
  if (animate && !reducedMotion && document.startViewTransition) {
    // Os cartões já revelados não devem refazer a entrada durante a troca.
    $$('.project-card.will-reveal', grid).forEach(c => c.classList.remove('will-reveal'));
    document.startViewTransition(update);
  } else update();
}
filtersEl.addEventListener('click', e => {
  const b = e.target.closest('[data-filter]');
  if (b && b.dataset.filter !== currentFilter) {
    applyFilter(b.dataset.filter, { animate: true });
    b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
  }
});
// Setas do teclado percorrem os filtros.
filtersEl.addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const chips = $$('.chip', filtersEl);
  const i = chips.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  chips[(i + (e.key === 'ArrowRight' ? 1 : -1) + chips.length) % chips.length].focus();
});

/* ---------- Galerias dos cards ---------- */
document.addEventListener('click', e => {
  const g = e.target.closest('[data-gallery]');
  if (g) {
    const p = projects.find(x => x.id === g.dataset.gallery);
    const start = Math.max(0, p.gallery.findIndex(x => x[0] === (g.dataset.start || p.cover)));
    openLightbox(galleryItems(p), start);
    return;
  }
  const s = e.target.closest('[data-lightbox-single]');
  if (s) openLightbox([{ full: s.dataset.full, caption: s.dataset.caption, alt: s.querySelector('img')?.alt }]);
});

/* ---------- Case (rota #/projeto/<id>) ---------- */
const caseDlg = $('#caseDialog');
const caseContent = $('#caseContent');
const sectionTitles = { contexto: 'Apresentação', conceito: 'Conceito', composicao: 'Composição', desafio: 'Desafio', papel: 'Meu papel', processo: 'Processo', entregas: 'Entregas', recursos: 'O que dá para fazer', resultados: 'Resultados' };
let lastFocus = null, returnCard = null;
// A tipografia de jornal muda a altura das seções anteriores ao projeto.
// Guarde a posição do cartão na janela em vez de uma coordenada da página.
function alignReturnCard() {
  if (!returnCard || !returnCard.card.isConnected) return;
  const { card, top } = returnCard;
  const rect = card.getBoundingClientRect();
  if (!rect.height) return;
  const delta = rect.top - top;
  if (Math.abs(delta) > .5) window.scrollBy({ top:delta, behavior:'instant' });
}

function teachingGroup(title, items) {
  return `<section class="teaching-case-group"><h3>${title}</h3><div class="case-gallery">${items.map(([id, c]) => `<figure><button class="img-button" data-gallery="docencia" data-start="${id}" aria-label="Ampliar ${c}">${thumbImage(m('docencia', id), c)}</button><figcaption>${c}</figcaption></figure>`).join('')}</div></section>`;
}

// Vinheta tipográfica da edição especial. O casco e as chaminés usam a tinta do tema.
const pressMasthead = `<div class="press-masthead" aria-hidden="true">
  <div class="press-name">Extra! Extra!</div>
  <div class="press-edition">
    <span>Edição especial</span>
    <svg viewBox="0 0 240 62" fill="currentColor" stroke="none" focusable="false">
      <g fill="none" stroke="currentColor" stroke-width="1">
        <path d="M41 40V6m-3 11h6M199 39V3m-4 14h8M12 41 41 12Q112 27 199 10l32 27M24 40l17-21 26 17m105 0 27-21 14 23M40 13l9 23m151-22-10 21"/>
        <path d="M7 56h42m8 1h102m10-1h64M34 59h36m7 1h42m17-1h66M5 53h229"/>
      </g>
      <path d="M41 6 29 8l12 3M199 4l-14 2 14 3M6 38l25 2h153l46-4-12 16H24zM48 34h143v5H48zM58 29h119v4H58zM167 26h14v3h-14z"/>
      <path d="M71 29l-4-17h10l4 17zm30 0-4-17h10l4 17zm30 0-4-17h10l4 17zm30 0-4-17h10l4 17z"/>
      <g stroke="var(--surface)" fill="none" stroke-linecap="butt">
        <path d="M25 43h187M67 17h11m19 0h11m19 0h11m19 0h11"/>
        <path stroke-dasharray="2 3" stroke-width="1.6" d="M31 47h175M52 36h137M62 31h111"/>
      </g>
    </svg>
    <span>Abril de 1912</span>
  </div>
</div>`;
function caseHtml(p) {
  const blocks = Object.entries(p.sections).filter(([k]) => k !== 'papel' && k !== 'bastidores').map(([k, v]) => `
    <div class="case-block"><h3>${sectionTitles[k] || k}</h3>${Array.isArray(v) ? `<ul>${v.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : `<p>${esc(v)}</p>`}</div>`).join('');
  const aside = [
    p.sections.papel && `<div class="case-block"><h3>Meu papel</h3><p>${esc(p.sections.papel)}</p></div>`,
    // Projetos autorais: em vez de "Meu papel", uma nota de bastidores.
    p.sections.bastidores && `<div class="case-block"><h3>Como foi feito</h3><p>${esc(p.sections.bastidores)}</p></div>`,
    p.tools.length && `<div class="case-block"><h3>Ferramentas</h3><ul class="card-tools">${p.tools.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`,
    p.pending && `<div class="case-block"><h3>Pendência</h3><p><span class="tag tag-pending">A confirmar</span> ${esc(p.pending)}</p></div>`,
  ].filter(Boolean).join('');
  const gallery = p.id === 'docencia'
    ? `<div class="teaching-case-groups">${
        teachingGroup('Criatividade na Era da Inteligência Artificial: ferramenta ou muleta?', [['palestra-ia-1', 'Palestra sobre criatividade e inteligência artificial'], ['palestra-ia-2', 'Auditório da palestra']])
      }${teachingGroup('Inteligência Artificial: expanda sua criatividade!', [['ia-criatividade-palco', 'Palestra no palco'], ['ia-criatividade-publico', 'Público da palestra'], ['ia-criatividade-grupo', 'Participantes'], ['ia-criatividade-conversa', 'Conversa com o público']])
      }${teachingGroup('Aulas e formação em Multimídia', [['turma-multimidia', 'Turma do Técnico em Multimídia'], ['aula-eventos', 'Aula sobre tecnologia e criatividade em eventos']])}</div>`
    : p.gallery.length === 1
      // Uma imagem só aparece inteira, sem recorte.
      ? (([id, c]) => `<div class="case-gallery-wrap"><div class="case-block"><h3>Imagem</h3></div><figure class="case-single"><button class="img-button" data-gallery="${p.id}" data-start="${id}" aria-label="Ampliar imagem: ${esc(c)}">${responsiveImage(m(p.id, id), c, { sizes: '(max-width: 1040px) 100vw, 900px' })}</button><figcaption>${esc(c)}</figcaption></figure></div>`)(p.gallery[0])
      : p.gallery.length
        ? `<div class="case-gallery-wrap"><div class="case-block"><h3>Galeria</h3></div><div class="case-gallery">${p.gallery.map(([id, c], i) => `
      <figure><button class="img-button" data-gallery="${p.id}" data-start="${id}" aria-label="Ampliar imagem ${i + 1}: ${esc(c)}">${p.id === 'minas-em-fragmentos' && id === 'repertorio' ? `<img src="${m(p.id, id).full}" alt="${esc(c)}" width="${m(p.id, id).w}" height="${m(p.id, id).h}" loading="lazy" decoding="async" style="object-position:0% 50%">` : thumbImage(m(p.id, id), c)}</button><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div></div>`
        : '';
  // O case abre direto no conteúdo; a capa fica na galeria, aberta no visualizador.
  return `
    <div class="case-body">
      <header class="case-head">
        ${p.id === 'titanic' ? pressMasthead : ''}
        <p class="card-kicker">${esc(p.kicker)}</p>
        <h2 id="caseTitle">${esc(p.title)}</h2>
        <p class="case-meta"><span class="case-status case-status-${p.status}">${statusLabel[p.status]}</span>${p.period ? `<span>${esc(p.period)}</span>` : ''}</p>
        <p class="lead">${esc(p.summary)}</p>
        ${p.links.length ? `<div class="case-links">${p.links.map(caseLinkHtml).join('')}</div>` : ''}
      </header>
      <div class="case-cols"><div>${blocks}</div>${aside ? `<aside class="case-aside">${aside}</aside>` : ''}</div>
      ${p.video ? `<figure class="case-video"><div class="case-block"><h3>Animação</h3></div><video poster="${esc(p.video.poster)}" muted loop playsinline preload="metadata" aria-label="${esc(p.video.caption)}"${reducedMotion ? ' controls' : ' data-autoplay'}>${p.video.light ? `<source src="${esc(p.video.light)}" type="video/mp4">` : ''}<source src="${esc(p.video.src)}" type="video/mp4"></video><figcaption>${esc(p.video.caption)}</figcaption></figure>` : ''}
      ${p.palette ? paletteWheelHtml(p.palette) : ''}
      ${gallery}
      ${referencesHtml(p.references, p.referencesTitle)}
    </div>`;
}

/* ---------- Paleta em roda 3D ----------
   As cores giram num anel horizontal; o nome e o código ficam dentro da própria cor, em "multiplicar"
   (tom mais escuro da mesma cor). Nas cores muito escuras, onde multiplicar some, o texto usa "clarear". */
const luminance = hex => {
  const v = hex.replace('#', ''), c = [0, 2, 4].map(k => parseInt(v.slice(k, k + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
};
function paletteWheelHtml(list) {
  const n = list.length, pad = x => String(x).padStart(2, '0');
  return `<div class="case-palette"><div class="case-block"><h3>Paleta cromática</h3></div>
    <div class="pal-wheel" tabindex="0" role="group" aria-roledescription="roda de cores" aria-label="Paleta cromática, ${n} cores. Arraste para girar.">
      <ul class="pal-ring">${list.map(([name, hex], i) => `<li class="${luminance(hex) < .06 ? 'is-dark' : ''}" style="--c:${esc(hex)}" data-i="${i}" data-hex="${esc(hex.toUpperCase())}" data-name="${esc(name)}"><span class="pal-num">${pad(i + 1)}/${pad(n)}</span><b>${esc(name)}</b><code>${esc(hex.toUpperCase())}</code></li>`).join('')}</ul>
    </div></div>`;
}
function setupPaletteWheel(root) {
  const wheel = $('.pal-wheel', root); if (!wheel) return;
  const ring = $('.pal-ring', wheel), items = [...ring.children], n = items.length, step = 360 / n;
  let rot = 0, vel = 0, drag = null, raf = 0, target = 0, idle = !reducedMotion, moved = false, front = -1, last = performance.now();
  const layout = () => {
    // Raio pela largura do case: o anel vai quase de um canto a outro; a perspectiva acompanha o raio.
    const w = items[0].offsetWidth, r = Math.round(Math.max(w / 2 / Math.tan(Math.PI / n) * 1.05, wheel.clientWidth * .6));
    // Com perspectiva de 2,6 raios, as laterais do anel chegam a ~43% da largura para cada lado.
    wheel.style.setProperty('--r', `${r}px`); wheel.style.perspective = `${Math.round(r * 2.6)}px`;
    items.forEach((li, i) => { li.style.transform = `rotateY(${i * step}deg) translateZ(${r}px)`; });
  };
  const render = () => {
    ring.style.transform = `translateZ(calc(var(--r) * -1)) rotateX(-4.5deg) rotateY(${-rot}deg)`;
    let best = 0, bestA = 999;
    items.forEach((li, i) => {
      const a = ((i * step - rot) % 360 + 540) % 360 - 180, k = (Math.cos(a * Math.PI / 180) + 1) / 2;
      li.style.opacity = (.2 + .8 * k ** 1.4).toFixed(3);
      li.style.filter = `brightness(${(.5 + .5 * k).toFixed(3)})`;
      if (Math.abs(a) < bestA) { bestA = Math.abs(a); best = i; }
    });
    if (best !== front) {
      items[front]?.classList.remove('is-front'); front = best; items[front].classList.add('is-front');
    }
  };
  const tick = t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t; raf = 0;
    if (!wheel.isConnected) return; // o case foi fechado ou trocado
    if (drag) { render(); return; }
    if (idle) { rot += 3 * dt; target = rot; } // giro lento até o primeiro toque
    else if (Math.abs(vel) > .02) { const f = dt * 60; rot += vel * f; vel *= Math.pow(.93, f); if (Math.abs(vel) <= .02) target = Math.round(rot / step) * step; } // inércia medida no tempo, igual em qualquer taxa de quadros
    else { const d = target - rot; rot += Math.abs(d) < .05 ? d : d * Math.min(1, dt * 9); }
    render();
    if (idle || Math.abs(vel) > .02 || Math.abs(target - rot) > .01) raf = requestAnimationFrame(tick);
  };
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const stopIdle = () => { idle = false; };
  const turnTo = k => { stopIdle(); vel = 0; target = (Math.round(rot / step) + k) * step; go(); };
  wheel.addEventListener('pointerdown', e => {
    stopIdle(); vel = 0; moved = false; drag = { x: e.clientX, r: rot, t: performance.now(), lx: e.clientX };
    wheel.setPointerCapture?.(e.pointerId); wheel.classList.add('is-dragging');
  });
  wheel.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) moved = true;
    const k = 360 / (Math.PI * 2 * parseFloat(getComputedStyle(wheel).getPropertyValue('--r')));
    const nt = performance.now(); vel = -(e.clientX - drag.lx) * k * Math.min(1, 16 / Math.max(1, nt - drag.t)); drag.lx = e.clientX; drag.t = nt;
    rot = drag.r - dx * k; go();
  });
  const end = e => {
    if (!drag) return; drag = null; wheel.classList.remove('is-dragging');
    if (!moved) {
      // Toque sem arrastar: na cor da frente, copia o código; nas outras, gira até ela.
      // Com a captura do ponteiro, o alvo do evento é a roda: o box tocado é o que está sob o dedo.
      const li = document.elementFromPoint(e.clientX, e.clientY)?.closest('.pal-ring > li');
      if (li && li.classList.contains('is-front')) navigator.clipboard?.writeText(li.dataset.hex).then(() => showToast(`${li.dataset.name}: ${li.dataset.hex} copiado.`)).catch(() => {});
      else if (li) { const i = +li.dataset.i; const a = ((i * step - rot) % 360 + 540) % 360 - 180; target = rot + a; vel = 0; }
    } else if (reducedMotion || Math.abs(vel) < .3) { vel = 0; target = Math.round(rot / step) * step; }
    go();
  };
  wheel.addEventListener('pointerup', end); wheel.addEventListener('pointercancel', end);
  wheel.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); turnTo(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); turnTo(-1); }
  });
  new ResizeObserver(() => { layout(); render(); }).observe(wheel);
  layout(); render(); go();
}

/* ---------- Referências e créditos ----------
   Só aparece quando o projeto tem referências documentadas (campo references em projects.js).
   Cada grupo reúne itens de mesma natureza e abre ao clicar (details/summary); item com href vira
   link para a fonte original. */
function referencesHtml(groups, title = 'Referências e créditos') {
  const list = (groups || []).filter(g => g.items?.length);
  if (!list.length) return '';
  const item = it => {
    const r = typeof it === 'string' ? { text: it } : it;
    const text = r.href
      ? `<a href="${esc(r.href)}" target="_blank" rel="noopener">${esc(r.text)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg><span class="sr-only"> (abre em nova aba)</span></a>`
      : r.links ? `<strong>${esc(r.text)}</strong>` : esc(r.text);
    // links: vários endereços de origem para o mesmo item (ex.: domínios onde a referência aparece)
    const links = r.links?.length ? `<span class="ref-links">${r.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}<span class="sr-only"> (abre em nova aba)</span></a>`).join('')}</span>` : '';
    return `<li>${text}${r.detail ? `<span class="ref-detail">${esc(r.detail)}</span>` : ''}${links}</li>`;
  };
  const total = list.reduce((n, g) => n + g.items.length, 0);
  // Primeiro toque abre o menu com os grupos; cada grupo abre a sua lista.
  return `<details class="case-refs">
      <summary class="refs-head"><span class="refs-title">${esc(title)}</span><span class="ref-count">${total} ${total === 1 ? 'fonte' : 'fontes'}</span><span class="ref-chevron" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span></summary>
      <div class="refs-groups">${list.length === 1
        // Um grupo só: os itens aparecem direto, sem um submenu que repetiria o título de cima.
        ? `<div class="ref-body ref-single"><ol>${list[0].items.map(item).join('')}</ol>${list[0].note ? `<p class="ref-note">${esc(list[0].note)}</p>` : ''}</div>`
        : list.map(g => `<details class="ref-group"><summary><span class="ref-title">${esc(g.group)}</span><span class="ref-count">${g.items.length} ${g.items.length === 1 ? 'item' : 'itens'}</span><span class="ref-chevron" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span></summary><div class="ref-body"><ol>${g.items.map(item).join('')}</ol>${g.note ? `<p class="ref-note">${esc(g.note)}</p>` : ''}</div></details>`).join('')}</div>
    </details>`;
}

function openCase(id) {
  const p = projects.find(x => x.id === id && !x.anchor);
  if (!p) return false;
  caseContent.innerHTML = caseHtml(p);
  $('#caseEgg').innerHTML = eggButton(p.egg); // brincadeira do projeto, ao lado do X
  watchCaseVideos();
  setupGalleryRows(caseContent);
  setupPaletteWheel(caseContent);
  caseDlg.classList.remove('is-closing');
  if (!caseDlg.open) {
    lastFocus = document.activeElement;
    const card = id === 'titanic' && grid.querySelector('[data-id="titanic"]');
    if (card && card.offsetHeight) {
      const rect = card.getBoundingClientRect();
      const inView = rect.top < innerHeight && rect.bottom > 0;
      returnCard = { card, top:inView ? rect.top : Math.max(84, (innerHeight - rect.height) / 2) };
      if (!inView) alignReturnCard();
      if (!card.contains(lastFocus)) lastFocus = card.querySelector('[data-case]');
    }
    caseDlg.showModal();
  }
  caseDlg.querySelector('.case-shell').scrollTop = 0;
  $('#caseClose').focus({ preventScroll:true });
  document.body.classList.add('no-scroll');
  document.title = `${p.title} | Davi Caetano Portfólio Digital`;
  return true;
}
const baseTitle = document.title;
let closing = false;
// Fecha com uma saída curta; sem movimento, fecha na hora.
function closeCase() {
  if (!caseDlg.open || closing) return;
  if (location.hash.startsWith('#/projeto/')) alignReturnCard();
  if (reducedMotion) { caseDlg.close(); return; }
  closing = true;
  stopEasterEggs(); // formigas no meio do caminho somem num fade
  caseDlg.classList.add('is-closing');
  setTimeout(() => { caseDlg.close(); caseDlg.classList.remove('is-closing'); closing = false; }, 580);
}
caseDlg.addEventListener('cancel', e => { e.preventDefault(); closeCase(); });
caseDlg.addEventListener('close', () => {
  const restore = location.hash.startsWith('#/projeto/');
  document.title = baseTitle;
  if (restore) history.pushState(null, '', location.pathname + location.search + '#projetos');
  if (!document.querySelector('dialog[open]')) document.body.classList.remove('no-scroll');
  if (restore) alignReturnCard();
  returnCard = null;
  (lastFocus && document.contains(lastFocus) ? lastFocus : grid.querySelector('[data-case]'))?.focus({ preventScroll: true });
});
$('#caseClose').addEventListener('click', closeCase);
bindEasterEggs(caseDlg);
bindPianoGallery();
// O vídeo do case roda sozinho, mudo e em repetição, como um GIF, só enquanto está visível.
// Com "reduzir movimento" ativado, fica parado com os controles à mostra. Ao fechar o case, para.
const videoIO = 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
}), { root: $('.case-shell'), threshold: .25 }) : null;
/* Galerias do case em uma fileira que desliza de lado. O degradê suave aparece só na ponta onde
   ainda há fotos e indica a continuidade. As legendas ficam para o visualizador. */
function setupGalleryRows(root) {
  $$('.case-gallery', root).forEach(g => {
    const row = document.createElement('div');
    row.className = 'gal-row';
    g.replaceWith(row); row.append(g);
    const update = () => {
      const max = g.scrollWidth - g.clientWidth - 2;
      const atStart = g.scrollLeft <= 2, atEnd = g.scrollLeft >= max;
      row.classList.toggle('has-left', !atStart);
      row.classList.toggle('has-right', !atEnd && max > 0);
    };
    g.addEventListener('scroll', update, { passive: true });
    // Com mouse, arrastar a fileira desliza para o lado (a imagem não sai "voando"); um clique sem
    // arrastar continua abrindo a foto. No toque, o deslize é o nativo do navegador.
    let d = null;
    g.addEventListener('dragstart', e => e.preventDefault());
    g.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) d = { x: e.clientX, s: g.scrollLeft, id: e.pointerId, moved: false }; });
    g.addEventListener('pointermove', e => {
      if (!d) return;
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) > 5) { d.moved = true; g.classList.add('is-dragging'); g.setPointerCapture?.(d.id); }
      if (d.moved) g.scrollLeft = d.s - dx;
    });
    const release = () => {
      if (!d) return;
      const moved = d.moved; d = null;
      if (!moved) return;
      g.classList.remove('is-dragging'); // devolve o encaixe por foto
      g.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); }, { capture: true, once: true });
      setTimeout(() => g.scrollBy({ left: 0 }), 0);
    };
    g.addEventListener('pointerup', release); g.addEventListener('pointercancel', release);
    new ResizeObserver(update).observe(g);
    update();
  });
}
function watchCaseVideos() {
  caseContent.querySelectorAll('video[data-autoplay]').forEach(v => {
    if (videoIO) videoIO.observe(v); else { v.autoplay = true; }
  });
}
caseDlg.addEventListener('close', () => caseDlg.querySelectorAll('video').forEach(v => { v.pause(); videoIO?.unobserve(v); }));
caseDlg.addEventListener('click', e => { if (e.target === caseDlg) closeCase(); });

function route() {
  const mt = location.hash.match(/^#\/projeto\/([\w-]+)/);
  if (mt) { if (!openCase(mt[1])) history.replaceState(null, '', '#projetos'); }
  else closeCase();
}
window.addEventListener('hashchange', route);

/* ---------- Menu ---------- */
const toggle = $('#menuToggle'), menu = $('#mobileMenu');
let menuTimer = 0;
function setMenu(open) {
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  clearTimeout(menuTimer); menu.classList.remove('is-closing');
  if (open || menu.hidden || reducedMotion) { menu.hidden = !open; return; }
  // Fechar: o menu sobe um pouco e some antes de sair da página.
  menu.classList.add('is-closing');
  menuTimer = setTimeout(() => { menu.hidden = true; menu.classList.remove('is-closing'); }, 320);
}
toggle.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });
matchMedia('(min-width: 1101px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

/* ---------- Rolagem: cabeçalho, progresso, navegação, linha do tempo, paralaxe ---------- */
const header = $('.site-header');
const toTop = $('#toTop');
const progress = $('#scrollProgress');
const navLinks = $$('.main-nav a');
const navIndicator = $('#navIndicator');
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
const timeline = $('#timeline');
const tlFill = $('#tlProgress');
const tlDates = $$('.tl-date');
let lastY = scrollY, ticking = false, currentNav = -2;

function moveNavIndicator(i) {
  if (!navIndicator) return;
  if (i < 0) { navIndicator.style.opacity = '0'; return; }
  const a = navLinks[i];
  const { offsetWidth, offsetLeft } = a;
  navIndicator.style.opacity = '1';
  navIndicator.style.width = `${offsetWidth}px`;
  navIndicator.style.transform = `translateX(${offsetLeft}px)`;
}

function onScroll() {
  const y = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);

  header.classList.toggle('is-scrolled', y > 24);
  const menuOpen = !menu.hidden;
  header.classList.toggle('is-hidden', !menuOpen && y > innerHeight * .6 && y > lastY + 4);
  if (y < lastY - 4) header.classList.remove('is-hidden');
  lastY = y;

  toTop.hidden = y < innerHeight * .9;

  const probe = y + innerHeight * .35;
  let cur = -1;
  sections.forEach((s, i) => { if (s && s.offsetTop <= probe) cur = i; });
  if (cur !== currentNav) {
    currentNav = cur;
    navLinks.forEach((a, i) => a.setAttribute('aria-current', i === cur ? 'true' : 'false'));
    moveNavIndicator(cur);
  }

  if (timeline) {
    const r = tlFill.parentElement.getBoundingClientRect();
    const mark = innerHeight * .6;
    const p = Math.min(1, Math.max(0, (mark - r.top) / r.height));
    tlFill.style.setProperty('--p', p.toFixed(4));
    const centers = tlDates.map(date => {
      const box = date.getBoundingClientRect();
      return box.top + box.height / 2;
    });
    tlDates.forEach((date,i) => date.parentElement.classList.toggle('is-passed', centers[i] <= mark));
  }

  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', () => { moveNavIndicator(currentNav); movePill(true); }, { passive: true });
// Ao trocar de coluna (desktop, tablet, celular), refaz a distribuição da grade.
['(max-width: 760px)', '(max-width: 1024px)'].forEach(q => matchMedia(q).addEventListener('change', () => { layoutGrid(currentFilter); movePill(true); }));

/* ---------- Revelação ao rolar ---------- */
function splitWords(el) {
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const w = document.createElement('span'); w.className = 'w';
          const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', i++);
          wi.textContent = part; w.append(wi); frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && (child.tagName === 'EM' || child.classList.contains('shine'))) {
        // Texto em degradê sobe inteiro: dividido em palavras, o navegador o esconde durante o movimento.
        const w = document.createElement('span'); w.className = 'w';
        const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', i++);
        child.replaceWith(w); wi.append(child); w.append(wi);
      } else if (child.nodeType === 1) walk(child);
    });
  };
  walk(el);
}

const revealIO = 'IntersectionObserver' in window && !reducedMotion ? new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    revealIO.unobserve(el);
    el.classList.add('is-in');
    // Depois de entrar, devolve a cada elemento as transições próprias (hover etc.).
    const type = el.dataset.reveal;
    if (el.classList.contains('will-reveal')) setTimeout(() => el.classList.remove('will-reveal'), 1700);
    else if (type === undefined || type === '' || type === 'scale') setTimeout(() => { el.removeAttribute('data-reveal'); el.classList.remove('is-in'); }, 1500);
    if (el.matches('.stats')) $$('.count-up', el).forEach(countUp);
  });
}, { rootMargin: '0px 0px -10% 0px', threshold: .12 }) : null;

function setupReveals(root = document) {
  if (!revealIO) {
    $$('.count-up', root).forEach(n => { n.textContent = n.dataset.to; });
    return;
  }
  $$('[data-reveal="lines"]', root).forEach(splitWords);
  // Elementos irmãos entram em cascata.
  $$('[data-reveal]', root).forEach(el => {
    const sibs = [...el.parentElement.children].filter(s => s.hasAttribute('data-reveal'));
    el.style.setProperty('--rd', `${Math.min(sibs.indexOf(el), 6) * 0.07}s`);
    revealIO.observe(el);
  });
}
function revealCards() {
  if (!revealIO) return;
  $$('.project-card', grid).forEach(card => {
    card.classList.add('will-reveal');
    revealIO.observe(card);
  });
  // Cartões lado a lado entram em sequência.
  let rowTop = null, k = 0;
  $$('.project-card', grid).forEach(card => {
    const t = card.offsetTop;
    k = t === rowTop ? k + 1 : 0; rowTop = t;
    card.style.setProperty('--rd', `${k * 0.12}s`);
  });
}

function countUp(el) {
  const to = +el.dataset.to, from = +(el.dataset.from || 0);
  const dur = 1400, t0 = performance.now();
  const step = t => {
    const k = Math.min(1, (t - t0) / dur);
    const e = 1 - Math.pow(1 - k, 4);
    el.textContent = Math.round(from + (to - from) * e);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Microinterações de ponteiro ---------- */
if (finePointer && !reducedMotion) {
  // Luz do hero acompanha o ponteiro.
  const hero = $('.hero');
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
    hero.style.setProperty('--my', `${e.clientY - r.top}px`);
  });

  // Luz e borda dos cartões.
  grid.addEventListener('pointermove', e => {
    const card = e.target.closest('.project-card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--cx', `${e.clientX - r.left}px`);
    card.style.setProperty('--cy', `${e.clientY - r.top}px`);
  });

  // Rótulo circular que segue o cursor sobre as capas.
  const label = $('#cursorLabel');
  let lx = -200, ly = -200, tx = -200, ty = -200, raf = null;
  const follow = () => {
    lx += (tx - lx) * .22; ly += (ty - ly) * .22;
    label.style.setProperty('--x', `${lx}px`); label.style.setProperty('--y', `${ly}px`);
    raf = Math.abs(tx - lx) + Math.abs(ty - ly) > .5 ? requestAnimationFrame(follow) : null;
  };
  addEventListener('pointermove', e => {
    tx = e.clientX; ty = e.clientY;
    // Sobre os outros links do cartão (Jogar, Código...) o rótulo some: eles não abrem o case.
    const other = e.target.closest?.('a, button');
    const target = other && !other.closest('.card-media') ? null : e.target.closest?.('[data-cursor]');
    if (target) label.textContent = target.dataset.cursor;
    label.classList.toggle('is-on', !!target);
    if (!raf) raf = requestAnimationFrame(follow);
  }, { passive: true });
  // Ao rolar sem mexer o mouse, o rótulo some (o card pode ter saído de baixo do cursor).
  addEventListener('scroll', () => label.classList.remove('is-on'), { passive: true });

  // Botões magnéticos.
  document.addEventListener('pointermove', e => {
    const b = e.target.closest?.('.magnetic');
    $$('.magnetic.is-pulled').forEach(x => { if (x !== b) { x.style.transform = ''; x.classList.remove('is-pulled'); } });
    if (!b) return;
    const r = b.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) / r.width;
    const dy = (e.clientY - r.top - r.height / 2) / r.height;
    b.classList.add('is-pulled');
    b.style.transform = `translate(${dx * 10}px, ${dy * 8}px)`;
  });
}

/* ---------- Detalhes ---------- */
const toast = $('#toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
}
$('#copyEmail').addEventListener('click', async e => {
  const btn = e.currentTarget;
  const email = btn.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    showToast('E-mail copiado. Agora é só colar.');
    const chip = $('.copy-chip', btn);
    btn.classList.add('is-copied'); chip.textContent = 'Copiado ✓';
    setTimeout(() => { btn.classList.remove('is-copied'); chip.textContent = 'Copiar'; }, 2600);
  } catch { location.href = `mailto:${email}`; }
});

// Monograma pisca de vez em quando quando alguém passa o mouse muitas vezes.
const brand = $('.brand');
let hovers = 0;
brand.addEventListener('mouseenter', () => {
  if (reducedMotion || ++hovers % 3) return;
  brand.classList.add('is-winking');
  setTimeout(() => brand.classList.remove('is-winking'), 700);
});

/* ---------- 3D sob demanda ---------- */
function whenVisible(el, cb, margin = '200px') {
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.bottom > 0 && r.top < innerHeight) { cb(); return; }
  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { io.disconnect(); cb(); }
  }, { rootMargin: margin });
  io.observe(el);
}
const webglOk = () => 'WebGLRenderingContext' in window;
const hero3D = $('#hero3DContainer');
const statue = $('#statue3DContainer');
const afterLoad = fn => {
  let done = false;
  const run = () => { if (!done) { done = true; fn(); } };
  const go = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 1500 });
    setTimeout(run, 1800);
  };
  if (document.readyState === 'complete') go();
  else { addEventListener('load', go, { once: true }); setTimeout(run, 6000); }
};
if (webglOk()) {
  afterLoad(() => whenVisible(hero3D, () => import('./viewer-glasses.js?v=contraste-17e').then(mod => mod.init(hero3D)).catch(showFallback), '0px'));
  whenVisible(statue, () => import('./viewer-statue.js?v=contraste-17e').then(mod => mod.init(statue)).catch(() => {
    $('#statueLoaderText').textContent = 'Não foi possível carregar o modelo 3D neste navegador.';
  }));
} else {
  showFallback();
  $('#statueLoaderText').textContent = 'Seu navegador não oferece WebGL, necessário para o modelo 3D.';
}
function showFallback() { hero3D?.classList.add('is-static'); }

/* ---------- Início ---------- */
const helena = projects.find(p => p.id === 'helena-3d');
if (helena && media['helena-3d']?.render) helena.anchorCover = media['helena-3d'].render;
renderFilters();
renderCards();
applyFilter('all');
setupReveals();
revealCards();
route();
onScroll();
// As fontes mudam a largura dos chips e links: reposiciona os indicadores quando chegarem.
document.fonts?.ready.then(() => { movePill(true); moveNavIndicator(currentNav); });
// Mantém os indicadores alinhados às novas dimensões dos botões na cascata REURB.
document.addEventListener('portfolio:button-morph', () => { movePill(); moveNavIndicator(currentNav); });
requestAnimationFrame(() => movePill(true));
