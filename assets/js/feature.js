// The reading position drives a separate camera path and mechanical action for each story.
(() => {
  const feature = document.querySelector(".feature");
  if (!feature || !window.gsap || !window.ScrollTrigger) return;
  const stage = feature.querySelector(".scene"),
    track = feature.querySelector(".track"),
    meter = feature.querySelector(".meter i");
  const { sin, cos, PI } = Math;
  const moves = {
    watch: (p) => [0.43 - 0.9 * p, 0.15 * sin(p * PI), 0.93 + 0.18 * sin(p * PI)],
    console: (p) => [0.95 - 1.8 * p, -0.15 + 0.34 * p, 0.92 + 0.1 * cos(4 * PI * p)],
    key: (p) => [0.48 * sin(2 * PI * p), 0.3 * cos(2 * PI * p), 0.81 + 0.32 * p],
    bridge: (p) => [1.46 - 2.48 * p, 0.46 * sin(PI * p), 0.96 + 0.16 * sin(PI * p)],
    reel: (p) => [0.6 * cos(PI * p), -0.28 + 0.52 * p, 1 - 0.12 * cos(4 * PI * p)],
    medical: (p) => [
      0.21 + 0.32 * sin(PI * 2 * p),
      0.1 * cos(PI * 4 * p),
      0.89 + 0.14 * sin(PI * p) ** 2,
    ],
    card: (p) => [0.32 + PI * 2 * p, -0.21 * sin(PI * 2 * p), 0.85 + 0.12 * sin(PI * p)],
    grid: (p) => [0.85 * sin(PI * 2 * p), 0.56 - 0.92 * p, 0.81 + 0.25 * p],
    switch: (p) => [0.94 * p - 0.24, 0.25 * cos(PI * p), 0.84 + 0.19 * sin(PI * p)],
    chart: (p) => [0.58 - 0.76 * p, 0.43 * (1 - p), 0.94 + 0.08 * p],
  };
  const path = moves[stage.dataset.model];
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const state = { p: 0 };
    function paint() {
      const p = state.p,
        [angle, pitch, zoom] = path(p);
      stage.flight = { angle, pitch, zoom, progress: p };
      meter.style.transform = "scaleX(" + p + ")";
    }
    paint();
    gsap.to(state, {
      p: 1,
      ease: "none",
      scrollTrigger: {
        trigger: track,
        start: "top 65%",
        end: "bottom 58%",
        scrub: 0.38,
        invalidateOnRefresh: true,
      },
      onUpdate: paint,
    });
    for (const img of feature.querySelectorAll(".piece figure img")) {
      gsap.fromTo(
        img,
        { scale: 1.12, yPercent: -4 },
        {
          scale: 1.12,
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: img.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        },
      );
    }
    return () => {
      stage.flight = null;
      meter.style.transform = "";
      stage.dispatchEvent(new Event("repaint"));
    };
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
