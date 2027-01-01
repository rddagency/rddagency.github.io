// RDD mechanical collection. All parts are modeled locally in scene units.
((T) => {
  const { PI, sin, cos } = Math,
    tau = PI * 2;
  const names =
    "planet core scanner chess radar antenna rack crest skyline vault turbine heart compass optic gyro lock files coins helix aperture dish broken library watch console key bridge reel medical card grid switch chart".split(
      " ",
    );
  function build(name, accent = 0xff203a) {
    const root = new T.Group(),
      drives = [],
      steel = 0xb2bdcc,
      dark = 0x202631,
      black = 0x070a10,
      ruby = 0xc31028,
      brass = 0xe5a551,
      ice = 0x83ccee;
    const mats = new Map(),
      geometry = new Map();
    function group(parent = root, x = 0, y = 0, z = 0) {
      const o = new T.Group();
      parent.add(o);
      o.position.set(x, y, z);
      return o;
    }
    function piece(parent, geo, c, x, y, z) {
      if (!mats.has(c))
        mats.set(
          c,
          new T.MeshStandardMaterial({
            color: c,
            roughness: c === black ? 0.38 : c === dark ? 0.31 : 0.21,
            metalness: c === black ? 0.48 : 0.82,
            emissive: c === accent ? c : 0,
            emissiveIntensity: 0.62,
          }),
        );
      const o = new T.Mesh(geo, mats.get(c));
      o.position.set(x, y, z);
      parent.add(o);
      return o;
    }
    function cache(id, make) {
      if (!geometry.has(id)) geometry.set(id, make());
      return geometry.get(id);
    }
    function box(g, w, h, d, c, x = 0, y = 0, z = 0, r = 0.025) {
      r = Math.min(r, w * 0.23, h * 0.23, d * 0.23);
      return piece(
        g,
        cache("b" + [w, h, d, r], () => {
          if (r < 0.009) return new T.BoxGeometry(w, h, d);
          const a = w / 2 - r,
            b = h / 2 - r,
            s = new T.Shape();
          s.moveTo(-a, -b);
          s.lineTo(a, -b);
          s.lineTo(a, b);
          s.lineTo(-a, b);
          s.closePath();
          return new T.ExtrudeGeometry(s, {
            depth: d - 2 * r,
            bevelEnabled: true,
            bevelThickness: r,
            bevelSize: r,
            bevelSegments: 3,
          }).translate(0, 0, -d / 2 + r);
        }),
        c,
        x,
        y,
        z,
      );
    }
    function drum(g, r, h, c, x = 0, y = 0, z = 0, top = r, n = 48) {
      const o = piece(
        g,
        cache("d" + [r, h, top, n], () => new T.CylinderGeometry(top, r, h, n)),
        c,
        x,
        y,
        z,
      );
      o.rotation.x = PI / 2;
      return o;
    }
    function rim(g, r, d, c, x = 0, y = 0, z = 0) {
      return piece(
        g,
        cache("r" + [r, d], () => new T.TorusGeometry(r, d, 10, 72)),
        c,
        x,
        y,
        z,
      );
    }
    function ball(g, r, c, x = 0, y = 0, z = 0) {
      return piece(
        g,
        cache("s" + r, () => new T.SphereGeometry(r, 32, 20)),
        c,
        x,
        y,
        z,
      );
    }
    function repeat(n, fn) {
      for (let i = 0; i < n; i++) fn(i, (i * tau) / n);
    }
    function radial(g, n, fn) {
      repeat(n, (i, a) => {
        const f = group(g);
        f.rotation.z = a;
        fn(f, i);
      });
    }
    function wire(g, pts, r, c) {
      return piece(
        g,
        new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((a) => new T.Vector3(...a))), 36, r, 10, false),
        c,
        0,
        0,
        0,
      );
    }
    function motor(g, s = 1, axis = "z") {
      drives.push((t, p) => (g.rotation[axis] = t * s + p * PI));
    }
    function bolts(g, r, z, n = 8) {
      repeat(n, (i, a) => {
        const x = r * cos(a),
          y = r * sin(a);
        drum(g, 0.04, 0.025, steel, x, y, z, 0.04, 6);
        drum(g, 0.018, 0.029, black, x, y, z, 0.018, 6);
      });
    }
    function dial(g, r, z, c = steel, n = 48) {
      radial(g, n, (o, i) =>
        box(o, i % 4 ? 0.012 : 0.024, i % 4 ? 0.055 : 0.105, 0.017, i % 4 ? c : accent, 0, r, z),
      );
    }
    function plate(g, w, h, d, c) {
      box(g, w, h, d, c);
      for (const x of [-1, 1])
        for (const y of [-1, 1])
          drum(g, 0.036, 0.03, steel, x * (w / 2 - 0.09), y * (h / 2 - 0.09), d / 2, 0.036, 6);
    }
    function crown(g) {
      drum(g, 0.28, 0.2, dark);
      rim(g, 0.265, 0.025, steel, 0, 0, 0.11);
      drum(g, 0.18, 0.1, ruby, 0, 0, 0.14);
      rim(g, 0.125, 0.014, accent, 0, 0, 0.2);
      bolts(g, 0.226, 0.112, 6);
    }
    const a = group(),
      b = group(),
      c = group();
    let pitch = 0.25,
      yaw = -0.43,
      roll = -0.08;
    switch (name) {
      case "planet": {
        const world = ball(a, 0.94, 0x334254);
        world.geometry = new T.SphereGeometry(0.94, 96, 64);
        world.name = "world";
        // Raised continental relief sampled from Natural Earth.
        if (window.land) {
          const pts = window.land,
            geo = new T.SphereGeometry(0.951, 160, 80),
            pos = geo.attributes.position,
            uv = geo.attributes.uv;
          const mask = new Uint8Array(360 * 180);
          for (let i = 0; i < pts.length; i += 2) {
            const x = Math.round(pts[i] / 100 + 180),
              y = Math.round(90 - pts[i + 1] / 100);
            for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) mask[(y + j) * 360 + x + k] = 1;
          }
          const idx = geo.index.array,
            tris = [];
          for (let i = 0; i < idx.length; i += 3) {
            const j = idx[i],
              x = Math.floor(uv.getX(j) * 359),
              y = Math.floor((1 - uv.getY(j)) * 179);
            if (mask[y * 360 + x]) tris.push(idx[i], idx[i + 1], idx[i + 2]);
          }
          geo.setIndex(tris);
          piece(a, geo, steel, 0, 0, 0);
        }
        motor(a, 0.12, "y");
        b.rotation.x = 1.12;
        b.rotation.y = 0.45;
        rim(b, 1.16, 0.021, brass);
        rim(b, 1.21, 0.009, accent);
        const sat = group(b);
        motor(sat, 0.37);
        box(sat, 0.18, 0.13, 0.11, steel, 1.16);
        for (const y of [-0.19, 0.19]) box(sat, 0.13, 0.21, 0.04, black, 1.16, y);
        break;
      }
      case "core": {
        plate(a, 1.48, 1.48, 0.22, dark);
        a.rotation.z = 0.785;
        box(a, 1.06, 1.06, 0.16, steel, 0, 0, 0.18);
        box(a, 0.9, 0.9, 0.18, black, 0, 0, 0.25);
        box(a, 0.63, 0.63, 0.06, ruby, 0, 0, 0.36);
        radial(a, 4, (o) => {
          repeat(15, (i) => box(o, 0.033, 0.27, 0.065, i % 4 ? brass : accent, (i - 7) * 0.089, 0.84, 0));
          box(o, 0.8, 0.021, 0.02, accent, 0, 0.42, 0.35);
        });
        crown(b);
        b.position.z = 0.47;
        motor(b, 0.24);
        break;
      }
      case "scanner": {
        plate(a, 1.6, 1.93, 0.22, dark);
        box(a, 1.3, 1.62, 0.06, black, 0, 0, 0.14);
        repeat(11, (i) => {
          const r = 0.1 + i * 0.043;
          piece(
            a,
            new T.TorusGeometry(r, 0.012, 6, 48, 4.6),
            i % 3 ? steel : accent,
            0,
            0.1,
            0.2,
          ).rotation.z = i * 0.24;
        });
        box(b, 1.52, 0.12, 0.16, steel);
        box(b, 1.38, 0.04, 0.02, accent, 0, 0, 0.09);
        b.position.z = 0.28;
        drives.push((t) => (b.position.y = 0.76 * sin(t)));
        break;
      }
      case "chess": {
        for (const sign of [-1, 1]) {
          const f = group(a, sign * 0.47, -0.82, sign * 0.21);
          const mat = sign > 0 ? ruby : steel;
          const profile = [
            [0, 0],
            [0.4, 0],
            [0.4, 0.1],
            [0.32, 0.14],
            [0.36, 0.2],
            [0.28, 0.28],
            [0.2, 0.39],
            [0.14, 0.72],
            [0.16, 0.96],
            [0.3, 1.02],
            [0.3, 1.1],
            [0.2, 1.14],
            [0.24, 1.32],
            [0.31, 1.47],
            [0, 1.47],
          ];
          piece(
            f,
            new T.LatheGeometry(
              profile.map((q) => new T.Vector2(...q)),
              64,
            ),
            mat,
            0,
            0,
            0,
          );
          for (const h of [0.1, 0.25, 1.07, 1.47])
            rim(f, h < 0.3 ? 0.35 : 0.3, 0.022, brass, 0, h).rotation.x = PI / 2;
          if (sign > 0) {
            box(f, 0.105, 0.36, 0.1, brass, 0, 1.64);
            box(f, 0.3, 0.09, 0.1, brass, 0, 1.68);
          } else ball(f, 0.127, black, 0, 1.56);
          drives.push((t) => (f.position.z = sign * 0.24 * cos(t * 0.55)));
        }
        break;
      }
      case "radar":
      case "compass":
      case "watch": {
        const watch = name === "watch",
          r = watch ? 0.83 : 1;
        drum(a, r, 0.26, steel);
        drum(a, r - 0.055, 0.08, black, 0, 0, 0.16);
        rim(a, r - 0.048, 0.032, brass, 0, 0, 0.2);
        dial(a, r - 0.15, 0.22, steel, 60);
        if (name === "radar") {
          for (let j = 1; j <= 4; j++) rim(a, j * 0.18, 0.009, ice, 0, 0, 0.22);
          radial(a, 4, (o) => box(o, 0.009, 0.81, 0.012, dark, 0, 0.42, 0.225));
          repeat(6, (i, v) => ball(a, 0.032, accent, (0.2 + i * 0.105) * cos(v), 0.53 * sin(v), 0.24));
          box(b, 0.036, 0.82, 0.025, accent, 0, 0.4, 0.25);
          motor(b, -0.85);
        } else if (watch) {
          rim(a, 0.18, 0.038, steel, 0, 1.12);
          box(a, 0.19, 0.19, 0.18, steel, 0, 0.89);
          for (const sign of [-1, 1]) drum(a, 0.083, 0.15, steel, sign * 0.47, 0.74).rotation.x = 0;
          box(b, 0.025, 0.8, 0.025, accent, 0, 0.26, 0.255);
          motor(b, -0.6);
          box(a, 0.052, 0.52, 0.035, steel, 0.17, 0.18, 0.23).rotation.z = -0.81;
          rim(a, 0.16, 0.012, steel, 0, -0.33, 0.23);
          dial(group(a, 0, -0.33, 0.23), 0.12, 0.01, brass, 12);
        } else {
          radial(
            a,
            8,
            (o, i) => (drum(o, 0.086, i % 2 ? 0.38 : 0.59, brass, 0, 0.29, 0.23, 0, 4).rotation.x = 0),
          );
          for (let sign of [-1, 1])
            drum(b, 0.115, 0.74, sign > 0 ? ruby : steel, 0, sign * 0.37, 0.34, 0, 4).rotation.x =
              sign > 0 ? 0 : PI;
          drives.push((t) => (b.rotation.z = 0.57 + 0.27 * sin(t)));
        }
        drum(a, 0.09, 0.14, brass, 0, 0, 0.34);
        break;
      }
      case "antenna": {
        repeat(13, (i) => {
          const f = group(a, (i - 6) * 0.143);
          box(f, 0.106, 1.55, 0.31, i % 2 ? steel : dark);
          box(f, 0.082, 0.11, 0.32, accent, 0, 0.72);
          box(f, 0.082, 0.08, 0.32, ruby, 0, -0.73);
          drives.push((t, p) => (f.scale.y = 0.16 + 0.86 * Math.abs(cos(i * 0.63 + t + p))));
        });
        break;
      }
      case "rack":
      case "library": {
        const n = name === "rack" ? 4 : 7;
        repeat(n, (i) => {
          const tray = group(a, 0, (i - (n - 1) / 2) * 0.36);
          plate(tray, 1.75, 0.295, 1.19, dark);
          box(tray, 1.39, 0.21, 0.045, black, 0, 0, 0.607);
          repeat(9, (j) => box(tray, 0.046, 0.13, 0.036, steel, j * 0.082 - 0.6, 0, 0.645));
          repeat(4, (j) =>
            drum(tray, 0.026, 0.035, j === i % 4 ? accent : brass, 0.32 + j * 0.091, 0, 0.65, 0.026, 12),
          );
          box(tray, 1.46, 0.028, 1.04, accent, 0, 0.158);
          drives.push(
            (t, p) => (tray.position.z = 0.31 * Math.pow(0.5 + 0.5 * cos(i * 1.76 + t + p * 5), 4)),
          );
        });
        if (n === 7) {
          for (const k of [-1, 1]) box(a, 0.13, 2.66, 1.4, steel, k * 0.96);
          roll = 0;
        }
        break;
      }
      case "crest": {
        const shape = new T.Shape();
        shape.moveTo(0, 1.1);
        shape.lineTo(0.9, 0.78);
        shape.quadraticCurveTo(0.95, -0.53, 0, -1.08);
        shape.quadraticCurveTo(-0.95, -0.53, -0.9, 0.78);
        shape.closePath();
        [steel, ruby, black].forEach((mat, i) =>
          piece(
            a,
            new T.ExtrudeGeometry(shape, {
              depth: 0.1,
              bevelSize: 0.03,
              bevelThickness: 0.035,
              bevelSegments: 5,
            }),
            mat,
            0,
            0,
            i * 0.135,
          ).scale.setScalar(1 - i * 0.115),
        );
        crown(b);
        b.position.z = 0.37;
        rim(b, 0.44, 0.024, accent);
        dial(b, 0.38, 0.08, brass, 24);
        motor(b, 0.23);
        break;
      }
      case "skyline": {
        box(a, 1.85, 0.12, 1.64, dark, 0, -0.78);
        repeat(9, (i) => {
          const h = [0.59, 1.05, 0.8, 1.42, 1.94, 1.33, 0.76, 1.18, 0.46][i],
            x = ((i % 3) - 1) * 0.53,
            z = (Math.floor(i / 3) - 1) * 0.5;
          box(a, 0.4, h, 0.38, i % 2 ? dark : steel, x, h / 2 - 0.7, z);
          repeat(Math.floor(h / 0.145), (j) =>
            box(a, 0.32, 0.046, 0.016, (j + i) % 5 ? black : accent, x, j * 0.145 - 0.61, z + 0.195),
          );
        });
        pitch = 0.36;
        break;
      }
      case "vault": {
        plate(a, 1.86, 1.86, 0.43, dark);
        drum(a, 0.84, 0.16, steel, 0, 0, 0.25);
        drum(a, 0.74, 0.18, black, 0, 0, 0.29);
        bolts(a, 0.79, 0.34, 16);
        radial(b, 6, (o, i) => {
          box(o, 0.115, 0.64, 0.1, steel, 0, 0.36, 0.43);
          box(o, 0.16, 0.18, 0.11, brass, 0, 0.58, 0.46);
        });
        rim(b, 0.5, 0.046, steel, 0, 0, 0.5);
        b.position.z = 0.017;
        crown(c);
        c.position.z = 0.53;
        motor(b, 0.24);
        break;
      }
      case "turbine": {
        drum(a, 1, 0.41, dark, 0, 0, -0.21);
        rim(a, 1, 0.083, steel);
        rim(a, 0.91, 0.015, accent);
        bolts(a, 0.99, 0.086, 18);
        radial(b, 22, (o) => {
          box(o, 0.19, 0.68, 0.047, steel, 0, 0.58, 0.1).rotation.set(0.2, 0.76, -0.27);
        });
        drum(b, 0.32, 0.34, dark, 0, 0, 0.16, 0.18);
        rim(b, 0.185, 0.02, brass, 0, 0, 0.327);
        ball(b, 0.135, ruby, 0, 0, 0.33);
        motor(b, 0.66);
        break;
      }
      case "heart": {
        const shape = new T.Shape();
        shape.moveTo(0, -1);
        shape.bezierCurveTo(-1.98, 0.4, -0.68, 1.56, 0, 0.62);
        shape.bezierCurveTo(0.68, 1.56, 1.98, 0.4, 0, -1);
        piece(
          a,
          new T.ExtrudeGeometry(shape, {
            depth: 0.26,
            bevelThickness: 0.11,
            bevelSize: 0.08,
            bevelSegments: 8,
          }),
          ruby,
          0,
          0,
          -0.14,
        );
        wire(
          a,
          [
            [-0.83, 0.05, 0.28],
            [-0.39, 0.05, 0.28],
            [-0.26, 0.34, 0.28],
            [0, -0.4, 0.28],
            [0.17, 0.19, 0.28],
            [0.32, 0.05, 0.28],
            [0.81, 0.05, 0.28],
          ],
          0.029,
          accent,
        );
        drives.push((t) => a.scale.setScalar(1 + 0.047 * Math.pow(Math.max(0, sin(t * 4)), 6)));
        break;
      }
      case "optic":
      case "aperture": {
        drum(a, 0.77, 1.16, black);
        for (let i = 0; i < 9; i++) rim(a, 0.77, 0.029, i === 6 ? ruby : steel, 0, 0, i * 0.133 - 0.52);
        radial(a, 60, (o) => box(o, 0.035, 0.053, 0.48, dark, 0, 0.78, -0.18));
        drum(a, 0.68, 0.043, dark, 0, 0, 0.59);
        if (name === "optic") {
          ball(a, 0.56, 0x194060, 0, 0, 0.6).scale.z = 0.38;
          rim(a, 0.51, 0.024, ice, 0, 0, 0.683);
          dial(b, 0.623, 0.633);
          yaw = -0.64;
        } else {
          radial(b, 10, (o) => {
            const blade = box(o, 0.26, 0.45, 0.033, steel, 0, 0.394, 0.66);
            blade.rotation.set(0.19, 0.21, 0.64);
            drives.push((t) => (blade.position.y = 0.39 + 0.065 * cos(t)));
          });
        }
        motor(b, 0.19);
        break;
      }
      case "gyro": {
        repeat(4, (i) => {
          const g = group(a);
          rim(g, 1 - i * 0.18, 0.054, i % 2 ? brass : steel);
          rim(g, 0.93 - i * 0.18, 0.013, accent);
          for (let sign of [-1, 1]) ball(g, 0.07, black, sign * (1 - i * 0.18));
          g.rotation.z = i * 0.78;
          drives.push((t) => (g.rotation.x = t * (0.19 + i * 0.12) + i * 0.7));
        });
        ball(a, 0.31, ruby);
        break;
      }
      case "lock": {
        const body = group(a, 0, -0.36);
        plate(body, 1.48, 1.14, 0.58, dark);
        box(body, 1.27, 0.9, 0.04, ruby, 0, 0, 0.305);
        drum(body, 0.156, 0.06, black, 0, 0.095, 0.34);
        box(body, 0.117, 0.31, 0.065, black, 0, -0.11, 0.34);
        wire(
          b,
          [
            [-0.51, 0.1, 0],
            [-0.51, 0.65, 0],
            [-0.36, 0.97, 0],
            [0, 1.1, 0],
            [0.36, 0.97, 0],
            [0.51, 0.65, 0],
            [0.51, 0.1, 0],
          ],
          0.108,
          steel,
        );
        drives.push((t) => (b.position.y = 0.13 + 0.13 * sin(t)));
        break;
      }
      case "files": {
        repeat(5, (i) => {
          const f = group(a, 0, 0, (i - 2) * 0.16);
          box(f, 1.32, 1.64, 0.104, i === 4 ? dark : steel);
          box(f, 0.42, 0.14, 0.105, ruby, 0.4, 0.83);
          repeat(6, (j) =>
            box(
              f,
              j % 2 ? 0.69 : 0.94,
              0.035,
              0.025,
              j === 0 ? accent : steel,
              -0.12 * (j % 2),
              0.47 - j * 0.175,
              0.06,
            ),
          );
          drives.push((t) => (f.rotation.z = (i - 2) * (0.15 + 0.065 * sin(t))));
        });
        break;
      }
      case "coins": {
        for (let i = 0; i < 3; i++) {
          const stack = group(a, (i - 1) * 0.72, -0.76, 0);
          repeat([5, 12, 8][i], (j) => {
            const f = group(stack, 0, j * 0.138);
            drum(f, 0.35, 0.113, i === 1 ? brass : steel).rotation.x = 0;
            rim(f, 0.32, 0.014, black, 0, 0.055).rotation.x = PI / 2;
          });
          drives.push((t) => (stack.position.y = -0.76 + 0.12 * sin(t + i)));
        }
        pitch = 0.5;
        break;
      }
      case "helix": {
        repeat(20, (i) => {
          const f = group(a, 0, i * 0.104 - 1);
          f.rotation.y = i * 0.29;
          box(f, 1, 0.05, 0.11, steel);
          for (let sign of [-1, 1]) ball(f, 0.108, sign > 0 ? ruby : brass, sign * 0.51);
        });
        motor(a, 0.5, "y");
        roll = 0.48;
        break;
      }
      case "dish": {
        const pts = [];
        repeat(26, (i) => pts.push(new T.Vector2(i * 0.038, (i * 0.038) ** 2 * 0.56)));
        piece(a, new T.LatheGeometry(pts, 64), steel, 0, -0.39, 0);
        rim(a, 0.958, 0.031, ruby, 0, 0.12).rotation.x = PI / 2;
        radial(b, 3, (o) => (box(o, 0.036, 0.89, 0.036, dark, 0, 0.45, 0.3).rotation.x = -0.56));
        b.rotation.x = 1.57;
        b.position.y = 0.68;
        drum(a, 0.14, 0.29, brass, 0, 0.62).rotation.x = 0;
        box(a, 0.21, 0.62, 0.24, dark, 0, -0.62);
        drum(a, 0.55, 0.13, black, 0, -0.9).rotation.x = 0;
        pitch = 0.72;
        roll = -0.4;
        break;
      }
      case "broken": {
        repeat(8, (i) => {
          if (i === 2 || i === 6) return;
          const o = piece(
            a,
            new T.TorusGeometry(0.74, 0.217, 12, 28, 0.72),
            i % 2 ? ruby : steel,
            0,
            0,
            0,
          );
          o.rotation.z = i * 0.785;
          drives.push((t) => (o.position.z = 0.21 * cos(t + i)));
        });
        motor(a, 0.16);
        break;
      }
      case "console":
      case "medical": {
        const med = name === "medical";
        repeat(med ? 1 : 3, (i) => {
          const f = group(a, med ? 0 : (i - 1) * 1.14, 0.16, med ? 0 : i === 1 ? 0 : 0.24);
          f.rotation.y = med ? 0 : (1 - i) * 0.42;
          box(f, 1.15, 0.84, 0.12, steel);
          box(f, 1.08, 0.78, 0.06, black, 0, 0, 0.07);
          const line = [];
          repeat(23, (j) =>
            line.push([
              j * 0.043 - 0.47,
              med ? [0, 0, 0.11, -0.24, 0.29, 0, 0, 0][j % 8] : 0.18 * sin(j * 0.57 + i),
              0.113,
            ]),
          );
          wire(f, line, 0.016, accent);
          box(f, 0.1, 0.42, 0.12, dark, 0, -0.58);
          box(f, 0.66, 0.069, 0.45, steel, 0, -0.8);
          if (med) {
            box(f, 0.21, 0.055, 0.03, ruby, -0.34, 0.28, 0.12);
            box(f, 0.055, 0.21, 0.03, ruby, -0.34, 0.28, 0.12);
          }
        });
        if (!med) {
          box(a, 1.45, 0.082, 0.54, black, 0, -0.65, 0.57);
          repeat(12, (i) => box(a, 0.078, 0.036, 0.32, steel, (i - 5.5) * 0.116, -0.59, 0.57));
        }
        break;
      }
      case "key": {
        rim(a, 0.41, 0.125, brass, -0.68);
        box(a, 1.55, 0.24, 0.16, brass, 0.49);
        box(a, 1.24, 0.035, 0.03, dark, 0.57, 0.038, 0.08);
        repeat(4, (i) => box(a, 0.118, 0.21 + (i % 2) * 0.125, 0.16, brass, 0.52 + i * 0.214, -0.15));
        roll = 0.68;
        break;
      }
      case "bridge": {
        box(a, 2.45, 0.13, 0.59, dark, 0, -0.28);
        for (let sign of [-1, 1]) {
          box(a, 0.15, 1.53, 0.6, steel, sign * 0.81);
          for (const z of [-0.24, 0.24]) {
            wire(
              a,
              [
                [-1.26, -0.21, z],
                [-0.81, 0.71, z],
                [0, 0.11, z],
                [0.81, 0.71, z],
                [1.26, -0.21, z],
              ],
              0.022,
              brass,
            );
            repeat(6, (i) => {
              const h = 0.37 + 0.5 * (i / 6) ** 2;
              box(a, 0.022, h, 0.023, steel, sign * i * 0.13, h / 2 - 0.23, z);
            });
          }
        }
        break;
      }
      case "reel": {
        drum(a, 0.86, 0.36, black);
        for (const sign of [-1, 1]) {
          rim(a, 0.88, 0.059, steel, 0, 0, sign * 0.22);
          radial(a, 5, (o) => box(o, 0.22, 0.72, 0.065, steel, 0, 0.5, sign * 0.22));
        }
        crown(b);
        b.position.z = 0.25;
        motor(a, 0.31);
        break;
      }
      case "card": {
        box(a, 2.14, 1.36, 0.081, dark);
        box(a, 2.1, 0.21, 0.018, black, 0, 0.37, -0.048);
        repeat(6, (i) =>
          box(
            a,
            0.146,
            0.09,
            0.023,
            brass,
            -0.72 + (i % 2) * 0.16,
            0.22 - Math.floor(i / 2) * 0.104,
            0.05,
          ),
        );
        repeat(4, (i) => box(a, 0.315, 0.043, 0.021, steel, -0.72 + i * 0.456, -0.25, 0.05));
        for (let sign of [-1, 1])
          drum(a, 0.156, 0.022, sign > 0 ? ruby : brass, 0.73 + sign * 0.089, 0.4, 0.06);
        roll = 0.27;
        break;
      }
      case "grid": {
        plate(a, 1.57, 1.3, 0.86, dark);
        repeat(12, (i) => box(a, 0.063, 1, 0.24, steel, (i - 5.5) * 0.104, 0, 0.47));
        repeat(3, (i) => {
          const x = (i - 1) * 0.49;
          drum(a, 0.054, 0.71, brass, x, 0.93).rotation.x = 0;
          repeat(6, (j) => (drum(a, 0.132, 0.058, black, x, 0.72 + j * 0.09).rotation.x = 0));
        });
        break;
      }
      case "switch": {
        plate(a, 1.38, 1.68, 0.26, dark);
        drum(a, 0.41, 0.18, steel, 0, 0, 0.17, 0.31, 6);
        ball(a, 0.24, black, 0, 0, 0.21);
        b.position.z = 0.29;
        drum(b, 0.09, 1, steel, 0, 0, 0.5);
        drum(b, 0.134, 0.41, ruby, 0, 0, 0.97);
        ball(b, 0.132, ruby, 0, 0, 1.17);
        drives.push((t) => (b.rotation.x = 0.57 * sin(t)));
        yaw = -0.82;
        break;
      }
      case "chart": {
        box(a, 2, 0.14, 0.86, dark, 0, -0.85);
        const pts = [];
        repeat(6, (i) => {
          const h = [0.42, 0.77, 0.52, 1.24, 1, 1.81][i],
            x = (i - 2.5) * 0.331;
          box(a, 0.23, h, 0.44, i === 5 ? ruby : steel, x, h / 2 - 0.77);
          pts.push([x, h - 0.58, 0.25]);
          ball(a, 0.048, accent, x, h - 0.58, 0.25);
        });
        wire(a, pts, 0.02, brass);
        break;
      }
      default:
        throw Error(name);
    }
    // Article-only mechanisms share the same transforms on GPU and software.
    const story = typeof document.querySelector === "function" && document.querySelector(".feature");
    if (story) {
      const clamp = (t) => Math.max(0, Math.min(1, t));
      switch (name) {
        case "watch":
          drives.push((t, p) => {
            b.rotation.z = -p * tau * 1.5;
            a.rotation.x = 0.15 * sin(p * PI);
          });
          break;
        case "console":
          a.children.slice(0, 3).forEach((screen, i) =>
            drives.push((t, p) => {
              const focus = Math.max(0, 1 - Math.abs(2 * p - i));
              screen.position.z = (i === 1 ? 0 : 0.24) + 0.43 * focus;
              screen.rotation.y = (1 - i) * (0.42 + 0.29 * focus);
            }),
          );
          break;
        case "key":
          drives.push((t, p) => {
            a.rotation.x = tau * p;
            a.rotation.z = -0.66 * p;
            a.position.x = 0.44 * p - 0.22;
          });
          break;
        case "bridge": {
          const van = group(a, -1, -0.12, 0.04);
          box(van, 0.245, 0.12, 0.135, ruby);
          box(van, 0.12, 0.063, 0.12, steel, -0.024, 0.087);
          for (const x of [-0.075, 0.075]) drum(van, 0.04, 0.15, black, x, -0.06);
          drives.push((t, p) => (van.position.x = 2.12 * p - 1.06));
          break;
        }
        case "reel":
          drives.push((t, p) => {
            a.rotation.z = -tau * 2.4 * p;
            b.rotation.z = a.rotation.z;
            b.position.z = 0.25 + 0.2 * sin(PI * p);
          });
          break;
        case "medical": {
          const scanner = box(a.children[0], 0.013, 0.7, 0.012, steel, -0.47, 0, 0.13);
          drives.push((t, p) => (scanner.position.x = -0.47 + 0.94 * ((p * 3) % 1)));
          break;
        }
        case "card":
          drives.push((t, p) => {
            a.rotation.z = 0.24 - 0.57 * p;
            a.rotation.x = 0.35 * sin(PI * p);
          });
          break;
        case "grid": {
          const markers = [-1, 0, 1].map((i) => ball(a, 0.067, accent, i * 0.49, 1.35));
          markers.forEach((o, i) =>
            drives.push((t, p) => o.scale.setScalar(0.25 + 0.95 * clamp(1 - Math.abs(i - p * 2)))),
          );
          break;
        }
        case "switch":
          drives.push((t, p) => {
            let u = clamp((p - 0.38) * 4);
            b.rotation.x = 0.67 - 1.34 * u * u * (3 - 2 * u);
          });
          break;
        case "chart": {
          const bars = a.children.filter((o, i) => i > 0 && o.geometry.type === "ExtrudeGeometry");
          bars.forEach((bar, i) => {
            const h = bar.position.y + 0.77;
            drives.push((t, p) => {
              const progress = 0.08 + 0.92 * clamp(2 * p - i * 0.18);
              bar.scale.y = progress;
              bar.position.y = h * progress - 0.77;
            });
          });
          a.children.forEach((o) => {
            if (["TubeGeometry", "SphereGeometry"].includes(o.geometry.type))
              drives.push((t, p) => (o.visible = p > 0.92));
          });
          break;
        }
      }
    }
    root.rotation.set(pitch, yaw, roll);
    drives.forEach((fn) => fn(0, 0));
    root.updateMatrixWorld(true);
    const bounds = new T.Box3().setFromObject(root),
      size = bounds.getSize(new T.Vector3());
    root.scale.setScalar(2 / Math.max(size.x, size.y, size.z * 0.84));
    return {
      root,
      update(t, p = 0, x = 0, y = 0) {
        const id = names.indexOf(name),
          speed = 0.26 + id * 0.009;
        root.rotation.set(
          pitch + (0.065 + 0.06 * cos(id)) * sin(t * 0.48) + y + p * 0.18,
          yaw + (0.18 + 0.12 * sin(id)) * sin(t * speed) + x + p * (id % 2 ? -0.96 : 0.92),
          roll + 0.052 * sin(t * 0.51) + p * 0.12,
        );
        if (["key", "card", "bridge", "skyline", "coins"].includes(name))
          root.position.y = 0.055 * sin(t + id);
        if (name === "dish") root.rotation.y += 0.53 * cos(t * 0.65);
        if (!story && name === "card") root.rotation.y += 0.85 * sin(t * 0.64);
        if (name === "core") a.rotation.z = 0.785 + 0.14 * cos(t);
        if (!story && name === "chart") a.scale.y = 0.92 + 0.09 * sin(t * 0.9);
        drives.forEach((fn) => fn(t, p));
      },
    };
  }
  window.Foundry = { build, names };
})(window.THREE);
// A single offscreen renderer serves the hero, scroll stage and homepage chapters.
(() => {
  const T = window.THREE,
    api = window.Foundry;
  const base = new URL("../models/", document.currentScript.src);
  let gpu,
    environment,
    unavailable = false;
  function start() {
    if (gpu || unavailable) return;
    try {
      const canvas = document.createElement("canvas"),
        gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
      if (!gl) {
        unavailable = true;
        return;
      }
      gpu = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
      gpu.setClearColor(0, 0);
      gpu.toneMapping = T.ACESFilmicToneMapping;
      gpu.toneMappingExposure = 1.15;
      const room = new T.Scene();
      room.background = new T.Color(0x282b35);
      for (const [x, y, z, w, h, color, strength] of [
        [-4, 3, 2, 4, 6, 0xe2edff, 5],
        [4, 0.5, 3, 1, 5, 0xffe6c9, 4],
        [-3, -1, -3, 3, 5, 0xff1631, 6],
        [0, 4, -2, 6, 1, 0xffffff, 7],
        [1, -4, 1, 5, 0.8, 0x709cff, 3],
        [0, 1, 5, 3, 0.32, 0xffffff, 3],
      ]) {
        const card = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color }));
        card.material.color.multiplyScalar(strength);
        card.position.set(x, y, z);
        card.lookAt(0, 0, 0);
        room.add(card);
      }
      const pm = new T.PMREMGenerator(gpu);
      environment = pm.fromScene(room, 0.03, 0.1, 25).texture;
      pm.dispose();
      room.children.forEach((o) => {
        o.geometry.dispose();
        o.material.dispose();
      });
      canvas.addEventListener("webglcontextlost", () => (unavailable = true));
    } catch (e) {
      unavailable = true;
    }
  }
  api.view = function (name, tone = 0xff203a) {
    const fallback = new Image();
    fallback.src = new URL(name + ".webp", base).href;
    let rig,
      cam,
      scene,
      key,
      side,
      software,
      failed = false;
    return (ctx, t, p, x, y, cx, cy, size) => {
      start();
      if (!unavailable) {
        try {
          if (!scene) {
            scene = new T.Scene();
            scene.environment = environment;
            cam = new T.PerspectiveCamera(33, 1, 0.05, 20);
            cam.position.z = 4.78;
            rig = api.build(name, tone);
            scene.add(rig.root);
            key = new T.DirectionalLight(0xf8faff, 2.75);
            side = new T.DirectionalLight(tone, 3.4);
            side.position.set(-4, 0, -2);
            const rim = new T.DirectionalLight(0x92baff, 3.5);
            rim.position.set(1, 3, -3);
            scene.add(key, side, rim, new T.HemisphereLight(0xf1f5ff, 0x391f31, 0.64));
          }
          rig.update(t, p, x, y);
          key.position.set(2.9 * Math.sin(t * 0.52) + p, 3.2, 3.5);
          const res = matchMedia("(pointer:coarse)").matches ? 560 : 840;
          if (gpu.domElement.width !== res) gpu.setSize(res, res, false);
          gpu.render(scene, cam);
          ctx.drawImage(gpu.domElement, cx - size / 2, cy - size / 2, size, size);
          return;
        } catch (e) {
          unavailable = true;
          console.warn("Using rendered model artwork", e);
        }
      }
      if (!failed) {
        try {
          if (!software)
            software = api.software(
              rig || api.build(name, tone),
              Math.min(540, Math.max(260, Math.round(size))),
            );
          ctx.drawImage(software(t, p, x, y), cx - size / 2, cy - size / 2, size, size);
          return;
        } catch (err) {
          failed = true;
          console.warn("Using model still", err);
        }
      }
      if (fallback.naturalWidth) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(0.04 * Math.sin(t * 0.67) + p * 0.24 + x * 0.3);
        ctx.scale(1 - 0.09 * Math.abs(Math.sin(x)), 1 - 0.06 * Math.abs(Math.sin(y)));
        ctx.drawImage(fallback, -size / 2, -size / 2, size, size);
        ctx.restore();
      }
    };
  };
})();

// Rasterize the same Three.js meshes on devices without WebGL2.
// Depth buffering preserves occlusion between moving parts. Lighting is
// evaluated per vertex against broad studio strips in view space.
window.Foundry.software = function (rig, dim) {
  const T = window.THREE,
    buf = document.createElement("canvas");
  buf.width = buf.height = dim;
  const ctx = buf.getContext("2d"),
    frame = ctx.createImageData(dim, dim),
    rgba = frame.data,
    zbuf = new Float32Array(dim * dim);
  const parts = [],
    pos = new T.Vector3(),
    normal = new T.Vector3(),
    nm = new T.Matrix3();
  rig.root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry,
      p = g.attributes.position,
      n = g.attributes.normal,
      m = o.material;
    const idx = g.index?.array || Uint32Array.from({ length: p.count }, (_, i) => i);
    parts.push({
      o,
      p,
      n,
      idx,
      color: m.color.clone().convertLinearToSRGB(),
      lit: m.emissive.getHex() !== 0,
      screen: new Float32Array(p.count * 6),
    });
  });
  const clamp = (n) => Math.min(1, Math.max(0, n));
  return function (t, p, x, y) {
    rig.update(t, p, x, y);
    rig.root.updateMatrixWorld(true);
    zbuf.fill(-100);
    rgba.fill(0);
    const sweep = Math.sin(t * 0.58) * 0.31;
    for (const part of parts) {
      if (!part.o.visible) continue;
      const { o, p: verts, n, idx, color, lit, screen: v } = part;
      nm.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < verts.count; i++) {
        pos.fromBufferAttribute(verts, i).applyMatrix4(o.matrixWorld);
        normal.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
        const k = i * 6,
          scale = (dim * 1.7) / (4.78 - pos.z);
        v[k] = dim * 0.5 + pos.x * scale;
        v[k + 1] = dim * 0.5 - pos.y * scale;
        v[k + 2] = pos.z;
        const a = normal.x,
          b = normal.y,
          c = normal.z;
        const spec =
          clamp(1 - 7 * Math.abs(a + 0.42 - sweep + b * 0.32)) * clamp(c * 1.8) +
          clamp(1 - 9 * Math.abs(b - 0.38 + a * 0.28)) * clamp(c * 1.2);
        const diffuse =
          0.29 + 0.87 * clamp(-a * 0.33 + b * 0.64 + c * 0.52) + spec * 0.77 + (lit ? 0.8 : 0);
        const rim = (1 - Math.abs(c)) ** 3,
          red = clamp(-a * 2) * rim,
          blue = clamp(a + b) * rim;
        v[k + 3] = color.r * 255 * diffuse + spec * 76 + red * 208 + blue * 64;
        v[k + 4] = color.g * 255 * diffuse + spec * 87 + blue * 139 + red * 13;
        v[k + 5] = color.b * 255 * diffuse + spec * 103 + blue * 210 + red * 37;
      }
      for (let k = 0; k < idx.length; k += 3) {
        const a = idx[k] * 6,
          b = idx[k + 1] * 6,
          c = idx[k + 2] * 6;
        const ax = v[a],
          ay = v[a + 1],
          bx = v[b],
          by = v[b + 1],
          cx = v[c],
          cy = v[c + 1];
        const area = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
        if (area >= -0.0001) continue;
        const left = Math.max(0, Math.floor(Math.min(ax, bx, cx))),
          right = Math.min(dim - 1, Math.ceil(Math.max(ax, bx, cx)));
        const top = Math.max(0, Math.floor(Math.min(ay, by, cy))),
          bottom = Math.min(dim - 1, Math.ceil(Math.max(ay, by, cy)));
        const dx = (by - cy) / area,
          ex = (cy - ay) / area,
          dy = (cx - bx) / area,
          ey = (ax - cx) / area;
        for (let j = top; j <= bottom; j++) {
          let u = dx * (left - cx) + dy * (j - cy),
            q = ex * (left - cx) + ey * (j - cy);
          for (let i = left; i <= right; i++, u += dx, q += ex) {
            const w = 1 - u - q;
            if (u < 0 || q < 0 || w < 0) continue;
            const h = j * dim + i,
              z = u * v[a + 2] + q * v[b + 2] + w * v[c + 2];
            if (z <= zbuf[h]) continue;
            zbuf[h] = z;
            for (let l = 0; l < 3; l++)
              rgba[4 * h + l] = u * v[a + 3 + l] + q * v[b + 3 + l] + w * v[c + 3 + l];
            rgba[4 * h + 3] = 255;
          }
        }
      }
    }
    ctx.putImageData(frame, 0, 0);
    return buf;
  };
};
