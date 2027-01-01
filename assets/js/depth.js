// Page-wide interaction controller. The content remains navigable without JavaScript.
(() => {
  const T = window.THREE,
    gs = window.gsap,
    ST = window.ScrollTrigger;
  if (!T || !gs || !ST || !window.RDDModels) return;
  gs.registerPlugin(ST);
  const all = (s, node = document) => Array.from(node.querySelectorAll(s)),
    one = (s) => document.querySelector(s);
  const scene = one(".scene"),
    foot = one("footer"),
    hero = one("section"),
    page = scene.dataset.shape;
  const motion = matchMedia("(prefers-reduced-motion: reduce)"),
    fine = matchMedia("(pointer:fine)");
  const unique = [
    "lock",
    "chip",
    "radar",
    "signal",
    "shield",
    "cloud",
    "archive",
    "server",
    "relay",
    "grid",
  ];
  const role = {
    scan: "grid",
    braid: "chip",
    radar: "radar",
    spectrum: "signal",
    shield: "shield",
    layers: "cloud",
    ledger: "signal",
    beam: "lock",
    lens: "archive",
    vault: "cloud",
    pulse: "shield",
    facets: "lock",
    turbine: "chip",
    network: "relay",
  };
  const pageIndex = [...page].reduce((n, c) => n + c.charCodeAt(0), 0);
  const make = (tag, cls, parent) => {
    const el = document.createElement(tag);
    el.className = cls;
    parent.append(el);
    return el;
  };
  const visible = new Set(),
    entries = new Map();
  const viewport = new IntersectionObserver(
    (records) => {
      for (const q of records) {
        const data = entries.get(q.target);
        if (q.isIntersecting) {
          visible.add(data);
          data.dirty = true;
        } else visible.delete(data);
      }
      request();
    },
    { rootMargin: "90px" },
  );
  const sizing = new ResizeObserver((records) => {
    for (const r of records) {
      const item = entries.get(r.target),
        d = r.target.classList.contains("space-plane")
          ? Math.min(
              1,
              devicePixelRatio,
              1250 / Math.max(1, r.contentRect.width),
              1050 / Math.max(1, r.contentRect.height),
            )
          : Math.min(2, devicePixelRatio),
        w = Math.round(r.contentRect.width * d),
        h = Math.round(r.contentRect.height * d);
      if (!w || !h) continue;
      item.canvas.width = w;
      item.canvas.height = h;
      item.dirty = true;
    }
    request();
  });
  function watch(canvas, paint) {
    entries.set(canvas, { canvas, paint, dirty: true });
    viewport.observe(canvas);
    sizing.observe(canvas);
  }
  let paused = motion.matches;

  let frame = 0,
    last = 0,
    clock = 0,
    dx = 0,
    dy = 0,
    x = 0,
    y = 0;
  const direction = new T.Vector3(),
    zaxis = new T.Vector3(0, 0, 1);
  const sample = (a, b) => Math.sin(a * 33.9 + b * 8.28) * 0.5 + 0.5;
  function background(node, index) {
    const deep = node === hero || node === foot,
      canvas = make("canvas", "space-plane", node),
      ctx = canvas.getContext("2d");
    canvas.setAttribute("aria-hidden", "true");
    const cam = new T.PerspectiveCamera(45, 1, 0.1, 45),
      dust = [];
    for (let i = 1; i <= 150; i++)
      dust.push(
        new T.Vector3((sample(i, 1) - 0.5) * 15, (sample(i * 3.73, 3) - 0.5) * 7, 1 + sample(i, 2) * 9),
      );
    const angle = (index + pageIndex) * 0.89;
    watch(canvas, (time, bounds) => {
      const w = canvas.width,
        h = canvas.height;
      if (!w || !h) return;
      const progress = paused ? 0.5 : (innerHeight - bounds.top) / (innerHeight + bounds.height);
      cam.aspect = w / h;
      cam.position.set(0.26 * x, 0.18 * y, 5);
      cam.lookAt(0, 0, 0);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < dust.length; i++) {
        const p = dust[i],
          z = (p.z + progress * 2.4 + time * 0.065) % 10;
        direction.set(p.x + Math.sin(time * 0.12 + i) * 0.14, p.y, 3.4 - z).project(cam);
        const r = (1 - z / 12) * Math.min(2, devicePixelRatio) * (i % 9 === 0 ? 2.5 : 1.65);
        ctx.fillStyle = i % 3 ? "#ff5967" : "#ffcfbe";
        ctx.globalAlpha = 0.12 + 0.62 * Math.sin(z * 0.31);
        ctx.fillRect(((1 + direction.x) * w) / 2, ((1 - direction.y) * h) / 2, r, r);
      }
      ctx.globalAlpha = 1;
      if (deep) {
        // Contour lines in space converge toward the horizon.
        const flip = node === foot ? -1 : 1;
        for (let i = 0; i < 25; i++) {
          ctx.beginPath();
          for (let j = 0; j <= 100; j++) {
            const px = 18 * (j / 100 - 0.5),
              pz = i * 0.16 - 1.75;
            const py =
              -1.36 +
              0.3 * Math.sin(px * 1.24 + angle + time * 0.19 + pz * 1.52) +
              0.14 * Math.cos(px * 0.82 + progress * 6 - pz * 2);
            direction.set(px, py * flip, pz).project(cam);
            ctx.lineTo(((1 + direction.x) * w) / 2, ((1 - direction.y) * h) / 2);
          }
          ctx.lineWidth = Math.min(devicePixelRatio, 2) * 0.86;
          ctx.strokeStyle = "rgba(248,41,63," + (0.07 + i * 0.008) + ")";
          ctx.stroke();
        }
      } else {
        const side = index % 2 === 0 ? 1 : -1;
        for (let i = 0; i < 16; i++) {
          ctx.beginPath();
          for (let j = 0; j <= 70; j++) {
            const a = (j / 70) * Math.PI * 2,
              r = 1.25 + 0.054 * i;
            direction
              .set(r * Math.cos(a), r * Math.sin(a), 0.3 * Math.sin(a * 3 + time * 0.2 + angle))
              .applyAxisAngle(zaxis, angle);
            direction.x = direction.x * 0.48 + side * cam.aspect * 2.12;
            direction.z += Math.cos(a + progress * 3) * 0.6;
            direction.project(cam);
            ctx.lineTo(((direction.x + 1) * w) / 2, ((1 - direction.y) * h) / 2);
          }
          ctx.strokeStyle = "rgba(255,71,88,.23)";
          ctx.stroke();
        }
      }
    });
  }
  all("main>section,footer,.stats").forEach(background);
  // Fit the objects to the content rather than replacing links and labels.
  function miniature(node, kind, css = "object-view") {
    const canvas = document.createElement("canvas");
    canvas.className = css;
    canvas.setAttribute("aria-hidden", "true");
    node.prepend(canvas);
    const draw = RDDModels.view(canvas, kind),
      state = { turn: 0, lift: 0, open: 0 };
    watch(canvas, (time, r) => {
      const scroll = paused ? 0 : ((r.top + r.height / 2) / innerHeight - 0.5) * 0.74;
      draw(time, state.turn + scroll + x * 0.075, state.lift + y * 0.055, state.open);
    });
    if (css === "brand-model") return;
    node.addEventListener("pointermove", (e) => {
      if (paused || !fine.matches) return;
      const r = node.getBoundingClientRect(),
        u = (e.clientX - r.left) / r.width - 0.5,
        v = (e.clientY - r.top) / r.height - 0.5;
      gs.to(state, { turn: u * 0.92, lift: v * 0.6, open: 1, duration: 0.4, overwrite: true });
    });
    node.addEventListener("pointerleave", () =>
      gs.to(state, { turn: 0, lift: 0, open: 0, duration: paused ? 0 : 0.65, overwrite: true }),
    );
  }
  all(".grid>.card,.grid>article").forEach((card, i) => {
    const href = card.getAttribute("href") || "",
      map = {
        "penetration-testing": "grid",
        "red-team": "chip",
        "managed-soc": "radar",
        "threat-intelligence": "signal",
        "incident-response": "shield",
        "cloud-security": "cloud",
        "assessment-scope": "archive",
        "cloud-ownership": "server",
        "financial-services": "lock",
        healthcare: "shield",
        energy: "relay",
      };
    const key = Object.keys(map).find((k) => href.includes(k));
    const semantic = [
      [/architecture|cloud|configuration/i, "cloud"],
      [/coverage|monitoring|detection/i, "radar"],
      [/risk|remediation|recovery/i, "shield"],
      [/report|checklist|record|briefing|inventory|timeline/i, "archive"],
      [/permission|access|identity/i, "lock"],
      [/profile|intelligence|indicator/i, "signal"],
    ];
    const description = card.querySelector("h3")?.textContent || "";
    const kind =
      map[key] ||
      semantic.find(([terms]) => terms.test(description))?.[1] ||
      (page === "ledger" ? ["lock", "chip", "server"][i] : unique[(i + pageIndex) % unique.length]);
    miniature(card, kind);
  });
  all(".plans>div").forEach((el, i) => miniature(el, ["lock", "chip", "server"][i], "plan-model"));
  all(".sector").forEach((el, i) => miniature(el, ["shield", "lock", "relay"][i], "sector-model"));
  all(".match").forEach((el, i) =>
    miniature(el, ["grid", "chip", "radar", "signal", "shield", "cloud"][i], "match-model"),
  );
  all(".split>aside").forEach((el) => miniature(el, "lock"));
  all(".stats .wrap>div").forEach((el, i) =>
    miniature(el, ["server", "radar", "shield", "relay"][i], "stat-model"),
  );
  all(".case-panel .number").forEach((el, i) =>
    miniature(el, ["shield", "lock", "relay"][i], "case-model"),
  );
  all(
    ".detail #overview .wrap,.detail #sample .wrap,.detail #questions .wrap,.detail #prepare .wrap,.detail #scope .wrap",
  ).forEach((el, i) => {
    const h = el.querySelector("h2");
    if (!h) return;
    const slot = document.createElement("div");
    slot.className = "illustration";
    const heading = make("div", "summary-column", el);
    heading.append(h);
    const lead = el.querySelector(":scope>p");
    if (lead) heading.append(lead);
    heading.append(slot);
    el.querySelector("small").after(heading);
    miniature(slot, i === 0 ? role[page] || "chip" : unique[(pageIndex + i * 3) % unique.length]);
  });
  all("main>section:not(.intro,.hero)>.wrap:not(.split,.divide)").forEach((wrap, i) => {
    if (
      wrap.closest(
        "[data-layout=matrix],[data-layout=study],[data-layout=portraits],[data-layout=column],[data-layout=receipt],[data-layout=manuscript]",
      ) ||
      wrap.querySelector(".grid,.illustration,.stage,.picker,.journey,.plans,.case-panel") ||
      wrap.closest(".detail") ||
      !wrap.querySelector(".row,.faq,.checklist,#calculator")
    )
      return;
    const slot = make("div", "side-model", wrap);
    wrap.classList.add("has-model");
    miniature(slot, unique[(pageIndex + i * 3) % unique.length]);
  });
  miniature(one(".foot>div"), "shield", "brand-model");
  const surfaces = all(
    ".card,article,.row,.faq,.checklist label,.sector,form,.split>aside,.plans>div,.stats .wrap>div,.case-panel,.match,.btn,.logo",
  );
  surfaces.forEach((el) => {
    el.classList.add("depth-surface");
    el.addEventListener("pointermove", (e) => {
      if (paused || !fine.matches) return;
      const box = el.getBoundingClientRect(),
        a = (e.clientX - box.left) / box.width,
        b = (e.clientY - box.top) / box.height;
      const strength = el.matches("form,.row,.faq,.checklist label,.plans>div,.case-panel")
        ? 1.4
        : el.matches(".btn,.logo")
          ? 12
          : 6;
      el.style.setProperty("--mx", a * 100 + "%");
      el.style.setProperty("--my", b * 100 + "%");
      el.style.setProperty("--ry", (a - 0.5) * strength + "deg");
      el.style.setProperty("--rx", (0.5 - b) * strength + "deg");
    });
    el.addEventListener("pointerleave", () => {
      el.style.removeProperty("--ry");
      el.style.removeProperty("--rx");
    });
  });
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!paused && fine.matches) {
        dx = e.clientX / innerWidth - 0.5;
        dy = e.clientY / innerHeight - 0.5;
      }
    },
    { passive: true },
  );
  function render(now) {
    frame = 0;
    if (document.hidden) return;
    if (!paused && now - last < 32) {
      request();
      return;
    }
    if (!paused) {
      clock += Math.min((now - last) / 1000, 0.055);
      x += (dx - x) * 0.11;
      y += (dy - y) * 0.11;
    }
    last = now;
    for (const data of visible) {
      if (paused && !data.dirty) continue;
      data.dirty = false;
      data.paint(clock, data.canvas.getBoundingClientRect());
    }
    if (!paused && visible.size) request();
  }
  function request() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }
  let context;
  function sync() {
    document.documentElement.classList.toggle("still", paused);
    if (context) context.revert();
    scene.dispatchEvent(new CustomEvent("motion-setting", { detail: paused }));
    document.dispatchEvent(new CustomEvent("rdd-motion", { detail: paused }));
    if (!paused) {
      context = gs.context(() => {
        if (page !== "earth" && !one(".feature")) {
          gs.from(".intro .lead>*,.archive .wrap>div:first-child>*,.story-top .wrap>div:first-child>*", {
            y: 16,
            rotationX: -12,
            transformPerspective: 1000,
            opacity: 0.3,
            stagger: 0.06,
            duration: 0.65,
            ease: "power2.out",
            clearProps: "transform,opacity",
          });
          const cycle = { offset: 0 };
          gs.to(cycle, {
            offset: 1,
            ease: "none",
            onUpdate: () => scene.dispatchEvent(new CustomEvent("depth-spin", { detail: cycle.offset })),
            scrollTrigger: {
              trigger: one(".reading") || hero,
              start: one(".reading") ? "top center" : "top top",
              end: one(".reading") ? "bottom center" : "bottom top",
              scrub: 0.65,
            },
          });
        }
        for (const el of all(
          "section:not(.hero,.intro) h2,.grid .object-view,.row,.faq,.chapter,.checklist,.plans>div,.split aside,.picker,.foot>div,.stats .wrap",
        )) {
          gs.from(el, {
            rotationX: -8,
            transformOrigin: "50% 50%",
            transformPerspective: 1250,
            y: 22,
            z: -45,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 102%", end: "top 77%", scrub: 0.37 },
            immediateRender: false,
          });
        }
        for (const el of all(".space-plane")) {
          gs.fromTo(
            el,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: "none",
              scrollTrigger: {
                trigger: el.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.5,
              },
            },
          );
        }
      });
    }
    for (const data of visible) data.dirty = true;
    request();
  }
  motion.addEventListener("change", (e) => {
    paused = e.matches;
    sync();
  });
  document.addEventListener("visibilitychange", request);
  document.addEventListener(
    "toggle",
    (e) => {
      if (e.target.matches(".faq")) ST.refresh();
    },
    true,
  );
  document.fonts.ready.then(() => ST.refresh());
  sync();
})();
