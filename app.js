'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const M = './media/', PROPIOS = JUEGOS.filter(j => j.propio), por = id => JUEGOS.find(j => j.id === id);
const luc = n => `<svg aria-hidden="true"><use href="#l-${n}"/></svg>`;
// Nombre en dos tonos, como en el logotipo
const CORTE = { bitrush: ['Bit', 'Rush'], ollietap: ['Ollie', 'Tap'], pcbuilder: ['PC Builder ', 'Cards'] };
const dosTonos = j => { const [x, y] = CORTE[j.id] ?? [j.nombre.slice(0, j.nombre.indexOf(' ') + 1), j.nombre.slice(j.nombre.indexOf(' ') + 1)]; return `${x.toUpperCase()}<em>${y.toUpperCase()}</em>` };
const ico = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`, lim = (v, a, b) => Math.min(b, Math.max(a, v));
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem('mfr.' + k) ?? 'null') ?? d } catch { return d } };
const guardar = (k, v) => { try { localStorage.setItem('mfr.' + k, JSON.stringify(v)) } catch {} };
let quieto = leer('ligero', matchMedia('(prefers-reduced-motion:reduce)').matches);
document.documentElement.classList.toggle('quieto', quieto);
let tAviso; const avisar = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), 2600) };
// Ejecuta un dibujo por fotograma solo mientras su elemento está en pantalla
function bucle(el, dibuja) {
  let visto = false, id = 0, antes = 0;
  const paso = t => { id = 0; dibuja(Math.min(.05, Math.max(0, t - antes) / 1000), t / 1000); antes = t; pide() };
  const pide = () => { if (visto && !id && !document.hidden) id = requestAnimationFrame(paso) };
  new IntersectionObserver(e => { visto = e[0].isIntersecting; antes = performance.now(); pide() }, { rootMargin: '80px' }).observe(el);
  document.addEventListener('visibilitychange', () => { antes = performance.now(); pide() });
}
const capas = (j, s = '-s') => `<img class="capa" src="${M}${j.id}-fondo${s}.webp" alt="" loading="lazy" decoding="async"><img class="capa" src="${M}${j.id}-figura${s}.webp" alt="" loading="lazy" decoding="async">`;

const esOscuro = () => document.documentElement.classList.contains('oscuro');
const portada = { i: 0, cambio: null };
// Avance de 0 a 1 mientras la portada se deshace
const salida = () => { const p = $('.portada'), r = p.offsetHeight - innerHeight; return r > 40 ? lim(scrollY / r, 0, 1) : 0 };
/* ---------- Barra ---------- */
{
  const nav = $('#menu'), b = $('#abrir-menu'), q = $('#quieto');
  const abrir = v => { nav.classList.toggle('abierto', v); b.setAttribute('aria-expanded', v); $('use', b).setAttribute('href', v ? '#i-x' : '#i-menu') };
  b.onclick = () => abrir(!nav.classList.contains('abierto'));
  nav.addEventListener('click', e => e.target.closest('a') && abrir(false));
  document.addEventListener('keydown', e => e.key === 'Escape' && abrir(false));
  const boton = (b, icono, t) => { b.innerHTML = luc(icono); b.title = t; b.setAttribute('aria-label', t) };
  boton(q, quieto ? 'calma' : 'mueve', quieto ? 'Activar las animaciones' : 'Reducir movimiento');
  q.onclick = () => { guardar('ligero', !quieto); location.reload() };
  const raiz = document.documentElement, pintaTema = () => {
    const o = raiz.classList.contains('oscuro'); boton($('#tema'), o ? 'sol' : 'luna', o ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
    $('meta[name=theme-color]').content = o ? '#090a10' : '#f6f7fc'; document.dispatchEvent(new Event('tema'));
  };
  $('#tema').onclick = () => { guardar('claro', !raiz.classList.toggle('oscuro')); pintaTema() };
  pintaTema();
  const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('a', nav).forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')) }), { rootMargin: '-45% 0px -50%' });
  ['inicio', 'destacados', 'explorar', 'beta-testers', 'academia', 'sobre-mi'].forEach(i => obs.observe(document.getElementById(i)));
}

/* ---------- Portada ---------- */
{
  const minis = $('#minis'), tit = $('#titular'), DUR = 8;
  minis.innerHTML = PROPIOS.map(j => `<button type="button" aria-label="${j.nombre}" aria-pressed="false" style="--f:${j.foco}"><span class="foto">${capas(j)}<i></i></span><span>${j.nombre}</span></button>`).join('');
  const bs = $$('button', minis); let t = 0, auto = !quieto, encima = false;
  const CLAROS = { bitrush: '#5033c1', musical: '#8d247a', ollietap: '#9e4404', leyenda: '#b52f1c', pcbuilder: '#006485', gravity: '#0a56b8', echo: '#00647e', photon: '#7a5200' };
  const pintaAcento = () => { const j = PROPIOS[portada.i]; tit.style.setProperty('--acento', esOscuro() ? j.color : CLAROS[j.id] ?? 'var(--active)') };
  document.addEventListener('tema', pintaAcento);
  function pon(i, usuario) {
    i = (i + PROPIOS.length) % PROPIOS.length;
    const j = PROPIOS[i], ant = portada.i; portada.i = i; t = 0;
    bs.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); $('i', b).style.transform = '' });
    minis.scrollTo({ left: bs[i].offsetLeft - minis.clientWidth / 2 + bs[i].clientWidth / 2, behavior: quieto ? 'auto' : 'smooth' });
    const texto = () => {
      $('#h-nombre').innerHTML = dosTonos(j); pintaAcento(); $('#h-resumen').textContent = j.resumen;
      $('#h-jugar').href = j.url; $('#h-jugar').setAttribute('aria-label', 'Jugar a ' + j.nombre);
      tit.classList.remove('cambia');
    };
    if (ant === i && !usuario) return texto();
    if (ant === i) return;
    if (quieto) texto(); else { tit.classList.add('cambia'); setTimeout(texto, 330) }
    const r = $('#respaldo'); r.style.setProperty('--f', j.foco);
    $('.fondo', r).src = `${M}${j.id}-fondo.webp`; $('.figura', r).src = `${M}${j.id}-figura.webp`;
    portada.cambio?.(j);
  }
  bs.forEach((b, i) => b.onclick = () => pon(i, true));
  $('#h-ant').onclick = () => pon(portada.i - 1, true); $('#h-sig').onclick = () => pon(portada.i + 1, true);
  minis.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pon(portada.i + d, true); bs[portada.i].focus() } });
  const p = $('#pausa'), pinta = () => { $('use', p).setAttribute('href', auto ? '#i-pausa' : '#i-play'); p.setAttribute('aria-label', auto ? 'Pausar el pase automático' : 'Reanudar el pase automático') };
  p.onclick = () => { auto = !auto; pinta() }; pinta();
  $('.portada-ui').addEventListener('focusin', e => encima = e.target.matches(':focus-visible')); $('.portada-ui').addEventListener('focusout', () => encima = false);
  $('#h-ficha').onclick = () => abrirFicha(PROPIOS[portada.i].id);
  // Deslizar con el dedo
  let x0, y0; const esc = $('.escena');
  esc.addEventListener('touchstart', e => { x0 = e.target.closest('.selector') ? null : e.touches[0].clientX; y0 = e.touches[0].clientY }, { passive: true });
  esc.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) pon(portada.i + (dx < 0 ? 1 : -1), true) });
  pon(0);
  if (!quieto) bucle(esc, dt => {
    const s = salida(); $('.portada-ui').style.opacity = $('.velo').style.opacity = 1 - lim(s * 3.2, 0, 1); $('#respaldo').style.opacity = 1 - s;
    $$('.flecha').forEach(f => { f.style.opacity = 1 - lim(s * 2.5, 0, 1); f.style.visibility = s > .4 ? 'hidden' : '' });
    $('.portada-ui').style.visibility = s > .32 ? 'hidden' : ''; esc.style.visibility = s >= .995 ? 'hidden' : ''; esc.style.pointerEvents = s > .3 ? 'none' : '';
    if (auto && !encima && s < .1 && !$('#ficha').open) { t += dt; $('i', bs[portada.i]).style.transform = `scaleX(${lim(t / DUR, 0, 1)})`; if (t > DUR) pon(portada.i + 1) }
  });
}

/* ---------- Mundo de cubos con three.js ---------- */
async function mundo3d() {
  const T = await import('./lib/three.js'), lienzo = $('#mundo'), esc = $('.escena');
  const r = new T.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.setClearColor(0, 0);
  const escena = new T.Scene(), ALTO = 10, FOV = 30, D = ALTO / 2 / Math.tan(FOV * Math.PI / 360), cam = new T.PerspectiveCamera(FOV, 1, .1, 80);
  const carga = new T.TextureLoader(), cache = {};
  const tex = n => cache[n] ??= new Promise((ok, no) => carga.load(M + n + '.webp', t => { t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearFilter; t.generateMipmaps = false; r.initTexture(t); ok(t) }, undefined, no));
  const par = j => Promise.all([tex(j.id + '-fondo'), tex(j.id + '-figura')]);
  const v4 = () => ({ value: new T.Vector4() }), col = h => new T.Vector3(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  const U = { tA: { value: null }, tB: { value: null }, cA: { value: null }, cB: { value: null }, fA: v4(), fB: v4(), gA: v4(), gB: v4(), bA: { value: col('#f6f7fc') },
    uP: { value: 0 }, uS: { value: 0 }, uT: { value: 0 }, uM: { value: new T.Vector3(0, 0, 0) }, uO: { value: new T.Vector2() }, uOnda: { value: new T.Vector3(0, 0, 9) }, uDiag: { value: 1 }, uCelda: { value: .3 }, uVert: { value: 0 }, uC: { value: col('#c1ff46') }, uPx: { value: 1 } };
  const comun = `uniform sampler2D tA,tB,cA,cB;uniform vec4 fA,fB,gA,gB;uniform vec3 bA,uM,uOnda,uC;uniform vec2 uO;uniform float uP,uS,uT,uDiag,uCelda,uVert,uPx;
  vec2 enc(vec2 p,vec4 f){return vec2((p.x-f.x)/f.z,1.-(f.y-p.y)/f.w);}
  float azar(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`;
  const matMuro = new T.ShaderMaterial({ uniforms: U, transparent: false,
    vertexShader: comun + `attribute vec2 iPos;attribute vec3 iRnd;varying vec2 vP;varying float vLado,vMez,vLuz;
    mat3 giro(vec3 a,float g){float s=sin(g),c=cos(g),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
    void main(){float d=distance(iPos,uO)/uDiag,l=smoothstep(0.,1.,(uP-(d*.52+iRnd.x*.14))/.34);
      vec3 p=position*uCelda*1.004;float z=sin(3.14159*l)*(.8+iRnd.y*2.6);
      float g=3.14159*l;mat3 R=giro(vec3(0.,1.,0.),g);
      float h=exp(-pow(distance(iPos,uM.xy)/1.5,2.))*uM.z;z+=h*(.35+iRnd.z*.75);
      float o=distance(iPos,uOnda.xy)-uOnda.z*9.;z+=exp(-o*o*1.6)*max(0.,1.-uOnda.z*.75)*1.1;
      float s=clamp((uS-iRnd.x*.35)/.65,0.,1.);s=s*s;
      if(s>0.)R=giro(normalize(iRnd-.5+.01),s*7.*iRnd.y)*R;
      vec3 n=R*normal;p=R*p*(1.-smoothstep(.55,1.,s));
      vec3 c=vec3(iPos,-uCelda*.5+z);c+=vec3(iPos*.55+(iRnd.xy-.5)*7.,3.+iRnd.z*13.)*s;
      vLado=abs(normal.z);vMez=normal.z>.5?0.:normal.z<-.5?1.:l;
      vP=iPos+(vLado>.5?vec2(normal.z>0.?position.x:-position.x,position.y)*uCelda:vec2(0.));
      vLuz=mix(.5+.25*n.y,.45+.55*abs(n.z),vLado)+h*.22+max(0.,exp(-o*o*1.6)*(1.-uOnda.z*.75))*.35;
      gl_Position=projectionMatrix*viewMatrix*vec4(c+p,1.);}`,
    fragmentShader: comun + `varying vec2 vP;varying float vLado,vMez,vLuz;
    vec3 tono(sampler2D t,vec4 f,vec3 b){vec2 u=enc(vP,f);vec3 c=texture2D(t,clamp(u,.001,.999)).rgb;return mix(c,b,uVert*(1.-smoothstep(0.,.4,u.y)));}
    void main(){vec3 c=mix(tono(tA,fA,bA),tono(tB,fB,bA),step(.5,vMez));gl_FragColor=vec4(c*vLuz,1.);}` });
  // Personaje recortado: flota por delante y se disuelve en píxeles al cambiar
  const ZF = 2.6, matFig = new T.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: comun + `varying vec2 vP;uniform vec2 uV;void main(){vP=position.xy;float e=${((D - ZF) / D).toFixed(5)};float s=1.+uS*uS*1.6;gl_Position=projectionMatrix*viewMatrix*vec4(position.xy*e*s,${ZF}+uS*3.,1.);}`,
    fragmentShader: comun + `varying vec2 vP;void main(){vec2 p=vP;p.y-=sin(uT*1.1)*.07;float k=uP<.5?uP*2.4:max(0.,(1.-uP)*2.-.1);
      vec2 q=floor(p/uCelda*2.);float n=azar(q);if(n<k)discard;
      p.x+=(uP<.5?-1.:1.)*k*k*(n-.2)*1.4;
      vec4 f=uP<.5?gA:gB;vec2 u=enc(p,f);if(u.x<.002||u.x>.998||u.y<.002||u.y>.998)discard;
      vec4 c=uP<.5?texture2D(cA,u):texture2D(cB,u);c.a*=mix(1.,smoothstep(.0,.13,u.y),uVert)*(1.-smoothstep(.35,.8,uS));gl_FragColor=c;}` });
  const nP = 110, gP = new T.BufferGeometry(), pos = new Float32Array(nP * 3), rn = new Float32Array(nP);
  for (let i = 0; i < nP; i++) { pos.set([Math.random(), Math.random(), Math.random()], i * 3); rn[i] = Math.random() }
  gP.setAttribute('position', new T.BufferAttribute(pos, 3)); gP.setAttribute('aR', new T.BufferAttribute(rn, 1));
  const uW = { value: 10 }, matPol = new T.ShaderMaterial({ uniforms: { ...U, uW }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: comun + `attribute float aR;uniform float uW;varying float vA;void main(){vec3 p=vec3((fract(position.x+sin(uT*.1+aR*6.)*.03)-.5)*uW*1.1,(fract(position.y+uT*(.012+aR*.03))-.5)*11.,position.z*6.+.5);p.z+=uS*10.*aR;vA=(.35+.65*sin(uT*(1.+aR*2.)+aR*40.)*.5+.3)*(1.-uS);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=uPx*(1.5+aR*5.)*18./-v.z;}`,
    fragmentShader: comun + `varying float vA;void main(){gl_FragColor=vec4(uC,vA);}` });
  const polvo = new T.Points(gP, matPol); polvo.frustumCulled = false; polvo.renderOrder = 3; escena.add(polvo);
  let muro, fig, W, prog = false, cola = null, actual = PROPIOS[portada.i];
  const encaje = (j, v, v2) => { const vert = W < ALTO, h = vert ? ALTO * .6 : Math.max(ALTO, W / 2.4), w = h * 2.4, x = lim((vert ? .5 : .68) * W - j.foco * w, W - w, 0); const s = vert ? 1.02 : 1.05; v.value.set(x - W / 2 - w * (s - 1) / 2, ALTO / 2 + h * (s - 1) / 2, w * s, h * s); const e = vert ? .84 : .9, q = v.value; v2.value.set(q.x + j.foco * q.z * (1 - e), q.y - q.w * (1 - e) - .02, q.z * e, q.w * e) };
  function medir() {
    const w = esc.clientWidth, h = esc.clientHeight; if (!w || !h) return;
    r.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.8 : 2)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); W = ALTO * w / h; uW.value = W; U.uPx.value = r.getPixelRatio();
    U.uVert.value = W < ALTO ? 1 : 0; const filas = 30, c = ALTO / filas, cols = Math.ceil(W / c / 2) * 2, n = (filas + 6) * (cols + 6);
    U.uCelda.value = c; U.uDiag.value = Math.hypot(W, ALTO); encaje(actual, U.fA, U.gA); encaje(cola || actual, U.fB, U.gB);
    if (muro) { escena.remove(muro, fig); muro.geometry.dispose(); muro.dispose(); fig.geometry.dispose() }
    const g = new T.BoxGeometry(1, 1, 1), a = new Float32Array(n * 2), b = new Float32Array(n * 3).map(Math.random); let k = 0;
    for (let y = 0; y < filas + 6; y++) for (let x = 0; x < cols + 6; x++) { a[k++] = (x - (cols + 5) / 2) * c; a[k++] = (y - (filas + 5) / 2) * c }
    g.setAttribute('iPos', new T.InstancedBufferAttribute(a, 2)); g.setAttribute('iRnd', new T.InstancedBufferAttribute(b, 3));
    muro = new T.InstancedMesh(g, matMuro, n); muro.frustumCulled = false; fig = new T.Mesh(new T.PlaneGeometry(W * 1.2, ALTO * 1.1), matFig); fig.frustumCulled = false; fig.renderOrder = 2; escena.add(muro, fig);
  }
  const [f0, c0] = await par(actual); U.tA.value = U.tB.value = f0; U.cA.value = U.cB.value = c0;  U.uC.value = col(actual.color); medir();
  new ResizeObserver(medir).observe(esc);
  async function cambia(j) {
    const [f, c] = await par(j); if (PROPIOS[portada.i] !== j) return;
    if (prog) { U.tA.value = U.tB.value; U.cA.value = U.cB.value; U.fA.value.copy(U.fB.value); U.gA.value.copy(U.gB.value); actual = cola }
    cola = j; U.tB.value = f; U.cB.value = c; encaje(j, U.fB, U.gB); U.uC.value = col(j.color); U.uP.value = 0; prog = true;
    U.uO.value.set(W * .22 * (Math.random() < .5 ? -1 : 1), (Math.random() - .5) * 6);
    par(PROPIOS[(portada.i + 1) % PROPIOS.length]);
  }
  portada.cambio = cambia;
  const tema = () => U.bA.value = col(esOscuro() ? '#090a10' : '#f6f7fc'); document.addEventListener('tema', tema); tema();
  let mx = 0, my = 0, cx = 0, cy = 0, hov = 0; const mundo = e => { const b = esc.getBoundingClientRect(); return [(e.clientX - b.left) / b.width - .5, .5 - (e.clientY - b.top) / b.height] };
  esc.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return;[mx, my] = mundo(e); hov = 1 });
  esc.addEventListener('pointerleave', () => { hov = 0; mx = my = 0 });
  esc.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; const [x, y] = mundo(e); U.uOnda.value.set(x * W, y * ALTO, 0) });
  addEventListener('deviceorientation', e => { if (e.gamma == null || hov) return; mx = lim(e.gamma / 50, -.5, .5); my = lim((e.beta - 45) / -70, -.5, .5) });
  lienzo.addEventListener('webglcontextlost', () => document.documentElement.classList.remove('con3d'));
  let listo = false;
  bucle(esc, (dt, t) => {
    const s = salida(); if (s >= 1) return;
    U.uT.value = t % 1000; U.uS.value = s;
    if (prog) { U.uP.value += dt / 1.5; if (U.uP.value >= 1) { U.uP.value = 0; prog = false; actual = cola; U.tA.value = U.tB.value; U.cA.value = U.cB.value; U.fA.value.copy(U.fB.value); U.gA.value.copy(U.gB.value) } }
    U.uOnda.value.z += dt;
    const q = 1 - Math.exp(-dt * 4), qx = hov || mx ? mx : Math.sin(t * .4) * .18; cx += (qx - cx) * q; cy += (my - cy) * q;
    const m = U.uM.value; m.x += (mx * W - m.x) * q * 1.6; m.y += (my * ALTO - m.y) * q * 1.6; m.z += (hov - m.z) * q;
    cam.position.set(cx * 3.4, cy * 2, D); cam.lookAt(0, 0, 0); r.render(escena, cam);
    if (!listo) { listo = true; document.documentElement.classList.add('con3d') }
  });
  setTimeout(() => par(PROPIOS[(portada.i + 1) % PROPIOS.length]), 1200);
}
if (!quieto) mundo3d().catch(() => {});

/* ---------- Carrusel de destacados ---------- */
const activa = el => !el.closest('.diapo') || el.closest('.diapo').classList.contains('activa');
{
  const sec = $('#destacados'), c = $('#carrusel'), ds = $$('.diapo', c), pt = $('#puntos');
  // Con 3D gira en círculo; sin 3D es un carrusel que se desliza
  const E = { act: 0, modo3d: false, alCambiar: null };
  pt.innerHTML = ds.map(d => `<button type="button" aria-pressed="false">${d.getAttribute('aria-label')}</button>`).join('');
  E.pinta = () => {
    ds.forEach((d, i) => { d.classList.toggle('activa', i === E.act); d.inert = E.modo3d && i !== E.act; if (E.modo3d) d.firstElementChild.removeAttribute('style') }); $$('button', pt).forEach((b, i) => b.setAttribute('aria-pressed', i === E.act));
    $('#d-ant').disabled = !E.modo3d && !E.act; $('#d-sig').disabled = !E.modo3d && E.act === ds.length - 1; c.tabIndex = E.modo3d ? -1 : 0;
  };
  E.ir = i => {
    if (E.modo3d) { i = (i + ds.length) % ds.length; if (i !== E.act) { E.act = i; E.pinta(); E.alCambiar?.() } return }
    i = lim(i, 0, ds.length - 1); c.scrollTo({ left: ds[i].offsetLeft - (c.clientWidth - ds[i].offsetWidth) / 2, behavior: quieto ? 'auto' : 'smooth' });
  };
  const mira = () => {
    if (E.modo3d) return; const m = c.scrollLeft + c.clientWidth / 2; let mejor = 0, dm = 1e9;
    ds.forEach((d, i) => { const k = (d.offsetLeft + d.offsetWidth / 2 - m) / d.offsetWidth; if (Math.abs(k) < dm) { dm = Math.abs(k); mejor = i } if (!quieto) { const t = d.firstElementChild, v = lim(k, -1.2, 1.2); t.style.setProperty('--g', (Math.abs(v) < .01 ? 0 : -v * 34) + 'deg'); t.style.setProperty('--e', 1 - Math.abs(v) * .12); t.style.setProperty('--o', v > .01 ? '0%' : v < -.01 ? '100%' : '50%') } });
    E.act = mejor; E.pinta();
  };
  c.addEventListener('scroll', mira, { passive: true }); new ResizeObserver(mira).observe(c); mira();
  $('#d-ant').onclick = () => E.ir(E.act - 1); $('#d-sig').onclick = () => E.ir(E.act + 1); $$('button', pt).forEach((b, i) => b.onclick = () => E.ir(i));
  sec.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && (E.modo3d || e.target === c)) { e.preventDefault(); E.ir(E.act + d) } });
  c.addEventListener('click', e => { if (E.modo3d) return; const i = ds.indexOf(e.target.closest('.diapo')); if (i >= 0 && i !== E.act && !e.target.closest('a')) { e.preventDefault(); e.stopPropagation(); E.ir(i) } }, true);
  let x0, y0; sec.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY }, { passive: true });
  sec.addEventListener('touchend', e => { if (!E.modo3d) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(dy)) E.ir(E.act + (dx < 0 ? 1 : -1)) });
  if (!quieto) import('./arcade3d.js?v=7').then(m => m.default({ bucle, lim, esOscuro, salida, estado: E })).catch(e => console.warn('Sin recreativas 3D:', e));
}

/* ---------- Photon Lab: puzle de espejos ---------- */
{
  const s = $('#tablero'), sec = $('.foton'), C = 7, F = 5, P = n => n * 100 + 50;
  const hex = (x, y, r) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i - Math.PI / 2; return (x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1) }).join(' ');
  const R = '#ff4d6b', V = '#3dff9a', A = '#5b97ff', espejos = [[2, 4, '\\'], [0, 2, '/'], [5, 2, '/'], [5, 4, '/']].map(([x, y, o]) => ({ x, y, o, g: o === '/' ? -45 : 45, ini: o })), rec = [[0, 0, R], [2, 0, V], [6, 4, A]];
  const en = (x, y) => espejos.find(e => e.x === x && e.y === y);
  let h = ''; for (let y = 0; y < F; y++) for (let x = 0; x < C; x++) if (!en(x, y)) h += `<rect class="casilla" x="${x * 100 + 5}" y="${y * 100 + 5}" width="90" height="90" rx="16"/>`;
  h += espejos.map((e, i) => `<g class="espejo" tabindex="0" role="button" aria-label="Girar espejo ${i + 1}" data-i="${i}"><rect class="casilla" x="${e.x * 100 + 5}" y="${e.y * 100 + 5}" width="90" height="90" rx="16"/></g>`).join('') + '<g id="haces" pointer-events="none"></g>';
  h += rec.map(([x, y, c], i) => `<g pointer-events="none"><polygon points="${hex(P(x), P(y), 38)}" fill="#0b1230" stroke="${c}" stroke-width="8"/><polygon class="rec" points="${hex(P(x), P(y), 18)}" fill="#26345f"/></g>`).join('');
  h += `<g pointer-events="none"><polygon points="${hex(P(2), P(2), 42)}" fill="#bfe2ff" fill-opacity=".35" stroke="#e6f5ff" stroke-width="6"/><polygon points="${hex(P(2), P(2), 20)}" fill="#fff" fill-opacity=".85"/><circle cx="50" cy="450" r="32" fill="#0b1230" stroke="#ffc94d" stroke-width="8"/><circle cx="50" cy="450" r="13" fill="#fff"/></g>`;
  h += espejos.map((e, i) => `<g pointer-events="none" transform="translate(${P(e.x)} ${P(e.y)})"><g class="giro" id="giro${i}"><rect x="-40" y="-8" width="80" height="16" rx="8" fill="#0c1a44" stroke="#9fd6ff" stroke-width="4"/><rect x="-33" y="-4" width="66" height="5" rx="2.500" fill="#fff"/></g></g>`).join('');
  s.innerHTML = h;
  const rs = $$('.rec', s); let ganado = false;
  function traza() {
    const seg = [], dan = new Set(), pend = [[0, 4, 1, 0, '#ffffff']];
    while (pend.length && seg.length < 40) {
      let [x, y, dx, dy, c] = pend.pop(), x0 = x, y0 = y;
      for (;;) {
        x += dx; y += dy;
        if (x < 0 || y < 0 || x >= C || y >= F) { seg.push([x0, y0, x - dx * .5, y - dy * .5, c]); break }
        const e = en(x, y), k = rec.findIndex(r => r[0] === x && r[1] === y);
        if (e) { seg.push([x0, y0, x, y, c]); pend.push(e.o === '/' ? [x, y, -dy, -dx, c] : [x, y, dy, dx, c]); break }
        if (x === 2 && y === 2) { seg.push([x0, y0, x, y, c]); if (c === '#ffffff') pend.push([x, y, dx, dy, V], [x, y, dy, -dx, R], [x, y, -dy, dx, A]); break }
        if (k >= 0) { seg.push([x0, y0, x, y, c]); if (rec[k][2] === c) dan.add(k); break }
      }
    }
    $('#haces', s).innerHTML = [[30, .3], [15, .95], [5, .8]].map(([w, o]) => seg.map(([a, b, x, y, c]) => `<line class="haz" x1="${P(a)}" y1="${P(b)}" x2="${P(x)}" y2="${P(y)}" stroke="${w === 5 && c !== '#ffffff' ? '#fff' : c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round"/>`).join('')).join('');
    rs.forEach((p, i) => p.setAttribute('fill', dan.has(i) ? rec[i][2] : '#26345f'));
    espejos.forEach((e, i) => $('#giro' + i, s).style.transform = `rotate(${e.g}deg)`);
    const g = dan.size === 3; sec.classList.toggle('gana', g);
    if (g !== ganado || dan.size) $('#foton-estado').textContent = g ? '¡Energía restaurada! En el juego completo te esperan más piezas.' : dan.size ? `Receptores encendidos: ${dan.size} de 3.` : 'Pruébalo: toca los espejos para girarlos y enciende los tres receptores.';
    ganado = g;
  }
  const gira = el => { const e = espejos[el.dataset.i]; e.g += 90; e.o = e.o === '/' ? '\\' : '/'; traza() };
  $$('.espejo', s).forEach(el => { el.onclick = () => gira(el); el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); gira(el) } } });
  traza();
}

/* ---------- Gravity Shift: robot con parallax ---------- */
{
  const cv = $('#robot'), g = cv.getContext('2d'), im = n => { const i = new Image(); i.src = M + n + '.webp'; return i }, ok = i => i.complete && i.naturalWidth;
  const MU = [['pradera', '#2fa8ff', '#d6f8ff'], ['ciudad', '#5a35b5', '#ff9d8a'], ['espacio', '#140f3d', '#5b3aa8']].map(([n, a, b]) => ({ n, a, b }));
  let mu = 0, W = 0, H = 0, x = 0, lado = 1, y = 0, vy = 0, rot = 0, cosas = [], sig = .6, n = 0, rec = leer('gravedad', 0), golpe = 0, ult = -99, reloj = 0, chispas = [], base;
  const robot = im('robot'), cris = im('gs-cristal'), pin = im('gs-pincho'), usa = i => { const m = MU[i]; m.k ??= [1, 2, 3].map(k => im(`gs-${m.n}-${k}`)); m.s ??= im(`gs-${m.n}-suelo`); m.l ??= im(`gs-${m.n}-borde`) };
  const medir = () => { const d = Math.min(devicePixelRatio, 1.6); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); if (quieto) pinta(0) };
  const bt = $$('.mundos button'), pon = i => { mu = i; usa(i); bt.forEach((b, k) => b.setAttribute('aria-pressed', k === i)) };
  const giro = u => { lado = -lado; vy = 0; if (u) ult = reloj; const r = H * .17; for (let k = 0; k < 9; k++) chispas.push({ x: W * .24, y: y + r / 2, a: Math.random() * 6.3, v: 60 + Math.random() * 150, t: .5 }) };
  const marca = () => { $('#g-n').textContent = n; $('#g-r').textContent = rec };
  function tira(i, y0, h, dx) { if (!ok(i)) return; const w = i.naturalWidth * h / i.naturalHeight; for (let a = -(dx % w); a < W; a += w - .5) g.drawImage(i, a, y0, w, h) }
  function pinta(dt) {
    const m = MU[mu], f = H * .15, r = H * .19, rx = W * .24, v = H * .5; reloj += dt; x += v * dt;
    const c = g.createLinearGradient(0, 0, 0, H); c.addColorStop(0, m.a); c.addColorStop(1, m.b); g.fillStyle = c; g.fillRect(0, 0, W, H);
    const hc = Math.max(H - 2 * f, H * .72);
    [.1, .28, .6].forEach((k, i) => tira(m.k[i], H - f - hc + 4, hc, x * k + 400 * i));
    // Obstáculos y cristales
    if (dt) { sig -= dt; if (sig < 0) { sig = 1.15 + Math.random() * .7; const l = Math.random() < .5 ? 1 : -1; cosas.push({ t: 'p', l, x: W + 60 }); const q = 1 + (Math.random() * 3 | 0); for (let k = 0; k < q; k++) cosas.push({ t: 'c', l: -l, x: W + 60 + k * r * .75 }) } }
    const libre = reloj - ult > 7;
    if (dt && libre) { const p = cosas.find(o => o.t === 'p' && o.l === lado && o.x > rx && o.x - rx < r * 1.75); if (p) giro() }
    const y1 = lado > 0 ? H - f - r : f; vy += lado * H * 6 * dt; y += vy * dt; if (lado > 0 ? y > y1 : y < y1) { y = y1; vy = 0 }
    rot += ((lado > 0 ? 0 : Math.PI) - rot) * Math.min(1, dt * 14);
    golpe = Math.max(0, golpe - dt);
    cosas = cosas.filter(o => {
      o.x -= v * dt; const h = o.t === 'p' ? r * .82 : r * .5, w = o.t === 'p' ? h * .69 : h, oy = o.l > 0 ? H - f - h - (o.t === 'c' ? r * .2 : -2) : f + (o.t === 'c' ? r * .2 : -2), i = o.t === 'p' ? pin : cris, bob = o.t === 'c' ? Math.sin(reloj * 4 + o.x * .01) * 5 : 0;
      if (ok(i)) { g.save(); g.translate(o.x, oy + h / 2 + bob); if (o.l < 0 && o.t === 'p') g.scale(1, -1); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore() }
      if (dt && Math.abs(o.x - rx) < (w + r * .6) / 2 && Math.abs(oy + h / 2 - y - r / 2) < (h + r) * .4) {
        if (o.t === 'c') { if (!libre) { n++; if (n > rec) { rec = n; guardar('gravedad', rec) } marca() } for (let k = 0; k < 6; k++) chispas.push({ x: o.x, y: oy + h / 2, a: Math.random() * 6.3, v: 50 + Math.random() * 120, t: .5 }); return false }
        if (!golpe) { golpe = .9; if (n) { n = 0; marca() } }
      }
      return o.x > -80;
    });
    tira(m.s, H - f, f, x); tira(m.s, 0, f, x); const lh = f * .42; tira(m.l, H - f - lh * .35, lh, x); g.save(); g.translate(0, f + lh * .35); g.scale(1, -1); tira(m.l, 0, lh, x); g.restore();
    if (ok(robot)) { g.save(); g.translate(rx, y + r / 2 + (vy ? 0 : Math.abs(Math.sin(reloj * 11)) * -4 * lado)); g.rotate(rot + Math.sin(reloj * 11) * .05 + (golpe ? Math.sin(golpe * 40) * .22 : 0)); g.globalAlpha = golpe && Math.sin(golpe * 30) > 0 ? .45 : 1; g.drawImage(robot, -r * .478, -r / 2, r * .956, r); g.restore() }
    chispas = chispas.filter(p => { p.t -= dt; p.x += Math.cos(p.a) * p.v * dt - v * dt * .5; p.y += Math.sin(p.a) * p.v * dt; g.fillStyle = '#fff'; g.globalAlpha = Math.max(0, p.t * 2); g.fillRect(p.x - 4, p.y - 4, 8, 8); g.globalAlpha = 1; return p.t > 0 });
  }
  bt.forEach((b, i) => b.onclick = () => { pon(i); if (quieto) setTimeout(() => pinta(0), 300) }); marca();
  cv.addEventListener('pointerdown', e => e.pointerType !== 'touch' && activa(cv) && giro(true)); cv.addEventListener('click', e => e.pointerType === 'touch' && activa(cv) && giro(true)); $('#girar').onclick = () => giro(true);
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); pon(0); medir(); y = H - H * .15 - H * .19; new ResizeObserver(medir).observe(cv);
    if (quieto) { cosas = [{ t: 'p', l: 1, x: W * .6 }, { t: 'c', l: -1, x: W * .6 }, { t: 'c', l: -1, x: W * .7 }]; [robot, pin, cris, ...MU[0].k, MU[0].s, MU[0].l].forEach(i => i.addEventListener('load', () => pinta(0))); cv.addEventListener('pointerdown', () => { y = lado > 0 ? H - H * .15 - H * .19 : H * .15; rot = lado > 0 ? 0 : Math.PI; pinta(0) }); $('#girar').addEventListener('click', () => { y = lado > 0 ? H - H * .15 - H * .19 : H * .15; rot = lado > 0 ? 0 : Math.PI; pinta(0) }) }
    else bucle(cv, pinta) }, { rootMargin: '900px' }).observe(cv);
}

/* ---------- Echo Runner: laberinto a oscuras ---------- */
{
  const sec = $('#eco'), cv = $('#laberinto'), g = cv.getContext('2d'), muros = document.createElement('canvas'), masc = document.createElement('canvas'), mg = masc.getContext('2d');
  const cristal = new Image(); cristal.src = M + 'eco-cristal.webp';
  let W, H, T, C, F, m, ox, oy, ecos = [], cris = [], caza = [], raton = null, tAuto = .5, luz = 0, tocado = false;
  const S = (x, y) => m[y]?.[x] ?? 1, cen = ([x, y]) => [ox + (x + .5) * T, oy + (y + .5) * T];
  function crear() {
    const w = sec.clientWidth, h = sec.clientHeight; if (w === W && Math.abs(h - H) < 4) return; W = w; H = h;
    const d = Math.min(devicePixelRatio, 1.5); cv.width = muros.width = W * d; cv.height = muros.height = H * d; masc.width = W / 4; masc.height = H / 4; g.setTransform(d, 0, 0, d, 0, 0);
    T = W < 560 ? 36 : 50; C = Math.ceil(W / T / 2) * 2 + 1; F = Math.ceil(H / T / 2) * 2 + 1; ox = (W - C * T) / 2; oy = (H - F * T) / 2;
    m = Array.from({ length: F }, () => Array(C).fill(1)); const pila = [[1, 1]]; m[1][1] = 0;
    while (pila.length) { const [x, y] = pila.at(-1), op = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([a, b]) => x + a > 0 && y + b > 0 && x + a < C - 1 && y + b < F - 1 && m[y + b][x + a]); if (!op.length) { pila.pop(); continue } const [a, b] = op[Math.random() * op.length | 0]; m[y + b / 2][x + a / 2] = m[y + b][x + a] = 0; pila.push([x + a, y + b]) }
    for (let k = 0; k < C * F / 14; k++) { const x = 1 + (Math.random() * (C - 2) | 0), y = 1 + (Math.random() * (F - 2) | 0); m[y][x] = 0 }
    const libres = []; for (let y = 0; y < F; y++) for (let x = 0; x < C; x++) if (!m[y][x]) { const [px, py] = cen([x, y]); if (px > 26 && px < W - 26 && py > 26 && py < H - 84) libres.push([x, y]) }
    const saca = lejos => { let q, k = 0; do q = libres[Math.random() * libres.length | 0]; while (q && lejos.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 5) && k++ < 60); return q };
    cris = []; for (let k = 0; k < 3; k++) { const q = saca(cris.map(c => c.q)); if (q) cris.push({ q, ya: false }) }
    caza = [0, 1].map(() => { const q = saca([]) || [1, 1]; return { q, p: cen(q), ruta: [] } });
    const z = muros.getContext('2d'); z.setTransform(d, 0, 0, d, 0, 0); z.lineCap = 'round'; z.beginPath();
    for (let y = 0; y < F; y++) for (let x = 0; x < C; x++) if (S(x, y)) { const X = ox + x * T, Y = oy + y * T; for (const [i, j, x1, y1, x2, y2] of [[1, 0, 1, 0, 1, 1], [-1, 0, 0, 0, 0, 1], [0, 1, 0, 1, 1, 1], [0, -1, 0, 0, 1, 0]]) if (!S(x + i, y + j)) { z.moveTo(X + x1 * T, Y + y1 * T); z.lineTo(X + x2 * T, Y + y2 * T) } }
    const q = z.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#3fe3ff'); q.addColorStop(1, '#a07bff');
    z.strokeStyle = q; z.globalAlpha = .16; z.lineWidth = 16; z.stroke(); z.globalAlpha = .4; z.lineWidth = 8; z.stroke(); z.globalAlpha = 1; z.lineWidth = 2.6; z.strokeStyle = '#d6fbff'; z.stroke();
    if (quieto) { luz = 1; pinta(0, 0) }
  }
  const ruta = (de, a) => { const k = q => q[0] + q[1] * C, v = new Map([[k(de), null]]), cola = [de]; for (let i = 0; i < cola.length; i++) { const q = cola[i]; if (q[0] === a[0] && q[1] === a[1]) { const r = []; let p = q; while (p) { r.unshift(p); p = v.get(k(p)) } return r.slice(1) } for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [q[0] + x, q[1] + y]; if (!S(...n) && !v.has(k(n))) { v.set(k(n), q); cola.push(n) } } } return [] };
  const eco = (x, y) => { ecos.push({ x, y, t: 0 }); if (ecos.length > 5) ecos.shift(); const d = [Math.floor((x - ox) / T), Math.floor((y - oy) / T)]; if (!S(...d)) caza.forEach(c => c.ruta = ruta(c.q, d)) };
  const VEL = 380, VIDA = 2.4;
  const ver = (x, y) => Math.max(luz, ...ecos.map(e => { const d = Math.hypot(x - e.x, y - e.y), r = e.t * VEL; return d < r ? lim(1 - (r - d) / 420, 0, 1) * lim((VIDA - e.t) * 1.2, 0, 1) : 0 }), raton ? lim(1 - Math.hypot(x - raton[0], y - raton[1]) / 130, 0, .6) : 0);
  function halo(x, y, r, st) { const q = mg.createRadialGradient(x / 4, y / 4, 0, x / 4, y / 4, r / 4); st.forEach(([p, a]) => q.addColorStop(lim(p, 0, 1), `rgba(0,0,0,${a})`)); mg.fillStyle = q; mg.fillRect(0, 0, masc.width, masc.height) }
  function pinta(dt, t) {
    tAuto -= dt; if (dt && tAuto < 0) { tAuto = tocado ? 5 : 2.6; eco(W * .5, H * .5) }
    ecos.forEach(e => e.t += dt); ecos = ecos.filter(e => e.t < VIDA);
    mg.clearRect(0, 0, masc.width, masc.height); mg.fillStyle = `rgba(0,0,0,${.15 + luz * .8})`; mg.fillRect(0, 0, masc.width, masc.height);
    for (const e of ecos) { const r = e.t * VEL + 8, a = lim((VIDA - e.t) * 1.2, 0, 1); halo(e.x, e.y, r, [[(r - 420) / r, 0], [(r - 120) / r, a * .55], [1 - 10 / r, a], [1, 0]]) }
    if (raton) halo(...raton, 150, [[0, .5], [1, 0]]);
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.drawImage(muros, 0, 0, W, H); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingQuality = 'low'; g.drawImage(masc, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
    for (const e of ecos) { g.globalAlpha = lim((VIDA - e.t) * .5, 0, .8); g.strokeStyle = '#8df1ff'; g.lineWidth = 3; g.beginPath(); g.arc(e.x, e.y, e.t * VEL, 0, 7); g.stroke() }
    for (const c of cris) if (!c.ya && cristal.complete) { const [x, y] = cen(c.q), s = T * .85; g.globalAlpha = ver(x, y); g.drawImage(cristal, x - s / 2, y - s / 2 + Math.sin(t * 3 + x) * 3, s, s) }
    for (const c of caza) {
      if (c.ruta.length && dt) { const d = cen(c.ruta[0]), dx = d[0] - c.p[0], dy = d[1] - c.p[1], l = Math.hypot(dx, dy), v = 95 * dt; if (l <= v) { c.p = d; c.q = c.ruta.shift() } else { c.p = [c.p[0] + dx / l * v, c.p[1] + dy / l * v] } }
      const [x, y] = c.p, a = ver(x, y), r = T * .3; g.globalAlpha = a; g.fillStyle = '#ff2f55'; g.beginPath(); for (let k = 0; k < 16; k++) { const w = k * Math.PI / 8 + t * .8, q = k % 2 ? r * .72 : r * 1.15; g.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q) } g.fill(); g.globalAlpha = Math.max(a, .35 + .2 * Math.sin(t * 2)); g.fillStyle = '#ffd9e0'; g.beginPath(); g.arc(x, y, r * .3, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }
  sec.addEventListener('pointermove', e => { const b = sec.getBoundingClientRect(); raton = [e.clientX - b.left, e.clientY - b.top] }); sec.addEventListener('pointerleave', () => raton = null);
  sec.addEventListener('click', e => {
    if (e.target.closest('button') || !activa(sec)) return; tocado = true; tAuto = 5; const b = sec.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (!quieto) eco(x, y);
    const c = cris.find(c => !c.ya && Math.hypot(cen(c.q)[0] - x, cen(c.q)[1] - y) < Math.max(34, T * .7));
    if (c) { c.ya = true; const n = cris.filter(c => c.ya).length; $('#eco-estado').textContent = n === cris.length ? '¡Los tienes todos! Ahora intenta salir del laberinto en el juego completo.' : `Cristales: ${n} de ${cris.length}. Sigue escuchando.`; if (n === cris.length) luz = .9 }
    if (quieto) pinta(0, 0);
  });
  $('#pulso').onclick = () => { tocado = true; tAuto = 5; if (quieto) { luz = 1; pinta(0, 0) } else eco(W * (.15 + Math.random() * .7), H * (.15 + Math.random() * .7)) };
  const ini = () => { crear(); new ResizeObserver(crear).observe(sec); if (quieto) cristal.onload = () => pinta(0, 0); else bucle(sec, pinta) };
  (document.fonts?.ready ?? Promise.resolve()).then(ini);
}

/* ---------- Catálogo y favoritos ---------- */
const favs = new Set(leer('favoritos', []).filter?.(por) ?? []);
{
  const carta = j => `<article class="carta" data-id="${j.id}" style="--f:${j.foco ?? .5};--base:${j.base ?? '#14151f'}">
    <button type="button" class="arte" data-ficha="${j.id}" aria-label="Ver ficha de ${j.nombre}"><span class="lamina">${j.propio ? `<span class="marco"><img class="capa" src="${M}${j.id}-fondo-s.webp" alt="" loading="lazy" decoding="async"></span><span class="sale"><img class="capa" src="${M}${j.id}-figura-s.webp" alt="" loading="lazy" decoding="async"></span>` : `<span class="marco"><img src="${M}${j.capturas[0]}" alt="" loading="lazy" decoding="async"></span>`}${j.nuevo ? '<span class="nuevo">Nuevo</span>' : ''}</span></button>
    <button type="button" class="fav" data-fav="${j.id}" aria-label="Guardar en mi colección: ${j.nombre}" aria-pressed="${favs.has(j.id)}">${ico('fav')}</button>
    <div class="datos"><div><h4>${j.nombre}</h4><span>${j.genero}</span></div><a class="jugar" href="${j.url}" target="_blank" rel="noopener" aria-label="Jugar a ${j.nombre}">${ico('play')}</a></div></article>`;
  $('#propios').innerHTML = PROPIOS.map(carta).join('');
  $('#de-aula').innerHTML = JUEGOS.filter(j => !j.propio).map(carta).join('') + '<a class="invita" href="#academia">¿Quieres aprender a hacer juegos como estos?<span>Ver la academia</span></a>';
  const F = [['todos', 'Todos'], ['nuevos', 'Nuevos'], ['aula', 'De clase'], ['favs', 'Mi colección']]; let filtro = 'todos';
  $('#filtros').innerHTML = F.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="false">${t}</button>`).join('');
  const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), busca = $('#buscar');
  window.filtrar = k => {
    if (k) filtro = k; const q = plano(busca.value.trim()); let n = 0;
    $$('.carta').forEach(c => { const j = por(c.dataset.id), v = (filtro === 'todos' || filtro === 'nuevos' && j.nuevo || filtro === 'aula' && !j.propio || filtro === 'favs' && favs.has(j.id)) && plano(j.nombre + ' ' + j.genero + ' ' + j.resumen).includes(q); c.hidden = !v; n += v });
    $$('#filtros button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.k === filtro); if (b.dataset.k === 'favs') b.textContent = `Mi colección (${favs.size})` });
    $('.invita').hidden = !!q || filtro === 'favs'; $('#propios').hidden = !$$('#propios .carta:not([hidden])').length; $('#bloque-aula').hidden = !$$('#de-aula .carta:not([hidden])').length;
    const v = $('#vacio'); v.hidden = n > 0; v.textContent = filtro === 'favs' && !favs.size ? 'Tu colección está vacía. Pulsa el corazón de un juego para guardarlo aquí.' : 'Ningún juego coincide. Prueba con otro nombre o cambia el filtro.';
  };
  $('#cuantos').textContent = JUEGOS.length;
  $('#filtros').onclick = e => e.target.dataset.k && filtrar(e.target.dataset.k); busca.oninput = () => filtrar(); filtrar();
  $('#azar').onclick = () => abrirFicha(JUEGOS[Math.random() * JUEGOS.length | 0].id);
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-fav]'), d = e.target.closest('[data-ficha]');
    if (f) { const id = f.dataset.fav, si = !favs.has(id); si ? favs.add(id) : favs.delete(id); guardar('favoritos', [...favs]); $$(`[data-fav="${id}"]`).forEach(b => b.setAttribute('aria-pressed', si)); filtrar(); avisar(si ? 'Guardado en tu colección' : 'Quitado de tu colección') }
    else if (d) abrirFicha(d.dataset.ficha);
  });
  if (!quieto && matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.arte').forEach(a => {
    const l = $('.lamina', a), j = por(a.dataset.ficha); let rel, k = 0;
    a.addEventListener('pointermove', e => { const b = a.getBoundingClientRect(); l.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 14 + 'deg'); l.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 14 + 'deg') });
    a.addEventListener('pointerleave', () => { l.style.setProperty('--rx', '0deg'); l.style.setProperty('--ry', '0deg'); clearInterval(rel); if (!j.propio) $('img', l).src = M + j.capturas[k = 0] });
    if (!j.propio && j.capturas.length > 1) a.addEventListener('pointerenter', () => { clearInterval(rel); rel = setInterval(() => $('img', l).src = M + j.capturas[k = (k + 1) % j.capturas.length], 1100) });
  });
}

/* ---------- Ficha ---------- */
function abrirFicha(id) {
  const j = por(id), d = $('#ficha'); if (!j) return;
  const fotos = (j.propio ? [`<div style="--f:${j.foco};background:${j.base}">${capas(j, '')}</div>`] : []).concat(j.capturas.map((c, i) => `<img src="${M}${c}" alt="Captura ${i + 1} de ${j.nombre}">`));
  
  d.innerHTML = `<div class="pasos">${fotos.length > 1 ? `<button type="button" class="redondo" data-p="-1" aria-label="Imagen anterior"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="redondo" data-p="1" aria-label="Imagen siguiente"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg></button>` : ''}<button type="button" class="redondo" data-cerrar aria-label="Cerrar">${ico('x')}</button></div>
  <div class="galeria" tabindex="0" aria-label="Imágenes de ${j.nombre}">${fotos.join('')}</div>
  <div class="ficha-c"><h2 id="f-nombre">${j.nombre}</h2><p class="meta">${j.genero}, hecho con ${j.motor}</p><p class="grande">${j.resumen}</p>${j.detalles !== j.resumen ? `<p>${j.detalles}</p>` : ''}<h3>Cómo se juega</h3><p>${j.controles}</p>
  <div class="acciones"><a class="boton" href="${j.url}" target="_blank" rel="noopener">${ico('play')}Jugar</a>${j.tutorial ? `<a class="boton hueco" href="${j.tutorial}" target="_blank" rel="noopener">Ver tutoriales</a>` : ''}<button type="button" class="boton hueco" data-copia>Copiar enlace</button></div></div>`;
  d.showModal(); d.scrollTop = 0;
  const g = $('.galeria', d), mueve = n => g.scrollBy({ left: n * g.clientWidth, behavior: quieto ? 'auto' : 'smooth' });
  d.onclick = e => { const p = e.target.closest('[data-p]'); if (e.target === d || e.target.closest('[data-cerrar]')) d.close(); else if (p) mueve(+p.dataset.p); else if (e.target.closest('[data-copia]')) navigator.clipboard.writeText(j.url).then(() => avisar('Enlace copiado'), () => avisar(j.url)) };
}

/* ---------- Beta testers ---------- */
{
  const d = $('#dias'), alt = [30, 42, 34, 50, 44, 58, 48, 40, 54, 62, 52, 66, 60, 74];
  d.innerHTML = alt.map((h, i) => `<span style="height:${h * .82}%">${i + 1}</span>`).join('') + `<img src="${M}robot.webp" alt="" width="306" height="320">`;
  const ss = $$('span', d), r = $('img', d); let v = quieto ? 13 : 0;
  const coloca = p => { const i = Math.min(13, Math.floor(p)), f = p - i, a = ss[i], b = ss[Math.min(13, i + 1)], cx = s => s.offsetLeft + s.offsetWidth / 2, y = a.offsetHeight + (b.offsetHeight - a.offsetHeight) * f + Math.sin(f * Math.PI) * d.offsetHeight * .16; r.style.transform = `translate(${cx(a) + (cx(b) - cx(a)) * f - r.offsetWidth / 2}px,${-y}px) rotate(${Math.sin(f * Math.PI) * 10}deg)`; ss.forEach((s, k) => s.classList.toggle('si', k <= i)) };
  if (quieto) { const o = () => coloca(13); r.onload = o; addEventListener('resize', o); o() }
  else bucle(d, dt => { const b = d.getBoundingClientRect(), m = lim((innerHeight * .92 - b.top) / (innerHeight * .72), 0, 1) * 13; v += (m - v) * Math.min(1, dt * 6); if (Math.abs(m - v) < .01) v = m; coloca(v) });
  // Móvil con los juegos: el personaje se sale de la pantalla
  const mv = $('#movil'), pan = $('.pantalla', mv), sale = $('.sale', mv); let k = 0;
  const pasa = () => { const j = PROPIOS[k++ % PROPIOS.length]; mv.style.setProperty('--f', j.foco); const [f, g] = capas(j).split('<img').slice(1).map(x => '<img' + x); pan.style.background = j.base; pan.innerHTML = f; sale.innerHTML = g };
  pasa(); if (!quieto) { let t = 0; bucle(mv, dt => { t += dt; if (t > 3.2) { t = 0; pasa() } const b = mv.getBoundingClientRect(); mv.style.setProperty('--rx', lim((b.top + b.height / 2 - innerHeight / 2) / innerHeight, -1, 1) * -16 + 'deg') });
    $('.panel').addEventListener('pointermove', e => { const b = $('.panel').getBoundingClientRect(); mv.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 34 + 'deg') }) }
  const f = $('#f-beta'), cs = $$('input,textarea', f), E = $('#b-estado');
  try { const p = JSON.parse(sessionStorage.getItem('mfr.beta') || '{}'); cs.forEach(c => c.value = p[c.id] ?? '') } catch {}
  f.oninput = () => { try { sessionStorage.setItem('mfr.beta', JSON.stringify(Object.fromEntries(cs.map(c => [c.id, c.value])))) } catch {} };
  f.onsubmit = e => {
    e.preventDefault(); const [a, m, t] = cs.map(c => c.value.trim()), as = 'Solicitud beta tester: ' + a, cu = `Nombre o apodo: ${a}\nCorreo de Google: ${m}\n\n${t}`;
    if (e.submitter?.value === 'copiar') navigator.clipboard.writeText(`Para: frmoisesfr.dev@gmail.com\nAsunto: ${as}\n\n${cu}`).then(() => E.textContent = 'Solicitud copiada. Pégala en un correo para frmoisesfr.dev@gmail.com.', () => E.textContent = 'El navegador no ha permitido copiar. Escribe a frmoisesfr.dev@gmail.com.');
    else { location.href = `mailto:frmoisesfr.dev@gmail.com?subject=${encodeURIComponent(as)}&body=${encodeURIComponent(cu)}`; E.textContent = 'Revisa el borrador en tu aplicación de correo y envíalo. Si no se abre, pulsa «Copiar solicitud».' }
  };
}

/* ---------- Academia ---------- */
{
  const L = { metroid: 'Plataformas y coleccionables', isla: 'Cámaras y puesta en escena', escena3d: 'Primer escenario y prefabs', atardecer: 'Iluminación y partículas' };
  $('#lecciones').innerHTML = Object.entries(L).map(([id, t]) => { const j = por(id); return `<article><img src="${M}${j.capturas[0]}" alt="Captura de ${j.nombre}" loading="lazy" width="1480" height="925"><h4>${t}</h4><p>Con el proyecto ${j.nombre}</p><a href="${j.tutorial}" target="_blank" rel="noopener" aria-label="Ver tutoriales de ${j.nombre}">Ver tutoriales</a><a href="${j.url}" target="_blank" rel="noopener" aria-label="Probar ${j.nombre}">Probar</a></article>` }).join('');
  const c = $('#cine'), v = $('#viaje');
  if (!quieto) {
    bucle(c, () => { const p = lim(-c.getBoundingClientRect().top / (c.offsetHeight - innerHeight), 0, 1), s = p * p * (3 - 2 * p); c.style.setProperty('--z', (1 - s * .4).toFixed(4)); c.style.setProperty('--r', s * 60 + 'px') });
    new IntersectionObserver(e => e[0].isIntersecting ? v.play().catch(() => {}) : v.pause()).observe(c);
  }
}

/* ---------- Sobre mí ---------- */
$('#n-juegos').textContent = JUEGOS.length;
new IntersectionObserver((e, o) => {
  if (!e[0].isIntersecting) return; o.disconnect();
  import('./figuras.js?v=7').then(({ pixeles }) => {
    $$('#habilidades li').forEach(l => l.innerHTML = `<span>${pixeles(l.dataset.f)}${l.textContent}</span>`);
    if (!quieto) return import('./sobre3d.js?v=7').then(m => m.default({ bucle, lim, esOscuro }));
  }).catch(e => { document.documentElement.classList.remove('sobre3d'); console.warn('Sin escenas 3D:', e) });
}, { rootMargin: '1400px' }).observe($('#sobre-mi'));
if (!quieto) {
  // Las cifras cuentan hasta su valor al aparecer
  const c = $('#cifras'); let k = 0; const ns = $$('b', c).map(b => [b, +b.textContent]);
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); const t0 = performance.now(), paso = t => { k = lim((t - t0) / 1300, 0, 1); ns.forEach(([b, n]) => b.textContent = Math.round(n * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(paso) }; requestAnimationFrame(paso) }, { threshold: .6 }).observe(c);
}

/* ---------- Enlaces antiguos que siguen funcionando ---------- */
{
  const ruta = () => { const k = { '#aula': 'aula', '#coleccion': 'favs' }[location.hash]; if (k) { filtrar(k); $('#explorar').scrollIntoView() } else if (location.hash === '#novedades') $('#destacados').scrollIntoView() };
  addEventListener('hashchange', ruta); ruta();
  if ('serviceWorker' in navigator && location.hostname.endsWith('github.io')) addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
