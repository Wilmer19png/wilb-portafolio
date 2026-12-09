import '@fontsource/caveat/500.css'; // la letra a mano del reverso de las polaroids
import '@fontsource/instrument-serif/400.css'; // la serif del pliego de revista del viaje
import '@fontsource/instrument-serif/400-italic.css';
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

  // El poema ocupa toda su hoja: si en una pantalla baja no cabe, se le baja la letra lo justo para que entre entero
  const encajarPoema = () => {
    root.querySelectorAll('.poema__versos').forEach((v) => {
      const hoja = v.closest('.cuaderno__hoja');
      v.style.fontSize = '';
      if (!hoja || innerWidth <= 900) return;
      let fs = parseFloat(getComputedStyle(v).fontSize);
      const sobra = () => v.offsetTop + v.offsetHeight > hoja.clientHeight - 6;
      while (sobra() && fs > 9) { fs -= 0.25; v.style.fontSize = `${fs}px`; }
    });
  };
  encajarPoema();
  document.fonts?.ready.then(encajarPoema);
  addEventListener('resize', encajarPoema);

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
    const libro = sec.querySelector('[data-alma-cuaderno]');
    const fondo = Math.min(...fotos.map((f) => +f.style.getPropertyValue('--z')));
    const recorrido = -fondo + 400; // hasta que la última pasa a nuestro lado
    if (reduce) sec.classList.add('alma--quieta');
    const sig = sec.nextElementSibling;
    const seguido = !reduce && sig?.matches('[data-cuaderno]') && !matchMedia('(max-width: 900px)').matches ? sig : null;
    seguido?.classList.add('es-seguido');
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
      final.classList.toggle('is-on', p > 0.72 && p < 0.97);
      // al final llega el cuaderno, cerrado, al mismo lugar donde empieza la pantalla del cuaderno
      sec.style.setProperty('--k', paso01(0.84, 0.995, p).toFixed(3)); // el cuaderno cerrado llega; lo demás se apaga
      // al terminar el túnel, el cuaderno de verdad (que está montado justo encima del último cuadro) se destapa:
      // es el mismo cuaderno cerrado, en el mismo lugar, así que no se baja a otra pantalla
      if (seguido) {
        const llego = p > 0.999;
        if (llego !== seguido.classList.contains('is-destapado')) {
          seguido.classList.toggle('is-destapado', llego);
          sec.classList.toggle('es-fin', llego);
          seguido.dispatchEvent(new Event(llego ? 'llega' : 'se-va'));
        }
      }
    };
    fotos.forEach((f) => f.addEventListener('click', () => {
      const v = f.classList.toggle('is-volteada');
      f.setAttribute('aria-pressed', String(v));
    }));
    const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(pintar); } };
    if (!reduce) { addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); pintar(); }
  });

  // El cuaderno: con mouse, el clip de cada foto corre mientras el puntero (o el foco) está encima; sin mouse
  // (celular), corre cuando la foto está a la vista. Al tocar una foto se voltea y muestra su reverso con la nota.
  const conMouse = matchMedia('(hover: hover)').matches;
  const fuente = (v) => { if (!v.src) v.src = hd && v.closest('.pieza').offsetWidth > 520 ? v.dataset.hd : v.dataset.sd; };
  const marcos = [...root.querySelectorAll('video[data-hover]')];
  if (autoplay && conMouse) {
    marcos.forEach((v) => {
      const foto = v.closest('.pieza__foto');
      const correr = () => { fuente(v); v.play().catch(() => {}); };
      const parar = () => v.pause();
      foto.addEventListener('pointerenter', correr);
      foto.addEventListener('pointerleave', parar);
      foto.addEventListener('focusin', correr);
      foto.addEventListener('focusout', parar);
    });
  } else if (autoplay && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) { fuente(v); v.play().catch(() => {}); } else v.pause();
    }), { threshold: 0.6 });
    marcos.forEach((v) => io.observe(v));
  }
  root.querySelectorAll('[data-pieza]').forEach((b) => b.addEventListener('click', () => {
    const volteada = b.closest('.pieza').classList.toggle('is-volteada');
    b.setAttribute('aria-pressed', String(volteada));
    if (volteada) b.querySelector('video')?.pause();
  }));

  // Pasar hoja (el cuaderno y el librito): páginas izquierdas y derechas apiladas, se ve el pliego activo.
  // Hacia adelante gira la página derecha (frente: la que se va; dorso: la izquierda que llega) y debajo ya está la
  // derecha nueva. Hacia atrás, al revés. lomo = ancho entre las dos páginas (la hoja gira desde su centro).
  // alza: cuánto se eleva la hoja a mitad del giro (px). En el cuadernillo es 0: sin lomo ancho, la hoja se despegaría
  const hojear = ({ izq, der, lomo = 0, alza = 18, alCambiar = () => {} }) => {
    const total = izq.length;
    let actual = 0;
    let girando = false;
    const mostrar = (lista, k) => lista.forEach((pg, j) => {
      pg.classList.toggle('is-activa', j === k);
      pg.inert = j !== k;
      if (j !== k) pg.querySelectorAll('video').forEach((v) => v.pause());
    });
    const copia = (pg) => {
      const c = pg.cloneNode(true);
      c.removeAttribute('id');
      c.classList.add('is-activa');
      c.querySelectorAll('video').forEach((v) => { v.removeAttribute('src'); v.load(); });
      c.querySelectorAll('.is-volteada').forEach((x) => x.classList.remove('is-volteada'));
      return c;
    };
    const cara = (pg, dorso) => {
      const el = document.createElement('div');
      el.className = `cuaderno__cara${dorso ? ' cuaderno__cara--dorso' : ''}`;
      el.append(copia(pg), Object.assign(document.createElement('span'), { className: 'cuaderno__sombra' }));
      return el;
    };
    const saltar = (k) => { actual = k; mostrar(izq, k); mostrar(der, k); alCambiar(k, total); };
    // El giro cuadro a cuadro: el ángulo sigue una curva suave (lenta al despegar y al caer), la hoja se eleva un poco
    // a mitad de camino y la luz cambia con el ángulo (cada cara se oscurece al ponerse de canto). Debajo, la página
    // que queda al descubierto tiene la sombra de la hoja, que se va; del otro lado, la sombra llega con ella.
    const DURA = 1250;
    const curva = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    const PASOS = 36;
    const cuadros = (f) => Array.from({ length: PASOS + 1 }, (_, j) => f(j / PASOS, curva(j / PASOS)));
    const sombraEn = (padre, clase) => {
      const el = document.createElement('span');
      el.className = `cuaderno__caida ${clase}`;
      padre.append(el);
      return el;
    };
    const ir = (dir) => {
      const k = actual + dir;
      if (girando || k < 0 || k >= total) return;
      if (reduce) { saltar(k); return; }
      girando = true;
      const adelante = dir > 0;
      const desde = (adelante ? der : izq)[0].parentElement;
      const hacia = (adelante ? izq : der)[0].parentElement;
      const hoja = document.createElement('div');
      hoja.className = 'cuaderno__giro';
      hoja.setAttribute('aria-hidden', 'true');
      hoja.style.transformOrigin = adelante ? `${-lomo / 2}px 50%` : `calc(100% + ${lomo / 2}px) 50%`;
      hoja.append(cara(adelante ? der[actual] : izq[actual], false), cara(adelante ? izq[k] : der[k], true));
      desde.append(hoja);
      const bajo = sombraEn(desde, adelante ? 'cuaderno__caida--der' : 'cuaderno__caida--izq');
      const llega = sombraEn(hacia, adelante ? 'cuaderno__caida--izq' : 'cuaderno__caida--der');
      mostrar(adelante ? der : izq, k);
      actual = k; // el folio cambia ya, mientras gira
      alCambiar(k, total);
      const fin = adelante ? -180 : 180;
      const lineal = { duration: DURA, easing: 'linear', fill: 'both' };
      const [frente, dorso] = hoja.querySelectorAll('.cuaderno__sombra');
      // dos cuadros de espera: la hoja recién copiada se pinta quieta y el giro arranca sin tirón
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const giro = hoja.animate(cuadros((t, e) => ({
          transform: `perspective(2800px) rotateY(${(fin * e).toFixed(2)}deg) translateZ(${(Math.sin(Math.PI * e) * alza).toFixed(1)}px)`,
        })), lineal);
        frente.animate(cuadros((t, e) => ({ opacity: (Math.min(1, e * 2) ** 1.6 * 0.6).toFixed(3) })), lineal);
        dorso.animate(cuadros((t, e) => ({ opacity: (Math.max(0, 1 - (e - 0.5) * 2) ** 1.6 * 0.6).toFixed(3) })), lineal);
        bajo.animate(cuadros((t, e) => ({ opacity: (Math.max(0, 1 - e * 1.8) * 0.55).toFixed(3) })), lineal);
        llega.animate(cuadros((t, e) => ({ opacity: (Math.max(0, (e - 0.55) / 0.45) * (1 - e) * 4 * 0.5).toFixed(3) })), lineal);
        giro.finished.then(() => {
          mostrar(adelante ? izq : der, k);
          hoja.remove(); bajo.remove(); llega.remove();
          girando = false;
        });
      }));
    };
    saltar(0);
    return { ir, saltar, get actual() { return actual; }, get girando() { return girando; }, total };
  };
  // Las esquinas de abajo de un libro también pasan la hoja
  const esquinas = (lados, ir) => lados.forEach((l) => l.addEventListener('click', (e) => {
    const r = l.getBoundingClientRect();
    if (e.target.closest('button, a') || r.bottom - e.clientY > 70) return;
    const esDer = l.matches('[class*="--der"]');
    if (esDer && r.right - e.clientX < 70) ir(1);
    if (!esDer && e.clientX - r.left < 70) ir(-1);
  }));

  // El cuaderno en una sola pantalla: se pasa con la rueda, el tacto o el teclado (pasos), con las flechas o la esquina
  root.querySelectorAll('[data-cuaderno]').forEach((sec) => {
    const lado = (l) => [...sec.querySelectorAll(`.cuaderno__lado--${l} > .cuaderno__pagina`)];
    const folios = [...sec.querySelectorAll('.cuaderno__folio')];
    const [antes, despues] = [...sec.querySelectorAll('[data-pasar]')];
    const angosto = matchMedia('(max-width: 900px)');
    const libro = hojear({
      izq: lado('izq'), der: lado('der'), lomo: 30,
      alCambiar: (k, total) => {
        folios.forEach((f, j) => f.classList.toggle('is-activa', j === k));
        antes.disabled = k === 0;
        despues.disabled = k === total - 1;
        sec.classList.toggle('es-cerrado', k === 0);
        sec.classList.toggle('es-inicio', k === 0);
        sec.classList.toggle('es-final', k === total - 1);
      },
    });
    antes.addEventListener('click', () => libro.ir(-1));
    despues.addEventListener('click', () => libro.ir(1));
    esquinas([...sec.querySelectorAll('.cuaderno__lado')], libro.ir);
    pasos(sec, { hay: (dir) => !angosto.matches && !document.documentElement.classList.contains('con-librito') && (libro.girando || (libro.actual + dir >= 0 && libro.actual + dir < libro.total)), ir: libro.ir, horizontal: true });
    // al llegar (la pantalla ya quieta) el cuaderno cerrado se abre solo: la tapa gira
    let abrir = 0;
    const abrirSolo = () => { clearTimeout(abrir); if (libro.actual === 0 && !angosto.matches) abrir = setTimeout(() => libro.actual === 0 && libro.ir(1), 650); };
    if (sec.classList.contains('es-seguido')) {
      // pegado al túnel: se abre al destaparse y vuelve a cerrarse si se regresa al túnel
      sec.addEventListener('llega', abrirSolo);
      sec.addEventListener('se-va', () => { clearTimeout(abrir); if (!libro.girando) libro.saltar(0); });
    } else {
      new IntersectionObserver(([en]) => { clearTimeout(abrir); if (en.intersectionRatio > 0.9) abrirSolo(); }, { threshold: [0, 0.9] }).observe(sec);
    }
    // un enlace a #viaje abre el cuaderno en el pliego del viaje
    const destino = location.hash ? lado('izq').findIndex((pg) => `#${pg.id}` === location.hash) : -1;
    if (destino > 0) libro.saltar(destino);
  });

  // El librito: en el último pliego, cerrado sobre la página. Al tocarlo se abre en grande con la nota al lado;
  // se hojea con las flechas, la rueda, el teclado o las esquinas. Se cierra con «Cerrar», Esc o tocando afuera.
  const capaLibrito = root.querySelector('[data-librito-capa]');
  if (capaLibrito) {
    const lado = (l) => [...capaLibrito.querySelectorAll(`.librito__lado--${l} > .librito__pagina`)];
    const [antes, despues] = [...capaLibrito.querySelectorAll('[data-hojear]')];
    const cuenta = capaLibrito.querySelector('[data-librito-cuenta]');
    const libro = hojear({
      izq: lado('izq'), der: lado('der'), alza: 0,
      alCambiar: (k, total) => {
        antes.disabled = k === 0;
        despues.disabled = k === total - 1;
        cuenta.textContent = `${k + 1} / ${total}`;
        capaLibrito.dataset.pliego = k === 0 ? 'portada' : k === total - 1 ? 'contra' : 'dentro';
        capaLibrito.classList.toggle('con-errata', [lado('izq')[k], lado('der')[k]].some((pg) => pg?.querySelector('.librito__errata')));
      },
    });
    let origen = null;
    const abrir = (btn) => {
      origen = btn;
      capaLibrito.hidden = false;
      document.documentElement.classList.add('con-librito');
      if (libro.actual === 0) setTimeout(() => libro.ir(1), 450); // se abre solo: la tapa gira
      capaLibrito.querySelector('[data-cerrar-librito]').focus();
    };
    const cerrar = () => {
      if (capaLibrito.hidden) return;
      capaLibrito.hidden = true;
      document.documentElement.classList.remove('con-librito');
      libro.saltar(0);
      origen?.focus();
    };
    root.querySelectorAll('[data-abrir-librito]').forEach((b) => b.addEventListener('click', () => abrir(b)));
    capaLibrito.querySelector('[data-cerrar-librito]').addEventListener('click', cerrar);
    capaLibrito.addEventListener('click', (e) => { if (e.target === capaLibrito) cerrar(); });
    antes.addEventListener('click', () => libro.ir(-1));
    despues.addEventListener('click', () => libro.ir(1));
    esquinas([...capaLibrito.querySelectorAll('.librito__lado')], libro.ir);
    capaLibrito.addEventListener('wheel', (e) => {
      e.preventDefault();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) > 8) libro.ir(Math.sign(d));
    }, { passive: false });
    addEventListener('keydown', (e) => {
      if (capaLibrito.hidden) return;
      if (e.key === 'Escape') cerrar();
      if (e.key === 'ArrowRight') libro.ir(1);
      if (e.key === 'ArrowLeft') libro.ir(-1);
    });
  }

  // La linterna (detrás de la portada): sigue al mouse (o al dedo) con un poco de inercia y se abre más cuanto más rápido se
  // mueve. Si nadie la mueve, deambula sola despacio. Solo anima mientras la pantalla está a la vista.
  root.querySelectorAll('[data-linterna]').forEach((sec) => {
    const noche = sec.querySelector('.oscuro__noche');
    if (reduce) return;
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, r = 150, ultimo = 0, corriendo = false, visible = false;
    const mover = (cx, cy) => {
      const b = sec.getBoundingClientRect();
      tx = cx - b.left; ty = cy - b.top; ultimo = performance.now();
      sec.classList.add('is-alumbrada');
    };
    sec.addEventListener('pointermove', (e) => mover(e.clientX, e.clientY));
    sec.addEventListener('touchmove', (e) => mover(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    const cuadro = (now) => {
      if (!visible) { corriendo = false; return; }
      if (now - ultimo > 2500) { // nadie la mueve: deambula
        const b = sec.getBoundingClientRect();
        tx = b.width * (0.5 + 0.28 * Math.sin(now / 2300)); ty = b.height * (0.5 + 0.22 * Math.sin(now / 1700 + 1));
      }
      const dx = tx - x, dy = ty - y;
      x += dx * 0.12; y += dy * 0.12;
      const meta = 140 + Math.min(130, Math.hypot(dx, dy) * 0.9);
      r += (meta - r) * 0.08;
      noche.style.setProperty('--mx', `${x.toFixed(1)}px`);
      noche.style.setProperty('--my', `${y.toFixed(1)}px`);
      noche.style.setProperty('--r', `${r.toFixed(1)}px`);
      requestAnimationFrame(cuadro);
    };
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !corriendo) { corriendo = true; requestAnimationFrame(cuadro); }
    }).observe(sec);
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
