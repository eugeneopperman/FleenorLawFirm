/* ============================================================
   Hero — Blue Ridge contour lines (Three.js)
   A quiet, ink-on-paper ridge landscape: a nod to Bristol and
   the I-81 corridor. Drifts slowly; tilts gently with the mouse.
   ============================================================ */
import * as THREE from "three";

const mount = document.querySelector(".hero__canvas");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (mount) {
  try {
    init(mount);
  } catch (err) {
    // No WebGL — the paper background stands on its own.
    mount.style.display = "none";
  }
}

function init(mount) {
  const PAPER = new THREE.Color("#f8f4ec");
  const INK = new THREE.Color("#3a342c");

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(PAPER, 6, 30);

  const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 100);
  camera.position.set(0, 2.4, 9.5);
  camera.lookAt(0, 0.4, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(mount.clientWidth, mount.clientHeight);
  mount.appendChild(renderer.domElement);

  // --- ridge field -------------------------------------------------
  // Layered sine "noise" — deterministic, dependency-free, mountain-ish.
  function ridgeHeight(x, z, t) {
    return (
      Math.sin(x * 0.32 + z * 0.6 + t * 0.18) * 0.55 +
      Math.sin(x * 0.81 - z * 0.35 + t * 0.11) * 0.32 +
      Math.sin(x * 1.7 + z * 1.1 - t * 0.07) * 0.14 +
      Math.cos(x * 0.13 - z * 0.22) * 0.7
    ) * Math.max(0.25, 1 - Math.abs(x) / 26);
  }

  const LINES = 34;       // contour lines receding into fog
  const POINTS = 220;     // resolution per line
  const WIDTH = 36;
  const DEPTH_STEP = 0.62;

  const group = new THREE.Group();
  const lines = [];

  for (let i = 0; i < LINES; i++) {
    const z = -i * DEPTH_STEP + 2;
    const positions = new Float32Array(POINTS * 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const fade = 1 - i / LINES;
    const material = new THREE.LineBasicMaterial({
      color: INK,
      transparent: true,
      opacity: 0.12 + fade * 0.38,
    });

    const line = new THREE.Line(geometry, material);
    group.add(line);
    lines.push({ line, z, positions });
  }
  scene.add(group);

  function updateLines(t) {
    for (const { line, z, positions } of lines) {
      for (let p = 0; p < POINTS; p++) {
        const x = (p / (POINTS - 1) - 0.5) * WIDTH;
        positions[p * 3] = x;
        positions[p * 3 + 1] = ridgeHeight(x, z, t) - 1.1;
        positions[p * 3 + 2] = z;
      }
      line.geometry.attributes.position.needsUpdate = true;
    }
  }
  updateLines(0);

  // --- mouse parallax ----------------------------------------------
  let targetRX = 0, targetRY = 0, curRX = 0, curRY = 0;
  if (!reduceMotion) {
    window.addEventListener("pointermove", (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetRY = nx * 0.06;
      targetRX = ny * 0.035;
    });
  }

  // --- render loop --------------------------------------------------
  const clock = new THREE.Clock();
  let inView = true;
  let frameId = null;

  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView && frameId === null) loop();
  });
  io.observe(mount);

  function loop() {
    if (!inView) { frameId = null; return; }
    frameId = requestAnimationFrame(loop);
    const t = reduceMotion ? 0 : clock.getElapsedTime();
    if (!reduceMotion) updateLines(t);
    curRX += (targetRX - curRX) * 0.04;
    curRY += (targetRY - curRY) * 0.04;
    group.rotation.x = curRX;
    group.rotation.y = curRY;
    renderer.render(scene, camera);
  }
  loop();

  // --- resize -------------------------------------------------------
  window.addEventListener("resize", () => {
    camera.aspect = mount.clientWidth / mount.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(mount.clientWidth, mount.clientHeight);
  });
}
