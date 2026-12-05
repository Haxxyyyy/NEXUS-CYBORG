import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas = document.querySelector("#cyborgCanvas");
const host = canvas?.parentElement;
if (!canvas || !host) throw new Error("Cyborg canvas was not found.");

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(0, 0.05, 7.4);

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;

scene.add(new THREE.AmbientLight(0x6edfff, 1.7));
const keyLight = new THREE.PointLight(0x54eaff, 38, 12);
keyLight.position.set(-3, 3, 4);
scene.add(keyLight);
const violetLight = new THREE.PointLight(0x796bff, 28, 10);
violetLight.position.set(3, 0, -2);
scene.add(violetLight);
const rimLight = new THREE.PointLight(0x42dfff, 30, 9);
rimLight.position.set(0, -2, 3);
scene.add(rimLight);

const subject = new THREE.Group();
scene.add(subject);

const hologramMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x52eaff, emissive: 0x087d9c, emissiveIntensity: 0.55,
  metalness: 0.58, roughness: 0.22, transparent: true, opacity: 0.27,
  transmission: 0.16, thickness: 0.4, side: THREE.DoubleSide, depthWrite: false
});
const plateMaterial = new THREE.MeshStandardMaterial({
  color: 0x102b4a, emissive: 0x063d5a, emissiveIntensity: 0.65,
  metalness: 0.86, roughness: 0.27, transparent: true, opacity: 0.82
});
const darkMaterial = new THREE.MeshStandardMaterial({
  color: 0x020916, metalness: 0.8, roughness: 0.3,
  emissive: 0x062a40, emissiveIntensity: 0.5
});
const glowMaterial = new THREE.MeshBasicMaterial({ color: 0x8df8ff });
const violetMaterial = new THREE.MeshBasicMaterial({ color: 0x9c82ff });
const lineMaterial = new THREE.MeshBasicMaterial({ color: 0x56eaff, transparent: true, opacity: 0.72 });
const softLineMaterial = new THREE.MeshBasicMaterial({ color: 0x718dff, transparent: true, opacity: 0.38 });
const strokeLineMaterial = new THREE.LineBasicMaterial({ color: 0x56eaff, transparent: true, opacity: 0.72 });
const softStrokeMaterial = new THREE.LineBasicMaterial({ color: 0x718dff, transparent: true, opacity: 0.38 });

function addMesh(geometry, material, parent = subject, position = [0, 0, 0], scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  parent.add(mesh);
  return mesh;
}
function addCurve(points, material = lineMaterial, radius = 0.008, parent = subject) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, radius, 5, false), material);
  parent.add(tube);
  return tube;
}

// The head is generated from a UV sphere whose jaw narrows toward the chin.
const headGeometry = new THREE.SphereGeometry(1, 72, 56);
const position = headGeometry.attributes.position;
for (let i = 0; i < position.count; i++) {
  const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
  const jaw = THREE.MathUtils.smoothstep(y, -0.82, 0.18);
  const width = 0.70 + jaw * 0.17;
  position.setXYZ(i, x * width, y * 1.05, z * (0.69 + jaw * 0.06));
}
headGeometry.computeVertexNormals();
const head = addMesh(headGeometry, hologramMaterial, subject, [0, 0.12, 0], [1, 1, 1]);

// Fine wireframe makes the transparent projection read as a scanned hologram.
const wire = new THREE.Mesh(headGeometry, new THREE.MeshBasicMaterial({
  color: 0x56eaff, wireframe: true, transparent: true, opacity: 0.19
}));
wire.position.copy(head.position);
subject.add(wire);

// Face plate, jawline and neck.
addMesh(new THREE.SphereGeometry(0.58, 48, 32), plateMaterial, subject, [0, -0.55, 0.27], [0.82, 0.58, 0.52]);
addMesh(new THREE.CylinderGeometry(0.28, 0.38, 0.68, 32), plateMaterial, subject, [0, -1.03, -0.02], [1, 1, 0.8]);
addMesh(new THREE.TorusGeometry(0.31, 0.025, 8, 48), lineMaterial, subject, [0, -0.82, 0.02], [1, 0.72, 1]);
addCurve([[-0.52,-0.35,0.48],[-0.4,-0.66,0.54],[0,-0.84,0.59],[0.4,-0.66,0.54],[0.52,-0.35,0.48]], lineMaterial, 0.012);

// Eyes: recessed sockets, luminous iris discs and mechanical eyelids.
for (const side of [-1, 1]) {
  const x = side * 0.285;
  addMesh(new THREE.SphereGeometry(0.17, 32, 24), darkMaterial, subject, [x, 0.18, 0.555], [1.22, 0.7, 0.36]);
  addMesh(new THREE.SphereGeometry(0.075, 28, 20), glowMaterial, subject, [x, 0.18, 0.625], [1, 0.82, 0.38]);
  addMesh(new THREE.SphereGeometry(0.027, 20, 16), darkMaterial, subject, [x, 0.18, 0.651], [1, 1, 0.5]);
  addCurve([[side*0.12,0.29,0.58],[side*0.27,0.34,0.60],[side*0.43,0.28,0.54]], lineMaterial, 0.014);
  addCurve([[side*0.12,0.07,0.57],[side*0.28,0.02,0.59],[side*0.43,0.09,0.53]], softLineMaterial, 0.009);

  // Temple-side cybernetic panels and luminous ports.
  const temple = addMesh(new THREE.BoxGeometry(0.22, 0.52, 0.16), plateMaterial, subject, [side*0.67, 0.1, 0.02]);
  temple.rotation.z = side * -0.13;
  addMesh(new THREE.CylinderGeometry(0.095, 0.095, 0.035, 32), darkMaterial, subject, [side*0.73, 0.22, 0.12], [1, 1, 0.7]);
  addMesh(new THREE.TorusGeometry(0.075, 0.012, 8, 32), violetMaterial, subject, [side*0.73, 0.22, 0.145]);
  addMesh(new THREE.SphereGeometry(0.035, 16, 12), glowMaterial, subject, [side*0.73, 0.22, 0.16]);
  addCurve([[side*0.48,0.47,0.35],[side*0.62,0.52,0.17],[side*0.77,0.35,0.1],[side*0.79,-0.16,0.1]], softLineMaterial, 0.012);
  addCurve([[side*0.75,-0.12,0.1],[side*0.66,-0.43,0.28],[side*0.45,-0.62,0.48]], lineMaterial, 0.009);
}

// Nose bridge, nose tip and mouth are deliberately graphic and synthetic.
addMesh(new THREE.ConeGeometry(0.105, 0.36, 5), plateMaterial, subject, [0, -0.02, 0.61], [0.78, 1, 0.55]);
addMesh(new THREE.SphereGeometry(0.09, 24, 16), hologramMaterial, subject, [0, -0.2, 0.65], [1.1, 0.65, 0.8]);
addCurve([[-0.2,-0.39,0.58],[-0.1,-0.42,0.61],[0,-0.43,0.62],[0.1,-0.42,0.61],[0.2,-0.39,0.58]], lineMaterial, 0.009);
addCurve([[-0.22,-0.53,0.55],[-0.1,-0.57,0.59],[0,-0.58,0.60],[0.1,-0.57,0.59],[0.22,-0.53,0.55]], softLineMaterial, 0.012);
addCurve([[-0.34,-0.72,0.47],[0,-0.78,0.55],[0.34,-0.72,0.47]], lineMaterial, 0.01);

// Crown shell seams and segmented forehead plating.
addCurve([[-0.58,0.48,0.16],[-0.42,0.88,0.1],[0,1.04,0.08],[0.42,0.88,0.1],[0.58,0.48,0.16]], lineMaterial, 0.012);
addCurve([[-0.42,0.57,0.46],[-0.2,0.66,0.55],[0,0.68,0.57],[0.2,0.66,0.55],[0.42,0.57,0.46]], softLineMaterial, 0.01);
addMesh(new THREE.BoxGeometry(0.13, 0.055, 0.035), violetMaterial, subject, [0, 0.82, 0.43]);
for (const side of [-1, 1]) {
  addMesh(new THREE.BoxGeometry(0.18, 0.06, 0.035), plateMaterial, subject, [side*0.36, 0.66, 0.42], [1, 1, 0.7]);
  addMesh(new THREE.SphereGeometry(0.025, 12, 10), glowMaterial, subject, [side*0.43, 0.51, 0.5]);
}

// Side ear discs and small exposed mechanical struts.
for (const side of [-1, 1]) {
  addMesh(new THREE.CylinderGeometry(0.18, 0.18, 0.09, 40), plateMaterial, subject, [side*0.78, -0.02, 0], [1, 1, 0.72]);
  addMesh(new THREE.TorusGeometry(0.14, 0.014, 8, 40), lineMaterial, subject, [side*0.79, -0.02, 0.055], [1, 1, 0.8]);
  addMesh(new THREE.SphereGeometry(0.055, 20, 16), violetMaterial, subject, [side*0.8, -0.02, 0.07]);
  for (let j = 0; j < 3; j++) {
    addMesh(new THREE.BoxGeometry(0.035, 0.18, 0.035), lineMaterial, subject, [side*(0.78 + j*0.045), -0.42, 0.04], [1, 1, 1]);
  }
}

// A slim translucent scan plane travels vertically over the face.
const scanMaterial = new THREE.MeshBasicMaterial({ color: 0x55f4ff, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
const scanBeam = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.035), scanMaterial);
scanBeam.position.set(0, -1.05, 0.74);
subject.add(scanBeam);
const scanEdge = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.008), new THREE.MeshBasicMaterial({ color: 0xa5fbff, transparent: true, opacity: 0.82 }));
scanEdge.position.set(0, -1.05, 0.755);
subject.add(scanEdge);

// Floating holographic orbit rings and axis guides.
const rig = new THREE.Group();
subject.add(rig);
for (let i = 0; i < 3; i++) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.24 + i*0.12, 0.0035, 5, 160),
    i === 1 ? softLineMaterial : lineMaterial
  );
  ring.rotation.x = Math.PI / 2 + i * 0.22;
  ring.rotation.y = i * 0.85;
  rig.add(ring);
}
const axisGeometry = new THREE.BufferGeometry().setFromPoints([
  new THREE.Vector3(-1.65,0,0), new THREE.Vector3(1.65,0,0),
  new THREE.Vector3(0,-1.85,0), new THREE.Vector3(0,1.85,0)
]);
rig.add(new THREE.LineSegments(axisGeometry, softStrokeMaterial));

// Dust-like particles drift around the projection.
const particleCount = 420;
const particlePositions = new Float32Array(particleCount * 3);
const particleSpeeds = new Float32Array(particleCount);
for (let i = 0; i < particleCount; i++) {
  const radius = 1.05 + Math.random() * 1.55;
  const angle = Math.random() * Math.PI * 2;
  particlePositions[i*3] = Math.cos(angle) * radius;
  particlePositions[i*3+1] = (Math.random() - 0.5) * 3.4;
  particlePositions[i*3+2] = (Math.random() - 0.5) * 1.6;
  particleSpeeds[i] = 0.12 + Math.random() * 0.3;
}
const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
const particlePoints = new THREE.Points(particleGeometry, new THREE.PointsMaterial({
  color: 0x63eaff, size: 0.014, transparent: true, opacity: 0.72,
  blending: THREE.AdditiveBlending, depthWrite: false
}));
scene.add(particlePoints);

// Small floating data ticks, arranged like a subtle diagnostic halo.
const ticks = new THREE.Group();
scene.add(ticks);
for (let i = 0; i < 64; i++) {
  const angle = (i / 64) * Math.PI * 2;
  const inner = 2.05, outer = inner + (i % 4 === 0 ? 0.13 : 0.055);
  const points = [
    new THREE.Vector3(Math.cos(angle)*inner, Math.sin(angle)*inner*0.78, -0.1),
    new THREE.Vector3(Math.cos(angle)*outer, Math.sin(angle)*outer*0.78, -0.1)
  ];
  ticks.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), i % 4 === 0 ? strokeLineMaterial : softStrokeMaterial));
}

const pointer = { x: 0, y: 0 };
const targetRotation = { x: 0, y: 0 };
let width = 1, height = 1;
let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function resize() {
  const rect = host.getBoundingClientRect();
  width = Math.max(1, rect.width);
  height = Math.max(1, rect.height);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.position.z = width < 700 ? 8.1 : 7.4;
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
host.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; });

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  const motion = reducedMotion ? 0 : 1;
  targetRotation.y = pointer.x * 0.42;
  targetRotation.x = pointer.y * 0.18;
  subject.rotation.y += (targetRotation.y + Math.sin(elapsed * 0.32) * 0.035 * motion - subject.rotation.y) * 0.035;
  subject.rotation.x += (targetRotation.x - subject.rotation.x) * 0.035;
  subject.position.y = Math.sin(elapsed * 0.7) * 0.035 * motion;
  rig.rotation.y = elapsed * 0.08 * motion;
  rig.rotation.z = elapsed * 0.025 * motion;
  scanBeam.position.y = -1.05 + ((elapsed * 0.62) % 2.1);
  scanEdge.position.y = scanBeam.position.y + 0.012;
  keyLight.intensity = 34 + Math.sin(elapsed * 1.6) * 4;
  const positions = particleGeometry.attributes.position.array;
  for (let i = 0; i < particleCount; i++) {
    positions[i*3+1] += particleSpeeds[i] * 0.0025 * motion;
    if (positions[i*3+1] > 1.9) positions[i*3+1] = -1.9;
  }
  particleGeometry.attributes.position.needsUpdate = true;
  particlePoints.rotation.y = elapsed * 0.018 * motion;
  ticks.rotation.z = elapsed * 0.012 * motion;
  renderer.render(scene, camera);
}
animate();

document.addEventListener("visibilitychange", () => {
  if (document.hidden) clock.stop();
  else clock.start();
});
