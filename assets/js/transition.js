// RDD Agency: a shared 3D emblem and a two-part shutter for static documents.
(() => {
  const root = document.documentElement,
    gate = document.getElementById("rdd-gate");
  const gs = window.gsap,
    T = window.THREE,
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  if (!gate || !gs || !T) {
    delete root.dataset.gate;
    return;
  }
  const north = gate.querySelector(".north"),
    south = gate.querySelector(".south"),
    badge = gate.querySelector(".gate-badge");
  const canvas = gate.querySelector("canvas"),
    ctx = canvas.getContext("2d"),
    flat = gate.querySelector("svg");
  if (!ctx) {
    delete root.dataset.gate;
    return;
  }
  const compact = matchMedia("(max-width:760px), (pointer:coarse)");
  const canMove = () => !reduce.matches && !root.classList.contains("still") && !document.hidden;
  let tl,
    timeout,
    departing = false,
    queuedURL = null;
  const phase = root.dataset.gate;
  const angleSeed = Number(document.querySelector?.(".scene")?.dataset?.art || 1) * 2.39996;
  const pose = { yaw: 0, pitch: 0, roll: 0, angle: 0, glint: 0, spread: 1 };
  // Follow the same outer and inner contours as assets/images/logo.svg.
  const shape = new T.Shape();
  shape.moveTo(1, 1);
  shape.lineTo(39, 1);
  shape.lineTo(39, 21);
  shape.quadraticCurveTo(38, 34, 20, 43);
  shape.quadraticCurveTo(1, 33, 1, 20);
  for (const [x, y] of [
    [1, 12],
    [8, 12],
    [8, 20],
  ])
    shape.lineTo(x, y);
  shape.quadraticCurveTo(8, 28, 20, 35);
  for (const [x, y] of [
    [24, 32],
    [12, 12],
    [26, 12],
    [26, 18],
    [23, 18],
    [29, 28],
  ])
    shape.lineTo(x, y);
  shape.quadraticCurveTo(32, 24, 32, 19);
  shape.lineTo(32, 8);
  shape.lineTo(5, 8);
  shape.closePath();
  // The two faces and connecting edges share one set of projected coordinates.
  const outline = shape.getPoints(12);
  outline.pop();
  const camera = new T.PerspectiveCamera(40, 1, 1, 500);
  camera.position.z = 142;
  camera.updateMatrixWorld();
  const model = new T.Group(),
    matrix = new T.Matrix4(),
    vp = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const points = outline.map((p) => new T.Vector3(p.x - 20, 22 - p.y, 2.75));
  const back = points.map((p) => new T.Vector3(p.x, p.y, -2.75));
  const front = points.map(() => new T.Vector3()),
    rear = back.map(() => new T.Vector3()),
    tmp = new T.Vector3();
  const sides = points.map((_, i) => ({ i, j: (i + 1) % points.length, z: 0 }));
  const size = compact.matches ? 384 : 540;
  canvas.width = canvas.height = size;
  function path(list) {
    ctx.beginPath();
    for (const v of list) ctx.lineTo(v.x, -v.y);
    ctx.closePath();
  }
  function orbit(radius, alpha, offset) {
    const count = 96;
    ctx.beginPath();
    for (let j = 0; j <= count; j++) {
      const a = (j / count) * Math.PI * 2 + offset;
      tmp.set(radius * Math.cos(a), radius * Math.sin(a), 0);
      tmp.applyMatrix4(matrix);
      ctx.lineTo(tmp.x, -tmp.y);
    }
    ctx.strokeStyle = "rgba(255,77,91," + alpha + ")";
    ctx.lineWidth = 0.004;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tmp.x, -tmp.y, 0.012, 0, Math.PI * 2);
    ctx.fillStyle = "#ffdbbc";
    ctx.fill();
  }
  function paint() {
    ctx.setTransform(size / 2, 0, 0, size / 2, size / 2, size / 2);
    ctx.clearRect(-1, -1, 2, 2);
    const { yaw, pitch, roll, angle, glint, spread } = pose;
    model.rotation.set(0.34 * Math.cos(angle), 0.35 * Math.sin(angle), angle * 0.21);
    model.updateMatrix();
    matrix.multiplyMatrices(vp, model.matrix);
    orbit(36 * spread, 0.32, angle);
    orbit(39 * spread, 0.16, angle + Math.PI);
    model.rotation.set(0.85 * Math.sin(angle + 0.3), 0.7 * Math.cos(angle), -angle * 0.5);
    model.updateMatrix();
    matrix.multiplyMatrices(vp, model.matrix);
    orbit(42 * spread, 0.44, -angle * 1.7);
    for (let i = 0; i < 72; i++) {
      const a = (i * Math.PI) / 36 + 0.12 * angle;
      ctx.beginPath();
      ctx.arc(0.902 * Math.cos(a), 0.902 * Math.sin(a), i % 9 === 0 ? 0.008 : 0.0035, 0, Math.PI * 2);
      ctx.fillStyle = i % 9 === 0 ? "#ff5566" : "#ef58637c";
      ctx.fill();
    }
    model.rotation.set(pitch, yaw, roll);
    model.updateMatrix();
    matrix.multiplyMatrices(vp, model.matrix);
    for (let i = 0; i < points.length; i++) {
      front[i].copy(points[i]).applyMatrix4(matrix);
      rear[i].copy(back[i]).applyMatrix4(matrix);
    }
    path(rear);
    ctx.fillStyle = "#740416";
    ctx.fill();
    for (const side of sides) side.z = rear[side.i].z + rear[side.j].z;
    sides.sort((a, b) => b.z - a.z);
    ctx.lineJoin = "round";
    ctx.lineWidth = 0.002;
    for (const { i, j } of sides) {
      path([rear[i], rear[j], front[j], front[i]]);
      const light = (Math.sin(Math.atan2(front[j].y - front[i].y, front[j].x - front[i].x) + 0.6) + 1) / 2;
      ctx.fillStyle = "rgb(" + Math.round(72 + light * 135) + ",7,30)";
      ctx.fill();
      ctx.strokeStyle = ctx.fillStyle;
      ctx.stroke();
    }
    const k = glint * 1.55 - 0.78;
    const metal = ctx.createLinearGradient(k - 0.39, -0.32, k + 0.39, 0.3);
    for (const [at, c] of [
      [0, "#ff1b36"],
      [0.34, "#ff4353"],
      [0.5, "#ffada1"],
      [0.64, "#ff4853"],
      [1, "#e4082b"],
    ])
      metal.addColorStop(at, c);
    path(front);
    ctx.fillStyle = metal;
    ctx.fill();
    ctx.lineWidth = 0.005;
    ctx.strokeStyle = "#ff7a73";
    ctx.stroke();
    flat.style.visibility = "hidden";
  }
  function clear() {
    clearTimeout(timeout);
    clearTimeout(window.rddRescue);
    tl?.kill();
    tl = null;
    delete root.dataset.gate;
    departing = false;
    queuedURL = null;
    gs.set([north, south, badge], { clearProps: "transform,opacity" });
  }
  function start(which) {
    clearTimeout(timeout);
    tl?.kill();
    root.dataset.gate = which;
    Object.assign(pose, { yaw: 0, pitch: 0, roll: 0, angle: 0, glint: 1, spread: 1 });
    gs.set([north, south, badge], { clearProps: "transform,opacity" });
    return gs.timeline({ onUpdate: paint, defaults: { ease: "power3.inOut" } });
  }
  function enter(intro) {
    if (!canMove()) {
      clear();
      return;
    }
    tl = start(intro ? "intro" : "enter");
    timeout = setTimeout(clear, 2400);
    const open = intro ? (compact.matches ? 0.79 : 0.92) : 0.02;
    if (intro) {
      Object.assign(pose, {
        yaw: -1.32,
        pitch: 0.46 * Math.sin(angleSeed),
        roll: 0.34 * Math.cos(angleSeed),
        angle: -2.3,
        glint: 0,
        spread: 0.67,
      });
      tl.to(
        pose,
        { yaw: 0, pitch: 0, roll: 0, angle: 0, glint: 1, spread: 1, duration: open, ease: "power3.out" },
        0,
      )
        .fromTo(
          badge,
          { scale: 0.79, opacity: 0.34 },
          { scale: 1, opacity: 1, duration: 0.47, ease: "power2.out" },
          0,
        )
        .fromTo(
          gate.querySelector(".gate-type"),
          { rotationX: 56, y: 12, opacity: 0 },
          { rotationX: 0, y: 0, opacity: 1, duration: 0.42, ease: "power2.out" },
          0.13,
        )
        .fromTo(
          gate.querySelector("i"),
          { scaleX: 0 },
          { scaleX: 1, duration: open - 0.06, ease: "power2.inOut" },
          0.03,
        );
    }
    paint();
    const speed = compact.matches ? 0.34 : 0.41;
    tl.to(
      pose,
      {
        yaw: 0.84,
        pitch: 0.42 * Math.sin(angleSeed),
        angle: 1.4 + 0.6 * Math.cos(angleSeed),
        spread: 1.1,
        duration: speed,
      },
      open,
    )
      .to(badge, { scale: 1.26, opacity: 0, duration: speed * 0.67, ease: "power2.in" }, open)
      .to(north, { yPercent: -105, rotationX: 21, duration: speed }, open + 0.045)
      .to(south, { yPercent: 105, rotationX: -21, duration: speed }, open + 0.045)
      .eventCallback("onComplete", clear);
    try {
      sessionStorage.setItem("rdd-intro", "1");
    } catch {}
  }
  function navigate() {
    if (!queuedURL) return;
    const dest = queuedURL;
    queuedURL = null;
    try {
      sessionStorage.setItem("rdd-hop", JSON.stringify({ to: dest, at: Date.now() }));
    } catch {}
    clearTimeout(timeout);
    timeout = setTimeout(clear, 3000);
    location.assign(dest);
  }
  function leave(dest) {
    departing = true;
    queuedURL = dest;
    clearTimeout(window.rddRescue);
    tl = start("leave");
    timeout = setTimeout(navigate, 700);
    Object.assign(pose, { yaw: -1.1, pitch: 0.2, angle: -1.05, glint: 0.2, spread: 1.12 });
    paint();
    const d = compact.matches ? 0.22 : 0.265;
    tl.fromTo(north, { yPercent: -105, rotationX: 21 }, { yPercent: 0, rotationX: 0, duration: d }, 0)
      .fromTo(south, { yPercent: 105, rotationX: -21 }, { yPercent: 0, rotationX: 0, duration: d }, 0)
      .fromTo(badge, { scale: 0.62, opacity: 0 }, { scale: 1, opacity: 1, duration: d * 0.8 }, d * 0.2)
      .to(pose, { yaw: 0, pitch: 0, angle: 0, glint: 1, spread: 1, duration: d }, 0)
      .eventCallback("onComplete", navigate);
  }
  const canonical = (p) => p.replace(/index\.html$/i, "");
  function internal(e) {
    const a = e.target.closest?.("a[href]");
    if (
      !a ||
      a.hasAttribute("download") ||
      (a.target && a.target !== "_self") ||
      a.relList.contains("external")
    )
      return;
    const u = new URL(a.href, location.href);
    if (
      u.origin !== location.origin ||
      u.protocol !== location.protocol ||
      !["http:", "https:", "file:"].includes(u.protocol)
    )
      return;
    if (!/(?:\/|\/index\.html)$/i.test(u.pathname)) return;
    if (canonical(u.pathname) === canonical(location.pathname) && u.search === location.search) return;
    return u;
  }
  document.addEventListener("click", (e) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.shiftKey ||
      !canMove()
    )
      return;
    const u = internal(e);
    if (!u) return;
    e.preventDefault();
    if (departing) return;
    try {
      leave(u.href);
    } catch {
      clear();
      location.assign(u.href);
    }
  });
  // Only warm public local documents when the pointer settles on the link.
  let hover;
  const warmed = new Set();
  document.addEventListener("pointerover", (e) => {
    clearTimeout(hover);
    if (
      e.pointerType !== "mouse" ||
      location.protocol === "file:" ||
      navigator.connection?.saveData ||
      navigator.connection?.effectiveType?.includes("2g")
    )
      return;
    const u = internal(e);
    if (!u || u.search || warmed.size >= 4 || warmed.has(u.pathname)) return;
    hover = setTimeout(() => {
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.as = "document";
      link.href = u.pathname;
      document.head.append(link);
      warmed.add(u.pathname);
    }, 120);
  });
  document.addEventListener("pointerout", () => clearTimeout(hover));
  document.addEventListener("keydown", (e) => {
    if (!departing && root.dataset.gate && (e.key === "Escape" || e.key === "Tab")) clear();
  });
  window.addEventListener("pagehide", () => {
    clearTimeout(timeout);
    tl?.pause();
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      clear();
      if (canMove()) enter(false);
    }
  });
  reduce.addEventListener("change", () => {
    if (reduce.matches) queuedURL ? navigate() : clear();
  });
  if (phase) enter(phase === "intro");
})();
