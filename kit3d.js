// Piezas comunes de las escenas 3D
import * as T from './lib/three.js?v=9';

export const azar = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) };
export const suave = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) };
export const mezcla = (a, b, t) => a + (b - a) * t;
export const vivo = (k, m, dt, v = 7) => Math.abs(m - k) < .0004 ? m : k + (m - k) * (1 - Math.exp(-dt * v));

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

export function luces(s, sombra, lado = 12, mapa = 1024) {
  const d = new T.DirectionalLight('#fff', 2.5), h = new T.HemisphereLight('#fff', '#8f86c8', 1.7); s.add(d, d.target, h);
  if (sombra) { d.castShadow = true; d.shadow.mapSize.set(mapa, mapa); const c = d.shadow.camera; c.left = c.bottom = -lado; c.right = c.top = lado; c.near = 1; c.far = 90; d.shadow.bias = -.0015; d.shadow.normalBias = .04; d.shadow.radius = 3 }
  return { d, h };
}
