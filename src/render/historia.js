// Historia: la página detrás de «Apaga la luz». Un clip por pantalla, diagramado como el Inicio con variaciones.
// Datos en src/data/historia.js, estilos en src/styles/historia.css, comportamiento en src/lib/historia.js.
// Sin granulado: los clips se ven limpios.
import { escenas, pelicula } from '../data/historia.js';
import { esc, Folio } from './atoms.js';
import { ChapterTitle } from './molecules.js';

// El folio cuenta planos: una secuencia aporta uno por plano
const TOTAL = escenas.reduce((s, e) => s + (e.planos?.length ?? 1), 0);

// BLUR · FOCUS · LIT, con la fase de la escena encendida (como en el Inicio)
const fases = (fase) =>
  `<span class="escena__fases" aria-hidden="true">${['blur', 'focus', 'lit']
    .map((f) => `<span data-fase="${f}"${f === fase ? ' class="is-on"' : ''}>${f.toUpperCase()}</span>`)
    .join(' · ')}</span>`;

const control = (n, title, fase) => `<div class="escena__control" data-reveal style="--d:.3s">
      ${Folio({ n, total: TOTAL, title })}
      <span class="escena__progreso" aria-hidden="true"><span style="clip-path: inset(0 ${(100 - (n / TOTAL) * 100).toFixed(1)}% 0 0 round 999px)"></span></span>
      ${fases(fase)}
    </div>`;

const pad = (n) => String(n).padStart(2, '0');
// En una secuencia (data-plano) el clip no va en bucle: al terminar se funde con el siguiente plano
const video = (c, plano = false) =>
  `<video data-clip data-hd="${c.hd}" data-sd="${c.sd}" poster="${c.poster}" muted${plano ? ' data-plano' : ' loop'} playsinline preload="none" aria-hidden="true"></video>`;
const playBtn = (ctx) => `<button type="button" class="homereel__play escena__play" data-pelicula="${pelicula.src}" aria-label="${esc(ctx.t('story.playLabel'))}">
        <span class="homereel__nebula" aria-hidden="true"></span><span class="homereel__aro"></span>
        <span class="homereel__play-txt">${esc(ctx.t('story.play'))}</span>
      </button>`;

function fondo(e, ctx, plano) {
  // Las fotos, como polaroids sobre la mesa: marco crema con la franja de abajo más ancha y un giro leve cada una
  if (e.retratos) {
    return `<div class="escena__fondo escena__fondo--polaroids">${e.retratos
      .map((src, k) => `<figure class="recuerdo" style="--r:${['-6deg', '2.5deg', '-2deg'][k % 3]}"><img src="${src}" alt="" loading="lazy" decoding="async"></figure>`)
      .join('')}</div>`;
  }
  if (e.pendiente) {
    return `<div class="escena__fondo escena__fondo--pendiente"><span class="todo">${esc(ctx.t('story.todoDrawings'))}</span></div>`;
  }
  return `<div class="escena__fondo">
      ${video(e, plano)}
      <div class="escena__velo"></div>
    </div>`;
}

// Plano largo: los textos que se suceden mientras corre el clip, cada uno con su segundo de entrada
const textos = (e, t) => {
  if (!e.tiempos) return '';
  const lista = e.tiempos.map((s, k) => ({ s, txt: t(k ? `text${k + 1}` : 'text') }));
  return ` aria-live="polite" data-textos='${esc(JSON.stringify(lista))}'`;
};

// El cuarto y el alma: un túnel de polaroids. La pantalla queda fija mientras se baja y la cámara avanza en
// profundidad (--cam); cada foto vive a su distancia (--z) y a un lado del camino (--x, --y), así se pasa entre ellas.
// Cada polaroid es un botón: al tocarla se voltea (frente: la foto y su pie; reverso: la nota a mano).
function alma(e, n, ctx) {
  const t = (k) => ctx.t(`story.escenas.alma.${k}`);
  let semilla = 11;
  const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280) * 2 - 1; // fijo en cada build
  const fotos = e.fotos.map((f, k) => {
    const lado = k % 2 ? 1 : -1;
    const x = (lado * (22 + Math.abs(azar()) * 15)).toFixed(1);
    const y = (azar() * 16).toFixed(1);
    const r = (azar() * 9).toFixed(1);
    const z = -900 - k * 430;
    return `<button type="button" class="memoria" data-memoria style="--x:${x};--y:${y};--r:${r};--z:${z}" aria-pressed="false" aria-label="${esc(t(`${f.id}.pie`))}. ${esc(t('voltear'))}">
        <span class="memoria__giro">
        <span class="memoria__cara memoria__frente"><img src="${f.img}" alt=""><span class="memoria__pie">${esc(t(`${f.id}.pie`))}</span></span>
        <span class="memoria__cara memoria__reverso"><span class="memoria__nota">${esc(t(`${f.id}.nota`))}</span><span class="memoria__fecha">${esc(t(`${f.id}.pie`))}</span></span>
        </span>
      </button>`;
  });
  return `<section id="${e.id}" class="escena escena--alma" data-escena="${e.id}" data-alma aria-labelledby="titulo-alma">
    <div class="alma__fijo">
      ${ChapterTitle({ left: t('left'), right: t('right'), tag: 'h2', label: `${t('left')} ${t('right')}` }).replace('<h2', '<h2 id="titulo-alma"')}
      <div class="alma__inicio" data-alma-inicio><p class="alma__pista">${esc(t('hint'))}</p></div>
      <div class="alma__mundo">
      ${fotos.join('\n      ')}
      </div>
      <div class="alma__bruma" aria-hidden="true"></div>
      <p class="alma__final" data-alma-final>${esc(t('final'))}</p>
      <div class="escena__bio" data-reveal style="--d:.2s"><b>${esc(t('label'))}</b><p>${esc(t('text'))}</p></div>
      ${control(n, t('name'), e.fase)}
    </div>
  </section>`;
}

// El viaje: un pliego de revista. Planos en grilla (Fig. 01–04) y una columna con el titular y las notas numeradas.
// La primera palabra del titular cae sobre el primer plano y la segunda encabeza la columna: el titular partido
// del Inicio, cruzando el pliego. El último plano lleva el Play del corto completo.
function viaje(e, n, ctx) {
  const t = (id, k) => ctx.t(`story.escenas.${id}.${k}`);
  const fig = ctx.t('story.fig');
  const figura = (c, k, extra = '') => `<figure class="viaje__fig viaje__fig--${k + 1}" data-reveal style="--d:${(0.1 * k).toFixed(1)}s">
      ${video(c)}
      <figcaption>${esc(fig)} ${pad(k + 1)} · ${esc(t(c.id, 'label'))}</figcaption>${extra}
    </figure>`;
  const nota = (c, k) => `<p class="viaje__nota viaje__nota--${k + 1}" data-reveal style="--d:${(0.2 + 0.1 * k).toFixed(1)}s"><b>${esc(fig)} ${pad(k + 1)}</b><span>${esc(t(c.id, 'text'))}</span></p>`;
  const [a, b, c, d] = e.clips;
  return `<section id="${e.id}" class="escena escena--viaje" data-escena="${e.id}" aria-labelledby="titulo-viaje">
    <h2 id="titulo-viaje" class="sr-only">${esc(t('viaje', 'left'))} ${esc(t('viaje', 'right'))}</h2>
    ${figura(a, 0, `<span class="viaje__grande" aria-hidden="true">${esc(t('viaje', 'left'))}</span>`)}
    ${figura(b, 1)}
    ${figura(c, 2)}
    <div class="viaje__texto">
      <header class="viaje__cabeza" data-reveal><b>${esc(t('viaje', 'label'))}</b><span aria-hidden="true">${esc(t('viaje', 'right'))}</span><p>${esc(t('viaje', 'kicker'))}</p></header>
      ${[a, b, c].map(nota).join('\n      ')}
      ${figura(d, 3, `${playBtn(ctx)}<small class="viaje__corto">${esc(ctx.t('story.filmHint'))}</small>`)}
      ${nota(d, 3)}
      ${control(n, t('viaje', 'name'), e.fase)}
    </div>
  </section>`;
}

/** Una escena: su clip a pantalla completa con titular, texto y folio. En una secuencia es un plano (div). */
function escena(e, n, ctx, { plano = false, activo = false } = {}) {
  const t = (k) => ctx.t(`story.escenas.${e.id}.${k}`);
  const tag = plano ? 'div' : 'section';
  return `<${tag} id="${e.id}" class="escena escena--${e.layout}${activo ? ' is-activo' : ''}" data-escena="${e.id}" aria-label="${esc(t('name'))}">
    ${fondo(e, ctx, plano)}
    ${ChapterTitle({ left: t('left'), right: t('right'), tag: 'h2', label: `${t('left')} ${t('right')}` })}
    <div class="escena__bio" data-reveal style="--d:.2s"><b>${esc(t('label'))}</b><p${textos(e, t)}>${esc(t('text'))}</p></div>
    ${control(n, t('name'), e.fase)}
  </${tag}>`;
}

// Secuencia: varios planos en la misma pantalla. Corren seguidos y se funden; al bajar se adelanta al siguiente
function secuencia(e, n, ctx) {
  return `<section id="${e.id}" class="escena escena--secuencia" data-secuencia>
    ${e.planos.map((p, k) => escena({ fase: e.fase, ...p }, n + k, ctx, { plano: true, activo: k === 0 })).join('\n    ')}
  </section>`;
}

/** <!--@story-->: la entrada, las escenas y la salida («Enciende la luz»). */
export function story(ctx) {
  const t = (k) => esc(ctx.t(`story.${k}`));
  let n = 0;
  const cuerpo = escenas.map((e) => {
    const k = n + 1;
    n += e.planos?.length ?? 1;
    if (e.layout === 'viaje') return viaje(e, k, ctx);
    if (e.layout === 'alma') return alma(e, k, ctx);
    if (e.planos) return secuencia(e, k, ctx);
    return escena(e, k, ctx);
  });
  return `<div class="historia" data-historia>
  <header class="historia__barra">
    <a href="${ctx.url('home')}">${t('brand')}</a>
    <a href="${ctx.url('home')}" class="historia__luz"><i aria-hidden="true"></i>${t('lightsOn')}</a>
  </header>

  <section class="escena escena--entrada" aria-label="${t('first')} ${t('last')}">
    <div class="escena__fondo">
      <div class="escena__portada" data-reveal>
        <img src="/media/historia/portada.webp" srcset="/media/historia/portada-sd.webp 825w, /media/historia/portada.webp 1200w" sizes="(max-width: 900px) 100vw, 75vh" alt="${t('portrait')}" fetchpriority="high" decoding="async">
      </div>
      <div class="escena__velo"></div>
    </div>
    <div class="portada__col">
      <p class="portada__kicker" data-reveal>${t('kicker')}</p>
      ${ChapterTitle({ left: ctx.t('story.first'), right: ctx.t('story.last'), label: ctx.t('story.fullName') })}
      <p class="portada__nombre" data-reveal style="--d:.1s">${t('fullName')}</p>
      <div class="escena__bio" data-reveal style="--d:.2s"><b>${t('label')}</b><p>${t('intro')}</p></div>
      <dl class="portada__ficha" data-reveal style="--d:.25s">
        ${[1, 2, 3].map((k) => `<div><dt>${t(`f${k}k`)}</dt><dd>${t(`f${k}v`)}</dd></div>`).join('')}
      </dl>
      <div class="escena__control" data-reveal style="--d:.3s">
        ${Folio({ n: 0, total: TOTAL, title: ctx.t('story.start') })}
        <span class="escena__progreso" aria-hidden="true"></span>
        ${fases('')}
      </div>
      <p class="escena__baja" aria-hidden="true">${t('down')} ↓</p>
    </div>
  </section>

  ${cuerpo.join('\n  ')}

  <a class="historia__salida" href="${ctx.url('home')}">
    <span>${t('lightsOn')}</span><small>${t('back')} →</small>
  </a>
  <div class="historia__pelicula" data-pelicula-capa hidden>
    <video controls playsinline preload="none" poster="${pelicula.poster}"></video>
    <button type="button" class="historia__cerrar" data-cerrar-pelicula>${t('close')}</button>
  </div>
</div>`;
}
