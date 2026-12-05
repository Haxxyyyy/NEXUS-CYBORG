/* =========================================================================
   NEXUS — cyborg portrait
   A hand-drawn synthetic-human portrait rendered on 2D canvas: wireframe
   mesh, optic implant, cortical port, scan beam and particles.
   No libraries, no external models. Respects reduced motion and pauses
   whenever the canvas is off-screen or the tab is hidden.
   ========================================================================= */

const canvas = document.getElementById("cyborgCanvas");
const host = document.getElementById("heroVisual");

if (canvas && host && canvas.getContext) {
  const ctx = canvas.getContext("2d", { alpha: true });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const view = { w: 1, h: 1, dpr: 1, cx: 0, cy: 0, scale: 1 };
  const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
  const clock = { start: performance.now() };

  /* --- Geometry (normalised units, head centred near 0,0) --------------- */
  const HEAD = new Path2D();
  HEAD.moveTo(-0.02, -0.50);
  HEAD.bezierCurveTo(-0.20, -0.51, -0.33, -0.43, -0.36, -0.30); // forehead
  HEAD.bezierCurveTo(-0.375, -0.23, -0.355, -0.15, -0.37, -0.08); // brow → bridge
  HEAD.bezierCurveTo(-0.395, -0.035, -0.455, -0.02, -0.465, 0.02); // nose
  HEAD.bezierCurveTo(-0.47, 0.05, -0.415, 0.055, -0.405, 0.075); // nostril
  HEAD.bezierCurveTo(-0.42, 0.095, -0.435, 0.105, -0.418, 0.125); // upper lip
  HEAD.bezierCurveTo(-0.405, 0.14, -0.425, 0.15, -0.408, 0.17); // lower lip
  HEAD.bezierCurveTo(-0.39, 0.205, -0.36, 0.235, -0.33, 0.285); // chin
  HEAD.bezierCurveTo(-0.29, 0.35, -0.235, 0.395, -0.16, 0.415); // jaw
  HEAD.bezierCurveTo(-0.125, 0.425, -0.105, 0.45, -0.10, 0.50); // front neck
  HEAD.lineTo(-0.38, 0.60);
  HEAD.bezierCurveTo(-0.55, 0.64, -0.70, 0.72, -0.82, 0.94); // left shoulder
  HEAD.lineTo(0.82, 0.94);
  HEAD.bezierCurveTo(0.74, 0.74, 0.56, 0.655, 0.34, 0.585); // right shoulder
  HEAD.lineTo(0.255, 0.44); // back neck
  HEAD.bezierCurveTo(0.335, 0.36, 0.40, 0.235, 0.415, 0.10);
  HEAD.bezierCurveTo(0.43, -0.06, 0.395, -0.26, 0.285, -0.38); // occiput
  HEAD.bezierCurveTo(0.19, -0.475, 0.07, -0.515, -0.02, -0.50);
  HEAD.closePath();

  /* Horizontal + vertical contour paths, built once. */
  const contourMinor = new Path2D();
  const contourAccent = new Path2D();
  let row = 0;
  for (let y = -0.52; y <= 0.94; y += 0.0225, row++) {
    const path = row % 6 === 0 ? contourAccent : contourMinor;
    path.moveTo(-0.86, y);
    path.lineTo(0.86, y);
  }
  const contourVertical = new Path2D();
  for (let i = -11; i <= 11; i++) {
    const x = i * 0.045;
    contourVertical.moveTo(x, -0.53);
    contourVertical.quadraticCurveTo(x * 1.9, -0.06, x * 1.12, 0.52);
  }

  /* Deterministic mesh points inside the silhouette. */
  function mulberry32(seed) {
    return function random() {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = 700;
  maskCanvas.height = 700;
  const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
  maskCtx.translate(350, 200);
  maskCtx.scale(350, 350);
  maskCtx.fillStyle = "#fff";
  maskCtx.fill(HEAD);
  const maskData = maskCtx.getImageData(0, 0, 700, 700).data;

  const inside = (x, y) => {
    const px = Math.round(x * 350 + 350);
    const py = Math.round(y * 350 + 200);
    if (px < 0 || py < 0 || px >= 700 || py >= 700) return false;
    return maskData[(py * 700 + px) * 4 + 3] > 120;
  };

  const random = mulberry32(48217);
  const nodes = [];
  let guard = 0;
  while (nodes.length < 170 && guard < 6000) {
    guard++;
    const x = -0.48 + random() * 0.92;
    const y = -0.51 + random() * 1.02;
    if (!inside(x, y)) continue;
    nodes.push({
      x,
      y,
      r: random() < 0.12 ? 0.0055 : 0.0018,
      phase: random() * Math.PI * 2,
      bright: random() < 0.18
    });
  }

  const links = [];
  const linkCount = new Array(nodes.length).fill(0);
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (linkCount[i] >= 3 || linkCount[j] >= 3) continue;
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      if (dx * dx + dy * dy < 0.0145) {
        links.push([i, j]);
        linkCount[i]++;
        linkCount[j]++;
      }
    }
  }
  const meshPath = new Path2D();
  links.forEach(([a, b]) => {
    meshPath.moveTo(nodes[a].x, nodes[a].y);
    meshPath.lineTo(nodes[b].x, nodes[b].y);
  });

  const particles = Array.from({ length: 54 }, () => ({
    x: -0.88 + random() * 1.76,
    y: -0.55 + random() * 1.55,
    speed: 0.006 + random() * 0.016,
    size: 0.0012 + random() * 0.0022,
    alpha: 0.15 + random() * 0.45
  }));

  /* --- Sizing ----------------------------------------------------------- */
  function resize() {
    const rect = host.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    view.w = w;
    view.h = h;
    view.dpr = dpr;
    view.cx = w * 0.5;
    view.cy = h * 0.40;
    view.scale = Math.min(w * 0.88, h * 0.66);

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";

    if (reducedMotion) draw(elapsed());
  }

  /* --- Helpers ---------------------------------------------------------- */
  const elapsed = () => (performance.now() - clock.start) / 1000;

  const smooth = (value, target, amount) => value + (target - value) * amount;

  function baseTransform() {
    const { dpr, cx, cy, scale } = view;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
  }

  /* --- Drawing ---------------------------------------------------------- */
  function drawRings(t) {
    const breathe = 1 + Math.sin(t * 0.5) * 0.012;
    ctx.save();
    ctx.rotate(-0.22 + Math.sin(t * 0.11) * 0.04);
    ctx.lineWidth = 0.7 / view.scale;

    ctx.strokeStyle = "rgba(53, 230, 255, 0.16)";
    ctx.setLineDash([0.004, 0.012]);
    ctx.beginPath();
    ctx.ellipse(0, 0.02, 0.60 * breathe, 0.235 * breathe, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(53, 230, 255, 0.12)";
    ctx.setLineDash([0.003, 0.018]);
    ctx.beginPath();
    ctx.ellipse(0, 0.02, 0.72 * breathe, 0.29 * breathe, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    /* Tick marks on the outer ring. */
    ctx.strokeStyle = "rgba(53, 230, 255, 0.26)";
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const long = i % 6 === 0;
      const x1 = Math.cos(a) * 0.61;
      const y1 = Math.sin(a) * 0.24;
      const x2 = Math.cos(a) * (0.61 + (long ? 0.022 : 0.01));
      const y2 = Math.sin(a) * (0.24 + (long ? 0.009 : 0.004));
      ctx.beginPath();
      ctx.moveTo(x1, y1 + 0.02);
      ctx.lineTo(x2, y2 + 0.02);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles(t) {
    const span = 1.55;
    const top = -0.55;
    ctx.fillStyle = "#8ff2ff";
    particles.forEach((p) => {
      const y = top + (((p.y - top - p.speed * t) % span) + span) % span;
      ctx.globalAlpha = p.alpha * (0.55 + 0.45 * Math.sin(t * 0.8 + p.x * 9));
      ctx.beginPath();
      ctx.arc(p.x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawHead(t) {
    const fill = ctx.createLinearGradient(-0.5, -0.5, 0.55, 0.95);
    fill.addColorStop(0, "rgba(18, 26, 37, 0.6)");
    fill.addColorStop(0.48, "rgba(11, 21, 33, 0.88)");
    fill.addColorStop(1, "rgba(9, 14, 21, 0.96)");
    ctx.fillStyle = fill;
    ctx.fill(HEAD);

    ctx.save();
    ctx.clip(HEAD);

    /* Contour scans */
    ctx.lineWidth = 1 / view.scale;
    ctx.strokeStyle = "rgba(53, 230, 255, 0.08)";
    ctx.stroke(contourMinor);
    ctx.strokeStyle = "rgba(53, 230, 255, 0.22)";
    ctx.stroke(contourAccent);
    ctx.strokeStyle = "rgba(53, 230, 255, 0.06)";
    ctx.stroke(contourVertical);

    /* Mesh */
    ctx.lineWidth = 0.75 / view.scale;
    ctx.strokeStyle = "rgba(53, 230, 255, 0.15)";
    ctx.stroke(meshPath);

    nodes.forEach((node) => {
      if (node.bright) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 1.6 + node.phase);
        ctx.globalAlpha = 0.3 + pulse * 0.55;
        ctx.fillStyle = "#d6f8ff";
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r * (0.85 + pulse * 0.5), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = "#7fb4c6";
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;

    /* Composite plating across the cranial shell */
    ctx.save();
    ctx.translate(0.19, -0.09);
    ctx.rotate(-0.16);
    ctx.lineWidth = 0.8 / view.scale;
    ctx.strokeStyle = "rgba(53, 230, 255, 0.22)";
    const plates = [
      [-0.02, -0.17, 0.15, 0.095],
      [0.0, -0.055, 0.19, 0.085],
      [0.025, 0.055, 0.14, 0.075]
    ];
    plates.forEach(([x, y, w, h]) => {
      ctx.fillStyle = "rgba(23, 33, 46, 0.66)";
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(150, 226, 255, 0.55)";
      ctx.beginPath();
      ctx.arc(x + 0.014, y + 0.014, 0.0028, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + w - 0.014, y + h - 0.014, 0.0028, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    /* Cooling vents along the jaw */
    ctx.strokeStyle = "rgba(53, 230, 255, 0.24)";
    ctx.lineWidth = 1.2 / view.scale;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0.20 + i * 0.028, 0.185);
      ctx.lineTo(0.20 + i * 0.028, 0.225);
      ctx.stroke();
    }

    /* Jaw seam */
    ctx.strokeStyle = "rgba(53, 230, 255, 0.38)";
    ctx.lineWidth = 0.9 / view.scale;
    ctx.setLineDash([0.01, 0.016]);
    ctx.beginPath();
    ctx.moveTo(-0.335, 0.285);
    ctx.quadraticCurveTo(-0.25, 0.40, -0.155, 0.44);
    ctx.stroke();
    ctx.setLineDash([]);

    /* Neck collar */
    ctx.strokeStyle = "rgba(120, 180, 230, 0.22)";
    ctx.beginPath();
    ctx.moveTo(-0.30, 0.575);
    ctx.lineTo(0.32, 0.545);
    ctx.stroke();

    /* Scan beam */
    const scanY = -0.55 + ((t * 0.155) % 1.5);
    const beam = ctx.createLinearGradient(0, scanY - 0.055, 0, scanY + 0.055);
    beam.addColorStop(0, "rgba(53, 230, 255, 0)");
    beam.addColorStop(0.45, "rgba(53, 230, 255, 0.10)");
    beam.addColorStop(0.5, "rgba(180, 250, 255, 0.26)");
    beam.addColorStop(0.55, "rgba(53, 230, 255, 0.10)");
    beam.addColorStop(1, "rgba(53, 230, 255, 0)");
    ctx.fillStyle = beam;
    ctx.fillRect(-0.9, scanY - 0.055, 1.8, 0.11);

    ctx.fillStyle = "rgba(190, 252, 255, 0.5)";
    ctx.fillRect(-0.9, scanY, 1.8, 0.0022);

    ctx.restore();

    /* Rim light */
    const rim = ctx.createLinearGradient(-0.5, -0.2, 0.45, 0.3);
    rim.addColorStop(0, "rgba(38, 51, 69, 0.9)");
    rim.addColorStop(0.42, "rgba(53, 230, 255, 0.95)");
    rim.addColorStop(1, "rgba(53, 230, 255, 0.3)");

    ctx.save();
    ctx.lineWidth = 1.5 / view.scale;
    ctx.strokeStyle = rim;
    ctx.shadowColor = "rgba(53, 230, 255, 0.55)";
    ctx.shadowBlur = 14;
    ctx.stroke(HEAD);
    ctx.restore();
  }

  function drawFace(t) {
    const eyeX = -0.303;
    const eyeY = -0.102;

    /* Optic */
    const glow = ctx.createRadialGradient(eyeX, eyeY, 0, eyeX, eyeY, 0.09);
    glow.addColorStop(0, "rgba(170, 250, 255, 0.85)");
    glow.addColorStop(0.35, "rgba(53, 230, 255, 0.28)");
    glow.addColorStop(1, "rgba(53, 230, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 0.09, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(190, 252, 255, 0.75)";
    ctx.lineWidth = 1 / view.scale;
    ctx.beginPath();
    ctx.moveTo(-0.372, -0.112);
    ctx.quadraticCurveTo(eyeX, -0.152, -0.238, -0.108);
    ctx.stroke();
    ctx.strokeStyle = "rgba(120, 220, 255, 0.4)";
    ctx.beginPath();
    ctx.moveTo(-0.368, -0.095);
    ctx.quadraticCurveTo(eyeX, -0.069, -0.242, -0.096);
    ctx.stroke();

    ctx.fillStyle = "#d9feff";
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 0.016, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#04121f";
    ctx.beginPath();
    ctx.arc(eyeX - 0.002, eyeY, 0.006, 0, Math.PI * 2);
    ctx.fill();

    /* Rotating optic ring */
    ctx.save();
    ctx.translate(eyeX, eyeY);
    ctx.rotate(t * 0.35);
    ctx.strokeStyle = "rgba(53, 230, 255, 0.55)";
    ctx.lineWidth = 0.7 / view.scale;
    ctx.setLineDash([0.012, 0.014]);
    ctx.beginPath();
    ctx.arc(0, 0, 0.058, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 0.064, Math.sin(a) * 0.064);
      ctx.lineTo(Math.cos(a) * 0.078, Math.sin(a) * 0.078);
      ctx.stroke();
    }
    ctx.restore();

    /* Cortical port */
    const portX = 0.168;
    const portY = -0.138;
    const portGlow = ctx.createRadialGradient(portX, portY, 0, portX, portY, 0.11);
    portGlow.addColorStop(0, "rgba(53, 230, 255, 0.28)");
    portGlow.addColorStop(1, "rgba(53, 230, 255, 0)");
    ctx.fillStyle = portGlow;
    ctx.beginPath();
    ctx.arc(portX, portY, 0.11, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(portX, portY);
    ctx.strokeStyle = "rgba(190, 240, 250, 0.7)";
    ctx.lineWidth = 0.9 / view.scale;
    ctx.beginPath();
    ctx.arc(0, 0, 0.046, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(53, 230, 255, 0.45)";
    ctx.rotate(-t * 0.4);
    ctx.setLineDash([0.02, 0.016]);
    ctx.beginPath();
    ctx.arc(0, 0, 0.062, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.fillStyle = "#dffbff";
    ctx.beginPath();
    ctx.arc(portX, portY, 0.009, 0, Math.PI * 2);
    ctx.fill();

    /* Circuit traces from the port */
    const traces = [
      [portX + 0.05, portY, portX + 0.15, portY, portX + 0.15, portY - 0.12],
      [portX + 0.04, portY + 0.03, portX + 0.10, portY + 0.10, 0.30, portY + 0.10],
      [portX - 0.02, portY - 0.05, portX - 0.06, portY - 0.14, 0.04, portY - 0.14]
    ];
    ctx.strokeStyle = "rgba(53, 230, 255, 0.3)";
    ctx.lineWidth = 0.7 / view.scale;
    traces.forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.stroke();
      ctx.fillStyle = "rgba(167, 221, 255, 0.5)";
      ctx.fillRect(x2 - 0.006, y2 - 0.006, 0.012, 0.012);
    });

    /* Sparse cheek sensor marks */
    ctx.strokeStyle = "rgba(53, 230, 255, 0.2)";
    ctx.fillStyle = "rgba(53, 230, 255, 0.2)";
    for (let i = 0; i < 3; i++) {
      const x = -0.235 + i * 0.035;
      const y = 0.10 + i * 0.006;
      ctx.fillRect(x, y, 0.012, 0.002);
    }
  }

  function drawVignette() {
    const fade = ctx.createLinearGradient(0, 0.52, 0, 0.95);
    fade.addColorStop(0, "rgba(11, 16, 23, 0)");
    fade.addColorStop(0.75, "rgba(11, 16, 23, 0.65)");
    fade.addColorStop(1, "rgba(11, 16, 23, 0.92)");
    ctx.fillStyle = fade;
    ctx.fillRect(-1, 0.52, 2, 0.5);
  }

  function draw(t) {
    const { dpr, w, h } = view;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    pointer.x = smooth(pointer.x, pointer.tx, 0.06);
    pointer.y = smooth(pointer.y, pointer.ty, 0.06);
    const px = pointer.x * 0.018;
    const py = pointer.y * 0.012;

    ctx.save();
    ctx.translate(px, py);
    baseTransform();
    drawRings(t);
    drawParticles(t);
    drawHead(t);

    const glitch = t % 7 < 0.28;
    if (glitch) {
      ctx.save();
      ctx.lineWidth = 1.1 / view.scale;
      ctx.strokeStyle = "rgba(228, 235, 243, 0.35)";
      ctx.translate(0.005, 0);
      ctx.stroke(HEAD);
      ctx.strokeStyle = "rgba(53, 230, 255, 0.5)";
      ctx.translate(-0.01, 0);
      ctx.stroke(HEAD);
      ctx.restore();
    }

    drawFace(t);
    drawVignette();
    ctx.restore();
  }

  /* --- Loop ------------------------------------------------------------- */
  let rafId = null;
  let onScreen = true;

  const frame = () => {
    draw(elapsed());
    rafId = requestAnimationFrame(frame);
  };

  const start = () => {
    if (reducedMotion || rafId !== null) return;
    rafId = requestAnimationFrame(frame);
  };

  const stop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  /* --- Pointer ---------------------------------------------------------- */
  host.addEventListener("pointermove", (event) => {
    const rect = host.getBoundingClientRect();
    pointer.tx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.ty = ((event.clientY - rect.top) / rect.height) * 2 - 1;
  }, { passive: true });

  host.addEventListener("pointerleave", () => {
    pointer.tx = 0;
    pointer.ty = 0;
  });

  /* --- HUD telemetry ---------------------------------------------------- */
  if (!reducedMotion) {
    const syncValue = document.querySelector(".readout--sync strong");
    const latencyValue = document.querySelector(".readout--latency strong");
    window.setInterval(() => {
      if (document.hidden) return;
      if (syncValue) {
        const v = (98 + Math.random() * 1.4).toFixed(1);
        syncValue.innerHTML = v + "<em>%</em>";
      }
      if (latencyValue) {
        const v = (0.003 + Math.random() * 0.002).toFixed(3);
        latencyValue.innerHTML = v + "<em>ms</em>";
      }
    }, 2400);
  }

  /* --- Wiring ----------------------------------------------------------- */
  resize();
  window.addEventListener("resize", resize, { passive: true });

  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(host);
  }

  if (reducedMotion) {
    draw(elapsed());
  } else {
    start();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else if (onScreen) start();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen && !document.hidden) start();
        else stop();
      }, { threshold: 0.02 }).observe(host);
    }
  }
}
