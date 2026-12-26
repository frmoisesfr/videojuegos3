// «Juegos destacados»: tres máquinas recreativas en 3D. El minijuego activo es HTML de verdad,
// colocado sobre la pantalla de su máquina con la misma perspectiva, así que se puede jugar.
import * as T from './lib/three.js?v=9';
import { redonda, lambert, luces, azar, vivo, mezcla, suave } from './kit3d.js?v=9';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MAQ = [
  { id: 'gravity', nombre: ['GRAVITY', 'SHIFT'], lado: '#1f8bff', lado2: '#0b3fa8', luz: '#ffd23c', rot: '#0a3f9e' },
  { id: 'echo', nombre: ['ECHO', 'RUNNER'], lado: '#8a4dff', lado2: '#2c1470', luz: '#38e0ff', rot: '#190b45' },
  { id: 'photon', nombre: ['PHOTON', 'LAB'], lado: '#ff9a1f', lado2: '#c93f12', luz: '#fff06a', rot: '#6b1c0a' }];

// Transformación CSS que lleva un rectángulo w x h a cuatro puntos de la pantalla (ai, ad, bd, bi)
function homografia(w, h, [a, b, c, d]) {
  const dx1 = b[0] - c[0], dx2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1], den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, i = (dx1 * sy - sx * dy1) / den;
  const m = [(b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w, (d[0] - a[0] + i * d[0]) / h, (d[1] - a[1] + i * d[1]) / h, 0, i / h, 0, 0, 1, 0, a[0], a[1], 0, 1];
  return `matrix3d(${m.map(n => +n.toFixed(7)).join(',')})`;
}

export default async function ({ bucle, lim, esOscuro, salida, estado }) {
  const sec = $('#destacados'), cv = $('#c-arcade'), zona = $('#zona-arcade'), juegos = $$('.mini-juego', sec);
  const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }); r.setClearColor(0, 0);
  const movil = matchMedia('(pointer:coarse)').matches; r.shadowMap.enabled = !movil;
  const s = new T.Scene(), FOV = 24, cam = new T.PerspectiveCamera(FOV, 1, .5, 60), L = luces(s, !movil, 5); L.d.position.set(-2.6, 6, 6);
  s.fog = { isFog: true, name: '', color: new T.Color(), near: 10, far: 16 };
  await document.fonts?.load('900 100px Unbounded').catch(() => {});

  /* Texturas: rótulo luminoso y carátula de la pantalla */
  const imagen = u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u });
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] };
  function rotulo(m) {
    const [c, x] = lienzo(1280, 200), g = x.createLinearGradient(0, 0, 1280, 0); g.addColorStop(0, m.rot); g.addColorStop(.5, m.lado); g.addColorStop(1, m.rot); x.fillStyle = g; x.fillRect(0, 0, 1280, 200);
    x.save(); x.transform(1, 0, -.3, 1, 0, 0); x.fillStyle = m.luz; for (let i = 0; i < 4; i++) { x.globalAlpha = 1 - i * .23; x.fillRect(74 + i * 34, 0, 18, 200); x.fillRect(1250 - i * 34, 0, 18, 200) } x.restore();
    x.transform(1, 0, -.16, 1, 16, 0); x.font = '900 104px Unbounded'; x.letterSpacing = '-7px'; x.textBaseline = 'middle'; const [a, b] = m.nombre, wa = x.measureText(a + ' ').width, wb = x.measureText(b).width, k = Math.min(1, 880 / (wa + wb)); x.translate(640, 106); x.scale(k, k);
    x.shadowColor = '#0008'; x.shadowBlur = 14; x.fillStyle = '#fff'; x.fillText(a, -(wa + wb) / 2, 0); x.fillStyle = m.luz; x.fillText(b, -(wa + wb) / 2 + wa, 0); return tex(c);
  }
  async function caratula(m, asp) {
    const [c, x] = lienzo(Math.round(560 * asp), 560), [f, g] = await Promise.all(['fondo', 'figura'].map(n => imagen(`./media/${m.id}-${n}-s.webp`))), foco = JUEGOS.find(j => j.id === m.id).foco;
    x.fillStyle = '#0a0a18'; x.fillRect(0, 0, c.width, 560); const w = 560 * 2.4, px = lim(c.width / 2 - foco * w, c.width - w, 0); [f, g].forEach(i => i && x.drawImage(i, px, 0, w, 560));
    x.fillStyle = '#0002'; for (let y = 0; y < 560; y += 5) x.fillRect(0, y, c.width, 2); return tex(c);
  }

  /* Máquina. La pantalla mide asp x 1 y su centro está en el origen */
  const PZ = .2, bola = redonda(.13, .13, .13, .065, 6);
  const perfil = [[.62, -.93], [.82, -.88], [.96, -.79], [.96, -.7], [.3, -.555], [.2, .55], [.5, .6], [.56, .66], [.56, .87], [.48, .92]], ATRAS = -.62;
  function lateral(m, gros) {
    const v = [], n = [], col = [], c1 = new T.Color(m.lado), c2 = new T.Color(m.lado2), cl = new T.Color(m.luz), c = new T.Color();
    const cara = (pts, no, tono) => { [0, 1, 2, 0, 2, 3].forEach(i => { v.push(...pts[i]); n.push(...no); c.copy(tono ?? c2).lerp(tono ?? c1, (pts[i][1] + .93) / 1.85); col.push(c.r, c.g, c.b) }) }, x = gros / 2;
    for (let i = 0; i < perfil.length - 1; i++) {
      const [z0, y0] = perfil[i], [z1, y1] = perfil[i + 1], l = Math.hypot(z1 - z0, y1 - y0);
      cara([[x, y0, z0], [x, y0, ATRAS], [x, y1, ATRAS], [x, y1, z1]], [1, 0, 0]); cara([[-x, y0, ATRAS], [-x, y0, z0], [-x, y1, z1], [-x, y1, ATRAS]], [-1, 0, 0]);
      cara([[-x, y0, z0], [x, y0, z0], [x, y1, z1], [-x, y1, z1]], [0, -(z1 - z0) / l, (y1 - y0) / l], cl);
    }
    const [zt, yt] = perfil.at(-1); cara([[-x, yt, zt], [x, yt, zt], [x, yt, ATRAS], [-x, yt, ATRAS]], [0, 1, 0], cl);
    const g = new T.BufferGeometry(); [['position', v], ['normal', n], ['color', col]].forEach(([k, a]) => g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), 3))); return g;
  }
  let asp = 0, maqs = [];
  const sombras = g => g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true });
  function construye(a) {
    asp = a; maqs.forEach(m => { s.remove(m.g); m.g.traverse(o => { if (o.isMesh) { o.geometry !== bola && o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose() } }) });
    maqs = MAQ.map((m, i) => {
      const g = new T.Group(), caja = (w, h, d, x, y, z, mat, rx = 0, rad = .02) => { const o = new T.Mesh(redonda(w, h, d, rad), mat.isMaterial ? mat : lambert(mat)); o.position.set(x, y, z); o.rotation.x = rx; g.add(o); return o };
      const osc = { color: '#17132f' }, W = a + .12, lat = lateral(m, .1), lm = lambert({ vertexColors: true });
      [-1, 1].forEach(k => { const o = new T.Mesh(lat, lm); o.position.x = k * (W / 2 + .05); g.add(o) });
      caja(W, 1.8, .5, 0, 0, -.32, { color: m.lado2 }); // cuerpo
      caja(W, .2, .3, 0, -.83, .5, { color: m.lado2 }); // frontal inferior
      caja(W, .09, .3, 0, .57, .33, osc, .1); // techo de la pantalla
      [-1, 1].forEach(k => caja(.07, 1.06, .1, k * (a / 2 + .035), 0, PZ - .02, osc)); caja(W, .07, .1, 0, -.535, PZ - .02, osc);
      const pant = new T.Mesh(new T.PlaneGeometry(a, 1), new T.MeshBasicMaterial({ color: '#fff' })); pant.position.z = PZ; g.add(pant); caratula(m, a).then(t => { pant.material.map = t; pant.material.needsUpdate = true });
      const rot = new T.Mesh(new T.PlaneGeometry(W, .24), new T.MeshBasicMaterial({ map: rotulo(m) })); rot.position.set(0, .765, .551); g.add(rot); caja(W, .3, .5, 0, .765, .29, osc);
      // Panel de mandos inclinado
      const ang = Math.atan2(.145, .66), panel = new T.Group(); panel.position.set(0, -.628, .63); panel.rotation.x = ang; g.add(panel);
      const pon = (geo, mat, x, y, z, e = 1) => { const o = new T.Mesh(geo, lambert(mat)); o.position.set(x, y, z); if (e.length) o.scale.set(...e); else o.scale.setScalar(e); panel.add(o); return o };
      pon(redonda(W, .06, .68, .02), { color: '#221c46' }, 0, -.04, 0); pon(redonda(W * .94, .02, .5, .01), { color: m.lado }, 0, -.005, 0);
      const palanca = new T.Group(); palanca.position.set(-a * .3, 0, .02); panel.add(palanca); const base = pon(bola, { color: '#17132f' }, -a * .3, 0, .02, [1.5, .3, 1.5]);
      const vara = new T.Mesh(redonda(.03, .17, .03, .012), lambert({ color: '#d8dcf2' })); vara.position.y = .08; const pomo = new T.Mesh(bola, lambert({ color: '#ff3d5e', emissive: '#5a0012' })); pomo.position.y = .19; pomo.scale.setScalar(1.12); palanca.add(vara, pomo);
      const bots = ['#c1ff46', '#ffd23c', '#ff5b8a', '#4cc9ff', '#ffffff', '#b98bff'].map((c, k) => { pon(bola, { color: '#17132f' }, a * .12 + (k % 3) * .17, 0, (k > 2 ? .11 : -.09) - (k % 3) * .02, [1.12, .2, 1.12]); const o = pon(bola, { color: c, emissive: c, emissiveIntensity: .25 }, a * .12 + (k % 3) * .17, .02, (k > 2 ? .11 : -.09) - (k % 3) * .02, [.85, .42, .85]); o.p = 0; return o });
      sombras(g); s.add(g); return { g, m, pant, palanca, bots, d: 0, col: new T.Color(m.lado), luz: new T.Color(m.luz) };
    });
  }

  /* Suelo de cubos que ondula con el color del juego, y píxeles que suben */
  const NX = movil ? 26 : 40, NZ = 17, CEL = .42, suelo = new T.InstancedMesh(redonda(1, 1, 1, .09), lambert(), NX * NZ); suelo.frustumCulled = false; suelo.receiveShadow = true; s.add(suelo);
  const NPX = 46, pix = new T.InstancedMesh(redonda(1, 1, 1, .1), new T.MeshBasicMaterial(), NPX); pix.frustumCulled = false; s.add(pix);
  const base = new T.Color(), cima = new T.Color(MAQ[0].lado), C = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3();
  const tema = () => { const o = esOscuro(); base.set(o ? '#1b1c2b' : '#e4e3f6'); s.fog.color.set(o ? '#090a10' : '#f6f7fc'); L.h.intensity = o ? 1.25 : 1.8 }; tema(); document.addEventListener('tema', tema);

  let W = 0, H = 0, D = 10, ew = 0, eh = 0, ZX = 0, ZY = 0, ppu = 1;
  function medir() {
    const b = sec.getBoundingClientRect(), z = zona.getBoundingClientRect(), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || !z.width) return; W = w; H = h;
    const a = z.width < 620 ? lim((z.width - 28) / Math.max(200, z.height - 92) * .86, 1.02, 1.5) : 1.56; if (Math.abs(a - asp) > .04) construye(a);
    r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setSize(w, h, false); ppu = Math.min(z.width / (asp + .44), z.height / 1.98);
    D = H / (2 * Math.tan(FOV * Math.PI / 360) * ppu); cam.aspect = w / h; ZX = z.left - b.left + z.width / 2; ZY = z.top - b.top + z.height / 2 - (cv.offsetTop || 0); cam.setViewOffset(W, H, W / 2 - ZX, H / 2 - ZY, W, H);
    ew = Math.round(asp * ppu); eh = Math.round(ppu); juegos.forEach(j => { j.style.width = ew + 'px'; j.style.height = eh + 'px' }); s.fog.near = D + 1.4; s.fog.far = D + 6.4;
  }
  sec.classList.add('en3d'); estado.modo3d = true; estado.pinta(); medir(); new ResizeObserver(medir).observe(cv); new ResizeObserver(medir).observe(zona);

  let mx = 0, my = 0, cx = 0, cy = 0, giro = estado.act, golpe = 9; const fino = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (fino) { sec.addEventListener('pointermove', e => { const b = sec.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - .5; my = (e.clientY - b.top) / b.height - .5 }); sec.addEventListener('pointerleave', () => mx = my = 0) }
  let pulsa = 0; juegos.forEach(j => j.addEventListener('pointerdown', () => { const m = maqs[estado.act]; m.bots[pulsa++ % 6].p = 1; golpe = 0 }));
  estado.alCambiar = () => { golpe = 0 };
  // Al tocar una máquina de los lados, pasa al frente
  sec.addEventListener('click', e => { if (e.target.closest('a,button,.mini-juego,.info')) return; const b = zona.getBoundingClientRect(); if (e.clientY < b.top || e.clientY > b.bottom) return; const x = (e.clientX - b.left - b.width / 2) / (ppu * (asp / 2 + .2)); if (Math.abs(x) > 1) estado.ir(estado.act + Math.sign(x)) });

  const esq = [[-1, 1], [1, 1], [1, -1], [-1, -1]], v3 = new T.Vector3();
  bucle(cv, (dt, t) => {
    if (!W) return; const entra = suave((salida() - .3) / .7), b = sec.getBoundingClientRect(), fuera = lim(-b.top / Math.max(1, b.height), 0, 1);
    // Camino más corto alrededor del círculo
    let dif = estado.act - giro; dif -= Math.round(dif / 3) * 3; giro = Math.abs(dif) < .0006 ? estado.act : giro + dif * (1 - Math.exp(-dt * 5.2));
    cx = vivo(cx, mx, dt, 4); cy = vivo(cy, my, dt, 4); golpe += dt;
    cam.position.set(cx * 1.5, .32 - cy * .5 + fuera * 1.6, D + (1 - entra) * 5); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    const mov = Math.min(1, Math.abs(dif) * 3);
    maqs.forEach((m, i) => {
      let d = i - giro; d -= Math.round(d / 3) * 3; d += (1 - entra) * (1.2 + i * .3); const a = d * Math.PI * 2 / 3, sal = Math.sin(a), at = 1 - Math.cos(a);
      m.g.position.set(sal * (asp * .5 + .66), Math.abs(Math.sin(a)) * .05 + (1 - entra) * -1.2 + Math.sin(t * 1.1 + i * 2) * .008, -at * 1.6); m.g.rotation.set(0, -sal * .5, 0); m.g.updateMatrixWorld();
      m.palanca.rotation.set(cy * .7 + Math.sin(t * 2.3 + i) * .08, 0, -cx * .9 + Math.sin(t * 1.7 + i * 2) * .1); m.bots.forEach((o, k) => { o.p = Math.max(0, o.p - dt * 4); o.position.y = .02 - o.p * .022; o.material.emissiveIntensity = .22 + o.p * 1.2 + Math.max(0, Math.sin(t * 2.4 - k * .9)) * .35 });
      // El HTML del minijuego sigue a su pantalla
      const j = juegos[i], ve = i === estado.act && Math.abs(a) < .6 && entra > .6; j.classList.toggle('encendida', ve);
      m.pant.material.color.setScalar(i === estado.act ? 1 : esOscuro() ? .62 : .82);
      if (i === estado.act) j.style.transform = homografia(ew, eh, esq.map(([x, y]) => { v3.set(x * asp / 2, y / 2, PZ + .004).applyMatrix4(m.g.matrixWorld).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H] }));
    });
    cima.lerp(maqs[estado.act].col, Math.min(1, dt * 4));
    let k = 0; Q.set(0, 0, 0, 1); for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
      const px = (x - (NX - 1) / 2) * CEL, pz = 1.7 - z * CEL, l = Math.hypot(px, pz), o = l - golpe * 5.5, on = Math.exp(-o * o * 1.4) * Math.max(0, 1 - golpe * .55), y = Math.sin(px * 1.1 + t * 1.1) * Math.cos(pz * 1.3 - t * .8), lejos = suave((l - 1.4) / 1.8);
      const h = y * .13 * lejos + on * .3 * (.35 + lejos); M.compose(P.set(px, -1.16 + h, pz), Q, S.set(CEL * .95, CEL * .95, CEL * .95)); suelo.setMatrixAt(k, M); suelo.setColorAt(k++, C.copy(base).lerp(cima, lim(on * .9 + Math.max(0, y) * .42 * lejos + (azar(k) > .95 ? .35 : 0), 0, 1)));
    }
    suelo.instanceMatrix.needsUpdate = suelo.instanceColor.needsUpdate = true;
    for (let i = 0; i < NPX; i++) { const f = (azar(i) + t * (.03 + azar(i + 50) * .05)) % 1, e = (.03 + azar(i + 9) * .06) * Math.sin(f * Math.PI); Q.setFromEuler(E.set(t * azar(i + 3), t * azar(i + 4), 0)); M.compose(P.set((azar(i + 20) - .5) * 8 + mov * Math.sin(i) * .3, -1 + f * 3.2, -.9 - azar(i + 30) * 3), Q, S.setScalar(e)); pix.setMatrixAt(i, M); pix.setColorAt(i, i % 3 ? cima : maqs[estado.act].luz) }
    pix.instanceMatrix.needsUpdate = pix.instanceColor.needsUpdate = true;
    r.render(s, cam);
  });
  cv.addEventListener('webglcontextlost', () => { sec.classList.remove('en3d'); estado.modo3d = false; juegos.forEach(j => j.removeAttribute('style')); estado.pinta() });
}
