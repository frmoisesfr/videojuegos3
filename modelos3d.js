// Biblioteca de objetos 3D con materiales realistas (metal, cerámica, vidrio).
// Cada modelo se apoya en y = 0, mide unas 4 unidades y puede tener su propia animación.
import * as T from './lib/three.js?v=9';

const PI = Math.PI;
export const M = {
  grafito: new T.MeshStandardMaterial({ color: '#2a2d38', metalness: .55, roughness: .42 }),
  negro: new T.MeshStandardMaterial({ color: '#14151c', metalness: .3, roughness: .5 }),
  alu: new T.MeshStandardMaterial({ color: '#cdd2de', metalness: .95, roughness: .3 }),
  acero: new T.MeshStandardMaterial({ color: '#9096a6', metalness: 1, roughness: .22 }),
  blanco: new T.MeshStandardMaterial({ color: '#eef0f5', metalness: .05, roughness: .42 }),
  violeta: new T.MeshStandardMaterial({ color: '#5a41c6', metalness: .5, roughness: .3 }),
  oro: new T.MeshStandardMaterial({ color: '#d2a75a', metalness: 1, roughness: .3 }),
  tela: new T.MeshStandardMaterial({ color: '#1d1e29', metalness: 0, roughness: .88 }),
  placa: new T.MeshStandardMaterial({ color: '#17342f', metalness: .25, roughness: .55 }),
  vidrio: new T.MeshPhysicalMaterial({ color: '#dfe6ff', metalness: 0, roughness: .06, transparent: true, opacity: .2, envMapIntensity: 1.6, depthWrite: false }),
  luz: new T.MeshStandardMaterial({ color: '#b6ec3a', emissive: '#a5e01f', emissiveIntensity: 1.1, roughness: .4 }),
  rojo: new T.MeshBasicMaterial({ color: '#ff3048' })
};

// Entorno de estudio: paneles de luz suaves que se reflejan en los metales
export function estudio(r) {
  const s = new T.Scene(), p = new T.PMREMGenerator(r), panel = (w, h, x, y, z, i, c = '#fff') => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m) };
  s.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=p.y*.5+.5;gl_FragColor=vec4(mix(vec3(.16,.16,.2),vec3(.62,.64,.72),smoothstep(.2,.95,h)),1.);}' })));
  panel(14, 8, 0, 18, 4, 7); panel(6, 16, -18, 6, 8, 5); panel(5, 14, 18, 5, 6, 3.4, '#cfd6ff'); panel(16, 2, 0, 5, -20, 4); panel(9, 3, 9, 10, 17, 3);
  const t = p.fromScene(s, .025, .1, 100).texture; p.dispose(); return t;
}

const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
const pantalla = t => new T.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .75, roughness: .25, metalness: 0 });
const caja = (w, h, d, r = .05, s = 3) => new T.RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), cil = (a, b, h, s = 48) => new T.CylinderGeometry(a, b, h, s), bola = (r, s = 32) => new T.SphereGeometry(r, s, s / 2 | 0);
const tubo = (pts, r, s = 48) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), s, r, 12);
// Añade una pieza a un grupo
const pon = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = !mat.transparent; g.add(m); return m };
const sub = (g, x = 0, y = 0, z = 0) => { const s = new T.Group(); s.position.set(x, y, z); g.add(s); return s };

const CODIGO = [['using ', '#b69cff', 'UnityEngine;', '#dfe3f5'], [], ['public class ', '#b69cff', 'Jugador ', '#7fe0ff', ': MonoBehaviour', '#dfe3f5'], ['{', '#dfe3f5'], ['   public float ', '#b69cff', 'velocidad = ', '#dfe3f5', '6f;', '#c1ff46'], [], ['   void ', '#b69cff', 'Update', '#7fe0ff', '()', '#dfe3f5'], ['   {', '#dfe3f5'], ['      float ', '#b69cff', 'x = Input.', '#dfe3f5', 'GetAxis', '#7fe0ff', '("Horizontal");', '#c1ff46'], ['      transform.', '#dfe3f5', 'Translate', '#7fe0ff', '(x * velocidad);', '#dfe3f5'], ['   }', '#dfe3f5'], ['}', '#dfe3f5']];
const texCodigo = () => lienzo(1024, 640, (x, w, h) => {
  x.fillStyle = '#12131c'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c1e2b'; x.fillRect(0, 0, w, 54); x.fillRect(0, 54, 62, h); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(30 + i * 30, 27, 8, 0, 7); x.fill() });
  x.font = '500 25px "Inter Tight",sans-serif'; x.fillStyle = '#a9abbc'; x.fillText('Jugador.cs', 140, 36); x.font = '500 27px ui-monospace,Menlo,Consolas,monospace';
  CODIGO.forEach((l, i) => { const y = 104 + i * 43; x.fillStyle = '#555a75'; x.fillText(String(i + 1).padStart(2), 14, y); let px = 84; for (let k = 0; k < l.length; k += 2) { x.fillStyle = l[k + 1]; x.fillText(l[k], px, y); px += x.measureText(l[k]).width } });
});

function portatil() {
  const g = new T.Group(), b = sub(g, 0, .1, .55); pon(b, caja(4.5, .16, 3, .07), M.alu); pon(b, caja(4, .02, 1.35, .01), M.negro, 0, .085, -.4);
  const te = new T.InstancedMesh(caja(.24, .05, .22, .02, 1), M.grafito, 70), m = new T.Matrix4(); for (let i = 0; i < 70; i++) te.setMatrixAt(i, m.makeTranslation(-1.82 + (i % 14) * .28, .105, -.92 + (i / 14 | 0) * .26)); b.add(te); pon(b, caja(1.4, .015, .82, .01), M.acero, 0, .082, .85);
  const t = sub(g, 0, .18, -.92); t.rotation.x = -.26; pon(t, caja(4.5, 2.95, .1, .05), M.alu, 0, 1.47, 0); pon(t, new T.PlaneGeometry(4.3, 2.72), M.negro, 0, 1.48, .052); pon(t, new T.PlaneGeometry(4.16, 2.6), pantalla(texCodigo()), 0, 1.48, .056); return { g };
}

function chip() {
  const g = new T.Group(), p = sub(g, 0, 2.05, 0); p.rotation.x = 1.05; g.userData.incl = p;
  const pistas = lienzo(1024, 1024, (x, w) => { x.fillStyle = '#132b28'; x.fillRect(0, 0, w, w); x.strokeStyle = '#3f8f7c'; x.lineWidth = 4; for (let l = 0; l < 4; l++) { x.save(); x.translate(512, 512); x.rotate(l * PI / 2); for (let i = -9; i <= 9; i++) { const k = i * 26, q = i * 46; x.beginPath(); x.moveTo(k, -300); x.lineTo(k, -345 - (9 - Math.abs(i)) * 6); x.lineTo(q, -400 - (9 - Math.abs(i)) * 5); x.lineTo(q, -480); x.stroke(); x.fillStyle = '#d2a75a'; x.beginPath(); x.arc(q, -484, 9, 0, 7); x.fill() } x.restore() } });
  pon(p, caja(4.1, .16, 4.1, .06), M.placa); const c = pon(p, new T.PlaneGeometry(4, 4), new T.MeshStandardMaterial({ map: pistas, roughness: .5, metalness: .25 }), 0, .083, 0, -PI / 2);
  pon(p, caja(2.35, .22, 2.35, .05), M.negro, 0, .18, 0); pon(p, caja(1.75, .14, 1.75, .06), M.alu, 0, .34, 0);
  const n = 11, pa = new T.InstancedMesh(caja(.09, .07, .3, .02, 1), M.oro, n * 4), m = new T.Matrix4(), q = new T.Matrix4(); for (let l = 0; l < 4; l++) for (let i = 0; i < n; i++) pa.setMatrixAt(l * n + i, q.makeRotationY(l * PI / 2).multiply(m.makeTranslation((i - 5) * .19, .13, 1.28))); p.add(pa);
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + .26; pon(p, caja(.24, .12, .13, .02), i % 3 ? M.negro : M.oro, Math.cos(a) * 1.78, .13, Math.sin(a) * 1.78, 0, i % 2 ? PI / 2 : 0) }
  pon(p, new T.PlaneGeometry(1.4, 1.4), new T.MeshStandardMaterial({ transparent: true, roughness: .5, metalness: .4, map: lienzo(512, 512, x => { x.fillStyle = '#4a4f60'; x.font = '900 104px Unbounded'; x.letterSpacing = '-6px'; x.textAlign = 'center'; x.fillText('MFR', 250, 250); x.font = '600 40px "Inter Tight"'; x.letterSpacing = '4px'; x.fillText('64 BIT', 256, 330) }) }), 0, .413, 0, -PI / 2);
  // Soporte
  pon(g, caja(1.6, .12, 1.1, .05), M.grafito, 0, .06, -.45); pon(g, cil(.07, .07, 1.9), M.acero, 0, 1, -.55); return { g };
}

function atomo() {
  const g = new T.Group(), c = sub(g, 0, 2.35, 0), os = []; for (let i = 0; i < 14; i++) { const y = 1 - (i + .5) / 7, a = i * 2.4, k = Math.sqrt(1 - y * y); pon(c, bola(.33), i % 2 ? M.violeta : M.alu, Math.cos(a) * k * .46, y * .46, Math.sin(a) * k * .46) }
  [.15, 1.2, 2.25].forEach((r, i) => { const e0 = sub(c); e0.rotation.z = r; const o = sub(e0); o.rotation.x = 1.2; pon(o, new T.TorusGeometry(2.1, .03, 12, 120), M.acero); const e = sub(o); pon(e, bola(.13), M.luz, 2.1, 0, 0); os.push([e, 1.1 + i * .35, i * 2]) });
  pon(g, cil(.05, .05, 1.8), M.acero, 0, .9, 0); pon(g, cil(.55, .62, .12), M.grafito, 0, .06, 0); return { g, anima: t => os.forEach(([e, v, f]) => e.rotation.z = t * v + f) };
}

function birrete() {
  const g = new T.Group(), b = sub(g, 0, 1.35, 0); b.rotation.set(.22, 0, -.1); const perf = [[1.24, -.95], [1.3, -.93], [1.3, -.8], [1.24, -.2], [1.1, .22], [.5, .32], [0, .34]].map(p => new T.Vector2(...p)); const tl = M.tela.clone(); tl.side = T.DoubleSide; pon(b, new T.LatheGeometry(perf, 56), tl); pon(b, new T.TorusGeometry(1.29, .045, 12, 64), M.violeta, 0, -.84, 0, PI / 2);
  pon(b, caja(3.7, .1, 3.7, .04), M.tela, 0, .4, 0, 0, PI / 4); pon(b, cil(.13, .13, .08), M.oro, 0, .48, 0); pon(b, tubo([[0, .5, 0], [.8, .52, .5], [1.62, .5, .98], [1.86, .3, 1.12], [1.88, -.5, 1.14]], .032), M.oro); pon(b, bola(.1), M.oro, 1.88, -.55, 1.14); pon(b, cil(.07, .15, .72, 24), M.violeta, 1.88, -.98, 1.14);
  // Libros debajo
  pon(g, caja(3.1, .34, 2.2, .04), M.violeta, 0, .17, 0, 0, .12); pon(g, caja(3, .25, 2.14, .01), M.blanco, .08, .17, .03, 0, .12); b.position.y = 1.42; return { g };
}

function diploma() {
  const g = new T.Group(), p = sub(g, 0, .12, 0); p.rotation.x = -.12; pon(p, caja(3.3, 4.2, .16, .04), M.grafito, 0, 2.1, 0);
  const t = lienzo(780, 1000, (x, w, h) => {
    x.fillStyle = '#f7f5ee'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5a41c6'; x.lineWidth = 5; x.strokeRect(38, 38, w - 76, h - 76); x.lineWidth = 1.500; x.strokeRect(52, 52, w - 104, h - 104); x.textAlign = 'center'; x.fillStyle = '#23243a'; x.font = '700 31px "Inter Tight"'; x.letterSpacing = '7px'; x.fillText('DIPLOMA DE', w / 2, 195); x.letterSpacing = '-3px'; x.font = '800 62px Unbounded'; x.fillText('Estudios', w / 2, 285); x.fillText('Avanzados', w / 2, 358);
    x.letterSpacing = '0px'; x.fillStyle = '#5a41c6'; x.fillRect(w / 2 - 50, 400, 100, 5); x.fillStyle = '#b9b6ac'; [560, 470, 520, 390].forEach((l, i) => x.fillRect((w - l) / 2, 462 + i * 38, l, 9)); x.strokeStyle = '#23243a'; x.lineWidth = 3.500; x.beginPath(); x.moveTo(130, 800); x.bezierCurveTo(180, 710, 200, 860, 245, 780); x.bezierCurveTo(270, 740, 280, 830, 340, 785); x.stroke(); x.fillStyle = '#b9b6ac'; x.fillRect(120, 840, 240, 4) });
  pon(p, new T.PlaneGeometry(2.95, 3.8), new T.MeshStandardMaterial({ map: t, roughness: .75 }), 0, 2.1, .083); pon(p, cil(.34, .34, .06), M.oro, .85, .95, .11, PI / 2); pon(p, new T.TorusGeometry(.25, .02, 8, 40), M.oro, .85, .95, .15); [-1, 1].forEach(k => pon(p, caja(.17, .62, .02, .01), M.violeta, .85 + k * .13, .55, .1, 0, 0, k * .22));
  pon(p, new T.PlaneGeometry(2.95, 3.8), M.vidrio, 0, 2.1, .17); pon(g, caja(2.4, .12, 1.1, .04), M.grafito, 0, .06, -.2); pon(g, caja(.16, 3, .1, .03), M.acero, 0, 1.45, -.75, .3); return { g };
}

function microscopio() {
  const g = new T.Group(); pon(g, caja(2, .3, 2.5, .13), M.grafito, 0, .15, 0); pon(g, cil(.3, .34, .12), M.alu, 0, .35, .5); pon(g, cil(.2, .2, .05), M.luz, 0, .42, .5);
  // Brazo curvo
  const s = new T.Shape(); s.moveTo(-1.05, .2); s.lineTo(-1.1, 2.4); s.bezierCurveTo(-1.1, 3.35, -.5, 3.6, .3, 3.5); s.lineTo(.3, 2.95); s.bezierCurveTo(-.35, 3.05, -.55, 2.8, -.55, 2.2); s.lineTo(-.5, .2); const e = new T.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3, curveSegments: 24 }); e.translate(0, 0, -.25); e.rotateY(-PI / 2); pon(g, e, M.blanco);
  pon(g, caja(1.6, .1, 1.5, .03), M.negro, 0, 1.35, .42); pon(g, caja(.9, .025, .32, .01), M.vidrio, 0, 1.42, .5); pon(g, cil(.13, .13, .03), M.violeta, 0, 1.42, .5); [-1, 1].forEach(k => { pon(g, cil(.27, .27, .2), M.acero, k * .48, 1.05, -.72, 0, 0, PI / 2); pon(g, cil(.15, .15, .28), M.negro, k * .5, 1.05, -.72, 0, 0, PI / 2) });
  const t = sub(g, 0, 3.05, .5); pon(t, cil(.36, .4, .5), M.blanco, 0, .08, 0); pon(t, cil(.44, .3, .22), M.acero, 0, -.27, 0); [[0, 0], [.55, 2.2], [.55, 4.1]].forEach(([i, a]) => { const o = sub(t, 0, -.36, 0); o.rotation.set(Math.cos(a) * i, 0, Math.sin(a) * i); pon(o, cil(.13, .13, .42), M.alu, 0, -.24, 0); pon(o, cil(.12, .06, .2), M.oro, 0, -.54, 0) });
  const o = sub(t, 0, .34, 0); o.rotation.x = .62; pon(o, cil(.3, .3, .3), M.grafito, 0, .1, 0); [-1, 1].forEach(k => { pon(o, cil(.17, .17, .85), M.blanco, k * .24, .6, 0); pon(o, cil(.21, .19, .26), M.negro, k * .24, 1.1, 0) }); g.scale.setScalar(1.02); return { g };
}

function pizarra() {
  // Aula: pizarra digital con pie y mesa del profesor con portátil
  const g = new T.Group(), t = lienzo(1200, 720, (x, w, h) => {
    const d = x.createLinearGradient(0, 0, w, h); d.addColorStop(0, '#1b1740'); d.addColorStop(1, '#3a2a94'); x.fillStyle = d; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 66px Unbounded'; x.letterSpacing = '-4px'; x.fillText('Programación', 62, 128); x.letterSpacing = '0px'; x.fillStyle = '#c1ff46'; x.fillRect(66, 160, 120, 8);
    x.strokeStyle = '#ffffffb0'; x.lineWidth = 4; x.font = '650 32px "Inter Tight"'; x.textAlign = 'center'; [['Idea', 170, 320], ['Diseño', 470, 320], ['Código', 770, 320], ['Prueba', 1040, 520], ['Juego', 640, 560]].forEach(([n, a, b], i) => { x.fillStyle = i === 4 ? '#c1ff46' : '#ffffff1c'; x.beginPath(); x.roundRect(a - 105, b - 45, 210, 90, 18); x.fill(); x.stroke(); x.fillStyle = i === 4 ? '#151433' : '#fff'; x.fillText(n, a, b + 11) });
    const f = (a, b, c, e) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, e); x.stroke(); const an = Math.atan2(e - b, c - a); x.beginPath(); x.moveTo(c, e); x.lineTo(c - 18 * Math.cos(an - .5), e - 18 * Math.sin(an - .5)); x.moveTo(c, e); x.lineTo(c - 18 * Math.cos(an + .5), e - 18 * Math.sin(an + .5)); x.stroke() }; f(280, 320, 358, 320); f(580, 320, 658, 320); f(860, 370, 960, 468); f(930, 525, 754, 552) });
  pon(g, caja(4.7, 2.95, .14, .06), M.negro, 0, 2.65, -.5); pon(g, new T.PlaneGeometry(4.5, 2.72), pantalla(t), 0, 2.65, -.425); [-1, 1].forEach(k => { pon(g, caja(.12, 2.4, .12, .03), M.acero, k * 1.55, 1.2, -.62); pon(g, caja(.16, .1, 1.5, .04), M.grafito, k * 1.55, .05, -.5) });
  const m = sub(g, 1.15, 0, 1.15); pon(m, caja(1.9, .08, .95, .03), M.blanco, 0, 1, 0); [[-.85, -.38], [.85, -.38], [-.85, .38], [.85, .38]].forEach(([x, z]) => pon(m, cil(.03, .03, 1), M.acero, x, .5, z)); const p = portatil().g; p.scale.setScalar(.2); p.position.set(.1, 1.04, 0); p.rotation.y = PI - .5; m.add(p); return { g };
}

function impresora() {
  const g = new T.Group(); pon(g, caja(3.7, .36, 3.1, .08), M.grafito, 0, .18, 0); pon(g, new T.PlaneGeometry(.8, .2), pantalla(lienzo(256, 64, x => { x.fillStyle = '#10121c'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#c1ff46'; x.fillRect(14, 38, 150, 10); x.fillStyle = '#fff'; x.font = '700 22px "Inter Tight"'; x.fillText('Imprimiendo', 14, 26) })), .95, .19, 1.556);
  [-1, 1].forEach(k => { pon(g, caja(.2, 3.8, .24, .03), M.alu, k * 1.7, 2.15, -.35); pon(g, cil(.03, .03, 3.6), M.acero, k * 1.5, 2.1, -.35) }); pon(g, caja(3.6, .22, .26, .03), M.alu, 0, 4.05, -.35);
  pon(g, caja(2.5, .08, 2.5, .03), M.negro, 0, .5, .1); pon(g, caja(2.4, .02, 2.4, .01), M.vidrio, 0, .55, .1);
  const eje = sub(g, 0, 2.6, -.35); pon(eje, caja(3.3, .14, .14, .03), M.acero); [-1, 1].forEach(k => pon(eje, caja(.36, .4, .4, .05), M.grafito, k * 1.6)); const cab = sub(eje); pon(cab, caja(.62, .66, .5, .07), M.blanco, 0, 0, .3); pon(cab, cil(.17, .17, .05), M.negro, 0, .05, .56, PI / 2); pon(cab, caja(.3, .2, .3, .03), M.alu, 0, -.4, .4); pon(cab, cil(.09, .02, .16), M.oro, 0, -.56, .4);
  // Jarrón torneado que crece capa a capa
  const pf = []; for (let i = 0; i <= 40; i++) { const y = i / 40; pf.push(new T.Vector2(.46 + Math.sin(y * 5.2 + .4) * .26 + (i % 2) * .008, y * 1.9)) } const geo = new T.LatheGeometry(pf, 6 * 12); const q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(z, x) + y * .9, k = 1 + .09 * Math.cos(a * 7); q.setX(i, x * k); q.setZ(i, z * k) } geo.computeVertexNormals(); const mj = M.violeta.clone(); mj.side = T.DoubleSide; mj.metalness = .1; const j = pon(g, geo, mj, 0, .56, .05); const total = geo.index.count, pc = total / 72 / 40;
  pon(g, new T.TorusGeometry(.3, .1, 12, 48), M.violeta, -2.02, 3.1, -.35, 0, PI / 2); pon(g, cil(.07, .07, .5), M.acero, -1.95, 3.1, -.35, 0, 0, PI / 2);
  // Muestra solo los segmentos ya impresos
  const idx = geo.index.array.slice(), tri = []; for (let k = 0; k < idx.length; k += 3) tri.push([idx[k], idx[k + 1], idx[k + 2]]); tri.sort((a, b) => a[0] % 41 - b[0] % 41); geo.setIndex(tri.flat());
  return { g, anima: t => { const f = Math.min(1, (t * .11) % 1.25), c = Math.max(1, Math.floor(f * 40)); geo.setDrawRange(0, Math.floor(total * c / 40)); eje.position.y = .56 + f * 1.9 + .66; const a = t * 5; cab.position.x = f < 1 ? Math.cos(a) * .5 : 0; cab.position.z = f < 1 ? Math.sin(a) * .25 : 0 } };
}

function laser() {
  const g = new T.Group(); pon(g, caja(4.6, .7, 3.5, .1), M.grafito, 0, .55, 0); [[-2, -1.4], [2, -1.4], [-2, 1.4], [2, 1.4]].forEach(([x, z]) => pon(g, cil(.12, .16, .24), M.negro, x, .12, z)); pon(g, caja(4.1, .04, 2.7, .01), M.negro, 0, .9, -.1);
  const corte = lienzo(1024, 640, (x, w, h) => { x.fillStyle = '#d8b98a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(120,80,40,${Math.random() * .08})`; x.fillRect(0, Math.random() * h, w, 2 + Math.random() * 9) } x.strokeStyle = '#3a2210'; x.lineWidth = 5; for (let k = 0; k < 3; k++) { const cx = 190 + k * 320, cy = 320; x.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * PI * 2, r = 118 + (Math.floor(i / 4) % 2 ? 22 : 0); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) } x.stroke(); x.beginPath(); x.arc(cx, cy, 38, 0, 7); x.stroke(); for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(cx + Math.cos(i * 1.2566) * 76, cy + Math.sin(i * 1.2566) * 76, 19, 0, 7); x.stroke() } } });
  pon(g, caja(3.5, .06, 2.2, .01), new T.MeshStandardMaterial({ map: corte, roughness: .75 }), 0, .95, -.1); [-1, 1].forEach(k => pon(g, caja(.16, .16, 3, .03), M.alu, k * 2.05, 1.14, -.1));
  const p = sub(g, 0, 1.28, 0); pon(p, caja(4.4, .2, .28, .04), M.acero); const c = sub(p); pon(c, caja(.55, .62, .5, .06), M.blanco, 0, .08, .26); pon(c, cil(.13, .05, .32), M.oro, 0, -.12, .3); pon(c, cil(.012, .012, .2, 8), M.rojo, 0, -.26, .3); pon(c, bola(.045, 12), M.rojo, 0, -.31, .3);
  const t = sub(g, 0, .92, -1.72); t.rotation.x = -1.15; pon(t, caja(4.5, .08, 2.8, .04), M.vidrio, 0, 0, 1.4); [-1, 1].forEach(k => pon(t, caja(.1, .12, 2.8, .03), M.grafito, k * 2.25, 0, 1.4)); pon(t, caja(4.6, .12, .12, .03), M.grafito, 0, 0, 2.8);
  pon(g, caja(.9, .06, .5, .02), M.negro, 1.55, .93, 1.45); pon(g, cil(.09, .09, .06), M.rojo, 1.85, .99, 1.45); return { g, anima: t => { const a = t * 1.4, n = Math.floor(t / 4.5) % 3; p.position.z = Math.sin(a) * .44 - .4; c.position.x += ((n - 1) * 1.08 + Math.cos(a) * .44 - c.position.x) * .2 } };
}

function robot() {
  const g = new T.Group(); pon(g, cil(.95, 1.05, .28), M.grafito, 0, .14, 0); const b = sub(g, 0, .28, 0); pon(b, cil(.68, .8, .55), M.blanco, 0, .27, 0); pon(b, new T.TorusGeometry(.7, .03, 10, 60), M.violeta, 0, .5, 0, PI / 2);
  const eje = (s, r, w, m = M.grafito) => { pon(s, cil(r, r, w), m, 0, 0, 0, 0, 0, PI / 2); pon(s, cil(r * .55, r * .55, w + .06), M.acero, 0, 0, 0, 0, 0, PI / 2) };
  const h = sub(b, 0, .85, 0); eje(h, .46, .95); pon(h, caja(.5, 1.9, .55, .2, 5), M.blanco, 0, .95, 0); const c = sub(h, 0, 1.9, 0); eje(c, .37, .8); pon(c, caja(.42, .5, .5, .15, 5), M.blanco, 0, .1, .16); pon(c, cil(.17, .24, 1.35), M.blanco, 0, .14, .95, PI / 2);
  const m = sub(c, 0, .14, 1.7); eje(m, .24, .5); pon(m, cil(.15, .15, .34), M.grafito, 0, -.24, 0); const pi = sub(m, 0, -.46, 0); pon(pi, caja(.5, .12, .3, .03), M.acero); const d = [-1, 1].map(k => pon(pi, caja(.07, .42, .2, .02), M.negro, k * .16, -.24, 0)), pieza = pon(pi, caja(.24, .24, .24, .03), M.violeta, 0, -.4, 0);
  g.scale.setScalar(1.18); return { g, anima: t => { const s = Math.sin(t * .8), q = Math.sin(t * .8 + 1.1); b.rotation.y = 1.25 + s * .4; h.rotation.x = -.28 + q * .16; c.rotation.x = .52 - q * .2; m.rotation.x = -.24 + q * .04; d.forEach((o, i) => o.position.x = (i ? 1 : -1) * .155) } };
}

function web() {
  const g = new T.Group(), nav = (w, h, movil) => lienzo(w, h, x => {
    x.fillStyle = '#f6f7fc'; x.fillRect(0, 0, w, h); if (!movil) { x.fillStyle = '#e3e5f0'; x.fillRect(0, 0, w, 62); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(32 + i * 30, 31, 8, 0, 7); x.fill() }); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(140, 13, w - 190, 36, 18); x.fill() }
    const y = movil ? 60 : 96, l = movil ? 26 : 50, d = x.createLinearGradient(0, y, w, y + 300); d.addColorStop(0, '#2b1f73'); d.addColorStop(1, '#8468ef'); x.fillStyle = d; x.beginPath(); x.roundRect(l, y, w - 2 * l, movil ? 300 : 250, 22); x.fill(); x.fillStyle = '#fff'; x.fillRect(l + 34, y + 60, (w - 2 * l) * .46, 26); x.fillRect(l + 34, y + 102, (w - 2 * l) * .34, 26); x.fillStyle = '#c1ff46'; x.beginPath(); x.roundRect(l + 34, y + 160, 150, 46, 23); x.fill();
    const n = movil ? 2 : 3, a = (w - 2 * l - (n - 1) * 24) / n; for (let i = 0; i < (movil ? 4 : 3); i++) { const X = l + (i % n) * (a + 24), Y = y + (movil ? 330 : 280) + (i / n | 0) * 200; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X, Y, a, 176, 18); x.fill(); x.fillStyle = ['#7a5cf0', '#4cc9ff', '#ffb35c', '#3fbf8b'][i]; x.beginPath(); x.roundRect(X + 14, Y + 14, a - 28, 88, 12); x.fill(); x.fillStyle = '#c9cbdc'; x.fillRect(X + 16, Y + 120, a * .7, 12); x.fillRect(X + 16, Y + 144, a * .45, 12) } });
  const p = sub(g, -.25, 2.35, -.3); pon(p, caja(4.7, 3.1, .14, .1), M.alu); pon(p, new T.PlaneGeometry(4.5, 2.9), pantalla(nav(1100, 710)), 0, 0, .073); pon(g, caja(.5, 1, .1, .04), M.alu, -.25, .6, -.45); pon(g, caja(1.8, .08, 1.1, .04), M.alu, -.25, .04, -.4);
  const m = sub(g, 1.75, 1.28, .85); m.rotation.set(-.1, -.28, 0); pon(m, caja(1.25, 2.5, .13, .12), M.negro); pon(m, new T.PlaneGeometry(1.13, 2.36), pantalla(nav(420, 880, true)), 0, 0, .068); return { g, anima: t => { m.position.y = 1.4 + Math.sin(t * 1.2) * .06 } };
}

function servidor() {
  const g = new T.Group(); pon(g, caja(2.9, .16, 2.5, .04), M.negro, 0, .08, 0); pon(g, caja(2.9, .12, 2.5, .04), M.negro, 0, 4.4, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(g, caja(.13, 4.4, .13, .02), M.grafito, a * 1.36, 2.2, b * 1.16)); [-1, 1].forEach(k => pon(g, caja(.03, 4.1, 2.2, .01), M.vidrio, k * 1.4, 2.25, 0));
  const rej = lienzo(1024, 200, (x, w, h) => { x.fillStyle = '#20222c'; x.fillRect(0, 0, w, h); x.fillStyle = '#0c0d12'; for (let j = 0; j < 9; j++) for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(330 + i * 16.500 + (j % 2) * 8, 26 + j * 18.500, 6, 0, 7); x.fill() } x.fillStyle = '#3a3e4e'; for (let i = 0; i < 3; i++) x.fillRect(30 + i * 90, 26, 78, 148) });
  const leds = []; for (let i = 0; i < 6; i++) { const y = .56 + i * .64; pon(g, caja(2.55, .54, 2.25, .03), M.grafito, 0, y, 0); pon(g, new T.PlaneGeometry(2.48, .48), new T.MeshStandardMaterial({ map: rej, metalness: .5, roughness: .45 }), 0, y, 1.128); [-1, 1].forEach(k => pon(g, caja(.05, .34, .1, .02), M.alu, k * 1.19, y, 1.17)); for (let k = 0; k < 3; k++) { const m = new T.MeshBasicMaterial({ color: k === 2 ? '#7a5cf0' : '#b6ec3a' }); pon(g, bola(.03, 12), m, -.5 + k * .1, y + .15, 1.14); leds.push([m, m.color.clone(), i * 3.1 + k * 1.7]) } }
  return { g, anima: t => leds.forEach(([m, c, f]) => m.color.copy(c).multiplyScalar(Math.sin(t * (4 + f % 5) + f * 9) > -.2 ? 1 : .22)) };
}

function engranajes() {
  const g = new T.Group(), rueda = (n, rad, gr, mat) => { const s = new T.Shape(), pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r], pa = PI * 2 / n; for (let i = 0; i < n; i++) [[0, -.17], [.12, .15], [.36, .15], [.48, -.17]].forEach(([f, d], k) => s[i || k ? 'lineTo' : 'moveTo'](...pt((i + f) * pa, rad + d))); s.closePath(); const h = new T.Path(); h.absarc(0, 0, rad * .2, 0, PI * 2, true); s.holes.push(h); for (let i = 0; i < 5; i++) { const q = new T.Path(), a = i * PI * .4; q.absarc(Math.cos(a) * rad * .53, Math.sin(a) * rad * .53, rad * .19, 0, PI * 2, true); s.holes.push(q) } const e = new T.ExtrudeGeometry(s, { depth: gr, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 2, curveSegments: 20 }); e.translate(0, 0, -gr / 2); return [e, mat] };
  const R = (n, x, y, mat, f) => { const rad = n * .078, q = sub(g, x, y, 0); pon(q, ...rueda(n, rad, .42, mat)); pon(q, cil(rad * .2, rad * .2, .8), M.acero, 0, 0, 0, PI / 2); return [q, 1 / n, f] };
  const a = R(20, -.75, 2.35, M.alu, 0), b = R(12, 1.44, 3.52, M.violeta, 0), c = R(14, 1.62, 1.02, M.grafito, 0); pon(g, caja(3.2, .16, 1.2, .05), M.grafito, .1, .08, 0); pon(g, caja(.16, 1, .16, .03), M.acero, -.75, .55, -.42);
  return { g, anima: t => { const v = t * 5; a[0].rotation.z = v * a[1]; b[0].rotation.z = -v * b[1] + .26; c[0].rotation.z = -v * c[1] + .1 } };
}

// Placa metálica con un logotipo en relieve
function logo(id, colorLogo, base, hueco) {
  return () => {
    const g = new T.Group(), p = sub(g, 0, 2.3, 0), ml = new T.MeshStandardMaterial({ color: colorLogo, metalness: .45, roughness: .28 }), mb = new T.MeshStandardMaterial({ color: base, metalness: .5, roughness: .38 });
    pon(p, caja(3.7, 3.7, .42, .2, 6), mb); pon(p, caja(3.76, 3.76, .12, .06, 4), M.alu, 0, 0, -.2); pon(g, caja(1.7, .12, 1.1, .05), M.grafito, 0, .06, 0); pon(g, cil(.09, .09, .5), M.acero, 0, .3, 0);
    if (id === 'csharp') { const t = lienzo(512, 512, x => { x.fillStyle = '#fff'; x.font = '900 230px Unbounded'; x.letterSpacing = '-18px'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('C#', 248, 268) }); pon(p, cil(1.42, 1.42, .3, 6), ml, 0, 0, .28, PI / 2, 0, 0); pon(p, new T.PlaneGeometry(2, 2), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .4 }), 0, 0, .436); return { g } }
    const d = $path(id), sv = new T.SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`), k = 2.6 / 24; sv.paths.forEach(q => q.toShapes().forEach(s => { const e = new T.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: true, bevelSize: .06, bevelThickness: .3, bevelSegments: 2, curveSegments: 14 }); e.translate(-12, -12, 0); e.scale(k, -k, k); const x = e.index ? e.index.array : null, n = e.attributes.position.count; if (!x) { const a = e.attributes; ['position', 'normal', 'uv'].forEach(z => { const h = a[z], w = h.itemSize; for (let i = 0; i < n; i += 3) for (let c = 0; c < w; c++) { const u = h.array[i * w + c]; h.array[i * w + c] = h.array[(i + 2) * w + c]; h.array[(i + 2) * w + c] = u } }) } e.computeVertexNormals(); pon(p, e, ml, 0, 0, .19) })); return { g };
  };
}
const $path = id => document.querySelector(`#m-${id} path`).getAttribute('d');

export const MODELOS = { atomo, chip, birrete, diploma, microscopio, pizarra, impresora, laser, robot, codigo: portatil, web, servidor, engranaje: engranajes, wordpress: logo('wordpress', '#f4f6fa', '#1f6f99'), moodle: logo('moodle', '#f98012', '#eef0f5'), unity: logo('unity', '#eef0f5', '#20222c'), csharp: logo('csharp', '#6a4fd8', '#eceef5') };

// Sombra suave de contacto
export const sombraSuave = (w, d, o = .5) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: o, map: lienzo(256, 256, x => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, '#0a0820'); g.addColorStop(.45, '#0a0820a0'); g.addColorStop(1, '#0a082000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256) }) })); m.rotation.x = -PI / 2; return m };
export { caja, cil, bola, pon, sub, lienzo };
