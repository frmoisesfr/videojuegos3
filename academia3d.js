// «De jugar a crear»: el vídeo se desintegra en decenas de miles de partículas
// que giran en remolino y acaban escribiendo CREAR.
import * as T from './lib/three.js?v=9';

const $ = (s, r = document) => r.querySelector(s);
const RUIDO = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float dist(vec2 u){return .72*(u.x*.75+(1.-u.y)*.25)+.28*ns(u*vec2(7.,4.));}`;

export default async function ({ bucle, lim, esOscuro }) {
  const sec = $('#cine'), marco = $('.marco', sec), video = $('#viaje'), cv = $('#c-academia');
  const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: 'high-performance' }); r.setClearColor(0, 0);
  const s = new T.Scene(), FOV = 40, ALTO = 10, D = ALTO / 2 / Math.tan(FOV * Math.PI / 360), cam = new T.PerspectiveCamera(FOV, 1, .1, 60);
  await document.fonts?.load('900 100px Unbounded').catch(() => {});
  const poster = new T.Texture(), tv = new T.VideoTexture(video); [poster, tv].forEach(t => { t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter });
  const im = new Image(); im.src = video.poster; await im.decode(); poster.image = im; poster.needsUpdate = true;
  const col = h => new T.Color(h).convertLinearToSRGB();
  const U = { v: { value: poster }, cub: { value: new T.Vector4(0, 0, 1, 1) }, tam: { value: new T.Vector2(16, 10) }, f: { value: -.2 }, g: { value: 0 }, u: { value: 0 }, px: { value: 4 }, m: { value: new T.Vector3(0, 0, 0) }, ca: { value: col('#5335c8') }, cb: { value: col('#8468ef') }, luz: { value: col('#c1ff46') }, fin: { value: 0 } };
  // Superficie: el vídeo intacto. Por donde pasa el frente se ve la malla y después desaparece
  const sup = new T.Mesh(new T.PlaneGeometry(1, 1, 90, 56), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `uniform vec2 tam;uniform float f;varying vec2 vU;varying float vD;${RUIDO}
    void main(){vU=uv;vD=dist(uv)-f;float b=exp(-vD*vD*90.);vec3 p=vec3(position.xy*tam,b*.9);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D v;uniform vec4 cub;uniform vec2 tam;uniform float f;uniform vec3 luz,cb;varying vec2 vU;varying float vD;${RUIDO}
    void main(){float d=dist(vU)-f;if(d<0.)discard;vec3 c=texture2D(v,cub.xy+vU*cub.zw).rgb;vec2 q=abs(fract(vU*tam*3.2)-.5);float w=max(fwidth(vU.x*tam.x*3.2),.0001);float l=smoothstep(.5-w*1.4,.5-w*.3,max(q.x,q.y));float z=exp(-d*16.);
      c=mix(c,c*(1.-z*.55)+mix(cb,luz,z)*l*z*1.2,min(1.,z*1.4));c+=luz*exp(-d*170.)*.8;gl_FragColor=vec4(c,1.);}` })); sup.frustumCulled = false; s.add(sup);

  let puntos = null, W = 16, ratio = 0;
  const mat = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `attribute vec2 a;attribute vec4 meta;uniform sampler2D v;uniform vec4 cub;uniform vec2 tam;uniform float f,g,u,px,fin;uniform vec3 m,ca,cb;varying vec4 vC;${RUIDO}
    void main(){float d=f-dist(a);if(d<0.){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=0.;vC=vec4(0.);return;}
      float t=1.-exp(-d*3.2),r=meta.w,e=smoothstep(0.,1.,clamp((g*1.45-r*.45),0.,1.));
      vec3 o=vec3((a-.5)*tam,0.);
      // Remolino con ruido
      float an=t*t*(2.6+r*1.8)+u*.10*t,R=length(o.xy)*(1.-t*.52)+t*(.5+r*2.2);float a0=atan(o.y,o.x)+an;
      vec3 w=vec3(cos(a0)*R*1.25,sin(a0)*R*.72,sin(a0*2.+r*6.28)*t*2.6+t*(r-.35)*5.);
      w+=t*.55*vec3(ns(o.xy*.7+u*.22)-.5,ns(o.yx*.7-u*.2+9.)-.5,ns(o.xy*.5+u*.16+4.)-.5)*2.;
      vec3 p=mix(o,w,smoothstep(0.,.35,t));
      vec3 k=meta.xyz+.03*vec3(sin(u*1.4+r*40.),cos(u*1.2+r*50.),0.);
      vec3 c1=mix(p,k,e);c1.z+=sin(e*3.14159)*(1.2+r*2.);c1.xy+=vec2(-(k.y-p.y),k.x-p.x)*sin(e*3.14159)*.16;
      vec2 q=c1.xy-m.xy;float h=exp(-dot(q,q)*.9)*m.z*step(.01,t);c1.xy+=normalize(q+.001)*h*.75;c1.z+=h*1.3;
      vec3 c=texture2D(v,cub.xy+a*cub.zw).rgb;float br=exp(-d*9.);c=mix(c,mix(ca,cb,clamp(meta.y/3.+.5+(r-.5)*.5,0.,1.)),e*.94);c=mix(c,cb,max(br*.35,t*.42));
      vC=vec4(c,mix(mix(1.,.9,t),1.,e));vec4 vp=viewMatrix*vec4(c1,1.);gl_Position=projectionMatrix*vp;gl_PointSize=px*mix(mix(1.12,.62+r*.5,smoothstep(0.,.3,t)),.58+r*.28,e)*${D.toFixed(3)}/-vp.z;}`,
    fragmentShader: `varying vec4 vC;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float a=1.-smoothstep(.40,.5,d);if(a<.02)discard;gl_FragColor=vec4(vC.rgb,vC.a*a);}` });

  function palabra(n) {
    // Puntos repartidos por dentro de las letras
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = 1400; c.height = 420; x.transform(1, 0, -.16, 1, 34, 0); x.font = '900 290px Unbounded'; x.letterSpacing = '-20px'; x.textAlign = 'center'; x.textBaseline = 'middle'; const mw = x.measureText('CREAR').width; x.translate(700, 215); x.scale(Math.min(1, 1270 / mw), Math.min(1, 1270 / mw)); x.fillText('CREAR', 0, 0);
    const d = x.getImageData(0, 0, 1400, 420).data, ok = []; for (let y = 0; y < 420; y += 2) for (let i = 0; i < 1400; i += 2) if (d[(y * 1400 + i) * 4 + 3] > 128) ok.push([i, y]);
    const an = Math.min(W * .84, 13.5), e = an / 1270, a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const [X, Y] = ok[Math.random() * ok.length | 0]; a.set([(X + Math.random() * 2 - 700) * e, (210 - Y - Math.random() * 2) * e + .55, (Math.random() - .5) * .5, Math.random()], i * 4) } return a;
  }
  function medir() {
    const w = marco.clientWidth, h = marco.clientHeight; if (!w || !h) return; const dpr = Math.min(devicePixelRatio, w < 700 ? 1.6 : 1.75); r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); W = ALTO * w / h; U.tam.value.set(W, ALTO); encuadre();
    if (Math.abs(w / h - ratio) < .02 && puntos) { U.px.value = h * dpr / puntos.filas; return } ratio = w / h;
    const N = w < 700 ? 42000 : 78000, filas = Math.round(Math.sqrt(N / ratio)), cols = Math.round(filas * ratio), n = filas * cols, a = new Float32Array(n * 2);
    for (let y = 0, i = 0; y < filas; y++) for (let x = 0; x < cols; x++) { a[i++] = (x + .5) / cols; a[i++] = (y + .5) / filas }
    if (puntos) { s.remove(puntos); puntos.geometry.dispose() }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new T.BufferAttribute(a, 2)); g.setAttribute('meta', new T.BufferAttribute(palabra(n), 4));
    puntos = new T.Points(g, mat); puntos.filas = filas; puntos.frustumCulled = false; s.add(puntos); U.px.value = h * dpr / filas;
  }
  // Recorte del vídeo como object-fit: cover
  function encuadre() { const t = U.v.value === tv ? video.videoWidth / video.videoHeight : im.naturalWidth / im.naturalHeight, k = W / ALTO, x = Math.min(1, k / t), y = Math.min(1, t / k); U.cub.value.set((1 - x) / 2, (1 - y) / 2, x, y) }
  const tema = () => { const o = esOscuro(); U.ca.value.copy(col(o ? '#7a5cf0' : '#3b23a0')); U.cb.value.copy(col(o ? '#c1ff46' : '#7a5cf0')) }; tema(); document.addEventListener('tema', tema);
  medir(); new ResizeObserver(medir).observe(marco);
  let mx = 0, my = 0, hv = 0, cx = 0, cy = 0, p = 0;
  if (matchMedia('(hover:hover)').matches) { marco.addEventListener('pointermove', e => { const b = marco.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - .5; my = .5 - (e.clientY - b.top) / b.height; hv = 1 }); marco.addEventListener('pointerleave', () => { hv = 0; mx = my = 0 }) }
  const ini = $('.cine-texto', sec), fin = $('.cine-fin', sec), velo = $('.cine-velo', sec), su = t => { t = lim(t, 0, 1); return t * t * (3 - 2 * t) };
  sec.classList.add('particulas');
  bucle(marco, (dt, t) => {
    const b = sec.getBoundingClientRect(), meta = lim(-b.top / (b.height - innerHeight), 0, 1); p += (meta - p) * (1 - Math.exp(-dt * 8)); if (Math.abs(meta - p) < .0003) p = meta;
    if (U.v.value !== tv && video.readyState >= 2 && !video.paused) { U.v.value = tv; encuadre() }
    U.u.value = t % 1000; U.f.value = -.06 + lim((p - .05) / .5, 0, 1) * 1.12 + lim((p - .55) / .45, 0, 1) * .35; U.g.value = su((p - .5) / .33); sup.visible = U.f.value < 1.02;
    ini.style.opacity = velo.style.opacity = 1 - su((p - .05) / .13); ini.style.transform = `translateY(${-su(p / .2) * 60}px)`; const kf = su((p - .8) / .1); fin.style.opacity = kf; fin.style.transform = `translateY(${(1 - kf) * 30}px)`; fin.style.visibility = kf < .02 ? 'hidden' : '';
    const q = 1 - Math.exp(-dt * 4), mov = su((p - .06) / .3); cx += (mx - cx) * q; cy += (my - cy) * q; const M = U.m.value; M.x += (mx * W - M.x) * q * 2; M.y += (my * ALTO - M.y) * q * 2; M.z += (hv - M.z) * q;
    const vuelta = Math.sin(lim((p - .1) / .7, 0, 1) * Math.PI); cam.position.set((cx * 3 + vuelta * 2.6) * mov, (cy * 1.8 - vuelta * 1.1) * mov, D - vuelta * 1.2); cam.lookAt(0, 0, 0); r.render(s, cam);
  });
  cv.addEventListener('webglcontextlost', () => sec.classList.remove('particulas'));
}
