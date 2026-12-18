// Base comum dos visualizadores: renderizador com pixel ratio limitado, ajuste de tamanho,
// pausa fora da tela e utilidades de enquadramento.
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace,
  Box3, Vector3, Sphere, CanvasTexture, Mesh, PlaneGeometry, MeshBasicMaterial,
  RoomEnvironment, GLTFLoader, MeshoptDecoder,
} from '../vendor/three-bundle.min.js';

// Identidades dos cases (pincel de Minas, casinha do REURB): luzes e materiais de destaque acompanham
// a interface. As misturas (0 a 1 de cada identidade) vêm de easter-eggs.js; as cores próprias das
// peças (o bronze da estátua, a textura dos óculos) não entram aqui.
const tints = [];
export function paintTint(color, targets) {
  // Um modelo carregado depois da troca precisa receber a paleta já ativa.
  lastKey = '';
  tints.push({ color, a: color.clone(), to: Object.entries(targets).map(([k, hex]) => [k, color.clone().setHex(hex)]) });
}
let lastKey = '';
function applyTints() {
  const mix = k => globalThis.portfolioPaint?.mix(k) ?? 0;
  const w = { minas: mix('minas'), reurb: mix('reurb'), titanic: mix('titanic') }, key = `${w.minas.toFixed(4)}|${w.reurb.toFixed(4)}|${w.titanic.toFixed(4)}`;
  if (key === lastKey) return;
  lastKey = key;
  for (const t of tints) {
    let base = 1; const c = t.color; c.r = c.g = c.b = 0;
    for (const [k, b] of t.to) { const x = w[k] || 0; base -= x; c.r += b.r * x; c.g += b.g * x; c.b += b.b * x; }
    base = Math.max(0, base); c.r += t.a.r * base; c.g += t.a.g * base; c.b += t.a.b * base;
  }
}

export function createStage(container, { fov = 35 } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new PerspectiveCamera(fov, 1, 0.01, 100);

  let visible = true, frame = null, onFrame = () => {};
  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(container);
  resize();

  const loop = t => {
    frame = null;
    if (!visible || document.hidden) return;
    onFrame(t);
    applyTints();
    renderer.render(scene, camera);
    frame = requestAnimationFrame(loop);
  };
  const start = () => { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(container);
  document.addEventListener('visibilitychange', start);

  return { renderer, scene, camera, setFrame: fn => { onFrame = fn; start(); }, start };
}

export function loadGLB(url, onProgress) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  return new Promise((resolve, reject) => loader.load(url, resolve, onProgress, reject));
}

/** Centraliza o objeto na origem e o escala para que a maior dimensão valha `size`. */
export function normalize(object, size = 2) {
  const box = new Box3().setFromObject(object);
  const dim = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());
  const s = size / Math.max(dim.x, dim.y, dim.z);
  object.scale.setScalar(s);
  object.position.copy(center).multiplyScalar(-s);
  return { size: dim.multiplyScalar(s) };
}

/** Distância de câmera para enquadrar uma esfera de raio r. */
export function fitDistance(camera, r, margin = 1.15) {
  const vFov = camera.fov * Math.PI / 180;
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
  return margin * r / Math.sin(Math.min(vFov, hFov) / 2);
}

/** Sombra de contato suave (gradiente radial num plano). */
export function contactShadow(width, depth, opacity = 0.55) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, `rgba(0,0,0,${opacity})`);
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const mesh = new Mesh(new PlaneGeometry(width, depth), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export { Box3, Sphere, Vector3 };


