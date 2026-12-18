// Helena Antipoff: modelo real (helena-antipoff.glb, derivado do OBJ original).
// Modos Sólido, Malha e Pontos usam a mesma geometria verdadeira.
import {
  DirectionalLight, HemisphereLight, MeshStandardMaterial, MeshBasicMaterial, PointsMaterial, Points,
  Vector3, OrbitControls, Box3, Sphere,
} from '../vendor/three-bundle.min.js';
import { createStage, paintTint, loadGLB, normalize, contactShadow, fitDistance } from './three-common.js?v=contraste-17e';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function init(container) {
  const bar = document.getElementById('statueProgress');
  const text = document.getElementById('statueLoaderText');
  const hint = document.getElementById('statueHint');
  text.textContent = 'Carregando o modelo 3D…';

  const { scene, camera, renderer, setFrame, start } = createStage(container, { fov: 32 });
  const hemi = new HemisphereLight(0xe5eeee, 0x15262c, 0.6); scene.add(hemi);
  const key = new DirectionalLight(0xfff1dc, 2.4); key.position.set(3, 5, 4); scene.add(key);
  const rim = new DirectionalLight(0x4f9e94, 2.2); rim.position.set(-4, 2, -3); scene.add(rim); // contraluz azul-petróleo
  const kick = new DirectionalLight(0x75c6bb, 0.7); kick.position.set(-3, -1, 3); scene.add(kick);

  const url = new URL('../../assets/models/helena-antipoff/helena-antipoff.glb', import.meta.url).href;
  const gltf = await loadGLB(url, e => {
    if (e.lengthComputable) {
      const p = Math.round(e.loaded / e.total * 100);
      bar.style.width = p + '%';
      text.textContent = `Carregando o modelo 3D… ${p}%`;
    }
  });
  const root = gltf.scene;
  let mesh;
  root.traverse(o => { if (o.isMesh && !mesh) mesh = o; });
  const { size } = normalize(root, 2.4);
  scene.add(root);
  const shadow = contactShadow(size.x * 1.6, size.z * 1.6, 0.7);
  shadow.position.y = -size.y / 2 - 0.01;
  scene.add(shadow);

  // Materiais dos três modos.
  const solid = new MeshStandardMaterial({ color: 0x7d5f45, metalness: 0.6, roughness: 0.4, envMapIntensity: 0.9 });
  const wire = new MeshBasicMaterial({ color: 0x75c6bb, wireframe: true, transparent: true, opacity: 0.35 });
  const pts = new Points(mesh.geometry, new PointsMaterial({ color: 0xb8e2dc, size: 0.006, sizeAttenuation: true, transparent: true, opacity: 0.9, depthWrite: false }));
  pts.visible = false;
  // Identidades dos cases: luzes de contorno, malha e pontos acompanham a interface; o bronze não muda.
  paintTint(hemi.color, { minas: 0xfce9d6, reurb: 0xfff5e8 }); paintTint(hemi.groundColor, { minas: 0x12365b, reurb: 0xd9c6b0 });
  paintTint(rim.color, { minas: 0xe10369, reurb: 0x474170 }); paintTint(kick.color, { minas: 0xffc301, reurb: 0xc65b0e });
  paintTint(wire.color, { minas: 0xffc301, reurb: 0xc14423, titanic: 0x624831 }); paintTint(pts.material.color, { minas: 0xf7db94, reurb: 0xe3dfea, titanic: 0x64472f });
  mesh.parent.add(pts);
  pts.position.copy(mesh.position); pts.quaternion.copy(mesh.quaternion); pts.scale.copy(mesh.scale);
  mesh.material = solid;

  // Câmera e controles.
  const box = new Box3().setFromObject(root);
  const sphere = box.getBoundingSphere(new Sphere());
  const target = new Vector3(0, 0, 0);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.autoRotate = !reduced;
  controls.autoRotateSpeed = 1.2;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = Math.PI / 2 + 0.15;
  const homePosition = () => {
    const d = fitDistance(camera, sphere.radius, 1.05);
    controls.minDistance = d * 0.35;
    controls.maxDistance = d * 1.8;
    return new Vector3(.25 * d, .12 * d, d);
  };
  camera.position.copy(homePosition());
  controls.target.copy(target);
  controls.update();
  let restUntil = 0, returning = null;
  controls.addEventListener('start', () => {
    returning = null;
    restUntil = 0;
    controls.autoRotate = false;
    hint.classList.add('is-hidden');
  });
  controls.addEventListener('end', () => { restUntil = performance.now() + 3000; });

  function resetView() {
    const from = camera.position.clone(), to = homePosition();
    controls.autoRotate = false;
    restUntil = 0;
    // Consome a inércia do último gesto sem exibir esse quadro intermediário.
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = true;
    camera.position.copy(from);
    controls.target.copy(target);
    controls.update();
    const azimuth = Math.atan2(from.x, from.z);
    const delta = Math.atan2(to.x, to.z) - azimuth;
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
    const polar = v => Math.atan2(Math.hypot(v.x, v.z), v.y);
    const tilt = polar(to) - polar(from);
    const zoom = Math.log(to.length() / from.length());
    const duration = Math.min(1250, 520 + Math.hypot(turn, tilt, zoom) * 240);
    returning = { start: performance.now(), duration, azimuth, turn, polar: polar(from),
      tilt, radius: from.length(), zoom, to };
    if (reduced) {
      camera.position.copy(to);
      controls.update();
      returning = null;
    }
    start();
  }
  document.getElementById('statueReset').addEventListener('click', resetView);
  document.querySelectorAll('[data-mode]').forEach(btn => btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    document.querySelectorAll('[data-mode]').forEach(b => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on);
    });
    mesh.visible = mode !== 'points';
    pts.visible = mode === 'points';
    mesh.material = mode === 'wireframe' ? wire : solid;
    shadow.visible = mode === 'solid';
    start();
  }));

  // Só inicia a transição depois de desenhar a escultura, mesmo com o GLB em cache.
  scene.onAfterRender = () => {
    delete scene.onAfterRender;
    requestAnimationFrame(() => container.classList.add('is-ready'));
  };
  setFrame(t => {
    const ink = globalThis.portfolioPaint?.mix('titanic') || 0;
    wire.opacity = .35 - .18 * ink;
    // Na edição em papel, as linhas sobrepostas acumulam tinta nas áreas densas.
    pts.material.opacity = .9 - .48 * ink - .12 * (globalThis.portfolioPaint?.mix('reurb') || 0);
    if (returning) {
      const r = returning;
      const u = Math.max(0, Math.min(1, (t - r.start) / r.duration));
      const k = u * u * u * (10 + u * (-15 + 6 * u));
      // Percorre o arco da órbita, sem atravessar o modelo quando visto de costas.
      camera.position.setFromSphericalCoords(r.radius * Math.exp(r.zoom * k),
        r.polar + r.tilt * k, r.azimuth + r.turn * k);
      if (u === 1) {
        camera.position.copy(r.to);
        returning = null;
        restUntil = t + 3000;
      }
    } else if (!reduced && !controls.autoRotate && restUntil && t > restUntil) controls.autoRotate = true;
    controls.update();
  });
}


