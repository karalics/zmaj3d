window.ZmajWorld3D = (() => {
  const GL = window.ZmajGL3D;

  function terrainHeight(x, z) {
    // Keep river confluence & Belgrade/Zemun valley gentle, raise rolling Šumadija hills toward edges
    const r = Math.hypot(x, z);
    const edgeFactor = Math.min(1, Math.max(0, (r - 140) / 420));
    const hillWave =
      Math.sin(x * 0.008) * Math.cos(z * 0.007) * 16 +
      Math.sin(x * 0.019 + 1.2) * Math.sin(z * 0.017) * 6;
    return Math.max(0, edgeFactor * (22 + hillWave * 1.45));
  }

  // River centerline Z as a function of X (confluence of Sava & Danube)
  function riverCenterZ(x) {
    return Math.sin(x * 0.0042) * 44 - 28;
  }

  function isRiverZone(x, z) {
    const rz = riverCenterZ(x);
    const mainDanube = Math.abs(z - rz) < 34;
    // Sava tributary joining from south-west (+Z, -X)
    const savaBranch = x < 40 && z > -10 && Math.abs((x + 40) * 0.85 - (z + 10) * 0.65) < 22;
    return mainDanube || savaBranch;
  }

  function buildTerrainMesh(renderer) {
    const b = new GL.MeshBuilder();
    const size = 1300;
    const steps = 52;
    const half = size * 0.5;
    const step = size / steps;

    for (let ix = 0; ix < steps; ix++) {
      for (let iz = 0; iz < steps; iz++) {
        const x0 = -half + ix * step;
        const x1 = x0 + step;
        const z0 = -half + iz * step;
        const z1 = z0 + step;

        const cx = (x0 + x1) * 0.5;
        const cz = (z0 + z1) * 0.5;

        // Carve riverbed below water surface
        const river = isRiverZone(cx, cz);
        let y00 = terrainHeight(x0, z0);
        let y10 = terrainHeight(x1, z0);
        let y11 = terrainHeight(x1, z1);
        let y01 = terrainHeight(x0, z1);

        if (river) {
          y00 = Math.min(y00, 0.4);
          y10 = Math.min(y10, 0.4);
          y11 = Math.min(y11, 0.4);
          y01 = Math.min(y01, 0.4);
        } else {
          // Keep Bežanija airfield & landmark pads flat and level
          const airDist = Math.hypot(cx - 72, cz - 108);
          if (airDist < 78) { y00 = 2; y10 = 2; y11 = 2; y01 = 2; }
        }

        // Rich Serbian meadow & Šumadija hill color variation
        const shade = Math.sin(cx * 0.023) * Math.cos(cz * 0.019) * 0.05;
        const hAvg = (y00 + y10 + y11 + y01) * 0.25;
        let col;
        if (river) {
          col = [0.34, 0.39, 0.32, 1];
        } else if (isRiverZone(cx, cz + 14) || isRiverZone(cx, cz - 14)) {
          // Warm sandy/pebbly riverbank
          col = [0.58 + shade, 0.52 + shade, 0.38 + shade, 1];
        } else if (hAvg > 22) {
          // Forested Šumadija hills
          col = [0.29 + shade, 0.41 + shade, 0.25 + shade, 1];
        } else {
          // Sunlit Serbian plain & meadows
          col = [0.42 + shade, 0.55 + shade, 0.31 + shade, 1];
        }
        b.quad([x0, y00, z0], [x0, y01, z1], [x1, y11, z1], [x1, y10, z0], col);
      }
    }
    return renderer.uploadMesh(b);
  }

  function buildRiverMesh(renderer) {
    const b = new GL.MeshBuilder();
    const col = [0.22, 0.45, 0.58, 0.94];
    const size = 1220;
    const steps = 52;
    const half = size * 0.5;
    const step = size / steps;
    const wy = 1.85;

    for (let ix = 0; ix < steps; ix++) {
      for (let iz = 0; iz < steps; iz++) {
        const x0 = -half + ix * step;
        const x1 = x0 + step;
        const z0 = -half + iz * step;
        const z1 = z0 + step;
        const cx = (x0 + x1) * 0.5;
        const cz = (z0 + z1) * 0.5;
        if (!isRiverZone(cx, cz)) continue;
        const shimmer = Math.sin(cx * 0.07 + cz * 0.05) * 0.04;
        const c = [col[0] + shimmer, col[1] + shimmer, col[2] + shimmer * 0.6, col[3]];
        b.quad([x0, wy, z0], [x0, wy, z1], [x1, wy, z1], [x1, wy, z0], c);
      }
    }
    return renderer.uploadMesh(b);
  }

  function buildBelgradeLandmarks(renderer) {
    const b = new GL.MeshBuilder();

    // =====================================================
    // 1. KALEMEGDAN FORTRESS (Belgrade Fortress) at (-85, 0, -108)
    // =====================================================
    const kx = -85, kz = -108;
    const stone = [0.74, 0.69, 0.6, 1];
    const stoneDark = [0.6, 0.55, 0.47, 1];
    const copper = [0.29, 0.45, 0.43, 1];

    // Elevated fortress bluff plateau
    b.box(kx, 4.5, kz, 64, 9, 48, [0.46, 0.48, 0.36, 1]);
    // Main fortress ramparts & bastions
    b.box(kx, 12, kz, 48, 8, 32, stone);
    b.box(kx - 22, 13, kz, 12, 10, 38, stoneDark);
    b.box(kx + 22, 13, kz, 12, 10, 38, stoneDark);
    // Corner bastion towers
    [[-24, -18], [24, -18], [-24, 18], [24, 18]].forEach(([dx, dz]) => {
      b.cylinder(kx + dx, 13, kz + dz, 5.2, 5.2, 11, 8, stone);
    });
    // Crenellation blocks along top wall
    for (let i = -18; i <= 18; i += 6) {
      b.box(kx + i, 16.8, kz + 15.5, 3.2, 2.2, 2.2, stoneDark);
      b.box(kx + i, 16.8, kz - 15.5, 3.2, 2.2, 2.2, stoneDark);
    }

    // Sahat-kula (Clock Tower of Kalemegdan!)
    const tx = kx + 6, tz = kz + 4;
    b.box(tx, 25, tz, 7.5, 22, 7.5, [0.85, 0.79, 0.69, 1]);
    b.box(tx, 36.5, tz, 9.2, 2.2, 9.2, stoneDark);
    b.cylinder(tx, 40.5, tz, 4.2, 0.2, 7.5, 8, copper);
    // White clock faces on all 4 sides
    b.box(tx, 32, tz + 3.9, 3.6, 3.6, 0.3, [0.96, 0.92, 0.82, 1]);
    b.box(tx, 32, tz - 3.9, 3.6, 3.6, 0.3, [0.96, 0.92, 0.82, 1]);
    b.box(tx + 3.9, 32, tz, 0.3, 3.6, 3.6, [0.96, 0.92, 0.82, 1]);
    b.box(tx - 3.9, 32, tz, 0.3, 3.6, 3.6, [0.96, 0.92, 0.82, 1]);

    // Orthodox Church with dome & golden cross inside Kalemegdan
    const cx = kx - 10, cz = kz + 2;
    b.box(cx, 17, cz, 13, 8.5, 11, [0.88, 0.83, 0.73, 1]);
    b.ellipsoid(cx, 22, cz, 4.8, 5.2, 4.8, 10, 6, copper, true);
    b.box(cx, 29, cz, 0.6, 4.5, 0.6, [0.86, 0.68, 0.28, 1]);
    b.box(cx, 29.8, cz, 2.8, 0.5, 0.6, [0.86, 0.68, 0.28, 1]);

    // =====================================================
    // 2. ZEMUN & GARDOŠ HILL (+105, 0, -118)
    // =====================================================
    const zx = 105, zz = -118;
    // Gardoš hill mound
    b.ellipsoid(zx, 1, zz, 48, 14, 42, 12, 6, [0.39, 0.5, 0.29, 1], true);

    // Red-roofed Zemun old town houses around hillside
    const houseCoords = [
      [-26, 8, 11, 9, 10], [-12, 22, 12, 8, 10], [18, 16, 13, 9, 11],
      [28, -2, 11, 8, 10], [-28, -12, 12, 9, 10], [14, -22, 12, 8, 10],
      [-6, -24, 11, 8, 9], [32, 14, 10, 8, 9], [-36, 16, 11, 8, 9]
    ];
    houseCoords.forEach(([dx, dz, hw, hh, hd], idx) => {
      const hx = zx + dx, hz = zz + dz;
      const hy = Math.max(3, 11 - Math.hypot(dx, dz) * 0.18);
      const wall = idx % 2 === 0 ? [0.91, 0.86, 0.76, 1] : [0.86, 0.79, 0.68, 1];
      const roof = [0.68, 0.29, 0.21, 1];
      b.box(hx, hy + hh * 0.5, hz, hw, hh, hd, wall);
      // Pitched terracotta roof prism
      const ry = hy + hh;
      b.tri([hx - hw * 0.55, ry, hz - hd * 0.55], [hx, ry + 4.2, hz - hd * 0.55], [hx + hw * 0.55, ry, hz - hd * 0.55], roof);
      b.tri([hx + hw * 0.55, ry, hz + hd * 0.55], [hx, ry + 4.2, hz + hd * 0.55], [hx - hw * 0.55, ry, hz + hd * 0.55], roof);
      b.quad([hx - hw * 0.55, ry, hz + hd * 0.55], [hx - hw * 0.55, ry, hz - hd * 0.55], [hx, ry + 4.2, hz - hd * 0.55], [hx, ry + 4.2, hz + hd * 0.55], roof);
      b.quad([hx, ry + 4.2, hz + hd * 0.55], [hx, ry + 4.2, hz - hd * 0.55], [hx + hw * 0.55, ry, hz - hd * 0.55], [hx + hw * 0.55, ry, hz + hd * 0.55], roof);
    });

    // Iconic Gardoš / Millennium Tower (Kula Sibinjanin Janko)
    const gx = zx - 2, gz = zz + 2;
    b.box(gx, 24, gz, 9.5, 22, 9.5, [0.82, 0.76, 0.66, 1]);
    b.box(gx, 35.5, gz, 11.4, 2.4, 11.4, [0.71, 0.65, 0.56, 1]);
    b.box(gx, 40.5, gz, 7.6, 7.5, 7.6, [0.86, 0.8, 0.7, 1]);
    // Steep red-tiled pyramidal roof
    b.cylinder(gx, 49, gz, 6.2, 0.15, 11, 4, [0.64, 0.25, 0.19, 1]);

    // =====================================================
    // 3. BEŽANIJA AERODROM (Zemun Airfield) at (+72, 2, +108)
    // =====================================================
    const ax = 72, az = 108;
    // Mowed grass runway strip
    b.box(ax, 2.3, az, 108, 0.5, 22, [0.51, 0.63, 0.35, 1]);
    // Runway white boundary markers
    for (let rx = -46; rx <= 46; rx += 16) {
      b.box(ax + rx, 2.65, az, 6, 0.2, 1.2, [0.94, 0.91, 0.82, 1]);
    }
    // 3 Vintage Arched Wooden Hangars along north edge of airfield
    const wood = [0.48, 0.39, 0.29, 1];
    const woodDark = [0.25, 0.2, 0.16, 1];
    [-26, 0, 26].forEach((dx, i) => {
      const hx = ax + dx, hz = az - 22;
      const hw = i === 1 ? 24 : 18;
      const hh = i === 1 ? 10 : 8;
      b.box(hx, 2 + hh * 0.5, hz, hw, hh, 15, wood);
      b.ellipsoid(hx, 2 + hh, hz, hw * 0.54, 5.2, 7.8, 10, 5, [0.42, 0.34, 0.25, 1], true);
      // Dark open hangar bay doors
      b.box(hx, 2 + hh * 0.44, hz + 7.6, hw * 0.66, hh * 0.8, 0.6, woodDark);
    });
    // Airfield control tower hut
    b.box(ax + 42, 5.5, az - 20, 8, 7, 8, [0.84, 0.78, 0.66, 1]);
    b.box(ax + 42, 10.5, az - 20, 9.2, 3, 9.2, [0.24, 0.36, 0.48, 1]);
    // Windsock pole & crimson windsock
    b.cylinder(ax - 42, 10, az - 18, 0.35, 0.25, 16, 6, [0.86, 0.82, 0.74, 1]);
    b.cylinder(ax - 38, 16.8, az - 18, 1.1, 0.4, 7.5, 6, [0.78, 0.19, 0.22, 1], 'x');

    // =====================================================
    // 4. STEEL-TRUSS BRIDGE OVER THE SAVA RIVER
    // =====================================================
    const bx = -34, bz = riverCenterZ(bx);
    b.box(bx, 4.8, bz, 12, 1.4, 82, [0.34, 0.36, 0.39, 1]);
    // Bridge stone piers & steel arches
    [-26, 0, 26].forEach((dz) => {
      b.box(bx, 2.6, bz + dz, 13, 5.2, 4.5, stoneDark);
    });
    [-5.5, 5.5].forEach((dx) => {
      b.rod([bx + dx, 6, bz - 36], [bx + dx, 12.5, bz], 0.45, [0.24, 0.28, 0.32, 1], 5);
      b.rod([bx + dx, 12.5, bz], [bx + dx, 6, bz + 36], 0.45, [0.24, 0.28, 0.32, 1], 5);
      for (let s = -28; s <= 28; s += 9) {
        b.rod([bx + dx, 5.6, bz + s], [bx + dx, 11.8 - Math.abs(s) * 0.14, bz + s], 0.25, [0.28, 0.31, 0.35, 1], 4);
      }
    });

    // Distant village houses & poplar trees scattered across the Serbian valley
    for (let i = 0; i < 42; i++) {
      const ang = (i / 42) * Math.PI * 2 + (i % 3) * 0.15;
      const dist = 135 + (i % 7) * 36;
      const tx = Math.cos(ang) * dist;
      const tz = Math.sin(ang) * dist;
      if (isRiverZone(tx, tz)) continue;
      if (Math.hypot(tx - ax, tz - az) < 82) continue;
      const ty = terrainHeight(tx, tz);
      if (i % 3 === 0) {
        // Rural Serbian cottage
        b.box(tx, ty + 2.4, tz, 8, 4.8, 6.5, [0.89, 0.84, 0.74, 1]);
        b.box(tx, ty + 5.6, tz, 8.6, 1.8, 7.2, [0.64, 0.27, 0.21, 1]);
      } else {
        // Poplar / Balkan oak tree
        b.cylinder(tx, ty + 2.2, tz, 0.6, 0.45, 4.4, 5, [0.38, 0.28, 0.19, 1]);
        b.ellipsoid(tx, ty + 6.8, tz, 3.4, 5.2, 3.4, 6, 4, [0.25, 0.4, 0.22, 1], false);
      }
    }

    return renderer.uploadMesh(b);
  }

  // ===================== 3D SKY DOME & SUN =====================
  function buildSkyDomeMesh(renderer) {
    const b = new GL.MeshBuilder();
    const radius = 920;
    const segs = 24;
    const rings = 14;
    for (let r = 0; r < rings; r++) {
      const p0 = -0.42 + (r / rings) * (Math.PI * 0.68);
      const p1 = -0.42 + ((r + 1) / rings) * (Math.PI * 0.68);
      const y0 = Math.sin(p0), rad0 = Math.cos(p0);
      const y1 = Math.sin(p1), rad1 = Math.cos(p1);

      const colAtY = (y) => {
        if (y < -0.02) {
          // Warm misty Balkan horizon haze below skyline
          const k = Math.max(0, Math.min(1, (y + 0.42) / 0.4));
          return [0.62 + k * 0.34, 0.66 + k * 0.16, 0.62 + k * 0.04, 1];
        }
        const t = Math.max(0, Math.min(1, y / 0.82));
        const hor = [0.95, 0.81, 0.62];
        const mid = [0.45, 0.69, 0.86];
        const zen = [0.16, 0.36, 0.62];
        if (t < 0.34) {
          const k = t / 0.34;
          return [hor[0] + (mid[0] - hor[0]) * k, hor[1] + (mid[1] - hor[1]) * k, hor[2] + (mid[2] - hor[2]) * k, 1];
        }
        const k = (t - 0.34) / 0.66;
        return [mid[0] + (zen[0] - mid[0]) * k, mid[1] + (zen[1] - mid[1]) * k, mid[2] + (zen[2] - mid[2]) * k, 1];
      };

      const c0 = colAtY(y0);
      const c1 = colAtY(y1);
      for (let s = 0; s < segs; s++) {
        const t0 = (s / segs) * Math.PI * 2;
        const t1 = ((s + 1) / segs) * Math.PI * 2;
        const v00 = [Math.cos(t0) * rad0 * radius, y0 * radius, Math.sin(t0) * rad0 * radius];
        const v10 = [Math.cos(t1) * rad0 * radius, y0 * radius, Math.sin(t1) * rad0 * radius];
        const v11 = [Math.cos(t1) * rad1 * radius, y1 * radius, Math.sin(t1) * rad1 * radius];
        const v01 = [Math.cos(t0) * rad1 * radius, y1 * radius, Math.sin(t0) * rad1 * radius];
        // Inward-facing normals + explicit color so sky dome is 100% smooth in all directions!
        b.pushVert(v00, [0, 1, 0], c0);
        b.pushVert(v11, [0, 1, 0], c1);
        b.pushVert(v10, [0, 1, 0], c0);
        b.pushVert(v00, [0, 1, 0], c0);
        b.pushVert(v01, [0, 1, 0], c1);
        b.pushVert(v11, [0, 1, 0], c1);
      }
    }
    return renderer.uploadMesh(b);
  }

  function buildSunMesh(renderer) {
    const b = new GL.MeshBuilder();
    b.ellipsoid(0, 0, 0, 48, 48, 48, 12, 8, [1.0, 0.94, 0.78, 1.0], false);
    return renderer.uploadMesh(b);
  }

  // ===================== 3D CLOUD CLUSTER =====================
  function buildCloudMesh(renderer) {
    const b = new GL.MeshBuilder();
    const puffs = [
      [0, 0, 0, 18, 8, 13],
      [-14, 2, 3, 13, 7, 10],
      [15, 1, -2, 14, 7, 11],
      [3, 5, 2, 13, 8, 10],
      [-6, 4, -5, 12, 6, 9]
    ];
    puffs.forEach(([x, y, z, rx, ry, rz]) => {
      b.ellipsoid(x, y, z, rx, ry, rz, 8, 5, [1.0, 0.97, 0.91, 0.86], false);
    });
    return renderer.uploadMesh(b);
  }

  // ===================== 3D ZMAJ FIZIR FN COCKPIT & BIPLANE MESHES =====================
  // Local aircraft coordinates: +X right, +Y up, -Z forward!
  function buildPlayerPlaneMeshes(renderer, fuselageCol, stripeCol) {
    const linen = [fuselageCol[0], fuselageCol[1], fuselageCol[2], 1];
    const wingCol = [Math.min(1, fuselageCol[0] * 1.04), Math.min(1, fuselageCol[1] * 1.02), Math.min(1, fuselageCol[2] * 0.96), 1];
    const stripe = [stripeCol[0], stripeCol[1], stripeCol[2], 1];
    const metal = [0.23, 0.26, 0.3, 1];
    const wood = [0.42, 0.27, 0.16, 1];
    const leather = [0.31, 0.19, 0.11, 1];
    const brass = [0.83, 0.65, 0.29, 1];

    // 1. INTERIOR COCKPIT MESH (visible from inside cockpit view!)
    const cb = new GL.MeshBuilder();

    // Sleek Zmaj Fizir FN nose cowling sloping gently forward (-Z) below sightline
    cb.box(0, -0.28, -2.12, 0.82, 0.66, 1.95, linen);
    // Painted squadron dorsal stripe along cowling top
    cb.box(0, 0.06, -2.1, 0.34, 0.03, 1.88, stripe);
    // Tapered dark inline-6 engine front block
    cb.box(0, -0.32, -3.15, 0.68, 0.56, 0.28, metal);
    // Side exhaust manifolds
    cb.box(-0.43, -0.18, -2.15, 0.09, 0.12, 1.15, metal);
    cb.box(0.43, -0.18, -2.15, 0.09, 0.12, 1.15, metal);

    // TWIN SYNCHRONIZED DARNE 7,92 mm MACHINE GUNS right on the nose cowling!
    [-0.22, 0.22].forEach((gx) => {
      cb.box(gx, 0.13, -1.72, 0.09, 0.1, 0.56, [0.16, 0.18, 0.22, 1]);
      cb.cylinder(gx, 0.14, -2.28, 0.022, 0.022, 0.54, 6, [0.2, 0.22, 0.26, 1], 'z');
      cb.box(gx, 0.1, -1.66, 0.13, 0.04, 0.2, brass);
    });

    // VINTAGE BRASS-FRAMED GLASS WINDSCREEN ahead of cockpit
    const wsBotY = 0.02, wsTopY = 0.38, wsZ = -1.06;
    cb.rod([-0.42, wsBotY, wsZ], [-0.35, wsTopY, wsZ - 0.14], 0.018, brass, 5);
    cb.rod([0.42, wsBotY, wsZ], [0.35, wsTopY, wsZ - 0.14], 0.018, brass, 5);
    cb.rod([-0.35, wsTopY, wsZ - 0.14], [0.35, wsTopY, wsZ - 0.14], 0.018, brass, 5);
    cb.quad(
      [-0.4, wsBotY + 0.02, wsZ - 0.01],
      [0.4, wsBotY + 0.02, wsZ - 0.01],
      [0.34, wsTopY - 0.02, wsZ - 0.13],
      [-0.34, wsTopY - 0.02, wsZ - 0.13],
      [0.78, 0.89, 0.96, 0.14]
    );

    // DOPPEDECKER UPPER WING overhead! Raised cleanly so sky & horizon stay wide open!
    const uwY = 1.38, uwZ = -1.18;
    cb.wing(0, uwY, uwZ, 3.75, 1.24, 0.08, wingCol);
    // Serbian Royal Yugoslav blue-white-red roundels on UNDERSIDE of upper wing!
    [-1.88, 1.88].forEach((rx) => {
      cb.discXZ(rx, uwY - 0.048, uwZ, 0.38, 12, [0.11, 0.27, 0.45, 1], true);
      cb.discXZ(rx, uwY - 0.052, uwZ, 0.25, 12, [0.96, 0.94, 0.89, 1], true);
      cb.discXZ(rx, uwY - 0.056, uwZ, 0.13, 10, [0.72, 0.14, 0.17, 1], true);
    });

    // Sleek wooden Cabane struts & thin cross bracing wires framing the left/right sky!
    [-1, 1].forEach((side) => {
      const s = side;
      cb.rod([s * 0.44, 0.02, -1.46], [s * 0.78, uwY - 0.04, uwZ - 0.32], 0.02, wood, 5);
      cb.rod([s * 0.44, 0.02, -0.68], [s * 0.78, uwY - 0.04, uwZ + 0.32], 0.02, wood, 5);
      // Fine diagonal bracing wires
      cb.rod([s * 0.44, 0.02, -1.42], [s * 0.78, uwY - 0.04, uwZ + 0.28], 0.006, [0.2, 0.22, 0.26, 1], 4);
      cb.rod([s * 0.44, 0.02, -0.7], [s * 0.78, uwY - 0.04, uwZ - 0.28], 0.006, [0.2, 0.22, 0.26, 1], 4);
      // Outer interplane N-struts
      cb.rod([s * 2.55, -0.52, -1.12], [s * 2.55, uwY - 0.04, uwZ - 0.32], 0.026, wood, 5);
      cb.rod([s * 2.55, -0.52, -1.12], [s * 2.55, uwY - 0.04, uwZ + 0.32], 0.026, wood, 5);
    });

    // Lower wings peeking out cleanly left & right below cockpit rim
    cb.wing(0, -0.52, -1.04, 3.6, 1.24, 0.09, wingCol);

    // Warm walnut top deck bridging the instrument panel seamlessly to the engine cowling
    cb.box(0, -0.34, -1.04, 1.04, 0.24, 0.34, [0.32, 0.21, 0.13, 1]);
    // Low-profile padded leather cockpit side rails
    cb.box(-0.56, -0.48, -0.18, 0.18, 0.48, 1.66, leather);
    cb.box(0.56, -0.48, -0.18, 0.18, 0.48, 1.66, leather);
    cb.box(-0.51, -0.22, -0.22, 0.045, 0.045, 1.42, brass);
    cb.box(0.51, -0.22, -0.22, 0.045, 0.045, 1.42, brass);
    // Wood interior floor & throttle quadrant
    cb.box(-0.45, -0.32, -0.35, 0.06, 0.16, 0.32, wood);
    cb.rod([-0.43, -0.24, -0.28], [-0.39, -0.1, -0.35], 0.014, brass, 4);
    // Rear turtledeck behind pilot
    cb.box(0, -0.24, 1.18, 0.9, 0.66, 1.2, linen);

    // 2. EXTERIOR FULL ZMAJ FIZIR FN BIPLANE MESH (for 3rd-Person & Hangar Flyby!)
    const eb = new GL.MeshBuilder();
    // Fuselage main body
    eb.box(0, -0.08, -1.65, 0.94, 0.96, 2.75, linen);
    eb.box(0, -0.04, 1.15, 0.78, 0.88, 2.95, linen);
    eb.box(0, 0.02, 2.85, 0.36, 0.56, 1.25, linen);
    // Squadron stripe along fuselage sides
    eb.box(-0.48, 0.02, 0.2, 0.04, 0.22, 4.8, stripe);
    eb.box(0.48, 0.02, 0.2, 0.04, 0.22, 4.8, stripe);
    // Inline-6 engine cowling & nose
    eb.box(0, -0.1, -3.05, 0.84, 0.82, 0.78, metal);
    // Cockpit dark opening & leather coaming
    eb.box(0, 0.44, 0.25, 0.76, 0.18, 1.32, leather);
    eb.box(0, 0.47, 0.25, 0.62, 0.14, 1.15, [0.14, 0.11, 0.09, 1]);
    // Pilot leather helmet & goggles silhouette
    eb.ellipsoid(0, 0.66, 0.28, 0.22, 0.24, 0.23, 8, 6, [0.42, 0.26, 0.14, 1], false);
    eb.box(0, 0.68, 0.06, 0.3, 0.12, 0.08, [0.12, 0.16, 0.22, 1]);
    // Vertical tail fin + Serbian Blue-White-Red Rudder!
    eb.box(0, 0.62, 3.35, 0.14, 1.15, 1.05, linen);
    eb.box(0, 0.64, 3.76, 0.16, 1.08, 0.26, [0.11, 0.27, 0.45, 1]);
    eb.box(0, 0.64, 3.5, 0.16, 1.08, 0.26, [0.96, 0.94, 0.89, 1]);
    eb.box(0, 0.64, 3.24, 0.16, 1.08, 0.26, [0.72, 0.14, 0.17, 1]);
    // Horizontal tailplane
    eb.wing(0, 0.28, 3.25, 1.25, 0.82, 0.09, wingCol);
    // Double Staggered Wings (Doppeldecker!)
    eb.wing(0, 1.18, -1.12, 3.65, 1.38, 0.11, wingCol);
    eb.wing(0, -0.42, -0.92, 3.55, 1.32, 0.10, wingCol);
    // Serbian roundels on upper & lower wings
    [-1.95, 1.95].forEach((rx) => {
      eb.discXZ(rx, 1.242, -1.12, 0.44, 12, [0.11, 0.27, 0.45, 1], false);
      eb.discXZ(rx, 1.246, -1.12, 0.29, 12, [0.96, 0.94, 0.89, 1], false);
      eb.discXZ(rx, 1.250, -1.12, 0.14, 10, [0.72, 0.14, 0.17, 1], false);
      eb.discXZ(rx, -0.476, -0.92, 0.42, 12, [0.11, 0.27, 0.45, 1], true);
      eb.discXZ(rx, -0.480, -0.92, 0.28, 12, [0.96, 0.94, 0.89, 1], true);
      eb.discXZ(rx, -0.484, -0.92, 0.14, 10, [0.72, 0.14, 0.17, 1], true);
    });
    // Interplane struts & landing gear
    [-1, 1].forEach((s) => {
      eb.rod([s * 2.45, -0.4, -0.92], [s * 2.45, 1.14, -1.45], 0.045, wood, 5);
      eb.rod([s * 2.45, -0.4, -0.92], [s * 2.45, 1.14, -0.75], 0.045, wood, 5);
      eb.rod([s * 0.42, 0.36, -1.5], [s * 0.68, 1.15, -1.12], 0.038, wood, 5);
      // Fixed landing gear struts & wheels
      eb.rod([s * 0.42, -0.5, -1.95], [s * 0.85, -1.25, -1.8], 0.045, metal, 5);
      eb.cylinder(s * 0.92, -1.28, -1.8, 0.32, 0.32, 0.16, 10, [0.12, 0.13, 0.16, 1], 'x');
    });
    // Tail skid
    eb.rod([0, -0.35, 2.9], [0, -0.78, 3.35], 0.04, metal, 5);

    // 3. SPINNING PROPELLER BLADE + DISC MESH (sleek vintage wooden prop)
    const pb = new GL.MeshBuilder();
    pb.box(0, 0, 0, 0.075, 2.15, 0.035, [0.48, 0.3, 0.16, 1]);
    pb.ellipsoid(0, 0, 0, 0.14, 0.14, 0.18, 8, 6, brass, false);
    const propBladeMesh = renderer.uploadMesh(pb);

    const db = new GL.MeshBuilder();
    for (let i = 0; i < 16; i++) {
      const a0 = (i / 16) * Math.PI * 2;
      const a1 = ((i + 1) / 16) * Math.PI * 2;
      db.tri([0, 0, 0], [Math.cos(a0) * 1.12, Math.sin(a0) * 1.12, 0], [Math.cos(a1) * 1.12, Math.sin(a1) * 1.12, 0], [0.95, 0.88, 0.74, 0.26]);
    }
    const propDiscMesh = renderer.uploadMesh(db);

    // 4. MUZZLE FLASH MESH
    const mb = new GL.MeshBuilder();
    mb.cylinder(0, 0, -0.32, 0.09, 0.01, 0.64, 6, [1.0, 0.85, 0.35, 0.95], 'z');
    const muzzleMesh = renderer.uploadMesh(mb);

    // 5. CONTROL STICK (Knüppel)
    const sb = new GL.MeshBuilder();
    sb.cylinder(0, 0.24, 0, 0.018, 0.022, 0.48, 6, metal, 'y');
    sb.ellipsoid(0, 0.5, 0, 0.048, 0.048, 0.048, 6, 5, wood, false);
    const stickMesh = renderer.uploadMesh(sb);

    return {
      cockpit: renderer.uploadMesh(cb),
      exterior: renderer.uploadMesh(eb),
      propBlade: propBladeMesh,
      propDisc: propDiscMesh,
      muzzle: muzzleMesh,
      stick: stickMesh
    };
  }

  // ===================== 3D ENEMY AIRCRAFT MESHES =====================
  function buildEnemyMesh(renderer, type) {
    const CFG = window.ZMAJ3D_CONFIG;
    const spec = CFG.ENEMY_TYPES[type];
    const body = [spec.color[0], spec.color[1], spec.color[2], 1];
    const accent = [spec.accent[0], spec.accent[1], spec.accent[2], 1];
    const dark = [0.14, 0.16, 0.19, 1];
    const b = new GL.MeshBuilder();

    if (type === 'bomber') {
      // Sturzkampfbomber (Ju-87 style distinctive gull-wing silhouette!)
      b.box(0, 0, -1.4, 1.15, 1.18, 3.8, body);
      b.box(0, 0.05, 1.55, 0.95, 1.05, 3.3, body);
      b.box(0, 0.1, 3.45, 0.42, 0.65, 1.5, body);
      // Long greenhouse canopy
      b.box(0, 0.82, -0.35, 0.84, 0.62, 2.8, [0.64, 0.79, 0.88, 1]);
      // Inverted gull-wings!
      b.box(-1.55, -0.15, -1.2, 2.1, 0.24, 1.55, accent);
      b.box(1.55, -0.15, -1.2, 2.1, 0.24, 1.55, accent);
      b.box(-3.4, 0.25, -1.15, 2.1, 0.2, 1.35, body);
      b.box(3.4, 0.25, -1.15, 2.1, 0.2, 1.35, body);
      // Tail & spatted fixed landing gear
      b.box(0, 0.92, 3.6, 0.2, 1.5, 1.3, body);
      b.wing(0, 0.4, 3.55, 1.55, 1.0, 0.12, accent);
      [-1.45, 1.45].forEach((gx) => {
        b.box(gx, -1.12, -1.55, 0.36, 0.85, 1.15, dark);
        // Under-wing bombs!
        b.cylinder(gx * 1.4, -0.78, -1.1, 0.24, 0.18, 1.75, 6, dark, 'z');
      });
      b.box(0, -0.05, -3.35, 1.0, 0.96, 0.72, accent);
    } else {
      // Enemy Doppeldecker (Recon He-46 / Fighter CR.32 / Roter Ace!)
      b.box(0, 0, -1.25, 0.95, 0.92, 2.6, body);
      b.box(0, 0.04, 1.25, 0.76, 0.84, 2.9, body);
      b.box(0, 0.08, 2.85, 0.34, 0.52, 1.25, body);
      // Engine cowling (crimson on Fighter, black on Ace, dark olive on Recon)
      b.box(0, -0.02, -2.75, 0.9, 0.86, 0.75, accent);
      // Cockpit & dark pilot silhouette
      b.box(0, 0.48, 0.05, 0.68, 0.22, 1.1, dark);
      b.ellipsoid(0, 0.64, 0.05, 0.22, 0.23, 0.22, 6, 5, dark, false);
      // Ace gold squadron bands
      if (type === 'ace') {
        b.box(-0.5, 0.05, 0.4, 0.06, 0.84, 0.55, [0.9, 0.72, 0.3, 1]);
        b.box(0.5, 0.05, 0.4, 0.06, 0.84, 0.55, [0.9, 0.72, 0.3, 1]);
      }
      // Double Staggered Wings!
      b.wing(0, 1.12, -1.0, 3.4, 1.32, 0.11, type === 'ace' ? body : accent);
      b.wing(0, -0.42, -0.85, 3.25, 1.25, 0.1, body);
      // Tail fin & stabilizer
      b.box(0, 0.68, 3.35, 0.15, 1.22, 1.1, type === 'ace' ? accent : body);
      b.wing(0, 0.3, 3.25, 1.15, 0.78, 0.09, body);
      // Struts & wheels
      [-1, 1].forEach((s) => {
        b.rod([s * 2.25, -0.4, -0.85], [s * 2.25, 1.1, -1.28], 0.05, dark, 5);
        b.rod([s * 2.25, -0.4, -0.85], [s * 2.25, 1.1, -0.72], 0.05, dark, 5);
        b.rod([s * 0.42, -0.45, -1.8], [s * 0.78, -1.18, -1.65], 0.05, dark, 5);
        b.cylinder(s * 0.84, -1.2, -1.65, 0.3, 0.3, 0.16, 8, dark, 'x');
      });
    }
    return renderer.uploadMesh(b);
  }

  // ===================== 3D FX, TRACERS, BOMBS & SUPPLY PARACHUTES =====================
  function buildFxMeshes(renderer) {
    // Glowing 3D tracer streak
    const tb = new GL.MeshBuilder();
    tb.box(0, 0, 0, 0.24, 0.24, 3.6, [1.0, 0.88, 0.42, 1]);
    const tracerPlayer = renderer.uploadMesh(tb);

    const etb = new GL.MeshBuilder();
    etb.box(0, 0, 0, 0.32, 0.32, 4.0, [1.0, 0.36, 0.22, 1]);
    const tracerEnemy = renderer.uploadMesh(etb);

    // Bomb
    const bb = new GL.MeshBuilder();
    bb.cylinder(0, 0, 0, 0.45, 0.35, 2.1, 6, [0.16, 0.18, 0.22, 1], 'y');
    bb.box(0, 1.05, 0, 0.95, 0.28, 0.3, [0.82, 0.2, 0.2, 1]);
    bb.box(0, 1.05, 0, 0.3, 0.28, 0.95, [0.82, 0.2, 0.2, 1]);
    const bomb = renderer.uploadMesh(bb);

    // Particle sphere (explosions & smoke puffs)
    const sb = new GL.MeshBuilder();
    sb.ellipsoid(0, 0, 0, 1, 1, 1, 7, 5, [1, 1, 1, 1], false);
    const puff = renderer.uploadMesh(sb);

    // Supply Parachute (canopy + crate!)
    const pb = new GL.MeshBuilder();
    pb.ellipsoid(0, 4.2, 0, 3.2, 1.8, 3.2, 10, 5, [0.96, 0.91, 0.8, 1], true);
    pb.ellipsoid(0, 4.25, 0, 1.2, 1.82, 3.22, 8, 4, [0.74, 0.16, 0.19, 1], true);
    // Suspension lines
    [[-2.4, 2.8, 0], [2.4, 2.8, 0], [0, 2.8, 2.4], [0, 2.8, -2.4]].forEach(([x, y, z]) => {
      pb.rod([x, y, z], [0, 0.8, 0], 0.08, [0.32, 0.28, 0.24, 1], 4);
    });
    // Crate
    pb.box(0, 0, 0, 1.8, 1.5, 1.5, [0.54, 0.39, 0.24, 1]);
    const chute = renderer.uploadMesh(pb);

    // Distant hangar signboard "ŽMAJ · ZEMUN"
    const signTex = renderer.createCanvasTexture(256, 64, (cx, w, h) => {
      cx.fillStyle = '#162434';
      cx.fillRect(0, 0, w, h);
      cx.strokeStyle = '#d4a44c';
      cx.lineWidth = 4;
      cx.strokeRect(4, 4, w - 8, h - 8);
      cx.fillStyle = '#f3e6cc';
      cx.font = 'bold 28px Georgia, serif';
      cx.textAlign = 'center';
      cx.fillText('ЖМАЈ · ZEMUN', w / 2, 41);
    });
    const sgn = new GL.MeshBuilder();
    sgn.quad([-7.2, 10.2, 7.7], [7.2, 10.2, 7.7], [7.2, 13.8, 7.7], [-7.2, 13.8, 7.7], [1, 1, 1, 1]);
    const hangarSign = renderer.uploadMesh(sgn);

    return { tracerPlayer, tracerEnemy, bomb, puff, chute, hangarSign, signTex };
  }

  function createClouds() {
    const clouds = [];
    for (let i = 0; i < 42; i++) {
      const ang = (i / 42) * Math.PI * 2 + (i % 3) * 0.17;
      const dist = 110 + (i % 6) * 72;
      clouds.push({
        pos: [Math.cos(ang) * dist, 96 + (i % 5) * 32 + Math.sin(i * 2.1) * 14, Math.sin(ang) * dist],
        scale: 1.2 + (i % 4) * 0.52,
        driftX: 1.8 + (i % 3) * 0.6
      });
    }
    return clouds;
  }

  function buildAllWorld(renderer, aircraftSpec) {
    const pMeshes = buildPlayerPlaneMeshes(renderer, aircraftSpec.visualColor, aircraftSpec.stripeColor);
    return {
      terrain: buildTerrainMesh(renderer),
      river: buildRiverMesh(renderer),
      landmarks: buildBelgradeLandmarks(renderer),
      skyDome: buildSkyDomeMesh(renderer),
      sun: buildSunMesh(renderer),
      cloudMesh: buildCloudMesh(renderer),
      clouds: createClouds(),
      playerMeshes: pMeshes,
      enemyMeshes: {
        recon: buildEnemyMesh(renderer, 'recon'),
        fighter: buildEnemyMesh(renderer, 'fighter'),
        bomber: buildEnemyMesh(renderer, 'bomber'),
        ace: buildEnemyMesh(renderer, 'ace')
      },
      fx: buildFxMeshes(renderer)
    };
  }

  function rebuildPlayerMeshes(renderer, spec) {
    return buildPlayerPlaneMeshes(renderer, spec.visualColor, spec.stripeColor);
  }

  return {
    terrainHeight,
    riverCenterZ,
    isRiverZone,
    buildAllWorld,
    rebuildPlayerMeshes
  };
})();
