// Hero: os óculos do autor (oculos.glb, convertido do OBJ original com a textura original).
// Rotação lenta automática, arraste horizontal para girar (a rolagem vertical da página continua livre)
// e um "aceno" ao tocar duas vezes.
import { DirectionalLight, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Vector3, SRGBColorSpace } from '../vendor/three-bundle.min.js';
import { createStage, paintTint, loadGLB, normalize, contactShadow, fitDistance } from './three-common.js?v=contraste-17e';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function init(container) {
  const { scene, camera, renderer, setFrame } = createStage(container, { fov: 30 });
  const key = new DirectionalLight(0xffffff, 2.2); key.position.set(2, 3, 4); scene.add(key);
  // Contraluz e preenchimento no verde-água da identidade (#75C6BB); a luz principal continua branca.
  const rim = new DirectionalLight(0x75c6bb, 2.5); rim.position.set(-3, 1, -3); scene.add(rim);
  const fill = new DirectionalLight(0xa9dcd4, 0.7); fill.position.set(-2, -1, 3); scene.add(fill);
  // Pincel de Minas: contraluz laranja do sol e preenchimento magenta. REURB: âmbar e terracota.
  paintTint(rim.color, { minas: 0xff7e05, reurb: 0xe99b25, titanic: 0xffdfad }); paintTint(fill.color, { minas: 0xf57cb2, reurb: 0xc14423, titanic: 0xfff0d6 });

  const gltf = await loadGLB(new URL('../../assets/models/oculos/oculos.glb', import.meta.url).href);
  const model = gltf.scene;
  model.traverse(o => {
    if (o.isMesh && o.material) {
      if (o.material.map) o.material.map.colorSpace = SRGBColorSpace;
      o.material.envMapIntensity = 2.2;
    }
  });
  const { size } = normalize(model, 2);
  const rig = new Group();   // gira o objeto
  const swap = new Group();  // giro e escala da troca de armação
  const hop = new Group();   // animação do aceno
  rig.add(model); swap.add(rig); hop.add(swap); scene.add(hop);
  // As duas armações compartilham a órbita e a luz. No fim da dissolução
  // só uma continua visível e os materiais recuperam seus valores originais.
  function dissolve(object) {
    const materials = new Map();
    object.traverse(o => {
      if (o.isMesh) for (const m of [o.material].flat()) {
        materials.set(m, {opacity:m.opacity, transparent:m.transparent, depthWrite:m.depthWrite});
      }
    });
    return alpha => {
      object.visible = alpha > 0;
      for (const [m, original] of materials) {
        const blend = alpha > 0 && alpha < 1;
        m.transparent = blend || original.transparent;
        m.depthWrite = !blend && original.depthWrite;
        m.opacity = original.opacity * alpha;
      }
    };
  }
  const modern = dissolve(model);
  // A órbita pausa fora da tela. A dissolução também deve contar apenas
  // quadros exibidos, sem saltar pelo tempo que o visitante passou no case.
  const newspaper = () => document.documentElement.classList.contains('titanic-theme');
  let antique, progress = Number(newspaper()), previousMix = -1;
  // Troca em giro, sem as duas armações sobrepostas: a atual dá meia volta encolhendo,
  // some no ponto mais estreito e a outra cresce completando o giro. Assim não aparece
  // o "fantasma" da armação anterior por trás da nova.
  const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  function updateStyle(dt) {
    const target = Number(newspaper());
    const step = dt / 1.1;
    progress = reduced ? target : progress + Math.max(-step, Math.min(step, target - progress));
    const mix = progress * progress * (3 - 2 * progress);
    if (mix === previousMix) return;
    if (!antique && mix > 0) {
      const round = spectacles();
      rig.add(round);
      antique = dissolve(round);
    }
    modern(1 - smooth(.4, .5, mix));
    antique?.(smooth(.5, .6, mix));
    const pinch = Math.sin(Math.PI * mix);
    swap.scale.setScalar(1 - .82 * pinch * pinch);
    swap.rotation.y = mix * Math.PI * 2;
    swap.position.y = .12 * pinch;
    shadow.material.opacity = 1 - .7 * pinch;
    // A cor acompanha a armação, inclusive ao inverter a troca a meio caminho.
    renderer.domElement.style.filter = mix ? `grayscale(${mix}) sepia(${mix * .46}) brightness(${1 - .16 * mix})` : '';
    previousMix = mix;
  }
  const shadow = contactShadow(size.x * 1.1, size.z * 1.6 + 0.4, 0.6);
  shadow.position.y = -size.y / 2 - 0.25;
  scene.add(shadow);

  const r = Math.hypot(size.x, size.y, size.z) / 2;
  // Enquadra pela caixa real dos óculos: em palcos largos, eles ocupam a largura disponível
  // sem cortar a rotação nem o "aceno"; em palcos quadrados o resultado é o mesmo de antes.
  const place = () => {
    const vF = camera.fov * Math.PI / 180;
    const hF = 2 * Math.atan(Math.tan(vF / 2) * camera.aspect);
    const rh = Math.hypot(size.x, size.z) / 2;
    const rv = size.y / 2 + 0.35;
    const d = Math.max(rh * 1.05 / Math.tan(hF / 2), rv * 1.25 / Math.tan(vF / 2), fitDistance(camera, r, 1.12) * 0.55) + rh * 0.35;
    camera.position.set(0, 0.35, d); camera.lookAt(0, -0.22, 0);
  };
  place();
  new ResizeObserver(place).observe(container);

  // Interação: arraste com ponteiro.
  let dragging = false, lastX = 0, lastY = 0, velocity = 0, tiltTarget = 0, idleUntil = 0;
  rig.rotation.y = -0.6;
  const el = container;
  el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; el.setPointerCapture?.(e.pointerId); });
  el.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    rig.rotation.y += dx * 0.01;
    velocity = dx * 0.01;
    if (e.pointerType === 'mouse') tiltTarget = Math.max(-0.5, Math.min(0.5, tiltTarget + dy * 0.006));
  });
  const end = () => { if (dragging) { dragging = false; idleUntil = performance.now() + 1800; } };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('pointerleave', end);

  // Aceno: pulinho com meia volta (duplo clique ou toque duplo).
  let waveStart = -1;
  const wave = () => { if (waveStart < 0) waveStart = performance.now(); };
  el.addEventListener('dblclick', wave);
  let lastTap = 0;
  el.addEventListener('pointerup', e => {
    if (e.pointerType !== 'touch') return;
    const now = performance.now();
    if (now - lastTap < 320) wave();
    lastTap = now;
  });
  // Teclado: o contêiner recebe foco e responde às setas.
  el.tabIndex = 0;
  el.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { rig.rotation.y -= 0.25; idleUntil = performance.now() + 1800; }
    if (e.key === 'ArrowRight') { rig.rotation.y += 0.25; idleUntil = performance.now() + 1800; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wave(); }
  });

  // O primeiro quadro é idêntico à imagem de reserva (assets/images/oculos/oculos-quadro-inicial.webp):
  // mesmo ângulo, mesma altura. A rotação e a flutuação começam do zero e ganham velocidade aos poucos,
  // para a troca da imagem pelo 3D não dar salto.
  let last = -1, t0 = -1;
  setFrame(t => {
    if (t0 < 0) { t0 = t; last = t; }
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    updateStyle(dt);
    const ramp = Math.min(1, (t - t0) / 2200), ease = ramp * ramp * (3 - 2 * ramp);
    if (!dragging) {
      rig.rotation.y += velocity; velocity *= 0.92;
      if (!reduced && t > idleUntil) rig.rotation.y += dt * 0.35 * ease;
      tiltTarget *= 0.97;
    }
    rig.rotation.x += (tiltTarget - rig.rotation.x) * 0.1;
    if (waveStart >= 0) {
      const k = (t - waveStart) / 900;
      if (k >= 1 || reduced) { hop.position.y = 0; hop.rotation.z = 0; hop.rotation.y = 0; waveStart = -1; }
      else {
        hop.position.y = Math.sin(k * Math.PI) * 0.35;
        hop.rotation.y = easeInOut(k) * Math.PI * 2;
        hop.rotation.z = Math.sin(k * Math.PI * 2) * 0.12;
      }
      shadow.material.opacity = 1 - hop.position.y * 1.2;
    } else if (!reduced) {
      hop.position.y = Math.sin((t - t0) / 1400) * 0.03 * ease; // flutuação leve
    }
  });
  scene.onAfterRender = () => {
    delete scene.onAfterRender;
    requestAnimationFrame(() => container.classList.add('is-ready'));
  };
}

const easeInOut = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);



// Óculos da edição especial. Cada acabamento reúne várias superfícies
// numa única geometria indexada, sem carregar texturas ou outro GLB.
function spectacles() {
  const frame = new Group(), tau = Math.PI * 2;
  function batch(material) {
    const xyz = [], indices = [];
    function surface(rows, cols, sample) {
      const base = xyz.length / 3;
      for (let i = 0; i <= rows; i++) {
        for (let j = 0; j < cols; j++) {
          xyz.push(...sample(i / rows, tau * j / cols));
          if (!i) continue;
          const a = base + i * cols + j, b = base + i * cols + (j + 1) % cols;
          indices.push(a - cols, b - cols, a, a, b - cols, b);
        }
      }
    }
    // Transporta a seção circular ao longo do fio, inclusive na curva da orelha.
    function wire(path, radius, steps = 32) {
      let axis = new Vector3(0, 0, 1), center, u, v;
      surface(steps, 10, (t, a) => {
        if (!a) {
          center = path(t);
          const dir = path(t + .0001).sub(path(t - .0001)).normalize();
          if (Math.abs(axis.dot(dir)) > .99) axis.set(0, 1, 0);
          u = new Vector3().crossVectors(dir, axis).normalize();
          v = axis = new Vector3().crossVectors(u, dir);
        }
        const r = typeof radius === 'function' ? radius(t) : radius;
        return center.clone().addScaledVector(u, r * Math.cos(a)).addScaledVector(v, r * Math.sin(a)).toArray();
      });
    }
    function finish() {
      const geometry = new PlaneGeometry(1, 1, xyz.length / 6 - 1, 1);
      geometry.deleteAttribute('uv');
      geometry.attributes.position.array.set(xyz);
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      frame.add(new Mesh(geometry, new MeshStandardMaterial({side:2, ...material})));
    }
    return { wire, surface, finish };
  }
  const brass = batch({color:0x875528, metalness:.72, roughness:.32, emissive:0x583c23, emissiveIntensity:.55});
  const trim = batch({color:0xd6a366, metalness:.7, roughness:.25, emissive:0x926438, emissiveIntensity:.45});
  const glass = batch({color:0xbba584, metalness:.5, roughness:.12, transparent:true, opacity:.21, depthWrite:false});
  for (const sign of [-1,1]) {
    const ring = (r,z) => t => new Vector3(sign*.478+r*Math.cos(t*tau), r*Math.sin(t*tau), z);
    brass.wire(ring(.384,.73), .021, 88);
    trim.wire(ring(.386,.748), .006, 88);
    glass.surface(10, 72, (t,a) => [sign*.478+.38*t*Math.cos(a), .38*t*Math.sin(a), .73+.044*(1-t*t)]);
    const hinge = t => new Vector3(sign*(.846+.105*t), .045, .73-.045*t*t);
    brass.wire(hinge, .029, 10);
    trim.wire(t => new Vector3(sign*.941, .045+.082*(t-.5), .694), t=>.026+.007*Math.cos(t*tau), 12);
    brass.wire(t => new Vector3(sign*(.94+.027*Math.sin(t*Math.PI)), .045-.045*t, .69-1.29*t), t=>.012+.011*(1-t)**7, 20);
    for (const z of [.605,.57,.535]) trim.wire(t => new Vector3(sign*(.942+.06*(.69-z)),.042,z-.014*t), .021, 2);
    brass.wire(t => new Vector3(sign*(.94-.11*t*t), .19*(Math.cos(t*2.32)-1), -.6-.22*Math.sin(t*2.32)), t=>.013+.007*Math.sin(t*Math.PI), 30);
    const pad = t => new Vector3(sign*(.117+.043*t), -.02-.15*t, .72-.088*Math.sin(t*2.2));
    trim.wire(pad, t=>.009+.021*Math.sin(t*Math.PI), 14);
  }
  brass.wire(t => new Vector3(.26*(t-.5),.136+.073*Math.sin(Math.PI*t),.73+.066*Math.sin(Math.PI*t)), .019);
  trim.wire(t => new Vector3(.1*(t-.5),.21-.052*(t-.5)**2,.796-.05*(t-.5)**2), .021, 12);
  brass.finish(); trim.finish(); glass.finish();
  return frame;
}
