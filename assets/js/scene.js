// Il Quest 3 e la camera che gli gira attorno fino a entrare nella lente.
// Le lenti sono "buchi" trasparenti nel canvas: sotto c'è il video del primo mondo (HTML),
// quindi quando la camera ci entra dentro il passaggio al video a tutto schermo non si vede.
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, Vector3, Group, DirectionalLight, NeutralToneMapping,
  SRGBColorSpace, CanvasTexture, Mesh, CircleGeometry, ShaderMaterial, MeshBasicMaterial, PlaneGeometry, BoxGeometry, BackSide, DoubleSide,
  GLTFLoader, MeshoptDecoder
} from './three.bundle.js';

const LENS = { x: .315, y: -.27, z: .62, r: .27 };
const BACK = { light: ['#f3f3f5', '#fbfbfc', '#dcdce2'], dark: ['#101014', '#17171d', '#2b2b35'] };

// t, azimut°, elevazione°, distanza, bersaglio, spostamento a schermo [desktop x,y] [telefono x,y]
const KEYS = [
  [0,    -30, 13, 7.6, [0, 0, 0],            [0, .15],   [0, .08]],
  [.05,  -24, 11, 7.4, [0, 0, 0],            [0, .14],   [0, .08]],
  [.19,   24, -3, 5.2, [0, 0, .5],           [.2, 0],    [0, -.12]],
  [.26,   34, -1, 5.0, [0, 0, .5],           [.2, 0],    [0, -.12]],
  [.38,   90,  5, 6.6, [0, 0, 0],            [-.22, 0],  [0, -.12]],
  [.45,  100,  8, 6.5, [0, 0, 0],            [-.22, 0],  [0, -.12]],
  [.57,  142, 15, 6.4, [0, 0, 0],            [.2, 0],    [0, -.12]],
  [.64,  150, 17, 6.3, [0, 0, 0],            [.2, 0],    [0, -.12]],
  [.75,  180, 24, 6.0, [0, -.05, 0],         [0, -.1],   [0, -.12]],
  [.81,  180, 25, 5.4, [0, -.1, 0],          [0, -.1],   [0, -.12]],
  [.905, 180, 21, 1.5, [LENS.x, LENS.y, LENS.z], [0, 0], [0, 0]],
  [1,    180,  0, .06, [LENS.x, LENS.y, LENS.z], [0, 0], [0, 0]],
];
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const rad = Math.PI / 180;
const UP = new Vector3(0, 1.5, 0);

// Studio fotografico: pareti chiare e tre pannelli luminosi, usato solo per i riflessi.
function studio(renderer) {
  const s = new Scene();
  const box = (w, h, d, c, x, y, z) => { const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: c, side: DoubleSide })); m.position.set(x, y, z); s.add(m); return m; };
  const room = new Mesh(new BoxGeometry(20, 12, 20), new MeshBasicMaterial({ color: 0x8c8c94, side: BackSide })); s.add(room);
  const hot = (m, k) => m.material.color.multiplyScalar(k);
  hot(box(9, .1, 9, 0xffffff, 0, 5.6, 0), 5);
  hot(box(.1, 6, 7, 0xf2f5ff, -9, 1.5, 3), 3.2);
  hot(box(.1, 6, 7, 0xfff4ea, 9, 1.5, -3), 2.6);
  hot(box(12, 7, .1, 0xffffff, 0, 1, 9.5), 1.35);
  hot(box(12, 7, .1, 0xffffff, 0, 1, -9.5), 1.2);
  box(20, .1, 20, 0xa8a8b0, 0, -5.8, 0);
  const g = new PMREMGenerator(renderer), rt = g.fromScene(s, .03);
  g.dispose();
  return rt.texture;
}

function backdrop(theme) {
  const [top, mid, low] = BACK[theme];
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, top); g.addColorStop(.55, mid); g.addColorStop(1, low);
  x.fillStyle = g; x.fillRect(0, 0, 64, 256);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export async function createScene(canvas, { touch, onRestore }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const scene = new Scene();
  const backs = { light: backdrop('light'), dark: backdrop('dark') };
  scene.background = backs.light;
  scene.environment = studio(renderer);
  scene.environmentIntensity = .68;
  // i telefoni buttano via la scena quando si cambia app: al ritorno si rifanno i riflessi e si ridisegna
  canvas.addEventListener('webglcontextrestored', () => { scene.environment = studio(renderer); resize(); onRestore?.(); });
  const key = new DirectionalLight(0xffffff, 1.5); key.position.set(-3, 5, 4); scene.add(key);
  // luce che segue la camera: la faccia inquadrata resta sempre bianca
  const fill = new DirectionalLight(0xffffff, .75); scene.add(fill, fill.target);

  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(new URL('../model/quest3.glb', import.meta.url).href);
  const rig = new Group();
  gltf.scene.scale.multiplyScalar(10);
  gltf.scene.traverse(o => { if (o.isMesh) o.material.map && (o.material.map.anisotropy = 4); });
  rig.add(gltf.scene);
  scene.add(rig);

  // le due lenti
  const hole = new ShaderMaterial({
    uniforms: { open: { value: 0 }, soft: { value: 1 } }, side: DoubleSide, transparent: false, toneMapped: false,
    vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float open,soft;
      void main(){float r=length(u);
        float rim=smoothstep(.62,1.,r)*soft;
        float a=1.-open*(1.-rim);
        vec3 c=vec3(.018,.018,.026)+vec3(.05,.06,.1)*smoothstep(.75,.0,distance(u,vec2(-.3,.45)));
        gl_FragColor=vec4(c*a,a);}`,
  });
  const disc = new CircleGeometry(LENS.r, 56);
  for (const s of [-1, 1]) {
    const m = new Mesh(disc, hole);
    m.position.set(LENS.x * s, LENS.y, LENS.z);
    m.rotation.y = Math.PI;
    rig.add(m);
  }

  // ombra a terra, solo un disco sfumato
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sg = sc.getContext('2d'), gr = sg.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(30,30,50,.34)'); gr.addColorStop(.5, 'rgba(30,30,50,.12)'); gr.addColorStop(1, 'rgba(30,30,50,0)');
  sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
  const shadow = new Mesh(new PlaneGeometry(4.2, 4.6), new MeshBasicMaterial({ map: new CanvasTexture(sc), transparent: true, depthWrite: false, toneMapped: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.35; scene.add(shadow);

  const cam = new PerspectiveCamera(30, 1, .01, 60);
  let w = 1, h = 1;
  const tgt = new Vector3();

  function setTheme(t) {
    scene.background = backs[t];
    // nel buio meno luce diffusa: il bianco resta bianco ma si leggono i volumi
    scene.environmentIntensity = t === 'dark' ? .5 : .68;
    fill.intensity = t === 'dark' ? .55 : .75;
  }

  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.75 : 2));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
  }

  function render(p, mx, my, time) {
    let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const lin = Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0])));
    // nel tuffo finale niente soste: velocità continua fra gli ultimi due tratti
    const k = i === KEYS.length - 3 ? lin * lin : i === KEYS.length - 2 ? 1 - (1 - lin) * (1 - lin) : ease(lin);
    const az = lerp(a[1], b[1], k) * rad, el = lerp(a[2], b[2], k) * rad;
    const dive = Math.min(1, Math.max(0, (p - .81) / .095));
    const portrait = cam.aspect < 1;
    // in verticale serve più distanza perché il visore stia nella larghezza
    const fit = portrait ? lerp(Math.max(1, 1.02 / cam.aspect), 1, dive) : 1;
    const d = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), k)) * fit;
    tgt.set(lerp(a[4][0], b[4][0], k), lerp(a[4][1], b[4][1], k), lerp(a[4][2], b[4][2], k));
    cam.position.set(tgt.x + Math.sin(az) * Math.cos(el) * d, tgt.y + Math.sin(el) * d, tgt.z + Math.cos(az) * Math.cos(el) * d);
    cam.lookAt(tgt);
    fill.position.copy(cam.position).add(UP); fill.target.position.copy(tgt);
    const f = portrait ? 6 : 5;
    cam.setViewOffset(w, h, -lerp(a[f][0], b[f][0], k) * w, -lerp(a[f][1], b[f][1], k) * h, w, h);

    const free = 1 - dive;
    rig.rotation.set(my * .07 * free, mx * .16 * free, 0);
    rig.position.y = touch ? 0 : Math.sin(time * 1.1) * .035 * free;
    shadow.material.opacity = free * Math.min(1, Math.max(0, (el - .015) * 9)) /* di taglio si vedrebbe una riga netta */;

    hole.uniforms.open.value = ease(Math.min(1, Math.max(0, (p - .67) / .08)));
    hole.uniforms.soft.value = 1 - Math.min(1, Math.max(0, (p - .92) / .065));
    renderer.render(scene, cam);
  }
  return { render, resize, setTheme };
}
