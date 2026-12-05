import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";

const canvas = document.querySelector("#cyborgCanvas");
const host = canvas?.parentElement;
if (!canvas || !host) throw new Error("Cyborg canvas was not found.");

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
camera.position.set(0, 0.02, 2.85);

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
  powerPreference: "high-performance"
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

scene.add(new THREE.HemisphereLight(0x9cecff, 0x071020, 2.1));

const keyLight = new THREE.DirectionalLight(0xd9faff, 3.8);
keyLight.position.set(-3.5, 4.5, 5);
scene.add(keyLight);

const cyanRim = new THREE.PointLight(0x16dfff, 42, 8);
cyanRim.position.set(2.8, 1.2, -1.5);
scene.add(cyanRim);

const violetRim = new THREE.PointLight(0x7668ff, 28, 7);
violetRim.position.set(-2.8, -0.8, -1.2);
scene.add(violetRim);

const faceFill = new THREE.PointLight(0x8cefff, 14, 5);
faceFill.position.set(0.2, 0.2, 2.4);
scene.add(faceFill);

const subject = new THREE.Group();
scene.add(subject);

const effects = new THREE.Group();
scene.add(effects);

const cyanLine = new THREE.LineBasicMaterial({
  color: 0x63edff,
  transparent: true,
  opacity: 0.62
});
const violetLine = new THREE.LineBasicMaterial({
  color: 0x8c7bff,
  transparent: true,
  opacity: 0.34
});
const glow = new THREE.MeshBasicMaterial({
  color: 0x66efff,
  transparent: true,
  opacity: 0.12,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  side: THREE.DoubleSide
});

// Soft cone volumes create the impression of light travelling through haze.
for (let i = 0; i < 3; i++) {
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(0.34 + i * 0.17, 3.8, 32, 1, true),
    glow.clone()
  );
  beam.position.set((i - 1) * 0.72, 0.12, -0.72 - i * 0.18);
  beam.rotation.z = (i - 1) * -0.12;
  effects.add(beam);
}

const scan = new THREE.Mesh(
  new THREE.PlaneGeometry(2.6, 0.018),
  new THREE.MeshBasicMaterial({
    color: 0xa9faff,
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
scan.position.set(0, -0.72, 0.95);
effects.add(scan);

const scanHalo = new THREE.Mesh(
  new THREE.PlaneGeometry(2.8, 0.12),
  new THREE.MeshBasicMaterial({
    color: 0x24dfff,
    transparent: true,
    opacity: 0.075,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
scanHalo.position.copy(scan.position);
effects.add(scanHalo);

const orbitRig = new THREE.Group();
effects.add(orbitRig);
for (let i = 0; i < 3; i++) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.34 + i * 0.13, 0.003, 5, 180),
    i === 1 ? violetLine : cyanLine
  );
  ring.rotation.x = Math.PI / 2 + i * 0.25;
  ring.rotation.y = i * 0.8;
  orbitRig.add(ring);
}

const particleCount = 300;
const particlePositions = new Float32Array(particleCount * 3);
const particleVelocity = new Float32Array(particleCount);
for (let i = 0; i < particleCount; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 1.15 + Math.random() * 1.35;
  particlePositions[i * 3] = Math.cos(angle) * radius;
  particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 3.3;
  particlePositions[i * 3 + 2] = -0.8 + Math.random() * 1.8;
  particleVelocity[i] = 0.08 + Math.random() * 0.22;
}
const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
const particles = new THREE.Points(
  particleGeometry,
  new THREE.PointsMaterial({
    color: 0x7befff,
    size: 0.012,
    transparent: true,
    opacity: 0.68,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
effects.add(particles);

const loader = new GLTFLoader();
let modelReady = false;
let modelRoot = null;

// CC0 model: full-body sci-fi cyborg, framed as a tight head-and-shoulders portrait.
const MODEL_URL = "https://cdn.mint.gg/owned-artifacts/5634572869f7f5bc10576db80ce7a68c53bcb9d9d442a9b8b3bb6d684a7d1fe4";

loader.load(
  MODEL_URL,
  gltf => {
    modelRoot = gltf.scene;
    modelRoot.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(modelRoot);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());

    // Preserve proportions, then move the camera crop up to the face.
    const scale = 2.35 / Math.max(size.y, 0.001);
    modelRoot.scale.setScalar(scale);
    modelRoot.position.x = -center.x * scale;
    modelRoot.position.y = -(bounds.max.y - size.y * 0.22) * scale;
    modelRoot.position.z = -center.z * scale;

    modelRoot.traverse(object => {
      if (!object.isMesh) return;
      object.castShadow = false;
      object.receiveShadow = false;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      object.material = materials.map(source => {
        const material = source.clone();
        if ("emissive" in material) {
          material.emissive = new THREE.Color(0x061a2b);
          material.emissiveIntensity = 0.22;
        }
        if ("envMapIntensity" in material) material.envMapIntensity = 1.35;
        return material;
      });
      if (Array.isArray(object.material) && object.material.length === 1) {
        object.material = object.material[0];
      }
    });

    subject.add(modelRoot);
    modelReady = true;
    const status = document.querySelector(".live-text");
    if (status) status.textContent = "● ASSET ONLINE";
  },
  undefined,
  error => {
    console.error("NEXUS cyborg asset failed to load:", error);
    const status = document.querySelector(".live-text");
    if (status) status.textContent = "● PROJECTION OFFLINE";
    canvas.classList.add("asset-failed");
  }
);

const pointer = { x: 0, y: 0 };
let width = 1;
let height = 1;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function resize() {
  const rect = host.getBoundingClientRect();
  width = Math.max(1, rect.width);
  height = Math.max(1, rect.height);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.fov = width < 700 ? 34 : 30;
  camera.position.z = width < 700 ? 3.3 : 2.85;
  camera.updateProjectionMatrix();
}
resize();
const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(host);

host.addEventListener("pointermove", event => {
  const rect = host.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
});
host.addEventListener("pointerleave", () => {
  pointer.x = 0;
  pointer.y = 0;
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const time = clock.getElapsedTime();
  const motion = reducedMotion ? 0 : 1;

  subject.rotation.y += (pointer.x * 0.24 + Math.sin(time * 0.24) * 0.035 * motion - subject.rotation.y) * 0.025;
  subject.rotation.x += (pointer.y * 0.075 - subject.rotation.x) * 0.025;
  subject.position.y = Math.sin(time * 0.55) * 0.018 * motion;

  // Slow camera drift gives the portrait a deliberate film-shot quality.
  camera.position.x += (Math.sin(time * 0.19) * 0.075 * motion - camera.position.x) * 0.012;
  camera.position.y += (Math.cos(time * 0.16) * 0.035 * motion - camera.position.y) * 0.012;
  camera.lookAt(0, 0, 0);

  orbitRig.rotation.y = time * 0.045 * motion;
  orbitRig.rotation.z = time * 0.018 * motion;
  scan.position.y = -0.88 + ((time * 0.42) % 1.76);
  scanHalo.position.y = scan.position.y;
  cyanRim.intensity = 38 + Math.sin(time * 1.15) * 5;

  const positions = particleGeometry.attributes.position.array;
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3 + 1] += particleVelocity[i] * 0.002 * motion;
    if (positions[i * 3 + 1] > 1.85) positions[i * 3 + 1] = -1.85;
  }
  particleGeometry.attributes.position.needsUpdate = true;
  particles.rotation.y = time * 0.012 * motion;

  renderer.render(scene, camera);
}
animate();

document.addEventListener("visibilitychange", () => {
  if (document.hidden) clock.stop();
  else clock.start();
});
