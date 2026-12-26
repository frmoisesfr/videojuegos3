// Escenas 3D de «Sobre mí»: trayectoria, recorrido por las aulas y habilidades.
// Un solo renderizador dibuja las tres y copia el resultado en cada <canvas> del documento.
import * as T from './lib/three.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const FOV = 15, D = h => h / 2 / Math.tan(FOV * Math.PI / 360);
const azar = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) };
const suave = t => t * t * (3 - 2 * t), rebote = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

// Figuras de cubos: cada letra es un color y cada figura se extruye en profundidad
const COLOR = { v: '#7456e8', l: '#a8ee2c', w: '#f2f3ff', d: '#2b2558', c: '#4cc9ff', o: '#ff9d3c', g: '#3fbf6b', m: '#b7a6ff' };
const FIG = {
  aula1: ['.............', '.....ddd.....', '...ddddddd...', '.vvvvvvvvvvv.', '.vccvvdvvccv.', '.vvvvvdvvvvv.', 'ggggggggggggg'],
  aula2: ['..ddddddddd..', '.vvvvvvvvvvv.', '.vcvcvcvcvcv.', '.vvvvvvvvvvv.', '.mmmmmmmmmmm.', '.mcmcmdmcmcm.', '.mmmmmdmmmmm.', 'ggggggggggggg'],
  aula3: ['......lll....', '......ll.....', '......d......', '.....ddd.....', '.....vwv.....', '..ddddddddd..', '..vcvcvcvcv..', '..vvvvvvvvv..', '.mmmmmmmmmmm.', '.mcmcmdmcmcm.', '.mmmmmdmmmmm.', 'ggggggggggggg'],
  robot: ['......l......', '......d......', '..wwwwwwwww..', '..wdddddddw..', 'lwwdldddldwwl', 'l.wdldddldw.l', '..wdddddddw..', '..wwwwwwwww..', '....ddddd....', '..vvvvvvvvv..', 'w.vvvlllvvv.w', 'w.vvvvvvvvv.w', '...ww...ww...'],
  monitor: ['vvvvvvvvvvvvv', 'vdddddddddddv', 'vddldddwdlddv', 'vdldddwdddldv', 'vddldwdddlddv', 'vdddddddddddv', 'vvvvvvvvvvvvv', '.....mmm.....', '...mmmmmmm...'],
  mando: ['..vvv...vvv..', '.vvvvvvvvvvv.', 'vvwvvvvvvvlvv', 'vwwwvvdvvcvov', 'vvwvvvvvvvmvv', 'vvvvvvvvvvvvv', 'vvvv.....vvvv', 'vvv.......vvv', '.v.........v.'] };

function figura(nombre, lado, fondo) {
  const f = FIG[nombre], an = f[0].length, al = f.length, v = [];
  f.forEach((fila, y) => [...fila].forEach((c, x) => { if (c === '.') return; const p = c === 'g' ? fondo + 2 : fondo; for (let z = 0; z < p; z++) v.push([(x - (an - 1) / 2) * lado, ((al - 1) / 2 - y) * lado, (z - (p - 1) / 2) * lado, COLOR[c]]) }));
  const m = new T.InstancedMesh(new T.BoxGeometry(lado * .94, lado * .94, lado * .94), new T.MeshLambertMaterial(), v.length), c = new T.Color(), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();
  v.forEach((b, i) => m.setColorAt(i, c.set(b[3]))); m.frustumCulled = false; let antes = -1;
  // Los cubos llegan desde fuera y se colocan según avanza el scroll (p de 0 a 1)
  const monta = p => {
    if (Math.abs(p - antes) < .0008) return; antes = p;
    v.forEach((b, i) => {
      const r = azar(i), t = Math.min(1, Math.max(0, (p * 1.55 - r * .55))), k = rebote(t), a = azar(i + 900) * 6.283, l = (1 - k) * (90 + azar(i + 400) * 130), g = (1 - t) * 5;
      P.set(b[0] + Math.cos(a) * l, b[1] + Math.sin(a) * l * .7 + (1 - t) * 24, b[2] + (azar(i + 70) - .5) * l * 2); q.setFromEuler(e.set(g * r, g * azar(i + 5), 0)); S.setScalar(Math.max(.0001, Math.min(1, t * 2.2)));
      m.setMatrixAt(i, M.compose(P, q, S));
    }); m.instanceMatrix.needsUpdate = true;
  };
  const g = new T.Group(); g.add(m); monta(0); return { g, monta };
}

export default async function ({ bucle, lim, esOscuro }) {
  const r = new T.WebGLRenderer({ canvas: document.createElement('canvas'), alpha: true, antialias: true }); r.setClearColor(0, 0); r.setScissorTest(true);
  let bw = 0, bh = 0;
  const luces = s => { const d = new T.DirectionalLight('#fff', 2.5), h = new T.HemisphereLight('#fff', '#8f86c8', 1.75); d.position.set(-.5, .9, 1); s.add(d, h) };
  function vista(cv) {
    const s = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 10, 6000), x = cv.getContext('2d'); luces(s);
    const v = { s, cv, w: 0, h: 0, medida: null };
    const medir = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio, w > 700 ? 1.6 : 2); v.w = w; v.h = h; v.d = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cam.aspect = w / h; cam.position.z = D(h); cam.far = D(h) * 3; cam.updateProjectionMatrix(); v.medida?.() };
    v.empieza = () => { medir(); new ResizeObserver(medir).observe(cv) };
    v.pinta = () => {
      if (!v.w) return; const w = cv.width, h = cv.height; if (w > bw || h > bh) { bw = Math.max(bw, w); bh = Math.max(bh, h); r.setSize(bw, bh, false) }
      r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.clear(); r.render(s, cam); x.clearRect(0, 0, w, h); x.drawImage(r.domElement, 0, bh - h, w, h, 0, 0, w, h);
    }; return v;
  }
  const pasoDe = (el, a = .96, b = .52) => { const q = el.getBoundingClientRect(); return lim((innerHeight * a - q.top) / (innerHeight * (a - b)), 0, 1) };
  const vivo = (k, m, dt) => k + (m - k) * Math.min(1, dt * 7);

  /* Trayectoria: una hélice de cubos se enciende y cada hito gira al alcanzarlo */
  {
    const cv = $('#c-via'), v = vista(cv), ls = $$('#trayectoria li'), N = 150, helice = new T.InstancedMesh(new T.BoxGeometry(6, 6, 6), new T.MeshLambertMaterial(), N * 2); helice.frustumCulled = false;
    const guia = new T.Mesh(new T.BoxGeometry(17, 17, 17), new T.MeshLambertMaterial({ color: '#c1ff46', emissive: '#6fae00' })); v.s.add(helice, guia);
    const chispas = new T.InstancedMesh(new T.BoxGeometry(5, 5, 5), new T.MeshLambertMaterial(), 84); chispas.frustumCulled = false; v.s.add(chispas);
    const caja = async (id, fondo, trazo) => { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, 160, 160); x.strokeStyle = trazo; x.globalAlpha = .35; x.lineWidth = 7; x.strokeRect(5, 5, 150, 150); x.globalAlpha = 1;
      const dentro = document.getElementById(id).innerHTML.replaceAll('currentColor', trazo), im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 24 24">${dentro}</svg>`); await im.decode().catch(() => {}); try { x.drawImage(im, 34, 34, 92, 92) } catch {} const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t };
    const hitos = ls.map((l, i) => { const m = new T.Mesh(new T.BoxGeometry(46, 46, 46), new T.MeshLambertMaterial()); v.s.add(m); return { l, m, k: 0, y: 0, id: $('use', l).getAttribute('href').slice(1) } });
    let colores;
    const tema = async () => { const o = esOscuro(); colores = { a: new T.Color(o ? '#c1ff46' : '#5335c8'), b: new T.Color(o ? '#8f78ff' : '#9d86f5'), n: new T.Color(o ? '#3a3b50' : '#c9c9e0') };
      await Promise.all(hitos.map(async h => { h.si = await caja(h.id, o ? '#c1ff46' : '#5335c8', o ? '#151433' : '#ffffff'); h.no = await caja(h.id, o ? '#26273a' : '#ffffff', o ? '#a9abbc' : '#6b6e8c'); h.m.material.map = h.k > .5 ? h.si : h.no; h.m.material.needsUpdate = true })) };
    await tema(); document.addEventListener('tema', tema);
    v.medida = () => { const b = cv.getBoundingClientRect(); hitos.forEach(h => { const q = h.l.getBoundingClientRect(); h.y = v.h / 2 - (q.top + q.height / 2 - b.top) }) };
    v.empieza(); let av = 0; const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), C = new T.Color();
    bucle(cv, (dt, t) => {
      const b = cv.getBoundingClientRect(), y0 = hitos[0].y, y1 = hitos.at(-1).y, meta = lim(v.h / 2 - (innerHeight * .68 - b.top), y1, y0); av = av || y0; av = vivo(av, meta, dt);
      for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) {
        const f = i / (N - 1), y = y0 + (y1 - y0) * f, a = i * .3 + k * Math.PI + t * .5 + av * .012, on = y >= av - 2, j = i * 2 + k;
        q.setFromEuler(e.set(0, -a, 0)); M.compose(P.set(Math.cos(a) * 14, y, Math.sin(a) * 14), q, S.setScalar(on ? 1 : .5)); helice.setMatrixAt(j, M); helice.setColorAt(j, on ? C.copy(colores.b).lerp(colores.a, f) : colores.n);
      }
      helice.instanceMatrix.needsUpdate = true; helice.instanceColor.needsUpdate = true;
      guia.position.set(0, av, 26); guia.rotation.set(t * 1.6, t * 2.1, 0);
      hitos.forEach((h, i) => {
        const on = av <= h.y + 3 ? 1 : 0; h.k = Math.abs(on - h.k) < .001 ? on : vivo(h.k, on, dt * .6); const mat = h.k > .5 ? h.si : h.no; if (h.m.material.map !== mat) h.m.material.map = mat;
        h.m.position.set(0, h.y, 34); h.m.rotation.set(.3 + Math.sin(t * .8 + i) * .05, -.42 + Math.sin(t * .6 + i * 2) * .1 + h.k * Math.PI * 2, 0); h.m.scale.setScalar(.8 + h.k * .22 + Math.sin(h.k * Math.PI) * .3);
        for (let n = 0; n < 14; n++) { const a = n * 2.4 + i, l = Math.sin(Math.min(1, h.k) * Math.PI) * (30 + azar(n + i * 20) * 22), vis = h.k > .02 && h.k < .985; M.compose(P.set(Math.cos(a) * l, h.y + Math.sin(a) * l, 40 + azar(n) * 20), q, S.setScalar(vis ? 1 : .0001)); chispas.setMatrixAt(i * 14 + n, M); chispas.setColorAt(i * 14 + n, n % 2 ? C.set('#c1ff46') : colores.a) }
      });
      chispas.instanceMatrix.needsUpdate = true; if (chispas.instanceColor) chispas.instanceColor.needsUpdate = true; v.pinta();
    });
  }

  document.documentElement.classList.add('sobre3d');
  // Tres figuras colocadas sobre sus huecos, con un camino opcional entre ellas
  function trio(cv, padre, nombres, camino) {
    const v = vista(cv), hs = $$('.hueco3d', padre), fs = nombres.map(n => { const f = figura(n, 9.5, 4); f.k = 0; v.s.add(f.g); return f });
    const N = 120, ruta = camino && new T.InstancedMesh(new T.BoxGeometry(7, 7, 7), new T.MeshLambertMaterial(), N); if (ruta) { ruta.frustumCulled = false; v.s.add(ruta) }
    const vert = () => fs.length > 1 && Math.abs(fs[0].g.position.x - fs[1].g.position.x) < 30;
    v.medida = () => { const b = cv.getBoundingClientRect(); hs.forEach((h, i) => { const q = h.getBoundingClientRect(); fs[i].g.position.set(q.left + q.width / 2 - b.left - v.w / 2, v.h / 2 - (q.top + q.height / 2 - b.top), 0); const e = Math.min(1, q.width / 190); fs[i].g.scale.setScalar(e) }) };
    v.empieza(); let kr = 0; const M = new T.Matrix4(), q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), C = new T.Color();
    bucle(cv, (dt, t) => {
      fs.forEach((f, i) => { const lado = vert() ? 0 : i * .07; f.k = vivo(f.k, pasoDe(hs[i], .98 - lado, .6 - lado), dt); f.monta(f.k > .996 ? 1 : f.k); f.g.rotation.set(.2, Math.sin(t * .7 + i) * .32 + (1 - suave(f.k)) * 2.6 - .25, 0) });
      if (ruta) {
        const V = vert(); kr = vivo(kr, V ? 0 : pasoDe(hs[0], .9, .4), dt); const a = fs[0].g.position, b = fs[2].g.position;
        for (let i = 0; i < N; i++) { const f = i / (N - 1), x = a.x + (b.x - a.x) * f, cerca = Math.min(...fs.map(o => Math.abs(o.g.position.x - x))), on = f <= kr; P.set(x, a.y - 58 + Math.sin(f * Math.PI * 4) * 12 + (on ? Math.abs(Math.sin(t * 3 - f * 18)) * 3 : 0), -30); M.compose(P, q, S.setScalar(V || cerca < 74 ? .0001 : on ? 1 : .42)); ruta.setMatrixAt(i, M); ruta.setColorAt(i, on ? C.set(i % 6 ? '#7456e8' : '#c1ff46') : C.set(esOscuro() ? '#3a3b50' : '#c9c9e0')) }
        ruta.instanceMatrix.needsUpdate = true; ruta.instanceColor.needsUpdate = true;
      }
      v.pinta();
    });
  }
  trio($('#c-aulas'), $('#aulas'), ['aula1', 'aula2', 'aula3'], true);
  trio($('#c-habs'), $('#habilidades'), ['robot', 'monitor', 'mando'], false);
}
