window.ZmajGL3D = (() => {
  // ===================== VECTOR 3D MATH =====================
  const Vec3 = {
    create(x = 0, y = 0, z = 0) { return [x, y, z]; },
    add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; },
    sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; },
    scale(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; },
    dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
    cross(a, b) {
      return [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
      ];
    },
    len(a) { return Math.hypot(a[0], a[1], a[2]); },
    dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); },
    normalize(a) {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    lerp(a, b, t) {
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
  };

  // ===================== MATRIX 4x4 MATH (Column-Major WebGL) =====================
  const Mat4 = {
    identity() {
      const m = new Float32Array(16);
      m[0] = 1; m[5] = 1; m[10] = 1; m[15] = 1;
      return m;
    },

    perspective(fovYRad, aspect, near, far) {
      const m = new Float32Array(16);
      const f = 1.0 / Math.tan(fovYRad * 0.5);
      const nf = 1.0 / (near - far);
      m[0] = f / aspect;
      m[5] = f;
      m[10] = (far + near) * nf;
      m[11] = -1;
      m[14] = 2 * far * near * nf;
      return m;
    },

    lookAt(eye, target, up) {
      const z = Vec3.normalize(Vec3.sub(eye, target));
      const x = Vec3.normalize(Vec3.cross(up, z));
      const y = Vec3.cross(z, x);
      const m = new Float32Array(16);
      m[0] = x[0]; m[1] = y[0]; m[2] = z[0]; m[3] = 0;
      m[4] = x[1]; m[5] = y[1]; m[6] = z[1]; m[7] = 0;
      m[8] = x[2]; m[9] = y[2]; m[10] = z[2]; m[11] = 0;
      m[12] = -Vec3.dot(x, eye);
      m[13] = -Vec3.dot(y, eye);
      m[14] = -Vec3.dot(z, eye);
      m[15] = 1;
      return m;
    },

    multiply(a, b) {
      const out = new Float32Array(16);
      for (let col = 0; col < 4; col++) {
        const c4 = col * 4;
        for (let row = 0; row < 4; row++) {
          out[c4 + row] =
            a[0 * 4 + row] * b[c4 + 0] +
            a[1 * 4 + row] * b[c4 + 1] +
            a[2 * 4 + row] * b[c4 + 2] +
            a[3 * 4 + row] * b[c4 + 3];
        }
      }
      return out;
    },

    translation(x, y, z) {
      const m = Mat4.identity();
      m[12] = x; m[13] = y; m[14] = z;
      return m;
    },

    scaling(x, y, z) {
      const m = new Float32Array(16);
      m[0] = x; m[5] = y; m[10] = z; m[15] = 1;
      return m;
    },

    rotX(rad) {
      const m = Mat4.identity();
      const c = Math.cos(rad), s = Math.sin(rad);
      m[5] = c; m[6] = s;
      m[9] = -s; m[10] = c;
      return m;
    },

    rotY(rad) {
      const m = Mat4.identity();
      const c = Math.cos(rad), s = Math.sin(rad);
      m[0] = c; m[2] = -s;
      m[8] = s; m[10] = c;
      return m;
    },

    rotZ(rad) {
      const m = Mat4.identity();
      const c = Math.cos(rad), s = Math.sin(rad);
      m[0] = c; m[1] = s;
      m[4] = -s; m[5] = c;
      return m;
    },

    // Compose aircraft model matrix: T(pos) * Ry(yaw) * Rx(pitch) * Rz(roll) * S(scale)
    fromPose(pos, yaw, pitch, roll, sx = 1, sy = 1, sz = 1) {
      const cy = Math.cos(yaw), syw = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const cr = Math.cos(roll), sr = Math.sin(roll);

      // Ry * Rx * Rz analytically (column-major)
      const r00 = cy * cr + syw * sp * sr;
      const r01 = -cy * sr + syw * sp * cr;
      const r02 = syw * cp;

      const r10 = cp * sr;
      const r11 = cp * cr;
      const r12 = -sp;

      const r20 = -syw * cr + cy * sp * sr;
      const r21 = syw * sr + cy * sp * cr;
      const r22 = cy * cp;

      const m = new Float32Array(16);
      m[0] = r00 * sx; m[1] = r10 * sx; m[2] = r20 * sx; m[3] = 0;
      m[4] = r01 * sy; m[5] = r11 * sy; m[6] = r21 * sy; m[7] = 0;
      m[8] = r02 * sz; m[9] = r12 * sz; m[10] = r22 * sz; m[11] = 0;
      m[12] = pos[0];  m[13] = pos[1];  m[14] = pos[2];  m[15] = 1;
      return m;
    },

    transformPoint(m, p) {
      const x = p[0], y = p[1], z = p[2];
      const w = m[3] * x + m[7] * y + m[11] * z + m[15];
      return [
        (m[0] * x + m[4] * y + m[8] * z + m[12]) / (w || 1),
        (m[1] * x + m[5] * y + m[9] * z + m[13]) / (w || 1),
        (m[2] * x + m[6] * y + m[10] * z + m[14]) / (w || 1),
        w
      ];
    },

    // Project 3D world point to screen pixel (sx, sy, inFront, ndcZ)
    projectToScreen(worldPos, viewProj, screenW, screenH) {
      const clip = Mat4.transformPoint(viewProj, worldPos);
      // Compute clip.w directly before divide
      const x = worldPos[0], y = worldPos[1], z = worldPos[2];
      const cw = viewProj[3] * x + viewProj[7] * y + viewProj[11] * z + viewProj[15];
      const inFront = cw > 0.2;
      const sx = (clip[0] * 0.5 + 0.5) * screenW;
      const sy = (0.5 - clip[1] * 0.5) * screenH;
      return { x: sx, y: sy, inFront, w: cw, ndcX: clip[0], ndcY: clip[1], ndcZ: clip[2] };
    }
  };

  // Aircraft local basis vectors from yaw & pitch (forward = -Z)
  function getForwardVec(yaw, pitch) {
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    return [-Math.sin(yaw) * cp, sp, -Math.cos(yaw) * cp];
  }

  function getRightVec(yaw) {
    return [Math.cos(yaw), 0, -Math.sin(yaw)];
  }

  function getUpVec(yaw, pitch) {
    const sp = Math.sin(pitch), cp = Math.cos(pitch);
    return [-Math.sin(yaw) * sp, cp, -Math.cos(yaw) * sp];
  }

  // ===================== PROCEDURAL 3D MESH BUILDER =====================
  // Interleaved vertex format: [px, py, pz, nx, ny, nz, r, g, b, a, u, v] (12 floats / vertex)
  class MeshBuilder {
    constructor() {
      this.data = [];
    }

    pushVert(p, n, c, uv = [0, 0]) {
      this.data.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], c[3] ?? 1, uv[0], uv[1]);
    }

    tri(p1, p2, p3, color, uv1 = [0, 0], uv2 = [1, 0], uv3 = [1, 1]) {
      const ux = p2[0] - p1[0], uy = p2[1] - p1[1], uz = p2[2] - p1[2];
      const vx = p3[0] - p1[0], vy = p3[1] - p1[1], vz = p3[2] - p1[2];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      const n = [nx, ny, nz];
      this.pushVert(p1, n, color, uv1);
      this.pushVert(p2, n, color, uv2);
      this.pushVert(p3, n, color, uv3);
    }

    quad(p1, p2, p3, p4, color, uvScale = 1) {
      const ux = p2[0] - p1[0], uy = p2[1] - p1[1], uz = p2[2] - p1[2];
      const vx = p4[0] - p1[0], vy = p4[1] - p1[1], vz = p4[2] - p1[2];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      const n = [nx, ny, nz];
      this.pushVert(p1, n, color, [0, 0]);
      this.pushVert(p2, n, color, [uvScale, 0]);
      this.pushVert(p3, n, color, [uvScale, uvScale]);
      this.pushVert(p1, n, color, [0, 0]);
      this.pushVert(p3, n, color, [uvScale, uvScale]);
      this.pushVert(p4, n, color, [0, uvScale]);
    }

    box(cx, cy, cz, sx, sy, sz, color) {
      const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
      const x0 = cx - hx, x1 = cx + hx;
      const y0 = cy - hy, y1 = cy + hy;
      const z0 = cz - hz, z1 = cz + hz;
      // +Z front, -Z back, +X right, -X left, +Y top, -Y bottom
      this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], color);
      this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], color);
      this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], color);
      this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], color);
      this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], color);
      this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color);
    }

    // Cylinder aligned along 'y' | 'x' | 'z' with explicit outward normals
    cylinder(cx, cy, cz, r0, r1, height, segs, color, axis = 'y') {
      const hh = height * 0.5;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0);
        const c1 = Math.cos(a1), s1 = Math.sin(a1);
        const avgA = (a0 + a1) * 0.5;
        const cm = Math.cos(avgA), sm = Math.sin(avgA);

        let p00, p10, p11, p01, cap0A, cap0B, cap1A, cap1B, cBot, cTop, nSide, nBot, nTop;
        if (axis === 'y') {
          p00 = [cx + c0 * r0, cy - hh, cz + s0 * r0];
          p10 = [cx + c1 * r0, cy - hh, cz + s1 * r0];
          p11 = [cx + c1 * r1, cy + hh, cz + s1 * r1];
          p01 = [cx + c0 * r1, cy + hh, cz + s0 * r1];
          cBot = [cx, cy - hh, cz]; cTop = [cx, cy + hh, cz];
          cap0A = p00; cap0B = p10; cap1A = p11; cap1B = p01;
          nSide = [cm, 0, sm]; nBot = [0, -1, 0]; nTop = [0, 1, 0];
        } else if (axis === 'z') {
          p00 = [cx + c0 * r0, cy + s0 * r0, cz - hh];
          p10 = [cx + c1 * r0, cy + s1 * r0, cz - hh];
          p11 = [cx + c1 * r1, cy + s1 * r1, cz + hh];
          p01 = [cx + c0 * r1, cy + s0 * r1, cz + hh];
          cBot = [cx, cy, cz - hh]; cTop = [cx, cy, cz + hh];
          cap0A = p00; cap0B = p10; cap1A = p11; cap1B = p01;
          nSide = [cm, sm, 0]; nBot = [0, 0, -1]; nTop = [0, 0, 1];
        } else {
          p00 = [cx - hh, cy + c0 * r0, cz + s0 * r0];
          p10 = [cx - hh, cy + c1 * r0, cz + s1 * r0];
          p11 = [cx + hh, cy + c1 * r1, cz + s1 * r1];
          p01 = [cx + hh, cy + c0 * r1, cz + s0 * r1];
          cBot = [cx - hh, cy, cz]; cTop = [cx + hh, cy, cz];
          cap0A = p00; cap0B = p10; cap1A = p11; cap1B = p01;
          nSide = [0, cm, sm]; nBot = [-1, 0, 0]; nTop = [1, 0, 0];
        }
        this.pushVert(p00, nSide, color); this.pushVert(p10, nSide, color); this.pushVert(p11, nSide, color);
        this.pushVert(p00, nSide, color); this.pushVert(p11, nSide, color); this.pushVert(p01, nSide, color);
        if (r0 > 0.001) {
          this.pushVert(cBot, nBot, color); this.pushVert(cap0A, nBot, color); this.pushVert(cap0B, nBot, color);
        }
        if (r1 > 0.001) {
          this.pushVert(cTop, nTop, color); this.pushVert(cap1A, nTop, color); this.pushVert(cap1B, nTop, color);
        }
      }
    }

    // Oriented rod connecting any two 3D points with explicit outward normals
    rod(p1, p2, radius, color, segs = 6) {
      const dir = Vec3.sub(p2, p1);
      const len = Vec3.len(dir);
      if (len < 0.0001) return;
      const f = Vec3.scale(dir, 1 / len);
      const up = Math.abs(f[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const r = Vec3.normalize(Vec3.cross(up, f));
      const u = Vec3.cross(f, r);
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const am = (a0 + a1) * 0.5;
        const nOut = Vec3.normalize(Vec3.add(Vec3.scale(r, Math.cos(am)), Vec3.scale(u, Math.sin(am))));
        const o0 = Vec3.add(Vec3.scale(r, Math.cos(a0) * radius), Vec3.scale(u, Math.sin(a0) * radius));
        const o1 = Vec3.add(Vec3.scale(r, Math.cos(a1) * radius), Vec3.scale(u, Math.sin(a1) * radius));
        const q0 = Vec3.add(p1, o0), q1 = Vec3.add(p1, o1);
        const q2 = Vec3.add(p2, o1), q3 = Vec3.add(p2, o0);
        this.pushVert(q0, nOut, color); this.pushVert(q1, nOut, color); this.pushVert(q2, nOut, color);
        this.pushVert(q0, nOut, color); this.pushVert(q2, nOut, color); this.pushVert(q3, nOut, color);
      }
    }

    ellipsoid(cx, cy, cz, rx, ry, rz, segs, rings, color, hemisphereOnly = false) {
      const startPhi = hemisphereOnly ? 0 : -Math.PI * 0.5;
      const endPhi = Math.PI * 0.5;
      const pushSphereVert = (t, p) => {
        const cp = Math.cos(p), sp = Math.sin(p);
        const ct = Math.cos(t), st = Math.sin(t);
        const pt = [cx + ct * cp * rx, cy + sp * ry, cz + st * cp * rz];
        // Smooth analytical outward normal for ellipsoid!
        const n = Vec3.normalize([ct * cp / (rx || 1), sp / (ry || 1), st * cp / (rz || 1)]);
        this.pushVert(pt, n, color);
      };
      for (let r = 0; r < rings; r++) {
        const p0 = startPhi + (r / rings) * (endPhi - startPhi);
        const p1 = startPhi + ((r + 1) / rings) * (endPhi - startPhi);
        for (let s = 0; s < segs; s++) {
          const t0 = (s / segs) * Math.PI * 2;
          const t1 = ((s + 1) / segs) * Math.PI * 2;
          pushSphereVert(t0, p0); pushSphereVert(t1, p0); pushSphereVert(t1, p1);
          pushSphereVert(t0, p0); pushSphereVert(t1, p1); pushSphereVert(t0, p1);
        }
      }
    }

    // Airfoil-style biplane wing centered at (cx, cy, cz) with Serbian roundel option!
    wing(cx, cy, cz, halfSpan, chord, thickness, color, roundelSide = null) {
      const tipChord = chord * 0.72;
      const cHalf = chord * 0.5;
      const tHalf = thickness * 0.5;
      const tcHalf = tipChord * 0.5;
      const colTip = [color[0] * 0.94, color[1] * 0.94, color[2] * 0.94];

      // Left & right halves with slight taper
      [-1, 1].forEach((side) => {
        const xRoot = cx;
        const xTip = cx + side * halfSpan;
        // Top surface
        if (side === 1) {
          this.quad([xRoot, cy + tHalf, cz - cHalf], [xTip, cy + tHalf * 0.7, cz - tcHalf], [xTip, cy + tHalf * 0.7, cz + tcHalf], [xRoot, cy + tHalf, cz + cHalf], color);
          // Bottom surface
          this.quad([xRoot, cy - tHalf, cz + cHalf], [xTip, cy - tHalf * 0.7, cz + tcHalf], [xTip, cy - tHalf * 0.7, cz - tcHalf], [xRoot, cy - tHalf, cz - cHalf], colTip);
          // Leading edge (-Z)
          this.quad([xRoot, cy - tHalf, cz - cHalf], [xTip, cy - tHalf * 0.7, cz - tcHalf], [xTip, cy + tHalf * 0.7, cz - tcHalf], [xRoot, cy + tHalf, cz - cHalf], color);
          // Trailing edge (+Z)
          this.quad([xTip, cy - tHalf * 0.7, cz + tcHalf], [xRoot, cy - tHalf, cz + cHalf], [xRoot, cy + tHalf, cz + cHalf], [xTip, cy + tHalf * 0.7, cz + tcHalf], color);
          // Wingtip cap
          this.quad([xTip, cy - tHalf * 0.7, cz - tcHalf], [xTip, cy - tHalf * 0.7, cz + tcHalf], [xTip, cy + tHalf * 0.7, cz + tcHalf], [xTip, cy + tHalf * 0.7, cz - tcHalf], [0.11, 0.27, 0.45]);
        } else {
          this.quad([xTip, cy + tHalf * 0.7, cz - tcHalf], [xRoot, cy + tHalf, cz - cHalf], [xRoot, cy + tHalf, cz + cHalf], [xTip, cy + tHalf * 0.7, cz + tcHalf], color);
          this.quad([xTip, cy - tHalf * 0.7, cz + tcHalf], [xRoot, cy - tHalf, cz + cHalf], [xRoot, cy - tHalf, cz - cHalf], [xTip, cy - tHalf * 0.7, cz - tcHalf], colTip);
          this.quad([xTip, cy - tHalf * 0.7, cz - tcHalf], [xRoot, cy - tHalf, cz - cHalf], [xRoot, cy + tHalf, cz - cHalf], [xTip, cy + tHalf * 0.7, cz - tcHalf], color);
          this.quad([xRoot, cy - tHalf, cz + cHalf], [xTip, cy - tHalf * 0.7, cz + tcHalf], [xTip, cy + tHalf * 0.7, cz + tcHalf], [xRoot, cy + tHalf, cz + cHalf], color);
          this.quad([xTip, cy - tHalf * 0.7, cz + tcHalf], [xTip, cy - tHalf * 0.7, cz - tcHalf], [xTip, cy + tHalf * 0.7, cz - tcHalf], [xTip, cy + tHalf * 0.7, cz + tcHalf], [0.11, 0.27, 0.45]);
        }
      });
    }

    // Flat circular disc (for roundels / markings on wing underside/top)
    discXZ(cx, cy, cz, radius, segs, color, flipDown = false) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const p1 = [cx + Math.cos(a0) * radius, cy, cz + Math.sin(a0) * radius];
        const p2 = [cx + Math.cos(a1) * radius, cy, cz + Math.sin(a1) * radius];
        if (flipDown) {
          this.tri([cx, cy, cz], p1, p2, color);
        } else {
          this.tri([cx, cy, cz], p2, p1, color);
        }
      }
    }

    build(gl) {
      const arr = new Float32Array(this.data);
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      return { vbo, count: arr.length / 12 };
    }
  }

  // ===================== WEBGL 3D RENDERER =====================
  const VERT_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNormal;
    attribute vec4 aColor;
    attribute vec2 aUV;

    uniform mat4 uProj;
    uniform mat4 uView;
    uniform mat4 uModel;
    uniform vec3 uSunDir;
    uniform vec3 uSunColor;
    uniform vec3 uAmbientSky;
    uniform vec3 uAmbientGround;

    varying vec4 vColor;
    varying vec2 vUV;
    varying float vDist;
    varying vec3 vNormalWorld;

    void main() {
      vec4 worldPos = uModel * vec4(aPos, 1.0);
      vec4 viewPos = uView * worldPos;
      gl_Position = uProj * viewPos;

      vec3 nWorld = normalize(mat3(uModel) * aNormal);
      float ndl = max(dot(nWorld, normalize(uSunDir)), 0.0);
      // Hemisphere sky/ground lighting + warm Balkan directional sun
      float hemi = nWorld.y * 0.5 + 0.5;
      vec3 ambient = mix(uAmbientGround, uAmbientSky, hemi);
      vec3 lit = aColor.rgb * (ambient + uSunColor * ndl);

      vColor = vec4(lit, aColor.a);
      vUV = aUV;
      vDist = length(viewPos.xyz);
      vNormalWorld = nWorld;
    }
  `;

  const FRAG_SRC = `
    precision mediump float;

    varying vec4 vColor;
    varying vec2 vUV;
    varying float vDist;
    varying vec3 vNormalWorld;

    uniform vec3 uFogColor;
    uniform float uFogDensity;
    uniform float uEmissive;
    uniform float uAlpha;
    uniform vec3 uTint;
    uniform sampler2D uTex;
    uniform float uUseTex;

    void main() {
      vec4 base = vec4(vColor.rgb * uTint, vColor.a);
      if (uUseTex > 0.5) {
        vec4 t = texture2D(uTex, vUV);
        vec3 texCol = mix(base.rgb * t.rgb, t.rgb, uEmissive) * uTint;
        base = vec4(texCol, base.a * t.a);
      } else if (uEmissive > 0.65) {
        // Soft sunlit clouds / luminous white objects: gentle blue-grey underside to bright cream top
        float topLit = max(vNormalWorld.y, 0.0);
        vec3 cloudShade = mix(vec3(0.76, 0.80, 0.86), vec3(1.0, 0.98, 0.94), 0.35 + 0.65 * topLit);
        base.rgb = mix(base.rgb, cloudShade * uTint, 0.78);
      } else if (uEmissive > 0.01) {
        base.rgb = mix(base.rgb, base.rgb * 1.45 + vec3(0.22, 0.16, 0.08) * uTint, uEmissive);
      }

      float fogFactor = 1.0 - exp(-pow(vDist * uFogDensity, 2.0));
      fogFactor = clamp(fogFactor, 0.0, 0.94);
      // Less fog on cockpit/nearby objects
      float nearClear = smoothstep(18.0, 140.0, vDist);
      fogFactor *= nearClear * (1.0 - uEmissive * 0.6);

      vec3 finalRgb = mix(base.rgb, uFogColor, fogFactor);
      float finalA = base.a * uAlpha;
      if (finalA < 0.01) discard;
      gl_FragColor = vec4(finalRgb, finalA);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error('Shader compile error: ' + info);
    }
    return sh;
  }

  class Renderer3D {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' })
              || canvas.getContext('experimental-webgl');
      if (!gl) {
        this.ok = false;
        return;
      }
      this.ok = true;
      this.gl = gl;

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error('Program link error: ' + gl.getProgramInfoLog(prog));
      }
      this.prog = prog;

      this.attrs = {
        pos: gl.getAttribLocation(prog, 'aPos'),
        normal: gl.getAttribLocation(prog, 'aNormal'),
        color: gl.getAttribLocation(prog, 'aColor'),
        uv: gl.getAttribLocation(prog, 'aUV')
      };
      this.uni = {
        proj: gl.getUniformLocation(prog, 'uProj'),
        view: gl.getUniformLocation(prog, 'uView'),
        model: gl.getUniformLocation(prog, 'uModel'),
        sunDir: gl.getUniformLocation(prog, 'uSunDir'),
        sunColor: gl.getUniformLocation(prog, 'uSunColor'),
        ambientSky: gl.getUniformLocation(prog, 'uAmbientSky'),
        ambientGround: gl.getUniformLocation(prog, 'uAmbientGround'),
        fogColor: gl.getUniformLocation(prog, 'uFogColor'),
        fogDensity: gl.getUniformLocation(prog, 'uFogDensity'),
        emissive: gl.getUniformLocation(prog, 'uEmissive'),
        alpha: gl.getUniformLocation(prog, 'uAlpha'),
        tint: gl.getUniformLocation(prog, 'uTint'),
        tex: gl.getUniformLocation(prog, 'uTex'),
        useTex: gl.getUniformLocation(prog, 'uUseTex')
      };

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      // Enable double-sided rendering so thin biplane wings & struts are never backface-culled!
      gl.disable(gl.CULL_FACE);

      this.defaultTex = this.createSolidTexture(255, 255, 255, 255);
      this.currentMesh = null;
      this.currentTex = null;
    }

    createSolidTexture(r, g, b, a) {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, a]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    }

    createCanvasTexture(width, height, drawFn) {
      const gl = this.gl;
      const c = document.createElement('canvas');
      c.width = width;
      c.height = height;
      const cx = c.getContext('2d');
      drawFn(cx, width, height);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    }

    uploadMesh(builder) {
      return builder.build(this.gl);
    }

    begin(width, height, skyMood) {
      const gl = this.gl;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.useProgram(this.prog);

      const m = Math.max(0, Math.min(1, skyMood || 0));
      const fogR = 0.87 + (0.85 - 0.87) * m;
      const fogG = 0.77 + (0.53 - 0.77) * m;
      const fogB = 0.62 + (0.40 - 0.62) * m;
      this.skyColor = [fogR, fogG, fogB];

      gl.clearColor(fogR, fogG, fogB, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // Golden-hour Balkan sunlight transitioning to warm crimson sunset
      gl.uniform3f(this.uni.sunDir, 0.56, 0.62 - m * 0.26, -0.55);
      gl.uniform3f(this.uni.sunColor, 0.56 + m * 0.22, 0.47 - m * 0.12, 0.33 - m * 0.12);
      gl.uniform3f(this.uni.ambientSky, 0.52 - m * 0.12, 0.58 - m * 0.2, 0.68 - m * 0.16);
      gl.uniform3f(this.uni.ambientGround, 0.32, 0.29, 0.23);
      gl.uniform3f(this.uni.fogColor, fogR, fogG, fogB);
      gl.uniform1f(this.uni.fogDensity, 0.00185);
      gl.uniform1i(this.uni.tex, 0);
    }

    setCamera(fovDeg, aspect, near, far, viewMat) {
      this.projMat = Mat4.perspective((fovDeg * Math.PI) / 180, aspect, near, far);
      this.viewMat = viewMat;
      this.viewProj = Mat4.multiply(this.projMat, viewMat);
      const gl = this.gl;
      gl.uniformMatrix4fv(this.uni.proj, false, this.projMat);
      gl.uniformMatrix4fv(this.uni.view, false, viewMat);
    }

    setFogDensity(d) {
      this.gl.uniform1f(this.uni.fogDensity, d);
    }

    drawMesh(mesh, modelMat, opts = {}) {
      if (!mesh || !mesh.count) return;
      const gl = this.gl;
      const u = this.uni;

      gl.uniformMatrix4fv(u.model, false, modelMat);
      gl.uniform1f(u.emissive, opts.emissive || 0);
      gl.uniform1f(u.alpha, opts.alpha !== undefined ? opts.alpha : 1);
      const tint = opts.tint || [1, 1, 1];
      gl.uniform3f(u.tint, tint[0], tint[1], tint[2]);

      const tex = opts.tex || null;
      gl.activeTexture(gl.TEXTURE0);
      if (tex) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1f(u.useTex, 1.0);
      } else {
        gl.bindTexture(gl.TEXTURE_2D, this.defaultTex);
        gl.uniform1f(u.useTex, 0.0);
      }

      if (this.currentMesh !== mesh) {
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
        const stride = 12 * 4;
        gl.enableVertexAttribArray(this.attrs.pos);
        gl.vertexAttribPointer(this.attrs.pos, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(this.attrs.normal);
        gl.vertexAttribPointer(this.attrs.normal, 3, gl.FLOAT, false, stride, 3 * 4);
        gl.enableVertexAttribArray(this.attrs.color);
        gl.vertexAttribPointer(this.attrs.color, 4, gl.FLOAT, false, stride, 6 * 4);
        gl.enableVertexAttribArray(this.attrs.uv);
        gl.vertexAttribPointer(this.attrs.uv, 2, gl.FLOAT, false, stride, 10 * 4);
        this.currentMesh = mesh;
      }

      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    }
  }

  return {
    Vec3,
    Mat4,
    MeshBuilder,
    Renderer3D,
    getForwardVec,
    getRightVec,
    getUpVec
  };
})();
