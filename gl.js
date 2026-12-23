/* Thế giới 3D của trang: cùng một bộ khối hộp tạo nên tên ở đầu trang,
   rồi bay theo cuộn trang và lắp thành hình mới ở từng phần.
   Mỗi "cảnh" gắn với một phần tử giữ chỗ (stage) trong trang. WebGL2, không thư viện. */
{
const TAU = Math.PI * 2;
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random());
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

/* ---------- Hình dạng. Trả về [x, y, z, cạnh khối, sắc nhấn 0..1]; bán kính cảnh = 1, y hướng xuống ---------- */
const SHAPES = {
  sphere(n) {
    return i => {
      const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963, hit = Math.sin(a * 3 + y * 9) > .82;
      const k = hit ? 1 : .94;
      return [r * Math.cos(a) * k, y * k, r * Math.sin(a) * k, hit ? .034 : .021, hit ? 1 : 0];
    };
  },
  wave(n) {
    const w = Math.ceil(Math.sqrt(n));
    return i => { const x = (i % w) / w * 2.2 - 1.1, z = (i / w | 0) / w * 2.2 - 1.1; return [x, .1, z, .0155, Math.abs(z - .25) < .05 ? 1 : 0]; };
  },
  constellation() {
    return i => {
      const c = i % 16, x = (c % 4 - 1.5) * .56, y = ((c >> 2) - 1.5) * .56;
      return [x + gauss() * .06, y + gauss() * .06, gauss() * .06, .021, c === 6 ? 1 : 0];
    };
  },
  graph(n) {
    const E = [], L = i => -.93 + i * .2067, R = i => -.8 + i * .4, X = .72;
    for (let i = 0; i < 10; i++) for (const c of [i % 5, (i + 1 + i * 7 % 4) % 5]) if (!E.some(e => e[0] === i && e[1] === c)) E.push([i, c]);
    const hot = 3, hotC = new Set(E.filter(e => e[0] === hot).map(e => e[1]));
    return i => {
      const q = i / n;
      if (q < .3) {                                  // nút bit: quả cầu
        const k = i % 10, y = 1 - 2 * Math.random(), a = Math.random() * TAU, r = Math.sqrt(1 - y * y), s = k === hot ? .105 : .08;
        return [-X + r * Math.cos(a) * s, L(k) + y * s, r * Math.sin(a) * s, .02, k === hot ? 1 : 0];
      }
      if (q < .52) {                                 // nút kiểm tra: khối lập phương
        const k = i % 5, p = [0, 1, 2].map(() => Math.random() * 2 - 1), f = i % 3; p[f] = p[f] < 0 ? -1 : 1;
        return [X + p[0] * .1, R(k) + p[1] * .1, p[2] * .1, .02, hotC.has(k) ? 1 : 0];
      }
      const e = E[i % E.length], u = Math.random(), s = u * u * (3 - 2 * u), on = e[0] === hot, d = on ? .014 : .005;
      return [-X + 2 * X * u, L(e[0]) + (R(e[1]) - L(e[0])) * s + gauss() * d, Math.sin(u * Math.PI) * (i % E.length % 5 - 2) * .11 + gauss() * d, on ? .017 : .011, on ? 1 : 0];
    };
  },
  helix(n) {
    return i => {
      const u = i / n, y = 1.15 - 2.3 * u, a = u * TAU * 2.6, j = i % 10;
      if (j === 0) {                                 // thanh ngang nối hai mạch
        const s = Math.round(u * 30) / 30, b = s * TAU * 2.6, t = Math.random() * 2 - 1;
        return [Math.cos(b) * .5 * t, 1.15 - 2.3 * s, Math.sin(b) * .5 * t, .024, 0];
      }
      const side = j % 2, b = a + side * Math.PI, r = Math.random() * TAU, d = .085;
      return [Math.cos(b) * (.52 + d * Math.cos(r)), y + d * Math.sin(r), Math.sin(b) * (.52 + d * Math.cos(r)), .026, side];
    };
  },
  knot(n) {
    const P = a => { const r = .58 + .24 * Math.cos(3 * a); return [r * Math.cos(2 * a), r * Math.sin(2 * a), .3 * Math.sin(3 * a)]; };
    return i => {
      const a = i / n * TAU, p = P(a), q = P(a + .01), t = q.map((v, k) => v - p[k]), l = Math.hypot(...t);
      const T = t.map(v => v / l), o = Math.hypot(T[0], T[1]) || 1, A = [-T[1] / o, T[0] / o, 0];
      const B = [T[1] * A[2] - T[2] * A[1], T[2] * A[0] - T[0] * A[2], T[0] * A[1] - T[1] * A[0]];
      const f = i * 2.399963, c = Math.cos(f) * .135, s = Math.sin(f) * .135;
      return [...p.map((v, k) => v + A[k] * c + B[k] * s), .023, Math.sin(f + a * 6) > .9 ? 1 : 0];
    };
  },
  frame(n, w, h) {
    w *= .68; h *= .68;   // ảnh chiếm 68% ô, xem .art img trong style.css
    return i => {
      const u = Math.random() * (w + h) * 2, d = Math.random() * .09 + .03;
      const [x, y] = u < 2 * w ? [u - w, i % 2 ? h + d : -h - d] : [i % 2 ? w + d : -w - d, u - 2 * w - h];
      return [x * (1 + d * .3), y, gauss() * .07, .022, i % 9 ? 0 : 1];
    };
  },
  text(n, w, h, words) {
    const W = 170, H = Math.max(12, Math.round(W * h / w)), c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }), font = s => `800 ${s}px Archivo, "Segoe UI", sans-serif`;
    g.font = font(100);
    const size = Math.min(W * .96 / g.measureText(words).width * 100, H * .72);
    g.font = font(size); g.textAlign = 'center'; g.fillText(words, W / 2, H / 2 + size * .34);
    const d = g.getImageData(0, 0, W, H).data, on = [];
    for (let i = 0; i < W * H; i++) if (d[4 * i + 3] > 120) on.push(i);
    const s = 2 * w / W, m = on.length || 1;
    return i => { const k = on[i % m] || 0, z = i / m | 0; return [(k % W - W / 2 + .5) * s, ((k / W | 0) - H / 2 + .5) * s, (z - 1) * s, s * .9, 0]; };
  }
};
// Cách chuyển động: [nghiêng gốc, góc xoay theo thời gian, biên độ sóng, độ rung]
const MOVE = {
  sphere: [-.25, t => t * .28, 0, .012], wave: [-.62, t => .35 * Math.sin(t * .25), .3, 0], constellation: [-.12, t => .6 * Math.sin(t * .35), 0, .05],
  graph: [-.08, t => .45 * Math.sin(t * .4), 0, 0], helix: [-.12, t => t * .5, 0, .006], knot: [-.5, t => t * .38, 0, .004],
  frame: [0, () => 0, 0, .02], text: [.12, t => .22 * Math.sin(t * .5), 0, 0]
};

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n;
layout(location=2) in vec2 at; layout(location=3) in float h; layout(location=4) in vec4 s;
layout(location=5) in vec4 a; layout(location=6) in float ta;
layout(location=7) in vec4 b; layout(location=8) in float tb;
uniform vec2 res; uniform vec4 u;            /* thời gian, vào cảnh, tiến độ biến hình, cạnh ô */
uniform float D, hero, wall; uniform mediump float shade; uniform vec3 ptr, mouse;
uniform mat3 RA, RB; uniform vec4 CA, CB;     /* tâm x, y, z và tỉ lệ */
uniform vec2 MA, MB;
uniform vec3 A0, A1, A2, B0, B1, B2;          /* màu chính, nhấn, tối */
out vec3 col;
vec3 local(vec4 v, vec2 m){
  vec3 q=v.xyz;
  q.y+=m.x*exp(-dot(q.xz,q.xz)*1.1)*sin(length(q.xz-vec2(.25,.1))*11.-u.x*2.6);
  q+=m.y*vec3(sin(u.x*1.1+h*40.),sin(u.x*.9+h*70.),sin(u.x*1.3+h*90.));
  return q;
}
void main(){
  float cell=u.w, k=smoothstep(h*.45,h*.45+.55,u.z), in_=smoothstep(h*.5,h*.5+.5,u.y), g=fract(h*91.7)-.5;
  vec3 qa, ca, da=A2;
  if(hero>.5){
    float r=cell*9.; vec2 v=at-ptr.xy;
    float near=ptr.z*exp(-dot(v,v)/(2.*r*r)), wave=sin(at.x*.007+u.x*.9)*cos(at.y*.011-u.x*.7);
    qa=vec3(p.xy*cell*s.x*mix(.4,1.,in_), p.z*cell*(s.y+near*(.4+3.*s.z)));
    qa.xy+=at*(1.+(1.-in_)*.7);
    qa.z+=wave*cell*1.5+(1.-in_)*g*D*1.1;
    qa.y+=(1.-in_)*(h-.5)*res.y*.5;
    if(shade>.5){ qa.xy+=qa.z*vec2(.6,.85); qa.z=-1.; }   /* bóng nằm trên mặt phẳng tên */
    qa=RA*qa+CA.xyz;
    ca=mix(mix(vec3(.36,.53,.68),vec3(1.),s.z),vec3(.93,.663,.541),s.w);
  } else {
    qa=RA*((local(a,MA)+vec3(p.xy,p.z-.5)*a.w)*CA.w)+CA.xyz; ca=mix(A0,A1,ta);
  }
  vec3 qb=RB*((local(b,MB)+vec3(p.xy,p.z-.5)*b.w)*CB.w)+CB.xyz, cb=mix(B0,B1,tb);
  vec3 q=mix(qa,qb,k);
  float fly=sin(k*3.14159);                  /* giữa đường bay: tỏa rộng, xoáy */
  float w0=h*6.2832+k*3.;
  q+=fly*vec3(cos(w0)*res.x*.13,sin(w0)*res.y*.17,g*D*.75);
  vec2 v=q.xy-mouse.xy; float d2=dot(v,v), r=min(res.x,res.y)*.13;
  float push=mouse.z*(hero>.5?k:1.)*exp(-d2/(r*r));
  q.xy+=v/max(sqrt(d2),1.)*push*r*.75; q.z+=push*r*(.3+h);
  if(shade>.5){                              /* chiếu xuống mặt trang phía sau */
    float back=-CB.w*wall; vec3 f=vec3(q.xy+(q.z-back)*vec2(.42,.5),back);
    q=mix(q,f,hero>.5?k:1.);
  }
  float w=max((D-q.z)/D,.02);
  gl_Position=vec4(q.x*2./res.x,-q.y*2./res.y,1.0689655*w-.20689655,w);
  vec3 N=normalize(mix(RA*n,RB*n,k)+1e-4);
  float lit=clamp(.3+.95*dot(N,vec3(-.35,-.55,.76)),.12,1.);
  col=mix(mix(da,B2,k),mix(ca,cb,k),lit);
}`;
const FS = `#version 300 es
precision mediump float; uniform mediump float shade; in vec3 col; out vec4 f; void main(){f=shade>.5?vec4(0.,.004,.03,1.)*vec4(.2):vec4(col,1.);}`;

const RIDE = 1.4;   // chiều cao lớp hình so với màn hình khi cuộn cùng trang
window.World = class {
  static create(onLost) {
    const c = document.createElement('canvas');
    c.id = 'gl'; c.setAttribute('aria-hidden', 'true');
    const gl = c.getContext('webgl2', { antialias: true, stencil: true, powerPreference: 'high-performance' });
    if (!gl) return null;
    try {
      const f = new World(c, gl); f.onLost = onLost;
      c.addEventListener('webglcontextlost', () => f.quit());
      if (World.soft) c.className = 'ride';
      document.body.append(c); document.documentElement.classList.add('gl');
      return f;
    } catch (e) { console.warn(e); return null; }
  }
  constructor(canvas, gl) {
    Object.assign(this, { canvas, gl, intro: 0, T: 0, tick: 0, tx: 0, ty: 0, hx: .5, hy: -.5, lift: 0, push: 0, px: 0, py: 0, sx: 0, sy: 0, seen: -1e9, touch: false, n: 0, raf: 0, list: [], C: [0, 0, 0] });
    const P = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(P, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P));
    gl.useProgram(P);
    this.U = {};
    for (let i = 0; i < gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i++) { const k = gl.getActiveUniform(P, i).name; this.U[k] = gl.getUniformLocation(P, k); }

    const V = [], l = -.5, r = .5, face = (a, b, c, d, n) => { for (const p of [a, b, c, a, c, d]) V.push(...p, ...n); };
    face([l, l, 1], [r, l, 1], [r, r, 1], [l, r, 1], [0, 0, 1]);
    face([l, l, 0], [r, l, 0], [r, r, 0], [l, r, 0], [0, 0, -1]);
    face([l, l, 0], [r, l, 0], [r, l, 1], [l, l, 1], [0, -1, 0]);
    face([l, r, 0], [r, r, 0], [r, r, 1], [l, r, 1], [0, 1, 0]);
    face([l, l, 0], [l, r, 0], [l, r, 1], [l, l, 1], [-1, 0, 0]);
    face([r, l, 0], [r, r, 0], [r, r, 1], [r, l, 1], [1, 0, 0]);
    const cube = gl.createBuffer(); this.fixed = gl.createBuffer(); this.live = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cube); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    this.attr(cube, 0, 3, 24, 0, 0); this.attr(cube, 1, 3, 24, 12, 0);
    this.attr(this.fixed, 2, 2, 12, 0, 1); this.attr(this.fixed, 3, 1, 12, 8, 1);
    this.attr(this.live, 4, 4, 0, 0, 1);
    gl.enable(gl.DEPTH_TEST);
    this.watch = new ResizeObserver(() => this.size()); this.watch.observe(canvas);
  }
  attr(buf, i, size, stride, off, div) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(i, div);
  }
  size() {
    const { gl, canvas } = this, W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, this.maxDpr || (World.soft ? 1.4 : 1.75));
    if (!W || !H) return;
    this.W = W; this.H = H; this.VH = World.soft ? H / RIDE : H; this.D = Math.max(W, this.VH) * 1.05;
    canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
  }

  // Lưới bit của màn hình đầu, tọa độ tính từ tâm vùng tên
  grid(cols, rows, cell) {
    const { gl } = this, n = cols * rows, a = new Float32Array(n * 3);
    this.size(); this.cell = cell;
    for (let i = 0; i < n; i++) { a[3 * i] = (i % cols + .5 - cols / 2) * cell; a[3 * i + 1] = ((i / cols | 0) + .5 - rows / 2) * cell; a[3 * i + 2] = Math.random(); }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.fixed); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
    if (n !== this.n) { this.n = n; this.now = new Float32Array(4 * n); this.goal = new Float32Array(4 * n); }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.live); gl.bufferData(gl.ARRAY_BUFFER, this.now, gl.DYNAMIC_DRAW);
  }

  // list: [{ el, kind, colors: [chính, nhấn, tối], text }], cảnh đầu luôn là 'hero'
  scenes(list) {
    const { gl, n } = this;
    for (const s of this.list) if (s.buf) gl.deleteBuffer(s.buf);
    this.list = list.map(s => {
      if (s.kind === 'hero') return s;
      const w = s.el.clientWidth, h = s.el.clientHeight, S = this.scale(s, w, h), f = SHAPES[s.kind](n, w / 2 / S, h / 2 / S, s.text), d = new Float32Array(5 * n);
      for (let i = 0; i < n; i++) d.set(f(i), 5 * i);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      return { ...s, buf, rgb: s.colors.map(hex) };
    });
    this.wake();
  }
  scale(s, w, h) { return s.kind === 'text' ? w / 2 : s.kind === 'frame' ? Math.min(w, h) / 2 : Math.min(w / 2.15, h / 2.35); }

  set(L, bits) {   // đích của từng khối: cạnh, độ cao, độ trắng, độ cam
    const g = this.goal;
    for (let i = 0; i < this.n; i++) {
      const hard = L[i] < 0 ? 1 : 0, bad = hard !== bits[i], c = Math.min(1, Math.abs(L[i]) / 6), j = 4 * i;
      if (bad) { g[j] = .55 + .3 * c; g[j + 1] = 4 + 3 * c; g[j + 2] = 1; g[j + 3] = 1; }
      else if (hard) { g[j] = .5 + .4 * c; g[j + 1] = 1 + 3.2 * c; g[j + 2] = 1; g[j + 3] = 0; }
      else { g[j] = .24; g[j + 1] = .12; g[j + 2] = 0; g[j + 3] = 0; }
    }
  }
  replay(from = .3) { this.intro = Math.min(this.intro, from); this.wake(); }
  // Chuột có thể đi vào trước khi khung vẽ biết kích thước: bỏ qua, nếu không góc xoay thành NaN và hình 3D biến mất
  point(x, y, touch) { if (!this.W) return; this.sx = x - this.W / 2; this.sy = y - this.T - this.H / 2; this.touch = touch; this.seen = performance.now(); }
  leave() { this.seen = -1e9; }

  static turn(rx, ry) {
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry);
    return [c, b * d, -a * d, 0, a, b, d, -b * c, a * c];
  }
  // Điểm trên màn hình -> điểm trên mặt phẳng tên đang nghiêng
  plane(sx, sy) {
    const m = World.turn(this.hx, this.hy), D = this.D, d = [sx, sy, -D], o = [-this.C[0], -this.C[1], D];
    const dot = (v, k) => m[k] * v[0] + m[k + 1] * v[1] + m[k + 2] * v[2], t = -dot(o, 6) / dot(d, 6);
    return [dot(o, 0) + t * dot(d, 0), dot(o, 3) + t * dot(d, 3)];
  }

  // Điện thoại: lớp hình là một phần của trang, cao hơn màn hình một chút. Mỗi lần vẽ thì dời tới chỗ đang xem,
  // giữa hai lần vẽ trình duyệt tự cuộn nó cùng chữ, nên hình không bị trôi so với trang.
  ride() {
    if (!World.soft) return;
    const y = scrollY, top = Math.max(0, Math.min(y - (this.H - this.VH) / 2, document.body.offsetHeight - this.H));
    this.canvas.style.transform = `translate3d(0,${top}px,0)`; this.T = top - y;
  }
  wake() { if (!this.raf && this.n) { this.last = performance.now(); this.raf = requestAnimationFrame(t => this.frame(t)); } }
  stop() { cancelAnimationFrame(this.raf); this.watch.disconnect(); this.n = 0; }
  quit() { if (!this.n && this.dead) return; this.dead = true; this.stop(); this.canvas.remove(); document.documentElement.classList.remove('gl'); this.onLost(); }

  // Gửi vị trí, hướng, màu của một cảnh vào shader
  bind(s, side, t, loc) {
    const { gl, U, W, H } = this, r = s.el.getBoundingClientRect(), S = this.scale(s, r.width, r.height);
    const c = [r.left + r.width / 2 - W / 2, r.top + r.height / 2 - this.T - H / 2, 0];
    if (s.kind === 'hero') { this.C = c; gl.uniformMatrix3fv(U['R' + side], false, World.turn(this.hx, this.hy)); }
    else {
      const m = MOVE[s.kind], calm = s.kind === 'frame' ? 0 : 1;
      gl.uniformMatrix3fv(U['R' + side], false, World.turn(m[0] + this.tx * calm, m[1](t) + this.ty * calm));
      gl.uniform2f(U['M' + side], m[2], m[3]);
      s.rgb.forEach((v, i) => gl.uniform3fv(U[side + i], v));
    }
    gl.uniform4f(U['C' + side], c[0], c[1], c[2], S);
    if (s.buf) { this.attr(s.buf, loc, 4, 20, 0, 1); this.attr(s.buf, loc + 1, 1, 20, 16, 1); }
  }

  frame(t) {
    this.raf = 0;
    if (!this.n) return;
    // Màn hình 120-144 Hz: vẽ cách khung cho đỡ nóng, lớp hình vẫn trôi cùng trang nên không thấy khựng
    if (World.soft && t - this.tick < 12) { this.raf = requestAnimationFrame(t => this.frame(t)); return; }
    this.tick = t; this.ride();
    const { gl, U, now, goal, list, H, W } = this, V = this.VH, dt = Math.min(.4, Math.max(.001, (t - this.last) / 1000));
    const ease = s => 1 - Math.exp(-dt / s), s = t / 1000 % 3600, live = t - this.seen < 4000, mx = this.sx / W * 2, my = this.sy / H * 2;
    this.last = t;
    if (list.length < 2) return this.wake();
    // Cảnh đang ở đâu: cảnh kế tiếp đi từ mép dưới lên giữa màn hình thì biến hình xong
    let i = 1, k = 0;
    for (let j = 1; j < list.length; j++) {
      const r = list[j].el.getBoundingClientRect(), v = Math.min(1, Math.max(0, (V * 1.2 - r.top - r.height / 2) / (V * .68)));
      if (v > 0 || j === 1) { i = j; k = v; }
    }
    const A = list[i - 1], B = list[i], hero = A.kind === 'hero';
    this.intro = Math.min(1, this.intro + dt / 1.9);
    this.hx += ((live ? -my * .26 : .3 + .08 * Math.sin(s * .5)) - this.hx) * ease(.35);
    this.hy += ((live ? mx * .34 : .2 * Math.sin(s * .37)) - this.hy) * ease(.35);
    this.tx += ((live ? -my * .3 : 0) - this.tx) * ease(.4); this.ty += ((live ? mx * .55 : 0) - this.ty) * ease(.4);
    this.lift += ((live ? 1 : 0) - this.lift) * ease(.25);
    this.push += ((live && t - this.seen < 1200 ? 1 : 0) - this.push) * ease(.2);
    if (hero && k < 1) {
      const e = ease(.07); for (let j = 0; j < now.length; j++) now[j] += (goal[j] - now[j]) * e;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.live); gl.bufferSubData(gl.ARRAY_BUFFER, 0, now);
    }
    this.bind(hero ? { ...A, buf: B.buf } : A, 'A', s, 5); this.bind(B, 'B', s, 7);
    if (hero) gl.uniform3f(U.A2, .13, .23, .33);
    if (live) [this.px, this.py] = this.plane(this.sx, this.sy);
    gl.uniform2f(U.res, W, H); gl.uniform4f(U.u, s, this.intro, k, this.cell);
    gl.uniform1f(U.D, this.D); gl.uniform1f(U.hero, hero ? 1 : 0);
    gl.uniform3f(U.ptr, this.px, this.py, this.lift); gl.uniform3f(U.mouse, this.sx, this.sy, this.touch ? 0 : this.push);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    if (!this.plain) {   // lượt 1: bóng. Stencil giữ cho mỗi điểm chỉ tối một lần
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      gl.uniform1f(U.shade, 1); gl.uniform1f(U.wall, B.kind === 'text' ? .16 : B.kind === 'frame' ? .3 : .85); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, this.n);
      gl.uniform1f(U.shade, 0); gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST);
    }
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, this.n);
    this.at = [A.kind, B.kind, k];
    this.pace(dt); if (this.n) this.wake();
  }
  // Máy yếu: bỏ bóng, rồi giảm độ nét, vẫn chậm thì trở về bản 2D
  pace(dt) {
    if (this.intro < 1 || dt > .3 || !document.hasFocus()) { this.sum = this.count = 0; return; }
    this.sum += dt;
    if (++this.count < 50) return;
    const each = this.sum / this.count, slow = each > (World.soft && !this.maxDpr ? .024 : .04); this.sum = this.count = 0;
    if (!slow) return;
    if (!this.plain) { this.plain = true; return; }
    if (this.maxDpr) return this.quit();
    this.maxDpr = 1; this.size();
  }
};
World.soft = matchMedia('(pointer: coarse)').matches;   // điện thoại: ưu tiên mượt hơn nét
}
