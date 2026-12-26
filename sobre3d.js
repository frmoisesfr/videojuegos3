// Escenas 3D de «Sobre mí»: retrato, trayectoria, recorrido por las aulas y habilidades.
// Un solo renderizador dibuja las cuatro y copia el resultado en cada <canvas> del documento.
import * as T from './lib/three.js';
import { MAPA } from './figuras.js?v=7';
import { azar, suave, mezcla, vivo, redonda, lambert, cubos, figura, luces } from './kit3d.js?v=7';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), C = new T.Color(), V = new T.Vector3();
const TAU = Math.PI * 2;

export default async function ({ bucle, lim, esOscuro }) {
  const r = new T.WebGLRenderer({ canvas: document.createElement('canvas'), alpha: true, antialias: true, powerPreference: 'high-performance' }); r.setClearColor(0, 0); r.setScissorTest(true);
  const tactil = matchMedia('(pointer:coarse)').matches; r.shadowMap.enabled = !tactil;
  let bw = 0, bh = 0;
  function vista(cv, fov, alMedir, max = 1.75) {
    const s = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, 1, 700), x = cv.getContext('2d'), v = { s, cam, w: 0, h: 0 };
    const medir = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio, max); cv.width = Math.round(w * d); cv.height = Math.round(h * d); v.w = w; v.h = h; cam.aspect = w / h; cam.updateProjectionMatrix(); alMedir?.(w, h) };
    v.empieza = () => { medir(); new ResizeObserver(medir).observe(cv) };
    // Centra la escena en un punto del lienzo, en píxeles
    v.centra = (px, py) => cam.setViewOffset(v.w, v.h, v.w / 2 - px, v.h / 2 - py, v.w, v.h);
    v.pinta = () => {
      if (!v.w) return; const w = cv.width, h = cv.height; if (w > bw || h > bh) { bw = Math.max(bw, w); bh = Math.max(bh, h); r.setSize(bw, bh, false) }
      r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.clear(); r.render(s, cam); x.clearRect(0, 0, w, h); x.drawImage(r.domElement, 0, bh - h, w, h, 0, 0, w, h);
    };
    return v;
  }
  const niebla = (s, near, far) => { s.fog = { isFog: true, name: '', color: new T.Color(), near, far }; const t = () => s.fog.color.set(esOscuro() ? '#090a10' : '#f6f7fc'); t(); document.addEventListener('tema', t); return s.fog };
  const inst = (s, n, geo, mat = lambert()) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; s.add(m); return m };
  const listo = m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true };
  const caja = redonda(1, 1, 1, .1);
  // Avance de un bloque fijo: 0 cuando se ancla arriba y 1 cuando se suelta
  const avance = el => { const b = el.getBoundingClientRect(); return lim(-b.top / Math.max(1, b.height - innerHeight), 0, 1) };
  document.documentElement.classList.add('sobre3d');

  /* ---------- Retrato: la foto se compone con cubos y reacciona al ratón ---------- */
  await (async () => {
    const caja0 = $('#retrato'), cv = $('#c-retrato'), im = $('img', caja0); im.loading = 'eager'; await im.decode(); caja0.classList.add('con-retrato');
    const NX = 16, NY = 20, v = vista(cv, 26, (w, h) => { D = h / 2 / (Math.tan(13 * Math.PI / 180) * (caja0.clientHeight / NY)); v.cam.position.set(0, 0, D); v.cam.near = 1; v.cam.far = D * 2; v.cam.updateProjectionMatrix() }, 2); let D = 60;
    const t = new T.Texture(im); t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.needsUpdate = true;
    const ip = im.naturalWidth / im.naturalHeight, ex = ip > .8 ? .8 / ip : 1, ey = ip > .8 ? 1 : ip / .8, U = { t: { value: t }, k: { value: 0 }, m: { value: new T.Vector3(0, 0, 0) }, u: { value: 0 }, e: { value: new T.Vector4((1 - ex) / 2, (1 - ey) * .7, ex, ey) }, n: { value: new T.Vector2(NX, NY) } };
    const g = new T.BoxGeometry(1, 1, 1), a = new Float32Array(NX * NY * 2), b = new Float32Array(NX * NY * 3).map((_, i) => azar(i)); for (let y = 0, i = 0; y < NY; y++) for (let x = 0; x < NX; x++) { a[i++] = x - (NX - 1) / 2; a[i++] = y - (NY - 1) / 2 }
    g.setAttribute('iP', new T.InstancedBufferAttribute(a, 2)); g.setAttribute('iR', new T.InstancedBufferAttribute(b, 3));
    const m = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: U, vertexShader: `attribute vec2 iP;attribute vec3 iR;uniform float k,u;uniform vec3 m;uniform vec4 e;uniform vec2 n;varying vec2 vT,vF;varying float vL,vZ;
      mat3 gir(vec3 a,float g){float s=sin(g),c=cos(g),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
      void main(){float d=clamp(k*1.7-.7*(iR.x*.5+(iP.y/n.y+.5)*.5),0.,1.);float q=1.-pow(1.-d,3.);
        mat3 R=gir(normalize(iR-.5+.01),(1.-q)*7.);vec3 c=vec3(iP,0.)+vec3((iR.xy-.5)*vec2(34.,40.),(iR.z-.3)*30.)*(1.-q);
        float h=exp(-dot(iP-m.xy,iP-m.xy)/9.)*m.z;c.z+=h*(2.2+iR.z*3.)+sin(u*1.3+iP.x*.5+iP.y*.4)*.12*q;
        vec3 N=R*normal;vF=iP+(normal.z>.5?position.xy:vec2(0.));vT=e.xy+(vF/n+.5)*e.zw;vZ=q;vL=mix(.45+.35*abs(N.z)+.25*N.y,1.,step(.5,normal.z)*q)+h*.12*normal.z;
        gl_Position=projectionMatrix*viewMatrix*vec4(R*position*min(1.,d*3.)*1.004+c,1.);}`,
      fragmentShader: `uniform sampler2D t;uniform vec2 n;varying vec2 vT,vF;varying float vL,vZ;void main(){vec2 q=abs(vF)-(n*.5-1.7);if(vZ>.96&&length(max(q,0.))>1.7)discard;gl_FragColor=vec4(texture2D(t,vT).rgb*vL,1.);}` }), NX * NY); m.frustumCulled = false; v.s.add(m);
    let mx = 0, my = 0, hv = 0; caja0.addEventListener('pointermove', e => { const q = caja0.getBoundingClientRect(); mx = ((e.clientX - q.left) / q.width - .5) * NX; my = (.5 - (e.clientY - q.top) / q.height) * NY; hv = 1 }); caja0.addEventListener('pointerleave', () => hv = 0);
    v.empieza(); bucle(caja0, (dt, t) => { const q = caja0.getBoundingClientRect(), meta = lim((innerHeight * .98 - q.top) / (innerHeight * .5), 0, 1); U.k.value = Math.max(U.k.value, vivo(U.k.value, meta, dt, 4)); U.u.value = t; const w = U.m.value; w.x = vivo(w.x, mx, dt, 9); w.y = vivo(w.y, my, dt, 9); w.z = vivo(w.z, hv, dt, 5); m.rotation.y = 0; v.cam.position.x = vivo(v.cam.position.x, hv * mx * .5, dt, 5); v.cam.lookAt(0, 0, 0); v.pinta() });
  })().catch(e => { $('#retrato').classList.remove('con-retrato'); console.warn(e) });

  /* ---------- Trayectoria: una torre en espiral que un robot sube con el scroll ---------- */
  {
    const cv = $('#c-via'), car = $('.carrera'), zona = $('.carrera-z'), ls = $$('#trayectoria li'), N = ls.length, riel = $('#riel'), R = 9.5, GIRO = 1.12, SUBE = 5.2, PASOS = 9;
    riel.innerHTML = ls.map(l => `<button type="button" aria-label="${$('h4', l).textContent}" title="${$('h4', l).textContent}">${$('.hito', l).innerHTML}</button>`).join('');
    const bs = $$('button', riel), DE = .06, HASTA = .94, aP = f => lim((f - DE) / (HASTA - DE), 0, 1) * (N - 1);
    bs.forEach((b, i) => b.onclick = () => { const q = zona.getBoundingClientRect(); scrollTo({ top: q.top + scrollY + (q.height - innerHeight) * (DE + (HASTA - DE) * i / (N - 1)), behavior: 'smooth' }) });
    const v = vista(cv, 30), L = luces(v.s, !tactil, 13), nb = niebla(v.s, 30, 52), pos = (p, rad, y = 0) => P.set(Math.sin(p * GIRO) * rad, p * SUBE + y, Math.cos(p * GIRO) * rad);
    // Peldaños entre etapas
    const NP = (N - 1) * PASOS, pel = inst(v.s, NP, redonda(1, 1, 1, .12)); pel.castShadow = pel.receiveShadow = true;
    // Isla de cada etapa: un disco de losetas con su figura encima
    const los = []; for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) < 3.4) los.push([x, z]);
    const islas = ['matraz', 'chip', 'birrete', 'diploma', 'microscopio', 'pizarra'].map((n, i) => {
      const g = new T.Group(), f = figura(n, .4, 3), d = new T.InstancedMesh(redonda(1, 1, 1, .1), lambert(), los.length); d.castShadow = d.receiveShadow = true; d.frustumCulled = false; g.add(d, f.g); f.g.position.set(0, .15, -.5); v.s.add(g); g.rotation.y = i * GIRO; pos(i, R); g.position.copy(P); return { g, f, d, k: 0 };
    });
    const NC = 26 * N, col = inst(v.s, NC, caja), chis = inst(v.s, 60, caja, new T.MeshBasicMaterial()), NE = 90, est = inst(v.s, NE, caja, new T.MeshBasicMaterial());
    const robot = figura('robot', .17, 4, 0); robot.monta(1); v.s.add(robot.g);
    let p = -1, act = -1, fiesta = 9, mx = 0, cx = 0; if (!tactil) addEventListener('pointermove', e => mx = e.clientX / innerWidth - .5, { passive: true });
    v.empieza(); const TOP = (N - 1) * SUBE;
    bucle(cv, (dt, t) => {
      const cr = aP(avance(zona)), fl = Math.min(N - 2, Math.floor(cr)), meta = fl + suave((cr - fl - .2) / .6); p = p < 0 ? meta : vivo(p, meta, dt, 6);
      const cerca = Math.round(p); if (cerca !== act) { if (act >= 0) fiesta = 0; act = cerca; ls.forEach((l, i) => { l.classList.toggle('ahora', i === act); l.classList.toggle('fue', i < act) }); bs.forEach((b, i) => { b.classList.toggle('ya', i <= act); i === act ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current') }) }
      riel.style.setProperty('--p', (p / (N - 1)).toFixed(4)); fiesta += dt; cx = vivo(cx, mx, dt, 3);
      const osc = esOscuro(), apag = osc ? '#2c2d42' : '#d3d3ea', q = car.getBoundingClientRect(), qc = cv.getBoundingClientRect(), yt = ls[act].offsetTop + ls[act].parentElement.offsetTop, bajo = v.h < 560, alto = bajo ? v.h - 150 : Math.max(200, yt - 120);
      for (let i = 0; i < NP; i++) {
        const e = Math.floor(i / PASOS), f = (i % PASOS + 1) / (PASOS + 1), s = e + mezcla(.27, .73, (f - .1) / .8), on = suave((p - s) * 7 + .9), a = s * GIRO; pos(e + f, R, (1 - on) * -1.3 - .35 + Math.sin(t * 1.4 + i) * .06 * (1 - on)); P.x = Math.sin(a) * R; P.z = Math.cos(a) * R;
        Q.setFromEuler(E.set(0, a, 0)); M.compose(P, Q, S.set(mezcla(.5, .84, on), mezcla(.25, .55, on), mezcla(.6, 2.5, on))); pel.setMatrixAt(i, M); pel.setColorAt(i, C.set(apag).lerp(colA.set(i % 3 ? '#7456e8' : '#a8ee2c'), on));
      } listo(pel);
      islas.forEach((o, i) => {
        const d = Math.abs(i - p); o.g.visible = d < 3; if (!o.g.visible) return; o.k = vivo(o.k, suave((p - i + .62) / .5), dt, 5);
        los.forEach(([x, z], n) => { const l = Math.hypot(x, z), w = suave(o.k * 1.6 - l * .14), so = i === act ? Math.exp(-((l - fiesta * 5) ** 2) * 1.5) * .35 : 0; Q.set(0, 0, 0, 1); M.compose(P.set(x, -.42 - (1 - w) * (.6 + azar(n + i * 9) * 1.4) + so, z), Q, S.set(.96, .9 * mezcla(.5, 1, w), .96)); o.d.setMatrixAt(n, M); o.d.setColorAt(n, C.set(apag).lerp(colA.set(l > 2.9 ? '#a8ee2c' : (x + z) & 1 ? '#6547dc' : '#7d62ee'), w)) }); listo(o.d);
        o.f.monta(o.k > .995 ? 1 : o.k); o.f.g.rotation.y = Math.sin(t * .8 + i) * .22 + (1 - o.k) * 2.4 + cx * .5; o.f.g.position.y = .15 + Math.sin(t * 1.5 + i) * .07 * o.k;
      });
      // Núcleo de la torre: se llena de energía hasta la altura del robot
      for (let i = 0; i < NC; i++) { const f = i / NC, y = -8 + f * (TOP + 18), a = i * .42 + t * .25, on = y < p * SUBE + 1.5, g = on ? .52 + Math.max(0, Math.sin(t * 4 - i * .35)) * .25 : .24; Q.setFromEuler(E.set(0, -a, 0)); M.compose(P.set(Math.sin(a) * 2.1, y, Math.cos(a) * 2.1), Q, S.setScalar(g)); col.setMatrixAt(i, M); col.setColorAt(i, on ? C.set('#7456e8').lerp(colA.set('#c1ff46'), Math.max(0, 1 - (p * SUBE + 1.5 - y) / 9)) : C.set(apag)) } listo(col);
      // El robot salta de peldaño en peldaño y espera delante de cada etapa
      const fr = p - Math.floor(p), ruta = fr < .27 ? fr / .27 : fr > .73 ? (1 - fr) / .27 : 1, w = suave(ruta), a = p * GIRO + (1 - w) * .19, salto = w > .02 ? Math.abs(Math.sin(p * PASOS * Math.PI)) * .7 * w : Math.abs(Math.sin(t * 2.6)) * .16, an = Math.floor(p), yp = an * SUBE + lim((fr - .22) / .56, 0, 1) * SUBE;
      robot.g.position.set(Math.sin(a) * (R + 2.35 * (1 - w)), yp + salto + .08, Math.cos(a) * (R + 2.35 * (1 - w))); robot.g.rotation.set(0, a + w * 1.1 * (meta >= p - .001 ? 1 : -1) + (1 - w) * -.35, 0);
      const gc = act * GIRO; for (let i = 0; i < 60; i++) { const k = fiesta / 1.1, b = azar(i) * TAU, l = 2 + k * (3 + azar(i + 60) * 5), vis = k < 1 ? Math.sin(k * Math.PI) : 0; pos(act, R); P.x += Math.cos(b) * l * Math.cos(gc) + Math.sin(gc) * 1.5; P.z += -Math.cos(b) * l * Math.sin(gc) + Math.cos(gc) * 1.5; P.y += 2.4 + Math.sin(b) * l * .8 - k * k * 2; Q.setFromEuler(E.set(k * 7 * azar(i), k * 6, 0)); M.compose(P, Q, S.setScalar(vis * (.12 + azar(i + 9) * .2) + .0001)); chis.setMatrixAt(i, M); chis.setColorAt(i, C.set(['#a8ee2c', '#7456e8', '#ffc94d', '#4cc9ff'][i % 4])) } listo(chis);
      for (let i = 0; i < NE; i++) { const b = azar(i) * TAU, l = 13 + azar(i + 99) * 14; Q.setFromEuler(E.set(t * azar(i), t * .3, 0)); M.compose(P.set(Math.sin(b) * l, -6 + azar(i + 200) * (TOP + 16) + Math.sin(t * .5 + i) * .5, Math.cos(b) * l), Q, S.setScalar(.08 + azar(i + 7) * .2)); est.setMatrixAt(i, M); est.setColorAt(i, C.set(i % 4 ? osc ? '#5d4bb8' : '#b9acf3' : '#a8ee2c')) } listo(est);
      const D = 7.5 * v.h / alto / (2 * Math.tan(15 * Math.PI / 180)) * Math.max(1, 1.24 * alto / q.width), ca = p * GIRO - .16 + cx * .3, y = p * SUBE + 2.1; nb.near = D + 5; nb.far = D + 26;
      v.cam.position.set(Math.sin(ca) * (R + D), y + D * .17, Math.cos(ca) * (R + D)); v.cam.lookAt(Math.sin(p * GIRO) * R, y, Math.cos(p * GIRO) * R); v.centra(q.left - qc.left + q.width * (bajo ? .72 : q.width < 700 ? .47 : .54), (bajo ? 78 : 98) + alto * .5);
      L.d.target.position.set(Math.sin(p * GIRO) * R, y, Math.cos(p * GIRO) * R); L.d.position.set(Math.sin(ca - .5) * (R + 16), y + 17, Math.cos(ca - .5) * (R + 16)); L.h.intensity = osc ? 1.35 : 1.75; v.pinta();
    });
  }

  /* ---------- Recorrido por las aulas: mapa de Andalucía con vuelo entre institutos ---------- */
  {
    const cv = $('#c-aulas'), zona = $('#recorrido'), ls = $$('#aulas li'), hoja = $('.aulas-f'), lug = $('#lugares'), v = vista(cv, 30), L = luces(v.s, !tactil, 44, 2048); L.d.shadow.camera.far = 160;
    const AN = MAPA[0].length, AL = MAPA.length, cel = []; MAPA.forEach((f, y) => [...f].forEach((c, x) => c !== '.' && cel.push([x - 33, y - 17, c, azar(x * 53 + y)])));
    const sitios = [[39.9, 25.9, 'g'], [24.7, 3.9, 'c'], [58.500, 17.3, 'a']].map(([x, y, p]) => ({ x: x - 33.5, z: y - 17.5, p })), nombres = ls.map(l => $('span', l).firstChild.textContent.trim());
    lug.innerHTML = nombres.map(n => `<span>${n}</span>`).join(''); const tags = $$('span', lug);
    const mapa = inst(v.s, cel.length, caja); mapa.castShadow = mapa.receiveShadow = true;
    const col = ['aula1', 'aula2', 'aula3'].map((n, i) => { const f = figura(n, .56, 5); f.g.position.set(sitios[i].x, 1.2, sitios[i].z); v.s.add(f.g); return f });
    const NR = 34, ruta = inst(v.s, NR * 2, caja, new T.MeshBasicMaterial()), robot = figura('robot', .24, 4, 0), llama = inst(v.s, 10, caja, new T.MeshBasicMaterial()); robot.monta(1); v.s.add(robot.g);
    const arco = (i, f) => { const a = sitios[i], b = sitios[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z); return P.set(mezcla(a.x, b.x, f), 6 + Math.sin(f * Math.PI) * l * .23, mezcla(a.z, b.z, f)) };
    const TONO = { h: 0, s: 1, k: 2, c: 0, m: 0, j: 1, g: 2, a: 0 }, CLA = ['#8a72ee', '#a18df3', '#7a60e6'], OSC = ['#4a37a8', '#5b46c2', '#3d2d92'];
    let p = 0, act = -1, onda = 9, mx = 0, cx = 0; if (!tactil) hoja.addEventListener('pointermove', e => mx = e.clientX / innerWidth - .5);
    ls.forEach((l, i) => { l.style.cursor = 'pointer'; l.onclick = () => { const q = zona.getBoundingClientRect(); scrollTo({ top: q.top + scrollY + (q.height - innerHeight) * [.24, .52, .8][i], behavior: 'smooth' }) } });
    v.empieza();
    bucle(cv, (dt, t) => {
      const b = zona.getBoundingClientRect(), entra = lim((innerHeight - b.top) / innerHeight, 0, 1), f = avance(zona); p = vivo(p, f, dt, 5);
      // Tramos: vista general, 1, vuelo, 2, vuelo, 3 y vista general
      const nace = suave((entra - .35) / .65), v1 = suave((p - .05) / .15), a12 = suave((p - .28) / .2), a23 = suave((p - .56) / .2), fin = suave((p - .88) / .1), via = a12 + a23, ac = p < .06 ? -1 : fin > .5 ? 3 : Math.round(via);
      if (ac !== act) { act = ac; if (ac >= 0 && ac < 3) onda = 0; ls.forEach((l, i) => { l.classList.toggle('ahora', i === ac); l.classList.toggle('ya', i <= ac) }) } onda += dt; cx = vivo(cx, mx, dt, 3);
      const osc = esOscuro(), pal = osc ? OSC : CLA, foco = ac >= 0 && ac < 3 ? sitios[ac] : null;
      cel.forEach(([x, z, c, a], i) => {
        const k = suave(nace * 1.7 - (Math.hypot(x, z) / 38 * .5 + a * .2)), l = foco ? Math.hypot(x - foco.x, z - foco.z) : 99, o = Math.exp(-((l - onda * 16) ** 2) * .06) * Math.max(0, 1 - onda * .5) * 2.4, su = foco && foco.p === c ? .7 : 0;
        const h = 1 + a * .6 + su + o; Q.set(0, 0, 0, 1); M.compose(P.set(x, h / 2 - .8 - (1 - k) * (10 + a * 22), z), Q, S.set(.97 * k + .0001, h, .97 * k + .0001)); mapa.setMatrixAt(i, M); C.set(pal[TONO[c]]); if (su) C.lerp(colA.set('#a8ee2c'), .9); if (o > .1) C.lerp(colA.set('#ffffff'), Math.min(.5, o * .3)); mapa.setColorAt(i, C.multiplyScalar(.93 + a * .12));
      }); listo(mapa);
      const alz = [v1, suave((a12 - .7) / .3), suave((a23 - .7) / .3)]; col.forEach((o, i) => { o.k = vivo(o.k, alz[i], dt, 4); o.monta(o.k > .995 ? 1 : o.k); o.g.rotation.y = .3 + Math.sin(t * .6 + i) * .18 + (1 - o.k) * 2.5; o.g.position.y = mezcla(1.2, 1.9, i === ac ? 1 : 0) });
      for (let i = 0; i < NR * 2; i++) { const s = i < NR ? 0 : 1, q = (i % NR + .5) / NR, on = (s ? a23 : a12) > q, z = on ? .34 + Math.max(0, Math.sin(t * 5 - i * .5)) * .2 : 0; M.compose(arco(s, q), Q.set(0, 0, 0, 1), S.setScalar(z + .0001)); ruta.setMatrixAt(i, M); ruta.setColorAt(i, C.set(i % 4 ? osc ? '#e4dcff' : '#2b2558' : '#a8ee2c')) } listo(ruta);
      const tr = a12 < 1 ? 0 : 1, fv = tr ? a23 : a12, vuela = Math.sin(fv * Math.PI); arco(tr, fv); const rx = P.x + (tr && fv > .5 ? -5.6 : 5.4) * (1 - Math.min(1, vuela * 3)), ry = mezcla(2 + Math.abs(Math.sin(t * 2.6)) * .5, P.y + 1.6, Math.min(1, vuela * 3)), rz = P.z + 2.6 * (1 - Math.min(1, vuela * 3)), dir = Math.sign(sitios[tr + 1].x - sitios[tr].x);
      robot.g.visible = v1 > .02; robot.g.position.set(rx, ry + (1 - v1) * 14, rz); robot.g.rotation.set(0, dir * .7 * Math.min(1, vuela * 3), -dir * .5 * vuela);
      for (let i = 0; i < 10; i++) { const k = (t * 2.4 + i / 10) % 1; M.compose(P.set(rx + (azar(i) - .5) * .8 - dir * k * 1.6 * vuela, ry - .2 - k * 2, rz), Q.set(0, 0, 0, 1), S.setScalar(Math.min(1, vuela * 3) * (1 - k) * .5 + .0001)); llama.setMatrixAt(i, M); llama.setColorAt(i, C.set(i % 2 ? '#ffc94d' : '#ff7a3c')) } listo(llama);
      // Cámara: del mapa completo a cada parada
      const s0 = sitios[0], s1 = sitios[1], s2 = sitios[2], X = mezcla(mezcla(s0.x, s1.x, a12), s2.x, a23), Z = mezcla(mezcla(s0.z, s1.z, a12), s2.z, a23), z1 = v1 * (1 - fin), vert = v.w < 720, li0 = ls[0].parentElement.offsetTop, cab = v.h < 560 ? 84 : 150, util = li0 - cab, cy = cab + util * .52, vuelta = Math.max(vuela * .55, 1 - z1);
      const lejos = Math.max(66 / (v.w / v.h) * (v.h / v.w > 1 ? .96 : .84), 34 * v.h / util) / (2 * Math.tan(15 * Math.PI / 180)), junto = (vert ? 21 : 18) * v.h / util / (2 * Math.tan(15 * Math.PI / 180)) * (vert ? .9 : 1), D = mezcla(junto, lejos, vuelta), el = mezcla(.52, .86, vuelta) + (1 - nace) * .4, az = cx * .4 + mezcla(-.28, .28, p) * z1, tx = mezcla(-2.5, X * .96, z1), tz = mezcla(.5, Z - .5, z1);
      v.cam.position.set(tx + Math.sin(az) * Math.cos(el) * D, 2 + Math.sin(el) * D, tz + Math.cos(az) * Math.cos(el) * D); v.cam.lookAt(tx, 2 * z1, tz); v.centra(v.w / 2, cy); v.cam.updateMatrixWorld();
      L.d.target.position.set(tx, 0, tz); L.d.position.set(tx - 30, 58, tz + 34); L.h.intensity = osc ? 1.5 : 1.8;
      tags.forEach((e, i) => { V.set(sitios[i].x, 2 + col[i].alto + 1.4, sitios[i].z).project(v.cam); const k = suave((col[i].k - .6) / .4) * nace; e.style.opacity = k; e.style.transform = `translate(${lim((V.x + 1) / 2 * v.w, 74, v.w - 74).toFixed(1)}px,${((1 - V.y) / 2 * v.h).toFixed(1)}px) translate(-50%,-115%) scale(${.7 + k * .3})` });
      v.pinta();
    });
  }

  /* ---------- Habilidades: los mismos cubos se transforman en cada una ---------- */
  {
    const cv = $('#c-habs'), forja = $('#forja'), v = vista(cv, 28), L = luces(v.s, !tactil, 13), lis = $$('#habilidades li'), nom = $('#forja-n');
    lis.forEach((l, i) => { const s = l.firstElementChild, b = document.createElement('button'); b.type = 'button'; b.append(...s.childNodes); s.replaceWith(b); b.onclick = () => pon(i, true) });
    const bs = lis.map(l => l.firstElementChild), figs = lis.map(l => l.dataset.f === 'unity' ? 'unity3d' : l.dataset.f).map(n => cubos(n, 3)), MAX = Math.max(...figs.map(f => f.length));
    const m = inst(v.s, MAX, redonda(.97, .97, .97, .1)); m.castShadow = m.receiveShadow = true;
    const NS = 15, piso = inst(v.s, NS * NS, caja); piso.receiveShadow = true;
    const orden = f => f.map((b, i) => [azar(i * 3.7 + f.length), b]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const cs = figs.map(orden).map(f => f.map(b => [...b.slice(0, 3), new T.Color(b[3])])), DUR = 4.2;
    let de = null, a = 0, k = 0, tt = 0, mano = 0, gy = 0, vy = 0, arr = null, pulso = 0;
    // El punto de partida es el estado actual de cada cubo, así el cambio nunca da un salto
    const est = Array.from({ length: MAX }, (_, i) => ({ p: [(azar(i) - .5) * 34, (azar(i + 1e3) - .5) * 30, (azar(i + 2e3) - .5) * 20], s: 0, c: new T.Color('#7456e8') }));
    function pon(i, u) { a = i; k = 0; tt = 0; pulso = 0; if (u) mano = 9; de = est.map(e => ({ p: [...e.p], s: e.s, c: e.c.clone() })); bs.forEach((b, n) => { b.setAttribute('aria-pressed', n === i); b.style.setProperty('--p', 0) }); nom.textContent = bs[i].textContent; nom.classList.remove('salta'); void nom.offsetWidth; nom.classList.add('salta') }
    cv.addEventListener('pointerdown', e => { arr = e.clientX; if (e.pointerType !== 'touch') cv.setPointerCapture(e.pointerId) }); cv.addEventListener('pointermove', e => { if (arr == null) return; vy = (e.clientX - arr) * .012; gy += vy; arr = e.clientX }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => cv.addEventListener(n, () => arr = null));
    pon(0); v.empieza(); const lado = .82;
    bucle(cv, (dt, t) => {
      k = Math.min(1, k + dt / 1.35); pulso += dt; tt += dt; mano = Math.max(0, mano - dt); bs[a].style.setProperty('--p', mano ? 1 : lim(tt / DUR, 0, 1)); if (tt > DUR && !mano && arr == null) pon((a + 1) % figs.length);
      const f = cs[a]; for (let i = 0; i < MAX; i++) {
        const e = est[i], o = de[i], hay = i < f.length, g = f[i % f.length], q = suave(k * 1.6 - azar(i + 31) * .6), w = Math.sin(q * Math.PI), an = azar(i + 77) * TAU + q * 2.4, l = w * (3 + azar(i + 88) * 6);
        e.p[0] = mezcla(o.p[0], g[0], q) + Math.cos(an) * l; e.p[1] = mezcla(o.p[1], g[1], q) + Math.sin(an) * l * .7; e.p[2] = mezcla(o.p[2], g[2], q) + Math.sin(an * 1.7) * l; e.s = mezcla(o.s, hay ? 1 : 0, q); e.c.copy(o.c).lerp(g[3], q);
        Q.setFromEuler(E.set(w * 4 * azar(i), w * 5 * azar(i + 6), 0)); M.compose(P.set(e.p[0] * lado, e.p[1] * lado, e.p[2] * lado), Q, S.setScalar(lado * (e.s * (1 - w * .35) + .0001))); m.setMatrixAt(i, M); m.setColorAt(i, e.c);
      } listo(m);
      if (arr == null) { vy *= .94; gy += vy; gy = vivo(gy, 0, dt, .8) } const u3 = lis[a].dataset.f === 'unity' ? .5 : 0;
      m.rotation.set(vivo(m.rotation.x, u3 * 1.1, dt, 4), gy + Math.sin(t * .7) * .5 + (u3 ? .78 * k : 0), 0); m.position.y = Math.sin(t * 1.3) * .18;
      const osc = esOscuro(); for (let i = 0; i < NS * NS; i++) { const x = (i % NS - 7) * 1.5, z = ((i / NS | 0) - 7) * 1.5, l = Math.hypot(x, z), o = Math.exp(-((l - pulso * 11) ** 2) * .22) * Math.max(0, 1 - pulso * .75), vis = l < 10.4; M.compose(P.set(x, -7.7 + o * 1.3 + Math.sin(t + l * .7) * .1, z), Q.set(0, 0, 0, 1), S.set(vis ? 1.42 : .0001, vis ? .8 : .0001, vis ? 1.42 : .0001)); piso.setMatrixAt(i, M); piso.setColorAt(i, C.set(osc ? '#232439' : '#dedcf4').lerp(colA.set('#7456e8'), lim(o * 1.2 + (l > 9 ? .55 : 0), 0, 1))) } listo(piso);
      const D = Math.max(21, 20 * v.h / v.w) / (2 * Math.tan(14 * Math.PI / 180)); v.cam.position.set(0, D * .2, D); v.cam.lookAt(0, -2.4, 0); L.d.position.set(-9, 17, 17); L.h.intensity = osc ? 1.35 : 1.8; v.pinta();
    });
  }
}
const colA = new T.Color();
