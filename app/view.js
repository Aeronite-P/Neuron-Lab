/* =============================================================================
   VIEW: the cell in 3D, coloured by voltage
   -----------------------------------------------------------------------------
   A small WebGL drawing of its own, so the page needs no outside library.
   - Each stretch between two neighbouring 3D points is drawn as a flat ribbon that always faces
     the viewer, as wide as the dendrite there, and never thinner than a hairline.
   - The projection is orthographic (no perspective), so one scale bar is true everywhere.
   - Colour is a single ramp: pale below rest, grey at rest, the accent colour when depolarised.
   Lengths are in µm. Screen positions are in CSS pixels.
   ========================================================================== */
(function () {
  'use strict';

  const VS = `
attribute vec3 aP; attribute vec3 aQ; attribute float aSide; attribute float aR; attribute float aV;
uniform mat3 uRot; uniform vec3 uCenter; uniform vec2 uPan; uniform float uZoom; uniform vec2 uView; uniform float uMinPx; uniform float uDepth;
uniform vec3 uCold; uniform vec3 uRest; uniform vec3 uHot;
varying vec3 vCol;
void main() {
  vec3 p = uRot * (aP - uCenter); vec3 q = uRot * (aQ - uCenter);
  vec2 d = q.xy - p.xy; float len = length(d); d = len > 1e-6 ? d / len : vec2(1.0, 0.0);
  float hw = max(aR * uZoom, uMinPx);
  vec2 px = p.xy * uZoom + uPan + vec2(-d.y, d.x) * aSide * hw;
  gl_Position = vec4(px / (0.5 * uView), -p.z * uDepth, 1.0);
  float hot = clamp((aV + 65.0) / 85.0, 0.0, 1.0);
  float cold = clamp((-65.0 - aV) / 20.0, 0.0, 1.0);
  vCol = mix(mix(uRest, uHot, sqrt(hot)), uCold, cold);
}`;
  const FS = `precision mediump float; varying vec3 vCol; void main() { gl_FragColor = vec4(vCol, 1.0); }`;
  const VS_DISC = `
attribute vec2 aCorner;
uniform mat3 uRot; uniform vec3 uCenter; uniform vec2 uPan; uniform float uZoom; uniform vec2 uView; uniform float uDepth;
uniform vec3 uPos; uniform float uRadius; uniform float uV; uniform vec3 uCold; uniform vec3 uRest; uniform vec3 uHot;
varying vec3 vCol; varying vec2 vC;
void main() {
  vec3 p = uRot * (uPos - uCenter);
  vec2 px = p.xy * uZoom + uPan + aCorner * uRadius * uZoom;
  gl_Position = vec4(px / (0.5 * uView), -p.z * uDepth, 1.0);
  float hot = clamp((uV + 65.0) / 85.0, 0.0, 1.0);
  float cold = clamp((-65.0 - uV) / 20.0, 0.0, 1.0);
  vCol = mix(mix(uRest, uHot, sqrt(hot)), uCold, cold); vC = aCorner;
}`;
  const FS_DISC = `precision mediump float; varying vec3 vCol; varying vec2 vC; void main() { if (dot(vC, vC) > 1.0) discard; gl_FragColor = vec4(vCol, 1.0); }`;

  const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  function program(gl, vs, fs) {
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  class View {
    constructor(canvas, colors) {
      this.canvas = canvas;
      const gl = this.gl = canvas.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true });
      if (!gl) throw new Error('This browser cannot draw with WebGL.');
      this.colors = { bg: hex(colors.bg), cold: hex(colors.cold), rest: hex(colors.rest), hot: hex(colors.hot) };
      this.prog = program(gl, VS, FS); this.disc = program(gl, VS_DISC, FS_DISC);
      this.geo = gl.createBuffer(); this.volt = gl.createBuffer(); this.quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
      this.yaw = 0; this.pitch = 0; this.zoom = 1; this.pan = [0, 0]; this.center = [0, 0, 0]; this.radius = 1;
      this.pieces = 0; this.cell = null; this.V = null;
    }

    // morph: sections with 3D points; cell: the node tree built from it (for node numbers)
    setCell(morph, cell) {
      const gl = this.gl; this.cell = cell;
      let count = 0; for (const s of morph.sections) if (!(s.id === 0 && this.somaIsBall(morph))) count += s.pts.length - 1;
      const data = new Float32Array(count * 6 * 8), nodeOf = this.nodeOf = new Int32Array(count);
      let k = 0, o = 0, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      const put = (P, Q, side, r) => { data[o++] = P[0]; data[o++] = P[1]; data[o++] = P[2]; data[o++] = Q[0]; data[o++] = Q[1]; data[o++] = Q[2]; data[o++] = side; data[o++] = r; };
      for (const s of morph.sections) {
        for (const p of s.pts) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p[a]); hi[a] = Math.max(hi[a], p[a]); }
        if (s.id === 0 && this.somaIsBall(morph)) continue;
        const I = cell.sections[s.id], arc = I.geo.arc;
        for (let j = 0; j + 1 < s.pts.length; j++) {
          const P = s.pts[j], Q = s.pts[j + 1], rp = P[3] / 2, rq = Q[3] / 2;
          const seg = Math.min(I.nseg - 1, Math.floor((arc[j] + arc[j + 1]) / 2 / I.ds));
          nodeOf[k++] = I.first + seg;
          // two triangles: P+, P-, Q-  and  P+, Q-, Q+   (at Q the direction is reversed, so the side flips)
          put(P, Q, 1, rp); put(P, Q, -1, rp); put(Q, P, 1, rq);
          put(P, Q, 1, rp); put(Q, P, 1, rq); put(Q, P, -1, rq);
        }
      }
      this.pieces = count;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.geo); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      this.voltData = new Float32Array(count * 6);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.volt); gl.bufferData(gl.ARRAY_BUFFER, this.voltData, gl.DYNAMIC_DRAW);
      const sp = morph.sections[0].pts;
      this.soma = this.somaIsBall(morph) ? { pos: [(sp[0][0] + sp[1][0]) / 2, (sp[0][1] + sp[1][1]) / 2, (sp[0][2] + sp[1][2]) / 2], r: sp[0][3] / 2 } : null;
      this.center = [0, 1, 2].map(a => (lo[a] + hi[a]) / 2);
      this.radius = Math.max(1, 0.5 * Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]));
      this.fit();
    }
    somaIsBall(morph) { return /one sample|three samples/.test(morph.somaKind); }
    fit() { const r = this.canvas.getBoundingClientRect(); this.zoom = 0.5 * Math.min(r.width, r.height) / this.radius; this.pan = [0, 0]; this.yaw = 0; this.pitch = 0; }

    rot() {
      const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cx = Math.cos(this.pitch), sx = Math.sin(this.pitch);
      // rotate about the vertical axis, then tilt about the horizontal one (rows of the matrix)
      return [cy, 0, sy, sx * sy, cx, -sx * cy, -cx * sy, sx, cx * cy];
    }
    // where a point in µm lands on the canvas, in CSS pixels from its top-left corner
    project(x, y, z) {
      const R = this.rot(), c = this.center, X = x - c[0], Y = y - c[1], Z = z - c[2], r = this.canvas.getBoundingClientRect();
      return [r.width / 2 + (R[0] * X + R[1] * Y + R[2] * Z) * this.zoom + this.pan[0], r.height / 2 - ((R[3] * X + R[4] * Y + R[5] * Z) * this.zoom + this.pan[1])];
    }
    // the compartment drawn nearest to a canvas position (CSS px), or -1 if none is within `within` px
    pick(sx, sy, within) {
      const c = this.cell, pos = c.pos; let best = -1, bd = (within || 14) ** 2;
      for (let i = 0; i < c.n; i++) {
        if (c.segOf[i] < 0) continue;
        const p = this.project(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]), d = (p[0] - sx) ** 2 + (p[1] - sy) ** 2;
        if (d < bd) { bd = d; best = i; }
      }
      return best;
    }

    draw(V) {
      const gl = this.gl, cv = this.canvas, dpr = window.devicePixelRatio || 1, r = cv.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h); gl.clearColor(...this.colors.bg, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!this.cell || !V) return;
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      const R = this.rot(), mat = new Float32Array([R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]);   // column-major
      const common = (p) => {
        const u = (n) => gl.getUniformLocation(p, n);
        gl.uniformMatrix3fv(u('uRot'), false, mat); gl.uniform3fv(u('uCenter'), this.center);
        gl.uniform2f(u('uPan'), this.pan[0] * dpr, this.pan[1] * dpr); gl.uniform1f(u('uZoom'), this.zoom * dpr);
        gl.uniform2f(u('uView'), w, h); gl.uniform1f(u('uDepth'), 1 / (this.radius * 1.05));
        gl.uniform3fv(u('uCold'), this.colors.cold); gl.uniform3fv(u('uRest'), this.colors.rest); gl.uniform3fv(u('uHot'), this.colors.hot);
        return u;
      };
      // ribbons
      const vd = this.voltData, nodeOf = this.nodeOf;
      for (let k = 0, o = 0; k < this.pieces; k++) { const v = V[nodeOf[k]]; vd[o++] = v; vd[o++] = v; vd[o++] = v; vd[o++] = v; vd[o++] = v; vd[o++] = v; }
      gl.useProgram(this.prog); let u = common(this.prog); gl.uniform1f(u('uMinPx'), 0.55 * dpr);
      const at = (name, size, stride, off) => { const l = gl.getAttribLocation(this.prog, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride, off); return l; };
      gl.bindBuffer(gl.ARRAY_BUFFER, this.geo); at('aP', 3, 32, 0); at('aQ', 3, 32, 12); at('aSide', 1, 32, 24); at('aR', 1, 32, 28);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.volt); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vd); at('aV', 1, 4, 0);
      gl.drawArrays(gl.TRIANGLES, 0, this.pieces * 6);
      // the soma, as a disc
      if (this.soma) {
        gl.useProgram(this.disc); u = common(this.disc);
        gl.uniform3fv(u('uPos'), this.soma.pos); gl.uniform1f(u('uRadius'), Math.max(this.soma.r, 1.5 / this.zoom)); gl.uniform1f(u('uV'), V[0]);
        const l = gl.getAttribLocation(this.disc, 'aCorner'); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }
  }

  self.NVView = View;
})();
