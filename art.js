/* Hình dự án chuyển động. Mỗi hình là một mô phỏng nhỏ, phản ứng theo chuột,
   chỉ chạy khi đang nằm trong màn hình. Tọa độ thiết kế: 800 x 800. */
{
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
const curve = (t, a, b) => { const u = 1 - t; return [190 * u * u * u + 1200 * u * u * t + 1200 * u * t * t + 610 * t * t * t, (u * u * u + 3 * u * u * t) * a + (3 * u * t * t + t * t * t) * b]; };

const KIND = {
  // Sóng mang: con trỏ tạo một xung mới chồng lên sóng có sẵn
  wave() {
    return (g, t, m, C) => {
      for (let k = 0; k < 19; k++) {
        const y0 = 80 + k * 36;
        g.beginPath();
        for (let x = -200; x <= 1000; x += 9) {
          const e = Math.exp(-(((x - 400) / 210) ** 2)) * (30 + 70 * Math.abs(Math.sin(k * .55 + t * .35)));
          const p = m.on * 95 * Math.exp(-(((x - m.x) / 95) ** 2) - ((y0 - m.y) / 120) ** 2);
          const y = y0 - e * Math.sin(x / 24 + k * .62 - t * 2.1) - p * Math.cos((x - m.x) / 17 - t * 6);
          g.lineTo(x, y);
        }
        g.strokeStyle = k === 9 ? C.b : C.a; g.lineWidth = k === 9 ? 9 : 3.4; g.stroke();
      }
    };
  },
  // Chòm sao 16-QAM: kéo chuột sang phải thì nhiễu tăng, điểm vượt ranh giới quyết định đổi màu cam
  constellation() {
    const P = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 34; k++)
      P.push([i, j, gauss(), gauss(), gauss(), gauss(), Math.random() * 6.283]);
    let sd = 22;
    return (g, t, m, C) => {
      sd += ((m.on > .5 ? 12 + 52 * Math.max(0, Math.min(1, m.x / 800)) : 27 + 9 * Math.sin(t * .6)) - sd) * .06;
      g.strokeStyle = C.b; g.lineWidth = 2.5; g.beginPath();
      g.moveTo(400, -300); g.lineTo(400, 1100); g.moveTo(-300, 400); g.lineTo(1100, 400); g.stroke();
      g.lineWidth = 1; g.globalAlpha = .45; g.beginPath();
      for (const v of [230, 570]) { g.moveTo(v, 40); g.lineTo(v, 760); g.moveTo(40, v); g.lineTo(760, v); }
      g.stroke(); g.globalAlpha = 1;
      for (const [i, j, a, b, c, d, f] of P) {
        const u = Math.cos(t * .7 + f), v = Math.sin(t * .7 + f);
        const dx = sd * (a * u + c * v), dy = sd * (b * u + d * v), x = 145 + i * 170 + dx, y = 145 + j * 170 + dy;
        const bad = dx > 85 && i < 3 || dx < -85 && i || dy > 85 && j < 3 || dy < -85 && j;
        g.fillStyle = bad ? C.c : C.a; g.beginPath(); g.arc(x, y, bad ? 8.5 : 5.5, 0, 6.3); g.fill();
      }
      g.lineWidth = 5; g.beginPath();
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 145 + i * 170, y = 145 + j * 170; g.moveTo(x - 13, y); g.lineTo(x + 13, y); g.moveTo(x, y - 13); g.lineTo(x, y + 13); }
      g.stroke();
    };
  },
  // Đồ thị hai phía: thông điệp chạy qua lại giữa nút bit và nút kiểm tra
  graph() {
    const E = [];
    for (let i = 0; i < 10; i++) for (const c of [i % 5, (i + 1 + (i * 7 % 4)) % 5]) if (!E.some(e => e[0] === i && e[1] === c)) E.push([i, c, (i * .37 + c * .21) % 1]);
    const vy = i => 85 + i * 70, cy = i => 120 + i * 140;
    return (g, t, m, C) => {
      let hot = Math.floor(t / 2.4) % 10;
      if (m.on > .5) hot = Math.max(0, Math.min(9, Math.round((m.y - 85) / 70)));
      const checks = new Set(E.filter(e => e[0] === hot).map(e => e[1]));
      for (const pass of [0, 1]) for (const [i, c, f] of E) {
        const on = i === hot; if (on !== !!pass) continue;
        g.strokeStyle = on ? C.c : C.b; g.lineWidth = on ? 7 : 2.4; g.globalAlpha = on ? 1 : .6;
        g.beginPath(); g.moveTo(190, vy(i)); g.bezierCurveTo(400, vy(i), 400, cy(c), 610, cy(c)); g.stroke(); g.globalAlpha = 1;
        const phase = (t * .42 + f) % 2, s = phase < 1 ? phase : 2 - phase, [x, y] = curve(s, vy(i), cy(c));
        g.fillStyle = on ? C.a : C.b; g.beginPath(); g.arc(x, y, on ? 11 : 6.5, 0, 6.3); g.fill();
      }
      for (let i = 0; i < 10; i++) { g.fillStyle = i === hot ? C.c : C.a; g.beginPath(); g.arc(190, vy(i), i === hot ? 29 : 23, 0, 6.3); g.fill(); }
      for (let i = 0; i < 5; i++) {
        const on = checks.has(i), s = on ? 33 : 27;
        g.fillStyle = on ? C.c : C.d; g.strokeStyle = C.a; g.lineWidth = 5; g.fillRect(611 - s, cy(i) - s, 2 * s, 2 * s); g.strokeRect(611 - s, cy(i) - s, 2 * s, 2 * s);
      }
    };
  }
};

let live = [];
const start = (box, kind) => {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), css = getComputedStyle(box);
  if (!g) return null;
  const C = { a: css.getPropertyValue('--a').trim(), b: css.getPropertyValue('--b').trim(), c: css.getPropertyValue('--c').trim(), d: css.getPropertyValue('--blue').trim() };
  for (const k in C) { g.fillStyle = C[k]; C[k] = g.fillStyle; }
  cv.setAttribute('aria-hidden', 'true'); box.replaceChildren(cv);
  const paint = (KIND[kind] || KIND.wave)(), m = { x: 400, y: 400, on: 0 }, host = box.closest('.project');
  let raf = 0, on = false, inside = false, tx = 400, ty = 400;
  const frame = now => {
    raf = 0; if (!on) return;
    const w = box.clientWidth, h = box.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    // Sóng phủ kín khung, hai hình còn lại nằm trọn trong khung
    const s = (kind === 'constellation' || kind === 'graph' ? Math.min(w, h) : Math.max(w, h)) / 800;
    m.x += (tx - m.x) * .16; m.y += (ty - m.y) * .16; m.on += ((inside ? 1 : 0) - m.on) * .08;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (w - 800 * s) / 2, dpr * (h - 800 * s) / 2);
    g.lineJoin = 'round'; paint(g, now / 1000, m, C);
    raf = requestAnimationFrame(frame);
  };
  const seen = new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; if (on && !raf) raf = requestAnimationFrame(frame); });
  seen.observe(box);
  const move = e => {
    const b = box.getBoundingClientRect(), s = (kind === 'constellation' || kind === 'graph' ? Math.min(b.width, b.height) : Math.max(b.width, b.height)) / 800;
    inside = e.clientX >= b.left && e.clientX <= b.right;
    tx = (e.clientX - b.left - b.width / 2) / s + 400; ty = (e.clientY - b.top - b.height / 2) / s + 400;
  };
  host.addEventListener('pointermove', move); host.addEventListener('pointerleave', () => inside = false);
  return () => { on = false; cancelAnimationFrame(raf); seen.disconnect(); };
};
window.liveArt = () => {
  live.forEach(stop => stop());
  live = [...document.querySelectorAll('.art[data-kind]')].map(b => start(b, b.dataset.kind)).filter(Boolean);
};
}
