// Fotografa la scena 3D del Quest e crea i pacchetti usati da assets/js/seq.js. Da rifare se cambiano scene.js o il modello.
// Serve il sito in locale e puppeteer-core:  node make-seq.cjs light|dark CARTELLA_USCITA [http://localhost:5173/]
const fs = require('fs'), P = require('puppeteer-core');
const [,, theme, out, url = 'http://localhost:5173/'] = process.argv;
const N = 132, STEP = 6, W = 720, H = 1560;
(async () => {
  const b = await P.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const p = (await b.pages())[0];
  await p.setViewport({ width: W, height: H, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('errore', e.message)); p.on('console', m => console.log(m.text()));
  await p.goto(url + 'pagina-vuota'); // un 404 qualsiasi: serve solo la stessa origine del sito
  await p.setContent(`<base href="${url}"><body style="margin:0"><canvas id="c" style="display:block;width:${W}px;height:${H}px"></canvas>`);
  await p.evaluate(async (theme, url) => {
    const { createScene } = await import(url + 'assets/js/scene.js');
    window.s = await createScene(document.querySelector('#c'), { touch: true });
    s.setTheme(theme); s.resize(); s.render(0, 0, 0, 0);
    window.o = new OffscreenCanvas(document.querySelector('#c').clientWidth, document.querySelector('#c').clientHeight);
    window.x = o.getContext('2d'); x.imageSmoothingQuality = 'high';
  }, theme, url);
  console.log('scena pronta'); const f = [], T0 = Date.now();
  for (let i = 0; i < N; i++) {
    f.push(Buffer.from(await p.evaluate(async t => {
      s.render(t, 0, 0, 0); x.clearRect(0, 0, o.width, o.height); x.drawImage(document.querySelector('#c'), 0, 0, o.width, o.height);
      const u = new Uint8Array(await (await o.convertToBlob({ type: 'image/webp', quality: .8 })).arrayBuffer());
      let r = ''; for (let k = 0; k < u.length; k += 32768) r += String.fromCharCode(...u.subarray(k, k + 32768)); return btoa(r);
    }, i / (N - 1)), 'base64'));
  }
  console.log('secondi', (Date.now() - T0) / 1000); await b.close();
  for (const n of [0, 1]) {
    const ids = f.map((_, i) => i).filter(i => (i % STEP === 0) === (n === 0)), head = Buffer.alloc(4 + ids.length * 8);
    head.writeUInt32LE(ids.length, 0);
    ids.forEach((id, k) => { head.writeUInt32LE(id, 4 + k * 8); head.writeUInt32LE(f[id].length, 8 + k * 8); });
    fs.writeFileSync(`${out}/quest-${theme}-${n}.bin`, Buffer.concat([head, ...ids.map(i => f[i])]));
    console.log(theme, n, ids.length, 'fotogrammi', Math.round(ids.reduce((a, i) => a + f[i].length, 0) / 1024), 'KB');
  }
})();
