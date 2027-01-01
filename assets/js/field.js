// Scroll-controlled solid model stage.
(() => {
  const panel = document.querySelector(".field"),
    T = window.THREE;
  if (!panel || !T) return;
  const canvas = panel.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  if (!ctx) return;
  const number = Number(document.querySelector(".scene").dataset.art) - 1;
  const small = matchMedia("(max-width:760px),(pointer:coarse)").matches;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const state = { m: 0, x: 0, y: 0 },
    travel = { progress: 0 };
  const reverse = [1, 3, 6, 9, 11, 14, 17, 19].includes(number);
  let visible = false,
    frame = 0,
    prev = 0,
    t = number * 0.37,
    paused = document.documentElement.classList.contains("still"),
    theater = false,
    portrait = false;
  const still = () => paused || motion.matches;
  const view = Foundry.view(
    panel.dataset.model,
    parseInt(panel.style.getPropertyValue("--tone").slice(1), 16),
  );
  function draw() {
    const w = canvas.width,
      h = canvas.height,
      f = travel.progress,
      wave = Math.sin(f * Math.PI);
    const cx = theater && !portrait ? (reverse ? 0.73 : 0.27) : 0.5,
      cy = theater && portrait ? 0.245 : 0.5;
    const scale = theater ? (portrait ? Math.min(w, h * 0.46) : Math.min(w * 0.58, h * 0.94)) : w;
    ctx.clearRect(0, 0, w, h);
    const halo = ctx.createRadialGradient(w * cx, h * cy, 0, w * cx, h * cy, scale * 0.54);
    halo.addColorStop(0, panel.style.getPropertyValue("--tone") + "44");
    halo.addColorStop(1, "transparent");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);
    view(
      ctx,
      t,
      f,
      state.x + state.m * 0.24 + wave * Math.cos(number) * 0.65,
      state.y + wave * 0.35,
      w * cx,
      h * cy,
      scale * (1 + 0.29 * wave),
    );
  }
  function loop(now) {
    frame = 0;
    if (!visible || document.hidden || still()) return;
    if (now - prev >= 32) {
      t += Math.min(0.065, (now - prev) / 1000);
      prev = now;
      draw();
    }
    frame = requestAnimationFrame(loop);
  }
  function play() {
    if (visible && !frame && !document.hidden && !still()) frame = requestAnimationFrame(loop);
  }
  function animate(props) {
    if (still() || !window.gsap) {
      Object.assign(state, props);
      draw();
      return;
    }
    gsap.to(state, {
      ...props,
      duration: 0.86,
      ease: "power3.out",
      overwrite: "auto",
      onUpdate: () => {
        if (!frame && visible) draw();
      },
    });
  }
  canvas.width = canvas.height = small ? 600 : 960;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) {
      draw();
      play();
    }
  }).observe(panel);
  document.addEventListener("visibilitychange", play);
  document.addEventListener("rdd-motion", (e) => {
    paused = e.detail;
    play();
  });
  motion.addEventListener("change", play);
  canvas.addEventListener("pointermove", (e) => {
    if (still() || e.pointerType != "mouse") return;
    const box = canvas.getBoundingClientRect();
    animate({ x: (e.clientX - box.left) / box.width - 0.5, y: (e.clientY - box.top) / box.height - 0.5 });
  });
  canvas.addEventListener("pointerleave", () => animate({ x: 0, y: 0 }));
  const notes = [...panel.querySelectorAll("details")];
  notes.forEach((note, i) =>
    note.addEventListener("toggle", () => {
      if (note.open) {
        notes.forEach((other) => {
          if (other !== note) other.open = false;
        });
        animate({ m: i });
        panel.querySelector("output").textContent = "0" + (i + 1) + " / 03";
      }
    }),
  );

  if (!window.ScrollTrigger || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  const rail = panel.querySelector(".rail i"),
    vista = panel.querySelector(".vista");
  let tween = null,
    chapter = -1;
  function configure() {
    if (tween) {
      tween.scrollTrigger.kill();
      tween.kill();
      tween = null;
    }
    portrait = matchMedia("(max-width:850px)").matches;
    theater = !still() && innerHeight >= (portrait ? 710 : 660) && innerWidth >= 340;
    panel.classList.toggle("cinema", theater);
    panel.classList.toggle("reverse", reverse);
    travel.progress = 0;
    chapter = -1;
    if (theater) {
      const factor = Math.min(
        devicePixelRatio || 1,
        small ? 1.35 : 1.6,
        1820 / Math.max(innerWidth, innerHeight),
      );
      canvas.width = Math.round(vista.clientWidth * factor);
      canvas.height = Math.round(vista.clientHeight * factor);
      tween = gsap.to(travel, {
        progress: 1,
        ease: "none",
        scrollTrigger: {
          trigger: panel,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.54,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          rail.style.transform = "scaleX(" + travel.progress + ")";
          const index = Math.min(2, Math.floor(travel.progress * 3));
          if (index !== chapter) {
            chapter = index;
            if (!panel.contains(document.activeElement)) notes[index].open = true;
          }
        },
      });
    } else canvas.width = canvas.height = small ? 600 : 960;
    if (visible) draw();
    ScrollTrigger.refresh();
  }
  let timer,
    lastWidth = innerWidth,
    lastHeight = innerHeight;
  window.addEventListener("resize", () => {
    if (innerWidth === lastWidth && Math.abs(innerHeight - lastHeight) < 130 && small) return;
    lastWidth = innerWidth;
    lastHeight = innerHeight;
    clearTimeout(timer);
    timer = setTimeout(configure, 170);
  });
  motion.addEventListener("change", configure);
  document.addEventListener("rdd-motion", configure);
  configure();
  window.addEventListener("load", draw);
})();
