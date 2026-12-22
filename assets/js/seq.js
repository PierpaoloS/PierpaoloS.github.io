// Il viaggio attorno al visore come sequenza di fotogrammi (WebP con le lenti trasparenti), al posto del 3D.
// La usano i telefoni e chi non ha WebGL. Stessa interfaccia di scene.js: render, resize, setTheme.
// assets/model/quest-<tema>.bin lo crea tools/make-seq.cjs partendo da scene.js:
//   uint32 lunghezza + JSON { W, H, bg: colori dello sfondo dall'alto in basso, f: [[numero, p, x, y, w, h, byte], ...] }, poi i WebP in fila.
// I fotogrammi sono più fitti dove il visore si muove di più, ritagliati sul visore, e in ordine dal più utile
// (uno ogni 16, poi 8, 4...): mentre il file arriva la rotazione c'è già e si fa via via più fluida.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const COARSE = 8, BUDGET = 30e6, JOBS = 3; // BUDGET = pixel tenuti in memoria (4 byte l'uno)

export async function createSeq(canvas, { theme }) {
  const ctx = canvas.getContext('2d');
  let S = null, run = 0, last = 0, dir = 1, W = 1, H = 1, painted = '';

  function load(t) {
    const id = ++run;
    return new Promise((ok, no) => (async () => {
      const r = await fetch(new URL(`../model/quest-${t}.bin`, import.meta.url));
      if (!r.ok) throw new Error('fotogrammi: ' + r.status);
      const rd = r.body.getReader();
      let buf = new Uint8Array(1 << 20), n = 0, end = false;
      const need = async k => {
        while (n < k && !end) {
          const { value, done } = await rd.read();
          if (done) { end = true; break; }
          if (n + value.length > buf.length) { const b = new Uint8Array(Math.max(buf.length * 2, n + value.length)); b.set(buf.subarray(0, n)); buf = b; }
          buf.set(value, n); n += value.length;
        }
        if (n < k) throw new Error('fotogrammi incompleti');
      };
      await need(4);
      const len = new DataView(buf.buffer).getUint32(0, true);
      await need(4 + len);
      const m = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + len)));
      const bg = document.createElement('canvas'); bg.width = 1; bg.height = m.H;
      const g = bg.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, m.H);
      m.bg.forEach((c, i) => gr.addColorStop(i / (m.bg.length - 1), `rgb(${c})`));
      g.fillStyle = gr; g.fillRect(0, 0, 1, m.H);
      const s = { id, W: m.W, H: m.H, bg, f: new Array(m.f.length), px: 0, jobs: 0, ready: () => {
        // il tema nuovo sostituisce il vecchio solo quando ha qualcosa da mostrare
        if (S && S !== s) S.f.forEach(o => o?.bmp?.close());
        S = s; painted = ''; draw(); ok();
      } };
      m.f.forEach(([i, p, x, y, w, h]) => { s.f[i] = { i, p, x, y, w, h, blob: null, bmp: null, busy: false }; });
      let at = 4 + len;
      for (const [i, , , , , , size] of m.f) {
        await need(at + size);
        if (id !== run) return rd.cancel();
        s.f[i].blob = new Blob([buf.slice(at, at + size)], { type: 'image/webp' });
        at += size; pump(s);
      }
    })().catch(no));
  }

  // i due fotogrammi attorno alla posizione attuale e quanto pesa il secondo
  const pair = s => {
    const i = want(s), a = s.f[i].p > last && i ? i - 1 : Math.min(i, s.f.length - 2), A = s.f[a], B = s.f[a + 1];
    return [A, B, clamp((last - A.p) / (B.p - A.p), 0, 1)];
  };
  const want = s => { // fotogramma più vicino alla posizione attuale
    let a = 0, b = s.f.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (s.f[m].p <= last) a = m; else b = m; }
    return last - s.f[a].p < s.f[b].p - last ? a : b;
  };
  // quanto conviene avere pronto un fotogramma: prima i vicini, meglio se davanti; uno ogni COARSE resta per gli scorrimenti veloci
  const cost = (o, i) => { const d = o.i - i; return Math.abs(d) * (d * dir < 0 ? 2 : 1) * (o.i % COARSE ? 1 : .2); };

  function pump(s) {
    if (s.id !== run) return;
    const i = want(s);
    while (s.jobs < JOBS) {
      let best = null, bc = 1e9, far = null, fc = -1;
      for (const o of s.f) {
        const c = cost(o, i);
        if (o.bmp) { if (c > fc) { fc = c; far = o; } } else if (o.blob && !o.busy && c < bc) { bc = c; best = o; }
      }
      if (!best) return;
      if (s.px > BUDGET) { if (!far || fc <= bc) return; far.bmp.close(); far.bmp = null; s.px -= far.w * far.h; continue; }
      const o = best; o.busy = true; s.jobs++; s.px += o.w * o.h;
      createImageBitmap(o.blob).then(b => {
        if (s.id !== run && S !== s) return b.close();
        o.bmp = b;
        if (S !== s) s.ready(); else draw();
      }, () => { o.blob = null; s.px -= o.w * o.h; }).finally(() => { o.busy = false; s.jobs--; pump(s); });
    }
  }

  // somma pesata dei due fotogrammi (sfondo compreso), così anche la trasparenza delle lenti sfuma nel modo giusto
  function blend(A, B, t) {
    const key = A.i + '+' + t.toFixed(3);
    if (key === painted) return;
    painted = key;
    const s = Math.max(W / S.W, H / S.H), x = (W - S.W * s) / 2, y = (H - S.H * s) / 2;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const [o, k] of [[A, 1 - t], [B, t]]) {
      const L = Math.round(x + o.x * s), T = Math.round(y + o.y * s), R = Math.round(x + (o.x + o.w) * s), E = Math.round(y + (o.y + o.h) * s);
      ctx.globalAlpha = k;
      ctx.drawImage(o.bmp, L, T, R - L, E - T);
      const back = (a, u, b, d) => {
        a = Math.max(0, a); u = Math.max(0, u); b = Math.min(W, b); d = Math.min(H, d);
        if (b > a && d > u) ctx.drawImage(S.bg, 0, (u - y) / s, 1, (d - u) / s, a, u, b - a, d - u);
      };
      back(0, 0, W, T); back(0, E, W, H); back(0, T, L, E); back(R, T, W, E);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  // da fermo l'immagine deve essere nitida: la fusione scivola sul fotogramma più vicino
  let rest = 0, timer = 0;
  function settle(t0) {
    const id = timer, step = t => { if (id !== timer) return; rest = clamp((t - t0) / 180, 0, 1); draw(); if (rest < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function draw() {
    if (!S) return;
    const i = want(S); let o = null;
    for (const k of S.f) if (k.bmp && (!o || Math.abs(k.i - i) < Math.abs(o.i - i))) o = k;
    if (!o) return;
    const wide = W > H;
    if (!wide) { // telefono in verticale: si passa da un fotogramma all'altro in continuo, senza scatti
      const [A, B, t0] = pair(S), t = t0 + (Math.round(t0) - t0) * rest;
      if (A.bmp && B.bmp && t > .02 && t < .98) return blend(A, B, t);
      if (A.bmp && B.bmp) o = t < .5 ? A : B;
    }
    const key = o.i + (wide ? '|' + last : '');
    if (key === painted) return;
    painted = key;
    const cover = Math.max(W / S.W, H / S.H);
    // in orizzontale il visore resta intero e i lati si riempiono con lo sfondo; nel tuffo si copre tutto
    const dive = clamp((last - .80) / .08, 0, 1), s = wide ? Math.min(H / S.H * 1.6, cover) * (1 - dive) + cover * dive : cover;
    const k = (a, b) => clamp((last - a) / (b - a), 0, 1);
    const side = wide ? W * .2 * (1 - dive) * (k(.08, .18) - 2 * k(.28, .38) + 2 * k(.47, .57) - k(.66, .76)) : 0;
    const w = S.W * s, h = S.H * s, x = (W - w) / 2 + side, y = (H - h) / 2 + (wide ? H * .13 * (1 - dive) * k(.04, .14) : 0);
    // il riquadro del visore su pixel interi, così non resta una fessura con lo sfondo attorno
    const L = Math.round(x + o.x * s), T = Math.round(y + o.y * s), R = Math.round(x + (o.x + o.w) * s), B = Math.round(y + (o.y + o.h) * s);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(o.bmp, L, T, R - L, B - T);
    const f = wide ? Math.round(w * .06 * (1 - dive)) : 0, fl = f && o.x < 2 ? f : 0, fr = f && o.x + o.w > S.W - 2 ? f : 0;
    if (fl || fr) { // in orizzontale l'ombra può arrivare al bordo del fotogramma: lo si sfuma
      ctx.globalCompositeOperation = 'destination-out';
      for (const [e, d] of [[L, fl], [R, -fr]]) if (d) {
        const g = ctx.createLinearGradient(e, 0, e + d, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
        ctx.fillStyle = g; ctx.fillRect(Math.min(e, e + d), T, Math.abs(d), B - T);
      }
    }
    // lo sfondo va solo attorno al visore: dietro alle lenti si deve vedere il video
    ctx.globalCompositeOperation = 'destination-over';
    const back = (a, t, b, d) => {
      a = Math.max(0, a); t = Math.max(0, t); b = Math.min(W, b); d = Math.min(H, d);
      if (b > a && d > t) ctx.drawImage(S.bg, 0, (t - y) / s, 1, (d - t) / s, a, t, b - a, d - t);
    };
    back(0, 0, W, T); back(0, B, W, H); back(0, T, L + fl, B); back(R - fr, T, W, B);
    ctx.globalCompositeOperation = 'source-over';
  }

  function resize() {
    // oltre la risoluzione dei fotogrammi non c'è altro dettaglio da mostrare: inutile disegnare di più
    const cw = canvas.clientWidth, ch = canvas.clientHeight, r = Math.min(devicePixelRatio || 1, 2, cw < ch ? 780 / cw : 9);
    W = canvas.width = Math.round(cw * r); H = canvas.height = Math.round(ch * r);
    painted = ''; draw();
  }
  await load(theme);
  return {
    resize,
    render(p) { if (p !== last) dir = p > last ? 1 : -1; last = p; rest = 0; clearTimeout(timer); timer = setTimeout(() => settle(performance.now()), 120); draw(); if (S) pump(S); },
    setTheme(t) { if (t !== theme) { theme = t; load(t).catch(() => {}); } },
    get gap() { return S ? Math.min(...S.f.filter(o => o.bmp).map(o => Math.abs(o.i - want(S)))) : -1; }, // per i test
  };
}
