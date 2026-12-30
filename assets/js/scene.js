(() => {
  const host = document.querySelector(".scene");
  if (!host || !window.THREE) return;
  let canvas = host.querySelector("canvas"),
    renderer = null,
    shape;
  const button = host.querySelector("button");
  try {
    const gl =
      canvas.getContext("webgl2", { alpha: true, antialias: true }) ||
      canvas.getContext("webgl", { alpha: true, antialias: true });
    if (gl) renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  } catch {
    const replacement = canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    canvas = replacement;
  }
  const ctx = renderer ? null : canvas.getContext("2d");
  if (!renderer && !ctx) return;
  host.dataset.renderer = renderer ? "webgl" : "canvas";
  const globe = host.dataset.shape === "earth",
    T = window.THREE,
    rad = Math.PI / 180;
  const model = new T.Group(),
    v = new T.Vector3();
  let yaw = -0.58,
    pitch = 0.39,
    clock = 0,
    last = 0,
    drag = null,
    visible = true,
    frame = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches;
  function geo(lon, lat, r = 1) {
    return new T.Vector3().setFromSphericalCoords(r, (90 - lat) * rad, lon * rad);
  }
  const dots = [],
    routes = [],
    cities = [],
    edges = [];
  if (globe) {
    for (let i = 0; i < window.land.length; i += 2) dots.push(geo(land[i] / 100, land[i + 1] / 100));
    for (const [x, y] of [
      [0, 51],
      [55, 25],
      [103, 1],
      [139, 35],
      [73, 19],
      [18, -34],
      [-74, 41],
      [-46, -23],
      [151, -34],
      [-122, 38],
      [28, 41],
      [3, 6],
      [116, 40],
      [37, -1],
      [-99, 19],
      [2, 48],
    ])
      cities.push(geo(x, y, 1.006));
    for (const [a, b] of [
      [0, 1],
      [1, 2],
      [0, 6],
      [0, 5],
      [2, 3],
      [2, 8],
      [1, 4],
      [4, 12],
      [1, 13],
      [13, 5],
      [0, 10],
      [7, 11],
      [9, 3],
      [6, 14],
      [6, 7],
      [9, 6],
      [15, 11],
      [8, 5],
      [11, 13],
      [3, 12],
      [2, 4],
    ]) {
      const start = cities[a],
        end = cities[b],
        arc = [];
      for (let i = 0; i <= 64; i++) {
        const t = i / 64;
        arc.push(
          start
            .clone()
            .lerp(end, t)
            .normalize()
            .multiplyScalar(1.006 + 0.19 * start.distanceTo(end) * Math.sin(Math.PI * t)),
        );
      }
      routes.push(arc);
    }
  } else {
    const geometries = [
      () => new T.IcosahedronGeometry(1, 3),
      () => new T.TorusKnotGeometry(0.65, 0.21, 94, 10),
      () => new T.TorusGeometry(0.7, 0.29, 16, 52),
      () => new T.OctahedronGeometry(1, 4),
      () => new T.DodecahedronGeometry(1, 1),
    ];
    shape = geometries[+host.dataset.shape % geometries.length]();
    const wire = new T.WireframeGeometry(shape).attributes.position;
    for (let i = 0; i < wire.count; i++) edges.push(new T.Vector3().fromBufferAttribute(wire, i));
  }
  // Use a real Three.js scene where WebGL is available. Keep the 2D projection for low-power browsers.
  function buildScene(renderer) {
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-1.3, 1.3, 1.3, -1.3, 0.1, 12);
    camera.position.z = 4;
    scene.add(model);
    const geometry = (points) => new T.BufferGeometry().setFromPoints(points);
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const paint = sprite.getContext("2d"),
      glow = paint.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, "white");
    glow.addColorStop(0.14, "rgba(255,255,255,.96)");
    glow.addColorStop(0.39, "rgba(255,255,255,.35)");
    glow.addColorStop(1, "transparent");
    paint.fillStyle = glow;
    paint.fillRect(0, 0, 64, 64);
    const texture = new T.CanvasTexture(sprite);
    const layers = [];
    function points(coords, color, radius, soft = false) {
      const material = new T.PointsMaterial({
        sizeAttenuation: false,
        color,
        map: soft ? texture : null,
        transparent: soft,
        depthWrite: !soft,
        blending: soft ? T.AdditiveBlending : T.NormalBlending,
      });
      const mesh = new T.Points(geometry(coords), material);
      layers.push([material, radius]);
      model.add(mesh);
      return mesh.geometry.attributes.position;
    }
    const signals = [];
    if (globe) {
      const ball = new T.Mesh(
        new T.SphereGeometry(0.997, 128, 96),
        new T.ShaderMaterial({
          vertexShader:
            "varying vec3 n; void main(){n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
          fragmentShader:
            "varying vec3 n; void main(){float edge=pow(1.0-abs(normalize(n).z),3.0);gl_FragColor=vec4(vec3(.05,.003,.013)+vec3(.94,.08,.18)*edge,1.0);}",
        }),
      );
      model.add(ball);
      points(dots, 0xff263e, 3.1);
      points(cities, 0xff193d, 43, true);
      points(cities, 0xffebc4, 12, true);
      const arcMat = new T.LineBasicMaterial({
        color: 0xff4a56,
        opacity: 0.68,
        transparent: true,
        depthWrite: false,
      });
      for (const route of routes) model.add(new T.Line(geometry(route), arcMat));
      signals.push(
        points(
          routes.map((r) => r[0]),
          0xff5023,
          21,
          true,
        ),
        points(
          routes.map((r) => r[0]),
          0xffefd8,
          6,
          true,
        ),
      );
    } else {
      const surface = new T.MeshPhysicalMaterial({
        color: 0x59030c,
        roughness: 0.33,
        metalness: 0.56,
        clearcoat: 0.8,
        flatShading: true,
      });
      model.add(new T.Mesh(shape, surface));
      const lattice = new T.LineSegments(
        geometry(edges),
        new T.LineBasicMaterial({ color: 0xff4151, transparent: true, opacity: 0.62 }),
      );
      lattice.scale.setScalar(1.003);
      model.add(lattice);
      scene.add(new T.AmbientLight(0xffb7bb, 1.2));
      for (const [x, y, z, c, p] of [
        [-2, 3, 3, 0xffdddd, 3],
        [2, 1, -1, 0xff1144, 6],
        [2, -3, 1, 0xff7788, 2],
      ]) {
        const light = new T.DirectionalLight(c, p);
        light.position.set(x, y, z);
        scene.add(light);
      }
      const orbit = new T.Group();
      for (let k = 0; k < 2; k++) {
        const ring = new T.Mesh(
          new T.TorusGeometry(1.14 + k * 0.055, 0.002, 6, 160),
          new T.MeshBasicMaterial({ color: 0xf6374a, transparent: true, opacity: 0.54 }),
        );
        ring.rotation.set(1 + k * 0.7, k * 0.55, -0.25);
        orbit.add(ring);
      }
      scene.add(orbit);
    }
    return () => {
      for (const [mat, size] of layers) mat.size = Math.max(1, (size * canvas.width) / 780);
      for (const attr of signals) {
        routes.forEach((arc, i) => {
          const u = ((clock * 0.19 + i * 0.381) % 1) * 64,
            j = Math.floor(u);
          v.copy(arc[j]).lerp(arc[j + 1], u - j);
          attr.setXYZ(i, v.x, v.y, v.z);
        });
        attr.needsUpdate = true;
      }
      renderer.render(scene, camera);
    };
  }
  const render = renderer ? buildScene(renderer) : null;
  function project(p) {
    return v.copy(p).applyMatrix4(model.matrix);
  }
  function circle(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  const R = 300;
  function draw() {
    const w = canvas.width;
    if (render) {
      model.rotation.set(pitch, yaw, globe ? -0.12 : 0.35);
      render();
      return;
    }
    ctx.setTransform(w / 780, 0, 0, -w / 780, w / 2, w / 2);
    ctx.clearRect(-390, -390, 780, 780);
    model.rotation.set(pitch, yaw, globe ? -0.12 : 0.35, "XYZ");
    model.updateMatrix();
    ctx.shadowColor = "#ff1229";
    ctx.shadowBlur = w * 0.035;
    if (globe) {
      const g = ctx.createRadialGradient(70, 130, 20, 0, 0, R);
      g.addColorStop(0, "#230307");
      g.addColorStop(0.89, "#0c0104");
      g.addColorStop(1, "#47020a");
      circle(0, 0, R, g);
      ctx.strokeStyle = "#eb2939";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ff273b";
      for (const p of dots) {
        const { x, y, z } = project(p);
        if (z < 0) continue;
        const size = 1.65 + z * 1.6;
        ctx.globalAlpha = Math.min(1, 0.28 + 0.63 * z + 0.35 * y + 0.13 * x);
        ctx.fillRect(x * R, y * R, size, size);
      }
      ctx.globalAlpha = 1;
      routes.forEach((arc, k) => {
        ctx.beginPath();
        let pen = false;
        for (const pt of arc) {
          const { x, y, z } = project(pt);
          if (z < 0 && x * x + y * y < 1) {
            pen = false;
            continue;
          }
          if (pen) ctx.lineTo(R * x, R * y);
          else ctx.moveTo(R * x, R * y);
          pen = true;
        }
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "#ff3649ae";
        ctx.stroke();
        const { x, y, z } = project(arc[Math.floor(((clock * 0.23 + k * 0.371) % 1) * 64)]);
        if (z >= 0 || x * x + y * y >= 1) circle(x * R, y * R, 2.2, "#ffb983");
      });
      ctx.shadowBlur = w * 0.015;
      for (const p of cities) {
        const { x, y, z } = project(p);
        if (z < 0) continue;
        circle(R * x, R * y, 9, "#ff203866");
        circle(R * x, R * y, 5, "#ff3a34");
        circle(R * x, R * y, 2.8, "white");
      }
    } else {
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1.45;
      for (let i = 0; i < edges.length; i += 2) {
        const { x, y, z } = project(edges[i]);
        ctx.beginPath();
        ctx.moveTo(x * R, y * R);
        project(edges[i + 1]);
        ctx.lineTo(v.x * R, v.y * R);
        ctx.strokeStyle = z < 0 ? "#e21e3329" : "#ff3447cf";
        ctx.stroke();
      }
    }
    ctx.shadowBlur = 0;
  }
  function run(now) {
    frame = 0;
    if (paused || drag || !visible || document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.08);
    if (dt >= 0.032) {
      clock += dt;
      yaw -= dt * (globe ? 0.075 : 0.23);
      last = now;
      draw();
    }
    schedule();
  }
  function schedule() {
    if (!frame && !paused && !drag && visible && !document.hidden) frame = requestAnimationFrame(run);
  }
  function resize() {
    const width = Math.min(1500, Math.max(500, canvas.clientWidth * Math.min(2, devicePixelRatio)));
    if (renderer) renderer.setSize(width, width, false);
    else canvas.width = canvas.height = width;
    draw();
  }
  function update() {
    button.textContent = paused ? "Play rotation" : "Pause rotation";
    schedule();
  }
  button.onclick = () => {
    paused = !paused;
    update();
  };
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    yaw += (e.clientX - drag[0]) * 0.009;
    pitch = T.MathUtils.clamp(pitch + (e.clientY - drag[1]) * 0.009, -1.45, 1.45);
    drag = [e.clientX, e.clientY];
    draw();
  };
  canvas.onlostpointercapture = () => {
    drag = null;
    schedule();
  };
  canvas.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    paused = true;
    update();
    yaw += e.key === "ArrowLeft" ? -0.18 : e.key === "ArrowRight" ? 0.18 : 0;
    pitch = T.MathUtils.clamp(
      pitch + (e.key === "ArrowUp" ? -0.15 : e.key === "ArrowDown" ? 0.15 : 0),
      -1.45,
      1.45,
    );
    draw();
  };
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(canvas);
  reduced.onchange = () => {
    paused = reduced.matches;
    update();
  };
  host.classList.add("ready");
  canvas.addEventListener("webglcontextrestored", resize);
  resize();
  update();
  window.addEventListener("resize", resize);
})();
