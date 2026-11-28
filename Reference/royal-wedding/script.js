/* ============================================================
   Venkatesh Prasad & Sowmya — Wedding Invitation
   All editable details live in CONFIG. Image paths are centralised here.
   ============================================================ */
const CONFIG = {
  closing: "With love, the Groom's and Bride's families", // EDIT: add real family names later
  mapsUrl: 'https://maps.app.goo.gl/MdEXDJnkX87CRuP2A',
  venue: { name: 'Surya Prabha Function Hall', address: 'Gavarajagayyapalem, Kotta Narava, Andhra Pradesh 530012, India' },
  countdownTarget: '2026-12-14T04:00:00+05:30', // Muhurat: 14 Dec 2026, 4:00 AM IST
  audio: 'assets/audio/wedding-music.mp3',
  // >>> REPLACE: put your real couple portrait at this path <<<
  heroImage: 'assets/images/couple.jpg',
  // >>> REPLACE: put real photos at these paths (or edit src). Missing files fall back to a built-in placeholder. <<<
  gallery: [
    { src: 'assets/images/gallery-1.jpg', cap: 'The day we said yes', cls: 'big', a: '#7C263D', b: '#C9A5A0' },
    { src: 'assets/images/gallery-2.jpg', cap: 'Candid laughter', cls: '', a: '#B99A62', b: '#F8F1E6' },
    { src: 'assets/images/gallery-3.jpg', cap: 'Together, always', cls: 'tall', a: '#641D32', b: '#D6BE91' },
    { src: 'assets/images/gallery-4.jpg', cap: 'Marigolds and mornings', cls: '', a: '#E0A91F', b: '#F8F1E6' },
    { src: 'assets/images/gallery-5.jpg', cap: 'Little details', cls: 'wide', a: '#392B28', b: '#B99A62' },
    { src: 'assets/images/gallery-6.jpg', cap: 'Blessings', cls: '', a: '#C9A5A0', b: '#641D32' }
  ]
};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Built-in placeholder (inline SVG) so no image is ever broken */
const ph = (a, b, label) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="600" height="800" fill="url(#g)"/><g fill="none" stroke="#F8F1E6" stroke-opacity=".6" stroke-width="2"><circle cx="300" cy="360" r="110"/><circle cx="300" cy="360" r="70"/><path d="M300 470v200M300 560c-50-10-80-40-90-80M300 560c50-10 80-40 90-80"/></g><text x="300" y="740" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="30" fill="#F8F1E6">${label}</text></svg>`);
function setImg(img, src, a, b, label) { img.onerror = () => { img.onerror = null; img.src = ph(a, b, label); }; img.src = src; }

/* ---------- Static content from CONFIG ---------- */
function fillContent() {
  $('#closing').textContent = CONFIG.closing;
  $('#dir').href = CONFIG.mapsUrl;
  setImg($('#heroImg'), CONFIG.heroImage, '#7C263D', '#D6BE91', 'Couple portrait — replace me');
}

/* ---------- Opening letter + audio start ---------- */
function initLetter() {
  const L = $('#letter');
  const open = () => {
    if (L.classList.contains('open')) return;
    L.classList.add('open'); document.body.classList.remove('locked');
    setTimeout(() => L.classList.add('gone'), reduce ? 50 : 2100);
    startMusic();
  };
  $('#seal').addEventListener('click', open);
  $('#skip').addEventListener('click', open);
}

/* ---------- Music ---------- */
const aud = $('#aud'), mus = $('#music');
function initMusic() {
  aud.src = CONFIG.audio; aud.volume = +$('#vol').value;
  aud.addEventListener('error', () => mus.classList.add('off')); // graceful: hide player if file missing
  $('#play').addEventListener('click', () => aud.paused ? startMusic() : aud.pause());
  aud.addEventListener('play', () => { mus.classList.add('on'); $('#play').setAttribute('aria-label', 'Pause music'); });
  aud.addEventListener('pause', () => { mus.classList.remove('on'); $('#play').setAttribute('aria-label', 'Play music'); });
  $('#vol').addEventListener('input', e => aud.volume = +e.target.value);
  $('#mute').addEventListener('click', e => { aud.muted = !aud.muted; e.currentTarget.textContent = aud.muted ? '✕' : '♪'; });
}
function startMusic() { mus.classList.add('show'); aud.play().catch(() => {}); }

/* ---------- Navigation ---------- */
function initNav() {
  const btn = $('#menuBtn'), menu = $('#menu');
  const set = v => { menu.classList.toggle('show', v); btn.setAttribute('aria-expanded', v); };
  btn.addEventListener('click', () => set(!menu.classList.contains('show')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => e.key === 'Escape' && set(false));
  const links = $$('a', menu);
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('on', l.hash === '#' + e.target.id));
  }), { threshold: .4 });
  links.forEach(l => { const s = $(l.hash); s && so.observe(s); });
}

/* ---------- Scroll reveals + gentle parallax ---------- */
function initReveal() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.classList.contains('rv')) e.target.style.transitionDelay = (e.target.dataset.d || 0) + 's';
    io.unobserve(e.target);
  }), { threshold: .2 });
  $$('.rv,.seq').forEach((el, i) => { el.dataset.d = (i % 4) * .08; io.observe(el); });
  if (reduce) return;
  const pl = $$('.botan');
  addEventListener('scroll', () => requestAnimationFrame(() => pl.forEach(p => {
    const r = p.parentElement.getBoundingClientRect(), o = (r.top / innerHeight) * 18;
    p.style.translate = `0 ${o}px`;
  })), { passive: true });
}

/* ---------- Pull-to-unveil date ---------- */
function initReveal2() {
  const card = $('#reveal'), pan = $('#panel');
  let p = 0, drag = false, y0 = 0, moved = 0;
  const H = () => card.clientHeight;
  const set = v => { p = Math.max(0, Math.min(1, v)); pan.style.transform = `translateY(${p * 102}%)`; };
  const finish = () => { card.classList.add('done'); pan.style.transition = 'transform .8s cubic-bezier(.3,.7,.2,1)'; set(1); pan.setAttribute('aria-hidden', 'true'); };
  pan.addEventListener('pointerdown', e => { drag = true; moved = 0; y0 = e.clientY - p * H(); pan.setPointerCapture(e.pointerId); pan.style.transition = 'none'; });
  pan.addEventListener('pointermove', e => { if (!drag) return; moved = Math.max(moved, Math.abs(e.clientY - y0 - p * H())); set((e.clientY - y0) / H()); });
  const end = () => {
    if (!drag) return; drag = false;
    if (p > .45 || moved < 6) finish();            // pulled far enough, or simply tapped (tap fallback)
    else { pan.style.transition = 'transform .5s'; set(0); }
  };
  pan.addEventListener('pointerup', end); pan.addEventListener('pointercancel', end);
  pan.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), finish()));
}

/* ---------- Countdown (absolute IST target, timezone-safe) ---------- */
function initCountdown() {
  const target = new Date(CONFIG.countdownTarget).getTime(), els = {}, last = {};
  $$('#cd b').forEach(b => els[b.dataset.u] = b);
  const tick = () => {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    for (const k in v) if (last[k] !== v[k]) {
      els[k].textContent = String(v[k]).padStart(2, '0'); last[k] = v[k];
      if (!reduce) { els[k].classList.remove('tick'); void els[k].offsetWidth; els[k].classList.add('tick'); }
    }
    if (!s) { $('#cd').hidden = true; $('#cdDone').hidden = false; clearInterval(t); }
  };
  const t = setInterval(tick, 1000); tick();
}

/* ---------- Gallery + lightbox with swipe ---------- */
function initGallery() {
  const grid = $('#grid'), lb = $('#lb'), lbi = $('img', lb), cap = $('figcaption', lb);
  let cur = 0;
  CONFIG.gallery.forEach((g, i) => {
    const f = document.createElement('figure'); f.className = g.cls; f.tabIndex = 0;
    const im = document.createElement('img'); im.loading = 'lazy'; im.alt = g.cap;
    setImg(im, g.src, g.a, g.b, g.cap);
    const c = document.createElement('figcaption'); c.textContent = g.cap;
    f.append(im, c); grid.append(f);
    f.addEventListener('click', () => show(i)); f.addEventListener('keydown', e => e.key === 'Enter' && show(i));
  });
  const show = i => {
    cur = (i + CONFIG.gallery.length) % CONFIG.gallery.length; const g = CONFIG.gallery[cur];
    lbi.alt = g.cap; cap.textContent = g.cap; setImg(lbi, g.src, g.a, g.b, g.cap); lb.hidden = false;
  };
  $('.x', lb).onclick = () => lb.hidden = true; $('.pv', lb).onclick = () => show(cur - 1); $('.nx', lb).onclick = () => show(cur + 1);
  lb.addEventListener('click', e => e.target === lb && (lb.hidden = true));
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') lb.hidden = true; if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
  let x0 = 0;
  lb.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); });
}

/* ---------- Add to calendar (.ics) ----------
   Haldi: 12 Dec 2026, 5:00 PM IST (end assumed 9:00 PM)
   Wedding celebration: 13 Dec 2026 (all-day)
   Muhurat: 14 Dec 2026, 4:00 AM IST (end assumed 6:00 AM)  */
function initCalendar() {
  const esc = s => s.replace(/[,;]/g, m => '\\' + m);
  const loc = esc(`${CONFIG.venue.name}, ${CONFIG.venue.address}`);
  const tz = 'TZID=Asia/Kolkata';
  const ev = (uid, title, start, end, desc, allDay) => [
    'BEGIN:VEVENT', `UID:${uid}@venkatesh-sowmya-wedding`, 'DTSTAMP:20260101T000000Z',
    allDay ? `DTSTART;VALUE=DATE:${start}` : `DTSTART;${tz}:${start}`,
    allDay ? `DTEND;VALUE=DATE:${end}` : `DTEND;${tz}:${end}`,
    `SUMMARY:${esc(title)}`, `LOCATION:${loc}`, `DESCRIPTION:${esc(desc)}`, `URL:${CONFIG.mapsUrl}`, 'END:VEVENT'];
  $('#ics').addEventListener('click', () => {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//EN', 'CALSCALE:GREGORIAN',
      'BEGIN:VTIMEZONE', 'TZID:Asia/Kolkata', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE',
      ...ev('haldi', 'Haldi Ceremony: Venkatesh Prasad & Sowmya', '20261212T170000', '20261212T210000', 'Haldi ceremony, Saturday 12 December 2026, 5:00 PM onwards.'),
      ...ev('wedding', 'Wedding Celebration: Venkatesh Prasad & Sowmya', '20261213', '20261214', 'Wedding celebration, Sunday 13 December 2026. Muhurat is on Monday 14 December 2026 at 4:00 AM.', true),
      ...ev('muhurat', 'Wedding Muhurat: Venkatesh Prasad & Sowmya', '20261214T040000', '20261214T060000', 'Muhurat, Monday 14 December 2026, 4:00 AM.'),
      'END:VCALENDAR'];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    a.download = 'Venkatesh-Sowmya-Wedding.ics'; document.body.append(a); a.click(); a.remove();
  });
}

fillContent(); initLetter(); initMusic(); initNav(); initReveal(); initReveal2(); initCountdown(); initGallery(); initCalendar();
