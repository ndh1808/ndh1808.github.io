{
'use strict';
const C = window.CONTENT || {};
const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Chữ giao diện ---------- */
const UI = {
  vi: {
    skip: 'Tới nội dung chính', about: 'Giới thiệu', projects: 'Dự án', journey: 'Hành trình',
    skills: 'Kỹ năng', pubs: 'Công bố', contact: 'Liên hệ',
    noise: 'Mức nhiễu', resend: 'Truyền lại',
    note: 'Tên này được mã hóa LDPC, truyền qua kênh nhiễu mô phỏng rồi giải mã ngay trong trình duyệt. Ô cam là bit sai. Rê chuột hoặc chạm vào tên để gây nhiễu, cuộn xuống để các khối biến hình.',
    run: (e, n) => `Đang sửa: còn ${e} bit sai trong ${n}`,
    ok: (e, it) => `Đã sửa hết ${e} bit sai sau ${it} vòng lặp`,
    fail: e => `Nhiễu quá lớn, còn ${e} bit sai. Hãy giảm mức nhiễu.`,
    view: 'Xem dự án', talk: 'Hãy liên hệ với tôi', copy: 'Chép email', copied: 'Đã chép',
    cv: 'CV', services: 'Dịch vụ', order: 'Gửi yêu cầu', orderNote: 'Mô tả ngắn việc bạn cần và thời hạn mong muốn. Yêu cầu được chuyển tới email của tôi qua dịch vụ Web3Forms.', orderBack: 'Email của bạn, để tôi trả lời', orderMsg: 'Bạn cần làm gì?', orderSent: 'Đã gửi yêu cầu. Tôi sẽ trả lời qua email của bạn.', needBack: 'Hãy điền email để tôi trả lời bạn.', orderNeed: 'Hãy mô tả việc bạn cần trước khi gửi.', seeCv: 'Xem CV', pdf: 'Tải bản PDF', hello: 'Xin chào', thanks: 'Cảm ơn bạn', guest: 'Thử tên của bạn', go: 'Truyền', top: 'Lên đầu trang',
    play: 'Giải trí', feedback: 'Góp ý', ask: 'Đóng góp ý kiến', askNote: 'Bạn thấy trang hay nghiên cứu của tôi cần sửa gì, hãy viết cho tôi. Thư sẽ được soạn sẵn trong ứng dụng mail của bạn, bạn chỉ cần bấm gửi.',
    who: 'Tên của bạn (không bắt buộc)', msg: 'Ý kiến của bạn', sendMail: 'Soạn thư góp ý', sendGmail: 'Soạn bằng Gmail', copyMsg: 'Chép nội dung',
    askDirect: 'Bạn thấy trang hay nghiên cứu của tôi cần sửa gì, hãy viết ngay tại đây. Ý kiến được chuyển tới email của tôi qua dịch vụ Web3Forms.',
    back: 'Email của bạn, nếu muốn tôi trả lời (không bắt buộc)', send: 'Gửi góp ý', sending: 'Đang gửi…', sent: 'Đã gửi. Cảm ơn bạn đã góp ý!',
    failed: 'Chưa gửi được, ý kiến của bạn vẫn còn ở đây. Hãy thử lại, hoặc dùng Gmail.', badMail: 'Email chưa đúng, hãy sửa lại hoặc để trống.',
    subject: 'Góp ý từ trang cá nhân', from: 'Người gửi', needMsg: 'Hãy viết ý kiến trước khi gửi.',
    opened: 'Thư đã soạn sẵn, bạn nhớ bấm gửi. Nếu không thấy ứng dụng mail mở ra, hãy dùng nút Gmail.',
    tooLong: 'Ý kiến hơi dài với ứng dụng mail. Hãy dùng nút Gmail, hoặc chép nội dung rồi dán vào thư.',
    copiedMsg: m => `Đã chép. Hãy dán vào thư gửi tới ${m}.`, noCopy: 'Trình duyệt không cho chép. Hãy chọn và chép thủ công.',
    todo: n => `Còn ${n} chỗ cần điền trong content.js`
  },
  en: {
    skip: 'Skip to content', about: 'About', projects: 'Projects', journey: 'Journey',
    skills: 'Skills', pubs: 'Publications', contact: 'Contact',
    noise: 'Noise level', resend: 'Send again',
    note: 'This name is LDPC encoded, sent through a simulated noisy channel and decoded live in your browser. Orange cells are wrong bits. Move over or touch the name to jam it, scroll to watch the blocks change shape.',
    run: (e, n) => `Correcting: ${e} wrong bits left of ${n}`,
    ok: (e, it) => `All ${e} wrong bits corrected in ${it} iterations`,
    fail: e => `Too much noise, ${e} bits still wrong. Lower the noise level.`,
    view: 'View project', talk: 'Get in touch', copy: 'Copy email', copied: 'Copied',
    cv: 'CV', services: 'Services', order: 'Send a request', orderNote: 'Briefly describe what you need and when you need it. Your request reaches my inbox through the Web3Forms service.', orderBack: 'Your email, so I can reply', orderMsg: 'What do you need?', orderSent: 'Request sent. I will reply to your email.', needBack: 'Please enter your email so I can reply.', orderNeed: 'Please describe what you need first.', seeCv: 'View CV', pdf: 'Download PDF', hello: 'Hello', thanks: 'Thank you', guest: 'Try your name', go: 'Send', top: 'Back to top',
    play: 'Play', feedback: 'Feedback', ask: 'Share your feedback', askNote: 'If something on this site or in my research could be better, write to me. Your email app opens with the message ready, and you only need to press send.',
    who: 'Your name (optional)', msg: 'Your feedback', sendMail: 'Write the email', sendGmail: 'Write in Gmail', copyMsg: 'Copy message',
    askDirect: 'If something on this site or in my research could be better, tell me right here. Your message reaches my inbox through the Web3Forms service.',
    back: 'Your email, if you would like a reply (optional)', send: 'Send feedback', sending: 'Sending…', sent: 'Sent. Thank you for your feedback!',
    failed: 'Not sent, but your message is still here. Try again, or use Gmail.', badMail: 'That email looks wrong. Correct it or leave it empty.',
    subject: 'Feedback from your website', from: 'From', needMsg: 'Please write your feedback first.',
    opened: 'The email is ready, remember to press send. If no email app opened, use the Gmail button.',
    tooLong: 'This is a little long for email apps. Use the Gmail button, or copy the message and paste it into an email.',
    copiedMsg: m => `Copied. Paste it into an email to ${m}.`, noCopy: 'Your browser blocked copying. Please select and copy it by hand.',
    todo: n => `${n} blanks left to fill in content.js`
  }
};
let lang = 'vi';
try { if (localStorage.getItem('lang') === 'en') lang = 'en'; } catch {}

/* ---------- Tiện ích nội dung ---------- */
const raw = v => v == null ? '' : typeof v === 'object' ? (v[lang] || v.vi || v.en || '') : String(v);
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const t = v => esc(raw(v)).replace(/\[([^\]]*)\]/g, '<mark>$1</mark>');
const plain = v => raw(v).replace(/[[\]]/g, '');
const blank = v => !raw(v) || /\[/.test(raw(v));
const url = u => /^(https?:|mailto:|[\w./-]+$)/i.test(u || '') ? esc(u) : '';
const num = n => n.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB');

/* ---------- Hình minh họa dự án ---------- */
function rng(seed) {
  return () => { seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed);
    x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}
const svg = s => `<svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
const ART = {
  wave() {
    let s = '';
    for (let k = 0; k < 17; k++) {
      let d = '';
      for (let x = -20; x <= 820; x += 10) {
        const env = Math.exp(-(((x - 400) / 210) ** 2));
        const y = 110 + k * 38 - env * (34 + 78 * Math.abs(Math.sin(k * .55))) * Math.sin(x / 24 + k * .62);
        d += (d ? 'L' : 'M') + x + ' ' + y.toFixed(1);
      }
      s += k === 8 ? `<path d="${d}" fill="none" stroke="var(--b)" stroke-width="9"/>`
                   : `<path d="${d}" fill="none" stroke="var(--a)" stroke-width="3.5"/>`;
    }
    return svg(s);
  },
  constellation() {
    const r = rng(11); let s = '';
    const g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283 * r());
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const cx = 145 + i * 170, cy = 145 + j * 170, hot = i === 2 && j === 1;
      for (let k = 0; k < 26; k++)
        s += `<circle cx="${(cx + g() * 23).toFixed(1)}" cy="${(cy + g() * 23).toFixed(1)}" r="5.5" fill="var(${hot ? '--c' : '--a'})"/>`;
      s += `<path d="M${cx - 13} ${cy}h26M${cx} ${cy - 13}v26" stroke="var(--b)" stroke-width="5"/>`;
    }
    return svg(`<path d="M400 0v800M0 400h800" stroke="var(--b)" stroke-width="2.5"/>` + s);
  },
  graph() {
    const r = rng(5), V = 10, K = 5; let lines = '', nodes = '';
    const vy = i => 85 + i * 70, cy = i => 120 + i * 140;
    for (let i = 0; i < V; i++) {
      const a = i % K, b = (a + 1 + Math.floor(r() * (K - 1))) % K;
      for (const c of [a, b]) {
        const hot = i === 3;
        lines += `<path d="M190 ${vy(i)}C400 ${vy(i)} 400 ${cy(c)} 610 ${cy(c)}" fill="none" stroke="var(${hot ? '--c' : '--b'})" stroke-width="${hot ? 7 : 3}"${hot ? ' class="flow"' : ''}/>`;
      }
      nodes += `<circle cx="190" cy="${vy(i)}" r="23" fill="var(${i === 3 ? '--c' : '--a'})"/>`;
    }
    for (let i = 0; i < K; i++) nodes += `<rect x="584" y="${cy(i) - 27}" width="54" height="54" fill="var(--blue)" stroke="var(--a)" stroke-width="5"/>`;
    return svg(lines + nodes);
  }
};

/* ---------- Dựng trang ---------- */
// Bọc từng từ để câu giới thiệu đậm dần theo cuộn trang
function fillWords(p) {
  if (!p) return;
  const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  const total = p.textContent.split(/\s+/).length; let i = 0;
  for (const n of nodes) n.replaceWith(...n.data.split(/(\s+)/).filter(Boolean).map(w => {
    if (!w.trim()) return w;
    const s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.style.setProperty('--i', (i++ / total).toFixed(3)); return s;
  }));
}
// Chỗ đứng của hình 3D trong từng phần
const split = (kind, colors, body) => `<div class="split"><div>${body}</div><div class="stage" data-kind="${kind}" data-colors="${colors}"></div></div>`;
const ON_LIGHT = '#3d6488,#eda98a,#22303f';
const PROJECT = ['#ffffff,#22303f,#935541', '#3d6488,#eda98a,#22303f', '#ffffff,#eda98a,#4f7596'];
// Góp ý: có formKey thì gửi thẳng qua Web3Forms, không thì soạn sẵn thư để người xem tự bấm gửi
function askForm(mail, draft, key) {
  const u = UI[lang], who = $('who'), say = $('say'), tell = s => $('said').textContent = s;
  const back = $('back');
  [who.value, say.value] = draft; if (back) back.value = draft[2];
  const text = () => {
    const m = say.value.trim(), n = who.value.trim();
    say.setAttribute('aria-invalid', !m);
    if (!m) { tell(order ? u.orderNeed : u.needMsg); say.focus(); return ''; }
    return (n ? `${u.from}: ${n}\n\n` : '') + m;
  };
  const enc = s => encodeURIComponent(s.replace(/\r?\n/g, '\r\n'));
  async function post() {
    const missing = order && !back.value.trim();
    back.setAttribute('aria-invalid', missing || !back.checkValidity());
    if (missing) { tell(u.needBack); return back.focus(); }
    if (!back.checkValidity()) { tell(u.badMail); return back.focus(); }
    if ($('trap').checked) return;   // chỉ máy tự động mới tích ô ẩn này
    const btn = $('send'), data = new FormData(), stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
    data.set('access_key', key); const subject = order ? `${u.services}: ${order}` : u.subject;
    data.set('subject', subject); data.set('from_name', who.value.trim() || subject);
    if (who.value.trim()) data.set('name', who.value.trim());
    if (back.value.trim()) data.set('email', back.value.trim());
    data.set('message', say.value.trim());
    btn.disabled = true; tell(u.sending);
    let ok = false;
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: stop.signal });
      ok = r.ok && (await r.json()).success === true;
    } catch {}
    clearTimeout(timer); btn.disabled = false;
    if (ok) say.value = '';
    tell(ok ? (order ? u.orderSent : u.sent) : u.failed);
    $('gmail').hidden = $('copysay').hidden = ok;
  }
  $('ask').onsubmit = e => {
    e.preventDefault();
    const m = text(); if (!m) return;
    if (key) return post();
    const to = `mailto:${mail}?subject=${enc(order ? `${u.services}: ${order}` : u.subject)}&body=${enc(m)}`;
    if (to.length > 2000) return tell(u.tooLong);   // Windows cắt địa chỉ mailto dài hơn mức này
    tell(u.opened); location.href = to;
  };
  $('gmail').onclick = () => {
    const m = text(); if (!m) return;
    open(`https://mail.google.com/mail/?view=cm&fs=1&to=${enc(mail)}&su=${enc(order ? `${u.services}: ${order}` : u.subject)}&body=${enc(m)}`, '_blank', 'noopener');
  };
  $('copysay').onclick = async () => {
    const m = text(); if (!m) return;
    try { await navigator.clipboard.writeText(m); tell(u.copiedMsg(mail)); } catch { tell(u.noCopy); say.select(); }
  };
}
const SHEET = `
*{box-sizing:border-box;margin:0;padding:0}
:host{display:block;container-type:inline-size}
.page{padding:clamp(24px,6.5cqi,72px);font:400 16px/1.55 Archivo,"Segoe UI",system-ui,sans-serif;color:#14172e}
a{color:inherit;text-decoration-thickness:1px;text-underline-offset:.2em}
a:focus-visible{outline:3px solid #3d6488;outline-offset:3px}
header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:18px 40px;padding-bottom:22px;border-bottom:3px solid #3d6488}
h1{font-size:clamp(30px,5cqi,46px);font-weight:800;font-stretch:112%;line-height:1.1;letter-spacing:-.02em}
.role{margin-top:8px;font-size:18px;font-weight:600;color:#3d6488}
.contact{text-align:right}
section{margin-top:32px}
h2{margin-bottom:12px;font-size:21px;font-weight:750;line-height:1.3;color:#3d6488}
.row{display:grid;grid-template-columns:210px minmax(0,1fr);gap:2px 28px}
.row+.row{margin-top:18px}
.row>:first-child,.at{color:#525873}
.row>:first-child{font-variant-numeric:tabular-nums}
h3{font-size:17px;font-weight:700;line-height:1.4}
ul{margin-top:4px;padding-left:20px}
li::marker{color:#3d6488}
.skills .row+.row{margin-top:10px}
.skills .row>:first-child{color:inherit;font-weight:650}
@container (max-width:640px){.row{grid-template-columns:minmax(0,1fr)}.contact{text-align:left}}`;
let order = '';   // tên dịch vụ đang được yêu cầu, rỗng là góp ý thường
const has = a => Array.isArray(a) && a.length > 0;
function render() {
  const u = UI[lang], a = C.about || {}, k = C.contact || {};
  document.documentElement.lang = lang;
  document.title = plain(C.name) || document.title;
  document.querySelectorAll('[data-i]').forEach(e => e.textContent = u[e.dataset.i]);
  for (const l of ['vi', 'en']) $('lang-' + l).setAttribute('aria-pressed', l === lang);
  $('name').textContent = $('brand').textContent = plain(C.name);
  $('role').innerHTML = t(C.role);

  const parts = [];
  if (raw(a.lead) || raw(a.body)) parts.push(['about', `<section class="about" id="about"><h2 class="sr">${u.about}</h2>
    ${split('sphere', ON_LIGHT, `<p class="lead">${t(a.lead)}</p>
    <div class="more"><p>${t(a.body)}</p>
    <dl>${(a.facts || []).filter(f => raw(f.value)).map(f => `<div><dt>${t(f.label)}</dt><dd>${t(f.value)}</dd></div>`).join('')}</dl>
    ${url(a.photo) ? `<figure class="photo"><img src="${url(a.photo)}" alt="${esc(plain(C.name))}"></figure>` : ''}</div>`)}</section>`]);

  if (has(C.projects)) parts.push(['projects', `<div id="projects"><h2 class="sr">${u.projects}</h2>${C.projects.map((p, i) => `
    <section class="project p${i % 3}"><div class="art" data-colors="${PROJECT[i % 3]}" data-kind="${url(p.image) ? 'frame' : ART[p.visual] ? p.visual : 'wave'}">${url(p.image) ? `<img src="${url(p.image)}" alt="" loading="lazy">` : G ? '' : (ART[p.visual] || ART.wave)()}</div>
    <div class="copy"><h3>${t(p.title)}</h3><p>${t(p.text)}</p>
    <div class="meta">${[p.year, ...(p.tags || [])].filter(x => raw(x)).map(x => `<span>${t(x)}</span>`).join('')}</div>
    ${url(p.link) ? `<a class="go" href="${url(p.link)}">${u.view}</a>` : ''}</div></section>`).join('')}</div>`]);

  if (has(C.journey)) parts.push(['journey', `<section class="journey" id="journey">${split('helix', ON_LIGHT, `<h2>${u.journey}</h2><ol>${C.journey.map(j => `
    <li><time>${t(j.time)}</time><div><h3>${t(j.title)}</h3><p class="place">${t(j.place)}</p><p>${t(j.text)}</p></div></li>`).join('')}</ol>`)}</section>`]);

  if (has(C.skills)) parts.push(['skills', `<section class="skills" id="skills">${split('knot', ON_LIGHT, `<h2>${u.skills}</h2><div class="groups">${C.skills.map(s => `
    <div><h3>${t(s.group)}</h3><ul>${(s.items || []).map(x => `<li>${t(x)}</li>`).join('')}</ul></div>`).join('')}</div>`)}</section>`]);

  if (has(C.publications)) parts.push(['pubs', `<section class="pubs" id="pubs"><h2>${u.pubs}</h2><ol>${C.publications.map(p => `
    <li><b>${url(p.link) ? `<a href="${url(p.link)}">${t(p.title)}</a>` : t(p.title)}</b><span>${t(p.where)}</span><time>${t(p.year)}</time></li>`).join('')}</ol></section>`]);

  // Mục CV: nội dung lấy từ cv.js, đặt trong khung riêng để không lẫn kiểu chữ của trang
  const paper = (window.CV || {})[lang], pdf = url(raw(k.cv));
  if (paper) parts.push(['cv', `<section class="cv" id="cv"><h2>${u.cv}</h2>
    <div class="acts pick">${[['vi', 'Tiếng Việt'], ['en', 'English']].filter(x => CV[x[0]]).map(([l, name]) => `<button type="button" lang="${l}" data-cv="${l}">${name}</button>`).join('')}</div>
    <div class="sheet" id="sheet"></div>
    ${pdf ? `<div class="acts"><a id="cvpdf" href="${pdf}" download>${u.pdf}</a></div>` : ''}</section>`]);

  const jobs = C.services || {};
  if (has(jobs.items)) parts.push(['services', `<section class="services" id="services"><h2>${u.services}</h2><div class="offers">${jobs.items.map((s, i) => `
    <article><h3>${t(s.title)}</h3><p>${t(s.text)}</p><ul>${(s.points || []).map(x => `<li>${t(x)}</li>`).join('')}</ul>
    ${raw(k.email) && !blank(k.email) ? `<a href="#feedback" data-order="${i}">${u.order}</a>` : ''}</article>`).join('')}</div>${raw(jobs.note) ? `<p class="terms">${t(jobs.note)}</p>` : ''}</section>`]);

  if (window.Play && C.games !== false) parts.push(['play', '<section class="play" id="play"></section>']);

  const mail = raw(k.email), real = mail && !blank(mail);
  const draft = $('say') ? [$('who').value, $('say').value, $('back') ? $('back').value : ''] : ['', '', ''];   // giữ chữ đang viết khi đổi ngôn ngữ
  if (real) parts.push(['feedback', `<section class="feedback" id="feedback"><h2>${u.ask}</h2><p class="hint">${k.formKey ? u.askDirect : u.askNote}</p>
    <form id="ask" novalidate><label for="who">${u.who}</label><input type="text" id="who" maxlength="80" autocomplete="name">
    ${k.formKey ? `<label for="back">${u.back}</label><input type="email" id="back" maxlength="120" autocomplete="email">
    <input type="checkbox" id="trap" tabindex="-1" autocomplete="off" aria-hidden="true" hidden>` : ''}
    <label for="say">${u.msg}</label><textarea id="say" rows="6" maxlength="3000" aria-describedby="said"></textarea>
    <p id="said" role="status"></p>
    <div class="acts"><button type="submit" id="send">${k.formKey ? u.send : u.sendMail}</button><button type="button" id="gmail"${k.formKey ? ' hidden' : ''}>${u.sendGmail}</button><button type="button" id="copysay"${k.formKey ? ' hidden' : ''}>${u.copyMsg}</button></div></form></section>`]);

  $('main').innerHTML = parts.map(p => p[1]).join('');
  $('nav').innerHTML = [...parts.map(p => p[0]), 'contact'].map(id => `<a href="#${id}">${u[id]}</a>`).join('');

  if (paper) {
    // Mở đầu theo ngôn ngữ của trang, người xem đổi riêng CV được
    const box = $('sheet').attachShadow({ mode: 'open' }), keys = document.querySelectorAll('[data-cv]');
    const read = l => {
      box.innerHTML = `<style>${SHEET}</style><div class="page" lang="${l}">${CV[l]}</div>`;
      keys.forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === l));
      if ($('cvpdf')) $('cvpdf').href = typeof k.cv === 'object' ? k.cv[l] || raw(k.cv) : k.cv;
    };
    keys.forEach(b => b.onclick = () => read(b.dataset.cv)); read(lang);
  }
  if ($('play')) Play.mount($('play'), lang);
  if (window.Tune && C.music !== false) { if (!Tune.root) Tune.init(C.songs); Tune.speak(lang); }
  if (real) {
    askForm(mail, draft, raw(k.formKey).trim());
    // Bấm "Gửi yêu cầu" thì mẫu góp ý chuyển thành mẫu yêu cầu cho dịch vụ đó
    const mode = name => {
      order = name;
      const box = $('feedback'), say = (q, s) => { const e = box.querySelector(q); if (e) e.textContent = s; };
      say('h2', name || u.ask); say('.hint', name ? u.orderNote : k.formKey ? u.askDirect : u.askNote);
      say('[for=back]', name ? u.orderBack : u.back); say('[for=say]', name ? u.orderMsg : u.msg); say('#said', '');
      if (k.formKey) say('#send', name ? u.order : u.send);
    };
    mode('');
    document.querySelectorAll('[data-order]').forEach(b => b.onclick = () => { mode(plain(jobs.items[b.dataset.order].title)); $('who').focus({ preventScroll: true }); });
    document.querySelectorAll('#nav a[href="#feedback"]').forEach(b => b.onclick = () => mode(''));
  }
  $('contact').innerHTML = `<div class="stage" data-kind="text" data-colors="#ffffff,#eda98a,#2b4a68"></div><h2>${u.talk}</h2>
    ${mail ? (real ? `<a class="mail" href="mailto:${esc(mail)}">${esc(mail)}</a>` : `<p class="mail">${t(mail)}</p>`) : ''}
    <div class="acts">${real ? `<button type="button" id="copy">${u.copy}</button>` : ''}
    ${paper ? `<a href="#cv">${u.seeCv}</a>` : pdf ? `<a href="${pdf}" download>${u.pdf}</a>` : ''}
    ${(k.links || []).filter(l => url(l.url)).map(l => `<a href="${url(l.url)}" rel="me">${esc(l.name)}</a>`).join('')}</div>
    <div class="end"><span>© ${new Date().getFullYear()} ${esc(plain(C.name))}</span><a href="#top">${u.top}</a></div>`;
  if (real) $('copy').onclick = async e => {
    try { await navigator.clipboard.writeText(mail); e.target.textContent = u.copied; }
    catch { location.href = 'mailto:' + mail; }
  };

  if (!still.matches) { fillWords(document.querySelector('.about .lead')); if (window.liveArt && !G) liveArt(); }

  $('guest').placeholder = u.guest; $('guest').setAttribute('aria-label', u.guest);

  // Nhắc chỗ chưa điền, chỉ hiện khi mở trên máy của bạn
  const left = document.querySelectorAll('mark').length + (blank(C.name) ? 1 : 0);
  $('todo').hidden = !(left && /^(|localhost|127\.0\.0\.1)$/.test(location.hostname));
  $('todo').textContent = u.todo(left);
}

/* ---------- Mã LDPC tỉ lệ 1/3, dạng lặp-tích lũy ----------
   K bit tin (mỗi bit vào 4 phép kiểm tra), 2K bit chẵn lẻ dạng hai đường chéo.
   Giải mã min-sum chuẩn hóa, cập nhật theo lớp. */
const ALPHA = 0.8;
class Link {
  constructor(bits) {
    const K = this.K = bits.length, M = this.M = 2 * K, r = rng(2027);
    this.bits = bits; this.N = 3 * K;
    const s = new Int32Array(4 * K);
    for (let i = 0; i < s.length; i++) s[i] = i >> 2;
    for (let i = s.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [s[i], s[j]] = [s[j], s[i]]; }
    for (let c = 0; c < M; c++) if (s[2 * c] === s[2 * c + 1]) { const j = (2 * c + 2 + (r() * (s.length - 2) | 0)) % s.length; [s[2 * c], s[j]] = [s[j], s[2 * c]]; }
    const E = this.E = new Int32Array(4 * M), seen = new Uint8Array(K);
    this.at = new Int32Array(4 * K);
    const word = this.word = new Uint8Array(this.N + 1); word.set(bits);
    for (let c = 0; c < M; c++) {
      const e = 4 * c;
      for (let j = 0; j < 2; j++) { const v = s[2 * c + j]; E[e + j] = v; this.at[4 * v + seen[v]++] = e + j; }
      E[e + 2] = K + c; E[e + 3] = c ? K + c - 1 : this.N;   // N là bit giả, luôn bằng 0
      word[K + c] = word[E[e]] ^ word[E[e + 1]] ^ word[E[e + 3]];
    }
    this.L = new Float32Array(this.N + 1); this.R = new Float32Array(4 * M);
  }
  send(db) {
    const v = 1 / (2 / 3 * 10 ** (db / 10)), sd = Math.sqrt(v);
    for (let i = 0; i < this.N; i++) {
      const n = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283185 * Math.random());
      this.L[i] = 2 * ((this.word[i] ? -1 : 1) + sd * n) / v;
    }
    this.R.fill(0); this.c = 0; this.done = 0; this.first = this.errors();
  }
  jam(i) {   // xóa mọi điều đã biết về bit i và thay bằng nhiễu
    for (let j = 0; j < 4; j++) this.R[this.at[4 * i + j]] = 0;
    this.L[i] = (this.bits[i] ? 1 : -1) * (Math.random() * 3 - .8);
  }
  step(count) {
    const { E, L, R, M } = this;
    while (count-- > 0) {
      const e = 4 * this.c;
      if (!this.c) { L[this.N] = 60; R[3] = 0; }
      let m1 = 1e9, m2 = 1e9, at = 0, neg = 0;
      for (let j = 0; j < 4; j++) {
        const q = L[E[e + j]] -= R[e + j], m = q < 0 ? -q : q;
        if (q < 0) neg ^= 1;
        if (m < m1) { m2 = m1; m1 = m; at = j; } else if (m < m2) m2 = m;
      }
      for (let j = 0; j < 4; j++) {
        const v = E[e + j], g = ALPHA * Math.min(j === at ? m2 : m1, 30);
        R[e + j] = (neg ^ (L[v] < 0 ? 1 : 0)) ? -g : g;
      }
      for (let j = 0; j < 4; j++) L[E[e + j]] += R[e + j];
      if (++this.c === M) { this.c = 0; this.done++; }
    }
  }
  errors() { let n = 0; for (let i = 0; i < this.K; i++) n += (this.L[i] < 0 ? 1 : 0) !== this.bits[i]; return n; }
}

/* ---------- Vùng bit ở đầu trang ---------- */
let G = still.matches || !window.World ? null : World.create(() => { G = null; render(); if (link) draw(); });

// Lời chào riêng: thêm ?chao=Tên vào địa chỉ trang. Chỉ dùng như chữ, tối đa 40 ký tự.
const tidy = s => (s || '').replace(/\s+/g, ' ').trim().slice(0, 40);
const query = new URLSearchParams(location.search);
let guest = tidy(query.get('chao') || query.get('hi')), greet = !!guest, back = 0;
const shown = () => guest ? (greet ? UI[lang].hello + ' ' : '') + guest : plain(C.name) || 'Hello';
const cv = $('field'), ctx = cv.getContext('2d');
let link, cols, rows, cell, ox, oy, raf = 0, startAt = 0, prev = 0, limit = 0, jammed = false, state = 'run';
const db = () => 6 - $('noise').value * .07;   // 0..100% nhiễu ứng với Eb/N0 từ 6 xuống -1 dB

function nameBits() {
  const c = document.createElement('canvas'); c.width = cols; c.height = rows;
  const g = c.getContext('2d', { willReadFrequently: true });
  const words = shown().trim().split(/\s+/), font = s => `800 ${s}px Archivo, "Segoe UI", sans-serif`;
  const x = Math.round((parseFloat(getComputedStyle(document.querySelector('header')).paddingLeft) - ox) / cell);
  let best = { size: 0 };
  for (let mask = 0; mask < 1 << Math.min(words.length - 1, 7); mask++) {
    const lines = [words[0]];
    for (let i = 1; i < words.length; i++) mask >> (i - 1) & 1 ? lines.push(words[i]) : lines[lines.length - 1] += ' ' + words[i];
    g.font = font(100);
    const w = Math.max(...lines.map(l => g.measureText(l).width));
    const size = Math.min((cols - 2 * x) / w * 100, rows * .94 / (lines.length * 1.14));
    if (size > best.size) best = { size, lines, w: w * size / 100 };
  }
  const { size, lines } = best, lh = size * 1.14;
  g.font = font(size); g.fillStyle = '#000'; g.textBaseline = 'alphabetic';
  const top = (rows - lh * lines.length) / 2;
  lines.forEach((l, i) => g.fillText(l, x, top + lh * i + size * .93));
  const d = g.getImageData(0, 0, cols, rows).data, bits = new Uint8Array(cols * rows);
  for (let i = 0; i < bits.length; i++) bits[i] = d[4 * i + 3] > 120 ? 1 : 0;
  return bits;
}
function layout() {
  const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cell = Math.max(4.4, w / 190, Math.sqrt(w * h / 13000));
  cols = Math.floor(w / cell); rows = Math.floor(h / cell);
  ox = (w - cols * cell) / 2; oy = (h - rows * cell) / 2;
  link = new Link(nameBits());
  if (G) {
    G.grid(cols, rows, cell);
    G.scenes([{ el: cv, kind: 'hero' }, ...[...document.querySelectorAll('[data-kind]')].map(el => ({ el, kind: el.dataset.kind, colors: el.dataset.colors.split(','), text: UI[lang].thanks }))]);
  }
  send();
}
// Đổi chữ đang truyền: tên khách rồi quay về tên chủ trang
function show(name) {
  clearTimeout(back); back = 0; guest = name; greet = false;
  if (link) { link = new Link(nameBits()); send(); }
}
function send() {
  clearTimeout(back); back = 0;
  link.send(db()); jammed = false; state = 'run';
  startAt = performance.now() + (G ? 1500 : 900); if (G) G.replay(); limit = 40;
  if (still.matches) { while (link.done < limit && link.errors()) link.step(link.M); finish(link.errors()); draw(); return; }
  draw(); say(link.first); wake();
}
function say(err) {
  const u = UI[lang];
  $('status').textContent = state === 'ok' ? u.ok(num(link.first), num(Math.max(1, link.okAt)))
    : state === 'fail' ? u.fail(num(err)) : u.run(num(err), num(link.K));
}
function finish(err) {
  if (!jammed || state === 'run') { state = err ? 'fail' : 'ok'; link.okAt = Math.ceil(link.done + link.c / link.M); }
  say(err);
  if (guest && !back) back = setTimeout(show, 4500, '');
}
function wake() { if (!raf) raf = requestAnimationFrame(tick); }
function tick(now) {
  raf = 0;
  if (now < startAt) { prev = now; return wake(); }
  link.step(Math.ceil(link.M * Math.min(1, Math.max(8, now - prev) / 130)));   // khoảng 130 ms mỗi vòng lặp
  const err = link.errors();
  draw();
  if (!err || link.done >= limit) finish(err);
  else { if (state === 'run') say(err); wake(); }
}
function draw() {
  const { L, bits, K } = link;
  ctx.clearRect(0, 0, cv.clientWidth, cv.clientHeight);
  if (G) return G.set(L, bits);
  for (const pass of [0, 1, 2]) {
    ctx.fillStyle = ['#7d9fba', '#ffffff', '#eda98a'][pass];
    for (let i = 0; i < K; i++) {
      const hard = L[i] < 0 ? 1 : 0, kind = hard !== bits[i] ? 2 : hard;
      if (kind !== pass) continue;
      const conf = Math.min(1, Math.abs(L[i]) / 6);
      const s = cell * (pass ? .42 + .5 * conf : .2);
      ctx.fillRect(ox + (i % cols + .5) * cell - s / 2, oy + ((i / cols | 0) + .5) * cell - s / 2, s, s);
    }
  }
}
let last = null;
function jamAt(e) {
  if (still.matches || !link || state !== 'ok') return;
  const b = cv.getBoundingClientRect();
  let x = e.clientX - b.left, y = e.clientY - b.top;
  if (G) { const p = G.plane(e.clientX - G.W / 2, e.clientY - G.H / 2); x = p[0] + b.width / 2; y = p[1] + b.height / 2; }
  x = (x - ox) / cell; y = (y - oy) / cell;
  const from = last || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - from[0], y - from[1]) / 3)), rad = Math.max(4, rows * .085);
  for (let k = 1; k <= n; k++) {
    const px = from[0] + (x - from[0]) * k / n, py = from[1] + (y - from[1]) * k / n;
    for (let j = Math.max(0, Math.ceil(py - rad)); j <= Math.min(rows - 1, py + rad); j++)
      for (let i = Math.max(0, Math.ceil(px - rad)); i <= Math.min(cols - 1, px + rad); i++)
        if ((i - px) ** 2 + (j - py) ** 2 < rad * rad && Math.random() < .7) link.jam(j * cols + i);
  }
  last = [x, y]; jammed = true; limit = link.done + 40;
  draw(); startAt = performance.now() + 140; wake();
}
addEventListener('pointermove', e => { if (G) G.point(e.clientX, e.clientY, e.pointerType === 'touch'); }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { if (G) G.leave(); });
cv.addEventListener('pointermove', jamAt);
cv.addEventListener('pointerdown', jamAt);
cv.addEventListener('pointerleave', () => last = null);
$('resend').onclick = () => show('');
$('try').onsubmit = e => { e.preventDefault(); const n = tidy($('guest').value); if (n) show(n); };
$('noise').oninput = send;

function setLang(l) {
  if (l === lang) return;
  lang = l; try { localStorage.setItem('lang', l); } catch {}
  render(); layout();   // đổi ngay, không chờ hiệu ứng chuyển cảnh
}
$('lang-vi').onclick = () => setLang('vi');
$('lang-en').onclick = () => setLang('en');

// Hướng nhìn chung cho chữ, thẻ và nút 3D (CSS đọc --rx, --ry)
if (!still.matches) {
  const root = document.documentElement.style; let gx = 0, gy = 0, x = 0, y = 0, id = 0;
  const turn = () => {
    x += (gx - x) * .12; y += (gy - y) * .12;
    root.setProperty('--mx', x.toFixed(3)); root.setProperty('--my', y.toFixed(3));
    id = Math.abs(gx - x) + Math.abs(gy - y) > .004 ? requestAnimationFrame(turn) : 0;
  };
  const aim = (a, b) => { gx = a; gy = b; if (!id) id = requestAnimationFrame(turn); };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') aim(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true });
  // Màn hình cảm ứng không có chuột: nghiêng nhẹ theo cuộn trang
  if (matchMedia('(hover: none)').matches) addEventListener('scroll', () => aim(Math.sin(scrollY / 420), Math.cos(scrollY / 560) * .6), { passive: true });
}

render();
const ready = document.fonts ? Promise.race([document.fonts.load('800 40px Archivo', plain(C.name) + shown() + UI.vi.thanks), new Promise(r => setTimeout(r, 2000))]) : Promise.resolve();
ready.catch(() => {}).then(() => {
  let w = 0, h = 0, timer;
  const fit = new ResizeObserver(() => {
    const nw = cv.clientWidth, nh = cv.clientHeight;
    if (!nw || !nh || nw === w && Math.abs(nh - h) < 2) return;
    const first = !w; w = nw; h = nh; clearTimeout(timer);
    first ? layout() : timer = setTimeout(layout, 160);
  });
  fit.observe(cv);
});
}
