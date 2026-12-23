/* Cầu thủ Huy đứng góc màn hình, vẽ bằng WebGL2 (dò tia trên hình khối mềm), không dùng thư viện.
   Cử động như người: mắt liếc trước, đầu và vai xoay theo sau, có chớp mắt, thở, đổi chân trụ.
   Tắt: đặt mascot: false trong content.js */
{
'use strict';
const LITE = matchMedia('(pointer: coarse)').matches;   // điện thoại, máy tính bảng: bớt bước tính
const VS = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
${LITE ? '#define STEPS 44\n#define EPS .003\n#define SHADE 6' : '#define STEPS 72\n#define EPS .0016\n#define SHADE 14'}
out vec4 o;
uniform vec2 R, G;              /* cỡ khung; hướng mắt so với đầu */
uniform vec4 H;                 /* đầu: xoay ngang, ngẩng, nghiêng; độ mở mắt */
uniform vec4 S;                 /* nụ cười, nhướng mày, nhịp thở, nghiêng người */
uniform float V;                /* vai xoay */
uniform vec3 E, W, B;           /* khuỷu tay, bàn tay phải, quả bóng */
uniform float Q;                /* góc lăn của bóng */
uniform sampler2D X;            /* chữ trên áo */

float el(vec3 p, vec3 r){ float a = length(p / r), b = length(p / (r * r)); return a * (a - 1.) / b; }
float cap(vec3 p, vec3 a, vec3 b, float r){ vec3 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r; }
float rb(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
vec2 u(vec2 a, float d, float m){ return d < a.x ? vec2(d, m) : a; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

const vec3 EYE = vec3(.175, .045, .312);
vec3 toBody(vec3 p){
  p.x -= S.w * smoothstep(.1, 1.5, p.y); float a = V * smoothstep(.7, 1.6, p.y), c = cos(a), s = sin(a);
  return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z);
}
vec3 toHead(vec3 p){
  p.x -= S.w; p -= vec3(0., 2.17 + S.z * .6, 0.);
  float c = cos(H.x), s = sin(H.x); p.xz = vec2(c * p.x - s * p.z, s * p.x + c * p.z);
  c = cos(H.y); s = sin(H.y); p.yz = vec2(c * p.y - s * p.z, s * p.y + c * p.z);
  p.xy = rot(H.z) * p.xy;
  return p - vec3(0., .5, .05);
}
vec2 head(vec3 q){
  vec3 m = vec3(abs(q.x), q.yz);
  float s = smin(el(q - vec3(0., .1, -.03), vec3(.445, .47, .46)), el(q - vec3(0., -.205, .06), vec3(.372, .3, .335)), .2);
  s = smin(s, el(m - vec3(.21, -.13, .25), vec3(.15, .13, .13)), .1);                 /* má */
  s = smax(s, -(length(m - vec3(.172, .06, .5)) - .085), .09);                         /* hốc mắt */
  s = smin(s, cap(q, vec3(0., .07, .405), vec3(0., -.055, .475), .035), .07);          /* sống mũi */
  s = smin(s, el(q - vec3(0., -.075, .475), vec3(.062, .05, .06)), .04);
  s = smin(s, el(m - vec3(.058, -.088, .435), vec3(.042, .036, .045)), .035);          /* cánh mũi */
  float ear = smax(el(m - vec3(.455, .0, -.03), vec3(.05, .125, .085)), -(length(m - vec3(.52, .01, -.005)) - .055), .03);
  s = smin(s, ear, .03);
  s = smin(s, el(q - vec3(0., -.315 + S.x * .012, .33), vec3(.12, .045, .06)), .08);   /* môi dưới, cằm */
  vec3 e = m - EYE; float ball = length(e) - .13;
  float up = mix(-.045, .082 + G.y * .06, H.w), lid = max(length(e) - .139, min(up - e.y - .3 * e.x * e.x, e.y + .078 - .5 * e.x * e.x - S.x * .02));
  s = smin(s, lid, .025);
  vec2 r = vec2(s, 1.);
  r = u(r, ball, 2.);
  float bd = cap(m, vec3(.085, .212 + S.y, .425), vec3(.185, .226 + S.y, .4), .019);
  bd = smin(bd, cap(m, vec3(.185, .226 + S.y, .4), vec3(.285, .206 + S.y, .325), .013), .05);
  r = u(r, bd, 3.);
  /* tóc: mũ tóc trừ phần mặt, cộng mái lệch */
  float str = .0032 * sin(q.x * 58. + q.y * 34. + sin(q.z * 17.)) + .002 * sin(q.x * 121. + q.y * 50. - q.z * 30.);
  float h = el(q - vec3(0., .15, -.06), vec3(.492, .5, .515));
  float line = .315 + .13 * q.x + .01 * sin(q.x * 27.);
  h = smax(h, -max(q.y - line, .1 - q.z), .05);
  h = smax(h, mix(-.27, -.0, smoothstep(-.3, -.02, q.z)) - q.y, .05);
  vec3 f = q - vec3(-.03, .435, .2); f.xy = rot(-.17) * f.xy;
  h = smin(h, el(f, vec3(.4, .125, .245)), .12);
  vec3 f2 = q - vec3(-.2, .325, .325); f2.xy = rot(.3) * f2.xy;
  h = smin(h, el(f2, vec3(.2, .07, .1)), .09);
  return u(r, h + str, 4.);
}
vec2 map(vec3 p){
  vec2 r = vec2(1e3, 0.);
  vec3 b = toBody(p); float br = S.z; vec3 m = vec3(abs(b.x), b.yz);
  /* Chia vùng: phần cơ thể ở xa chỉ trả về khoảng cách an toàn, khỏi tính chi tiết */
  if (p.y < .76) r.x = .9 - p.y; else {
  /* thân áo */
  float w = mix(.27, .375, smoothstep(1.15, 1.95, b.y));
  float t = rb(b - vec3(0., 1.62, 0.), vec3(w, .44, .2 + br * .9), .17);
  t = smin(t, cap(m, vec3(.16, 2.02 + br, 0.), vec3(.4, 1.93 + br, 0.), .13), .14);
  r = u(r, t * .9, 5.);
  r = u(r, cap(b, vec3(0., 1.95, -.01), vec3(0., 2.3, .02), .135), 1.);                /* cổ */
  r = u(r, length(vec2(length(b.xz * vec2(1., 1.1)) - .16, b.y - 2.075 - br)) - .026, 6.);
  /* tay trái buông, tay phải theo E và W */
  vec3 ls = vec3(-.44, 1.92 + br, 0.), le = vec3(-.57, 1.52, -.03), lh = vec3(-.56, 1.16, .1);
  vec3 rs = vec3(.44, 1.92 + br, 0.);
  float arm, ar;
  if (b.x > -.16) r = u(r, b.x + .3, 0.); else {
  r = u(r, smin(cap(b, ls, mix(ls, le, .72), .135), cap(b, mix(ls, le, .5), mix(ls, le, .78), .125), .05), 5.);
  arm = smin(cap(b, ls, le, .083), cap(b, le, lh, .073), .05);
  float hl = length(b - lh);
  if (hl > .42) arm = min(arm, hl - .27); else {
  arm = smin(arm, el(b - lh - vec3(0., -.05, .01), vec3(.058, .085, .078)), .04);
  for (int i = 0; i < 4; i++) { float k = float(i) - 1.5; arm = smin(arm, cap(b, lh + vec3(.005, -.1, .012 + k * .036), lh + vec3(.03, -.215 + abs(k - .2) * .014, .03 + k * .036), .02), .016); }
  arm = smin(arm, cap(b, lh + vec3(.02, -.03, .07), lh + vec3(.045, -.12, .12), .021), .025);
  } r = u(r, arm, 1.); }
  if (b.x < .16) r = u(r, .3 - b.x, 0.); else {
  r = u(r, smin(cap(b, rs, mix(rs, E, .72), .135), cap(b, mix(rs, E, .5), mix(rs, E, .78), .125), .05), 5.);
  ar = smin(cap(b, rs, E, .083), cap(b, E, W, .073), .05);
  float hr = length(b - W); if (hr > .42) ar = min(ar, hr - .28); else {
  vec3 dir = normalize(W - E), hp = b - W - dir * .09; ar = smin(ar, length(hp) - .082, .04);
  float up = smoothstep(1.3, 1.9, W.y), fan = mix(.036, .058, up); vec3 sd = normalize(mix(vec3(0., 0., -1.), normalize(cross(dir, vec3(0., 0., 1.))), up));
  for (int i = 0; i < 4; i++) { float k = float(i) - 1.5; ar = smin(ar, cap(b, W + dir * .12 + sd * k * .038, W + dir * (.235 - abs(k - .2) * .018) + sd * k * fan, .021), .018); }
  ar = smin(ar, cap(b, W + dir * .06 + sd * .06, W + dir * .14 + sd * .125, .022), .025);
  } r = u(r, ar, 1.); }
  }
  /* quần, chân, tất, giày */
  if (p.y > 1.5) r = u(r, p.y - 1.36, 0.); else {
  vec3 g = p; g.x -= S.w * smoothstep(.1, 1.5, p.y); m = vec3(abs(g.x), g.yz);
  float sh = smin(rb(g - vec3(0., 1.16, 0.), vec3(.3, .17, .2), .13), cap(m, vec3(.165, 1.08, 0.), vec3(.19, .82, .01), .165), .08);
  sh = max(sh, .77 - g.y); r = u(r, sh, 7.);
  r = u(r, cap(m, vec3(.18, .9, 0.), vec3(.185, .45, .0), .1), 1.);
  r = u(r, smin(cap(m, vec3(.185, .5, -.01), vec3(.185, .2, -.02), .103), cap(m, vec3(.185, .42, -.04), vec3(.185, .36, -.04), .1), .05), 8.);
  if (p.y > .42) r = u(r, p.y - .29, 0.); else {
  vec3 bt = m - vec3(.2, .085, .08); bt.xz = rot(-.18) * bt.xz;
  float boot = smin(el(bt, vec3(.105, .095, .225)), el(m - vec3(.187, .14, -.05), vec3(.105, .12, .12)), .06);
  r = u(r, max(boot, .012 - p.y), 9.); } }
  r = u(r, length(p - B) - .19, 10.);
  float away = length(p - vec3(S.w, 2.68, 0.)) - .82;
  if (away < .12) { vec2 hd = head(toHead(p)); r = u(r, hd.x * .85, hd.y); } else r = u(r, away, 0.);
  return r;
}
vec3 nor(vec3 p){ vec2 e = vec2(1., -1.) * .0022; return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x); }
float shadow(vec3 p, vec3 l){ float s = 1., t = .04; for (int i = 0; i < SHADE; i++) { float d = map(p + l * t).x; s = min(s, 9. * d / t); t += clamp(d, .03 + .42 / float(SHADE) - .03, .26); if (s < .02 || t > 1.6) break; } return clamp(s, 0., 1.); }

void main(){
  vec2 uv = (gl_FragCoord.xy * 2. - R) / R.y;
  vec3 ro = vec3(0.09, 1.86, 13.), rd = normalize(vec3(uv * 1.82 + vec2(0., -.17), -13.));
  float t = 12.1; vec2 h; bool hit = false;
  /* Phần nền chắc chắn không chạm người thì khỏi dò */
  vec2 f = (ro + rd * 12.95).xy; f.x -= .02;
  bool near = f.y > 1.98 ? abs(f.x) < (W.y > 1.4 ? 1.3 : .72) : f.x > -.86 && f.x < (W.y > 1.4 ? 1.3 : .92);
  for (int i = 0; near && f.y > -.12 && f.y < 3.5 && i < STEPS; i++) {
    h = map(ro + rd * t);
    if (h.x < EPS) { hit = true; break; }
    t += h.x * .92; if (t > 13.9) break;
  }
  if (!hit) {                                   /* bóng đổ dưới chân */
    float k = -ro.y / rd.y; vec3 g = ro + rd * k; float a = 0.;
    if (rd.y < 0. && k < 15.) { vec2 q = (g.xz - vec2(.05, .0)) / vec2(.52, .5); a = .3 * exp(-dot(q, q) * 2.2); q = (g.xz - B.xz) / .2; a = max(a, .3 * exp(-dot(q, q) * 1.6 - B.y * 1.5)); }
    o = vec4(vec3(.05, .08, .12) * a, a); return;
  }
  vec3 p = ro + rd * t, n = nor(p), c = vec3(.8); float gloss = .08, pw = 18., wrap = .25;
  float mt = h.y;
  if (mt < 1.5) {                               /* da */
    c = vec3(.93, .69, .535); wrap = .42; gloss = .14; pw = 22.;
    vec3 q = toHead(p);
    if (length(q) < .75 && q.z > .1) {
      vec2 a = vec2(abs(q.x), q.y), ck = (a - vec2(.25, -.13)) / vec2(.12, .085), nt = (q.xy - vec2(0., -.08)) / .07;
      c = mix(c, vec3(.93, .5, .41), .3 * exp(-dot(ck, ck)));
      c = mix(c, vec3(.9, .5, .4), .18 * exp(-dot(nt, nt)));
      float sx = q.x / (.118 + S.x * .035), ym = -.232 + (.35 + S.x * 1.5) * q.x * q.x - S.x * .016, en = 1. - sx * sx;
      if (en > 0.) {
        float dy = q.y - ym, th = .03 * sqrt(en), op = .1 * max(S.x - .38, 0.) * en, aa = .006;
        float lip = smoothstep(-th * 1.25 - op - aa, -th * 1.25 - op, dy) * (1. - smoothstep(th * .8 * (1. - .25 * exp(-q.x * q.x * 1500.)), th * .8 + aa, dy));
        c = mix(c, vec3(.8, .42, .37), lip * .6); gloss += lip * .16;
        float gap = smoothstep(-op - .006, -op, dy) * (1. - smoothstep(0., .006, dy));
        c = mix(c, mix(vec3(.36, .13, .12), vec3(.97, .95, .92), smoothstep(.012, .03, op)), gap);
      }
      vec2 ly = a - EYE.xy; float dl = (length(ly) - .138) / .016;
      c *= 1. - .3 * exp(-dl * dl) * step(0., ly.y);
    }
  } else if (mt < 2.5) {                        /* mắt */
    vec3 q = toHead(p), e = q - vec3(sign(q.x) * EYE.x, EYE.yz);
    vec3 g = vec3(sin(G.x) * cos(G.y), sin(G.y), cos(G.x) * cos(G.y)); float k = acos(clamp(dot(normalize(e), g), -1., 1.));
    c = vec3(.95, .945, .935);
    c = mix(c, mix(vec3(.23, .125, .075), vec3(.1, .055, .04), smoothstep(.34, .52, k)), 1. - smoothstep(.51, .555, k));
    c = mix(c, vec3(.015), 1. - smoothstep(.19, .235, k));
    c *= mix(.62, 1., smoothstep(.0, .07, .085 - e.y));  /* bóng của mi trên */
    vec3 hl = normalize(g + normalize(vec3(-.3, .36, .9)) * .55);
    c += (1. - smoothstep(.1, .16, acos(clamp(dot(normalize(e), hl), -1., 1.)))) * .95;
    gloss = .35; pw = 90.; wrap = .5;
  } else if (mt < 3.5) c = vec3(.065, .055, .055);
  else if (mt < 4.5) {                          /* tóc */
    vec3 q = toHead(p); float st = .5 + .5 * sin(q.x * 60. + q.y * 22. + sin(q.z * 19.) * 1.5);
    c = mix(vec3(.1, .1, .115), vec3(.19, .19, .21), st); gloss = .3; pw = 16.;
  } else if (mt < 5.5) {                        /* áo */
    vec3 b = toBody(p); c = vec3(.3, .53, .73); gloss = .05;
    if (b.z > 0. && abs(b.x) < .3) { vec4 x = textureLod(X, vec2(b.x / .6 + .5, (b.y - 1.3) / .66), 0.); c = mix(c, vec3(.97), x.a * step(1.3, b.y) * step(b.y, 1.96)); }
    c *= 1. - .1 * smoothstep(.3, .9, sin(b.y * 19. + b.x * 7. + sin(b.x * 9.) * 1.6)) * smoothstep(1.6, 1.2, b.y);
  } else if (mt < 6.5) c = vec3(.93, .62, .5);
  else if (mt < 7.5) c = vec3(.17, .235, .31);
  else if (mt < 8.5) c = mix(vec3(.94, .95, .96), vec3(.93, .62, .5), step(.5, p.y) * step(p.y, .55));
  else if (mt < 9.5) { c = mix(vec3(.93, .55, .41), vec3(.98), step(p.y, .045)); gloss = .3; pw = 40.; }
  else {                                        /* bóng: 12 mảng đen theo đỉnh khối 20 mặt */
    vec3 q = normalize(p - B); q.xy = rot(Q) * q.xy; q.yz = rot(.5) * q.yz; q = abs(q); float a = .5257, d = .8507;
    float k = max(dot(q, vec3(a, d, 0.)), max(dot(q, vec3(0., a, d)), dot(q, vec3(d, 0., a))));
    c = mix(vec3(.96), vec3(.15, .18, .23), smoothstep(.915, .93, k)); gloss = .3; pw = 40.;
  }
  /* ánh sáng: đèn chính ấm, đèn phụ xanh trời, viền sáng sau lưng */
  vec3 l = normalize(vec3(-.5, .75, .85)), v = -rd, hv = normalize(l + v);
  float df = dot(n, l), sh = shadow(p + n * .012, l), key = clamp((df + wrap) / (1. + wrap), 0., 1.) * mix(1., sh, .72);
  float ao = clamp(.45 + map(p + n * .1).x * 5.5, 0., 1.), sky = .5 + .5 * n.y, rim = pow(1. - max(dot(n, v), 0.), 3.);
  vec3 lit = vec3(1.12, 1.03, .95) * key * 1.02 + mix(vec3(.3, .25, .23), vec3(.42, .5, .58), sky) * ao * .78;
  if (mt < 1.5) lit += vec3(.22, .055, .03) * (1. - abs(df)) * .55 * ao;      /* ánh đỏ dưới da */
  c = c * c;                                                                   /* sang không gian tuyến tính gần đúng */
  c = c * lit + pow(max(dot(n, hv), 0.), pw) * gloss * sh + rim * vec3(.4, .52, .62) * .34 * ao;
  c = sqrt(clamp(c, 0., 1.));
  float al = clamp(dot(n, v) / .22 + .35, 0., 1.);                             /* mép mềm */
  o = vec4(c * al, al);
}`;

const start = () => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), box = document.createElement('div'), pal = document.createElement('button'), cv = document.createElement('canvas'), bubble = document.createElement('p');
  const gl = cv.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' }); if (!gl) return;
  const P = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return; } gl.attachShader(P, s); }
  gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return; gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['R', 'G', 'H', 'S', 'V', 'E', 'W', 'B', 'Q', 'X']) U[n] = gl.getUniformLocation(P, n);
  // Tên và số áo
  const ink = document.createElement('canvas'); ink.width = ink.height = 256; const g = ink.getContext('2d');
  const print = () => {
    g.clearRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 52px Archivo,"Segoe UI",sans-serif'; g.fillText('HUY', 128, 78); g.font = '900 150px Archivo,"Segoe UI",sans-serif'; g.fillText('10', 128, 208);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); print(); if (document.fonts) document.fonts.load('900 150px Archivo').then(print).catch(() => {});

  box.className = 'pal-wrap'; pal.type = 'button'; pal.className = 'pal'; bubble.className = 'pal-say'; bubble.setAttribute('role', 'status'); bubble.hidden = true;
  pal.setAttribute('aria-label', 'Huy'); pal.append(cv); box.append(bubble, pal);

  const SAY = {
    vi: ['Chào bạn, mình là Huy!', 'Bạn cứ xem thoải mái nhé.', 'Bật nhạc lên cho vui không?', 'Thử phá kỷ lục đua xe xem!', 'Cần mô phỏng hay làm web, nhắn mình nhé.'],
    en: ['Hi, I am Huy!', 'Make yourself at home.', 'How about some music?', 'Try to beat the racing record!', 'Need a simulation or a website? Message me.']
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), ease = t => t * t * (3 - 2 * t);
  // Lò xo tắt dần tới hạn: tăng tốc và giảm tốc mềm như cơ thể người
  const spring = v => ({ v, s: 0, to(target, w, dt) { const f = Math.exp(-w * dt), d = this.v - target, j = (this.s + w * d) * dt; this.s = (this.s - w * j) * f; this.v = target + (d + j) * f; return this.v; } });
  const ey = spring(-.25), ep = spring(.05), hy = spring(-.2), hp = spring(.03), hr = spring(0), vy = spring(-.08), smile = spring(.36), brow = spring(0), lean = spring(0), arm = spring(0);
  let ax = -.3, ay = .06, seen = -1e4, wander = 0, blinkAt = 1500, blinkT = -1, stance = 0, stanceAt = 0, hello = -1e4, turn = 0, hush = 0, last = 0, clock = 0, raf = 0, prev = 0, slow = 0, fine = 1, gap = 24, hold = 0, away = false;

  const aim = e => {
    const b = cv.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height * .24), nx = clamp(Math.atan2(dx, 420), -1.05, 1.05), ny = clamp(-Math.atan2(dy, 520), -.6, .55);
    if (Math.abs(nx - ax) > .55 && blinkT < 0 && clock - blinkAt > -1200) blinkT = 0;   // người ta hay chớp mắt khi đảo mắt xa
    ax = nx; ay = ny; seen = clock; if (calm.matches) frame(performance.now(), true);
  };
  addEventListener('pointermove', aim, { passive: true }); addEventListener('pointerdown', aim, { passive: true });
  if (LITE) addEventListener('scroll', () => { hold = performance.now() + 140; }, { passive: true });
  pal.onclick = () => {
    const say = SAY[document.documentElement.lang] || SAY.vi; bubble.textContent = say[turn++ % say.length]; bubble.hidden = false; hello = clock;
    clearTimeout(hush); hush = setTimeout(() => { bubble.hidden = true; }, 3800);
  };

  function frame(now, once) {
    raf = 0;
    if (once !== true) { raf = requestAnimationFrame(frame);
      // Máy yếu: khung hình thưa liên tục thì giảm độ nét, rồi giảm nhịp vẽ
      const lag = now - prev; prev = now; if (lag < 400) slow = slow * .96 + lag * .04;
      if (slow > 42 && fine > .5) { fine -= .25; gap += 13; slow = 20; }
      // Đang cuộn trên điện thoại thì Huy đứng yên, dành sức cho trang
      // Trên điện thoại, lúc chỉ đứng thở thì vẽ thưa hơn để đỡ nóng máy
      const rest = LITE && blinkT < 0 && Math.abs(hy.s) + Math.abs(hp.s) + Math.abs(arm.s) < .02 && clock - hello > 3800 && !document.querySelector('.tune.on');
      if (now - last < (rest ? 62 : gap) || document.hidden || now < hold || away) return;
    }
    const dt = clamp((now - last) / 1000, .001, .1); last = now; clock += dt * 1000;
    const r = cv.getBoundingClientRect(); if (!r.width || r.bottom < 0) return;
    const k = fine * Math.min(2, Math.max(1.5, devicePixelRatio || 1)) * (LITE ? .92 : 1) * r.width / cv.clientWidth, w = Math.min(900, Math.round(cv.clientWidth * k)), h = Math.round(w * cv.clientHeight / cv.clientWidth);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    // Chuột đứng yên lâu thì tự nhìn quanh, thỉnh thoảng nhìn thẳng người xem
    if (clock - seen > 5000 && clock > wander) { wander = clock + rnd(1600, 4200); if (Math.random() < .45) { ax = rnd(-.12, .05); ay = 0; } else { ax = rnd(-.8, .35); ay = rnd(-.22, .28); } }
    const hi = clock - hello, wave = hi < 3200 ? ease(clamp(hi / 420, 0, 1)) * ease(clamp((3200 - hi) / 500, 0, 1)) : 0;
    const gx = wave > .1 ? -.08 : ax, gy = wave > .1 ? .02 : ay, music = document.querySelector('.tune.on') ? Math.sin(clock / 1000 * 6.4) : 0;
    hy.to(gx * .74, 7.5, dt); hp.to(gy * .72 + music * .07, 7.5, dt); vy.to(gx * .24, 3.6, dt);
    ey.to(clamp(gx - hy.v, -.52, .52), 34, dt); ep.to(clamp(gy - hp.v, -.34, .3), 34, dt);
    if (clock > stanceAt) { stanceAt = clock + rnd(4500, 9000); stance = rnd(-.045, .045); }
    lean.to(stance + music * .012, 1.6, dt); hr.to(-hy.v * .07 - lean.v * .9 + wave * .07, 4, dt);
    smile.to(wave > .1 ? 1 : .36, 7, dt); brow.to(wave > .1 ? .022 : Math.max(0, gy) * .035, 8, dt); arm.to(wave > .02 ? 1 : 0, 8.5, dt);
    // Chớp mắt: nhắm nhanh, mở chậm hơn, đôi khi chớp hai lần
    if (blinkT < 0 && clock > blinkAt) blinkT = 0;
    let open = 1; if (blinkT >= 0) { blinkT += dt * 1000; open = blinkT < 75 ? 1 - blinkT / 75 : blinkT < 110 ? 0 : clamp((blinkT - 110) / 150, 0, 1); if (blinkT > 260) { blinkT = -1; blinkAt = clock + (Math.random() < .16 ? 140 : rnd(2200, 5600)); } }
    const breath = Math.sin(clock / 1000 * 1.55) * .013 + .004, a = arm.v, sw = Math.sin(hi / 1000 * 11) * a;
    const mix = (p, q) => p.map((v, i) => v + (q[i] - v) * a);
    const E = mix([.57, 1.52, -.03], [.76, 1.68, .16]), W = mix([.56, 1.16, .1], [.86 + sw * .11, 2.08, .3]);
    const hop = hi < 2400 ? Math.abs(Math.sin(hi / 2400 * Math.PI * 3)) * .55 * (1 - hi / 2400) : 0;
    gl.uniform2f(U.R, w, h); gl.uniform2f(U.G, ey.v, ep.v); gl.uniform4f(U.H, hy.v, hp.v, hr.v, open * (1 - smile.v * .16)); gl.uniform4f(U.S, smile.v, brow.v, breath, lean.v);
    gl.uniform1f(U.V, vy.v); gl.uniform3fv(U.E, E); gl.uniform3fv(U.W, W); gl.uniform3f(U.B, .6, .19 + hop, .28); gl.uniform1f(U.Q, hop * 4 + .3);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); box.remove(); });

  // Đứng trên nút nhạc; nếu trang tắt nhạc thì đứng thẳng ở góc
  const home = document.querySelector('.tune');
  if (home) home.prepend(box); else { box.classList.add('alone'); document.body.append(box); }
  // Màn hình nhỏ: ở đầu trang Huy che mất nút bấm, nên chờ người xem cuộn qua mới bước ra
  const top = document.querySelector('.hero'), small = matchMedia('(max-width: 820px)');
  if (top && window.IntersectionObserver) {
    let over = false; const place = () => { away = over && small.matches; box.classList.toggle('away', away); };
    new IntersectionObserver(es => { over = es[es.length - 1].intersectionRatio > .3; place(); }, { threshold: [0, .3, .6] }).observe(top); small.addEventListener('change', place);
  }
  if (calm.matches) frame(performance.now(), true); else raf = requestAnimationFrame(frame);
};
if ((window.CONTENT || {}).mascot !== false) start();
}
