/* Nhạc nền và ba trò chơi. Nhạc có sẵn được máy tự soạn bằng Web Audio, không dùng file nhạc của ai. */
{
'use strict';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const load = k => { try { return localStorage.getItem(k); } catch { return null; } };

/* ==================== NHẠC ==================== */
const TXT = {
  vi: { music: 'Nhạc', play: 'Phát', pause: 'Tạm dừng', resume: 'Tiếp tục', prev: 'Bài trước', next: 'Bài sau', vol: 'Âm lượng', less: 'Giảm âm lượng', more: 'Tăng âm lượng',
    track: 'Chọn bài', own: 'Mở nhạc từ máy bạn', built: 'Nhạc của trang', yours: 'Nhạc của bạn', bad: 'Không phát được file này.', priv: 'File chỉ phát trên máy bạn, không gửi đi đâu.' },
  en: { music: 'Music', play: 'Play', pause: 'Pause', resume: 'Resume', prev: 'Previous', next: 'Next', vol: 'Volume', less: 'Volume down', more: 'Volume up',
    track: 'Choose a track', own: 'Open music from your device', built: 'Site music', yours: 'Your music', bad: 'This file cannot be played.', priv: 'Files play on your device only and are never uploaded.' }
};
const hz = m => 440 * 2 ** ((m - 69) / 12);

// Mỗi bài: nhịp độ, vòng hợp âm (nốt MIDI) và hàm step(s, bar, chord, time) chạy mỗi nốt móc kép
const SONGS = [
  { name: { vi: 'Đêm yên', en: 'Quiet night' }, bpm: 74, gain: 3.6, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 65]],
    step(s, bar, c, t, v) {
      if (s === 0) { c.forEach((n, i) => v.tone(n, t + i * .03, 2.9, 'triangle', .07, 900)); v.tone(c[0] - 12, t, 1.6, 'sine', .2, 400); }
      if (s === 10) v.tone(c[0] - 12, t, .8, 'sine', .14, 400);
      if (s === 0 || s === 7) v.kick(t, .35); if (s === 4 || s === 12) v.noise(t, .14, .1, 1800);
      if (s % 2 === 0) v.noise(t, .03, .035, 7000);
      const m = [0, 0, 2, 0, 3, 0, 1, 0, 0, 2, 0, 0, 3, 0, 0, 1][(s + bar * 5) % 16]; if (m && bar % 2) v.tone(c[m] + 12, t, .7, 'sine', .08, 2400);
    } },
  { name: { vi: 'Sóng dài', en: 'Long waves' }, bpm: 60, gain: 4.4, chords: [[50, 57, 62, 66], [47, 54, 62, 69], [43, 50, 59, 66], [45, 52, 61, 64]],
    step(s, bar, c, t, v) {
      if (s === 0) c.forEach((n, i) => v.tone(n, t + i * .15, 5, 'sawtooth', .032, 500 + 160 * (bar % 4), 1.4));
      if ([2, 7, 11].includes(s)) v.tone(c[(s + bar) % 4] + 24, t, 2.2, 'sine', .055, 3000);
    } },
  { name: { vi: 'Trò chơi điện tử', en: 'Arcade' }, bpm: 126, gain: 2.8, chords: [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]],
    step(s, bar, c, t, v) {
      v.tone(c[[0, 1, 2, 3, 2, 1, 2, 1][s % 8]] + 12, t, .11, 'square', .035, 5000);
      if (s % 4 === 0) v.tone(c[0] - 24, t, .2, 'triangle', .22, 1200);
      if (s % 8 === 0) v.kick(t, .4); if (s % 8 === 4) v.noise(t, .09, .1, 2500);
      const m = [3, 0, 2, 0, 0, 1, 0, 2, 3, 0, 0, 2, 1, 0, 0, 0][s]; if (m && bar % 4 > 1) v.tone(c[m] + 24, t, .16, 'square', .03, 6000);
    } },
  { name: { vi: 'Đường đêm', en: 'Night drive' }, bpm: 112, gain: 1.6, chords: [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]],
    step(s, bar, c, t, v) {
      if (s % 2 === 0) v.tone(c[0] - (s % 4 ? 0 : 12), t, .2, 'sawtooth', .1, 520);
      if (s === 0) c.slice(1).forEach(n => v.tone(n, t, 2, 'sawtooth', .028, 1500, .12));
      if (s % 4 === 0) v.kick(t, .5); if (s % 8 === 4) v.noise(t, .18, .14, 1500); if (s % 4 === 2) v.noise(t, .04, .05, 8000);
      const m = [0, 0, 3, 0, 0, 2, 0, 0, 1, 0, 0, 2, 0, 3, 0, 0][s]; if (m && bar % 4 !== 3) v.tone(c[m] + 12, t, .35, 'square', .035, 2600);
    } }
];

class Synth {
  constructor() {
    const x = this.x = new (window.AudioContext || window.webkitAudioContext)();
    this.master = x.createGain(); const cap = x.createDynamicsCompressor(); cap.threshold.value = -9; cap.ratio.value = 12; this.master.connect(x.destination);
    this.mix = cap; cap.connect(this.master);
    const n = x.sampleRate, b = this.buf = x.createBuffer(1, n, n), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const ir = x.createBuffer(2, n * 2, n);
    for (let c = 0; c < 2; c++) { const a = ir.getChannelData(c); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 3; }
    this.room = x.createConvolver(); this.room.buffer = ir;
    const wet = x.createGain(); wet.gain.value = .22; this.room.connect(wet).connect(this.mix);
  }
  env(t, dur, g, attack = .008) {
    const a = this.x.createGain();
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + attack); a.gain.exponentialRampToValueAtTime(.0004, t + Math.max(dur, attack + .02));
    a.connect(this.bus); return a;
  }
  tone(m, t, dur, type, g, cut, attack) {
    const o = this.x.createOscillator(), f = this.x.createBiquadFilter();
    o.type = type; o.frequency.value = hz(m); f.type = 'lowpass'; f.frequency.value = cut;
    o.connect(f).connect(this.env(t, dur, g, attack)); o.start(t); o.stop(t + dur + .1);
  }
  kick(t, g) {
    const o = this.x.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .12);
    o.connect(this.env(t, .28, g, .003)); o.start(t); o.stop(t + .35);
  }
  noise(t, dur, g, cut) {
    const s = this.x.createBufferSource(), f = this.x.createBiquadFilter(); s.buffer = this.buf; f.type = 'highpass'; f.frequency.value = cut;
    s.connect(f).connect(this.env(t, dur, g, .002)); s.start(t, Math.random() * .7); s.stop(t + dur + .05);
  }
  start(song) {
    this.stop();
    this.bus = this.x.createGain(); this.bus.gain.value = song.gain; this.bus.connect(this.mix); this.bus.connect(this.room);
    this.song = song; this.n = 0; this.at = this.x.currentTime + .1;
    this.timer = setInterval(() => this.fill(), 200); this.fill();
  }
  fill() {   // soạn trước 1,6 giây để nhạc không ngắt khi chuyển thẻ khác
    if (this.x.state !== 'running') return;
    const sg = this.song; if (this.at < this.x.currentTime) this.at = this.x.currentTime + .05;
    while (this.at < this.x.currentTime + 1.6) {
      const bar = this.n >> 4; sg.step(this.n & 15, bar, sg.chords[bar % sg.chords.length], this.at, this);
      this.n++; this.at += 15 / sg.bpm;
    }
  }
  stop() { clearInterval(this.timer); if (this.bus) { this.bus.disconnect(); this.bus = null; } }
}

const Tune = {
  lang: 'vi', list: [], at: 0, playing: false, begun: false, vol: .5,
  init(extra) {
    const v = parseFloat(load('vol')); if (v >= 0 && v <= 1) this.vol = v;
    this.list = [...SONGS.map(song => ({ name: song.name, song })), ...(extra || []).filter(m => m && m.file).map(m => ({ name: m.name || m.file, src: m.file }))];
    this.at = Math.min(Math.max(parseInt(load('track'), 10) || 0, 0), this.list.length - 1);
    this.audio = new Audio(); this.audio.preload = 'none';
    this.audio.onended = () => this.skip(1);
    this.audio.onerror = () => { if (!this.audio.getAttribute('src')) return; this.playing = this.begun = false; this.note.textContent = TXT[this.lang].bad; this.paint(); };

    this.open = el('button', { type: 'button', className: 'tune-open' });
    this.open.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 3h11v13h-4v-1h2V7h-7v12H4v-5h5z"/></svg><i></i><i></i><i></i>';
    this.pick = el('select', { id: 'track' });
    this.toggle = el('button', { type: 'button', className: 'tune-main' });
    this.back = el('button', { type: 'button', textContent: '‹' }); this.fwd = el('button', { type: 'button', textContent: '›' });
    this.less = el('button', { type: 'button', textContent: '−' }); this.more = el('button', { type: 'button', textContent: '+' });
    this.range = el('input', { type: 'range', min: 0, max: 100, id: 'vol' }); this.pct = el('output');
    this.file = el('input', { type: 'file', accept: 'audio/*', multiple: true, className: 'sr', id: 'tunefile' });
    this.fileText = el('label', { htmlFor: 'tunefile', className: 'tune-file' });
    this.note = el('p', { className: 'tune-note' }); this.note.setAttribute('role', 'status');
    this.pickText = el('label', { htmlFor: 'track' }); this.volText = el('label', { htmlFor: 'vol' });
    this.panel = el('div', { className: 'tune-panel', id: 'tune-panel', hidden: true },
      this.pickText, this.pick, el('div', { className: 'tune-row' }, this.back, this.toggle, this.fwd),
      el('div', { className: 'tune-vol' }, this.volText, this.pct), el('div', { className: 'tune-row' }, this.less, this.range, this.more),
      this.file, this.fileText, this.note);
    this.open.setAttribute('aria-controls', 'tune-panel');
    this.root = el('div', { className: 'tune' }, this.panel, this.open); document.body.append(this.root);

    this.open.onclick = () => { this.panel.hidden = !this.panel.hidden; this.paint(); };
    this.root.onkeydown = e => { if (e.key === 'Escape' && !this.panel.hidden) { this.panel.hidden = true; this.paint(); this.open.focus(); } };
    this.toggle.onclick = () => this.playing ? this.pause() : this.play();
    this.back.onclick = () => this.skip(-1); this.fwd.onclick = () => this.skip(1);
    this.pick.onchange = () => this.choose(+this.pick.value);
    this.range.oninput = () => this.volume(this.range.value / 100);
    this.less.onclick = () => this.volume(this.vol - .1); this.more.onclick = () => this.volume(this.vol + .1);
    this.file.onchange = () => {
      const files = [...this.file.files]; if (!files.length) return;
      const first = this.list.length;
      this.list.push(...files.map(f => ({ name: f.name.replace(/\.[^.]+$/, ''), src: URL.createObjectURL(f), mine: true })));
      this.file.value = ''; this.fillPick(); this.choose(first);
    };
    this.volume(this.vol);
  },
  volume(v) {
    this.vol = Math.min(1, Math.max(0, Math.round(v * 100) / 100)); save('vol', this.vol);
    this.audio.volume = this.vol; if (this.synth) this.synth.master.gain.setTargetAtTime(this.vol ** 1.3 * .8, this.synth.x.currentTime, .03);
    this.range.value = this.vol * 100; this.pct.textContent = Math.round(this.vol * 100) + '%';
  },
  async play() {
    const s = this.list[this.at]; this.note.textContent = '';
    this.playing = true;
    if (s.song) {
      this.audio.pause();
      if (!this.synth) { this.synth = new Synth(); this.volume(this.vol); }
      await this.synth.x.resume();
      if (!this.playing || this.list[this.at] !== s) return;
      if (!this.begun) this.synth.start(s.song); else this.synth.fill();
    } else {
      if (this.synth) { this.synth.stop(); this.synth.x.suspend(); }
      if (!this.begun) this.audio.src = s.src;
      this.audio.play().catch(() => {});
    }
    this.begun = true; this.paint();
  },
  pause() { this.playing = false; this.audio.pause(); if (this.synth) this.synth.x.suspend(); this.paint(); },
  choose(i) {
    this.at = (i + this.list.length) % this.list.length; this.begun = false;
    if (!this.list[this.at].mine) save('track', this.at);
    if (this.synth) this.synth.stop();
    this.play(); this.paint();
  },
  skip(d) { this.choose(this.at + d); },
  fillPick() {
    const u = TXT[this.lang], group = (label, items) => { const g = el('optgroup', { label }); g.append(...items); return g; };
    const opt = this.list.map((s, i) => el('option', { value: i, textContent: typeof s.name === 'object' ? s.name[this.lang] || s.name.vi : s.name }));
    const mine = opt.filter((o, i) => this.list[i].mine);
    this.pick.replaceChildren(group(u.built, opt.filter((o, i) => !this.list[i].mine)), ...(mine.length ? [group(u.yours, mine)] : []));
    this.pick.value = this.at;
  },
  paint() {
    const u = TXT[this.lang];
    this.toggle.textContent = this.playing ? u.pause : this.begun ? u.resume : u.play;
    this.root.classList.toggle('on', this.playing); this.pick.value = this.at;
    this.open.setAttribute('aria-expanded', !this.panel.hidden);
  },
  speak(lang) {
    this.lang = lang; const u = TXT[lang];
    for (const [e, k] of [[this.open, 'music'], [this.back, 'prev'], [this.fwd, 'next'], [this.less, 'less'], [this.more, 'more']]) { e.setAttribute('aria-label', u[k]); e.title = u[k]; }
    this.pickText.textContent = u.track; this.volText.textContent = u.vol; this.fileText.textContent = u.own; this.note.textContent = u.priv;
    this.fillPick(); this.paint();
  }
};

/* ==================== TRÒ CHƠI ==================== */
const W = 480, H = 520, INK = '#10154a', COL = ['#ff6a3d', '#ffffff', '#5f78ff', '#cdd7ff', '#ffb199', '#2f4bff', '#ffd166'];
const shade = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => v * k | 0)})`; };
// Một khối vuông có cạnh phải và cạnh dưới; vẽ theo thứ tự trên xuống, trái sang phải thì các khối che nhau đúng
function cube(g, x, y, s, col, d = 7) {
  const e = s - 1;
  g.fillStyle = shade(col, .62); g.beginPath(); g.moveTo(x + e, y); g.lineTo(x + e + d, y + d); g.lineTo(x + e + d, y + e + d); g.lineTo(x + e, y + e); g.fill();
  g.fillStyle = shade(col, .42); g.beginPath(); g.moveTo(x, y + e); g.lineTo(x + d, y + e + d); g.lineTo(x + e + d, y + e + d); g.lineTo(x + e, y + e); g.fill();
  g.fillStyle = col; g.fillRect(x, y, e, e);
}
const board = (g, x, y, c, r, s) => {
  g.fillStyle = INK; g.fillRect(x, y, c * s, r * s); g.fillStyle = 'rgba(255,255,255,.07)';
  for (let i = 0; i <= c; i++) g.fillRect(x + i * s - .5, y, 1, r * s); for (let j = 0; j <= r; j++) g.fillRect(x, y + j * s - .5, c * s, 1);
};
const rand = n => Math.random() * n | 0;

class Snake {
  constructor() { this.c = 17; this.r = 19; this.body = [[8, 9], [7, 9], [6, 9], [5, 9]]; this.dir = [1, 0]; this.next = []; this.score = 0; this.t = 0; this.feed(); }
  feed() { do this.food = [rand(this.c), rand(this.r)]; while (this.body.some(b => b[0] === this.food[0] && b[1] === this.food[1])); }
  press(k, down) {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; if (!d || !down) return;
    const last = this.next[this.next.length - 1] || this.dir;
    if (this.next.length < 3 && (d[0] ? !last[0] : !last[1])) this.next.push(d);
  }
  update(dt) {
    this.t += dt; const gap = Math.max(.07, .15 - this.score * .0002);
    while (this.t > gap && !this.over) {
      this.t -= gap; if (this.next.length) this.dir = this.next.shift();
      const [x, y] = this.body[0], h = [x + this.dir[0], y + this.dir[1]], eat = h[0] === this.food[0] && h[1] === this.food[1];
      const tail = eat ? null : this.body.pop();
      if (h[0] < 0 || h[1] < 0 || h[0] >= this.c || h[1] >= this.r || this.body.some(b => b[0] === h[0] && b[1] === h[1])) { if (tail) this.body.push(tail); this.over = true; return; }
      this.body.unshift(h);
      if (eat) { this.score += 10; if (this.body.length === this.c * this.r) this.over = true; else this.feed(); }
    }
  }
  draw(g) {
    const s = 26, ox = 16, oy = 10; board(g, ox, oy, this.c, this.r, s);
    const all = [...this.body.map((b, i) => [...b, i ? (i % 2 ? '#cdd7ff' : '#ffffff') : '#5f78ff', i]), [...this.food, '#ff6a3d', -1]].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    for (const [x, y, col, i] of all) {
      cube(g, ox + x * s, oy + y * s, s, col);
      if (i === 0) { g.fillStyle = '#0a0d2c'; const [dx, dy] = this.dir, cx = ox + x * s + 12, cy = oy + y * s + 12; for (const k of [-5, 5]) g.fillRect(cx + dx * 5 + dy * k - 2, cy + dy * 5 + dx * k - 2, 5, 5); }
    }
  }
}

const PIECES = [[[0, 1], [1, 1], [2, 1], [3, 1], 4], [[0, 0], [1, 0], [0, 1], [1, 1], 2], [[1, 0], [0, 1], [1, 1], [2, 1], 3], [[1, 0], [2, 0], [0, 1], [1, 1], 3], [[0, 0], [1, 0], [1, 1], [2, 1], 3], [[0, 0], [0, 1], [1, 1], [2, 1], 3], [[2, 0], [0, 1], [1, 1], [2, 1], 3]];
class Blocks {
  constructor() { this.c = 10; this.r = 19; this.grid = Array.from({ length: this.r }, () => Array(10).fill(-1)); this.bag = []; this.score = this.lines = 0; this.t = 0; this.after = this.take(); this.spawn(); }
  take() { if (!this.bag.length) { this.bag = [0, 1, 2, 3, 4, 5, 6]; for (let i = 6; i; i--) { const j = rand(i + 1); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } } return this.bag.pop(); }
  spawn() { this.id = this.after; this.after = this.take(); const p = PIECES[this.id]; this.n = p[4]; this.cells = p.slice(0, 4); this.x = (10 - this.n) >> 1; this.y = this.id === 0 ? -1 : 0; if (!this.fits(this.cells, this.x, this.y)) this.over = true; }
  fits(cells, x, y) { return cells.every(([a, b]) => a + x >= 0 && a + x < 10 && b + y < this.r && (b + y < 0 || this.grid[b + y][a + x] < 0)); }
  move(dx, dy) { if (!this.fits(this.cells, this.x + dx, this.y + dy)) return false; this.x += dx; this.y += dy; return true; }
  turn() { const q = this.cells.map(([a, b]) => [this.n - 1 - b, a]); for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]]) if (this.fits(q, this.x + dx, this.y + dy)) { this.cells = q; this.x += dx; this.y += dy; return; } }
  lock() {
    for (const [a, b] of this.cells) { if (b + this.y < 0) { this.over = true; return; } this.grid[b + this.y][a + this.x] = this.id; }
    const keep = this.grid.filter(r => r.some(v => v < 0)), n = this.r - keep.length;
    this.score += [0, 100, 300, 500, 800][n] * (1 + (this.lines / 10 | 0)); this.lines += n;
    while (keep.length < this.r) keep.unshift(Array(10).fill(-1));
    this.grid = keep; this.t = 0; this.spawn();
  }
  press(k, down) {
    if (!down || this.over) return;
    if (k === 'ArrowLeft') this.move(-1, 0); else if (k === 'ArrowRight') this.move(1, 0); else if (k === 'ArrowUp') this.turn();
    else if (k === 'ArrowDown') { if (this.move(0, 1)) { this.score++; this.t = 0; } }
    else if (k === ' ') { while (this.move(0, 1)) this.score += 2; this.lock(); }
  }
  update(dt) { this.t += dt; const gap = Math.max(.08, .75 * .84 ** (this.lines / 10 | 0)); if (this.t > gap) { this.t = 0; if (!this.move(0, 1)) this.lock(); } }
  draw(g, u) {
    const s = 26, ox = 60, oy = 10; board(g, ox, oy, 10, this.r, s);
    let d = 0; while (this.fits(this.cells, this.x, this.y + d + 1)) d++;
    g.strokeStyle = COL[this.id]; g.globalAlpha = .55; g.lineWidth = 2; for (const [a, b] of this.cells) if (b + this.y + d >= 0) g.strokeRect(ox + (a + this.x) * s + 3, oy + (b + this.y + d) * s + 3, s - 7, s - 7); g.globalAlpha = 1;
    const live = new Map(this.cells.map(([a, b]) => [(b + this.y) * 10 + a + this.x, this.id]));
    for (let y = 0; y < this.r; y++) for (let x = 0; x < 10; x++) { const v = this.over ? this.grid[y][x] : live.has(y * 10 + x) ? this.id : this.grid[y][x]; if (v >= 0) cube(g, ox + x * s, oy + y * s, s, COL[v]); }
    g.fillStyle = '#fff'; g.font = '600 15px Archivo,"Segoe UI",sans-serif'; g.textAlign = 'left'; g.fillText(u.after, 350, 30);
    for (const [a, b] of PIECES[this.after].slice(0, 4)) cube(g, 350 + a * 22, 46 + b * 22, 22, COL[this.after], 6);
    g.fillStyle = '#fff'; g.fillText(`${u.lines}: ${this.lines}`, 350, 130); g.fillText(`${u.level}: ${1 + (this.lines / 10 | 0)}`, 350, 154);
  }
}

// Đường nhìn phối cảnh: z là khoảng cách, xe người chơi đứng ở z = 1
const SKY = 170, roadY = z => SKY + 280 / z;
class Race {
  constructor() { this.x = 0; this.v = 3; this.dist = 0; this.cars = []; this.gap = 4; this.keys = {}; this.score = 0; this.bend = 0; this.lean = 0; }
  press(k, down) { this.keys[k] = down; }
  mid(z) { return W / 2 + this.bend * 150 * (1 - 1 / Math.max(z, 1)) ** 2; }
  update(dt) {
    const k = this.keys, top = Math.min(9, 4.5 + this.dist * .01), want = k.ArrowUp ? top * 1.3 : k.ArrowDown ? top * .5 : top;
    this.v += (want - this.v) * Math.min(1, dt * 1.8); this.dist += this.v * dt; this.score = this.dist * 10 | 0;
    this.bend = Math.sin(this.dist / 23) * Math.min(1, this.dist / 30);
    const st = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0); this.lean += (st - this.lean) * Math.min(1, dt * 10);
    this.x = Math.max(-.86, Math.min(.86, this.x + (this.lean * 1.9 - this.bend * this.v * .035) * dt));
    this.gap -= this.v * dt;
    if (this.gap < 0) {   // luôn chừa ít nhất một làn trống
      const free = rand(3), two = Math.random() < Math.min(.5, this.dist / 400), lanes = [0, 1, 2].filter(l => l !== free); if (!two) lanes.splice(rand(2), 1);
      for (const l of lanes) this.cars.push({ x: (l - 1) * .62, z: 13, col: COL[[1, 2, 3, 4, 6][rand(5)]] });
      this.gap = Math.max(3.6, 6 - this.dist * .006) * (1 + Math.random() * .4);
    }
    for (const c of this.cars) { c.z -= this.v * .72 * dt; if (Math.abs(c.z - 1) < .13 && Math.abs(c.x - this.x) < .36) this.over = true; }
    this.cars = this.cars.filter(c => c.z > .6);
  }
  car(g, x, z, col, lean = 0) {
    const k = 1 / z, w = 92 * k, h = 40 * k, cx = this.mid(z) + x * 190 * k, y = roadY(z), up = 24 * k, side = (W / 2 - cx) * .16 * k;
    const quad = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); };
    const l = cx - w / 2, r = cx + w / 2, t = y - h, sk = lean * 6;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(l - 3 * k, y - 3 * k, w + 10 * k, 8 * k);
    quad(shade(col, .78), [l, t], [r, t], [r - w * .08 + side, t - up * .7], [l + w * .08 + side, t - up * .7]);
    quad(shade(col, .5), [l + w * .18 + side * .5, t - up * .35], [r - w * .18 + side * .5, t - up * .35], [r - w * .26 + side + sk, t - up * 1.5], [l + w * .26 + side + sk, t - up * 1.5]);
    quad('#0a0d2c', [l + w * .24 + side * .5, t - up * .45], [r - w * .24 + side * .5, t - up * .45], [r - w * .3 + side + sk, t - up * 1.3], [l + w * .3 + side + sk, t - up * 1.3]);
    g.fillStyle = col; g.fillRect(l, t, w, h * .72); g.fillStyle = '#0a0d2c'; g.fillRect(l + w * .06, y - h * .3, w * .2, h * .3); g.fillRect(r - w * .26, y - h * .3, w * .2, h * .3); g.fillRect(l + w * .3, t + h * .4, w * .4, h * .2);
    g.fillStyle = '#ff2f1f'; g.fillRect(l + w * .05, t + h * .14, w * .17, h * .18); g.fillRect(r - w * .22, t + h * .14, w * .17, h * .18);
  }
  draw(g) {
    g.fillStyle = '#0b2bff'; g.fillRect(0, 0, W, SKY); g.fillStyle = '#ff6a3d'; g.fillRect(W / 2 - 50 - this.bend * 60, SKY - 78, 100, 78);
    for (let i = 0; i < 16; i++) { const h = 18 + (i * 37 % 46), x = ((i * 40 - this.bend * 90) % 640 + 640) % 640 - 80; g.fillStyle = i % 2 ? '#0719a0' : '#0a0d2c'; g.fillRect(x, SKY - h, 42, h); }
    for (let y = SKY; y < H; y += 3) {
      const z = 280 / (y + 1.5 - SKY), on = Math.floor((z + this.dist) / .6) & 1, w = 190 / z, m = this.mid(z);
      g.fillStyle = on ? '#cdd7ff' : '#b4c2ff'; g.fillRect(0, y, W, 4);
      g.fillStyle = on ? '#ff6a3d' : '#fff'; g.fillRect(m - w * 1.1, y, w * 2.2, 4); g.fillStyle = on ? '#1a2060' : '#161b54'; g.fillRect(m - w, y, w * 2, 4);
      if (on) { g.fillStyle = '#fff'; for (const l of [-.31, .31]) g.fillRect(m + l * w - w * .012, y, Math.max(1, w * .024), 4); }
    }
    const all = [...this.cars.map(c => [c.z, c]), [1, null]].sort((a, b) => b[0] - a[0]);
    for (const [z, c] of all) c ? this.car(g, c.x, z, c.col) : this.car(g, this.x, 1, '#ff6a3d', this.lean);
    g.fillStyle = '#fff'; g.font = '700 18px Archivo,"Segoe UI",sans-serif'; g.textAlign = 'right'; g.fillText(`${this.v * 28 | 0} km/h`, W - 16, 30);
  }
}

const L = 'ArrowLeft', R = 'ArrowRight', U = 'ArrowUp', D = 'ArrowDown';
// Đọc theo vị trí phím (code) để WASD vẫn đúng khi đang bật bộ gõ tiếng Việt
const KEYS = { KeyA: L, KeyD: R, KeyW: U, KeyS: D, ArrowLeft: L, ArrowRight: R, ArrowUp: U, ArrowDown: D, Space: ' ' };
const keyOf = e => KEYS[e.code] || e.key;
const GAMES = { snake: { make: Snake, pad: [[L, '←'], [U, '↑'], [D, '↓'], [R, '→']] }, blocks: { make: Blocks, pad: [[L, '←'], [U, '↻'], [D, '↓'], [R, '→'], [' ', '⤓']] }, race: { make: Race, pad: [[L, '←'], [U, '▲'], [D, '▼'], [R, '→']] } };
const SAY = {
  vi: { title: 'Giải trí một chút', intro: 'Nghỉ tay với ba trò chơi, vẽ bằng khối như phần còn lại của trang.', snake: 'Rắn săn mồi', blocks: 'Xếp hình', race: 'Đua xe',
    who: 'Tên người chơi', guest: 'Khách', table: 'Bảng thành tích', day: 'Ngày', none: 'Chưa có ai. Hãy là người đầu tiên!', local: 'Bảng lưu trên thiết bị này.',
    shared: 'Bảng chung của mọi người xem trang. Tên và điểm sẽ hiện công khai.', loading: 'Đang tải bảng chung…', off: 'Chưa kết nối được bảng chung. Đây là bảng trên thiết bị này.',
    send: 'Đưa lên bảng chung', need: 'Điền tên để đưa điểm lên bảng chung.', sending: 'Đang gửi điểm…', sent: 'Điểm của bạn đã lên bảng chung!', unsent: 'Chưa gửi được điểm. Hãy thử lại.', low: 'Chưa vượt được bảng chung. Thử lại nhé!',
    score: 'Điểm', best: 'Kỷ lục', start: 'Bắt đầu', pause: 'Tạm dừng', resume: 'Chơi tiếp', again: 'Chơi lại', over: 'Kết thúc', after: 'Tiếp theo', lines: 'Hàng', level: 'Cấp', paused: 'Đang tạm dừng',
    how: { snake: 'Dùng phím mũi tên hoặc WASD để đổi hướng. Ăn khối cam để dài ra, đừng chạm tường hay thân mình.', blocks: 'Dùng phím mũi tên hoặc WASD: trái, phải để dời, lên để xoay, xuống để rơi nhanh. Phím cách để thả hẳn.', race: 'Dùng phím mũi tên hoặc WASD: trái, phải để lái, lên để tăng tốc, xuống để phanh. Tránh các xe phía trước.' },
    keys: 'Phím P để tạm dừng.', pad: { [L]: 'Trái', [R]: 'Phải', [U]: 'Lên', [D]: 'Xuống', ' ': 'Thả' } },
  en: { title: 'Take a break', intro: 'Three small games, drawn in blocks like the rest of the site.', snake: 'Snake', blocks: 'Falling blocks', race: 'Racing',
    who: 'Player name', guest: 'Guest', table: 'High scores', day: 'Date', none: 'Nobody yet. Be the first!', local: 'Scores are kept on this device.',
    shared: 'Shared by everyone who visits. Your name and score will be public.', loading: 'Loading shared scores…', off: 'Shared scores are unavailable. These are from this device.',
    send: 'Add to shared scores', need: 'Enter a name to add your score to the shared table.', sending: 'Sending your score…', sent: 'Your score is on the shared table!', unsent: 'Your score was not sent. Try again.', low: 'Not enough for the shared table yet. Try again!',
    score: 'Score', best: 'Best', start: 'Start', pause: 'Pause', resume: 'Resume', again: 'Play again', over: 'Game over', after: 'Next', lines: 'Lines', level: 'Level', paused: 'Paused',
    how: { snake: 'Use the arrow keys or WASD to turn. Eat the orange block to grow, and avoid the walls and yourself.', blocks: 'Use the arrow keys or WASD: left and right move, up rotates, down drops faster. Space drops all the way.', race: 'Use the arrow keys or WASD: left and right steer, up speeds up, down brakes. Avoid the cars ahead.' },
    keys: 'Press P to pause.', pad: { [L]: 'Left', [R]: 'Right', [U]: 'Up', [D]: 'Down', ' ': 'Drop' } }
};

/* Bảng chung trên Firebase. Luật ở firebase-rules.json chỉ cho thêm điểm hợp lệ, không cho sửa hay xóa. */
const TOP = 10;
const Shared = {
  base: (/^https:\/\/[\w.-]+\.(firebaseio\.com|firebasedatabase\.app)\/?$/.test((window.CONTENT || {}).scoresUrl || '') ? CONTENT.scoresUrl.replace(/\/$/, '') : ''),
  rows: {}, state: {},
  async ask(url, opt = {}) {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 12000);
    try { const r = await fetch(url, { ...opt, signal: stop.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(timer); }
  },
  async load(id) {
    this.state[id] = this.rows[id] ? 'ok' : 'wait';
    try {
      const all = await this.ask(`${this.base}/scores/${id}.json?orderBy=%22s%22&limitToLast=50`), seen = new Set();
      // mỗi tên một dòng, lấy điểm cao nhất
      this.rows[id] = Object.values(all || {}).filter(r => r && r.s > 0).map(r => ({ n: String(r.n).slice(0, 20), s: +r.s, d: +r.d || 0 })).sort((a, b) => b.s - a.s || a.d - b.d)
        .filter(r => { const k = r.n.toLowerCase(); return !seen.has(k) && seen.add(k); }).slice(0, TOP);
      this.state[id] = 'ok';
    } catch { this.state[id] = 'off'; }
  },
  worth(id, name, s) {   // chỉ gửi khi điểm thật sự làm đổi bảng
    const a = this.rows[id]; if (!a) return true;
    const mine = a.find(r => r.n.toLowerCase() === name.toLowerCase());
    return mine ? s > mine.s : a.length < TOP || s > a[a.length - 1].s;
  },
  post(id, n, s) { return this.ask(`${this.base}/scores/${id}.json`, { method: 'POST', body: JSON.stringify({ n, s, d: { '.sv': 'timestamp' } }) }); }
};

const Play = {
  id: 'snake', state: 'ready', lang: 'vi',
  build() {
    this.cv = el('canvas', { tabIndex: 0 }); this.g = this.cv.getContext('2d');
    this.go = el('button', { type: 'button' }); this.redo = el('button', { type: 'button' });
    this.tabs = Object.fromEntries(Object.keys(GAMES).map(id => { const b = el('button', { type: 'button' }); b.onclick = () => { this.near = true; this.pick(id); }; return [id, b]; }));
    this.h = el('h2'); this.intro = el('p', { className: 'hint' }); this.how = el('p', { className: 'how' }); this.sc = el('p', { className: 'score' }); this.pad = el('div', { className: 'pad' });
    this.said = el('p', { className: 'sr' }); this.said.setAttribute('role', 'status');
    this.who = el('input', { type: 'text', id: 'player', maxLength: 20, autocomplete: 'nickname', value: load('player') || '' }); this.whoText = el('label', { htmlFor: 'player' });
    this.who.oninput = () => { save('player', this.who.value.trim()); if (this.state === 'over' && this.mark && this.unnamed) { this.mark.n = this.who.value.trim(); this.store(); this.table(); } };
    this.who.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); this.owed ? this.submit() : this.run(); } };
    this.tbody = el('tbody'); this.th = ['', '', '', ''].map(() => el('th', { scope: 'col' })); this.cap = el('caption'); this.none = el('p'); this.local = el('p', { className: 'local' }); this.news = el('p', { className: 'news' }); this.news.setAttribute('role', 'status');
    this.sendBtn = el('button', { type: 'button', className: 'send', hidden: true }); this.sendBtn.onclick = () => this.submit();
    this.rank = el('div', { className: 'rank' }, el('table', {}, this.cap, el('thead', {}, el('tr', {}, ...this.th)), this.tbody), this.none, this.news, this.sendBtn, this.local);
    this.box = el('div', { className: 'arcade' }, el('div', { className: 'screen' }, this.cv, this.pad),
      el('div', { className: 'side' }, el('div', { className: 'acts tabs' }, ...Object.values(this.tabs)), el('div', { className: 'who' }, this.whoText, this.who), this.sc, this.how, el('div', { className: 'acts' }, this.go, this.redo), this.said), this.rank);
    this.go.onclick = () => { this.state === 'run' ? this.pause() : this.run(); };
    this.redo.onclick = () => { this.keep(); this.fresh(); this.run(); };
    this.cv.onclick = () => { if (this.state !== 'run') this.run(); };
    this.cv.onkeydown = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = keyOf(e);
      if (e.code === 'KeyP' || k === 'p' || k === 'P') { if (e.repeat) return; this.state === 'run' ? this.pause() : this.run(); return; }
      if (this.state !== 'run') { if ((k === ' ' || k === 'Enter') && !e.repeat) { e.preventDefault(); this.run(); } return; }
      if ([L, R, U, D, ' '].includes(k)) { e.preventDefault(); if (e.repeat && (k === ' ' || k === U)) return; this.game.press(k, true); }
    };
    this.cv.onkeyup = e => this.game.press(keyOf(e), false);
    this.cv.onblur = () => this.pause();
    // vuốt trên màn hình cảm ứng
    let from = null;
    this.cv.onpointerdown = e => { if (e.pointerType !== 'mouse' && this.state === 'run') from = [e.clientX, e.clientY]; };
    this.cv.onpointermove = e => {
      if (!from || this.state !== 'run' || this.id === 'race') return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
      this.game.press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? R : L) : dy > 0 ? D : U, true); from = [e.clientX, e.clientY];
    };
    this.cv.onpointerup = this.cv.onpointercancel = () => { from = null; };
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause(); });
    if (window.IntersectionObserver) new IntersectionObserver(es => { if (!es[es.length - 1].isIntersecting) this.pause(); }, { threshold: .15 }).observe(this.cv);
    if (window.ResizeObserver) new ResizeObserver(() => this.draw()).observe(this.cv);
    this.fresh();
    // chỉ tải bảng chung khi người xem tới gần khu trò chơi
    if (Shared.base && window.IntersectionObserver) new IntersectionObserver((es, ob) => { if (es.some(e => e.isIntersecting)) { ob.disconnect(); this.near = true; this.refresh(); } }, { rootMargin: '600px' }).observe(this.box);
  },
  mount(sec, lang) {
    if (!this.box) this.build();
    this.lang = lang; const u = SAY[lang]; sec.replaceChildren(this.h, this.intro, this.box);
    this.h.textContent = u.title; this.intro.textContent = u.intro; for (const id in this.tabs) this.tabs[id].textContent = u[id];
    this.paint();
  },
  fresh() { this.mark = null; this.owed = null; this.word = ''; this.game = new GAMES[this.id].make(); this.state = 'ready'; this.paint(); },
  pick(id) { this.pause(); if (this.state === 'pause') this.keep(); this.id = id; this.rows = null; this.mark = null; this.fresh(); this.refresh(); },
  run() {
    if (this.state === 'over') this.fresh();
    if (this.state === 'run') return;
    this.state = 'run'; this.game.keys && (this.game.keys = {}); this.cv.focus({ preventScroll: true }); this.last = performance.now(); this.paint();
    const tick = now => {
      if (this.state !== 'run') return;
      this.game.update(Math.min(.05, Math.max(0, (now - this.last) / 1000))); this.last = now;
      if (this.game.over) { this.state = 'over'; this.keep(); if (Shared.base && this.game.score) { this.owed = { id: this.id, s: this.game.score }; this.submit(true); } this.paint(); return; }
      this.draw(); this.tally(); requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },
  pause() { if (this.state === 'run') { this.state = 'pause'; this.paint(); } },
  async refresh() { if (!Shared.base || !this.near) return; const id = this.id; const p = Shared.load(id); this.table(); await p; if (id === this.id) this.table(); },
  async submit(auto) {
    const o = this.owed, n = this.who.value.trim(); if (!o || o.busy) return;
    if (!n) { this.word = 'need'; this.table(); if (!auto) this.who.focus(); return; }
    o.busy = true; this.word = 'sending'; this.table();
    const say = w => { if (this.owed === o) { this.word = w; if (w !== 'unsent') this.owed = null; } };
    await Shared.load(o.id);
    if (!Shared.worth(o.id, n, o.s)) say('low');
    else try { await Shared.post(o.id, n, o.s); await Shared.load(o.id); this.star = { id: o.id, n: n.toLowerCase(), s: o.s }; say('sent'); } catch { say('unsent'); }
    o.busy = false; this.table();
  },
  // Bảng thành tích: 8 lượt cao điểm nhất của từng trò, lưu trên máy người chơi
  scores() {
    if (this.rows) return this.rows;
    let a = []; try { a = JSON.parse(load('scores-' + this.id)) || []; } catch {}
    a = (Array.isArray(a) ? a : []).filter(r => r && r.s > 0).map(r => ({ n: String(r.n || '').slice(0, 20), s: +r.s, d: +r.d || 0 }));
    const old = +load('best-' + this.id); if (!a.length && old > 0) a.push({ n: '', s: old, d: 0 });
    return this.rows = a.sort((x, y) => y.s - x.s).slice(0, 8);
  },
  store() { save('scores-' + this.id, JSON.stringify(this.rows)); },
  best() { const a = this.scores(); return a.length ? a[0].s : 0; },
  keep() {
    if (!this.game.score) return;
    const a = this.scores(), r = { n: this.who.value.trim(), s: this.game.score, d: Date.now() };
    a.push(r); a.sort((x, y) => y.s - x.s || x.d - y.d); a.length = Math.min(a.length, 8); this.mark = a.includes(r) ? r : null; this.unnamed = !r.n; this.store();   // lượt chưa có tên thì được điền tên sau
  },
  table() {
    const u = SAY[this.lang], loc = this.lang === 'vi' ? 'vi-VN' : 'en-GB', st = Shared.base && Shared.state[this.id], net = Shared.base && Shared.rows[this.id] && st !== 'off', a = net ? Shared.rows[this.id] : this.scores(), star = this.star;
    this.cap.textContent = `${u.table}: ${u[this.id]}`; ['#', u.who, u.score, u.day].forEach((t, i) => { this.th[i].textContent = t; });
    this.tbody.replaceChildren(...a.map((r, i) => { const tr = el('tr', { className: (net ? star && star.id === this.id && star.s === r.s && star.n === r.n.toLowerCase() : r === this.mark) ? 'new' : '' }, ...[i + 1, r.n || u.guest, r.s.toLocaleString(loc), r.d ? new Date(r.d).toLocaleDateString(loc, { day: '2-digit', month: '2-digit' }) : ''].map(t => el('td', { textContent: t }))); return tr; }));
    this.none.textContent = u.none; this.none.hidden = a.length > 0; this.local.textContent = net ? u.shared : st === 'off' ? u.off : st === 'wait' ? u.loading : u.local;
    this.news.textContent = u[this.word] || ''; this.news.hidden = !this.word; this.sendBtn.textContent = u.send; this.sendBtn.hidden = !(this.owed && !this.owed.busy);
    this.whoText.textContent = u.who; this.who.placeholder = u.guest;
  },
  tally() { const u = SAY[this.lang], n = v => v.toLocaleString(this.lang === 'vi' ? 'vi-VN' : 'en-GB'), s = `${u.score} ${n(this.game.score)}   ${u.best} ${n(Math.max(this.best(), this.game.score))}`; if (this.shown !== s) this.sc.textContent = this.shown = s; },
  paint() {
    const u = SAY[this.lang], st = this.state;
    this.go.textContent = { ready: u.start, run: u.pause, pause: u.resume, over: u.again }[st];
    this.redo.textContent = u.again; this.redo.hidden = st !== 'pause';
    for (const id in this.tabs) this.tabs[id].setAttribute('aria-pressed', id === this.id);
    this.how.textContent = u.how[this.id] + ' ' + u.keys; this.cv.setAttribute('aria-label', `${u[this.id]}. ${this.how.textContent}`); this.cv.setAttribute('role', 'application');
    this.cv.classList.toggle('run', st === 'run'); document.body.classList.toggle('gaming', st === 'run');
    if (this.padId !== this.id + this.lang) {
      this.padId = this.id + this.lang;
      this.pad.replaceChildren(...GAMES[this.id].pad.map(([k, t]) => {
        const b = el('button', { type: 'button', textContent: t, tabIndex: -1 }); b.setAttribute('aria-label', u.pad[k]); let rep;
        const off = () => { clearInterval(rep); this.game.press(k, false); };
        b.onpointerdown = e => { e.preventDefault(); if (this.state !== 'run') return; this.game.press(k, true); clearInterval(rep); if (this.id === 'blocks' && k !== ' ' && k !== U) rep = setInterval(() => { if (this.state === 'run') this.game.press(k, true); else off(); }, 110); };
        b.onpointerup = b.onpointercancel = b.onpointerleave = off; b.oncontextmenu = e => e.preventDefault(); return b;
      }));
    }
    this.said.textContent = st === 'over' ? `${u.over}. ${u.score} ${this.game.score}` : st === 'pause' ? u.paused : '';
    if (st !== 'run') this.table();
    this.tally(); this.draw();
  },
  draw() {
    const b = this.cv.clientWidth; if (!b) return;
    const w = Math.round(b * Math.min(2, devicePixelRatio || 1)), h = Math.round(w * H / W);
    if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
    const g = this.g, u = SAY[this.lang]; g.setTransform(w / W, 0, 0, w / W, 0, 0); g.fillStyle = '#0a0d2c'; g.fillRect(0, 0, W, H);
    this.game.draw(g, u);
    if (this.state === 'run') return;
    g.fillStyle = 'rgba(10,13,44,.72)'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 44px Archivo,"Segoe UI",sans-serif';
    g.fillText({ ready: u[this.id], pause: u.paused, over: u.over }[this.state], W / 2, H / 2 - 6); g.font = '600 20px Archivo,"Segoe UI",sans-serif';
    g.fillText(this.state === 'over' ? `${u.score} ${this.game.score}` : { ready: u.start, pause: u.resume }[this.state], W / 2, H / 2 + 32);
  }
};
window.Play = Play; window.Tune = Tune;
}
