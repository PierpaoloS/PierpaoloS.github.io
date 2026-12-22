// Fotografa la scena 3D del Quest e crea assets/model/quest-<tema>.bin, usato da assets/js/seq.js. Da rifare se cambiano scene.js o il modello.
// Serve il sito in locale e puppeteer-core:  node make-seq.cjs light|dark CARTELLA_USCITA [http://localhost:5173/]
const fs = require('fs'), P = require('puppeteer-core');
const [,, theme, out, url = 'http://localhost:5173/'] = process.argv;
const N = 200, W = 720, H = 1560, Q = .72, QBIG = .55; // QBIG: fotogrammi a tutto schermo del tuffo, passano in un attimo
(async () => {
  const b = await P.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = (await b.pages())[0];
  p.on('pageerror', e => console.log('errore', e.message));
  await p.setViewport({ width: W, height: H, deviceScaleFactor: 2 });
  await p.goto(url + 'pagina-vuota'); // un 404 qualsiasi: serve solo la stessa origine del sito
  await p.setContent(`<base href="${url}"><body style="margin:0"><canvas id="c" style="display:block;width:${W}px;height:${H}px"></canvas>`);
  const { ps, bg } = await p.evaluate(async (theme, url, N, W, H) => {
    const { createScene } = await import(url + 'assets/js/scene.js');
    const c = document.querySelector('#c'); window.s = await createScene(c, { touch: true });
    s.setTheme(theme); s.resize(); s.render(0, 0, 0, 0);
    const mk = (w, h) => { const o = new OffscreenCanvas(w, h), x = o.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return x; };
    window.grab = (x, t) => { s.render(t, 0, 0, 0); const { width: w, height: h } = x.canvas; x.clearRect(0, 0, w, h); x.drawImage(c, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
    window.big = mk(W, H);
    // quanto cambia l'immagine lungo il viaggio: i fotogrammi si mettono a cambiamenti uguali
    const M = 500, t = mk(120, 260), sum = [0]; let a = grab(t, 0);
    for (let i = 1; i < M; i++) { const d = grab(t, i / (M - 1)); let e = 0; for (let k = 0; k < d.length; k++) e += Math.abs(d[k] - a[k]); a = d; sum.push(Math.sqrt(e / d.length)); } // radice: il tuffo cambia tutta l'immagine e si prenderebbe quasi tutti i fotogrammi
    const avg = sum.reduce((x, y) => x + y) / M; for (let i = 1; i < M; i++) sum[i] = sum[i - 1] + sum[i] + avg * .25;
    const ps = []; for (let i = 0, k = 0; i < N; i++) { const g = sum[M - 1] * i / (N - 1); while (k < M - 2 && sum[k + 1] < g) k++; ps.push(Math.min(1, (k + (g - sum[k]) / (sum[k + 1] - sum[k])) / (M - 1))); }
    // sfondo: colonna di sinistra dove non ci sono né ombra né visore
    const d = grab(big, .22); window.col = []; for (let y = 0; y < H; y++) col.push([d[y * W * 4], d[y * W * 4 + 1], d[y * W * 4 + 2]]);
    return { ps, bg: Array.from({ length: 65 }, (_, i) => col[Math.min(H - 1, Math.round(i / 64 * (H - 1)))]) };
  }, theme, url, N, W, H);
  const f = [];
  for (let i = 0; i < N; i++) {
    const r = await p.evaluate(async (t, W, H, Q, QBIG) => {
      const d = grab(big, t); let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const k = (y * W + x) * 4, c = col[y];
        if (d[k + 3] < 253 || Math.abs(d[k] - c[0]) > 1 || Math.abs(d[k + 1] - c[1]) > 1 || Math.abs(d[k + 2] - c[2]) > 1) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
      }
      x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(W, x1 + 5); y1 = Math.min(H, y1 + 5);
      const o = new OffscreenCanvas(x1 - x0, y1 - y0); o.getContext('2d').drawImage(big.canvas, -x0, -y0);
      const u = new Uint8Array(await (await o.convertToBlob({ type: 'image/webp', quality: o.width * o.height > 9e5 ? QBIG : Q })).arrayBuffer());
      let s = ''; for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode(...u.subarray(k, k + 32768));
      return { box: [x0, y0, x1 - x0, y1 - y0], s: btoa(s) };
    }, ps[i], W, H, Q, QBIG);
    f.push({ i, box: r.box, d: Buffer.from(r.s, 'base64') });
  }
  await b.close();
  const order = [], seen = new Set();
  for (const st of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += st) if (!seen.has(i)) { seen.add(i); order.push(i); }
  const head = Buffer.from(JSON.stringify({ W, H, bg, f: order.map(i => [i, +ps[i].toFixed(5), ...f[i].box, f[i].d.length]) }));
  const len = Buffer.alloc(4); len.writeUInt32LE(head.length);
  fs.writeFileSync(`${out}/quest-${theme}.bin`, Buffer.concat([len, head, ...order.map(i => f[i].d)]));
  const mp = f.map(o => o.box[2] * o.box[3] / 1e6), kb = l => Math.round(l.reduce((a, i) => a + f[i].d.length, 0) / 1024);
  console.log(theme, N, 'fotogrammi', kb(order), 'KB, primi 16:', kb(order.slice(0, 16)), 'KB, riquadro medio', (mp.reduce((a, c) => a + c) / N).toFixed(2), 'Mpx, passo massimo', Math.max(...ps.slice(1).map((v, i) => v - ps[i])).toFixed(4));
})();
