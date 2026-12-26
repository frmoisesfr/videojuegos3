// Escenas 3D de «Sobre mí»: retrato, trayectoria, recorrido por las aulas y habilidades.
// Un solo renderizador dibuja las cuatro y copia el resultado en cada <canvas> del documento.
import * as T from './lib/three.js?v=9';
import { azar, suave, mezcla, vivo } from './kit3d.js?v=9';
import { MODELOS, M as MAT, estudio, sombraSuave, pon, sub, cil, caja } from './modelos3d.js?v=9';
import LIM from './mapa-datos.js?v=9';
import { INSTITUTOS } from './institutos3d.js?v=9';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PI = Math.PI, V = new T.Vector3(), TAN = f => 2 * Math.tan(f * PI / 360);

export default async function ({ bucle, lim, esOscuro }) {
  await Promise.all(['900 40px Unbounded', '700 40px "Inter Tight"'].map(f => document.fonts?.load(f))).catch(() => {});
  const r = new T.WebGLRenderer({ canvas: document.createElement('canvas'), alpha: true, antialias: true, powerPreference: 'high-performance' }); r.setClearColor(0, 0); r.setScissorTest(true); r.toneMapping = T.NeutralToneMapping;
  const tactil = matchMedia('(pointer:coarse)').matches; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.autoClear = false; const ENT = estudio(r);
  let bw = 0, bh = 0;
  function vista(cv, fov, alMedir, max = 1.75) {
    const s = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, 1, 700), x = cv.getContext('2d'), v = { s, cam, w: 0, h: 0 };
    const medir = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio, max); cv.width = Math.round(w * d); cv.height = Math.round(h * d); v.w = w; v.h = h; cam.aspect = w / h; cam.updateProjectionMatrix(); alMedir?.(w, h) };
    v.empieza = () => { medir(); new ResizeObserver(medir).observe(cv) };
    // Centra la escena en un punto del lienzo, en píxeles
    v.centra = (px, py) => cam.setViewOffset(v.w, v.h, v.w / 2 - px, v.h / 2 - py, v.w, v.h);
    // Dibuja una o varias pasadas y copia el resultado
    v.pinta = pasadas => {
      if (!v.w) return; const w = cv.width, h = cv.height; if (w > bw || h > bh) { bw = Math.max(bw, w); bh = Math.max(bh, h); r.setSize(bw, bh, false) }
      r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.clear(); if (pasadas) pasadas.forEach(f => { f(); r.render(s, cam) }); else r.render(s, cam); r.clippingPlanes = NADA; x.clearRect(0, 0, w, h); x.drawImage(r.domElement, 0, bh - h, w, h, 0, 0, w, h);
    };
    return v;
  }
  const NADA = [];
  // Luz de estudio con sombra
  function luz(s, lado, mapa = 1024) { s.environment = ENT; const d = new T.DirectionalLight('#fff', 1.9), c = d.shadow.camera; d.castShadow = true; d.shadow.mapSize.set(mapa, mapa); c.left = c.bottom = -lado; c.right = c.top = lado; c.near = 1; c.far = 160; d.shadow.normalBias = .04; d.shadow.radius = 4; s.add(d, d.target); const t = () => s.environmentIntensity = esOscuro() ? 1.15 : 1; t(); document.addEventListener('tema', t); return d }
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

  /* ---------- Trayectoria: una galería que se recorre con el scroll, una pieza por etapa ---------- */
  {
    const cv = $('#c-via'), car = $('.carrera'), zona = $('.carrera-z'), ls = $$('#trayectoria li'), N = ls.length, riel = $('#riel'), LZ = 13;
    riel.innerHTML = ls.map(l => `<button type="button" aria-label="${$('h4', l).textContent}" title="${$('h4', l).textContent}">${$('.hito', l).innerHTML}</button>`).join('');
    const bs = $$('button', riel), DE = .06, HASTA = .94, aP = f => lim((f - DE) / (HASTA - DE), 0, 1) * (N - 1);
    bs.forEach((b, i) => b.onclick = () => { const q = zona.getBoundingClientRect(); scrollTo({ top: q.top + scrollY + (q.height - innerHeight) * (DE + (HASTA - DE) * i / (N - 1)), behavior: 'smooth' }) });
    const v = vista(cv, 26), L = luz(v.s, 9, tactil ? 1024 : 2048), lado = i => (i % 2 ? -1 : 1) * 2.7, sitio = i => [lado(i), -i * LZ];
    // Suelo: retícula técnica muy fina que recibe sombras y se pierde a lo lejos
    const US = { c: { value: new T.Color() }, f: { value: new T.Vector3() }, k: { value: 1 } };
    const suelo = new T.Mesh(new T.PlaneGeometry(90, 150), new T.ShaderMaterial({ uniforms: US, transparent: true, depthWrite: false, vertexShader: 'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `uniform vec3 c,f;uniform float k;varying vec3 p;float l(vec2 q,float g){vec2 a=abs(fract(q/g-.5)-.5)*g,w=fwidth(q);vec2 b=1.-smoothstep(w*.6,w*1.6,a);return max(b.x,b.y);}void main(){float d=distance(p.xz,f.xz);float a=(l(p.xz,1.)*.1+l(p.xz,5.)*.26)*exp(-d*d*.0045)*k;gl_FragColor=vec4(c,a);}` })); suelo.rotation.x = -PI / 2; suelo.position.z = -34; v.s.add(suelo);
    // Línea del tiempo en el suelo: base tenue y tramo recorrido con luz
    const pts = []; for (let i = -1; i <= N; i++) { const [x, z] = sitio(Math.max(0, Math.min(N - 1, i))); pts.push(new T.Vector3(i < 0 ? -1 : i === N ? 0 : x, .06, i < 0 ? 16 : i === N ? z - 22 : z)) }
    const cur = new T.CatmullRomCurve3(pts), SEG = 700, geo = new T.TubeGeometry(cur, SEG, .045, 8), gl = new T.TubeGeometry(cur, SEG, .075, 8), mb = new T.MeshStandardMaterial({ color: '#8f93b5', metalness: .6, roughness: .4 }), ml = new T.MeshBasicMaterial({ color: '#7a5cf0' }); v.s.add(new T.Mesh(geo, mb)); const luzT = new T.Mesh(gl, ml); v.s.add(luzT);
    const cab = pon(v.s, new T.SphereGeometry(.17, 24, 16), new T.MeshBasicMaterial({ color: '#c1ff46' })); cab.castShadow = false; const tP = i => (i + 1) / (N + 1);
    const piezas = ['atomo', 'chip', 'birrete', 'diploma', 'microscopio', 'pizarra'].map((n, i) => {
      const g = new T.Group(), [x, z] = sitio(i), m = MODELOS[n](), giro = sub(g, 0, .5, 0); g.position.set(x, 0, z); giro.add(m.g);
      pon(g, cil(3.05, 3.15, .34, 96), MAT.grafito, 0, .2, 0); pon(g, cil(2.95, 2.95, .1, 96), MAT.alu, 0, .43, 0); const aro = pon(g, new T.TorusGeometry(3.12, .035, 10, 120), new T.MeshBasicMaterial({ color: '#7a5cf0' }), 0, .36, 0, PI / 2); aro.castShadow = false; const so = sombraSuave(9.5, 9.5, .4); so.position.y = .02; g.add(so); v.s.add(g); return { g, m, giro, aro, k: 0 };
    });
    let p = -1, act = -1, mx = 0, cx = 0; if (!tactil) addEventListener('pointermove', e => mx = e.clientX / innerWidth - .5, { passive: true });
    const cT = [new T.Color('#c1ff46'), new T.Color('#7a5cf0'), new T.Color()], tema = () => { const o = esOscuro(); US.c.value.set(o ? '#8f86d8' : '#5a5690'); US.k.value = o ? .75 : 1; mb.color.set(o ? '#4a4d66' : '#a9acc4'); ml.color.set(o ? '#9a80ff' : '#5335c8') }; tema(); document.addEventListener('tema', tema);
    v.empieza();
    bucle(cv, (dt, t) => {
      const cr = aP(avance(zona)), fl = Math.min(N - 2, Math.floor(cr)), meta = fl + suave((cr - fl - .18) / .64); p = p < 0 ? meta : vivo(p, meta, dt, 5);
      const cerca = Math.round(p); if (cerca !== act) { act = cerca; ls.forEach((l, i) => { l.classList.toggle('ahora', i === act); l.classList.toggle('fue', i < act) }); bs.forEach((b, i) => { b.classList.toggle('ya', i <= act); i === act ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current') }) }
      riel.style.setProperty('--p', (p / (N - 1)).toFixed(4)); cx = vivo(cx, mx, dt, 3);
      const q = car.getBoundingClientRect(), qc = cv.getBoundingClientRect(), yt = ls[act].offsetTop + ls[act].parentElement.offsetTop, bajo = v.h < 560, alto = bajo ? v.h - 150 : Math.max(200, yt - 120), [ax, az] = sitio(Math.floor(p)), [bx, bz] = sitio(Math.min(N - 1, Math.floor(p) + 1)), f = p - Math.floor(p), X = mezcla(ax, bx, suave(f * 1.05)), Z = mezcla(az, bz, f);
      const te = tP(p); luzT.geometry.setDrawRange(0, Math.floor(te * SEG) * 48); cab.position.copy(cur.getPoint(Math.min(1, te))); cab.scale.setScalar(1 + Math.sin(t * 4) * .12); cab.visible = f > .06 && f < .94;
      piezas.forEach((o, i) => { const d = i - p; const sale = 1 - suave((-d - .42) / .4); o.g.visible = sale > .01 && d < 3.2; if (!o.g.visible) return; o.g.scale.setScalar(sale); o.k = vivo(o.k, 1 - lim(Math.abs(d) * 1.6, 0, 1), dt, 5); o.giro.rotation.y = -.12 + (1 - o.k) * .7 * (o.g.position.x > 0 ? -1 : 1) + Math.sin(t * .45 + i) * .16 + cx * .7; o.giro.position.y = .48; o.aro.material.color.copy(cT[1]).lerp(cT[0], o.k); o.m.anima?.(t + i) });
      const D = 8.3 * v.h / alto / TAN(26) * Math.max(1, 1.02 * alto / q.width), sal = Math.sin(f * PI), y = 2.35; US.f.value.set(X, 0, Z);
      v.cam.position.set(X - X * 1.1 + cx * 3, y + D * .2 + sal * 1.8, Z + D * .98); v.cam.lookAt(X, y, Z); v.centra(q.left - qc.left + q.width * (bajo ? .72 : q.width < 700 ? .5 : .55), (bajo ? 78 : 98) + alto * .52);
      L.target.position.set(X, 0, Z); L.position.set(X - 7, 15, Z + 10); v.pinta();
    });
  }

  /* ---------- Recorrido por las aulas: relieve real de Andalucía con imagen de satélite ---------- */
  await (async () => {
    const cv = $('#c-aulas'), zona = $('#recorrido'), ls = $$('#aulas li'), hoja = $('.aulas-f'), lug = $('#lugares'), v = vista(cv, 30), L = luz(v.s, 9, tactil ? 1024 : 2048), W = 60, H = W * 619 / 1024, EX = 2.5, BASE = -1.5;
    v.cam.near = 2;
    // Cerca de la sección se cargan la imagen y las alturas
    await new Promise(ok => new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); ok() } }, { rootMargin: '2600px' }).observe(zona));
    const img = async u => { const i = new Image(); i.src = u; await i.decode(); return i }, chico = tactil || innerWidth < 900, [sat, alt] = await Promise.all([img(`./media/andalucia${chico ? '-m' : ''}.webp`).catch(() => img('./media/andalucia-m.webp')), img('./media/andalucia-h.webp')]);
    const c = document.createElement('canvas'); c.width = 1024; c.height = 619; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(alt, 0, 0); const px = x.getImageData(0, 0, 1024, 619).data, A = new Float32Array(1024 * 619); for (let i = 0; i < A.length; i++) A[i] = ((px[i * 4] + px[i * 4 + 1] / 255) / 255) ** 2 * EX;
    const altura = (u, w) => { const X = lim(u * 1024 - .5, 0, 1022.99), Y = lim(w * 619 - .5, 0, 617.99), i = X | 0, j = Y | 0, a = X - i, b = Y - j, k = j * 1024 + i; return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + 1024] * (1 - a) + A[k + 1025] * a) * b }, mundo = (u, w, y = 0) => new T.Vector3((u - .5) * W, altura(u, w) + y, (w - .5) * H);
    // Silueta: recorta el terreno y sirve de sombra bajo la maqueta
    const sil = (w, desenfoque, col, fondo) => { const k = document.createElement('canvas'); k.width = w; k.height = Math.round(w * 619 / 1024); const q = k.getContext('2d'); if (fondo) { q.fillStyle = fondo; q.fillRect(0, 0, w, k.height) } if (desenfoque) { q.filter = `blur(${desenfoque}px)`; q.translate(w * .1, k.height * .1); q.scale(.8, .8) } q.fillStyle = col; q.beginPath(); const p = LIM.contorno; for (let i = 0; i < p.length; i += 2) q.lineTo(p[i] / 5000 * w, p[i + 1] / 5000 * k.height); q.fill(); return new T.CanvasTexture(k) };
    const tex = new T.Texture(sat); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true; const NX = chico ? 340 : 600, NZ = Math.round(NX * 619 / 1024), geo = new T.PlaneGeometry(W, H, NX, NZ); geo.rotateX(-PI / 2); const P = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < P.count; i++) P.setY(i, altura(uv.getX(i), 1 - uv.getY(i))); geo.computeVertexNormals();
    const mapa = new T.Group(); v.s.add(mapa); const mt = new T.MeshStandardMaterial({ map: tex, alphaMap: sil(2048, 0, '#fff', '#000'), alphaTest: .5, roughness: .95, metalness: 0, envMapIntensity: .75 }), terr = new T.Mesh(geo, mt); terr.receiveShadow = true; mapa.add(terr);
    // Corte vertical de la maqueta
    { const p = LIM.contorno, vs = [], ix = [], q = []; for (let i = 0; i < p.length; i += 2) { const a = [p[i] / 5000, p[i + 1] / 5000], j = (i + 2) % p.length, b = [p[j] / 5000, p[j + 1] / 5000], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 260)); for (let k = 0; k < n; k++) q.push([mezcla(a[0], b[0], k / n), mezcla(a[1], b[1], k / n)]) } q.push(q[0]); q.forEach(([a, b], i) => { const m = mundo(a, b, .012); vs.push(m.x, m.y, m.z, m.x, BASE, m.z); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1) } });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(vs), 3)); g.setIndex(ix); g.computeVertexNormals(); mapa.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: '#3b3a4d', metalness: .35, roughness: .5, side: T.DoubleSide })));
      const s = new T.Mesh(new T.PlaneGeometry(W / .8, H / .8), new T.MeshBasicMaterial({ map: sil(512, 13, '#0a0820'), transparent: true, opacity: .42, depthWrite: false })); s.rotation.x = -PI / 2; s.position.y = BASE - .5; mapa.add(s) }
    // Límites provinciales
    { const vs = []; LIM.lineas.forEach(l => { let a = null; for (let i = 0; i < l.length; i += 2) { const b = [l[i] / 5000, l[i + 1] / 5000]; if (a) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 300); for (let k = 0; k < n; k++) [k, k + 1].forEach(e => { const m = mundo(mezcla(a[0], b[0], e / n), mezcla(a[1], b[1], e / n), .05); vs.push(m.x, m.y, m.z) }) } a = b } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(vs), 3)); mapa.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: '#fff', transparent: true, opacity: .5 }))) }
    // Contorno luminoso de la provincia de cada instituto
    const bordes = LIM.prov.map(l => { const p = []; for (let i = 0; i < l.length; i += 2) p.push([l[i] / 5000, l[i + 1] / 5000]); const q = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 160)); for (let k = 0; k < n; k++) q.push(mundo(mezcla(a[0], b[0], k / n), mezcla(a[1], b[1], k / n), .07)) }); const g = new T.TubeGeometry(new T.CatmullRomCurve3(q, true, 'centripetal'), Math.min(2400, q.length * 2), .05, 6, true), m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#c1ff46' })); m.n = g.index.count; m.k = 0; mapa.add(m); return m });

    const LUG = [[.6463, .7144], [.4067, .1092], [.9339, .4901]], nombres = ls.map(l => $('span', l).firstChild.textContent.trim()), ciu = [['Sevilla', .2683, .4890], ['Córdoba', .4672, .3199], ['Granada', .6617, .5613], ['Málaga', .5254, .7192], ['Jaén', .6301, .3617], ['Almería', .8482, .6767], ['Huelva', .1106, .5327], ['Cádiz', .2189, .7836]];
    lug.innerHTML = nombres.map(n => `<span>${n}</span>`).join('') + ciu.map(n => `<i>${n[0]}</i>`).join(''); const tags = $$('span', lug), tc = $$('i', lug), pc = ciu.map(q => mundo(q[1], q[2], .15));
    const sitios = LUG.map(([a, b]) => mundo(a, b)), esc = INSTITUTOS.map((f, i) => { const g = new T.Group(), e = f(); g.position.copy(sitios[i]); g.add(e); g.rotation.y = [.35, .3, -.35][i]; mapa.add(g); const pl = cil(2.85, 2.95, .3, 96); pon(g, pl, MAT.grafito, 0, .17, 0); const ar = pon(g, new T.TorusGeometry(2.88, .03, 8, 120), new T.MeshBasicMaterial({ color: '#c1ff46' }), 0, .32, 0, PI / 2); ar.castShadow = false; e.position.y = .33; return { g, e, k: 0 } });
    // Vuelos: arcos de luz entre institutos
    const arcos = [0, 1].map(i => { const a = sitios[i].clone().setY(sitios[i].y + 1.2), b = sitios[i + 1].clone().setY(sitios[i + 1].y + 1.2), m = a.clone().add(b).multiplyScalar(.5); m.y += a.distanceTo(b) * .42; const cu = new T.QuadraticBezierCurve3(a, m, b), g = new T.TubeGeometry(cu, 220, .06, 8), o = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#fff' })); mapa.add(o); return { cu, o } });
    const luzV = new T.Mesh(new T.SphereGeometry(.2, 24, 16), new T.MeshBasicMaterial({ color: '#c1ff46' })), halo = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: (() => { const k = document.createElement('canvas'); k.width = k.height = 128; const q = k.getContext('2d'), g = q.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, '#c1ff46'); g.addColorStop(.25, '#c1ff4680'); g.addColorStop(1, '#c1ff4600'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); return new T.CanvasTexture(k) })() })); mapa.add(luzV, halo);
    const tema = () => arcos.forEach(a => a.o.material.color.set(esOscuro() ? '#ffffff' : '#5335c8')); tema(); document.addEventListener('tema', tema);
    let p = 0, act = -1, mx = 0, cx = 0; if (!tactil) hoja.addEventListener('pointermove', e => mx = e.clientX / innerWidth - .5);
    ls.forEach((l, i) => { l.style.cursor = 'pointer'; l.onclick = () => { const q = zona.getBoundingClientRect(); scrollTo({ top: q.top + scrollY + (q.height - innerHeight) * [.24, .52, .8][i], behavior: 'smooth' }) } });
    v.empieza();
    bucle(cv, (dt, t) => {
      const b = zona.getBoundingClientRect(), entra = lim((innerHeight - b.top) / innerHeight, 0, 1); p = vivo(p, avance(zona), dt, 4.5);
      // Tramos: vista general, 1, vuelo, 2, vuelo, 3 y vista general
      const nace = suave((entra - .25) / .75), v1 = suave((p - .05) / .15), a12 = suave((p - .28) / .2), a23 = suave((p - .56) / .2), fin = suave((p - .88) / .1), ac = p < .06 ? -1 : fin > .5 ? 3 : Math.round(a12 + a23);
      if (ac !== act) { act = ac; ls.forEach((l, i) => { l.classList.toggle('ahora', i === ac); l.classList.toggle('ya', i <= ac) }) } cx = vivo(cx, mx, dt, 3);
      const alz = [v1, suave((a12 - .72) / .28), suave((a23 - .72) / .28)];
      esc.forEach((o, i) => { o.k = vivo(o.k, alz[i], dt, 3.5); o.g.visible = o.k > .004; const e = suave(o.k * 1.6 - .6), s = suave(o.k * 1.8); o.g.scale.setScalar(mezcla(.2, 1, s) * mezcla(1, .92, fin)); o.e.scale.set(1, Math.max(.001, e), 1) });
      bordes.forEach((m, i) => { m.k = vivo(m.k, i === ac ? 1 : 0, dt, 3); m.visible = m.k > .01; m.geometry.setDrawRange(0, Math.floor(m.n / 36 * m.k) * 36) });
      arcos.forEach((a, i) => { const k = i ? a23 : a12; const d = Math.floor(suave((k - .55) / .45) * (1 - fin) * 220), h = Math.floor(k * 220); a.o.visible = k > .005 && h > d; a.o.geometry.setDrawRange(d * 48, (h - d) * 48) }); const tr = a12 < 1 ? 0 : 1, fv = tr ? a23 : a12; luzV.visible = halo.visible = fv > .01 && fv < .99; arcos[tr].cu.getPoint(fv, luzV.position); halo.position.copy(luzV.position); halo.quaternion.copy(v.cam.quaternion);
      // Cámara: del mapa completo a cada parada
      const vuela = Math.sin(fv * PI), [s0, s1, s2] = sitios, X = mezcla(mezcla(s0.x, s1.x, a12), s2.x, a23), Z = mezcla(mezcla(s0.z, s1.z, a12), s2.z, a23), Y = mezcla(mezcla(s0.y, s1.y, a12), s2.y, a23), z1 = v1 * (1 - fin), vert = v.w < 720, li0 = ls[0].parentElement.offsetTop, cab = v.h < 560 ? 84 : 150, util = li0 - cab, cy = cab + util * .52, vuelta = Math.max(vuela * .5, 1 - z1);
      const lejos = Math.max(62 / (v.w / v.h) * (v.h > v.w ? .98 : .86), 33 * v.h / util) / TAN(30), junto = (vert ? 9.5 : 9) * v.h / util / TAN(30) * (vert ? 1.05 : 1), D = mezcla(junto, lejos, vuelta), el = mezcla(.5, .88, vuelta) + (1 - nace) * .35, az = cx * .5 + mezcla(-.45, .35, p) * z1 + (1 - nace) * -.5, tx = X * .985 * z1, tz = mezcla(.6, Z, z1), ty = (Y + 1.3) * z1;
      v.cam.position.set(tx + Math.sin(az) * Math.cos(el) * D, ty + Math.sin(el) * D, tz + Math.cos(az) * Math.cos(el) * D); v.cam.lookAt(tx, ty, tz); v.centra(v.w / 2, cy); v.cam.updateMatrixWorld(); cv.style.opacity = nace; mapa.position.y = (1 - nace) * -6;
      L.target.position.set(X, Y, Z); L.position.set(X - 12, Y + 17, Z + 9); mapa.updateMatrixWorld();
      const pinta = (e, q, k, o) => { V.copy(q); V.y += mapa.position.y; V.project(v.cam); const m = Math.abs(V.x) < 1.02 && Math.abs(V.y) < 1 && V.z < 1; e.style.opacity = m ? k : 0; e.style.transform = `translate(${lim((V.x + 1) / 2 * v.w, o ? 74 : -200, o ? v.w - 74 : v.w + 200).toFixed(1)}px,${((1 - V.y) / 2 * v.h).toFixed(1)}px) ${o || 'translate(-50%,-50%)'}` };
      tags.forEach((e, i) => { const k = suave((esc[i].k - .6) / .4) * nace; e.q ??= new T.Vector3(); e.q.copy(sitios[i]); e.q.y += 2.9; pinta(e, e.q, k, `translate(-50%,-115%) scale(${.7 + k * .3})`) }); tc.forEach((e, i) => pinta(e, pc[i], nace * suave((vuelta - .5) / .4) * (vert ? 0 : 1)));
      v.pinta();
    });
  })().catch(e => console.warn('Sin mapa 3D:', e));

  /* ---------- Habilidades: una pieza por habilidad, que se cambia con un barrido de luz ---------- */
  {
    const cv = $('#c-habs'), v = vista(cv, 26), L = luz(v.s, 5.5, tactil ? 1024 : 2048), lis = $$('#habilidades li'), nom = $('#forja-n'), DUR = 5.5;
    lis.forEach((l, i) => { const b = document.createElement('button'); b.type = 'button'; b.append(...l.childNodes); l.append(b); b.onclick = () => pide(i) });
    const bs = lis.map(l => l.firstElementChild), hechos = {}, gira = new T.Group(); v.s.add(gira); gira.position.y = .34;
    const dame = i => { if (!hechos[i]) { const m = hechos[i] = MODELOS[lis[i].dataset.f](); m.g.visible = false; gira.add(m.g) } return hechos[i] };
    const peana = new T.Group(); v.s.add(peana); pon(peana, cil(3.3, 3.4, .22, 128), MAT.grafito, 0, .1, 0); pon(peana, cil(3.2, 3.2, .1, 128), MAT.alu, 0, .28, 0); const aro = pon(peana, new T.TorusGeometry(3.36, .03, 10, 140), new T.MeshBasicMaterial({ color: '#7a5cf0' }), 0, .2, 0, PI / 2); aro.castShadow = false; const so = sombraSuave(8.6, 8.6, .5); so.position.y = -.02; peana.add(so);
    // Barrido: un plano sube; por debajo se ve la pieza nueva y por encima la anterior
    const abajo = new T.Plane(new T.Vector3(0, -1, 0), 0), arriba = new T.Plane(new T.Vector3(0, 1, 0), 0), haz = new T.Group(); v.s.add(haz); const mh = new T.MeshBasicMaterial({ color: '#c1ff46', transparent: true }), a1 = new T.Mesh(new T.TorusGeometry(3.2, .022, 8, 140), mh), a2 = new T.Mesh(new T.CircleGeometry(3.2, 96), new T.MeshBasicMaterial({ color: '#c1ff46', transparent: true, opacity: .13, side: T.DoubleSide, depthWrite: false })); a1.rotation.x = a2.rotation.x = PI / 2; haz.add(a1, a2);
    let a = 0, ant = -1, k = 1, tt = 0, mano = 0, gy = 0, vy = 0, arr = null, cola = null; const ALTO = 5;
    function pon1(i) { ant = a === i ? -1 : a; a = i; k = 0; tt = 0; dame(i); bs.forEach((b, n) => { b.setAttribute('aria-pressed', n === i); b.style.setProperty('--p', 0) }); nom.textContent = bs[i].textContent; nom.classList.remove('salta'); void nom.offsetWidth; nom.classList.add('salta') }
    function pide(i) { mano = 10; if (i === a) return; if (k < 1) cola = i; else pon1(i) }
    cv.addEventListener('pointerdown', e => { arr = e.clientX; if (e.pointerType !== 'touch') cv.setPointerCapture(e.pointerId) }); cv.addEventListener('pointermove', e => { if (arr == null) return; vy = (e.clientX - arr) * .012; gy += vy; arr = e.clientX }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => cv.addEventListener(n, () => arr = null));
    pon1(0); ant = -1; v.empieza();
    bucle(cv, (dt, t) => {
      k = Math.min(1, k + dt / 1.15); tt += dt; mano = Math.max(0, mano - dt); bs[a].style.setProperty('--p', mano ? 1 : lim(tt / DUR, 0, 1)); if (k >= 1 && cola != null) { const c = cola; cola = null; pon1(c) } else if (tt > DUR && !mano && arr == null) pon1((a + 1) % lis.length); if (tt > 1.5) dame((a + 1) % lis.length);
      if (arr == null) { vy *= .94; gy += vy; gy = vivo(gy, 0, dt, .7) } gira.rotation.y = .12 + gy + Math.sin(t * .5) * .38; const y = .34 + suave(k) * ALTO, pasa = k < 1; abajo.constant = y; arriba.constant = -y; haz.position.y = y; haz.visible = pasa; a2.material.opacity = .13 * (1 - suave((k - .7) / .3)); mh.opacity = 1 - suave((k - .8) / .2); haz.scale.setScalar(.9 + Math.sin(k * PI) * .12);
      const A = dame(a), B = ant >= 0 ? hechos[ant] : null; A.anima?.(t); B?.anima?.(t); aro.material.color.set(pasa ? '#c1ff46' : '#7a5cf0');
      const D = Math.max(8.1, 7.9 * v.h / v.w) / TAN(26); v.cam.position.set(0, 2.3 + D * .23, D * .97); v.cam.lookAt(0, 2.05, 0); v.centra(v.w / 2, v.h * (v.w < 700 ? .52 : .47)); L.position.set(-6, 11, 8);
      const ve = (n, o) => { Object.values(hechos).forEach(h => h.g.visible = h === n); peana.visible = o === 0; haz.visible = o === 2 && pasa; r.clippingPlanes = o === 1 ? (n === A ? (pasa ? [abajo] : NADA) : [arriba]) : NADA };
      v.pinta(pasa ? [() => ve(A, 1), ...(B ? [() => ve(B, 1)] : []), () => { ve(null, 0) }, () => ve(null, 2)] : [() => { ve(A, 1); peana.visible = true }]);
    });
  }
}
