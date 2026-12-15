// Gera as prévias responsivas (AVIF + WebP) usadas nos cards e nas galerias dos cases.
// Os arquivos ampliados (<id>.jpg), abertos no visualizador de imagens, não são alterados.
//
// Uso: node tools/build-previews.mjs [--force]
//
// Para cada imagem de src/data/media.js:
//   <id>-w480|800|1200|1600.avif/.webp   prévias na proporção original, só para capas dos cards e
//                                         galerias de uma imagem, nas larguras até a do original;
//   <id>-thumb-480.avif/.webp e -thumb.avif  miniaturas 4:3 das galerias (480 e 800 px),
//                                         ao lado do -thumb.webp/.jpg que já existia.
// A regra das larguras é a mesma de PREVIEW_WIDTHS em src/scripts/main.js.
import sharp from 'sharp';
import { existsSync, statSync, writeFileSync, readFileSync } from 'node:fs';

export const PREVIEW_WIDTHS = [480, 800, 1200, 1600];
const force = process.argv.includes('--force');
const { default: media } = await import('../src/data/media.js');
const { projects } = await import('../src/data/projects.js');
// Larguras na proporção original só para o que é exibido assim: capas dos cards e galerias de uma imagem.
const wide = new Set(projects.flatMap(p => [p.cover && `${p.id}/${p.cover}`, p.gallery.length === 1 && `${p.id}/${p.gallery[0][0]}`]).filter(Boolean));

const AVIF = { quality: 58, effort: 3, chromaSubsampling: '4:4:4' };
const WEBP = { quality: 80, effort: 5, smartSubsample: true };
const position = { center: 'centre', top: 'north', left: 'west', right: 'east', 'top-left': 'northwest', contain: 'centre' };
let made = 0, media_changed = false;

async function write(pipeline, file, fmt) {
  if (!force && existsSync(file)) return;
  await pipeline.clone()[fmt](fmt === 'avif' ? AVIF : WEBP).toFile(file);
  made++;
}

for (const [proj, items] of Object.entries(media)) {
  for (const [id, md] of Object.entries(items)) {
    if (!md?.full || !existsSync(md.full)) continue;
    const base = md.full.replace(/\.jpg$/i, '');
    const src = sharp(md.full);

    // Prévias na proporção original.
    for (const w of wide.has(`${proj}/${id}`) ? PREVIEW_WIDTHS.filter(x => x <= md.w) : []) {
      const p = src.clone().resize({ width: w, withoutEnlargement: true });
      await write(p, `${base}-w${w}.avif`, 'avif');
      await write(p, `${base}-w${w}.webp`, 'webp');
    }

    // Miniaturas 4:3 das galerias. Quem ainda não tinha ganha o par WebP + JPEG de reserva.
    if (!md.thumb) {
      md.thumb = `${base}-thumb`;
      media_changed = true;
    }
    const pos = md.pos || 'center';
    const dom = pos === 'contain' ? (await src.clone().stats()).dominant : null;
    const thumbAt = (w, h) => pos === 'contain'
      ? src.clone().resize(w, h, { fit: 'contain', background: dom }).flatten({ background: dom })
      : src.clone().resize(w, h, { fit: 'cover', position: position[pos] || 'centre' }).flatten({ background: '#0a0a0c' });
    const t800 = thumbAt(800, 600);
    if (!existsSync(`${md.thumb}.webp`)) await write(t800, `${md.thumb}.webp`, 'webp');
    if (!existsSync(`${md.thumb}.jpg`)) { await t800.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(`${md.thumb}.jpg`); made++; }
    await write(t800, `${md.thumb}.avif`, 'avif');
    const t480 = thumbAt(480, 360);
    await write(t480, `${md.thumb}-480.avif`, 'avif');
    await write(t480, `${md.thumb}-480.webp`, 'webp');
  }
}

if (media_changed) {
  const header = readFileSync('src/data/media.js', 'utf8').split('export default')[0];
  writeFileSync('src/data/media.js', header + 'export default ' + JSON.stringify(media, null, 2) + ';\n');
}
console.log(`${made} arquivos gerados${media_changed ? '; media.js atualizado' : ''}.`);
