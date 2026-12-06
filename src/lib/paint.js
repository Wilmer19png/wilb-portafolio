// Pintura con el mouse: por donde pasa, el texto (y el logo) se pinta con manchas de color de la marca
// (amarillo, naranja, rojo y azul, los de la identidad) que se mueven como un aura orgánica y se apagan al salir.
//  · Textos: fondo recortado a las letras (background-clip: text) con los degradados encima.
//  · Aros del PLAY (Inicio): el mismo fondo, recortado al borde con una máscara.
//  · Logo: los degradados se dibujan dentro del canvas, solo sobre el logo (source-atop).
//  · Fondo (resto de páginas): una capa detrás del contenido con los mismos colores, granulada.
// Solo con mouse y sin «reducir movimiento».

import { logos } from './logo/mount';
import { createNebula } from './nebula.js';

// Manchas de color (referencias: auras granuladas). Cada una es de un solo color, ovalada, cambia de forma
// despacio y sigue al mouse con su propio retraso: se mezclan, se separan y dejan huecos oscuros entre ellas.
//  size: radio relativo · lag: qué tan rápido alcanza al mouse · orbit: cuánto se aparta del centro
const BLOBS = [
  { rgb: '245 197 24', size: 0.38, lag: 0.30, orbit: 0.10, speed: 0.9, a: 0.95 }, // amarillo: núcleo pequeño
  { rgb: '242 122 26', size: 0.62, lag: 0.22, orbit: 0.28, speed: 0.7, a: 0.9 },  // naranja
  { rgb: '214 40 40', size: 0.58, lag: 0.12, orbit: 0.36, speed: 0.8, a: 0.85 },  // rojo
  { rgb: '31 63 191', size: 1.05, lag: 0.05, orbit: 0.62, speed: 0.3, a: 0.85 },  // azul: la más grande y lenta
];

export const PRESETS = {
  home: {
    texts: '.chaptertitle > span, .homereel__bio b, .homereel__bio p, .homereel__bio a, .homereel__play-txt, [data-folio], .signature, .lightswitch',
    rings: '.homereel__aro',
    base: 'currentColor',
    radius: 170,
    background: false,
  },
  pages: {
    texts: '.chaptertitle > span, .workcard__pie, .signature, .footer__fosforo, .proyecto__sinopsis, .proyecto__aprendi h2, .proyecto__nav b, .credits, .proyecto__rakun, .lightswitch',
    rings: '',
    base: 'currentColor',
    radius: 150,
    background: true,
  },
};

export function initPaint(root, preset = PRESETS.home) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const texts = [...root.querySelectorAll(preset.texts)];
  const rings = preset.rings ? [...root.querySelectorAll(preset.rings)] : [];
  [...texts, ...rings].forEach((el) => el.classList.add('pinta'));
  document.documentElement.classList.add('pinta-on');
  const canvas = document.querySelector('.header canvas[data-logo]');
  const logo = canvas && logos.get(canvas);

  // Fondo: la nebulosa en WebGL; si no hay WebGL, las mismas manchas en CSS
  let fondo = null;
  let nebula = null;
  if (preset.background) {
    nebula = createNebula();
    fondo = nebula ? nebula.canvas : document.createElement('div');
    fondo.className = nebula ? 'fondo-pinta fondo-pinta--nebula' : 'fondo-pinta';
    fondo.setAttribute('aria-hidden', 'true');
    document.body.prepend(fondo);
  }
  const vel = { x: 0, y: 0 };
  const prev = { x: null, y: null };
  let revealed = false; // la nebulosa sigue animando hasta que lo revelado se apaga del todo

  const R = preset.radius;
  const target = { x: -9999, y: -9999 };
  const blobs = BLOBS.map((b, i) => ({ ...b, x: -9999, y: -9999, rx: 0, ry: 0, phase: i * 1.7 }));
  let inside = false;
  let alpha = 0;
  let raf = 0;

  // Forma de cada mancha en este cuadro: centro que orbita y óvalo que respira
  const shapes = (ox, oy, scale = 1) => blobs.map((b) => ({
    x: b.x - ox, y: b.y - oy, rx: b.rx * R * scale * alpha, ry: b.ry * R * scale * alpha, rgb: b.rgb, a: b.a,
  }));

  /* ---- CSS: textos, aros y fondo ---- */
  const css = (list) => list
    .filter((m) => m.rx > 0.5)
    .map((m) => `radial-gradient(ellipse ${m.rx.toFixed(1)}px ${m.ry.toFixed(1)}px at ${m.x.toFixed(1)}px ${m.y.toFixed(1)}px, rgb(${m.rgb} / ${m.a}) 0%, rgb(${m.rgb} / ${(m.a * 0.55).toFixed(2)}) 38%, rgb(${m.rgb} / 0) 100%)`)
    .join(', ');
  const layersFor = (el, base) => {
    const b = el.getBoundingClientRect();
    if (b.bottom < -R || b.top > innerHeight + R) return null; // fuera de pantalla: no tocar
    const l = css(shapes(b.left, b.top));
    return l ? `${l}, linear-gradient(${base}, ${base})` : '';
  };

  /* ---- canvas: el logo ---- */
  const paintLogo = (cv) => {
    if (alpha < 0.01) return;
    const b = cv.getBoundingClientRect();
    if (!b.width) return;
    const s = cv.width / b.width;
    const ctx = cv.getContext('2d');
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop'; // solo donde ya hay logo
    for (const m of shapes(b.left, b.top).reverse()) { // las grandes debajo
      if (m.rx < 1) continue;
      ctx.setTransform(s * m.rx / m.ry, 0, 0, s, m.x * s, m.y * s); // óvalo: se estira en x
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, m.ry);
      g.addColorStop(0, `rgb(${m.rgb} / ${m.a})`);
      g.addColorStop(0.38, `rgb(${m.rgb} / ${m.a * 0.55})`);
      g.addColorStop(1, `rgb(${m.rgb} / 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(-m.ry, -m.ry, m.ry * 2, m.ry * 2);
    }
    ctx.restore();
  };
  logo?.setOverlay(paintLogo);

  const frame = (now) => {
    const t = now / 1000;
    alpha += ((inside ? 1 : 0) - alpha) * 0.06;
    // velocidad suavizada del mouse (la bolita arrastra el aceite)
    if (prev.x !== null) {
      vel.x = vel.x * 0.88 + (target.x - prev.x) * 0.12;
      vel.y = vel.y * 0.88 + (target.y - prev.y) * 0.12;
    }
    prev.x = target.x; prev.y = target.y;
    blobs.forEach((b) => {
      // cada mancha da vueltas lentas alrededor del mouse, con su propio ritmo, y lo sigue con retraso
      const w = t * b.speed + b.phase;
      const ox = Math.cos(w) * b.orbit * R + Math.sin(w * 0.61) * b.orbit * R * 0.5;
      const oy = Math.sin(w * 0.83) * b.orbit * R;
      b.x += (target.x + ox - b.x) * b.lag;
      b.y += (target.y + oy - b.y) * b.lag;
      // el óvalo respira: ancho y alto cambian a destiempo
      b.rx = b.size * (1 + 0.22 * Math.sin(w * 1.3));
      b.ry = b.size * (1 + 0.22 * Math.cos(w * 1.1 + 0.8));
    });
    const off = alpha < 0.01;
    texts.forEach((el) => {
      if (off) { el.style.backgroundImage = ''; return; }
      const l = layersFor(el, preset.base);
      if (l !== null) el.style.backgroundImage = l;
    });
    rings.forEach((el) => { el.style.backgroundImage = off ? '' : layersFor(el, 'rgb(243 239 230 / .75)') ?? ''; });
    if (nebula) {
      revealed = nebula.draw(target, alpha, vel);
    } else if (fondo) fondo.style.backgroundImage = off ? '' : css(shapes(0, 0, 2.6));
    logo?.repaint(); // el logo quieto (ya armado) también recibe la pintura
    raf = !inside && off && !revealed ? 0 : requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  // Toda la página: el header (con el logo) también cuenta
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!inside) blobs.forEach((b) => { b.x = e.clientX; b.y = e.clientY; }); // al entrar, las manchas nacen en el mouse
    inside = true;
    target.x = e.clientX;
    target.y = e.clientY;
    wake();
  });
  document.documentElement.addEventListener('pointerleave', () => { inside = false; wake(); });

  // Prueba: #pinta=x,y deja el pincel quieto en ese punto
  const test = /pinta=([0-9]+),([0-9]+)/.exec(location.hash);
  if (test) {
    inside = true; alpha = 1;
    target.x = +test[1]; target.y = +test[2];
    blobs.forEach((b) => { b.x = target.x; b.y = target.y; });
    wake();
  }
  window.addEventListener('blur', () => { inside = false; wake(); });
}
