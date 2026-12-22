// Portfolio: lingua, video "pigri", riflessi del vetro e scena 3D guidata dallo scroll.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (v, a, b) => clamp((v - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

// Le animazioni partono sempre: molti telefoni le segnalano come "disattivate" solo per il risparmio energetico.
// A chi le ha disattivate mostriamo però il pulsante .motion per fermarle (e poi per riaccenderle).
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let motionPref = null; try { motionPref = localStorage.getItem('portfolio-motion'); } catch {}
const reduced = calm && motionPref === 'off';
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
    if (!v.src) v.src = `assets/video/${v.dataset.clip}${small && !('one' in v.dataset) ? '-s' : ''}.mp4`;
    v.play().catch(() => { v._on = false; });
  } else v.pause();
}
const freeVideos = new IntersectionObserver(es => es.forEach(e => play(e.target, e.isIntersecting)), { threshold: .25 });
// risparmio energetico: se l'avvio automatico è bloccato, si riprova al primo tocco
addEventListener('touchend', () => $$('video').forEach(v => {
  if (v._want && v.paused) v.play().then(() => { v._on = true; }).catch(() => {});
}), { passive: true });
$$('.card video, .phone video, .blender video, .contact video').forEach(v => freeVideos.observe(v));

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

if (small) $$('video[data-poster-s]').forEach(v => { v.poster = v.dataset.posterS; });

/* ------------------------------------------------ sezioni che avanzano con lo scroll: --p da 0 a 1 */
{
  const parts = $$('[data-p]').map(el => ({ el, spin: 'spin' in el.dataset, p: -1, seen: false, drag: 0 }));
  let on = false, last = 0;
  const goal = el => {
    if (reduced) return 1;
    const r = el.getBoundingClientRect();
    return ramp(innerHeight - (r.top + r.height / 2), 0, innerHeight * .47);
  };
  const paint = o => {
    if (!o.spin) return o.el.style.setProperty('--p', o.p.toFixed(4));
    const f = ((Math.round(o.p * 26 - 13 + o.drag) % 36) + 36) % 36; // 36 fotogrammi, griglia 6x6; dritto quando è al centro
    o.el.style.backgroundPosition = `${f % 6 * 20}% ${Math.floor(f / 6) * 20}%`;
  };
  const tick = t => {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    let busy = false;
    parts.forEach(o => {
      if (!o.seen) return;
      const g = o.spin && !reduced ? ramp(innerHeight - o.el.getBoundingClientRect().top, 0, innerHeight + o.el.offsetHeight) : o.spin ? .5 : goal(o.el);
      if (o.p < 0 || Math.abs(g - o.p) < .001) o.p = g; else { o.p += (g - o.p) * (1 - Math.exp(-dt * 8)); busy = true; }
      paint(o);
    });
    if (busy) requestAnimationFrame(tick); else on = false;
  };
  const go = () => { if (!on) { on = true; requestAnimationFrame(tick); } };
  const io = new IntersectionObserver(es => { es.forEach(e => {
    const o = parts.find(x => x.el === e.target); o.seen = e.isIntersecting;
    if (o.seen) o.el.classList.add('near');
  }); go(); }, { rootMargin: '30% 0px' });
  parts.forEach(o => {
    io.observe(o.el);
    if (!o.spin) return;
    let x = null;
    o.el.addEventListener('pointerdown', e => { x = e.clientX; o.el.setPointerCapture(e.pointerId); });
    o.el.addEventListener('pointermove', e => { if (x === null) return; o.drag -= (e.clientX - x) / 11; x = e.clientX; paint(o); });
    ['pointerup', 'pointercancel'].forEach(n => o.el.addEventListener(n, () => { x = null; }));
    o.el.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { o.drag += d; paint(o); e.preventDefault(); } });
  });
  addEventListener('scroll', go, { passive: true });
  addEventListener('resize', go);
}

/* ------------------------------------------------ frecce dello scaffale */
const shelf = $('#shelf');
$$('.arrows button').forEach(b => b.onclick = () =>
  shelf.scrollBy({ left: b.dataset.dir * (shelf.firstElementChild.offsetWidth + 20), behavior: reduced ? 'auto' : 'smooth' }));

/* ------------------------------------------------ tono della barra (chiaro/scuro) */
const toned = $$('[data-tone-section]');
let toneKey = '';
const toneNow = () => toned.reduce((t, s) => s.getBoundingClientRect().top < 44 ? s.dataset.toneSection : t, '');
function setTone(stageTone, over = toneNow()) {
  const t = over || stageTone;
  // nel tema scuro le sezioni "chiare" sono scure anche loro
  const dark = root.dataset.theme === 'dark', key = t + dark;
  if (toneKey !== key) {
    toneKey = key;
    document.body.dataset.tone = dark ? 'dark' : t;
    $('meta[name=theme-color]').content = t === 'dark' ? '#08080b' : dark ? '#101014' : '#f3f3f5';
  }
}

/* ================================================ SCENA ================================ */
const stage = $('#stage'), stageCanvas = $('#scene');
const worlds = $$('[data-world]').map(el => ({ el, video: $('video', el), card: $('.world-card', el) }));
const beats = $$('[data-beat]');

// Lunghezze in "schermi": il viaggio attorno al visore, poi ogni mondo (apertura + sosta).
const TRIP = 6.5, OPEN = .8, HOLD = .75;
const LEN = TRIP + HOLD + (worlds.length - 1) * (OPEN + HOLD) + 1;
// Finestra di visibilità di ogni testo lungo il viaggio (0..1): entra, piena, piena, esce.
const BEATS = [[-1, -1, .04, .10], [.14, .19, .26, .30], [.33, .38, .45, .49], [.52, .57, .64, .68], [.70, .75, .81, .85]];

const hasGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

if (!reduced) live(); else simple();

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
  worlds.forEach(w => {
    w.rim = document.createElement('div'); w.rim.className = 'rim'; w.rim.innerHTML = '<i></i>';
    w.video.after(w.rim);
  });

  // comparsa morbida delle sezioni sotto la scena
  const show = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); show.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.head h2, .phones h2, .phone-row li, .skills-open .wrap > *, .blender-text > *, .print-text > *, .figure, .premiere-head > *, .ai-text, .chat, .msg, .intro > *, .now, .cv > *, .contact-card').forEach(el => { el.dataset.in = ''; show.observe(el); });

  let canvas = stageCanvas;
  let scene3d = null, cur = -1, H = 1, px = 0, py = 0, sx = 0, sy = 0, running = false, last = 0;
  const measure = () => { H = $('#pin').offsetHeight; };
  const target = () => clamp(-stage.getBoundingClientRect().top / H, 0, LEN);

  // Sui telefoni il visore gira come sequenza di fotogrammi: il 3D vero su alcuni non parte o arriva tardi.
  // La stessa sequenza fa da riserva ovunque manchi WebGL.
  const phone = touch && Math.min(innerWidth, innerHeight) < 600;
  const poster = $('.poster');
  let sceneError = '', kind = '';
  const start = (s, k) => { kind = k; scene3d = s; s.setTheme(root.dataset.theme); s.resize(); cur = -1; root.classList.add('ready'); wake(); };
  const frames = () => {
    // un canvas già usato per WebGL non può passare al 2D: se ne mette uno nuovo
    const c = canvas.cloneNode(); canvas.replaceWith(c); canvas = c;
    return import('./seq.js?v=2').then(m => m.createSeq(c, { theme: root.dataset.theme })).then(s => start(s, 'fotogrammi'))
      .catch(err => { sceneError += ' / ' + err; console.warn('Fotogrammi non disponibili:', err); });
  };
  if (phone || !hasGL()) frames();
  else import('./scene.js').then(m => m.createScene(canvas, { touch, onRestore: () => wake() })).then(s => start(s, '3D'))
    .catch(err => { sceneError = String(err); console.warn('Scena 3D non disponibile:', err); frames(); });
  // pagina#info mostra cosa vede il telefono, per capire i problemi a distanza
  if (location.hash === '#info') {
    const b = document.createElement('pre'); b.style.cssText = 'position:fixed;z-index:99;left:8px;right:8px;bottom:8px;margin:0;padding:12px;border-radius:14px;background:#000c;color:#fff;font:13px/1.45 monospace;white-space:pre-wrap;pointer-events:none';
    document.body.append(b);
    setInterval(() => { b.textContent = `animazioni: ${calm ? 'disattivate nel dispositivo' : 'attive'}, scelta: ${motionPref}\nvisore: ${kind || 'in caricamento'} ${sceneError}\nscroll: ${cur.toFixed(2)} / ${LEN.toFixed(1)}, schermo ${innerWidth}x${innerHeight} (${H})\nvideo attivi: ${$$('video').filter(v => !v.paused).map(v => v.dataset.clip)}\n${navigator.userAgent}`; }, 300);
  }
  onTheme = t => { scene3d?.setTheme(t); wake(); };

  // scrive uno stile solo se è cambiato: a ogni fotogramma quasi tutto resta uguale
  const css = (el, k, v) => { const c = el._css ||= {}; if (c[k] !== v) { c[k] = v; el.style[k] = v; } };

  function layout(s, over) {
    const trip = clamp(s / TRIP);
    beats.forEach((b, i) => {
      const [a, c, d, e] = BEATS[i];
      const inn = i ? ease(ramp(trip, a, c)) : 1, out = ease(ramp(trip, d, e));
      const mid = b.matches('.left,.right') && innerWidth > 760 ? '-50%' : '0px';
      css(b, 'opacity', inn * (1 - out));
      css(b, 'visibility', inn * (1 - out) < .01 ? 'hidden' : 'visible');
      css(b, 'transform', `translateY(calc(${mid} + ${(1 - inn) * 46 - out * 46}px))`);
    });
    const inStage = s < LEN - .02, d3 = !!scene3d;
    if (!d3) {
      const wide = innerWidth > 760, k = (a, b) => ease(ramp(trip, a, b));
      const x = wide ? 20 * k(.1, .24) - 40 * k(.34, .47) + 20 * k(.56, .69) : 0;
      const y = -(wide ? 8 : 18) * k(.05, .2), z = 1 + .22 * k(.05, .23) + 3.2 * ramp(trip, .76, .97) ** 2;
      css(poster, 'opacity', 1 - ramp(trip, .86, .97));
      css(poster, 'transform', `translate(-50%,-50%) translate(${x.toFixed(2)}vw,${y.toFixed(2)}vh) perspective(1200px) rotateY(${(26 * k(.1, .24) - 52 * k(.34, .47) + 26 * k(.56, .69)).toFixed(2)}deg) scale(${z.toFixed(3)})`);
    }
    worlds.forEach((w, i) => {
      const start = i ? TRIP + HOLD + (i - 1) * (OPEN + HOLD) : TRIP - .1 * TRIP;
      const lens = i || !d3; // si apre a cerchio (il primo solo se manca il 3D, altrimenti si entra nella lente)
      const open = i ? ramp(s, start, start + OPEN) : d3 ? 1 : ramp(trip, .84, .98);
      const nextStart = TRIP + HOLD + i * (OPEN + HOLD);
      const covered = i < worlds.length - 1 && s > nextStart + OPEN;
      if (!lens) css(w.rim, 'visibility', 'hidden');
      if (lens) {
        css(w.el, 'visibility', open > 0 && !covered ? 'visible' : 'hidden');
        // la lente si apre dal centro fino a coprire gli angoli
        css(w.el, 'clipPath', open < 1 ? `circle(${(ease(open) * 80).toFixed(2)}vmax at 50% 50%)` : 'none');
        // .999: senza, Chrome crede coperto il mondo sotto e lascia neri gli angoli
        css(w.el, 'opacity', open < 1 ? .999 : 1);
        css(w.rim, 'visibility', open < 1 ? 'inherit' : 'hidden');
        css(w.rim, 'transform', `scale(${ease(open).toFixed(4)})`);
        css(w.video, 'transform', `scale(${lerp(1.35, 1, ease(open)).toFixed(4)})`);
      } else { css(w.el, 'clipPath', 'none'); css(w.el, 'opacity', 1); css(w.video, 'transform', ''); css(w.el, 'visibility', covered || trip < .5 ? 'hidden' : 'visible'); } // prima non deve trasparire dietro al titolo
      const c = i ? ease(ramp(open, .72, 1)) : ease(ramp(trip, .93, .985));
      css(w.card, 'opacity', c);
      css(w.card, 'transform', `translateY(${((1 - c) * 50).toFixed(1)}px)`);
      const near = i ? open > 0 : trip > .5;
      play(w.video, inStage && near && !covered);
    });
    css(canvas, 'visibility', trip >= 1 ? 'hidden' : 'visible');
    setTone(trip > .885 ? 'dark' : 'light', over);
  }

  function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    const k = v => 1 - Math.exp(-dt * v); // stessa morbidezza a 60 e a 120 Hz
    const goal = target(), over = toneNow(); // le misure tutte prima delle modifiche, così il browser non ricalcola la pagina due volte
    if (cur < 0) cur = goal;
    const d = goal - cur;
    cur = Math.abs(d) < .0004 || Math.abs(d) > 2.5 ? goal : cur + d * k(touch ? 20 : 9); // il dito vuole una risposta quasi immediata
    sx += (px - sx) * k(4); sy += (py - sy) * k(4);
    layout(cur, over);
    const visible3d = cur < TRIP;
    if (scene3d && visible3d) scene3d.render(cur / TRIP, sx, sy, t / 1000);
    // il ciclo resta acceso solo se c'è qualcosa che si muove: su telefono a riposo si ferma
    const busy = cur !== goal || (visible3d && !touch && scene3d && !document.hidden);
    if (busy) requestAnimationFrame(frame); else running = false;
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }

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
