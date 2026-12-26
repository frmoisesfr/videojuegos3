// Piezas comunes de las escenas 3D
import * as T from './lib/three.js';
import { FIG, COLOR } from './figuras.js?v=8';

export const azar = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) };
export const suave = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) };
export const mezcla = (a, b, t) => a + (b - a) * t;
export const vivo = (k, m, dt, v = 7) => Math.abs(m - k) < .0004 ? m : k + (m - k) * (1 - Math.exp(-dt * v));
const rebote = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

// Caja con cantos redondeados. Con r = la mitad del lado sale una bola
export function redonda(x = 1, y = 1, z = 1, r = .1, s = 3) {
  const g = new T.BoxGeometry(x, y, z, s, s, s), p = g.attributes.position, n = g.attributes.normal, h = [x / 2 - r, y / 2 - r, z / 2 - r], m = [x / 2, y / 2, z / 2];
  for (let i = 0; i < p.count; i++) {
    // Los vértices interiores se llevan al borde para que el centro de la cara quede plano
    const v = [p.getX(i), p.getY(i), p.getZ(i)], q = v.map((c, k) => { const w = Math.abs(Math.abs(c) - m[k]) < 1e-5 ? m[k] : r >= m[k] * .95 ? Math.abs(c) : h[k]; return Math.sign(c) * w });
    const c = q.map((c, k) => Math.min(h[k], Math.max(-h[k], c))), d = q.map((v, k) => v - c[k]), l = Math.hypot(...d) || 1;
    p.setXYZ(i, ...c.map((v, k) => v + d[k] / l * r)); n.setXYZ(i, ...d.map(v => v / l));
  }
  return g;
}

export const lambert = o => new T.MeshLambertMaterial(o);

// Lista de cubos [x, y, z, color] de una figura, centrada y con lado 1
export function cubos(nombre, fondo) {
  if (nombre === 'unity3d') { const v = []; for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) for (let z = 0; z < 9; z++) { const n = [x, y, z].filter(c => c < 2 || c > 6).length, k = Math.max(Math.abs(x - 4), Math.abs(y - 4), Math.abs(z - 4)); if (n > 1) v.push([x - 4, y - 4, z - 4, n > 2 ? COLOR.w : COLOR.s]); else if (k < 2) v.push([x - 4, y - 4, z - 4, COLOR.l]) } return v }
  const f = FIG[nombre], an = f[0].length, al = f.length, v = [];
  f.forEach((fila, y) => [...fila].forEach((c, x) => { if (!COLOR[c]) return; const p = c === 'g' && nombre.startsWith('aula') ? fondo + 2 : fondo; for (let z = 0; z < p; z++) v.push([x - (an - 1) / 2, (al - 1) / 2 - y, z - (p - 1) / 2, COLOR[c]]) }));
  return v;
}

const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), GEO = redonda(.97, .97, .97, .1);
// Figura con la base en y = 0 que se monta cubo a cubo según p (de 0 a 1)
export function figura(nombre, lado, fondo, vuelo = 1) {
  const v = cubos(nombre, fondo), al = (nombre === 'unity3d' ? 9 : FIG[nombre].length) * lado, m = new T.InstancedMesh(GEO, lambert(), v.length), c = new T.Color();
  v.forEach((b, i) => m.setColorAt(i, c.set(b[3]))); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; let antes = -1;
  const monta = p => {
    m.visible = p > .001; if (Math.abs(p - antes) < .0008) return; antes = p;
    v.forEach((b, i) => {
      const r = azar(i), t = Math.min(1, Math.max(0, p * 1.55 - r * .55)), k = rebote(t), a = azar(i + 900) * 6.283, l = (1 - k) * (9 + azar(i + 400) * 14) * vuelo, g = (1 - t) * 5;
      P.set((b[0] + Math.cos(a) * l) * lado, al / 2 + (b[1] + Math.sin(a) * l * .7 + (1 - t) * 6 * vuelo) * lado, (b[2] + (azar(i + 70) - .5) * l * 2) * lado); q.setFromEuler(e.set(g * r, g * azar(i + 5), 0)); S.setScalar(lado * Math.max(.0001, Math.min(1, t * 2.2)));
      m.setMatrixAt(i, M.compose(P, q, S));
    }); m.instanceMatrix.needsUpdate = true;
  };
  const g = new T.Group(); g.add(m); monta(0); return { g, m, monta, alto: al, k: 0 };
}

export function luces(s, sombra, lado = 12, mapa = 1024) {
  const d = new T.DirectionalLight('#fff', 2.5), h = new T.HemisphereLight('#fff', '#8f86c8', 1.7); s.add(d, d.target, h);
  if (sombra) { d.castShadow = true; d.shadow.mapSize.set(mapa, mapa); const c = d.shadow.camera; c.left = c.bottom = -lado; c.right = c.top = lado; c.near = 1; c.far = 90; d.shadow.bias = -.0015; d.shadow.normalBias = .04; d.shadow.radius = 3 }
  return { d, h };
}
