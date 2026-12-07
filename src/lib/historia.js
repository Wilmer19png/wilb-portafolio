import '@fontsource/caveat/500.css'; // la letra a mano del reverso de las polaroids
// Historia: cada clip carga y corre solo cuando su pantalla está a la vista (mudo y en bucle);
// al salir se pausa. El Play del atardecer abre el corto completo encima de todo, con sonido.
// Con «reducir movimiento» o «ahorro de datos» se quedan los cuadros fijos (los posters).

// Pasos dentro de una pantalla: con la pantalla asentada (encajada arriba), la rueda, el tacto y el teclado avanzan
// dentro de ella mientras haya otro paso hacia allá (hay(dir)); si no, el scroll sigue normal a la otra escena.
function pasos(sec, { hay, ir, horizontal = false }) {
  let bloqueo = 0;
  const puede = (dir) => dir !== 0 && hay(dir) && Math.abs(sec.getBoundingClientRect().top) < 8;
  const paso = (dir, e) => {
    if (!puede(dir)) return;
    e.preventDefault();
    if (Date.now() < bloqueo) return;
    bloqueo = Date.now() + 900;
    ir(dir);
  };
  sec.addEventListener('wheel', (e) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) > 3) paso(Math.sign(d), e);
  }, { passive: false });
  let x0 = null;
  let y0 = null;
  let tomado = false;
  sec.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; tomado = false; }, { passive: true });
  sec.addEventListener('touchmove', (e) => {
    if (y0 == null) return;
    const dx = x0 - e.touches[0].clientX;
    const dy = y0 - e.touches[0].clientY;
    const d = horizontal && Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (tomado) { e.preventDefault(); return; }
    if (!puede(Math.sign(d))) return;
    e.preventDefault();
    if (Math.abs(d) > 40) { tomado = true; ir(Math.sign(d)); }
  }, { passive: false });
  addEventListener('keydown', (e) => {
    const keys = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };
    if (horizontal) Object.assign(keys, { ArrowRight: 1, ArrowLeft: -1 });
    const dir = keys[e.key];
    if (dir && !e.target.closest?.('input, textarea, button')) paso(dir, e);
  });
}

export function initHistoria(root) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection?.saveData === true;
  const hd = innerWidth > 900 && devicePixelRatio * innerWidth > 1300;
  const autoplay = !reduce && !saveData;
  const clips = [...root.querySelectorAll('video[data-clip]:not([data-plano])')];

  if (autoplay && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(({ target: v, isIntersecting }) => {
        if (isIntersecting) {
          if (!v.src) v.src = hd ? v.dataset.hd : v.dataset.sd;
          v.play().catch(() => {});
        } else v.pause();
      });
    }, { threshold: 0.35 });
    clips.forEach((v) => io.observe(v));
  }

  // Plano largo: el párrafo cambia con el tiempo del clip (se funde al cambiar)
  root.querySelectorAll('[data-textos]').forEach((p) => {
    const lista = JSON.parse(p.dataset.textos);
    const v = p.closest('.escena').querySelector('video[data-clip]');
    if (!v) return;
    let actual = 0;
    v.addEventListener('timeupdate', () => {
      let k = 0;
      lista.forEach((x, j) => { if (v.currentTime >= x.s) k = j; });
      if (k === actual) return;
      actual = k;
      p.classList.add('is-cambio');
      setTimeout(() => { p.textContent = lista[k].txt; p.classList.remove('is-cambio'); }, 350);
    });
  });

  // Secuencia: los planos corren seguidos en la misma pantalla y se funden al terminar (y vuelven a empezar).
  // Si se baja (rueda, tacto o teclado) mientras queda otro plano, se adelanta a él con el mismo fundido;
  // en el último plano el scroll sigue normal a la siguiente escena.
  root.querySelectorAll('[data-secuencia]').forEach((sec) => {
    const planos = [...sec.querySelectorAll(':scope > .escena')];
    const vids = planos.map((p) => p.querySelector('video'));
    let actual = 0;
    let visible = false;
    const cargar = (v) => { if (v && !v.src) v.src = hd ? v.dataset.hd : v.dataset.sd; };
    const correr = () => {
      if (!autoplay || !visible) return;
      const v = vids[actual];
      cargar(v);
      v.currentTime = 0;
      v.play().catch(() => {});
      const sig = vids[(actual + 1) % vids.length];
      if (sig !== v) { sig.preload = 'auto'; cargar(sig); }
    };
    const ir = (k) => {
      if (k === actual) return;
      const antes = vids[actual];
      planos[actual].classList.remove('is-activo');
      planos[k].classList.add('is-activo');
      actual = k;
      correr();
      setTimeout(() => { if (vids[actual] !== antes) antes.pause(); }, 900);
    };
    vids.forEach((v, k) => v.addEventListener('ended', () => { if (k === actual) ir((k + 1) % vids.length); }));
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) correr(); else vids.forEach((v) => v.pause());
    }, { threshold: 0.35 }).observe(sec);

    pasos(sec, { hay: (dir) => actual + dir >= 0 && actual + dir < planos.length, ir: (dir) => ir(actual + dir) });
  });

  // El cuarto y el alma: el avance dentro de la pantalla larga (0 → 1) mueve la cámara hacia adentro del túnel.
  // Cada polaroid se enciende al acercarse y se desvanece justo antes de pasar a nuestro lado. Al tocarla, se voltea.
  const paso01 = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  root.querySelectorAll('[data-alma]').forEach((sec) => {
    const fotos = [...sec.querySelectorAll('[data-memoria]')];
    const inicio = sec.querySelector('[data-alma-inicio]');
    const final = sec.querySelector('[data-alma-final]');
    const fondo = Math.min(...fotos.map((f) => +f.style.getPropertyValue('--z')));
    const recorrido = -fondo + 400; // hasta que la última pasa a nuestro lado
    if (reduce) sec.classList.add('alma--quieta');
    let pedido = false;
    const pintar = () => {
      pedido = false;
      const r = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      const cam = p * recorrido;
      sec.style.setProperty('--cam', `${cam.toFixed(1)}px`);
      fotos.forEach((f) => {
        const d = +f.style.getPropertyValue('--z') + cam; // distancia: negativa = adelante, cerca de 0 = encima
        const a = paso01(-2600, -1500, d) * (1 - paso01(-60, 320, d));
        f.style.opacity = a.toFixed(3);
        f.style.pointerEvents = a > 0.6 ? 'auto' : 'none';
        if (a === 0 && f.classList.contains('is-volteada')) { f.classList.remove('is-volteada'); f.setAttribute('aria-pressed', 'false'); }
      });
      inicio.style.opacity = (1 - paso01(0.03, 0.1, p)).toFixed(3);
      final.classList.toggle('is-on', p > 0.92);
    };
    fotos.forEach((f) => f.addEventListener('click', () => {
      const v = f.classList.toggle('is-volteada');
      f.setAttribute('aria-pressed', String(v));
    }));
    const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(pintar); } };
    if (!reduce) { addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); pintar(); }
  });

  // El corto completo: una capa a pantalla completa con controles; se cierra con «Cerrar», Esc o al terminar
  const capa = root.querySelector('[data-pelicula-capa]');
  if (!capa) return;
  const peli = capa.querySelector('video');
  const cerrar = capa.querySelector('[data-cerrar-pelicula]');
  let origen = null;
  const salir = () => {
    if (capa.hidden) return;
    peli.pause();
    capa.hidden = true;
    origen?.focus();
  };
  root.querySelectorAll('[data-pelicula]').forEach((btn) => {
    btn.addEventListener('click', () => {
      origen = btn;
      if (!peli.src.endsWith(btn.dataset.pelicula)) peli.src = btn.dataset.pelicula;
      capa.hidden = false;
      peli.play().catch(() => {});
      cerrar.focus();
    });
  });
  cerrar.addEventListener('click', salir);
  peli.addEventListener('ended', salir);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') salir(); });
}
