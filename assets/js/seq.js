// Il viaggio attorno al visore come sequenza di fotogrammi (WebP con le lenti trasparenti), al posto del 3D.
// La usano i telefoni e chi non ha WebGL. Stessa interfaccia di scene.js: render, resize, setTheme.
// I pacchetti assets/model/quest-<tema>-<0|1>.bin li crea tools/make-seq.cjs partendo da scene.js:
// uint32 quanti, poi per ognuno uint32 numero del fotogramma + uint32 byte, poi i WebP in fila.
// 0 = un fotogramma ogni STEP (arriva subito), 1 = tutti gli altri.
export const N = 132, STEP = 6;
const CLEAN = 30; // fotogramma senza ombra: il suo bordo sinistro è lo sfondo puro
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export async function createSeq(canvas, { theme }) {
  const ctx = canvas.getContext('2d');
  let blobs = [], bmps = new Map(), busy = new Set(), run = 0, last = 0, shown = -1, W = 1, H = 1, bg = null;

  async function pack(t, n, id) {
    const r = await fetch(new URL(`../model/quest-${t}-${n}.bin`, import.meta.url));
    if (!r.ok) throw new Error('fotogrammi: ' + r.status);
    const buf = await r.arrayBuffer(), v = new DataView(buf), k = v.getUint32(0, true);
    if (id !== run) return;
    for (let i = 0, at = 4 + k * 8; i < k; i++) {
      const size = v.getUint32(8 + i * 8, true);
      blobs[v.getUint32(4 + i * 8, true)] = new Blob([new Uint8Array(buf, at, size)], { type: 'image/webp' });
      at += size;
    }
  }
  async function decode(i) {
    if (!blobs[i] || bmps.has(i) || busy.has(i)) return;
    const id = run; busy.add(i);
    try {
      const b = await createImageBitmap(blobs[i]);
      if (id !== run) return b.close();
      bmps.set(i, b);
      if (Math.abs(i - want()) < Math.abs(shown - want()) || shown < 0) draw();
    } finally { if (id === run) busy.delete(i); }
  }
  const want = () => Math.round(clamp(last, 0, 1) * (N - 1));

  async function load(t) {
    const id = ++run;
    await pack(t, 0, id);
    if (id !== run) return;
    const old = bmps; bmps = new Map(); busy = new Set(); shown = -1;
    bg = await createImageBitmap(blobs[CLEAN], 0, 0, 1, (await createImageBitmap(blobs[CLEAN])).height);
    await decode(Math.round(want() / STEP) * STEP); old.forEach(b => b.close());
    for (let i = 0; i < N; i += STEP * 2) decode(i);
    pack(t, 1, id).then(() => id === run && near()).catch(() => {}); // senza il secondo pacchetto gira lo stesso, solo meno fluido
  }
  function near() {
    const i = want();
    for (let d = 0; d <= 5; d++) { decode(i + d); if (d) decode(i - d); }
    // in memoria solo i fotogrammi vicini, più quelli di base per gli scorrimenti veloci
    bmps.forEach((b, k) => { if (k % (STEP * 2) && Math.abs(k - i) > 8) { b.close(); bmps.delete(k); } });
  }
  function draw() {
    const i = want(); let best = -1;
    bmps.forEach((_, k) => { if (best < 0 || Math.abs(k - i) < Math.abs(best - i)) best = k; });
    if (best < 0) return;
    shown = best;
    const b = bmps.get(best), cover = Math.max(W / b.width, H / b.height), wide = W > H;
    // in orizzontale il visore resta intero e i lati si riempiono con lo sfondo; nel tuffo si copre tutto
    const dive = clamp((last - .80) / .08, 0, 1), s = wide ? Math.min(H / b.height * 1.6, cover) * (1 - dive) + cover * dive : cover;
    const w = b.width * s, h = b.height * s;
    const side = wide ? W * .2 * (1 - dive) * (clamp((last - .08) / .1, 0, 1) - 2 * clamp((last - .28) / .1, 0, 1) + 2 * clamp((last - .47) / .1, 0, 1) - clamp((last - .66) / .1, 0, 1)) : 0;
    const x = (W - w) / 2 + side, y = (H - h) / 2 + (wide ? H * .13 * (1 - dive) * clamp((last - .04) / .1, 0, 1) : 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(b, x, y, w, h);
    const f = w * .06 * (1 - dive);
    if (!wide || f < 1 || !bg) return;
    // bordi del fotogramma sfumati (l'ombra a terra può toccarli), poi dietro lo sfondo vuoto a tutta larghezza
    ctx.globalCompositeOperation = 'destination-out';
    for (const [e, k] of [[x, 1], [x + w, -1]]) {
      const g = ctx.createLinearGradient(e, 0, e + f * k, 0);
      g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(k > 0 ? e - 1 : e - f, 0, f + 1, H);
    }
    ctx.globalCompositeOperation = 'destination-over';
    ctx.drawImage(bg, 0, 0, 1, bg.height, 0, y, x + f, h);
    ctx.drawImage(bg, 0, 0, 1, bg.height, x + w - f, y, W - x - w + f, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  function resize() {
    const r = Math.min(devicePixelRatio || 1, 2);
    W = canvas.width = Math.round(canvas.clientWidth * r); H = canvas.height = Math.round(canvas.clientHeight * r);
    draw();
  }
  await load(theme);
  return { resize, render(p) { last = p; near(); draw(); }, setTheme(t) { if (t !== theme) { theme = t; load(t).catch(() => {}); } } };
}
