// Portfolio: lingua, video "pigri", riflessi del vetro e scena 3D guidata dallo scroll.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (v, a, b) => clamp((v - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

// Chi ha le animazioni disattivate nel dispositivo vede la pagina ferma, ma può accenderle col pulsante .motion.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let motionPref = null; try { motionPref = localStorage.getItem('portfolio-motion'); } catch {}
const reduced = calm && motionPref !== 'on';
root.classList.toggle('still', reduced);
$$('.motion').forEach(b => {
  b.hidden = !calm || (b.dataset.motion === 'on') !== reduced;
  b.onclick = () => {
    try { localStorage.setItem('portfolio-motion', b.dataset.motion); } catch {}
    scrollTo(0, 0); location.reload();
  };
});
const touch = matchMedia('(pointer: coarse)').matches;

/* ------------------------------------------------ lingua (EN nell'HTML, IT in data-it) */
const tr = $$('[data-it]').map(el => ({ el, en: el.textContent, it: el.dataset.it }));
const langBtn = $('#lang');
function setLang(l) {
  root.lang = l;
  tr.forEach(t => { t.el.textContent = t[l]; });
  langBtn.textContent = l === 'it' ? 'EN' : 'IT';
  langBtn.setAttribute('aria-label', l === 'it' ? 'Switch to English' : "Passa all'italiano");
}
// Lingua e tema seguono il dispositivo finché non si tocca il pulsante.
// Se la scelta torna uguale a quella del dispositivo, si ricomincia a seguirlo.
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v, sys) { try { v === sys ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} },
};
const sysLang = () => (navigator.languages || [navigator.language]).map(l => l.slice(0, 2)).find(l => l === 'it' || l === 'en') || 'en';
setLang(store.get('portfolio-lang') || sysLang());
langBtn.onclick = () => {
  setLang(root.lang === 'it' ? 'en' : 'it');
  store.set('portfolio-lang', root.lang, sysLang());
  themeLabel();
};
addEventListener('languagechange', () => { if (!store.get('portfolio-lang')) { setLang(sysLang()); themeLabel(); } });

/* ------------------------------------------------ tema */
const darkMQ = matchMedia('(prefers-color-scheme: dark)');
const sysTheme = () => darkMQ.matches ? 'dark' : 'light';
const themeBtn = $('#theme');
let onTheme = () => {};
function themeLabel() {
  const d = root.dataset.theme === 'dark';
  themeBtn.setAttribute('aria-label', root.lang === 'it' ? (d ? 'Tema chiaro' : 'Tema scuro') : (d ? 'Light theme' : 'Dark theme'));
}
function setTheme(t) { root.dataset.theme = t; themeLabel(); onTheme(t); }
themeBtn.onclick = () => {
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  store.set('portfolio-theme', root.dataset.theme, sysTheme());
};
darkMQ.addEventListener('change', () => { if (!store.get('portfolio-theme')) setTheme(sysTheme()); });
themeLabel();

/* ------------------------------------------------ video: si caricano solo quando servono */
const small = innerWidth < 800 || navigator.connection?.saveData;
function play(v, on) {
  if (reduced || v._on === on) return;
  v._on = v._want = on;
  if (on) {
    if (!v.src) v.src = `assets/video/${v.dataset.clip}${small ? '-s' : ''}.mp4`;
    v.play().catch(() => { v._on = false; });
  } else v.pause();
}
const freeVideos = new IntersectionObserver(es => es.forEach(e => play(e.target, e.isIntersecting)), { threshold: .25 });
// risparmio energetico: se l'avvio automatico è bloccato, si riprova al primo tocco
addEventListener('touchend', () => $$('video').forEach(v => {
  if (v._want && v.paused) v.play().then(() => { v._on = true; }).catch(() => {});
}), { passive: true });
$$('.card video, .mocap video, .contact video').forEach(v => freeVideos.observe(v));

/* ------------------------------------------------ vetro: riflesso sotto il puntatore */
if (!touch) $$('.glass').forEach(g => {
  g.addEventListener('pointermove', e => {
    const r = g.getBoundingClientRect();
    g.style.setProperty('--mx', e.clientX - r.left + 'px');
    g.style.setProperty('--my', e.clientY - r.top + 'px');
    g.style.setProperty('--shine', 1);
  });
  g.addEventListener('pointerleave', () => g.style.setProperty('--shine', 0));
});

/* ------------------------------------------------ frecce dello scaffale */
const shelf = $('#shelf');
$$('.arrows button').forEach(b => b.onclick = () =>
  shelf.scrollBy({ left: b.dataset.dir * (shelf.firstElementChild.offsetWidth + 20), behavior: reduced ? 'auto' : 'smooth' }));

/* ------------------------------------------------ tono della barra (chiaro/scuro) */
const toned = $$('[data-tone-section]');
let toneKey = '';
function setTone(stageTone) {
  let t = stageTone;
  for (const s of toned) if (s.getBoundingClientRect().top < 44) t = s.dataset.toneSection;
  // nel tema scuro le sezioni "chiare" sono scure anche loro
  const dark = root.dataset.theme === 'dark', key = t + dark;
  if (toneKey !== key) {
    toneKey = key;
    document.body.dataset.tone = dark ? 'dark' : t;
    $('meta[name=theme-color]').content = t === 'dark' ? '#08080b' : dark ? '#101014' : '#f3f3f5';
  }
}

/* ================================================ SCENA ================================ */
const stage = $('#stage'), canvas = $('#scene');
const worlds = $$('[data-world]').map(el => ({ el, video: $('video', el), card: $('.world-card', el) }));
const beats = $$('[data-beat]');

// Lunghezze in "schermi": il viaggio attorno al visore, poi ogni mondo (apertura + sosta).
const TRIP = 5.2, OPEN = .8, HOLD = .75;
const LEN = TRIP + HOLD + (worlds.length - 1) * (OPEN + HOLD) + 1;
// Finestra di visibilità di ogni testo lungo il viaggio (0..1): entra, piena, piena, esce.
const BEATS = [[-1, -1, .05, .12], [.17, .23, .31, .36], [.40, .46, .53, .58], [.63, .69, .76, .81]];

const hasGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

if (!reduced && hasGL()) live(); else simple();

function simple() {
  const o = new IntersectionObserver(es => es.forEach(e => play(e.target, e.isIntersecting)), { threshold: .3 });
  worlds.forEach(w => o.observe(w.video));
  $('#work').style.top = worlds[0].el.offsetTop + 'px';
  const on = () => setTone(worlds[0].el.getBoundingClientRect().top < 44 ? 'dark' : 'light');
  addEventListener('scroll', on, { passive: true }); on();
  onTheme = on;
}

function live() {
  root.classList.add('live');
  root.style.setProperty('--len', LEN);
  $('#work').style.top = `calc(var(--vh) * ${TRIP + .15})`;

  // il bordo della lente per i mondi che si aprono a cerchio
  worlds.slice(1).forEach(w => {
    w.rim = document.createElement('div'); w.rim.className = 'rim'; w.rim.innerHTML = '<i></i>';
    w.video.after(w.rim);
  });

  // comparsa morbida delle sezioni sotto la scena
  const show = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); show.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.head h2, .phones h2, .phone-row li, .mocap-head > *, .mocap video, .ai-text, .chat, .msg, .intro > *, .now, .cv > *, .contact-card').forEach(el => { el.dataset.in = ''; show.observe(el); });

  let scene3d = null, cur = -1, H = 1, px = 0, py = 0, sx = 0, sy = 0, running = false, last = 0;
  const measure = () => { H = $('#pin').offsetHeight; };
  const target = () => clamp(-stage.getBoundingClientRect().top / H, 0, LEN);

  import('./scene.js').then(m => m.createScene(canvas, { touch, onRestore: () => wake() })).then(s => {
    scene3d = s; s.setTheme(root.dataset.theme); s.resize(); cur = -1; root.classList.add('ready'); wake();
  }).catch(err => {
    // niente 3D (rete o GPU): si torna alla pagina semplice
    console.warn('Scena 3D non disponibile:', err);
    dead = true; root.classList.remove('live'); worlds.forEach(w => { w.el.style.cssText = w.card.style.cssText = w.video.style.cssText = ''; });
    beats.forEach(b => { b.style.cssText = ''; }); simple();
  });
  let dead = false;
  onTheme = t => { scene3d?.setTheme(t); wake(); };

  function layout(s) {
    const trip = clamp(s / TRIP);
    beats.forEach((b, i) => {
      const [a, c, d, e] = BEATS[i];
      const inn = i ? ease(ramp(trip, a, c)) : 1, out = ease(ramp(trip, d, e));
      const mid = b.matches('.left,.right') && innerWidth > 760 ? '-50%' : '0px';
      b.style.opacity = inn * (1 - out);
      b.style.visibility = inn * (1 - out) < .01 ? 'hidden' : 'visible';
      b.style.transform = `translateY(calc(${mid} + ${(1 - inn) * 46 - out * 46}px))`;
    });
    const inStage = s < LEN - .02;
    worlds.forEach((w, i) => {
      const start = i ? TRIP + HOLD + (i - 1) * (OPEN + HOLD) : TRIP - .12 * TRIP;
      const open = i ? ramp(s, start, start + OPEN) : 1;
      const nextStart = TRIP + HOLD + i * (OPEN + HOLD);
      const covered = i < worlds.length - 1 && s > nextStart + OPEN;
      if (i) {
        w.el.style.visibility = open > 0 && !covered ? 'visible' : 'hidden';
        // la lente si apre dal centro fino a coprire gli angoli
        w.el.style.clipPath = open < 1 ? `circle(${(ease(open) * 80).toFixed(2)}vmax at 50% 50%)` : 'none';
        // .999: senza, Chrome crede coperto il mondo sotto e lascia neri gli angoli
        w.el.style.opacity = open < 1 ? .999 : 1;
        w.rim.style.visibility = open < 1 ? 'inherit' : 'hidden';
        w.rim.style.transform = `scale(${ease(open).toFixed(4)})`;
        w.video.style.transform = `scale(${lerp(1.35, 1, ease(open)).toFixed(4)})`;
      } else w.el.style.visibility = covered || trip < .5 ? 'hidden' : 'visible'; // prima non deve trasparire dietro al titolo
      const c = i ? ease(ramp(open, .72, 1)) : ease(ramp(trip, .91, .98));
      w.card.style.opacity = c;
      w.card.style.transform = `translateY(${((1 - c) * 50).toFixed(1)}px)`;
      const near = i ? open > 0 : trip > .5;
      play(w.video, inStage && near && !covered);
    });
    canvas.style.visibility = trip >= 1 ? 'hidden' : 'visible';
    setTone(trip > .85 ? 'dark' : 'light');
  }

  function frame(t) {
    if (dead) return;
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    const k = v => 1 - Math.exp(-dt * v); // stessa morbidezza a 60 e a 120 Hz
    const goal = target();
    if (cur < 0) cur = goal;
    const d = goal - cur;
    cur = Math.abs(d) < .0004 || Math.abs(d) > 2.5 ? goal : cur + d * k(9);
    sx += (px - sx) * k(4); sy += (py - sy) * k(4);
    layout(cur);
    const visible3d = cur < TRIP;
    if (scene3d && visible3d) scene3d.render(cur / TRIP, sx, sy, t / 1000);
    // il ciclo resta acceso solo se c'è qualcosa che si muove: su telefono a riposo si ferma
    const busy = cur !== goal || (visible3d && !touch && scene3d && !document.hidden);
    if (busy) requestAnimationFrame(frame); else running = false;
  }
  function wake() { if (!running && !dead) { running = true; requestAnimationFrame(frame); } }

  measure(); wake();
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  let lastW = innerWidth;
  addEventListener('resize', () => {
    // la barra del browser mobile cambia solo l'altezza: non serve ridisegnare tutto
    if (touch && innerWidth === lastW) return;
    lastW = innerWidth; measure(); scene3d?.resize(); wake();
  });
  if (!touch) addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
}
