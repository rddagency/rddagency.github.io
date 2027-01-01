(() => {
  const $$ = (q) => Array.from(document.querySelectorAll(q)),
    $ = (q) => document.querySelector(q);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tabs = $$(".switches button"),
    cases = $$(".case-panel");
  function pick(i) {
    tabs.forEach((b, n) => b.setAttribute("aria-pressed", String(i === n)));
    cases.forEach((panel, n) => (panel.hidden = n !== i));
    if (window.gsap && !reduced.matches && !document.documentElement.classList.contains("still"))
      gsap.fromTo(
        cases[i],
        { opacity: 0.4, y: 10 },
        { opacity: 1, y: 0, duration: 0.35, overwrite: true, clearProps: "opacity,transform" },
      );
    if (!reduced.matches) window.ScrollTrigger?.refresh();
  }
  tabs.forEach((b, i) => (b.onclick = () => pick(i)));
  pick(0);
  if (!window.THREE || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const T = THREE,
    host = $(".hero .scene"),
    legend = $$(".legend span"),
    formation = $("#formation"),
    terrain = $("#terrain");
  const { sin, cos, PI } = Math,
    TAU = 2 * PI;
  const state = { morph: 0, tide: 0.2, spin: 0 };
  const views = ["optic", "console", "crest"].map((n) => Foundry.view(n));
  const ctx = formation.getContext("2d");
  function form() {
    const m = state.morph,
      w = formation.width;
    ctx.clearRect(0, 0, w, w);
    views.forEach((view, i) => {
      const alpha = Math.max(0, 1 - Math.abs(i - m));
      if (!alpha) return;
      ctx.globalAlpha = alpha;
      view(ctx, m, 0, (m - i) * 2, 0, w / 2, w / 2, w * (0.74 + 0.25 * alpha));
    });
    ctx.globalAlpha = 1;
    legend.forEach((l, i) => l.classList.toggle("current", Math.round(m) === i));
  }
  function flow() {
    terrain.style.transform = "scale(" + (1 + state.tide * 0.15) + ")";
  }
  function size() {
    formation.width = formation.height = Math.min(
      900,
      Math.round(formation.clientWidth * Math.min(devicePixelRatio, 2)),
    );
    form();
  }
  window.addEventListener("load", size);
  size();
  const observer = new ResizeObserver(size);
  observer.observe(terrain);
  observer.observe(formation);
  let mm;
  function enableMotion() {
    mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const quick = { duration: 0.65, ease: "power2.out" };
      gsap.from(".hero .copy > *", {
        ...quick,
        y: 14,
        opacity: 0.12,
        stagger: 0.07,
        clearProps: "opacity,transform",
      });
      gsap.to("#progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.2 },
      });
      const globe = gsap.timeline({
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.65 },
      });
      globe.to(
        state,
        {
          spin: 1,
          ease: "none",
          onUpdate: () => host.dispatchEvent(new CustomEvent("orbit-progress", { detail: state.spin })),
        },
        0,
      );
      globe.to(".hero canvas", { scale: 1.11, yPercent: 7, ease: "none" }, 0);
      for (const q of ["#expertise .card", "#resources .card", "#options .plans>div", ".sector"]) {
        ScrollTrigger.batch(q, {
          start: "top 96%",
          once: true,
          onEnter: (items) =>
            gsap.from(items, {
              ...quick,
              opacity: 0.4,
              y: 24,
              stagger: 0.07,
              clearProps: "opacity,transform",
            }),
        });
      }
      const chapters = $$(".chapter");
      gsap.to(state, {
        morph: 2,
        ease: "none",
        onUpdate: form,
        scrollTrigger: {
          trigger: chapters[0],
          endTrigger: chapters[2],
          start: () => (innerWidth <= 760 ? "center 62%" : "center center"),
          end: () => (innerWidth <= 760 ? "center 62%" : "center center"),
          scrub: 0.58,
          invalidateOnRefresh: true,
        },
      });
      gsap.fromTo(
        state,
        { tide: 0 },
        {
          tide: 1,
          ease: "none",
          onUpdate: flow,
          scrollTrigger: { trigger: "#start", start: "top bottom", end: "bottom top", scrub: 0.65 },
        },
      );
      return () => {
        state.morph = 0;
        state.tide = 0.2;
        form();
        flow();
        host.dispatchEvent(new CustomEvent("orbit-progress", { detail: 0 }));
      };
    });
  }
  document.addEventListener("rdd-motion", (e) => {
    if (mm) mm.revert();
    mm = null;
    if (!e.detail) enableMotion();
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  $$("#answers details").forEach((item) =>
    item.addEventListener("toggle", () => ScrollTrigger.refresh()),
  );
  $("#need").addEventListener("change", () => ScrollTrigger.refresh());
})();
