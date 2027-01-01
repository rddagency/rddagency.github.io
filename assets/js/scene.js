(() => {
  const host = document.querySelector(".scene");
  if (!host || !window.Foundry) return;
  const canvas = host.querySelector("canvas"),
    ctx = canvas.getContext("2d"),
    view = Foundry.view(host.dataset.model, parseInt(host.dataset.tone, 16));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduce.matches,
    t = 0,
    p = 0,
    x = 0,
    y = 0,
    drag,
    raf = 0,
    last = 0,
    visible = true;
  function draw() {
    const w = canvas.width;
    ctx.clearRect(0, 0, w, w);
    const cue = host.flight || { angle: 0, pitch: 0, zoom: 1, progress: p };
    view(ctx, t, cue.progress, x + cue.angle, y + cue.pitch, w * 0.5, w * 0.48, w * 1.04 * cue.zoom);
  }
  host.addEventListener("repaint", draw);
  function tick(now) {
    raf = 0;
    if (!visible || document.hidden || paused) return;
    if (now - last >= 32) {
      t += Math.min(0.055, (now - last) / 1000);
      last = now;
      draw();
    }
    play();
  }
  function play() {
    if (!raf && visible && !paused && !document.hidden) raf = requestAnimationFrame(tick);
  }
  function resize() {
    canvas.width = canvas.height = Math.min(
      1152,
      Math.max(360, canvas.clientWidth * Math.min(2, devicePixelRatio)),
    );
    draw();
    play();
  }
  function stop(v) {
    paused = v;

    host.dataset.paused = String(v);
    play();
  }
  host.addEventListener("motion-setting", (e) => stop(e.detail));

  for (const event of ["orbit-progress", "depth-spin"])
    host.addEventListener(event, (e) => {
      if (!paused) p = e.detail;
    });
  canvas.addEventListener("pointerdown", (e) => {
    drag = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.onpointermove = (e) => {
    if (!drag) return;
    x += (e.clientX - drag[0]) * 0.012;
    y = Math.max(-1.4, Math.min(1.4, y + (e.clientY - drag[1]) * 0.01));
    drag = [e.clientX, e.clientY];
    draw();
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onkeydown = (e) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      x += e.key === "ArrowRight" ? 0.14 : e.key === "ArrowLeft" ? -0.14 : 0;
      y += e.key === "ArrowDown" ? 0.14 : e.key === "ArrowUp" ? -0.14 : 0;
      draw();
    }
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) {
      draw();
      play();
    }
  }).observe(canvas);
  host.classList.add("ready");
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener("visibilitychange", play);
  window.addEventListener("load", resize);
  resize();
})();
