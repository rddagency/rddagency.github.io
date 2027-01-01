// Small product views share the studio renderer with the two main scenes.
// Reuse their rendered stills until someone points at a card.
(() => {
  const map = {
    lock: "lock",
    chip: "core",
    radar: "radar",
    signal: "antenna",
    shield: "crest",
    cloud: "rack",
    archive: "files",
    server: "library",
    relay: "dish",
    grid: "scanner",
  };
  const base = new URL("../models/", document.currentScript.src);
  window.RDDModels = {
    view(canvas, kind) {
      const name = map[kind] || "compass",
        img = new Image(),
        ctx = canvas.getContext("2d");
      let interact = false,
        model;
      function draw(t = 0, x = 0, y = 0, p = 0) {
        const w = canvas.width,
          h = canvas.height,
          d = Math.min(w, h) * 1.07;
        if (!w || !h) return;
        ctx.clearRect(0, 0, w, h);
        if (interact && !document.documentElement.classList.contains("still")) {
          model ??= Foundry.view(name);
          model(ctx, t, Math.min(0.6, p), x, y, w / 2, h / 2, d);
          return;
        }
        if (img.naturalWidth) {
          ctx.save();
          ctx.translate(w / 2, h / 2);
          ctx.rotate(x * 0.14 + 0.035 * Math.sin(t * 0.53));
          ctx.drawImage(img, -d / 2, -d / 2, d, d);
          ctx.restore();
        }
      }
      img.onload = () => draw();
      img.src = new URL(name + ".webp", base).href;
      canvas.parentElement.addEventListener(
        "pointerenter",
        (e) => (interact = e.pointerType === "mouse"),
      );
      canvas.parentElement.addEventListener("pointerleave", () => (interact = false));
      return draw;
    },
  };
})();
