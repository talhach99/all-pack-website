/**
 * "One name, five finishes": draws letters pressed into a sheet of board under one movable light (WebGL 1, no library).
 * bake() turns the letters into two small maps (slopes + soft shadows, finish masks); the shader lights them.
 * Finishes: 0 foil, 1 embossing, 2 spot UV, 3 debossing, 4 ink.
 */
export type Glyph = { ch: string; x: number; y: number; size: number; finish: number };

const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
varying vec2 v;uniform sampler2D a,b,n;uniform vec2 r;uniform vec3 l,c;uniform float g;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y)*2.-1.;}
float ga(float x){return exp(-x*x);}
void main(){
  float S=max(r.x,r.y);vec2 x=v*r/S,w=r/S;
  vec4 A=texture2D(a,v),B=texture2D(b,v),T=texture2D(n,v*r/g);
  float fo=B.r,uv=B.g,ik=B.b,ed=(B.a*255.-128.)/127.,em=clamp(ed,0.,1.),de=clamp(-ed,0.,1.);
  vec2 sl=(A.rg*255.-128.)/64.;
  vec2 gr=(T.rg*255.-128.)/255.*(1.-fo*.85)*(1.-uv*.93)*(1.-ik*.35);
  vec3 N=normalize(vec3(sl+gr,1.));
  vec3 L=vec3(l.xy-x,l.z);float ds=length(L);L/=ds;
  vec3 V=normalize(vec3((w*.5-x)*.5,1.1)),H=normalize(L+V);
  float nl=clamp(dot(N,L),0.,1.),nh=clamp(dot(N,H),0.,1.),at=clamp(pow(l.z*1.35/ds,1.6),0.,1.5),gn=(T.b-.5)*5.;
  vec3 o=c*(.10+.66*nl*at)*1.35+pow(nh,14.)*.035*at*mix(vec3(1.),normalize(c+.004)*1.7,.72);
  vec2 dir=normalize(x-l.xy+vec2(0.,.12))*.0052*S/r;
  o*=1.-clamp(texture2D(a,v-dir).b-em,0.,1.)*.62;
  o*=1.-clamp(de-texture2D(a,v-dir).a,0.,1.)*.62;
  vec3 R=2.*dot(N,V)*N-V;float w1=vn(x*13.)*.09,ed2=clamp(abs(sl.x)+abs(sl.y),0.,1.2);
  float u=(x.x-l.x)*3.1+(x.y-l.y)*1.5+R.x*1.5+w1;
  float en=.20+1.05*ga(u/.26)+.60*ga((u-.95)/.16)+.50*ga((u+.9)/.18)+.42*ga((u-1.75)/.2)+.36*ga((u+1.7)/.2)+.25*clamp(-R.y,-1.,1.);
  vec3 gd=vec3(1.,.70,.30)*pow(clamp(en,.04,3.),1.12)*1.02+pow(nh,60.)*.55*at*vec3(1.,.93,.75)+ed2*nl*.22*vec3(1.,.85,.5);
  o=mix(o,gd,fo);
  float q=(x.x-l.x)+(x.y-l.y)*.55-.115+w1*.05;
  float wi=smoothstep(-.123,-.107,q)*(1.-smoothstep(.012,.028,q))+.6*smoothstep(.037,.053,q)*(1.-smoothstep(.077,.093,q));
  o=mix(o,o*.62+wi*.34*vec3(.92,.96,1.)+pow(nh,220.)*.8+ed2*.10*nl,uv);
  o=mix(o,vec3(.86,.80,.69)*(.34+.62*nl*at)*(1.+gn*.012),ik);
  o*=1.+gn*.02;o=pow(clamp(o,0.,1.),vec3(1./2.2))+(hs(gl_FragCoord.xy)-.5)/255.;
  gl_FragColor=vec4(o,1.);
}`;

/** Three box blurs in each direction, close to a Gaussian of the given radius. */
function blur(src: Float32Array, w: number, h: number, rad: number, wrap = false, vertical = true, horizontal = true): Float32Array {
  let a: Float32Array = src, b: Float32Array = new Float32Array(src.length);
  const r = Math.max(1, Math.round(rad)), n = 2 * r + 1;
  const pass = (len: number, lines: number, step: number, jump: number) => {
    for (let j = 0; j < lines; j++) {
      const o = j * jump, at = (i: number) => a[o + (wrap ? (i + len) % len : i < 0 ? 0 : i >= len ? len - 1 : i) * step];
      let s = 0; for (let i = -r; i <= r; i++) s += at(i);
      for (let i = 0; i < len; i++) { b[o + i * step] = s / n; s += at(i + r + 1) - at(i - r); }
    }
    const t = a === src ? new Float32Array(src.length) : a; a = b; b = t;
  };
  for (let k = 0; k < 3; k++) { if (horizontal) pass(w, h, 1, w); if (vertical) pass(h, w, w, 1); }
  return a;
}

function grainTile(N: number) {
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - .5; };
  const raw = () => Float32Array.from({ length: N * N }, rnd);
  const norm = (f: Float32Array) => { let s = 0; for (const v of f) s += v * v; s = Math.sqrt(s / f.length); return f.map(v => v / s); };
  const fine = norm(blur(raw(), N, N, 1, true)), fib = norm(blur(blur(raw(), N, N, 4, true, false), N, N, 1, true, true, false));
  const out = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, X = y * N + (x + 1) % N, Y = ((y + 1) % N) * N + x, h = (k: number) => fine[k] * .062 + fib[k] * .058;
    out[i * 4] = 128 + (h(i) - h(X)) * 255; out[i * 4 + 1] = 128 + (h(i) - h(Y)) * 255; out[i * 4 + 2] = Math.max(0, Math.min(255, 127 + fine[i] * 26)); out[i * 4 + 3] = 255;
  }
  return out;
}

const linear = (hex: string) => [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2 * 1.6 + .0014);

export class FinishScene {
  private gl: WebGLRenderingContext; private u: Record<string, WebGLUniformLocation | null> = {}; private tex: WebGLTexture[] = [];
  private w = 1; private h = 1; private board = [0, 0, 0]; ready = false;
  constructor(private cv: HTMLCanvasElement, private font: string) {
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('no webgl');
    this.gl = gl;
    const pr = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) { const sh = gl.createShader(t)!; gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader'); gl.attachShader(pr, sh); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    for (const k of ['a', 'b', 'n', 'r', 'l', 'c', 'g']) this.u[k] = gl.getUniformLocation(pr, k);
    ['a', 'b', 'n'].forEach((k, i) => { const t = gl.createTexture()!; this.tex.push(t); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(this.u[k], i);
      for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR);
      for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, k === 'n' ? gl.REPEAT : gl.CLAMP_TO_EDGE); });
    this.put(2, 512, 512, grainTile(512));
  }
  private put(i: number, w: number, h: number, d: Uint8Array) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); }

  /** Lays the letters out on a sheet of w × h CSS pixels. */
  bake(w: number, h: number, glyphs: Glyph[], hex: string) {
    const max = this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) as number;
    const s = Math.min(Math.min(window.devicePixelRatio || 1, 2), Math.sqrt(2.4e6 / (w * h)), max / w, max / h), W = Math.round(w * s), H = Math.round(h * s), n = W * H;
    this.w = w; this.h = h; this.board = linear(hex);
    this.cv.width = W; this.cv.height = H;
    const draw = (map: Record<number, string>) => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true })!;
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.scale(s, s); x.globalCompositeOperation = 'lighter'; x.textBaseline = 'alphabetic';
      for (const g of glyphs) if (map[g.finish]) { x.fillStyle = map[g.finish]; x.font = `700 ${g.size}px ${this.font}`; x.fillText(g.ch, g.x, g.y); }
      return x.getImageData(0, 0, W, H).data;
    };
    const m1 = draw({ 0: '#f00', 2: '#0f0', 4: '#00f' }), m2 = draw({ 1: '#f00', 3: '#0f0' });
    // Distance from the edge inside every raised or pressed letter (two-pass chamfer), then a smooth bevel.
    const D = new Float32Array(n), INF = 1e6;
    for (let i = 0; i < n; i++) { const v = Math.max(m1[i * 4], m1[i * 4 + 1], m2[i * 4], m2[i * 4 + 1]) / 255; D[i] = v > .98 ? INF : v; }
    for (let y = 1; y < H - 1; y++) for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) if (D[i] > 1) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - W] + 1, D[i - W - 1] + 1.414, D[i - W + 1] + 1.414);
    for (let y = H - 2; y > 0; y--) for (let x = W - 2, i = y * W + x; x > 0; x--, i--) if (D[i] > 1) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + W] + 1, D[i + W + 1] + 1.414, D[i + W - 1] + 1.414);
    const size = Math.max(...glyphs.map(g => g.size), 60) * s, k = size / 800; // bevels scale with the letters
    const smooth = (d: number, wd: number) => { const t = Math.min(1, d / wd); return t * t * (3 - 2 * t); };
    const Z = new Float32Array(n), e = new Float32Array(n), d = new Float32Array(n);
    const thin = Math.max(2.2, 5 * k), wide = Math.max(5, 20 * k), press = Math.max(4.5, 16 * k);
    for (let i = 0; i < n; i++) {
      const q = i * 4; e[i] = m2[q] / 255; d[i] = m2[q + 1] / 255;
      if (D[i] <= 0) continue;
      Z[i] = (m1[q] / 255) * smooth(D[i], thin) * thin * .44 + (m1[q + 1] / 255) * smooth(D[i], thin) * thin * .5 + e[i] * smooth(D[i], wide) * wide * .78 - d[i] * smooth(D[i], press) * press * .8;
    }
    const z = blur(Z, W, H, 1), se = blur(e, W, H, Math.max(2, 9 * k)), sd = blur(d, W, H, Math.max(2, 7 * k));
    const A = new Uint8Array(n * 4), B = new Uint8Array(n * 4), c8 = (v: number) => v < 0 ? 0 : v > 255 ? 255 : v;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, q = i * 4, gx = (z[x < W - 1 ? i + 1 : i] - z[x ? i - 1 : i]) / 2, gy = (z[y < H - 1 ? i + W : i] - z[y ? i - W : i]) / 2;
      A[q] = c8(Math.round(128 - gx * 1.15 * 64)); A[q + 1] = c8(Math.round(128 - gy * 1.15 * 64)); A[q + 2] = se[i] * 255; A[q + 3] = sd[i] * 255;
      B[q] = m1[q]; B[q + 1] = m1[q + 1]; B[q + 2] = m1[q + 2]; B[q + 3] = 128 + (e[i] - d[i]) * 127;
    }
    this.put(0, W, H, A); this.put(1, W, H, B); this.ready = true;
  }
  color(hex: string) { this.board = linear(hex); }
  /** Light position as fractions of the sheet. */
  draw(x: number, y: number) {
    if (!this.ready) return;
    const gl = this.gl, S = Math.max(this.w, this.h), z = this.w > this.h ? .34 : .30;
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.uniform2f(this.u.r, this.w, this.h); gl.uniform3f(this.u.l, x * this.w / S, y * this.h / S, z); gl.uniform3f(this.u.c, this.board[0], this.board[1], this.board[2]);
    gl.uniform1f(this.u.g, 512 * this.w / this.cv.width);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  free() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
